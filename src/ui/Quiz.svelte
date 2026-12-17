<script lang="ts">
  /**
   * One-question-at-a-time quiz with immediate feedback. The best score is
   * kept in this browser only (localStorage), never sent anywhere.
   */
  import { onMount, tick } from 'svelte';
  import { rich } from './rich';

  interface Question {
    q: string;
    options: string[];
    answer: number;
    why: string;
    stars: 1 | 2 | 3;
  }

  interface Props {
    questions: Question[];
    bonus: { q: string; a: string }[];
    /** Key for remembering the best score, e.g. "numere-naturale/clase". */
    storageKey: string;
  }

  let { questions, bonus, storageKey }: Props = $props();

  let index = $state(0);
  let selected = $state<number | null>(null);
  let checked = $state(false);
  let score = $state(0);
  let done = $state(false);
  let best = $state<number | null>(null);
  let heading: HTMLElement | undefined = $state();

  const current = $derived(questions[index]!);
  const total = $derived(questions.length);
  const correct = $derived(checked && selected === current.answer);
  const letters = 'abcdefgh';
  const key = $derived(`quiz:${storageKey}`);

  onMount(() => {
    try {
      const saved = Number(localStorage.getItem(key));
      if (saved > 0) best = saved;
    } catch {
      // Storage can be disabled; the quiz works without it
    }
  });

  function check() {
    if (selected === null || checked) return;
    checked = true;
    if (selected === current.answer) score++;
  }

  async function next() {
    if (index + 1 >= total) {
      done = true;
      if (best === null || score > best) {
        best = score;
        try {
          localStorage.setItem(key, String(score));
        } catch {
          // see above
        }
      }
    } else {
      index++;
      selected = null;
      checked = false;
    }
    await tick();
    heading?.focus();
  }

  async function restart() {
    index = 0;
    selected = null;
    checked = false;
    score = 0;
    done = false;
    await tick();
    heading?.focus();
  }

  const STARS = { 1: 'ușoară', 2: 'medie', 3: 'grea' } as const;
  const starsLabel = (n: 1 | 2 | 3) => `Dificultate: ${STARS[n]}`;
  const scoreMessage = $derived(
    score === total
      ? 'Perfect! Ești gata pentru problemele bonus.'
      : score >= total * 0.6
        ? 'Foarte bine! Mai citește o dată explicațiile pentru cele greșite.'
        : 'Nu-i nimic: mai joacă-te puțin cu lecția și apoi mai încearcă o dată.',
  );
</script>

<div class="quiz">
  {#if !done}
    <div class="quiz__top">
      <span>Întrebarea {index + 1} din {total}</span>
      <span class="stars" title={starsLabel(current.stars)} aria-label={starsLabel(current.stars)}>
        {'★'.repeat(current.stars)}<span class="stars__off">{'★'.repeat(3 - current.stars)}</span>
      </span>
    </div>
    <div class="progress" aria-hidden="true"><span style:width="{(index / total) * 100}%"></span></div>

    <fieldset class="card">
      <legend class="visually-hidden">{current.q.replace(/[{}]/g, '')}</legend>
      <h2 tabindex="-1" bind:this={heading}>{@html rich(current.q)}</h2>
      <div class="options">
        {#each current.options as option, i (i)}
          {@const isAnswer = checked && i === current.answer}
          {@const isWrongPick = checked && i === selected && i !== current.answer}
          <label class="option" class:option--right={isAnswer} class:option--wrong={isWrongPick}>
            <input type="radio" name="answer" value={i} bind:group={selected} disabled={checked} />
            <span class="letter" aria-hidden="true">{isAnswer ? '✓' : isWrongPick ? '✗' : letters[i]}</span>
            <span>{@html rich(option)}</span>
          </label>
        {/each}
      </div>

      {#if checked}
        <div class="feedback" class:feedback--right={correct} role="status">
          <p class="feedback__head">{correct ? 'Corect!' : 'Nu chiar.'}</p>
          {#if !correct}
            <p>Răspunsul corect: {@html rich(current.options[current.answer]!)}</p>
          {/if}
          <p>{@html rich(current.why)}</p>
        </div>
      {/if}

      <div class="actions">
        {#if !checked}
          <button type="button" class="button" disabled={selected === null} onclick={check}>Verifică</button>
        {:else}
          <button type="button" class="button" onclick={next}>
            {index + 1 >= total ? 'Vezi rezultatul' : 'Următoarea întrebare'}
          </button>
        {/if}
      </div>
    </fieldset>
  {:else}
    <div class="card result">
      <h2 tabindex="-1" bind:this={heading}>Ai răspuns corect la {score} din {total}!</h2>
      <p class="result__stars" aria-hidden="true">
        {#each questions as _, i (i)}<span class:on={i < score}>★</span>{/each}
      </p>
      <p>{scoreMessage}</p>
      {#if best !== null && best > score}
        <p class="muted">Cel mai bun rezultat al tău: {best} din {total}.</p>
      {/if}
      <button type="button" class="button" onclick={restart}>Mai încearcă o dată</button>
    </div>
  {/if}

  {#if bonus.length}
    <section class="bonus">
      <h2>Probleme bonus, din caiet</h2>
      <p class="muted">Nu au variante de răspuns. Rezolvă-le pe caiet, apoi vezi rezolvarea.</p>
      {#each bonus as b, i (i)}
        <div class="card bonus__item">
          <p><strong>{total + i + 1}.</strong> {@html rich(b.q)}</p>
          <details>
            <summary>Arată rezolvarea</summary>
            <p>{@html rich(b.a)}</p>
          </details>
        </div>
      {/each}
    </section>
  {/if}
</div>

<style>
  .quiz {
    display: grid;
    gap: var(--space-4);
  }

  .quiz__top {
    display: flex;
    justify-content: space-between;
    font-weight: 700;
    color: var(--ink-2);
  }

  .stars {
    color: #e0a000;
    letter-spacing: 2px;
  }

  .stars__off {
    color: var(--border);
  }

  .progress {
    height: 8px;
    border-radius: 4px;
    background: var(--border);
    overflow: hidden;
  }

  .progress span {
    display: block;
    height: 100%;
    background: var(--brand);
    transition: width 0.3s;
  }

  .card {
    margin: 0;
    padding: var(--space-6);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface-raised);
    box-shadow: var(--shadow);
  }

  fieldset {
    min-width: 0;
  }

  h2 {
    font-size: var(--text-lg);
    line-height: 1.35;
    margin-bottom: var(--space-4);
  }

  h2:focus {
    outline: none;
  }

  .options {
    display: grid;
    gap: var(--space-2);
  }

  .option {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    min-height: 56px;
    padding: var(--space-2) var(--space-4);
    border: 2px solid var(--border);
    border-radius: var(--radius-sm);
    cursor: pointer;
  }

  .option:has(input:checked) {
    border-color: var(--brand);
    background: #eef4fd;
  }

  .option:has(input:focus-visible) {
    outline: 3px solid var(--focus);
    outline-offset: 2px;
  }

  .option:has(input:disabled) {
    cursor: default;
  }

  .option input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }

  .letter {
    flex: none;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: var(--surface);
    border: 2px solid var(--border);
    font-weight: 700;
  }

  .option--right {
    border-color: #00873a !important;
    background: #e8f6ee !important;
  }

  .option--right .letter {
    background: #00873a;
    border-color: #00873a;
    color: #fff;
  }

  .option--wrong {
    border-color: #c82828 !important;
    background: #fbecec !important;
  }

  .option--wrong .letter {
    background: #c82828;
    border-color: #c82828;
    color: #fff;
  }

  .feedback {
    margin-top: var(--space-4);
    padding: var(--space-3) var(--space-4);
    border-left: 5px solid #c25e00;
    border-radius: var(--radius-sm);
    background: #fff5e8;
  }

  .feedback--right {
    border-left-color: #00873a;
    background: #e8f6ee;
  }

  .feedback p {
    margin: 0 0 var(--space-1);
  }

  .feedback__head {
    font-weight: 700;
    font-size: var(--text-lg);
  }

  .actions {
    margin-top: var(--space-4);
  }

  .button:disabled {
    opacity: 0.45;
    cursor: default;
  }

  .result {
    text-align: center;
  }

  .result__stars {
    font-size: 1.8rem;
    color: var(--border);
    letter-spacing: 4px;
  }

  .result__stars .on {
    color: #e0a000;
  }

  .bonus {
    margin-top: var(--space-6);
  }

  .bonus h2 {
    font-size: var(--text-xl);
    margin-bottom: var(--space-2);
  }

  .bonus__item {
    margin-top: var(--space-3);
    padding: var(--space-4);
    box-shadow: none;
  }

  .bonus__item p {
    margin: 0;
  }

  details {
    margin-top: var(--space-2);
  }

  summary {
    min-height: var(--touch);
    display: flex;
    align-items: center;
    color: var(--brand);
    font-weight: 700;
    cursor: pointer;
  }

  details p {
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-sm);
    background: var(--surface);
  }

  .muted {
    color: var(--ink-2);
  }
</style>
