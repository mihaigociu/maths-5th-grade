<script lang="ts">
  /**
   * Why 1 + 2 + … + n = n·(n + 1) : 2, two ways.
   * Staircase: n columns of 1, 2, …, n squares. A second, upside-down copy
   * fills the gaps into an n × (n + 1) rectangle, so the sum is half of it.
   * Pairs: write the sum forwards and backwards; every column adds to n + 1
   * (the notebook's proof). Then practise with the notebook's numbers.
   */
  import { fly } from 'svelte/transition';
  import Segmented from '../../ui/Segmented.svelte';
  import Slider from '../../ui/Slider.svelte';
  import { Width } from '../../ui/width.svelte';
  import { fmt, parseNumber, pick, randInt } from '../../math/numbers';
  import { gauss, halved } from '../../math/sums';

  const C1 = '#e8590c';
  const C2 = '#1864ab';

  let mode = $state<'stairs' | 'pairs' | 'practice'>('stairs');
  let n = $state(6);
  let doubled = $state(false);

  const width = new Width();
  let scene: HTMLDivElement | undefined = $state();
  $effect(() => (scene ? width.observe(scene) : undefined));
  const narrow = $derived(width.px < 560);
  const W = $derived(narrow ? 440 : 760);
  const H = $derived(narrow ? 460 : 400);
  const PAD = 50;
  const cell = $derived(Math.min((W - 2 * PAD) / n, (H - 2 * PAD) / (n + 1)));
  const x0 = $derived((W - n * cell) / 2);
  const yBottom = $derived(H - PAD + 10);
  const cols = $derived(Array.from({ length: n }, (_, k) => k + 1));

  // Pairs view: all columns when short, otherwise the ends with "…"
  const pairCols = $derived(n <= 10 ? cols : [1, 2, 3, 0, n - 2, n - 1, n]);

  // ---- Practice ----
  const NOTEBOOK_N = [10, 30, 100, 125, 14, 2000];
  let round = 0;
  let pn = $state(10);
  let typed = $state('');
  let verdict = $state<'none' | 'right' | 'wrong'>('none');
  let score = $state(0);

  function newTask() {
    pn = round < NOTEBOOK_N.length ? NOTEBOOK_N[round]! : pick([randInt(11, 60), randInt(61, 300), randInt(2, 9) * 100, randInt(1, 5) * 1000]);
    round++;
    typed = '';
    verdict = 'none';
  }

  const [h1, h2] = $derived(halved(pn));

  function check() {
    verdict = parseNumber(typed) === gauss(pn) ? 'right' : 'wrong';
    if (verdict === 'right') score++;
  }
</script>

<div class="lab">
  <div class="lab__scene" bind:this={scene}>
    {#if mode === 'stairs'}
      <svg viewBox="0 0 {W} {H}" role="img" aria-label="Scara 1 + 2 + … + {n}{doubled ? `, dublată într-un dreptunghi de ${n} pe ${n + 1}` : ''}">
        {#each cols as k (k)}
          {#each Array.from({ length: k }, (_, j) => j) as j (j)}
            <rect x={x0 + (k - 1) * cell + 1} y={yBottom - (j + 1) * cell + 1} width={cell - 2} height={cell - 2} rx="3" class="sq" style:--c={C1} />
          {/each}
          {#if cell >= 16}
            <text x={x0 + (k - 0.5) * cell} y={yBottom + 24} text-anchor="middle" class="lbl" style:fill={C1}>{k}</text>
          {/if}
        {/each}
        {#if doubled}
          <g transition:fly={{ y: -120, duration: 500 }}>
            {#each cols as k (k)}
              {#each Array.from({ length: n + 1 - k }, (_, j) => j) as j (j)}
                <rect x={x0 + (k - 1) * cell + 1} y={yBottom - (n + 1) * cell + j * cell + 1} width={cell - 2} height={cell - 2} rx="3" class="sq" style:--c={C2} />
              {/each}
              {#if cell >= 16}
                <text x={x0 + (k - 0.5) * cell} y={yBottom - (n + 1) * cell - 10} text-anchor="middle" class="lbl" style:fill={C2}>{n + 1 - k}</text>
              {/if}
            {/each}
          </g>
          <!-- Sizes of the rectangle -->
          <text x={x0 - 12} y={yBottom - ((n + 1) * cell) / 2} text-anchor="end" dominant-baseline="middle" class="dim">{n + 1}</text>
          <text x={x0 + n * cell + 12} y={yBottom - ((n + 1) * cell) / 2} dominant-baseline="middle" class="dim">{n}·{n + 1} = {n * (n + 1)}</text>
        {/if}
      </svg>
      <p class="caption">
        {#if doubled}
          Două scări fac un dreptunghi cu {n} coloane și {n + 1} rânduri: {n} · {n + 1} = {n * (n + 1)} pătrățele. O scară este jumătate: {n * (n + 1)} : 2 =
          <strong>{gauss(n)}</strong>.
        {:else}
          Coloanele au 1, 2, 3, …, {n} pătrățele. Câte sunt în total? Pune a doua scară ca să afli fără să numeri.
        {/if}
      </p>
    {:else if mode === 'pairs'}
      <div class="pairs" style:grid-template-columns="auto repeat({pairCols.length}, minmax(0, 3rem))">
        <span class="rowname">S =</span>
        {#each pairCols as k, i (i)}<span class="t" style:color={C1}>{k === 0 ? '…' : k}</span>{/each}
        <span class="rowname">S =</span>
        {#each pairCols as k, i (i)}<span class="t" style:color={C2}>{k === 0 ? '…' : n + 1 - k}</span>{/each}
        <span class="rowname rule-name">2·S =</span>
        {#each pairCols as k, i (i)}<span class="t sum">{k === 0 ? '…' : n + 1}</span>{/each}
      </div>
      <p class="caption">
        Scrii suma de două ori: o dată de la 1 la {n}, o dată invers. Pe fiecare coloană ai {n + 1}. Sunt {n} coloane, deci 2·S = {n} · {n + 1} = {n * (n + 1)}
        și S = {n * (n + 1)} : 2 = <strong>{gauss(n)}</strong>.
      </p>
    {:else}
      <form
        class="practice"
        onsubmit={(e) => {
          e.preventDefault();
          if (verdict === 'none' && typed.trim() !== '') check();
          else if (verdict !== 'none') newTask();
        }}
      >
        <p class="eq big">S<sub>{pn}</sub> = 1 + 2 + 3 + … + {fmt(pn)} = ?</p>
        <div class="row center">
          <input class="answer" inputmode="numeric" autocomplete="off" aria-label="Suma" bind:value={typed} disabled={verdict !== 'none'} />
          {#if verdict === 'none'}<button class="button" disabled={typed.trim() === ''}>Verifică</button>{:else}<button class="button">Următorul</button>{/if}
        </div>
        {#if verdict !== 'none'}
          <p class="note {verdict === 'right' ? 'note--ok' : 'note--warn'}" role="status">
            {verdict === 'right' ? 'Corect!' : 'Nu chiar.'}
            S<sub>{pn}</sub> = {fmt(pn)} · {fmt(pn + 1)} : 2 = {fmt(h1)} · {fmt(h2)} = <strong>{fmt(gauss(pn))}</strong>.
            {#if verdict === 'wrong' && parseNumber(typed) === pn * (pn + 1)}Ai uitat să împarți la 2!{/if}
          </p>
        {/if}
      </form>
    {/if}
  </div>

  <div class="lab__panel">
    <Segmented
      label="Mod"
      bind:value={mode}
      onchange={(m) => {
        if (m === 'practice') newTask();
      }}
      options={[
        { value: 'stairs', label: 'Scara' },
        { value: 'pairs', label: 'Perechi' },
        { value: 'practice', label: 'Exersează' },
      ]}
    />

    {#if mode !== 'practice'}
      <Slider label="n" bind:value={n} min={1} max={narrow ? 14 : 20} display={String(n)} color={C1} />
      {#if mode === 'stairs'}
        <label class="toggle">
          <input type="checkbox" bind:checked={doubled} />
          <span>Pune a doua scară, întoarsă</span>
        </label>
      {/if}
      <div class="card">
        <h3>Suma Gauss</h3>
        <p class="eq">S<sub>{n}</sub> = {n <= 6 ? cols.join(' + ') : `1 + 2 + … + ${n}`}</p>
        <p class="eq">2 · S = {n} · {n + 1} = {n * (n + 1)}</p>
        <p class="eq">S = {n * (n + 1)} : 2 = <span style:color={C1}>{gauss(n)}</span></p>
        <p class="formula">S<sub>n</sub> = n · (n + 1) : 2</p>
      </div>
    {:else}
      <div class="card">
        <h3>Truc de calcul</h3>
        <p class="muted">Unul dintre n și n + 1 este par. Împarte întâi pe acela la 2, apoi înmulțește:</p>
        <p class="eq">2000 · 2001 : 2 = 1000 · 2001</p>
        <p class="eq">125 · 126 : 2 = 125 · 63</p>
      </div>
      <p class="score">Corecte: {score}</p>
    {/if}
  </div>
</div>

<style>
  .lab__scene {
    padding: var(--space-4);
  }

  .sq {
    fill: color-mix(in srgb, var(--c) 28%, white);
    stroke: var(--c);
    stroke-width: 1.5;
  }

  .lbl {
    font-size: 18px;
    font-weight: 700;
  }

  .dim {
    font-size: 22px;
    font-weight: 700;
    fill: var(--ink-2);
  }

  .caption {
    max-width: 40rem;
    margin: var(--space-2) auto 0;
    text-align: center;
    color: var(--ink-2);
  }

  .pairs {
    display: grid;
    justify-content: center;
    gap: var(--space-2) var(--space-1);
    padding: var(--space-6) 0 var(--space-2);
    font-size: clamp(1.1rem, 0.8rem + 1.4vw, 1.8rem);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    text-align: center;
  }

  .rowname {
    text-align: right;
    padding-right: var(--space-2);
    color: var(--ink-2);
  }

  .rule-name,
  .t.sum {
    padding-top: var(--space-2);
    border-top: 3px solid var(--ink);
  }

  .t.sum {
    color: var(--ok);
  }

  .toggle {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    min-height: var(--touch);
    font-weight: 700;
    cursor: pointer;
  }

  .toggle input {
    width: 22px;
    height: 22px;
    accent-color: var(--brand);
  }

  .formula {
    margin-top: var(--space-2) !important;
    padding: var(--space-2);
    border: 2px solid var(--ok);
    border-radius: var(--radius-sm);
    text-align: center;
    font-weight: 700;
  }

  .practice {
    display: grid;
    gap: var(--space-4);
    justify-items: center;
    padding: var(--space-8) var(--space-2);
    text-align: center;
  }

  .big {
    font-size: var(--text-xl);
    margin: 0;
  }

  .center {
    justify-content: center;
  }

  .answer {
    width: 10rem;
    min-height: var(--touch);
    padding: var(--space-1) var(--space-3);
    border: 2px solid var(--border);
    border-radius: var(--radius-sm);
    font: inherit;
    font-size: var(--text-xl);
    font-weight: 700;
    text-align: center;
  }

  .practice .note {
    max-width: 34rem;
    text-align: left;
  }
</style>
