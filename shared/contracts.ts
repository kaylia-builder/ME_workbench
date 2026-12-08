import { FunctionFragment, Interface, getAddress, type JsonFragment } from 'ethers';

export const EVM_NETWORK = 'me-evm-400';
export const ERC20_READ_ABI = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function totalSupply() view returns (uint256)',
  'function balanceOf(address account) view returns (uint256)',
];

export function readFunctions(value: unknown): FunctionFragment[] {
  const abi = Array.isArray(value) ? value : (value as { abi?: unknown } | null)?.abi;
  if (!Array.isArray(abi) || abi.length > 200 || JSON.stringify(abi).length > 32768)
    throw new Error('Use an ABI array or a compiler artifact with an ABI (maximum 32 KB).');
  try {
    const functions = abi
      .map((entry) => {
        if (typeof entry === 'string')
          return entry.trim().startsWith('function ') ? FunctionFragment.from(entry) : null;
        return entry?.type === 'function' ? FunctionFragment.from(entry) : null;
      })
      .filter((item): item is FunctionFragment =>
        Boolean(item && ['view', 'pure'].includes(item.stateMutability) && item.outputs.length)
      );
    const unique = new Map(functions.map((item) => [item.format('sighash'), item]));
    if (!unique.size) throw new Error();
    return [...unique.values()];
  } catch {
    throw new Error('ABI must contain a valid view or pure function with outputs.');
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

export function contractInput(value: Record<string, unknown>, allowReferences = false) {
  if (
    Object.keys(value).some(
      (key) => !['address', 'abi', 'method', 'args', 'blockHeight'].includes(key)
    )
  )
    throw new Error('Unsupported contract query field.');
  let address: string;
  try {
    address = getAddress(String(value.address));
  } catch {
    throw new Error('Enter a valid EVM contract address.');
  }
  if (!Array.isArray(value.abi) || value.abi.length !== 1)
    throw new Error('A saved query must contain exactly one read-only ABI function.');
  const [fn] = readFunctions(value.abi);
  if (value.method !== fn.format('sighash'))
    throw new Error('Select the full read-only function signature.');
  if (!Array.isArray(value.args) || value.args.length !== fn.inputs.length)
    throw new Error('Contract arguments do not match the selected method.');
  if (
    value.blockHeight !== undefined &&
    (typeof value.blockHeight !== 'string' || !/^[1-9][0-9]{0,19}$/.test(value.blockHeight))
  )
    throw new Error('Block height must be a positive decimal string, or left empty for latest.');
  const references = inspectArgs(value.args);
  if (references && !allowReferences)
    throw new Error('Resolve step references before querying a contract.');
  const iface = new Interface([JSON.parse(fn.format('json')) as JsonFragment]);
  let data: string | undefined;
  if (!references) {
    try {
      data = iface.encodeFunctionData(fn, value.args);
    } catch {
      throw new Error('Contract arguments do not match the selected method.');
    }
  }
  return {
    address,
    fn,
    iface,
    data,
    args: value.args,
    blockHeight: value.blockHeight as string | undefined,
  };
}
