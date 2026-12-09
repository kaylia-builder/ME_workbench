import { FunctionFragment, Interface, getAddress, type JsonFragment } from 'ethers';

export const EVM_NETWORK = 'me-evm-400';
export const ERC20_READ_ABI = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function totalSupply() view returns (uint256)',
  'function balanceOf(address account) view returns (uint256)',
];

function abiArray(value: unknown): unknown[] {
  const abi = Array.isArray(value) ? value : (value as { abi?: unknown } | null)?.abi;
  if (!Array.isArray(abi) || abi.length > 200 || JSON.stringify(abi).length > 32768)
    throw new Error('Use an ABI array or a compiler artifact with an ABI (maximum 32 KB).');
  return abi;
}

function parseFunctions(value: unknown, accept: (fn: FunctionFragment) => boolean) {
  const abi = abiArray(value);
  const functions = abi
    .map((entry) => {
      if (typeof entry === 'string')
        return entry.trim().startsWith('function ') ? FunctionFragment.from(entry) : null;
      return (entry as { type?: unknown } | null)?.type === 'function'
        ? FunctionFragment.from(entry as JsonFragment)
        : null;
    })
    .filter((item): item is FunctionFragment => Boolean(item && accept(item)));
  return [...new Map(functions.map((item) => [item.format('sighash'), item])).values()];
}

export function allFunctions(value: unknown): FunctionFragment[] {
  try {
    const functions = parseFunctions(value, (fn) =>
      ['view', 'pure', 'nonpayable', 'payable'].includes(fn.stateMutability)
    );
    if (!functions.length) throw new Error();
    return functions;
  } catch {
    throw new Error('ABI must contain a callable function.');
  }
}

export function readFunctions(value: unknown): FunctionFragment[] {
  try {
    const functions = parseFunctions(
      value,
      (fn) => ['view', 'pure'].includes(fn.stateMutability) && fn.outputs.length > 0
    );
    if (!functions.length) throw new Error();
    return functions;
  } catch {
    throw new Error('ABI must contain a valid view or pure function with outputs.');
  }
}

export function writeFunctions(value: unknown): FunctionFragment[] {
  try {
    const functions = parseFunctions(value, (fn) =>
      ['nonpayable', 'payable'].includes(fn.stateMutability)
    );
    if (!functions.length) throw new Error();
    return functions;
  } catch {
    throw new Error('ABI must contain a valid state-changing function.');
  }
}

function inspectArgs(value: unknown, depth = 0): boolean {
  if (depth > 12) throw new Error('Contract arguments are nested too deeply.');
  if (typeof value === 'number' && !Number.isSafeInteger(value))
    throw new Error('Enter integer arguments as decimal strings.');
  if (!value || typeof value !== 'object') return false;
  if (Object.hasOwn(value, '$ref')) return true;
  return Object.values(value)
    .map((item) => inspectArgs(item, depth + 1))
    .some(Boolean);
}

function readAddress(value: unknown) {
  try {
    return getAddress(String(value));
  } catch {
    throw new Error('Enter a valid EVM contract address.');
  }
}

function readArgumentShape(value: Record<string, unknown>, allowed: string[]) {
  if (Object.keys(value).some((key) => !allowed.includes(key)))
    throw new Error('Unsupported contract field.');
}

function readCall(input: Record<string, unknown>, references: boolean) {
  const address = readAddress(input.address);
  if (!Array.isArray(input.abi) || input.abi.length !== 1)
    throw new Error('A saved query must contain exactly one read-only ABI function.');
  const [fn] = readFunctions(input.abi);
  if (input.method !== fn.format('sighash'))
    throw new Error('Select the full read-only function signature.');
  if (!Array.isArray(input.args) || input.args.length !== fn.inputs.length)
    throw new Error('Contract arguments do not match the selected method.');
  const hasReferences = inspectArgs(input.args);
  if (hasReferences && !references)
    throw new Error('Resolve step references before querying a contract.');
  const iface = new Interface([JSON.parse(fn.format('json')) as JsonFragment]);
  let data: string | undefined;
  if (!hasReferences) {
    try {
      data = iface.encodeFunctionData(fn, input.args);
    } catch {
      throw new Error('Contract arguments do not match the selected method.');
    }
  }
  return { address, fn, iface, data, args: input.args };
}

export function contractInput(value: Record<string, unknown>, allowReferences = false) {
  readArgumentShape(value, ['address', 'abi', 'method', 'args', 'blockHeight']);
  const call = readCall(value, allowReferences);
  if (
    value.blockHeight !== undefined &&
    (typeof value.blockHeight !== 'string' || !/^[1-9][0-9]{0,19}$/.test(value.blockHeight))
  )
    throw new Error('Block height must be a positive decimal string, or left empty for latest.');
  return { ...call, blockHeight: value.blockHeight as string | undefined };
}

export function contractWriteInput(value: Record<string, unknown>, allowReferences = false) {
  readArgumentShape(value, ['address', 'abi', 'method', 'args', 'confirm']);
  const address = readAddress(value.address);
  if (value.confirm !== true) throw new Error('Confirm the transaction before signing it.');
  if (!Array.isArray(value.abi) || value.abi.length !== 1)
    throw new Error('A saved write must contain exactly one state-changing ABI function.');
  const [fn] = writeFunctions(value.abi);
  if (value.method !== fn.format('sighash')) {
    throw new Error('Select the full state-changing function signature.');
  }
  if (!Array.isArray(value.args) || value.args.length !== fn.inputs.length)
    throw new Error('Contract arguments do not match the selected method.');
  const hasReferences = inspectArgs(value.args);
  if (hasReferences && !allowReferences)
    throw new Error('Resolve step references before writing to a contract.');
  const iface = new Interface([JSON.parse(fn.format('json')) as JsonFragment]);
  let data: string | undefined;
  if (!hasReferences) {
    try {
      data = iface.encodeFunctionData(fn, value.args);
    } catch {
      throw new Error('Contract arguments do not match the selected method.');
    }
  }
  return { address, fn, iface, data, args: value.args };
}
