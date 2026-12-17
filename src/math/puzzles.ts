/**
 * "Find the digits" problems from the notebook: a number written with letters
 * (abcde, 71a8b, a2017b), some conditions, and a goal: the smallest, the
 * largest, or all such numbers. The solver simply tries every digit for every
 * letter (at most 10^5 cases), so any answer a student gives can be checked.
 */
import { digitsOf, fromDigits, isEven, randInt, pick, reversed } from './numbers';

export type Values = Record<string, number>;

export interface Condition {
  /** Shown to the student; `{abc}` is drawn with a bar on top. */
  label: string;
  test: (v: Values, n: number) => boolean;
}

export type Goal = 'min' | 'max' | 'all';

export interface Puzzle {
  id: string;
  /** Letters are unknown digits, digits are fixed: "71a8b". */
  pattern: string;
  /** The problem as the teacher would say it. */
  text: string;
  conditions: Condition[];
  goal: Goal;
  /** Strategy hints, revealed one at a time. */
  hints: string[];
  /** Exercise number in the notebook, if it comes from there. */
  source?: string;
  /** Show answers as "a = 5, b = 2" instead of as a number. */
  showAs?: 'number' | 'letters';
  /** A live line under the digits, e.g. "523 → răsturnat 325". */
  preview?: (v: Partial<Values>) => string | null;
}

/** Distinct letters of a pattern, in order: "a2017b" → ["a", "b"]. */
export const lettersOf = (pattern: string): string[] => [...new Set(pattern.replace(/\d/g, '').split(''))];

/** The number for given letter values; null if some letter is still empty. */
export function numberFor(pattern: string, v: Partial<Values>): number | null {
  const ds: number[] = [];
  for (const ch of pattern) {
    const d = /\d/.test(ch) ? Number(ch) : v[ch];
    if (d === undefined) return null;
    ds.push(d);
  }
  return fromDigits(ds);
}

/** The first digit of a number can't be 0: 0123 is not a 4-digit number. */
export function leadingOk(pattern: string, v: Partial<Values>): boolean {
  const first = pattern[0]!;
  return /\d/.test(first) ? first !== '0' : v[first] !== 0;
}

export interface Check {
  /** One entry per condition, same order. */
  results: boolean[];
  leading: boolean;
  /** Every condition holds (and the first digit isn't 0). */
  valid: boolean;
}

export function check(p: Puzzle, v: Values): Check {
  const n = numberFor(p.pattern, v)!;
  const results = p.conditions.map((c) => c.test(v, n));
  const leading = leadingOk(p.pattern, v);
  return { results, leading, valid: leading && results.every(Boolean) };
}

/** Every number that satisfies the puzzle, smallest first. */
export function solve(p: Puzzle): number[] {
  const letters = lettersOf(p.pattern);
  const out: number[] = [];
  const v: Values = {};
  const total = 10 ** letters.length;
  for (let code = 0; code < total; code++) {
    let c = code;
    for (let k = letters.length - 1; k >= 0; k--) {
      v[letters[k]!] = c % 10;
      c = Math.floor(c / 10);
    }
    if (check(p, v).valid) out.push(numberFor(p.pattern, v)!);
  }
  return out.sort((a, b) => a - b);
}

/** What the goal asks for: [min], [max] or the whole list. */
export function answers(p: Puzzle): number[] {
  const all = solve(p);
  if (p.goal === 'all' || all.length === 0) return all;
  return [p.goal === 'min' ? all[0]! : all[all.length - 1]!];
}

// ---------- Ready-made conditions ----------

const ds = (v: Values, letters: string) => letters.split('').map((l) => v[l]!);
const prod = (xs: number[]) => xs.reduce((a, b) => a * b, 1);
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const dot = (letters: string, op: string) => letters.split('').join(` ${op} `);

export const cond = {
  product: (letters: string, p: number): Condition => ({
    label: `${dot(letters, '·')} = ${p}`,
    test: (v) => prod(ds(v, letters)) === p,
  }),
  sum: (letters: string, s: number): Condition => ({
    label: `${dot(letters, '+')} = ${s}`,
    test: (v) => sum(ds(v, letters)) === s,
  }),
  even: (pattern: string): Condition => ({ label: `{${pattern}} este par`, test: (_, n) => isEven(n) }),
  odd: (pattern: string): Condition => ({ label: `{${pattern}} este impar`, test: (_, n) => !isEven(n) }),
  distinct: (pattern: string): Condition => ({
    label: 'toate cifrele sunt diferite',
    test: (_, n) => new Set(digitsOf(n)).size === digitsOf(n).length && digitsOf(n).length === pattern.length,
  }),
  nonZero: (letters: string): Condition => ({
    label: `${letters.split('').join(', ')} ≠ 0`,
    test: (v) => ds(v, letters).every((d) => d !== 0),
  }),
};

// ---------- The notebook's problems ----------

export const NOTEBOOK: Puzzle[] = [
  {
    id: 'produs-21-max',
    pattern: 'abcde',
    text: 'Cel mai mare număr de forma {abcde} cu produsul cifrelor 21.',
    conditions: [cond.product('abcde', 21)],
    goal: 'max',
    hints: [
      'Dacă produsul nu e 0, nicio cifră nu poate fi 0.',
      '21 = 3 · 7. Celelalte trei cifre trebuie să fie 1, ca să nu schimbe produsul.',
      'Pentru cel mai mare număr, pune cifrele mari în față: întâi 7, apoi 3, apoi cifrele 1.',
    ],
    source: '14',
  },
  {
    id: 'produs-21-min',
    pattern: 'abcde',
    text: 'Cel mai mic număr de forma {abcde} cu produsul cifrelor 21.',
    conditions: [cond.product('abcde', 21)],
    goal: 'min',
    hints: [
      '21 = 3 · 7 · 1 · 1 · 1: cifrele sunt 7, 3, 1, 1, 1.',
      'Pentru cel mai mic număr, pune cifrele mici în față și pe cele mari la coadă.',
    ],
    source: '14',
  },
  {
    id: 'produs-24-max',
    pattern: 'abcde',
    text: 'Cel mai mare număr de forma {abcde} cu produsul cifrelor 24.',
    conditions: [cond.product('abcde', 24)],
    goal: 'max',
    hints: [
      '24 se poate scrie în mai multe feluri: 8·3, 6·4, 4·3·2, 2·2·6…',
      'Vrei ca prima cifră să fie cât mai mare. Care e cea mai mare cifră care îl împarte pe 24?',
      'Prima cifră 8, apoi 24 : 8 = 3, iar restul cifrelor sunt 1.',
    ],
    source: '16',
  },
  {
    id: 'produs-24-min',
    pattern: 'abcde',
    text: 'Cel mai mic număr de forma {abcde} cu produsul cifrelor 24.',
    conditions: [cond.product('abcde', 24)],
    goal: 'min',
    hints: [
      'În față vrei cât mai mulți de 1.',
      'Dacă primele trei cifre sunt 1, ultimele două au produsul 24: 3·8 sau 4·6. Care dă numărul mai mic?',
    ],
    source: '16',
  },
  {
    id: 'produs-28-max',
    pattern: 'abcde',
    text: 'Cel mai mare număr de forma {abcde} cu produsul cifrelor 28.',
    conditions: [cond.product('abcde', 28)],
    goal: 'max',
    hints: ['28 = 4 · 7. Ce cifră pui prima?', 'Prima 7, apoi 4, apoi 1, 1, 1.'],
    source: 'fișă II.1',
  },
  {
    id: '71a8b',
    pattern: '71a8b',
    text: 'Toate numerele pare de forma {71a8b} în care b = 3 · a.',
    conditions: [cond.even('71a8b'), { label: 'b = 3 · a', test: (v) => v.b === 3 * v.a! }],
    goal: 'all',
    hints: [
      'Numărul e par când ultima lui cifră, b, e pară: b poate fi 0, 2, 4, 6, 8.',
      'b = 3 · a. Încearcă pe rând a = 0, 1, 2, 3: ce b iese? E par? E o cifră?',
      'a = 0 dă b = 0 (par), a = 2 dă b = 6 (par). a = 1 și a = 3 dau b impar, iar a ≥ 4 dă b ≥ 12, care nu e cifră.',
    ],
    source: 'fișă 1',
  },
  {
    id: 'suma-20-impar',
    pattern: 'abcde',
    text: 'Cel mai mic număr impar de forma {abcde}, cu cifre diferite, care are suma cifrelor 20.',
    conditions: [cond.odd('abcde'), cond.sum('abcde', 20), cond.distinct('abcde')],
    goal: 'min',
    hints: [
      'Ca numărul să fie mic, primele cifre trebuie să fie mici: a = 1 (nu poate fi 0), apoi b = 0.',
      'Cifrele sunt diferite, deci c nu mai poate fi 0 sau 1. Încearcă c = 2.',
      'Rămâne d + e = 20 − 1 − 0 − 2 = 17, cu e impar: d = 8, e = 9.',
    ],
    source: 'fișă 2',
  },
  {
    id: 'a23-3b5',
    pattern: 'ab',
    text: 'Răsturnatul lui {a23} este {3b5}. Află a și b.',
    conditions: [
      {
        label: 'răsturnatul lui {a23} este {3b5}',
        test: (v) => v.a !== 0 && reversed(100 * v.a! + 23) === 300 + 10 * v.b! + 5,
      },
    ],
    goal: 'all',
    showAs: 'letters',
    preview: (v) => (v.a === undefined ? null : `${v.a}23 răsturnat este 32${v.a}`),
    hints: [
      'Răsturnatul lui {a23} se citește de la coadă: {32a}.',
      'Pune {32a} sub {3b5} și compară cifră cu cifră: 3 cu 3, 2 cu b, a cu 5.',
    ],
    source: '16 / pag. 14',
  },
  {
    id: 'a2017b',
    pattern: 'a2017b',
    text: 'Toate numerele de forma {a2017b} în care a și b sunt numere pare consecutive (b = a + 2).',
    conditions: [
      { label: 'a este par', test: (v) => isEven(v.a!) },
      { label: 'b = a + 2', test: (v) => v.b === v.a! + 2 },
    ],
    goal: 'all',
    hints: [
      'a este prima cifră, deci nu poate fi 0. Cifrele pare rămase: 2, 4, 6, 8.',
      'Pentru fiecare a, b = a + 2. Pentru a = 8, b ar fi 10, care nu e cifră.',
    ],
    source: '17 / pag. 14',
  },
  {
    id: 'abc-bca-cab',
    pattern: 'abc',
    text: 'Cel mai mare număr {abc}, cu cifre diferite și nenule, pentru care {abc} > {bca} + {cab}.',
    conditions: [
      cond.nonZero('abc'),
      cond.distinct('abc'),
      {
        label: '{abc} > {bca} + {cab}',
        test: (v) => {
          const { a, b, c } = v as { a: number; b: number; c: number };
          return 100 * a + 10 * b + c > 100 * b + 10 * c + a + (100 * c + 10 * a + b);
        },
      },
    ],
    goal: 'max',
    hints: [
      'Ca {abc} să fie mai mare decât suma celorlalte două, a trebuie să fie mare, iar b și c mici.',
      'Încearcă a = 9, b = 8, c = 1: 981 > 819 + 198 = 1017? Nu! Coboară b.',
      'a = 9, b = 7, c = 1: 971 > 719 + 197 = 916. Da!',
    ],
    source: 'fișă 4',
  },
  {
    id: 'abc-bca-cab-min',
    pattern: 'abc',
    text: 'Cel mai mic număr {abc}, cu cifre diferite și nenule, pentru care {abc} > {bca} + {cab}.',
    conditions: [
      cond.nonZero('abc'),
      cond.distinct('abc'),
      {
        label: '{abc} > {bca} + {cab}',
        test: (v) => {
          const { a, b, c } = v as { a: number; b: number; c: number };
          return 100 * a + 10 * b + c > 100 * b + 10 * c + a + (100 * c + 10 * a + b);
        },
      },
    ],
    goal: 'min',
    hints: [
      'b și c cât mai mici: 1 și 2 (diferite, nenule). Acum caută cel mai mic a.',
      'a = 3: 312 > 123 + 231 = 354? Nu. a = 4: 412 > 124 + 241 = 365. Da!',
    ],
    source: 'fișă 4',
  },
];

// ---------- Fresh problems for practice ----------

/** Products that make good problems: several ways to split them into digits. */
const PRODUCTS = [6, 8, 10, 12, 14, 15, 18, 20, 21, 24, 27, 28, 30, 32, 35, 36, 40, 42, 45, 48, 54, 56, 63, 64, 72];

/** A new "product of the digits" or "sum of the digits" problem that has a solution. */
export function randomPuzzle(): Puzzle {
  const len = pick([3, 4, 5]);
  const pattern = 'abcde'.slice(0, len);
  const goal: Goal = pick(['min', 'max']);
  const word = goal === 'min' ? 'mic' : 'mare';
  for (;;) {
    const kind = pick(['product', 'sum', 'sum-parity'] as const);
    let p: Puzzle;
    if (kind === 'product') {
      const P = pick(PRODUCTS);
      p = {
        id: `rnd-p${len}-${P}-${goal}`,
        pattern,
        text: `Cel mai ${word} număr de forma {${pattern}} cu produsul cifrelor ${P}.`,
        conditions: [cond.product(pattern, P)],
        goal,
        hints:
          goal === 'max'
            ? [
                'Nicio cifră nu poate fi 0 (produsul ar fi 0).',
                'Prima cifră: cea mai mare cifră care împarte produsul. Continuă la fel cu ce rămâne.',
                'Când produsul rămas e 1, completează cu cifre de 1.',
              ]
            : [
                'Vrei cât mai mulți de 1 în față.',
                'Pune la coadă cifre cât mai mari, ca să ai nevoie de cât mai puține.',
              ],
      };
    } else {
      const S = randInt(len + 2, 9 * len - 3);
      const parity = kind === 'sum-parity' ? pick(['par', 'impar'] as const) : null;
      p = {
        id: `rnd-s${len}-${S}-${parity ?? ''}-${goal}`,
        pattern,
        text: `Cel mai ${word} număr${parity ? ` ${parity}` : ''} de forma {${pattern}} cu suma cifrelor ${S}.`,
        conditions: [
          ...(parity === 'par' ? [cond.even(pattern)] : parity === 'impar' ? [cond.odd(pattern)] : []),
          cond.sum(pattern, S),
        ],
        goal,
        hints:
          goal === 'max'
            ? [
                'Prima cifră cât mai mare: 9, dacă suma ajunge.',
                'Continuă: fiecare cifră cât mai mare din ce a rămas din sumă.',
                ...(parity ? ['Ai grijă la ultima cifră: trebuie să fie ' + (parity === 'par' ? 'pară.' : 'impară.')] : []),
              ]
            : [
                'Prima cifră cât mai mică (dar nu 0), restul sumei îl împingi spre coadă.',
                'Cifrele de la coadă cât mai mari (9), ca să rămână mici cele din față.',
                ...(parity ? ['Ai grijă la ultima cifră: trebuie să fie ' + (parity === 'par' ? 'pară.' : 'impară.')] : []),
              ],
      };
    }
    if (solve(p).length > 1) return p;
  }
}
