import { describe, expect, it } from 'vitest';
import {
  checkMove,
  columns,
  evaluate,
  isMagic,
  magic,
  moves,
  NOTEBOOK_COLUMNS,
  NOTEBOOK_EXPRESSIONS,
  NOTEBOOK_SQUARE,
  openBrackets,
  parse,
  randomColumn,
  randomExpression,
  randomOpening,
  randomSquare,
  show,
  solvableByLines,
  solveColumn,
  staysNatural,
  step,
  stepAll,
  wrongWay,
} from './arith';

const solveFully = (src: string) => {
  let s = parse(src);
  const lines = [show(s)];
  while (s.terms.length > 1) {
    s = stepAll(s);
    lines.push(show(s));
  }
  return lines;
};

describe('expressions', () => {
  it('evaluates the notebook exercises', () => {
    expect(NOTEBOOK_EXPRESSIONS.map((e) => evaluate(parse(e)))).toEqual([10, 76, 24, 11]);
  });

  it('steps through brackets like the notebook', () => {
    expect(solveFully('35 - (90 - 67) - [41 - (23 + 17)]')).toEqual([
      '35 − (90 − 67) − [41 − (23 + 17)]',
      '35 − 23 − [41 − 40]',
      '35 − 23 − 1',
      '12 − 1',
      '11',
    ]);
  });

  it('only allows the innermost bracket, then left to right', () => {
    const s = parse('35 - (90 - 67) - 1');
    expect(checkMove(s, [], 0)).toBe('bracket-first');
    expect(checkMove(s, [1], 0)).toBe('ok');
    const flat = step(s, [1]);
    expect(show(flat)).toBe('35 − 23 − 1');
    expect(checkMove(flat, [], 1)).toBe('left-first');
    expect(wrongWay(flat, 1)).toBe(13);
    expect(moves(parse('5 + [10 - (3 + 2)] - (4 - 1)'))).toEqual([[1, 1], [2]]);
  });

  it('opens brackets, flipping signs after a minus', () => {
    expect(show(openBrackets(parse('100 - (43 - 19)')))).toBe('100 − 43 + 19');
    expect(show(openBrackets(parse('225 - (160 + 41)')))).toBe('225 − 160 − 41');
    expect(show(openBrackets(parse('50 + (30 - 8)')))).toBe('50 + 30 − 8');
    expect(show(openBrackets(parse('100 - [50 - (20 - 5)]')))).toBe('100 − 50 + 20 − 5');
    for (const e of NOTEBOOK_EXPRESSIONS) expect(evaluate(openBrackets(parse(e)))).toBe(evaluate(parse(e)));
  });

  it('random exercises stay in ℕ all the way', () => {
    for (let k = 0; k < 200; k++) {
      expect(staysNatural(randomExpression())).toBe(true);
      const o = randomOpening();
      expect(staysNatural(openBrackets(o))).toBe(true);
      expect(evaluate(openBrackets(o))).toBe(evaluate(o));
    }
  });
});

describe('hidden digits', () => {
  it('solves the notebook problems', () => {
    expect(solveColumn(NOTEBOOK_COLUMNS[0]!)).toEqual([{ a: 0, b: 9 }]);
    expect(solveColumn(NOTEBOOK_COLUMNS[1]!)).toEqual([{ a: 9, b: 9, c: 9, x: 1, y: 0 }]);
  });

  it.each(NOTEBOOK_COLUMNS.map((p) => [p.id, p] as const))('%s has exactly one answer', (_, p) => {
    expect(solveColumn(p)).toHaveLength(1);
  });

  it('runs the written method with carries', () => {
    const cols = columns(NOTEBOOK_COLUMNS[0]!, { a: 0, b: 9 });
    expect(cols.map((c) => c.digit)).toEqual([8, 6, 9, 7]);
    expect(cols.map((c) => c.carryOut)).toEqual([1, 1, 0, 0]);
    expect(cols.every((c) => c.ok)).toBe(true);
    // b = 4 gets the units right but breaks the tens
    const wrong = columns(NOTEBOOK_COLUMNS[0]!, { b: 4 });
    expect(wrong[0]!.ok).toBe(true);
    expect(wrong[1]!.ok).toBe(false);
    // Borrowing in subtraction: 812 − 37 = 775
    const sub = columns({ id: '', top: '812', bottom: '37', op: '-', result: '775' }, {});
    expect(sub.map((c) => c.digit)).toEqual([5, 7, 7]);
    expect(sub.every((c) => c.ok)).toBe(true);
  });

  it('random puzzles have one answer', () => {
    for (let k = 0; k < 30; k++) expect(solveColumn(randomColumn())).toHaveLength(1);
  });
});

describe('magic squares', () => {
  it('the notebook square works and can be solved line by line', () => {
    expect(NOTEBOOK_SQUARE.cells).toEqual([10, 3, 8, 5, 7, 9, 6, 11, 4]);
    expect(isMagic(NOTEBOOK_SQUARE.cells, 21)).toBe(true);
    expect(solvableByLines(NOTEBOOK_SQUARE.hidden)).toBe(true);
  });

  it('every formula square is magic', () => {
    expect(isMagic(magic(10, 2, -3), 30)).toBe(true);
    for (let k = 0; k < 50; k++) {
      const s = randomSquare();
      expect(isMagic(s.cells, s.sum)).toBe(true);
      expect(new Set(s.cells).size).toBe(9);
      expect(solvableByLines(s.hidden)).toBe(true);
    }
  });
});
