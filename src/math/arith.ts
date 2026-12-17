/**
 * Addition and subtraction the 5th-grade way:
 *  - expressions with ( ) and [ ], evaluated one step at a time
 *    (brackets first, then left to right), and "opening" a bracket
 *    after a minus, which flips the signs inside;
 *  - column additions/subtractions with hidden digits (3a6b + 48bb = 7b68);
 *  - 3×3 magic squares.
 * Pure functions, no DOM.
 */
import { randInt, shuffle } from './numbers';

// ---------------------------------------------------------------- expressions

export type Op = '+' | '-';
export type Bracket = '(' | '[';
export type Term = number | { bracket: Bracket; seq: Seq };
/** t0 op0 t1 op1 t2 … — `ops.length === terms.length - 1`. */
export interface Seq {
  terms: Term[];
  ops: Op[];
}
/** Where a sequence sits: indices of the bracket terms from the top. */
export type Path = number[];

const CLOSE: Record<Bracket, string> = { '(': ')', '[': ']' };
export const SIGN: Record<Op, string> = { '+': '+', '-': '−' };

/** "35 - (90 - 67) - [41 - (23 + 17)]" (also accepts the − sign). */
export function parse(src: string): Seq {
  const tokens = src.replace(/−/g, '-').match(/\d+|[-+()[\]]/g) ?? [];
  let i = 0;
  function seq(): Seq {
    const s: Seq = { terms: [term()], ops: [] };
    while (tokens[i] === '+' || tokens[i] === '-') {
      s.ops.push(tokens[i++] as Op);
      s.terms.push(term());
    }
    return s;
  }
  function term(): Term {
    const t = tokens[i++];
    if (t === '(' || t === '[') {
      const inner = seq();
      if (tokens[i++] !== CLOSE[t]) throw new Error(`Unbalanced: ${src}`);
      return { bracket: t, seq: inner };
    }
    if (t === undefined || !/^\d+$/.test(t)) throw new Error(`Bad expression: ${src}`);
    return Number(t);
  }
  const s = seq();
  if (i !== tokens.length) throw new Error(`Bad expression: ${src}`);
  return s;
}

export const termValue = (t: Term): number => (typeof t === 'number' ? t : evaluate(t.seq));

export function evaluate(s: Seq): number {
  return s.ops.reduce((acc, op, k) => (op === '+' ? acc + termValue(s.terms[k + 1]!) : acc - termValue(s.terms[k + 1]!)), termValue(s.terms[0]!));
}

export function show(s: Seq): string {
  const t = (x: Term): string => (typeof x === 'number' ? String(x) : `${x.bracket}${show(x.seq)}${CLOSE[x.bracket]}`);
  return s.terms.map((x, k) => (k === 0 ? t(x) : ` ${SIGN[s.ops[k - 1]!]} ${t(x)}`)).join('');
}

export function seqAt(s: Seq, path: Path): Seq {
  return path.reduce((cur, k) => (cur.terms[k] as { seq: Seq }).seq, s);
}

const isFlat = (s: Seq) => s.terms.every((t) => typeof t === 'number');

/** Natural numbers only: every intermediate result must be ≥ 0. */
export function staysNatural(s: Seq): boolean {
  let acc = 0;
  for (let k = 0; k < s.terms.length; k++) {
    const t = s.terms[k]!;
    if (typeof t !== 'number' && !staysNatural(t.seq)) return false;
    const v = termValue(t);
    acc = k === 0 ? v : s.ops[k - 1] === '+' ? acc + v : acc - v;
    if (acc < 0) return false;
  }
  return true;
}

export type MoveCheck = 'ok' | 'bracket-first' | 'left-first';

/** Is doing operation `i` of the sequence at `path` allowed right now? */
export function checkMove(s: Seq, path: Path, i: number): MoveCheck {
  const inner = seqAt(s, path);
  if (!isFlat(inner)) return 'bracket-first';
  return i === 0 ? 'ok' : 'left-first';
}

/** Every allowed move: the first operation of each innermost sequence. */
export function moves(s: Seq): Path[] {
  const out: Path[] = [];
  const walk = (cur: Seq, path: Path) => {
    if (isFlat(cur)) {
      if (cur.ops.length > 0) out.push(path);
      return;
    }
    cur.terms.forEach((t, k) => typeof t !== 'number' && walk(t.seq, [...path, k]));
  };
  walk(s, []);
  return out;
}

// JSON, not structuredClone: the UI passes in Svelte state proxies, which cannot be cloned that way
const clone = (s: Seq): Seq => JSON.parse(JSON.stringify(s)) as Seq;

/** A bracket that holds a single number is just that number. */
function unwrap(s: Seq): Seq {
  return {
    ops: s.ops,
    terms: s.terms.map((t) => {
      if (typeof t === 'number') return t;
      const inner = unwrap(t.seq);
      return inner.terms.length === 1 ? inner.terms[0]! : { bracket: t.bracket, seq: inner };
    }),
  };
}

/** Do the first operation of the sequence at `path`; brackets left with one number disappear. */
export function step(s: Seq, path: Path): Seq {
  const next = clone(s);
  const inner = seqAt(next, path);
  const a = inner.terms[0] as number;
  const b = inner.terms[1] as number;
  const v = inner.ops[0] === '+' ? a + b : a - b;
  inner.terms.splice(0, 2, v);
  inner.ops.splice(0, 1);
  return unwrap(next);
}

/** All allowed moves at once, as the notebook does (every innermost bracket in one line). */
export function stepAll(s: Seq): Seq {
  let next = s;
  // Deepest first, so paths of the others stay valid
  for (const path of moves(s).sort((p, q) => q.length - p.length)) next = step(next, path);
  return next;
}

/** The value of the expression the wrong way round, for "see why the order matters". */
export function wrongWay(s: Seq, i: number): number | null {
  if (!isFlat(s) || i === 0) return null;
  const terms = [...(s.terms as number[])];
  const ops = [...s.ops];
  const v = ops[i] === '+' ? terms[i]! + terms[i + 1]! : terms[i]! - terms[i + 1]!;
  if (v < 0) return null;
  terms.splice(i, 2, v);
  ops.splice(i, 1);
  return evaluate({ terms, ops });
}

/**
 * Open the brackets of the top level: a − (b − c) → a − b + c.
 * A minus in front flips every sign inside; a plus keeps them.
 */
export function openBrackets(s: Seq): Seq {
  const out: Seq = { terms: [], ops: [] };
  s.terms.forEach((t, k) => {
    const before: Op = k === 0 ? '+' : s.ops[k - 1]!;
    if (typeof t === 'number') {
      if (k > 0) out.ops.push(before);
      out.terms.push(t);
      return;
    }
    const inner = openBrackets(t.seq);
    const flip = (op: Op): Op => (before === '-' ? (op === '+' ? '-' : '+') : op);
    inner.terms.forEach((x, j) => {
      const op = j === 0 ? before : flip(inner.ops[j - 1]!);
      if (out.terms.length > 0) out.ops.push(op);
      out.terms.push(x);
    });
  });
  return out;
}

/** Expressions to practise "brackets first, then left to right". */
export const NOTEBOOK_EXPRESSIONS = [
  '10 - (14 - 14)',
  '100 - (43 - 19)',
  '225 - (160 + 41)',
  '35 - (90 - 67) - [41 - (23 + 17)]',
] as const;

/** A random expression with natural intermediate results and at least one bracket. */
export function randomExpression(): Seq {
  for (;;) {
    const n = () => randInt(2, 9) * (Math.random() < 0.6 ? 10 : 1) + randInt(0, 9);
    const op = (): Op => (Math.random() < 0.5 ? '+' : '-');
    const shape = randInt(0, 3);
    const src = [
      `${randInt(100, 300)} - (${n()} ${op()} ${n()})`,
      `${randInt(100, 300)} - (${n()} ${op()} ${n()}) ${op()} ${n()}`,
      `${randInt(50, 99)} + (${n()} - ${n()}) - ${n()}`,
      `${randInt(150, 400)} - [${n()} + (${n()} - ${n()})]`,
    ][shape]!;
    const s = parse(src);
    if (staysNatural(s)) return s;
  }
}

/** A bracket after a sign, for practising how the signs change when it is opened. */
export function randomOpening(): Seq {
  for (;;) {
    const before: Op = Math.random() < 0.75 ? '-' : '+';
    const k = randInt(2, 3);
    const inner = Array.from({ length: k }, () => randInt(5, 60));
    const ops = Array.from({ length: k - 1 }, (): Op => (Math.random() < 0.5 ? '+' : '-'));
    const src = `${randInt(150, 300)} ${before} (${inner.map((x, j) => (j === 0 ? x : `${ops[j - 1]} ${x}`)).join(' ')})`;
    const s = parse(src);
    if (staysNatural(s) && staysNatural(openBrackets(s))) return s;
  }
}

// ---------------------------------------------------------- hidden-digit sums

export interface ColumnPuzzle {
  id: string;
  /** Number patterns with digits and letters: "3a6b". */
  top: string;
  bottom: string;
  op: Op;
  result: string;
  source?: string;
}

export type Digits = Record<string, number>;

export const NOTEBOOK_COLUMNS: readonly ColumnPuzzle[] = [
  { id: '3a6b', top: '3a6b', bottom: '48bb', op: '+', result: '7b68', source: 'Problemă din caiet' },
  { id: 'abc-xy', top: 'abc', bottom: 'xy', op: '-', result: '989', source: 'Problemă din caiet' },
  { id: '4a7', top: '4a7', bottom: 'b38', op: '+', result: '1005' },
  { id: 'a5', top: 'a5', bottom: '3b', op: '+', result: '82' },
  { id: '8a2', top: '8a2', bottom: '3b', op: '-', result: '7b5' },
  { id: '5a3', top: '5a3', bottom: 'b48', op: '-', result: '29c' },
];

export function columnLetters(p: ColumnPuzzle): string[] {
  return [...new Set((p.top + p.bottom + p.result).replace(/\d/g, '').split(''))].sort();
}

/** The number a pattern stands for, or null while a letter is missing. */
export function patternValue(pattern: string, d: Partial<Digits>): number | null {
  let v = 0;
  for (const ch of pattern) {
    const x = /\d/.test(ch) ? Number(ch) : d[ch];
    if (x === undefined) return null;
    v = v * 10 + x;
  }
  return v;
}

/** A number with two or more digits does not start with 0. */
export function leadOk(pattern: string, d: Partial<Digits>): boolean {
  const first = pattern[0]!;
  if (pattern.length < 2) return true;
  return /\d/.test(first) ? first !== '0' : d[first] !== 0;
}

export function columnHolds(p: ColumnPuzzle, d: Digits): boolean {
  const a = patternValue(p.top, d)!;
  const b = patternValue(p.bottom, d)!;
  const r = patternValue(p.result, d)!;
  return [p.top, p.bottom, p.result].every((x) => leadOk(x, d)) && (p.op === '+' ? a + b : a - b) === r;
}

/** Every assignment of digits to the letters that makes the column sum true. */
export function solveColumn(p: ColumnPuzzle): Digits[] {
  const letters = columnLetters(p);
  const out: Digits[] = [];
  const d: Digits = {};
  const go = (k: number) => {
    if (k === letters.length) {
      if (columnHolds(p, d)) out.push({ ...d });
      return;
    }
    for (let x = 0; x <= 9; x++) {
      d[letters[k]!] = x;
      go(k + 1);
    }
    delete d[letters[k]!];
  };
  go(0);
  return out;
}

export interface Column {
  top: string;
  bottom: string;
  result: string;
  /** Carry (addition) or borrow (subtraction) coming in from the right. */
  carryIn: number | null;
  carryOut: number | null;
  /** The digit this column really gives, or null while something is missing. */
  digit: number | null;
  ok: boolean | null;
}

/** The written method, column by column from the right, as far as the known digits allow. */
export function columns(p: ColumnPuzzle, d: Partial<Digits>): Column[] {
  const width = Math.max(p.top.length, p.bottom.length, p.result.length);
  const at = (s: string, j: number) => s[s.length - 1 - j] ?? '';
  const val = (ch: string): number | null => (ch === '' ? 0 : /\d/.test(ch) ? Number(ch) : (d[ch] ?? null));
  const out: Column[] = [];
  let carry: number | null = 0;
  for (let j = 0; j < width; j++) {
    const t = at(p.top, j);
    const b = at(p.bottom, j);
    const r = at(p.result, j);
    const x = val(t);
    const y = val(b);
    const z = r === '' ? null : val(r);
    let digit: number | null = null;
    let carryOut: number | null = null;
    if (x !== null && y !== null && carry !== null) {
      if (p.op === '+') {
        const s: number = x + y + carry;
        digit = s % 10;
        carryOut = s >= 10 ? 1 : 0;
      } else {
        const s: number = x - y - carry;
        digit = (s + 10) % 10;
        carryOut = s < 0 ? 1 : 0;
      }
    }
    const ok = digit === null || (z === null && r !== '') ? null : r === '' ? digit === 0 && carryOut === 0 : digit === z;
    out.push({ top: t, bottom: b, result: r, carryIn: carry, carryOut, digit, ok });
    carry = carryOut;
  }
  return out;
}

const LETTERS = ['a', 'b', 'c'];

/** Hide two or three digits of a real addition/subtraction so that exactly one answer works. */
export function randomColumn(): ColumnPuzzle {
  for (;;) {
    const op: Op = Math.random() < 0.6 ? '+' : '-';
    let x = randInt(100, 999);
    let y = randInt(op === '+' ? 100 : 10, 999);
    if (op === '-' && y > x) [x, y] = [y, x];
    const r = op === '+' ? x + y : x - y;
    if (r < 10) continue;
    const strs = [String(x), String(y), String(r)];
    const spots = shuffle(strs.flatMap((s, i) => s.split('').map((_, j) => [i, j] as const))).slice(0, randInt(2, 3));
    // Letters in reading order: a before b before c
    spots.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    spots.forEach(([i, j], k) => {
      const s = strs[i]!;
      strs[i] = s.slice(0, j) + LETTERS[k] + s.slice(j + 1);
    });
    const p: ColumnPuzzle = { id: 'random', top: strs[0]!, bottom: strs[1]!, op, result: strs[2]! };
    if (solveColumn(p).length === 1) return p;
  }
}

// --------------------------------------------------------------- magic squares

/** Rows, columns and diagonals of a 3×3 grid, as cell indices 0..8. */
export const LINES: readonly (readonly [number, number, number])[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

/** Every 3×3 magic square: centre c, the rest from two numbers a and b. The magic sum is 3·c. */
export function magic(c: number, a: number, b: number): number[] {
  return [c + a, c - a - b, c + b, c - a + b, c, c + a - b, c - b, c + a + b, c - a];
}

export const isMagic = (cells: readonly number[], sum: number): boolean => LINES.every((l) => l.reduce((acc, k) => acc + cells[k]!, 0) === sum);

/** The notebook square: magic sum 21, five cells to find (a, b, c, d, e). */
export const NOTEBOOK_SQUARE = { cells: magic(7, 3, 1), hidden: [0, 4, 5, 6, 8], sum: 21 };

/** Can the hidden cells be found one at a time, each from a line with a single gap? */
export function solvableByLines(hidden: readonly number[]): boolean {
  const unknown = new Set(hidden);
  let progress = true;
  while (unknown.size > 0 && progress) {
    progress = false;
    for (const l of LINES) {
      const gaps = l.filter((k) => unknown.has(k));
      if (gaps.length === 1) {
        unknown.delete(gaps[0]!);
        progress = true;
      }
    }
  }
  return unknown.size === 0;
}

/** A random magic square of different positive numbers, with `count` cells to find. */
export function randomSquare(count = 5): { cells: number[]; hidden: number[]; sum: number } {
  for (;;) {
    const c = randInt(6, 15);
    const a = randInt(1, 5) * (Math.random() < 0.5 ? 1 : -1);
    const b = randInt(1, 5) * (Math.random() < 0.5 ? 1 : -1);
    const cells = magic(c, a, b);
    if (cells.some((x) => x <= 0) || new Set(cells).size < 9) continue;
    const hidden = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, count).sort((x, y) => x - y);
    if (solvableByLines(hidden)) return { cells, hidden, sum: 3 * c };
  }
}
