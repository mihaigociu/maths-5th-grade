/**
 * Gauss sums and sums with a step, the way the notebook does them:
 * S_n = n·(n + 1) : 2, a range a + … + b as S_b − S_(a−1), and
 * p + (p + r) + … + u with "nr. termeni = (u − p) : r + 1".
 */

/** 1 + 2 + … + n. */
export const gauss = (n: number): number => (n * (n + 1)) / 2;

/** a + (a + 1) + … + b, for a ≤ b. */
export const rangeSum = (a: number, b: number): number => gauss(b) - gauss(a - 1);

/** How many terms in p, p + r, …, u (the fence-post rule). */
export const termCount = (p: number, u: number, r: number): number => (u - p) / r + 1;

/** p + (p + r) + … + u. */
export const stepSum = (p: number, u: number, r: number): number => (termCount(p, u, r) * (p + u)) / 2;

/** The terms themselves. */
export function terms(p: number, u: number, r: number): number[] {
  const out: number[] = [];
  for (let x = p; x <= u; x += r) out.push(x);
  return out;
}

/** True when the last term really is reached from the first in steps of r. */
export const fits = (p: number, u: number, r: number): boolean => r > 0 && u >= p && (u - p) % r === 0;

/**
 * The easy way to compute n·(n + 1) : 2: halve whichever factor is even first.
 * 2000·2001:2 → [1000, 2001]; 125·126:2 → [125, 63].
 */
export function halved(n: number): [number, number] {
  return n % 2 === 0 ? [n / 2, n + 1] : [n, (n + 1) / 2];
}
