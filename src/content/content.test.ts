import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { CHAPTERS } from '../shared/curriculum';

const dir = (...p: string[]) => join(import.meta.dirname, ...p);

interface QuizFile {
  questions: { q: string; options: string[]; answer: number; why: string; stars: number }[];
  bonus?: { q: string; a: string }[];
}

const lessons = CHAPTERS.flatMap((c) => c.lessons.map((l) => `${c.id}/${l.id}`));
const load = (id: string) => parse(readFileSync(dir('quiz', `${id}.yaml`), 'utf8')) as QuizFile;

describe('every lesson has its content', () => {
  it.each(lessons)('%s has a theory page and a quiz', (id) => {
    expect(existsSync(dir('learn', `${id}.md`))).toBe(true);
    expect(existsSync(dir('quiz', `${id}.yaml`))).toBe(true);
  });
});

describe('quizzes', () => {
  // A YAML slip ("1 241, 3" or "a: b" inside [ ... ]) silently splits or merges options
  it.each(lessons)('%s: six questions, four options each, answers in range', (id) => {
    const quiz = load(id);
    expect(quiz.questions).toHaveLength(6);
    for (const q of quiz.questions) {
      expect(q.options, q.q).toHaveLength(4);
      expect(q.answer, q.q).toBeLessThan(q.options.length);
      expect(new Set(q.options).size, q.q).toBe(4);
    }
  });

  it.each(lessons)('%s: {…} markup is balanced', (id) => {
    const quiz = load(id);
    const texts = quiz.questions.flatMap((q) => [q.q, q.why, ...q.options]).concat((quiz.bonus ?? []).flatMap((b) => [b.q, b.a]));
    for (const t of texts) expect(t.replace(/\{[^{}]+\}/g, ''), t).not.toMatch(/[{}]/);
  });

  it('uses every answer position, so “always b” is not a strategy', () => {
    const positions = new Set(lessons.flatMap((id) => load(id).questions.map((q) => q.answer)));
    expect([...positions].sort()).toEqual([0, 1, 2, 3]);
  });
});
