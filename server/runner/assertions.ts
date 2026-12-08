import type { Assertion, AssertionResult } from '../../shared/types.js';

export function evaluateAssertion(output: unknown, assertion: Assertion): AssertionResult {
  const parts = assertion.path.trim().split('.');
  if (
    !parts.length ||
    parts.some((p) => !p || ['__proto__', 'prototype', 'constructor'].includes(p))
  ) {
    return { passed: false, actual: null, message: 'Use a valid dot-separated response path.' };
  }
  let actual: unknown = output;
  for (const part of parts) {
    if (actual === null || typeof actual !== 'object' || !Object.hasOwn(actual, part)) {
      return { passed: false, actual: null, message: `Path "${assertion.path}" does not exist.` };
    }
    actual = (actual as Record<string, unknown>)[part];
  }
  const equal = (a: unknown, b: unknown): boolean => {
    if (Object.is(a, b)) return true;
    if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    const keys = Object.keys(a);
    return (
      keys.length === Object.keys(b).length &&
      keys.every(
        (k) =>
          Object.hasOwn(b, k) &&
          equal((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k])
      )
    );
  };
  if (assertion.operator === 'gte') {
    const from = toInteger(actual);
    const to = toInteger(assertion.expected);
    if (from === null || to === null) {
      return {
        passed: false,
        actual,
        message: 'Both the actual and expected values must be integers.',
      };
    }
    const passed = from >= to;
    return {
      passed,
      actual,
      message: passed ? 'Assertion passed.' : 'The actual value is less than the expected value.',
    };
  }
  const passed = assertion.operator === 'exists' || equal(actual, assertion.expected);
  return {
    passed,
    actual,
    message: passed
      ? 'Assertion passed.'
      : `Value at "${assertion.path}" does not match the expectation.`,
  };
}

// Exact decimal integers only: no floats, exponents, hex or unsafe JS numbers.
// uint256 values fit well inside this digit guard.
function toInteger(value: unknown): bigint | null {
  if (typeof value === 'number') {
    return Number.isSafeInteger(value) ? BigInt(value) : null;
  }
  if (typeof value === 'string' && /^-?[0-9]{1,100}$/.test(value)) {
    try {
      return BigInt(value);
    } catch {
      return null;
    }
  }
  return null;
}
