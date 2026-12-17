import { describe, expect, it } from 'vitest';
import { fits, gauss, halved, rangeSum, stepSum, termCount, terms } from './sums';

const brute = (p: number, u: number, r = 1) => terms(p, u, r).reduce((a, b) => a + b, 0);

describe('Gauss sums (notebook answers)', () => {
  it.each([
    [10, 55],
    [14, 105],
    [30, 465],
    [100, 5050],
    [125, 7875],
    [2000, 2001000],
  ])('S%i = %i', (n, s) => {
    expect(gauss(n)).toBe(s);
    expect(brute(1, n)).toBe(s);
  });

  it('halves the even factor first', () => {
    expect(halved(2000)).toEqual([1000, 2001]);
    expect(halved(125)).toEqual([125, 63]);
  });

  it.each([
    [2, 29, 434],
    [10, 49, 1180],
    [8, 39, 752],
    [7, 69, 2394],
    [101, 199, 14850],
  ])('%i + … + %i = %i', (a, b, s) => {
    expect(rangeSum(a, b)).toBe(s);
    expect(brute(a, b)).toBe(s);
  });
});

describe('sums with a step', () => {
  it('counts terms with (u − p) : r + 1', () => {
    expect(termCount(3, 103, 4)).toBe(26);
    expect(termCount(1, 101, 4)).toBe(26);
    expect(termCount(1, 99, 2)).toBe(50);
    expect(terms(3, 103, 4)).toHaveLength(26);
    expect(fits(1, 100, 3)).toBe(true);
    expect(fits(1, 100, 4)).toBe(false);
  });

  it('matches the notebook', () => {
    expect(stepSum(3, 103, 4)).toBe(26 * 53);
    expect(stepSum(1, 101, 4)).toBe(26 * 51);
    expect(stepSum(3, 103, 4) - stepSum(1, 101, 4)).toBe(52);
    expect(stepSum(1, 99, 2)).toBe(2500);
    expect(stepSum(2, 100, 2) - stepSum(1, 99, 2)).toBe(50);
    expect(stepSum(5, 100, 5)).toBe(brute(5, 100, 5));
  });
});
