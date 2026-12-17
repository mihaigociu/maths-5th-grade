<script lang="ts">
  /**
   * Sums with a step: p + (p + r) + … + u. The terms are dots on a number
   * line; the jumps between them are (u − p) : r, and there is one more dot
   * than jumps (the fence-post rule), so nr. termeni = (u − p) : r + 1.
   * Then pair first with last, as in the notebook: every pair gives p + u.
   */
  import Segmented from '../../ui/Segmented.svelte';
  import Slider from '../../ui/Slider.svelte';
  import { Width } from '../../ui/width.svelte';
  import { fmt, parseNumber, pick, randInt } from '../../math/numbers';
  import { stepSum, termCount, terms } from '../../math/sums';

  const C = '#5f3dc4';
  const C2 = '#e8590c';

  interface Preset {
    id: string;
    p: number;
    r: number;
    u: number;
  }
  const PRESETS: Preset[] = [
    { id: 'impare', p: 1, r: 2, u: 99 },
    { id: 'pare', p: 2, r: 2, u: 100 },
    { id: '3-103', p: 3, r: 4, u: 103 },
    { id: '1-101', p: 1, r: 4, u: 101 },
    { id: '5-100', p: 5, r: 5, u: 100 },
  ];

  let mode = $state<'explore' | 'practice'>('explore');
  let choice = $state('3-103');
  let p = $state(3);
  let r = $state(4);
  let count = $state(26);
  const u = $derived(p + (count - 1) * r);

  function onChoose() {
    const pr = PRESETS.find((x) => x.id === choice);
    if (!pr) return;
    p = pr.p;
    r = pr.r;
    count = termCount(pr.p, pr.u, pr.r);
  }

  const width = new Width();
  let scene: HTMLDivElement | undefined = $state();
  $effect(() => (scene ? width.observe(scene) : undefined));
  const narrow = $derived(width.px < 560);
  const W = $derived(narrow ? 440 : 760);
  const H = 190;
  const X0 = 30;
  const X1 = $derived(W - 30);
  const xs = $derived((v: number) => (u === p ? (X0 + X1) / 2 : X0 + ((v - p) / (u - p)) * (X1 - X0)));
  const ts = $derived(terms(p, u, r));
  const jumps = $derived(count - 1);
  const showArcs = $derived(count <= (narrow ? 14 : 26));
  const labelEvery = $derived(Math.ceil(count / (narrow ? 6 : 12)));

  const shownIdx = $derived(count <= 8 ? ts.map((_, i) => i) : [0, 1, 2, -1, count - 3, count - 2, count - 1]);

  // ---- Practice ----
  const NOTEBOOK: Preset[] = [PRESETS[2]!, PRESETS[3]!, PRESETS[0]!, PRESETS[1]!];
  let round = 0;
  let task = $state<Preset>(PRESETS[2]!);
  let typedCount = $state('');
  let typedSum = $state('');
  let verdict = $state<'none' | 'right' | 'wrong'>('none');
  let score = $state(0);

  function newTask() {
    if (round < NOTEBOOK.length) task = NOTEBOOK[round]!;
    else {
      const tp = randInt(1, 12);
      const tr = pick([2, 3, 4, 5, 10]);
      const n = randInt(8, 40);
      task = { id: 'random', p: tp, r: tr, u: tp + (n - 1) * tr };
    }
    round++;
    typedCount = '';
    typedSum = '';
    verdict = 'none';
  }

  const tn = $derived(termCount(task.p, task.u, task.r));
  const tS = $derived(stepSum(task.p, task.u, task.r));
  const countOk = $derived(parseNumber(typedCount) === tn);
  const sumOk = $derived(parseNumber(typedSum) === tS);
  const forgotOne = $derived(parseNumber(typedCount) === tn - 1);

  function check() {
    verdict = countOk && sumOk ? 'right' : 'wrong';
    if (verdict === 'right') score++;
  }

  const sumText = (x: Preset) => `${x.p} + ${x.p + x.r} + ${x.p + 2 * x.r} + … + ${x.u}`;
</script>

<div class="lab">
  <div class="lab__scene" bind:this={scene}>
    {#if mode === 'explore'}
      <svg viewBox="0 0 {W} {H}" role="img" aria-label="Termenii {sumText({ id: '', p, r, u })} pe axă: {count} puncte și {jumps} salturi de câte {r}">
        <line x1={X0 - 16} y1="120" x2={X1 + 16} y2="120" class="axis" />
        {#if showArcs}
          {#each ts.slice(1) as v, i (i)}
            {@const a = xs(ts[i]!)}
            {@const b = xs(v)}
            <path d="M{a} 112 Q{(a + b) / 2} {112 - Math.min(60, (b - a) * 0.8)} {b} 112" class="arc" />
            {#if i === 0 || (b - a > 34 && i % labelEvery === 0)}
              <text x={(a + b) / 2} y={104 - Math.min(60, (b - a) * 0.8) / 2} text-anchor="middle" class="jump">+{r}</text>
            {/if}
          {/each}
        {:else}
          <text x={(X0 + X1) / 2} y="70" text-anchor="middle" class="jump">{jumps} salturi de câte +{r}</text>
        {/if}
        {#each ts as v, i (i)}
          <circle cx={xs(v)} cy="120" r={count > 40 ? 3.5 : 6} class="dot" class:first={i === 0} />
          {#if i === 0 || i === count - 1 || (i % labelEvery === 0 && i <= count - 1 - labelEvery)}
            <text x={xs(v)} y="150" text-anchor="middle" class="tick">{v}</text>
          {/if}
        {/each}
      </svg>
      <p class="caption">
        <strong>{jumps}</strong> salturi și <strong>{count}</strong> puncte. Primul punct (cel plin) nu are niciun salt înaintea lui, de aceea punctele sunt cu
        unul mai multe decât salturile, ca stâlpii unui gard.
      </p>

      <div class="pairs" style:grid-template-columns="auto repeat({shownIdx.length}, minmax(0, 3.4rem))">
        <span class="rowname">S =</span>
        {#each shownIdx as i, k (k)}<span class="t" style:color={C}>{i < 0 ? '…' : ts[i]}</span>{/each}
        <span class="rowname">S =</span>
        {#each shownIdx as i, k (k)}<span class="t" style:color={C2}>{i < 0 ? '…' : ts[count - 1 - i]}</span>{/each}
        <span class="rowname rule-name">2·S =</span>
        {#each shownIdx as i, k (k)}<span class="t sum">{i < 0 ? '…' : p + u}</span>{/each}
      </div>
    {:else}
      <form
        class="practice"
        onsubmit={(e) => {
          e.preventDefault();
          if (verdict === 'none' && typedCount.trim() !== '' && typedSum.trim() !== '') check();
          else if (verdict !== 'none') newTask();
        }}
      >
        <p class="eq big">S = {sumText(task)}</p>
        <div class="fields">
          <label>Câți termeni? <input class="answer" inputmode="numeric" autocomplete="off" bind:value={typedCount} disabled={verdict !== 'none'} /></label>
          <label>S = <input class="answer wide" inputmode="numeric" autocomplete="off" bind:value={typedSum} disabled={verdict !== 'none'} /></label>
        </div>
        {#if verdict === 'none'}
          <button class="button" disabled={typedCount.trim() === '' || typedSum.trim() === ''}>Verifică</button>
        {:else}
          <button class="button">Următorul</button>
          <p class="note {verdict === 'right' ? 'note--ok' : 'note--warn'}" role="status">
            {verdict === 'right' ? 'Corect!' : countOk ? 'Numărul de termeni e bun, suma nu.' : 'Nu chiar.'}
            {#if forgotOne}Ai numărat salturile, nu termenii: mai adaugă 1.{/if}
            Nr. termeni = ({task.u} − {task.p}) : {task.r} + 1 = {(task.u - task.p) / task.r} + 1 = {tn}. S = {tn} · ({task.p} + {task.u}) : 2 =
            <strong>{fmt(tS)}</strong>.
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
      <label class="pick">
        <span>Suma</span>
        <select bind:value={choice} onchange={onChoose}>
          {#each PRESETS as x (x.id)}
            <option value={x.id}>{sumText(x)}</option>
          {/each}
          <option value="custom">Fă-ți singur una</option>
        </select>
      </label>
      {#if choice === 'custom'}
        <Slider label="Primul termen (p)" bind:value={p} min={1} max={20} display={String(p)} color={C} />
        <Slider label="Pasul" bind:value={r} min={1} max={10} display={String(r)} color={C} />
        <Slider label="Câți termeni" bind:value={count} min={2} max={50} display={String(count)} color={C} />
      {/if}

      <div class="card">
        <h3>Numărul de termeni</h3>
        <p class="eq">nr. t. = (u − p) : pas + 1</p>
        <p class="eq">= ({u} − {p}) : {r} + 1 = {jumps} + 1 = <span style:color={C}>{count}</span></p>
      </div>
      <div class="card">
        <h3>Suma</h3>
        <p class="eq">2 · S = {count} · ({p} + {u}) = {count * (p + u)}</p>
        <p class="eq">S = {count * (p + u)} : 2 = <span style:color={C}>{fmt(stepSum(p, u, r))}</span></p>
      </div>
    {:else}
      <div class="card">
        <h3>Doi pași</h3>
        <p class="muted">1. Câți termeni? (ultimul − primul) : pas + 1.</p>
        <p class="muted">2. Suma = nr. termeni · (primul + ultimul) : 2.</p>
      </div>
      <p class="score">Corecte: {score}</p>
    {/if}
  </div>
</div>

<style>
  .lab__scene {
    padding: var(--space-4);
  }

  .axis {
    stroke: var(--axis);
    stroke-width: 3;
  }

  .arc {
    fill: none;
    stroke: var(--c, #5f3dc4);
    stroke-width: 2;
    opacity: 0.7;
  }

  .jump {
    font-size: 16px;
    font-weight: 700;
    fill: #5f3dc4;
  }

  .dot {
    fill: #fff;
    stroke: #5f3dc4;
    stroke-width: 3;
  }

  .dot.first {
    fill: #5f3dc4;
  }

  .tick {
    font-size: 16px;
    font-weight: 700;
    fill: var(--ink-2);
  }

  .caption {
    max-width: 40rem;
    margin: 0 auto;
    text-align: center;
    color: var(--ink-2);
  }

  .pairs {
    display: grid;
    justify-content: center;
    gap: var(--space-2) var(--space-1);
    padding: var(--space-6) 0 var(--space-2);
    font-size: clamp(1rem, 0.8rem + 1.2vw, 1.6rem);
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

  .pick {
    display: grid;
    gap: var(--space-1);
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

  .fields {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--space-4);
    font-weight: 700;
  }

  .fields label {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  .answer {
    width: 6rem;
    min-height: var(--touch);
    padding: var(--space-1) var(--space-3);
    border: 2px solid var(--border);
    border-radius: var(--radius-sm);
    font: inherit;
    font-size: var(--text-xl);
    font-weight: 700;
    text-align: center;
  }

  .answer.wide {
    width: 9rem;
  }

  .practice .note {
    max-width: 36rem;
    text-align: left;
  }
</style>
