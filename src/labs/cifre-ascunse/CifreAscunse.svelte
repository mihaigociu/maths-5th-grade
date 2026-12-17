<script lang="ts">
  /**
   * Two puzzle types from the notebook.
   * 1. Column sums with letters (3a6b + 48bb = 7b68): pick a digit for each
   *    letter and the written method runs column by column, with carries,
   *    so you see exactly which column fails. Start from the units.
   * 2. A 3×3 magic square: fill the gaps; every row, column and diagonal
   *    shows its sum. The trick is to look for a line with a single gap.
   */
  import Segmented from '../../ui/Segmented.svelte';
  import {
    columnHolds,
    columnLetters,
    columns,
    leadOk,
    LINES,
    NOTEBOOK_COLUMNS,
    NOTEBOOK_SQUARE,
    patternValue,
    randomColumn,
    randomSquare,
    solveColumn,
    SIGN,
    type ColumnPuzzle,
    type Digits,
  } from '../../math/arith';

  let mode = $state<'columns' | 'square'>('columns');

  // ------------------------------------------------------------ columns
  const HINTS: Record<string, string[]> = {
    '3a6b': [
      'Coloana unităților: b + b se termină în 8. Deci b + b = 8 sau b + b = 18. Ce poate fi b?',
      'b = 4 sau b = 9. Coloana zecilor: 6 + b + transportul trebuie să se termine în 6. Încearcă amândouă.',
      'Cu b = 9: 9 + 9 = 18, scrii 8 și ții 1. Apoi 6 + 9 + 1 = 16 ✓. Coloana sutelor: a + 8 + 1 trebuie să se termine în b = 9.',
    ],
    'abc-xy': [
      'Diferența 989 e foarte mare. Ca să iasă atât de mare, descăzutul trebuie să fie cât mai mare, iar scăzătorul cât mai mic.',
      'Cel mai mare număr de trei cifre este 999. Cel mai mic număr de două cifre este 10.',
    ],
    '4a7': [
      'Unitățile: 7 + 8 = 15. Scrii 5 și ții 1.',
      'Zecile: a + 3 + 1 trebuie să se termine în 0. Deci a + 4 = 10.',
      'Sutele: 4 + b + 1 = 10, ca să iasă „10” în față.',
    ],
    a5: ['Unitățile: 5 + b se termină în 2, deci 5 + b = 12.', 'Ai ținut 1. Zecile: a + 3 + 1 = 8.'],
    '8a2': [
      'Unitățile: din 2 nu poți scădea b, așa că împrumuți: 12 − b se termină în 5. Deci b = 7.',
      'Acum știi că b = 7. Zecile: a − 1 (ai dat împrumut) − 3 trebuie să dea b = 7. Mai trebuie un împrumut de la sute.',
    ],
    '5a3': [
      'Unitățile: 3 − 8 nu se poate, deci împrumuți: 13 − 8 = 5. Atunci c = 5.',
      'Zecile: a − 1 − 4 trebuie să se termine în 9. Asta înseamnă împrumut: a − 5 + 10 = 9.',
      'Sutele: 5 − 1 (împrumutul) − b = 2.',
    ],
  };

  let puzzle = $state<ColumnPuzzle>(NOTEBOOK_COLUMNS[0]!);
  let choice = $state(NOTEBOOK_COLUMNS[0]!.id);
  let values = $state<Partial<Digits>>({});
  let active = $state<string | null>('a');
  let hints = $state(0);
  let revealed = $state(false);
  let colScore = $state(0);
  let counted = $state(false);

  const letters = $derived(columnLetters(puzzle));
  const cols = $derived(columns(puzzle, values));
  const width = $derived(cols.length);
  const complete = $derived(letters.every((l) => values[l] !== undefined));
  const leadBad = $derived([puzzle.top, puzzle.bottom, puzzle.result].some((p) => !leadOk(p, values)));
  const holds = $derived(complete && columnHolds(puzzle, values as Digits));
  const hintList = $derived(HINTS[puzzle.id] ?? ['Începe cu coloana unităților, din dreapta. Ce cifră face ca ultima cifră să iasă bine?', 'Nu uita de transport (la adunare) sau de împrumut (la scădere) când treci la coloana următoare.']);

  $effect(() => {
    if (holds && !counted && !revealed) {
      colScore++;
      counted = true;
    }
  });

  function loadColumn(p: ColumnPuzzle) {
    puzzle = p;
    values = {};
    active = columnLetters(p)[0] ?? null;
    hints = 0;
    revealed = false;
    counted = false;
  }

  function onChoose() {
    loadColumn(choice === 'random' ? randomColumn() : NOTEBOOK_COLUMNS.find((p) => p.id === choice)!);
  }

  function setDigit(d: number) {
    if (!active) return;
    values[active] = d;
    const i = letters.indexOf(active);
    active = letters.slice(i + 1).find((l) => values[l] === undefined) ?? letters[i + 1] ?? letters[0]!;
  }

  function reveal() {
    const [sol] = solveColumn(puzzle);
    if (sol) values = { ...sol };
    revealed = true;
  }

  /** Character at column j (0 = units) of a pattern, '' when the number is shorter. */
  const at = (s: string, j: number) => s[s.length - 1 - j] ?? '';
  const isLetter = (ch: string) => /[a-z]/.test(ch);
  const colIdx = $derived(Array.from({ length: width }, (_, k) => width - 1 - k));

  // ------------------------------------------------------------- square
  let square = $state(structuredClone(NOTEBOOK_SQUARE));
  let squareChoice = $state<'notebook' | 'random'>('notebook');
  let entries = $state<Record<number, string>>({});
  let showGaps = $state(false);
  let squareScore = $state(0);
  let squareCounted = $state(false);

  const NAMES = 'abcdefghi';
  const hiddenName = (k: number) => NAMES[square.hidden.indexOf(k)]!;
  const cellValue = (k: number): number | null => {
    if (!square.hidden.includes(k)) return square.cells[k]!;
    const t = (entries[k] ?? '').trim();
    return /^\d+$/.test(t) ? Number(t) : null;
  };
  const lineInfo = $derived(
    LINES.map((l) => {
      const vs = l.map((k) => cellValue(k));
      const gaps = vs.filter((v) => v === null).length;
      const sum = gaps === 0 ? vs.reduce((a, b) => a! + b!, 0)! : null;
      return { cells: l, gaps, sum, ok: sum === null ? null : sum === square.sum };
    }),
  );
  const squareDone = $derived(lineInfo.every((l) => l.ok === true));
  const oneGapCells = $derived(new Set(lineInfo.filter((l) => l.gaps === 1).flatMap((l) => l.cells.filter((k) => cellValue(k) === null))));

  $effect(() => {
    if (squareDone && !squareCounted) {
      squareScore++;
      squareCounted = true;
    }
  });

  function loadSquare(which: 'notebook' | 'random') {
    square = which === 'notebook' ? structuredClone(NOTEBOOK_SQUARE) : randomSquare();
    entries = {};
    showGaps = false;
    squareCounted = false;
  }

  const ROW_LINES = [0, 1, 2];
  const COL_LINES = [3, 4, 5];
</script>

<div class="lab">
  <div class="lab__scene">
    {#if mode === 'columns'}
      <div class="written" style:--w={width + 1} role="group" aria-label="Calculul pe coloane">
        <!-- carries / borrows -->
        <span></span>
        {#each colIdx as j (j)}
          {@const c = cols[j]!}
          <span class="carry">{c.carryIn === 1 ? (puzzle.op === '+' ? '1' : '−1') : ''}</span>
        {/each}
        <!-- top -->
        <span></span>
        {#each colIdx as j (j)}
          {@const ch = at(puzzle.top, j)}
          <span class="cell" class:letter={isLetter(ch)}>{isLetter(ch) ? (values[ch] ?? ch) : ch}{#if isLetter(ch) && values[ch] !== undefined}<small>{ch}</small>{/if}</span>
        {/each}
        <!-- bottom -->
        <span class="cell opsign">{SIGN[puzzle.op]}</span>
        {#each colIdx as j (j)}
          {@const ch = at(puzzle.bottom, j)}
          <span class="cell" class:letter={isLetter(ch)}>{isLetter(ch) ? (values[ch] ?? ch) : ch}{#if isLetter(ch) && values[ch] !== undefined}<small>{ch}</small>{/if}</span>
        {/each}
        <span class="rule"></span>
        <!-- result -->
        <span></span>
        {#each colIdx as j (j)}
          {@const ch = at(puzzle.result, j)}
          {@const c = cols[j]!}
          <span class="cell res" class:good={c.ok === true} class:bad={c.ok === false} class:letter={isLetter(ch)}
            >{isLetter(ch) ? (values[ch] ?? ch) : ch}{#if isLetter(ch) && values[ch] !== undefined}<small>{ch}</small>{/if}</span
          >
        {/each}
        <!-- what each column gives -->
        <span></span>
        {#each colIdx as j (j)}
          {@const c = cols[j]!}
          <span class="gives" class:bad={c.ok === false} aria-label={c.ok === false ? `coloana dă ${c.digit}` : undefined}
            >{c.ok === true ? '✓' : c.ok === false ? `dă ${c.digit}` : ''}</span
          >
        {/each}
      </div>

      <div class="letters" role="group" aria-label="Literele">
        {#each letters as l (l)}
          <button type="button" class="slot" class:active={active === l} aria-pressed={active === l} aria-label="litera {l}" onclick={() => (active = l)}>
            <i>{l}</i> = {values[l] ?? '?'}
          </button>
        {/each}
      </div>
      <div class="keypad" role="group" aria-label="Cifre">
        {#each Array.from({ length: 10 }, (_, d) => d) as d (d)}
          <button type="button" class="key" onclick={() => setDigit(d)} disabled={!active}>{d}</button>
        {/each}
      </div>

      {#if holds}
        <p class="note note--ok" role="status">
          {revealed ? 'Iată soluția:' : 'Bravo!'}
          {patternValue(puzzle.top, values)} {SIGN[puzzle.op]} {patternValue(puzzle.bottom, values)} = {patternValue(puzzle.result, values)}, deci
          {letters.map((l) => `${l} = ${values[l]}`).join(', ')}.
        </p>
      {:else if complete && leadBad}
        <p class="note note--warn" role="status">Un număr nu poate începe cu 0. Schimbă litera din față.</p>
      {:else if complete}
        <p class="note note--warn" role="status">Nu se potrivește încă. Uită-te la coloanele roșii, de la dreapta spre stânga.</p>
      {/if}
    {:else}
      <div class="square-wrap">
        <p class="target">Suma pe fiecare linie, coloană și diagonală: <strong>{square.sum}</strong></p>
        <div class="square">
          <span></span><span></span><span></span>
          <span class="diag" class:good={lineInfo[7]!.ok === true} class:bad={lineInfo[7]!.ok === false} title="diagonala"
            >↙ {lineInfo[7]!.sum ?? ''}</span
          >
          {#each [0, 1, 2] as r (r)}
            {#each [0, 1, 2] as c (c)}
              {@const k = r * 3 + c}
              {#if square.hidden.includes(k)}
                <label class="sq-cell gap" class:spot={showGaps && oneGapCells.has(k)}>
                  <span class="name">{hiddenName(k)}</span>
                  <input inputmode="numeric" autocomplete="off" aria-label="celula {hiddenName(k)}" bind:value={entries[k]} />
                </label>
              {:else}
                <span class="sq-cell">{square.cells[k]}</span>
              {/if}
            {/each}
            {@const li = lineInfo[ROW_LINES[r]!]!}
            <span class="sum" class:good={li.ok === true} class:bad={li.ok === false}>{li.sum ?? (li.gaps === 1 ? '1 gol' : '')}</span>
          {/each}
          {#each COL_LINES as li (li)}
            {@const info = lineInfo[li]!}
            <span class="sum" class:good={info.ok === true} class:bad={info.ok === false}>{info.sum ?? (info.gaps === 1 ? '1 gol' : '')}</span>
          {/each}
          <span class="diag" class:good={lineInfo[6]!.ok === true} class:bad={lineInfo[6]!.ok === false} title="diagonala"
            >↘ {lineInfo[6]!.sum ?? ''}</span
          >
        </div>
        {#if squareDone}
          <p class="note note--ok" role="status">Bravo! Toate liniile, coloanele și diagonalele dau {square.sum}.</p>
        {/if}
      </div>
    {/if}
  </div>

  <div class="lab__panel">
    <Segmented
      label="Mod"
      bind:value={mode}
      options={[
        { value: 'columns', label: 'Cifre ascunse' },
        { value: 'square', label: 'Pătrat magic' },
      ]}
    />

    {#if mode === 'columns'}
      <label class="pick">
        <span>Problema</span>
        <select bind:value={choice} onchange={onChoose}>
          {#each NOTEBOOK_COLUMNS as p (p.id)}
            <option value={p.id}>{p.top} {SIGN[p.op]} {p.bottom} = {p.result}{p.source ? ` (caiet)` : ''}</option>
          {/each}
          <option value="random">Alta, la întâmplare</option>
        </select>
      </label>
      {#if puzzle.source}<p class="muted">{puzzle.source}</p>{/if}

      <div class="card">
        <h3>Indicii</h3>
        {#each hintList.slice(0, hints) as h, k (k)}
          <p class="hintline">{k + 1}. {h}</p>
        {/each}
        {#if hints === 0}<p class="muted">Încearcă singur întâi. Dacă te blochezi, cere un indiciu.</p>{/if}
        <div class="row">
          <button type="button" class="button button--secondary" onclick={() => hints++} disabled={hints >= hintList.length}>Un indiciu</button>
          <button type="button" class="button button--secondary" onclick={reveal} disabled={holds}>Arată soluția</button>
          {#if choice === 'random'}<button type="button" class="button" onclick={onChoose}>Alta</button>{/if}
        </div>
      </div>
      <p class="score">Rezolvate: {colScore}</p>
    {:else}
      <Segmented
        label="Pătratul"
        bind:value={squareChoice}
        onchange={(v) => loadSquare(v)}
        options={[
          { value: 'notebook', label: 'Din caiet' },
          { value: 'random', label: 'Altul' },
        ]}
      />
      {#if squareChoice === 'random'}
        <button type="button" class="button" onclick={() => loadSquare('random')}>Încă unul</button>
      {/if}
      <div class="card">
        <h3>Cum începi</h3>
        <p class="muted">Caută o linie (sau coloană, sau diagonală) cu <strong>un singur gol</strong>. Acolo lipsește un singur număr: suma minus ce știi.</p>
        <p class="muted">De exemplu: a + 3 + 8 = 21, deci a = 21 − 11 = 10.</p>
        <button type="button" class="button button--secondary" onclick={() => (showGaps = true)} disabled={squareDone}>Unde pot începe?</button>
      </div>
      <p class="score">Pătrate rezolvate: {squareScore}</p>
    {/if}
  </div>
</div>

<style>
  .lab__scene {
    display: grid;
    gap: var(--space-4);
    padding: var(--space-6) var(--space-4);
    justify-items: center;
  }

  .written {
    display: grid;
    grid-template-columns: repeat(var(--w), 3.2rem);
    justify-content: center;
    font-size: 2.2rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .carry {
    height: 1.6rem;
    text-align: center;
    font-size: var(--text-base);
    color: var(--warn);
  }

  .cell {
    position: relative;
    display: grid;
    place-items: center;
    height: 3.4rem;
  }

  .cell small {
    position: absolute;
    right: 0.1rem;
    bottom: 0;
    font-size: 0.8rem;
    font-style: italic;
    color: #c2255c;
  }

  .cell.letter {
    color: #c2255c;
    font-style: italic;
  }

  .opsign {
    color: var(--ink-2);
  }

  .rule {
    grid-column: 1 / -1;
    height: 3px;
    margin: var(--space-1) 0;
    background: var(--ink);
  }

  .res {
    border-radius: var(--radius-sm);
  }

  .res.good {
    background: var(--ok-soft);
  }

  .res.bad {
    background: var(--bad-soft);
  }

  .gives {
    min-height: 1.6rem;
    text-align: center;
    font-size: var(--text-sm);
    color: var(--ok);
  }

  .gives.bad {
    color: var(--bad);
  }

  .letters,
  .keypad {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--space-2);
  }

  .slot {
    min-height: var(--touch);
    padding: 0 var(--space-3);
    border: 2px dashed #c2255c;
    border-radius: var(--radius-sm);
    background: #fff;
    color: #c2255c;
    font: inherit;
    font-size: var(--text-lg);
    font-weight: 700;
    cursor: pointer;
  }

  .slot.active {
    border-style: solid;
    background: #fff0f6;
    box-shadow: 0 0 0 3px #ffdeeb;
  }

  .key {
    width: 3rem;
    min-height: var(--touch);
    border: 2px solid var(--border);
    border-radius: var(--radius-sm);
    background: #fff;
    font: inherit;
    font-size: var(--text-lg);
    font-weight: 700;
    cursor: pointer;
  }

  .key:hover:not(:disabled) {
    border-color: var(--brand);
  }

  .lab__scene > .note {
    max-width: 34rem;
  }

  .pick {
    display: grid;
    gap: var(--space-1);
    font-weight: 700;
  }

  .hintline {
    font-size: var(--text-sm);
  }

  /* Magic square */
  .square-wrap {
    display: grid;
    gap: var(--space-4);
    justify-items: center;
  }

  .target {
    margin: 0;
    text-align: center;
  }

  .square {
    display: grid;
    grid-template-columns: repeat(3, 4.6rem) 3.6rem;
    grid-template-rows: 2rem repeat(3, 4.6rem) 2rem;
    gap: 4px;
    align-items: center;
  }

  .sq-cell {
    position: relative;
    display: grid;
    place-items: center;
    height: 100%;
    border: 2px solid var(--ink-muted);
    border-radius: var(--radius-sm);
    background: #fff;
    font-size: 1.8rem;
    font-weight: 700;
  }

  .sq-cell.gap {
    border: 2px dashed #c2255c;
    background: #fff0f6;
  }

  .sq-cell.spot {
    box-shadow: 0 0 0 4px var(--ok);
  }

  .sq-cell .name {
    position: absolute;
    top: 2px;
    left: 6px;
    font-size: 0.9rem;
    font-style: italic;
    color: #c2255c;
  }

  .sq-cell input {
    width: 100%;
    height: 100%;
    border: 0;
    background: transparent;
    font: inherit;
    text-align: center;
    color: #c2255c;
  }

  .sq-cell input:focus {
    outline: 3px solid var(--focus);
    border-radius: var(--radius-sm);
  }

  .sum,
  .diag {
    text-align: center;
    font-size: var(--text-base);
    font-weight: 700;
    color: var(--ink-muted);
  }

  .good {
    color: var(--ok);
  }

  .bad {
    color: var(--bad);
  }
</style>
