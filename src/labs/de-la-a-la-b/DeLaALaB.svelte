<script lang="ts">
  /**
   * a + (a + 1) + … + b as "the whole staircase minus the bit you don't
   * want": S_b − S_(a−1). The cut is drawn, so the classic slip (cutting
   * S_a, which throws away a as well) is visible. The pairing method
   * (first + last) · terms : 2 is shown alongside as a check.
   */
  import Segmented from '../../ui/Segmented.svelte';
  import Slider from '../../ui/Slider.svelte';
  import { Width } from '../../ui/width.svelte';
  import { fmt, parseNumber, randInt } from '../../math/numbers';
  import { gauss, rangeSum } from '../../math/sums';

  const KEEP = '#1864ab';
  const CUT = '#adb5bd';

  let mode = $state<'explore' | 'practice'>('explore');
  let a = $state(5);
  let b = $state(12);

  const width = new Width();
  let scene: HTMLDivElement | undefined = $state();
  $effect(() => (scene ? width.observe(scene) : undefined));
  const narrow = $derived(width.px < 560);
  const W = $derived(narrow ? 440 : 760);
  const H = $derived(narrow ? 420 : 380);
  const PAD = 44;
  const cell = $derived(Math.min((W - 2 * PAD) / b, (H - 2 * PAD) / b));
  const x0 = $derived((W - b * cell) / 2);
  const yBottom = $derived(H - PAD);
  const cols = $derived(Array.from({ length: b }, (_, k) => k + 1));
  const count = $derived(b - a + 1);

  // ---- Practice ----
  const NOTEBOOK: [number, number][] = [
    [10, 49],
    [8, 39],
    [2, 29],
    [7, 69],
    [101, 199],
  ];
  let round = 0;
  let task = $state<[number, number]>([10, 49]);
  let typed = $state('');
  let verdict = $state<'none' | 'right' | 'wrong'>('none');
  let score = $state(0);

  function newTask() {
    if (round < NOTEBOOK.length) task = NOTEBOOK[round]!;
    else {
      const lo = randInt(2, 60);
      task = [lo, lo + randInt(10, 90)];
    }
    round++;
    typed = '';
    verdict = 'none';
  }

  const [ta, tb] = $derived(task);
  const typedN = $derived(parseNumber(typed));

  function check() {
    verdict = typedN === rangeSum(ta, tb) ? 'right' : 'wrong';
    if (verdict === 'right') score++;
  }
</script>

<div class="lab">
  <div class="lab__scene" bind:this={scene}>
    {#if mode === 'explore'}
      <svg viewBox="0 0 {W} {H}" role="img" aria-label="Scara de la 1 la {b}, cu primele {a - 1} coloane tăiate">
        {#each cols as k (k)}
          {@const kept = k >= a}
          {#each Array.from({ length: k }, (_, j) => j) as j (j)}
            <rect
              x={x0 + (k - 1) * cell + 1}
              y={yBottom - (j + 1) * cell + 1}
              width={cell - 2}
              height={cell - 2}
              rx="2"
              class="sq"
              class:cut={!kept}
              style:--c={kept ? KEEP : CUT}
            />
          {/each}
          {#if cell >= 17 || k === a || k === b || k === a - 1}
            <text x={x0 + (k - 0.5) * cell} y={yBottom + 22} text-anchor="middle" class="lbl" style:fill={kept ? KEEP : '#868e96'}>{k}</text>
          {/if}
        {/each}
        {#if a > 1}
          <line x1={x0 + (a - 1) * cell} y1={yBottom + 6} x2={x0 + (a - 1) * cell} y2={yBottom - b * cell - 6} class="scissors" />
          <text x={x0 + ((a - 1) * cell) / 2} y={yBottom - (a - 1) * cell - 12} text-anchor="middle" class="cutlbl">S<tspan baseline-shift="sub" font-size="13">{a - 1}</tspan> = {gauss(a - 1)}</text>
        {/if}
      </svg>
    {:else}
      <form
        class="practice"
        onsubmit={(e) => {
          e.preventDefault();
          if (verdict === 'none' && typed.trim() !== '') check();
          else if (verdict !== 'none') newTask();
        }}
      >
        <p class="eq big">S = {ta} + {ta + 1} + {ta + 2} + … + {tb} = ?</p>
        <div class="row center">
          <input class="answer" inputmode="numeric" autocomplete="off" aria-label="Suma" bind:value={typed} disabled={verdict !== 'none'} />
          {#if verdict === 'none'}<button class="button" disabled={typed.trim() === ''}>Verifică</button>{:else}<button class="button">Următorul</button>{/if}
        </div>
        {#if verdict !== 'none'}
          <p class="note {verdict === 'right' ? 'note--ok' : 'note--warn'}" role="status">
            {verdict === 'right' ? 'Corect!' : 'Nu chiar.'}
            {#if verdict === 'wrong' && typedN === gauss(tb) - gauss(ta)}
              Ai scăzut S<sub>{ta}</sub>, adică ai tăiat și pe {ta}. Dar {ta} face parte din sumă! Se scade doar până la {ta - 1}.
            {/if}
            S = S<sub>{tb}</sub> − S<sub>{ta - 1}</sub> = {fmt(tb)} · {fmt(tb + 1)} : 2 − {ta - 1} · {ta} : 2 = {fmt(gauss(tb))} − {fmt(gauss(ta - 1))} =
            <strong>{fmt(rangeSum(ta, tb))}</strong>.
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
        { value: 'explore', label: 'Explorează' },
        { value: 'practice', label: 'Exersează' },
      ]}
    />

    {#if mode === 'explore'}
      <Slider label="Primul termen" bind:value={a} min={1} max={b} display={String(a)} color={KEEP} />
      <Slider label="Ultimul termen" bind:value={b} min={2} max={narrow ? 20 : 30} display={String(b)} color={KEEP} onchange={(v) => (a = Math.min(a, v))} />

      <div class="card">
        <h3>Toată scara minus bucata tăiată</h3>
        <p class="eq">{b - a <= 3 ? Array.from({ length: count }, (_, k) => a + k).join(' + ') : `${a} + ${a + 1} + … + ${b}`}</p>
        <p class="eq">= S<sub>{b}</sub> − S<sub>{a - 1}</sub></p>
        <p class="eq">= {b}·{b + 1}:2 − {a - 1}·{a}:2</p>
        <p class="eq">= {gauss(b)} − {gauss(a - 1)} = <span style:color={KEEP}>{rangeSum(a, b)}</span></p>
        {#if a === 1}<p class="muted">Pornește de la 1, deci nu tai nimic: e chiar S<sub>{b}</sub>.</p>{/if}
      </div>
      <div class="card">
        <h3>Verificare: primul + ultimul</h3>
        <p class="muted">Sunt {b} − {a} + 1 = {count} termeni. Împerechezi primul cu ultimul, al doilea cu penultimul…: fiecare pereche dă {a + b}.</p>
        <p class="eq">({a} + {b}) · {count} : 2 = {rangeSum(a, b)}</p>
      </div>
    {:else}
      <div class="card">
        <h3>Atenție la tăietură</h3>
        <p class="muted">Pentru 10 + 11 + … + 49 tai 1 + 2 + … + 9, adică S<sub>9</sub>, nu S<sub>10</sub>. Numărul 10 rămâne în sumă.</p>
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

  .sq.cut {
    fill: #f1f3f5;
    stroke-dasharray: 3 3;
  }

  .lbl {
    font-size: 16px;
    font-weight: 700;
  }

  .scissors {
    stroke: var(--bad);
    stroke-width: 3;
    stroke-dasharray: 8 6;
  }

  .cutlbl {
    font-size: 18px;
    font-weight: 700;
    fill: #868e96;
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
    max-width: 36rem;
    text-align: left;
  }
</style>
