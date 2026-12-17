<script lang="ts">
  /**
   * Subtraction as a bar model: the minuend (descăzut) is one bar that breaks
   * into the subtrahend (scăzător) and the difference. Seeing the three parts
   * makes the check (proba) obvious: put the two pieces back together.
   * Practice: one of the three is hidden; which operation finds it?
   */
  import Segmented from '../../ui/Segmented.svelte';
  import Slider from '../../ui/Slider.svelte';
  import { Width } from '../../ui/width.svelte';
  import { pick, randInt } from '../../math/numbers';

  type Part = 'd' | 's' | 'dif';
  const COLOR: Record<Part, string> = { d: 'var(--c-d)', s: 'var(--c-s)', dif: 'var(--c-dif)' };
  const NAME: Record<Part, string> = { d: 'descăzut', s: 'scăzător', dif: 'diferență' };
  const THE: Record<Part, string> = { d: 'descăzutul', s: 'scăzătorul', dif: 'diferența' };

  let mode = $state<'explore' | 'practice'>('explore');
  let D = $state(100);
  let S = $state(20);
  const dif = $derived(D - S);

  // ---- Practice ----
  interface Task {
    d: number;
    s: number;
    hidden: Part;
  }
  let task = $state<Task>({ d: 84, s: 17, hidden: 'dif' });
  let typed = $state('');
  let verdict = $state<'none' | 'right' | 'wrong'>('none');
  let score = $state(0);

  function newTask() {
    const d = randInt(30, 200);
    task = { d, s: randInt(5, d - 5), hidden: pick(['d', 's', 'dif'] as const) };
    typed = '';
    verdict = 'none';
  }

  const tv = $derived({ d: task.d, s: task.s, dif: task.d - task.s });
  const answer = $derived(tv[task.hidden]);
  const show = (p: Part) => (task.hidden === p && verdict === 'none' ? '?' : String(tv[p]));

  function check() {
    verdict = Number(typed.trim()) === answer ? 'right' : 'wrong';
    if (verdict === 'right') score++;
  }

  // ---- Scene ----
  const width = new Width();
  let scene: HTMLDivElement | undefined = $state();
  $effect(() => (scene ? width.observe(scene) : undefined));
  const narrow = $derived(width.px < 560);
  const W = $derived(narrow ? 440 : 760);
  const H = 250;
  const X0 = 20;
  const BAR = $derived(W - 2 * X0);

  // Explore: the bar is always full width (D), parts in proportion. Practice the same.
  const bar = $derived(mode === 'explore' ? { d: D, s: S, dif } : tv);
  const sW = $derived(bar.d === 0 ? 0 : (bar.s / bar.d) * BAR);
  const labels = $derived(
    mode === 'explore' ? { d: String(D), s: String(S), dif: String(dif) } : { d: show('d'), s: show('s'), dif: show('dif') },
  );
</script>

<div class="lab" style:--c-d="#3d44c8" style:--c-s="#c2255c" style:--c-dif="#0c8599">
  <div class="lab__scene" bind:this={scene}>
    <svg viewBox="0 0 {W} {H}" role="img" aria-label="Descăzutul {labels.d} este format din scăzătorul {labels.s} și diferența {labels.dif}">
      <!-- Minuend -->
      <text x={X0} y="30" class="name" style:fill={COLOR.d}>descăzut</text>
      <rect x={X0} y="40" width={BAR} height="56" rx="8" class="part" style:--c={COLOR.d} />
      <text x={X0 + BAR / 2} y="78" text-anchor="middle" class="val" style:fill={COLOR.d}>{labels.d}</text>

      <!-- Brace lines showing the bar breaks into two -->
      <path d="M{X0} 106 V116 M{X0 + sW} 106 V116 M{X0 + BAR} 106 V116" class="tick" />

      <!-- Subtrahend and difference -->
      {#if sW > 0}
        <rect x={X0} y="124" width={sW} height="56" rx="8" class="part" style:--c={COLOR.s} />
      {/if}
      {#if BAR - sW > 0}
        <rect x={X0 + sW} y="124" width={BAR - sW} height="56" rx="8" class="part" style:--c={COLOR.dif} />
      {/if}
      {#if sW > 44}
        <text x={X0 + sW / 2} y="162" text-anchor="middle" class="val" style:fill={COLOR.s}>{labels.s}</text>
      {/if}
      {#if BAR - sW > 44}
        <text x={X0 + sW + (BAR - sW) / 2} y="162" text-anchor="middle" class="val" style:fill={COLOR.dif}>{labels.dif}</text>
      {/if}
      <text x={X0} y="210" class="name" style:fill={COLOR.s}>scăzător{sW <= 44 ? `: ${labels.s}` : ''}</text>
      <text x={X0 + BAR} y="210" text-anchor="end" class="name" style:fill={COLOR.dif}>diferență{BAR - sW <= 44 ? `: ${labels.dif}` : ''}</text>
    </svg>

    {#if mode === 'practice'}
      <form
        class="practice"
        onsubmit={(e) => {
          e.preventDefault();
          if (verdict === 'none' && typed.trim() !== '') check();
          else if (verdict !== 'none') newTask();
        }}
      >
        <p class="eq big">
          <span style:color={COLOR.d}>{show('d')}</span> − <span style:color={COLOR.s}>{show('s')}</span> =
          <span style:color={COLOR.dif}>{show('dif')}</span>
        </p>
        <div class="row center">
          <label for="lipsa">{NAME[task.hidden]} =</label>
          <input id="lipsa" class="answer" inputmode="numeric" autocomplete="off" bind:value={typed} disabled={verdict !== 'none'} />
          {#if verdict === 'none'}<button class="button" disabled={typed.trim() === ''}>Verifică</button>{:else}<button class="button">Următorul</button>{/if}
        </div>
        {#if verdict !== 'none'}
          <p class="note {verdict === 'right' ? 'note--ok' : 'note--warn'}" role="status">
            {verdict === 'right' ? 'Corect!' : `Nu chiar: ${THE[task.hidden]} este ${answer}.`}
            {#if task.hidden === 'd'}
              Descăzutul este bara întreagă: îl afli adunând bucățile, {tv.s} + {tv.dif} = {tv.d}.
            {:else if task.hidden === 's'}
              Scăzătorul este o bucată din bară: îl afli scăzând cealaltă bucată din tot, {tv.d} − {tv.dif} = {tv.s}.
            {:else}
              Diferența este ce rămâne din bară: {tv.d} − {tv.s} = {tv.dif}.
            {/if}
            Proba: {tv.s} + {tv.dif} = {tv.d} ✓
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
        { value: 'practice', label: 'Află numărul lipsă' },
      ]}
    />

    {#if mode === 'explore'}
      <Slider label="Descăzut" bind:value={D} min={10} max={200} display={String(D)} color="#3d44c8" onchange={(v) => (S = Math.min(S, v))} />
      <Slider label="Scăzător" bind:value={S} min={0} max={D} display={String(S)} color="#c2255c" />

      <div class="card">
        <h3>Scăderea</h3>
        <p class="eq">
          <span style:color={COLOR.d}>{D}</span> − <span style:color={COLOR.s}>{S}</span> = <span style:color={COLOR.dif}>{dif}</span>
        </p>
        <p class="muted">descăzut − scăzător = diferență</p>
      </div>
      <div class="card">
        <h3>Proba</h3>
        <p class="eq">
          <span style:color={COLOR.s}>{S}</span> + <span style:color={COLOR.dif}>{dif}</span> = <span style:color={COLOR.d}>{D}</span> ✓
        </p>
        <p class="muted">Lipești bucățile la loc și trebuie să iasă bara întreagă: scăzător + diferență = descăzut.</p>
      </div>
      {#if S === 0}
        <p class="note">Dacă scazi 0, nu iei nimic din bară: {D} − 0 = {D}.</p>
      {:else if S === D}
        <p class="note">Dacă scazi tot, nu rămâne nimic: {D} − {D} = 0.</p>
      {/if}
    {:else}
      <div class="card">
        <h3>Cum gândești</h3>
        <p class="muted">Lipsește <strong>bara întreagă</strong> (descăzutul)? Aduni bucățile.</p>
        <p class="muted">Lipsește <strong>o bucată</strong>? Scazi cealaltă bucată din bara întreagă.</p>
      </div>
      <p class="score">Corecte: {score}</p>
    {/if}
  </div>
</div>

<style>
  .lab__scene {
    padding: var(--space-4);
  }

  .part {
    fill: color-mix(in srgb, var(--c) 22%, white);
    stroke: var(--c);
    stroke-width: 3;
  }

  .val {
    font-size: 28px;
    font-weight: 700;
  }

  .name {
    font-size: 19px;
    font-weight: 700;
  }

  .tick {
    stroke: var(--ink-muted);
    stroke-width: 2;
  }

  .practice {
    display: grid;
    gap: var(--space-3);
    justify-items: center;
    text-align: center;
  }

  .big {
    font-size: var(--text-xl);
    margin: 0;
  }

  .center {
    justify-content: center;
    font-weight: 700;
  }

  .answer {
    width: 7rem;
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
