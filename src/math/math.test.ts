import { describe, expect, it } from 'vitest';
import {
  compareWhy,
  decompose,
  digitValue,
  fmt,
  grouped,
  NBSP,
  parseNumber,
  placeName,
  randomNumber,
  reversed,
  roundTo,
  toWords,
} from './numbers';
import { answers, NOTEBOOK, randomPuzzle, solve, type Puzzle } from './puzzles';

describe('toWords', () => {
  it.each([
    [0, 'zero'],
    [1, 'unu'],
    [2, 'doi'],
    [12, 'doisprezece'],
    [14, 'paisprezece'],
    [16, 'șaisprezece'],
    [20, 'douăzeci'],
    [21, 'douăzeci și unu'],
    [22, 'douăzeci și doi'],
    [100, 'o sută'],
    [101, 'o sută unu'],
    [200, 'două sute'],
    [320, 'trei sute douăzeci'],
    [1000, 'o mie'],
    [1001, 'o mie unu'],
    [2000, 'două mii'],
    [12000, 'douăsprezece mii'],
    [19000, 'nouăsprezece mii'],
    [20000, 'douăzeci de mii'],
    [22000, 'douăzeci și două de mii'],
    [100000, 'o sută de mii'],
    [400000, 'patru sute de mii'],
    [1000000, 'un milion'],
    [2000000, 'două milioane'],
    [21000000, 'douăzeci și unu de milioane'],
    [1000000000, 'un miliard'],
  ])('%i → %s', (n, words) => expect(toWords(n)).toBe(words));

  it('reads the numbers from the class table in the notebook', () => {
    expect(toWords(1241234567)).toBe(
      'un miliard două sute patruzeci și unu de milioane două sute treizeci și patru de mii cinci sute șaizeci și șapte',
    );
    expect(toWords(703400124)).toBe('șapte sute trei milioane patru sute de mii o sută douăzeci și patru');
    expect(toWords(98760054321)).toBe(
      'nouăzeci și opt de miliarde șapte sute șaizeci de milioane cincizeci și patru de mii trei sute douăzeci și unu',
    );
  });

  it('never leaves double spaces or a stray "de"', () => {
    for (let k = 0; k < 2000; k++) {
      const w = toWords(randomNumber(1 + (k % 12)));
      expect(w).not.toMatch(/ {2}|^ | $|de de/);
    }
  });
});

describe('writing numbers', () => {
  it('groups digits by three from the right', () => {
    expect(grouped(1241234567)).toBe(['1', '241', '234', '567'].join(NBSP));
    expect(fmt(8243)).toBe('8243');
    expect(fmt(61995)).toBe(`61${NBSP}995`);
  });

  it('reads what students type', () => {
    expect(parseNumber('703 400 124')).toBe(703400124);
    expect(parseNumber('1.000')).toBe(1000);
    expect(parseNumber('12a')).toBeNull();
    expect(parseNumber('')).toBeNull();
  });

  it('names orders and classes', () => {
    expect(placeName(0)).toBe('unități');
    expect(placeName(4)).toBe('zeci de mii');
    expect(placeName(8)).toBe('sute de milioane');
    expect(placeName(9)).toBe('unități de miliarde');
    expect(digitValue(4735, 2)).toBe(700);
  });
});

describe('general form', () => {
  it('decomposes in base 10', () => {
    expect(decompose(320).map((t) => t.digit * t.power)).toEqual([300, 20, 0]);
    expect(decompose(4735).map((t) => t.power)).toEqual([1000, 100, 10, 1]);
  });

  it('ab + ba is always 11 · (a + b)', () => {
    for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) expect(10 * a + b + reversed(10 * a + b)).toBe(11 * (a + b));
  });

  it('reverses numbers, dropping leading zeros', () => {
    expect(reversed(523)).toBe(325);
    expect(reversed(320)).toBe(23);
  });
});

describe('rounding and comparing', () => {
  it('rounds the notebook way: 0–4 down, 5–9 up', () => {
    expect(roundTo(5449, 100)).toBe(5400);
    expect(roundTo(5450, 100)).toBe(5500);
    expect(roundTo(1541, 100)).toBe(1500);
    expect(roundTo(1451, 100)).toBe(1500);
    expect(roundTo(95, 10)).toBe(100);
    expect(roundTo(4, 10)).toBe(0);
  });

  it('5aa9 rounded to hundreds is 5a00 only for a = 0…4 (ex. 21)', () => {
    const ok = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((a) => roundTo(5009 + 110 * a, 100) === 5000 + 100 * a);
    expect(ok).toEqual([0, 1, 2, 3, 4]);
  });

  it('explains comparisons', () => {
    expect(compareWhy(999, 1000)).toEqual({ sign: '<', byLength: true, pos: -1 });
    expect(compareWhy(8243, 8199)).toEqual({ sign: '>', byLength: false, pos: 1 });
    expect(compareWhy(7, 7).sign).toBe('=');
  });
});

describe('notebook puzzles', () => {
  const byId = (id: string) => NOTEBOOK.find((p) => p.id === id)!;
  it.each([
    ['produs-21-max', [73111]],
    ['produs-21-min', [11137]],
    ['produs-24-max', [83111]],
    ['produs-24-min', [11138]],
    ['produs-28-max', [74111]],
    ['71a8b', [71080, 71286]],
    ['suma-20-impar', [10289]],
    ['a23-3b5', [52]],
    ['a2017b', [220174, 420176, 620178]],
    ['abc-bca-cab', [971]],
    ['abc-bca-cab-min', [412]],
  ])('%s → %j (as in the notebook)', (id, expected) => expect(answers(byId(id))).toEqual(expected));

  it('every puzzle has a solution, hints and a unique id', () => {
    expect(new Set(NOTEBOOK.map((p) => p.id)).size).toBe(NOTEBOOK.length);
    for (const p of NOTEBOOK) {
      expect(solve(p).length, p.id).toBeGreaterThan(0);
      expect(p.hints.length, p.id).toBeGreaterThan(0);
    }
  });

  it('without "distinct digits", 10199 would beat 10289', () => {
    const p: Puzzle = { ...byId('suma-20-impar'), conditions: byId('suma-20-impar').conditions.slice(0, 2) };
    expect(answers(p)).toEqual([10199]);
  });

  it('random puzzles always have more than one candidate', () => {
    for (let k = 0; k < 30; k++) expect(solve(randomPuzzle()).length).toBeGreaterThan(1);
  });
});
