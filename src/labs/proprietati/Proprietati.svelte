<script lang="ts">
  /**
   * "Add cleverly": a row of number tiles; tap two to add them. Any two, in
   * any order (commutativity), grouped however you like (associativity).
   * The total never changes, but pairs that make round numbers make the
   * work easy. That is the whole point of the properties.
   */
  import { flip } from 'svelte/animate';
  import { scale } from 'svelte/transition';
  import { pick, randInt, shuffle } from '../../math/numbers';

  interface Tile {
    id: number;
    value: number;
    /** How it was built, with brackets: "(24 + 126)". */
    expr: string;
    fresh: boolean;
  }
  interface Step {
    a: number;
    b: number;
    sum: number;
    swapped: boolean;
  }

  const NOTEBOOK = [24, 79, 126, 71, 150];
  let nextId = 0;
  const tilesOf = (xs: number[]): Tile[] => xs.map((v) => ({ id: nextId++, value: v, expr: String(v), fresh: false }));

  let start = $state<number[]>(NOTEBOOK);
  let tiles = $state<Tile[]>(tilesOf(NOTEBOOK));
  let selected = $state<number | null>(null);
  let steps = $state<Step[]>([]);
  let solved = $state(0);

  const total = $derived(start.reduce((a, b) => a + b, 0));
  const done = $derived(tiles.length === 1);
  const roundSteps = $derived(steps.filter((s) => s.sum % 10 === 0).length);
  const last = $derived(steps.at(-1));
  const hasZero = $derived(start.includes(0));

  function load(xs: number[]) {
    start = xs;
    tiles = tilesOf(xs);
    selected = null;
    steps = [];
  }

  /** Pairs that make round numbers, shuffled, sometimes with a 0 or a lone round number. */
  function randomSet(): number[] {
    const out: number[] = [];
    const pairs = randInt(2, 3);
    for (let k = 0; k < pairs; k++) {
      const round = pick([50, 100, 100, 150, 200, 300]);
      const x = randInt(11, round - 11);
      if (x % 10 === 0) {
        k--;
        continue;
      }
      out.push(x, round - x);
    }
    if (Math.random() < 0.3) out.push(0);
    else if (Math.random() < 0.5) out.push(pick([50, 100, 200]));
    return shuffle(out);
  }

  function tap(t: Tile) {
    if (done) return;
    if (selected === null) {
      selected = t.id;
      return;
    }
    if (selected === t.id) {
      selected = null;
      return;
    }
    const iA = tiles.findIndex((x) => x.id === selected);
    const iB = tiles.findIndex((x) => x.id === t.id);
    const a = tiles[iA]!;
    const b = tiles[iB]!;
    const merged: Tile = { id: nextId++, value: a.value + b.value, expr: `(${a.expr} + ${b.expr})`, fresh: true };
    steps = [...steps, { a: a.value, b: b.value, sum: merged.value, swapped: iA > iB }];
    // The sum takes the place of the first tile tapped
    tiles = tiles.flatMap((x, i) => (i === iA ? [merged] : i === iB ? [] : [{ ...x, fresh: false }]));
    selected = null;
    if (tiles.length === 1) solved++;
  }

  function undo() {
    load(start);
  }

  const outer = (e: string) => (e.startsWith('(') ? e.slice(1, -1) : e);
</script>

<div class="lab">
  <div class="lab__scene">
    <p class="sum-line" aria-live="polite">
      {#if done}
        <span class="eq-done">{outer(tiles[0]!.expr)} = <strong>{total}</strong></span>
      {:else}
        {tiles.map((t) => t.value).join(' + ')} = <span class="q">?</span>
      {/if}
    </p>

    <div class="tiles" role="group" aria-label="Numerele de adunat">
      {#each tiles as t (t.id)}
        <button
          type="button"
          class="tile"
          class:sel={selected === t.id}
          class:round={t.fresh && t.value % 10 === 0}
          class:zero={t.value === 0}
          aria-pressed={selected === t.id}
          animate:flip={{ duration: 300 }}
          in:scale={{ duration: 250, start: 0.6 }}
          onclick={() => tap(t)}
        >
          {t.value}
          {#if t.expr !== String(t.value)}<small>{outer(t.expr)}</small>{/if}
        </button>
      {/each}
    </div>

    {#if done}
      <p class="note note--ok center">
        Gata! Ai făcut {steps.length} adunări{steps.length > 0 ? `, iar ${roundSteps} ${roundSteps === 1 ? 'a dat un număr rotund' : 'au dat numere rotunde'}` : ''}.
        {#if roundSteps === steps.length}Perfect: numai calcule ușoare.{:else}Încearcă din nou: poți face toate adunările să dea numere rotunde?{/if}
      </p>
    {:else if selected !== null}
      <p class="hint">Acum atinge al doilea număr. Oricare, nu doar vecinul.</p>
    {:else}
      <p class="hint">Atinge un număr.</p>
    {/if}
  </div>

  <div class="lab__panel">
    <div class="row">
      <button type="button" class="button button--secondary" onclick={undo} disabled={steps.length === 0}>Ia-o de la capăt</button>
      <button type="button" class="button" onclick={() => load(randomSet())}>Alte numere</button>
    </div>
    {#if start !== NOTEBOOK}
      <button type="button" class="linkish" onclick={() => load(NOTEBOOK)}>Exercițiul din caiet: 24 + 79 + 126 + 71 + 150</button>
    {/if}

    {#if steps.length > 0}
      <div class="card">
        <h3>Calculele tale</h3>
        <ol class="steps">
          {#each steps as s, k (k)}
            <li class:ok={s.sum % 10 === 0}>{s.a} + {s.b} = <strong>{s.sum}</strong>{s.sum % 10 === 0 ? ' ✓ rotund' : ''}</li>
          {/each}
        </ol>
      </div>
    {/if}

    <div class="card">
      <h3>De ce merge</h3>
      <p class:hit={last?.swapped}>
        <strong>Comutativitate:</strong> a + b = b + a.
        {#if last?.swapped}<br /><span class="ex">Ai adunat {last.a} + {last.b} în loc de {last.b} + {last.a}. E același lucru.</span>{/if}
      </p>
      <p class:hit={steps.length > 1}>
        <strong>Asociativitate:</strong> (a + b) + c = a + (b + c). Poți grupa termenii cum vrei.
      </p>
      <p class:hit={last !== undefined && (last.a === 0 || last.b === 0)}>
        <strong>Element neutru:</strong> a + 0 = 0 + a = a.
        {#if last !== undefined && (last.a === 0 || last.b === 0)}<br /><span class="ex">Ai adunat 0: nu s-a schimbat nimic.</span>{:else if hasZero}<br /><span class="ex">Printre numere e un 0. Ce se întâmplă dacă îl aduni?</span>{/if}
      </p>
    </div>
    {#if solved > 0}<p class="score">Exerciții terminate: {solved}</p>{/if}
  </div>
</div>

<style>
  .lab__scene {
    display: grid;
    gap: var(--space-4);
    padding: var(--space-6) var(--space-4);
    min-height: 22rem;
    align-content: center;
  }

  .sum-line {
    margin: 0;
    text-align: center;
    font-size: var(--text-xl);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }

  .q {
    color: var(--brand);
  }

  .eq-done strong {
    color: var(--ok);
  }

  .tiles {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--space-3);
  }

  .tile {
    display: grid;
    place-items: center;
    min-width: 5.5rem;
    min-height: 5.5rem;
    padding: var(--space-2) var(--space-3);
    border: 3px solid var(--border);
    border-radius: var(--radius);
    background: #fff;
    box-shadow: var(--shadow);
    color: var(--ink);
    font: inherit;
    font-size: 2rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
    transition:
      border-color 0.15s,
      transform 0.15s;
  }

  .tile small {
    font-size: var(--text-sm);
    font-weight: 400;
    color: var(--ink-2);
  }

  .tile:hover {
    border-color: var(--brand);
  }

  .tile.sel {
    border-color: var(--brand);
    background: var(--brand-soft);
    transform: translateY(-4px);
  }

  .tile.round {
    border-color: var(--ok);
    background: var(--ok-soft);
  }

  .tile.zero {
    color: var(--ink-muted);
    border-style: dashed;
  }

  .hint {
    margin: 0;
    text-align: center;
    color: var(--ink-2);
  }

  .center {
    max-width: 34rem;
    margin: 0 auto;
  }

  .steps {
    margin: 0;
    padding-left: var(--space-6);
    font-variant-numeric: tabular-nums;
  }

  .steps li.ok {
    color: var(--ok);
  }

  .hit {
    padding: var(--space-1) var(--space-2);
    margin-inline: calc(-1 * var(--space-2));
    border-radius: var(--radius-sm);
    background: var(--ok-soft);
  }

  .ex {
    font-size: var(--text-sm);
    color: var(--ink-2);
  }

  .linkish {
    justify-self: start;
    padding: 0;
    border: 0;
    background: none;
    color: var(--brand);
    font: inherit;
    font-size: var(--text-sm);
    text-decoration: underline;
    cursor: pointer;
  }
</style>
