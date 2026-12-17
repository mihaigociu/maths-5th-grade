/**
 * Natural numbers the way 5th grade writes them: digits, classes and orders,
 * Romanian number words, the general form (base-10 decomposition), the
 * reversed number, rounding and comparing. Pure functions, no DOM.
 */

/** Digits from left to right: 4735 → [4, 7, 3, 5]. */
export function digitsOf(n: number): number[] {
  return String(Math.trunc(Math.abs(n))).split('').map(Number);
}

export const NBSP = ' ';

/** Groups of three digits from the right, as in the class table: 1 241 234 567. */
export function grouped(n: number | string): string {
  const s = String(n);
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
}

/** A number as printed in the lessons: grouped from 5 digits up (8243, 61 995). */
export function fmt(n: number): string {
  return n >= 10000 ? grouped(n) : String(n);
}

/** Read what a student typed: spaces and dots between groups are fine. */
export function parseNumber(text: string): number | null {
  const clean = text.replace(/[\s.  ]/g, '');
  if (!/^\d{1,15}$/.test(clean)) return null;
  return Number(clean);
}

// ---------- Classes and orders ----------

export type Order = 'u' | 'z' | 's';

/** Classes from the right: units, thousands, millions, billions. */
export const CLASSES = ['unităților', 'miilor', 'milioanelor', 'miliardelor'] as const;
const CLASS_UNIT = ['', 'de mii', 'de milioane', 'de miliarde'] as const;
const ORDER_NAME = { u: 'unități', z: 'zeci', s: 'sute' } as const;

/** Order of the digit at position `i` counted from the right (0 = units). */
export const orderAt = (i: number): Order => (['u', 'z', 's'] as const)[i % 3]!;
export const classAt = (i: number): number => Math.floor(i / 3);

/** "zeci de mii", "unități", "sute de milioane"… */
export function placeName(i: number): string {
  const unit = CLASS_UNIT[classAt(i)];
  return unit ? `${ORDER_NAME[orderAt(i)]} ${unit}` : ORDER_NAME[orderAt(i)];
}

/** Value of the digit at position `i` from the right: in 4735, position 2 is worth 700. */
export function digitValue(n: number, i: number): number {
  const d = Math.floor(n / 10 ** i) % 10;
  return d * 10 ** i;
}

/** Digit at position `i` from the right. */
export const digitAt = (n: number, i: number): number => Math.floor(n / 10 ** i) % 10;

export const isEven = (n: number) => n % 2 === 0;

// ---------- Romanian words ----------

type Gender = 'm' | 'f' | 'n';

const ONES = ['', 'unu', 'doi', 'trei', 'patru', 'cinci', 'șase', 'șapte', 'opt', 'nouă'];
const TEENS = [
  'zece',
  'unsprezece',
  'doisprezece',
  'treisprezece',
  'paisprezece',
  'cincisprezece',
  'șaisprezece',
  'șaptesprezece',
  'optsprezece',
  'nouăsprezece',
];
const TENS = ['', '', 'douăzeci', 'treizeci', 'patruzeci', 'cincizeci', 'șaizeci', 'șaptezeci', 'optzeci', 'nouăzeci'];

/** 1–9 agreeing with what is counted: "două mii", "una", "doi". */
function one(d: number, g: Gender): string {
  if (d === 1) return g === 'f' ? 'una' : 'unu';
  if (d === 2) return g === 'm' ? 'doi' : 'două';
  return ONES[d]!;
}

/** 1–99. */
function belowHundred(n: number, g: Gender): string {
  if (n < 10) return one(n, g);
  if (n < 20) return n === 12 && g !== 'm' ? 'douăsprezece' : TEENS[n - 10]!;
  const t = Math.floor(n / 10);
  const u = n % 10;
  return u === 0 ? TENS[t]! : `${TENS[t]} și ${one(u, g)}`;
}

/** 1–999. */
function belowThousand(n: number, g: Gender): string {
  const h = Math.floor(n / 100);
  const rest = n % 100;
  const parts: string[] = [];
  if (h === 1) parts.push('o sută');
  else if (h > 1) parts.push(`${one(h, 'f')} sute`);
  if (rest) parts.push(belowHundred(rest, g));
  return parts.join(' ');
}

/** Romanian says "douăzeci de mii" but "nouăsprezece mii": "de" when the last two digits are 00 or 20–99. */
const needsDe = (n: number) => n % 100 === 0 || n % 100 >= 20;

const BIG = [
  { one: 'o mie', many: 'mii', g: 'f' as Gender },
  { one: 'un milion', many: 'milioane', g: 'n' as Gender },
  { one: 'un miliard', many: 'miliarde', g: 'n' as Gender },
];

/**
 * A natural number in Romanian words, the way it is read in class:
 * 1 241 234 567 → "un miliard două sute patruzeci și unu de milioane două
 * sute treizeci și patru de mii cinci sute șaizeci și șapte".
 */
export function toWords(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n >= 1e12) throw new RangeError(`toWords: ${n}`);
  if (n === 0) return 'zero';
  const groups: number[] = [];
  for (let x = n; x > 0; x = Math.floor(x / 1000)) groups.push(x % 1000);
  const words: string[] = [];
  for (let c = groups.length - 1; c >= 0; c--) {
    const v = groups[c]!;
    if (!v) continue;
    if (c === 0) {
      words.push(belowThousand(v, 'm'));
      continue;
    }
    const big = BIG[c - 1]!;
    if (v === 1) words.push(big.one);
    else words.push(`${belowThousand(v, big.g)}${needsDe(v) ? ' de' : ''} ${big.many}`);
  }
  return words.join(' ');
}

// ---------- General form ----------

export interface Term {
  digit: number;
  /** 1, 10, 100, 1000… */
  power: number;
  /** Position from the right. */
  pos: number;
}

/** abcd = 1000·a + 100·b + 10·c + d, as terms from left to right. */
export function decompose(n: number): Term[] {
  const ds = digitsOf(n);
  return ds.map((digit, k) => {
    const pos = ds.length - 1 - k;
    return { digit, power: 10 ** pos, pos };
  });
}

/** Rebuild from digits: [4, 7, 3, 5] → 4735. */
export const fromDigits = (ds: readonly number[]): number => ds.reduce((acc, d) => acc * 10 + d, 0);

/** The reversed ("răsturnat") number: 320 → 23 (leading zeros disappear). */
export const reversed = (n: number): number => fromDigits(digitsOf(n).reverse());

/** Same digits both ways: 1221, 343. */
export const isPalindrome = (n: number): boolean => reversed(n) === n;

// ---------- Rounding and comparing ----------

/**
 * Round to the nearest multiple of `step` (10, 100, 1000…). Look at the digit
 * right after: 0–4 down, 5–9 up. 5449 → 5400 (to hundreds), 5450 → 5500.
 */
export function roundTo(n: number, step: number): number {
  return Math.floor((n + step / 2) / step) * step;
}

/**
 * How to compare two numbers, the way a student does it: by number of digits
 * first, then by the first digit (from the left) where they differ.
 */
export function compareWhy(a: number, b: number): { sign: '<' | '=' | '>'; byLength: boolean; pos: number } {
  const da = digitsOf(a);
  const db = digitsOf(b);
  if (da.length !== db.length) return { sign: da.length < db.length ? '<' : '>', byLength: true, pos: -1 };
  for (let k = 0; k < da.length; k++) {
    if (da[k] !== db[k]) return { sign: da[k]! < db[k]! ? '<' : '>', byLength: false, pos: k };
  }
  return { sign: '=', byLength: false, pos: -1 };
}

// ---------- Small random helpers for the practice modes ----------

export const randInt = (lo: number, hi: number): number => lo + Math.floor(Math.random() * (hi - lo + 1));
export const pick = <T>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)]!;
export function shuffle<T>(xs: readonly T[]): T[] {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** A random number with exactly `digits` digits, with some zeros sprinkled in (they are the tricky part). */
export function randomNumber(digits: number, zeroChance = 0.25): number {
  const ds = [randInt(1, 9)];
  for (let k = 1; k < digits; k++) ds.push(Math.random() < zeroChance ? 0 : randInt(0, 9));
  return fromDigits(ds);
}
