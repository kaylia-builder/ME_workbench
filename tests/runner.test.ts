import { describe, expect, it } from 'vitest';
import { evaluateAssertion } from '../server/runner/assertions';
import { executeDemo } from '../server/chain/demo';
import { initialState } from '../server/storage/store';

describe('assertions', () => {
  it('distinguishes an absent path from zero and null', () => {
    expect(
      evaluateAssertion(
        { result: { value: 0 } },
        { path: 'result.value', operator: 'equals', expected: 0 }
      ).passed
    ).toBe(true);
    expect(
      evaluateAssertion({}, { path: 'result.value', operator: 'equals', expected: 0 }).passed
    ).toBe(false);
    expect(
      evaluateAssertion({ result: null }, { path: 'result', operator: 'exists', expected: null })
        .passed
    ).toBe(true);
    expect(
      evaluateAssertion({}, { path: 'result', operator: 'exists', expected: null }).passed
    ).toBe(false);
  });
  it('uses typed equality and order-independent object comparison', () => {
    expect(
      evaluateAssertion({ value: '7' }, { path: 'value', operator: 'equals', expected: 7 }).passed
    ).toBe(false);
    expect(
      evaluateAssertion(
        { value: { a: 1, b: 2 } },
        { path: 'value', operator: 'equals', expected: { b: 2, a: 1 } }
      ).passed
    ).toBe(true);
  });
  it('compares exact integers with greater-than-or-equal', () => {
    const check = (actual: unknown, expected: unknown) =>
      evaluateAssertion(
        { result: { value: actual } },
        { path: 'result.value', operator: 'gte', expected }
      );
    expect(check(10, 9).passed).toBe(true);
    expect(check(9, 9).passed).toBe(true);
    expect(check(8, 9).passed).toBe(false);
    expect(check('900719925474099312345', '900719925474099312344').passed).toBe(true);
    expect(check('900719925474099312345', '900719925474099312346').passed).toBe(false);
    expect(check('10', 9).passed).toBe(true);
    expect(check(10, '9').passed).toBe(true);
    for (const [actual, expected] of [
      ['9.5', 9],
      ['abc', 9],
      [10.5, 9],
      [Number.MAX_SAFE_INTEGER + 1, 9],
      [null, 0],
      [{ value: 10 }, 9],
    ] as const) {
      const result = check(actual, expected);
      expect(result.passed).toBe(false);
      expect(result.message).toBe('Both the actual and expected values must be integers.');
    }
    const missing = evaluateAssertion(
      {},
      { path: 'result.value', operator: 'gte', expected: 0 }
    );
    expect(missing.passed).toBe(false);
    expect(missing.message).toContain('does not exist');
  });
  it('does not evaluate inherited or unsafe properties', () => {
    for (const path of ['__proto__.value', 'constructor.name', 'toString', 'result..value']) {
      expect(
        evaluateAssertion({ result: { value: 7 } }, { path, operator: 'exists', expected: null })
          .passed
      ).toBe(false);
    }
  });
});
describe('local demo adapter', () => {
  it('creates a real state change and catches a regression', () => {
    const state = initialState();
    const assertion = { path: 'result.value', operator: 'equals' as const, expected: 7 };
    expect(evaluateAssertion(executeDemo(state, 'counter.get', {}).output, assertion).passed).toBe(
      true
    );
    executeDemo(state, 'counter.set', { value: 8 });
    expect(evaluateAssertion(executeDemo(state, 'counter.get', {}).output, assertion).passed).toBe(
      false
    );
  });
  it('rejects imprecise or invalid integers without changing state', () => {
    const state = initialState();
    for (const value of [-1, 1.5, '8', Number.MAX_SAFE_INTEGER + 1]) {
      expect(() => executeDemo(state, 'counter.set', { value })).toThrow();
      expect(state.counter).toBe(7);
    }
  });
});
