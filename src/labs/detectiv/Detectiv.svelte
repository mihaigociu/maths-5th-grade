<script lang="ts">
  /**
   * Hidden-digit problems. The student fills in the letters; every condition
   * lights up as it is met. "Check" knows every solution, so it can say "true,
   * but there is a bigger one" instead of just "wrong".
   */
  import { rich } from '../../ui/rich';
  import { fmt } from '../../math/numbers';
  import {
    answers as answersOf,
    check,
    leadingOk,
    lettersOf,
    NOTEBOOK,
    numberFor,
    randomPuzzle,
    solve,
    type Puzzle,
    type Values,
  } from '../../math/puzzles';

  let puzzle = $state<Puzzle>(NOTEBOOK[0]!);
  let choice = $state(NOTEBOOK[0]!.id);
  let values = $state<Partial<Values>>({});
  let active = $state<string | null>(lettersOf(NOTEBOOK[0]!.pattern)[0] ?? null);
  let hintsShown = $state(0);
  let found = $state<number[]>([]);
  let message = $state<{ kind: 'ok' | 'warn' | 'info'; text: string } | null>(null);
  let solved = $state(false);
  let revealed = $state(false);
  let score = $state(0);
  const slotEls: Record<string, HTMLButtonElement> = {};

  const letters = $derived(lettersOf(puzzle.pattern));
  const complete = $derived(letters.every((l) => values[l] !== undefined));
  const status = $derived(complete ? check(puzzle, values as Values) : null);
  const n = $derived(complete ? numberFor(puzzle.pattern, values)! : null);
  const firstZero = $derived(!leadingOk(puzzle.pattern, values));
  const asLetters = $derived(puzzle.showAs === 'letters');

  // All solutions, computed once per puzzle
  const all = $derived(solve(puzzle));
  const wanted = $derived(answersOf(puzzle));

  function load(p: Puzzle) {
    puzzle = p;
    values = {};
    active = lettersOf(p.pattern)[0] ?? null;
    hintsShown = 0;
    found = [];
    message = null;
    solved = false;
    revealed = false;
  }

  function onChoose() {
    if (choice === 'random') load(randomPuzzle());
    else load(NOTEBOOK.find((p) => p.id === choice)!);
  }

  function nextPuzzle() {
    const i = NOTEBOOK.findIndex((p) => p.id === puzzle.id);
    if (i >= 0 && i + 1 < NOTEBOOK.length) {
      choice = NOTEBOOK[i + 1]!.id;
      load(NOTEBOOK[i + 1]!);
    } else {
      choice = 'random';
      load(randomPuzzle());
    }
  }

  function setDigit(d: number | undefined) {
    if (!active || solved) return;
    values = { ...values, [active]: d };
    message = null;
    if (d !== undefined) {
      // Move on to the next empty letter
      const i = letters.indexOf(active);
      // the next empty letter, or simply the next one when all are filled (retyping a number)
      const next = [...letters.slice(i + 1), ...letters.slice(0, i)].find((l) => values[l] === undefined) ?? letters[i + 1];
      if (next) {
        active = next;
        slotEls[next]?.focus();
      }
    }
  }

  function onSlotKey(e: KeyboardEvent, l: string) {
    active = l;
    if (/^\d$/.test(e.key)) {
      e.preventDefault();
      setDigit(Number(e.key));
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault();
      setDigit(undefined);
    }
  }

  const show = (v: number) => {
    if (!asLetters) return fmt(v);
    const ds = String(v).padStart(letters.length, '0').split('');
    return letters.map((l, i) => `${l} = ${ds[i]}`).join(', ');
  };

  const goalWord = $derived(puzzle.goal === 'min' ? 'mic' : 'mare');

  function onCheck() {
    if (!status || n === null) return;
    if (!status.valid) {
      message = {
        kind: 'warn',
        text: firstZero ? 'Un număr nu poate începe cu 0.' : 'Nu respectă toate condițiile. Uită-te la cele roșii.',
      };
      return;
    }
    if (puzzle.goal === 'all') {
      if (found.includes(n)) {
        message = { kind: 'info', text: `Pe ${show(n)} l-ai găsit deja. Caută altul!` };
        return;
      }
      found = [...found, n].sort((x, y) => x - y);
      if (found.length === all.length) {
        solved = true;
        score++;
        message = { kind: 'ok', text: `Le-ai găsit pe toate! ${all.length === 1 ? 'Soluția este unică.' : `Sunt ${all.length}.`}` };
      } else {
        message = { kind: 'ok', text: `${show(n)} este o soluție. Mai sunt și altele?` };
      }
      values = {};
      active = letters[0] ?? null;
      return;
    }
    if (n === wanted[0]) {
      solved = true;
      score++;
      message = { kind: 'ok', text: `Da! ${fmt(n)} este cel mai ${goalWord}.` };
    } else {
      message = {
        kind: 'info',
        text: `${fmt(n)} respectă condițiile, foarte bine! Dar nu e cel mai ${goalWord}: există unul mai ${goalWord}. Mai caută.`,
      };
      if (!found.includes(n)) found = [...found, n].sort((x, y) => x - y);
    }
  }

  function claimAll() {
    const missing = all.length - found.length;
    message =
      missing === 0
        ? { kind: 'ok', text: 'Exact!' }
        : { kind: 'warn', text: `Mai ${missing === 1 ? 'există o soluție' : `există ${missing} soluții`}. Încearcă sistematic: ia pe rând fiecare valoare posibilă.` };
  }
</script>

<div class="lab">
  <div class="lab__scene">
    <div class="board">
      <p class="problem">{@html rich(puzzle.text)}</p>

      {#if asLetters}
        <div class="slots slots--letters">
          {#each letters as l (l)}
            <span class="assign">
              <span class="letter-name">{l} =</span>
              <button
                type="button"
                class="slot"
                class:active={active === l}
                class:filled={values[l] !== undefined}
                bind:this={slotEls[l]}
                aria-label="cifra {l}{values[l] !== undefined ? `, acum ${values[l]}` : ', goală'}"
                onclick={() => (active = l)}
                onkeydown={(e) => onSlotKey(e, l)}>{values[l] ?? '?'}</button
              >
            </span>
          {/each}
        </div>
      {:else}
        <div class="slots" role="group" aria-label="Numărul {puzzle.pattern}">
          {#each puzzle.pattern.split('') as ch, i (i)}
            {#if /\d/.test(ch)}
              <span class="slot fixed">{ch}</span>
            {:else}
              <button
                type="button"
                class="slot"
                class:active={active === ch}
                class:filled={values[ch] !== undefined}
                class:bad={i === 0 && values[ch] === 0}
                bind:this={slotEls[ch]}
                aria-label="cifra {ch}{values[ch] !== undefined ? `, acum ${values[ch]}` : ', goală'}"
                onclick={() => (active = ch)}
                onkeydown={(e) => onSlotKey(e, ch)}
              >
                <span class="slot__letter">{ch}</span>
                {values[ch] ?? ''}
              </button>
            {/if}
          {/each}
        </div>
      {/if}

      {#if puzzle.preview}
        {@const line = puzzle.preview(values)}
        {#if line}<p class="preview">{line}</p>{/if}
      {/if}

      <div class="keypad" role="group" aria-label="Cifre">
        {#each [1, 2, 3, 4, 5, 6, 7, 8, 9, 0] as d (d)}
          <button type="button" class="key" disabled={!active || solved} onclick={() => setDigit(d)}>{d}</button>
        {/each}
        <button type="button" class="key key--wide" disabled={!active || solved} aria-label="Șterge cifra" onclick={() => setDigit(undefined)}>⌫</button>
      </div>

      {#if solved}
        <p class="banner-inline">🎉 Rezolvat!</p>
      {/if}
    </div>
  </div>

  <div class="lab__panel">
    <div class="card">
      <h3><label for="puzzle-pick">Problema</label></h3>
      <select id="puzzle-pick" bind:value={choice} onchange={onChoose}>
        {#each NOTEBOOK as p (p.id)}
          <option value={p.id}>{p.source ? `[${p.source}] ` : ''}{p.text.replace(/[{}]/g, '')}</option>
        {/each}
        <option value="random">Problemă nouă, la întâmplare</option>
      </select>
      {#if choice === 'random'}
        <p><button type="button" class="button button--small button--secondary" onclick={() => load(randomPuzzle())}>Încă una</button></p>
      {/if}
    </div>

    <div class="card">
      <h3>Condiții</h3>
      <ul class="conds">
        <li class:ok={!firstZero && complete} class:no={firstZero}>
          <span class="mark" aria-hidden="true">{firstZero ? '✗' : complete ? '✓' : '·'}</span>
          prima cifră nu este 0
        </li>
        {#each puzzle.conditions as c, i (i)}
          {@const r = status?.results[i]}
          <li class:ok={r === true} class:no={r === false}>
            <span class="mark" aria-hidden="true">{r === undefined ? '·' : r ? '✓' : '✗'}</span>
            <span>{@html rich(c.label)}</span>
            <span class="visually-hidden">{r === undefined ? '(încă necompletat)' : r ? '(îndeplinită)' : '(neîndeplinită)'}</span>
          </li>
        {/each}
      </ul>
      {#if !solved}
        <p class="row actions">
          <button type="button" class="button" disabled={!complete} onclick={onCheck}>{puzzle.goal === 'all' ? 'Adaugă soluția' : 'Verifică'}</button>
          {#if puzzle.goal === 'all' && found.length > 0}
            <button type="button" class="button button--secondary" onclick={claimAll}>Le am pe toate</button>
          {/if}
        </p>
      {/if}
      {#if message}
        <p class="note" class:note--ok={message.kind === 'ok'} class:note--warn={message.kind === 'warn'} role="status">{message.text}</p>
      {/if}
      {#if found.length > 0}
        <p class="found">
          {puzzle.goal === 'all' ? 'Soluții găsite' : 'Încercări corecte'}:
          {#each found as f (f)}<span class="chip">{show(f)}</span>{/each}
        </p>
      {/if}
      {#if solved}
        <p><button type="button" class="button" onclick={nextPuzzle}>Problema următoare →</button></p>
      {/if}
    </div>

    <div class="card">
      <h3>Ajutor</h3>
      {#if hintsShown > 0}
        <ol class="hints">
          {#each puzzle.hints.slice(0, hintsShown) as h, i (i)}<li>{@html rich(h)}</li>{/each}
        </ol>
      {/if}
      <p class="row">
        {#if hintsShown < puzzle.hints.length}
          <button type="button" class="button button--small button--secondary" onclick={() => hintsShown++}>
            {hintsShown === 0 ? 'Un indiciu' : 'Alt indiciu'}
          </button>
        {/if}
        {#if !revealed}
          <button type="button" class="button button--small button--secondary" onclick={() => (revealed = true)}>Arată soluția</button>
        {/if}
      </p>
      {#if revealed}
        <p class="note">
          {#if puzzle.goal === 'all'}
            {all.length === 1 ? 'Singura soluție' : `Toate cele ${all.length} soluții`}: <strong>{all.map(show).join('; ')}</strong>
          {:else}
            Răspunsul: <strong>{fmt(wanted[0]!)}</strong>. Numere care respectă condițiile: {all.length}, de la {fmt(all[0]!)} până la {fmt(all[all.length - 1]!)}.
          {/if}
        </p>
      {/if}
    </div>
    <p class="score">Probleme rezolvate: {score}</p>
  </div>
</div>

<style>
  .board {
    display: grid;
    justify-items: center;
    gap: var(--space-4);
    padding: var(--space-6) var(--space-4);
  }

  .problem {
    margin: 0;
    max-width: 36rem;
    text-align: center;
    font-size: var(--text-lg);
    font-weight: 700;
  }

  .slots {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--space-2);
  }

  .slots--letters {
    gap: var(--space-6);
  }

  .assign {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
  }

  .letter-name {
    font-size: var(--text-xl);
    font-style: italic;
    font-weight: 700;
  }

  .slot {
    position: relative;
    display: grid;
    place-items: center;
    width: clamp(2.8rem, 2rem + 3vw, 4rem);
    height: clamp(3.6rem, 2.6rem + 3.6vw, 5rem);
    border: 3px dashed #d6a3b8;
    border-radius: var(--radius-sm);
    background: #fff0f6;
    color: #c2255c;
    font: inherit;
    font-size: clamp(1.8rem, 1.2rem + 2vw, 2.8rem);
    font-weight: 700;
    cursor: pointer;
  }

  .slot.filled {
    border-style: solid;
    border-color: #c2255c;
    background: #fff;
  }

  .slot.active {
    box-shadow: 0 0 0 4px var(--focus);
  }

  .slot.bad {
    border-color: var(--bad);
    background: var(--bad-soft);
    color: var(--bad);
  }

  .slot.fixed {
    border: 3px solid var(--border);
    background: var(--surface);
    color: var(--ink);
    cursor: default;
  }

  .slot__letter {
    position: absolute;
    top: 2px;
    left: 6px;
    font-size: 0.85rem;
    font-style: italic;
    color: #c2255c;
    opacity: 0.8;
  }

  .preview {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--text-lg);
    font-weight: 700;
  }

  .keypad {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: var(--space-2);
    width: min(100%, 26rem);
  }

  .key {
    min-height: 52px;
    border: 2px solid var(--border);
    border-radius: var(--radius-sm);
    background: #fff;
    font: inherit;
    font-size: var(--text-xl);
    font-weight: 700;
    cursor: pointer;
    box-shadow: 0 2px 0 var(--border);
  }

  .key:active:not(:disabled) {
    transform: translateY(2px);
    box-shadow: none;
  }

  .key:disabled {
    opacity: 0.4;
    cursor: default;
  }

  .key--wide {
    grid-column: span 2;
  }

  .banner-inline {
    margin: 0;
    padding: var(--space-2) var(--space-6);
    border: 3px solid var(--ok);
    border-radius: var(--radius-sm);
    color: var(--ok);
    font-size: var(--text-xl);
    font-weight: 700;
    animation: pop 0.35s ease-out;
  }

  .conds {
    list-style: none;
    margin: 0 0 var(--space-3);
    padding: 0;
    display: grid;
    gap: var(--space-1);
  }

  .conds li {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-1) var(--space-2);
    border-radius: 6px;
    font-size: var(--text-lg);
  }

  .conds li.ok {
    background: var(--ok-soft);
    color: var(--ok);
  }

  .conds li.no {
    background: var(--bad-soft);
    color: var(--bad);
  }

  .mark {
    flex: none;
    width: 1.4em;
    font-weight: 700;
    text-align: center;
  }

  .actions {
    margin-bottom: var(--space-2) !important;
  }

  .found {
    margin-top: var(--space-2) !important;
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1) var(--space-2);
    align-items: center;
  }

  .chip {
    padding: 0 var(--space-2);
    border-radius: 999px;
    background: var(--ok-soft);
    color: var(--ok);
    font-weight: 700;
  }

  .hints {
    margin: 0 0 var(--space-2);
    padding-left: 1.3em;
  }

  .hints li {
    margin-bottom: var(--space-1);
  }
</style>
