<script lang="ts">
  /**
   * The number line: origin O, direction, unit of measure. Drag a point to
   * see its predecessor and successor (or the consecutive even/odd numbers),
   * place points A(2), B(4)… like in the notebook, and read a coordinate when
   * the unit is not 1.
   */
  import Segmented from '../../ui/Segmented.svelte';
  import { arrowStep, startDrag, svgPoint } from '../../ui/svg';
  import { isEven, randInt, shuffle } from '../../math/numbers';
  import { Width } from '../../ui/width.svelte';

  // Phones get a shorter axis (0…10) drawn bigger, so the numbers stay readable
  const width = new Width();
  let sceneEl: HTMLElement | undefined = $state();
  $effect(() => (sceneEl ? width.observe(sceneEl) : undefined));
  const narrow = $derived(width.px < 560);
  const W = $derived(narrow ? 440 : 760);
  const H = 250;
  const Y = 150;
  const X0 = 36;
  const MAX = $derived(narrow ? 10 : 12);
  const K = $derived((W - X0 - 50) / MAX);
  const sx = (v: number) => X0 + v * K;
  const toValue = (x: number) => Math.round((x - X0) / K);

  let mode = $state<'explore' | 'place' | 'read'>('explore');
  let svg: SVGSVGElement | undefined = $state();

  // ---- Explore ----
  let a = $state(5);
  let gap = $state<1 | 2>(1);
  const byTwo = $derived(gap === 2);
  const hasPrev = $derived(a - gap >= 0);
  const hasNext = $derived(a + gap <= MAX);

  function moveTo(x: number) {
    a = Math.max(0, Math.min(MAX, toValue(x)));
  }

  function onKey(e: KeyboardEvent) {
    const s = arrowStep(e, 1);
    if (!s || s.x === 0) return;
    e.preventDefault();
    a = Math.max(0, Math.min(MAX, a + Math.sign(s.x)));
  }

  /** Arc for a hop from u to v above the axis. */
  const hop = (u: number, v: number) => {
    const x1 = sx(u);
    const x2 = sx(v);
    const h = 24 + Math.abs(v - u) * 14;
    return `M ${x1} ${Y - 10} Q ${(x1 + x2) / 2} ${Y - 10 - h * 1.6} ${x2} ${Y - 10}`;
  };

  // ---- Place points ----
  type Target = { letter: string; value: number };
  const FIRST: Target[] = [
    { letter: 'A', value: 2 },
    { letter: 'B', value: 4 },
    { letter: 'C', value: 7 },
    { letter: 'D', value: 9 },
  ];
  let targets = $state<Target[]>(FIRST);
  let placedCount = $state(0);
  let miss = $state<number | null>(null);
  let round = $state(1);
  const current = $derived(targets[placedCount]);

  function newRound() {
    const values = shuffle(Array.from({ length: MAX + 1 }, (_, i) => i)).slice(0, 4).sort((x, y) => x - y);
    const start = randInt(0, 20);
    targets = values.map((value, i) => ({ letter: String.fromCharCode(65 + ((start + i) % 26)), value }));
    placedCount = 0;
    miss = null;
    round++;
  }

  function placeAt(e: PointerEvent) {
    if (!svg || !current) return;
    const v = toValue(svgPoint(svg, e).x);
    if (v < 0 || v > MAX) return;
    if (v === current.value) {
      placedCount++;
      miss = null;
    } else miss = v;
  }

  // ---- Read a coordinate ----
  const UNITS = [1, 2, 5, 10, 100];
  let unit = $state(10);
  let tick = $state(6);
  let answer = $state('');
  let verdict = $state<'none' | 'right' | 'wrong'>('none');
  let readScore = $state(0);

  function newRead() {
    unit = UNITS[randInt(0, UNITS.length - 1)]!;
    tick = randInt(2, MAX);
    answer = '';
    verdict = 'none';
  }

  function checkRead() {
    if (!/^\d+$/.test(answer.trim())) return;
    verdict = Number(answer.trim()) === tick * unit ? 'right' : 'wrong';
    if (verdict === 'right') readScore++;
  }

  const ticks = $derived(Array.from({ length: MAX + 1 }, (_, i) => i));
  // Keep the point on the (possibly shorter) axis
  $effect(() => {
    if (a > MAX) a = MAX;
    if (tick > MAX) tick = MAX;
    if (targets.some((t) => t.value > MAX)) newRound();
  });
</script>

<div class="lab">
  <div class="lab__scene" bind:this={sceneEl}>
    <svg
      bind:this={svg}
      viewBox="0 0 {W} {H}"
      role="img"
      aria-label={mode === 'explore'
        ? `Axa numerelor. Punctul A are coordonata ${a}.`
        : mode === 'place'
          ? 'Axa numerelor. Atinge axa ca să pui punctul.'
          : `Axa numerelor cu unitatea de măsură ${unit}. Punctul M este la a ${tick}-a gradație.`}
      onpointerdown={(e) => mode === 'place' && placeAt(e)}
      class:clickable={mode === 'place'}
    >
      <!-- axis -->
      <line x1={X0 - 20} y1={Y} x2={W - 18} y2={Y} stroke="var(--ink)" stroke-width="3" />
      <path d="M {W - 32} {Y - 9} L {W - 16} {Y} L {W - 32} {Y + 9}" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round" />
      <text x={W - 24} y={Y + 34} text-anchor="middle" class="small">x</text>

      {#each ticks as t (t)}
        <line x1={sx(t)} y1={Y - 9} x2={sx(t)} y2={Y + 9} stroke="var(--ink)" stroke-width="2" />
        {#if mode !== 'read'}
          <text x={sx(t)} y={Y + 34} text-anchor="middle" class="tick"
            class:hi={mode === 'explore' && t === a}
            class:prev={mode === 'explore' && t === a - gap}
            class:next={mode === 'explore' && t === a + gap}>{t}</text
          >
        {:else if t <= 1}
          <text x={sx(t)} y={Y + 34} text-anchor="middle" class="tick">{t * unit}</text>
        {/if}
      {/each}
      <text x={sx(0)} y={Y - 18} text-anchor="middle" class="small">O</text>

      <!-- unit of measure bracket -->
      <g class="um">
        <path d="M {sx(0)} {Y + 50} v 8 H {sx(1)} v -8" fill="none" stroke="var(--ink-2)" stroke-width="2" />
        <text x={(sx(0) + sx(1)) / 2} y={Y + 78} text-anchor="middle" class="small">u.m.{mode === 'read' ? ` = ${unit}` : ''}</text>
      </g>

      {#if mode === 'explore'}
        {#if hasPrev}
          <path d={hop(a - gap, a)} fill="none" stroke="var(--pv-z)" stroke-width="3" stroke-dasharray="7 5" />
          <circle cx={sx(a - gap)} cy={Y} r="9" fill="#fff" stroke="var(--pv-z)" stroke-width="3.5" />
        {/if}
        {#if hasNext}
          <path d={hop(a, a + gap)} fill="none" stroke="var(--pv-u)" stroke-width="3" stroke-dasharray="7 5" />
          <circle cx={sx(a + gap)} cy={Y} r="9" fill="#fff" stroke="var(--pv-u)" stroke-width="3.5" />
        {/if}
        <g
          class="handle"
          role="slider"
          tabindex="0"
          aria-label="Punctul A, trage-l pe axă"
          aria-valuemin="0"
          aria-valuemax={MAX}
          aria-valuenow={a}
          onpointerdown={(e) => svg && startDrag(e, svg, (p) => moveTo(p.x))}
          onkeydown={onKey}
        >
          <circle cx={sx(a)} cy={Y} r="14" fill="var(--brand)" stroke="#fff" stroke-width="3" />
          <circle cx={sx(a)} cy={Y} r="30" fill="transparent" />
        </g>
        <text x={sx(a)} y={Y - 78 - gap * 10} text-anchor="middle" class="lbl" fill="var(--brand)">A({a})</text>
      {:else if mode === 'place'}
        {#each targets.slice(0, placedCount) as tg (tg.letter)}
          <circle cx={sx(tg.value)} cy={Y} r="10" fill="var(--ok)" />
          <text x={sx(tg.value)} y={Y - 24} text-anchor="middle" class="lbl" fill="var(--ok)">{tg.letter}({tg.value})</text>
        {/each}
        {#if miss !== null}
          {#key miss}
            <g class="miss">
              <path d="M {sx(miss) - 9} {Y - 9} l 18 18 m 0 -18 l -18 18" stroke="var(--bad)" stroke-width="4" stroke-linecap="round" />
            </g>
          {/key}
        {/if}
        {#if !current}
          <text x={W / 2} y="44" text-anchor="middle" class="win">Toate punctele sunt la locul lor!</text>
        {/if}
      {:else}
        <circle cx={sx(tick)} cy={Y} r="11" fill="var(--brand)" />
        <text x={sx(tick)} y={Y - 24} text-anchor="middle" class="lbl" fill="var(--brand)">M(?)</text>
        {#if verdict !== 'none'}
          {#each ticks as t (t)}
            {#if t > 1}<text x={sx(t)} y={Y + 34} text-anchor="middle" class="tick faint">{t * unit}</text>{/if}
          {/each}
        {/if}
      {/if}
    </svg>
  </div>

  <div class="lab__panel">
    <Segmented
      label="Mod"
      bind:value={mode}
      options={[
        { value: 'explore', label: 'Explorează' },
        { value: 'place', label: 'Pune punctele' },
        { value: 'read', label: 'Citește' },
      ]}
    />

    {#if mode === 'explore'}
      <Segmented
        label="Vecinii"
        bind:value={gap}
        options={[
          { value: 1, label: 'din 1 în 1' },
          { value: 2, label: 'din 2 în 2' },
        ]}
      />
      <div class="card">
        <h3>Punctul A are coordonata {a}</h3>
        {#if !byTwo}
          <p>
            Predecesorul: {#if hasPrev}<strong class="c-z">{a - 1}</strong>{:else}<strong>nu există</strong>{/if} · succesorul:
            <strong class="c-u">{a + 1}</strong>
          </p>
          {#if hasPrev}
            <p class="muted">{a - 1}, {a}, {a + 1} sunt numere consecutive: fiecare e cu 1 mai mare decât cel dinainte.</p>
          {:else}
            <p class="note">0 este primul număr natural, deci <strong>nu are predecesor</strong> în ℕ.</p>
          {/if}
        {:else}
          <p>
            Vecinii din 2 în 2: {#if hasPrev}<strong class="c-z">{a - 2}</strong> și {/if}<strong class="c-u">{a + 2}</strong>
          </p>
          <p class="muted">
            {hasPrev ? `${a - 2}, ${a}, ${a + 2}` : `${a}, ${a + 2}`} sunt numere {isEven(a) ? 'pare' : 'impare'} consecutive. Între ele
            sare câte un număr {isEven(a) ? 'impar' : 'par'}.
          </p>
        {/if}
      </div>
      <div class="card">
        <p>
          {a} ∈ ℕ{#if a > 0}{' '}și {a} ∈ ℕ*{:else}, dar 0 ∉ ℕ*{/if}
        </p>
        <p class="muted">ℕ = {'{'}0, 1, 2, 3, …{'}'} · ℕ* = {'{'}1, 2, 3, …{'}'} (fără zero)</p>
      </div>
    {:else if mode === 'place'}
      <div class="card">
        {#if current}
          <h3>Pune pe axă punctul <span class="target-name">{current.letter}({current.value})</span></h3>
          <p class="muted">Atinge axa în locul potrivit. Pornește din O și numără unitățile.</p>
          {#if miss !== null}
            <p class="note note--warn">Acolo e {miss}, nu {current.value}. {miss < current.value ? 'Mai la dreapta!' : 'Mai la stânga!'}</p>
          {/if}
        {:else}
          <p class="note note--ok">Bravo! Ai pus {targets.map((t) => `${t.letter}(${t.value})`).join(', ')}.</p>
          <p><button type="button" class="button" onclick={newRound}>Alte puncte</button></p>
        {/if}
        <p class="row todo">
          {#each targets as tg, i (tg.letter)}
            <span class="chip" class:done={i < placedCount} class:now={i === placedCount}>{tg.letter}({tg.value})</span>
          {/each}
        </p>
      </div>
      <p class="score">Runda {round}</p>
    {:else}
      <div class="card">
        <h3>Ce coordonată are punctul M?</h3>
        <p class="muted">Aici unitatea de măsură este {unit}: de la o gradație la următoarea crești cu {unit}.</p>
        <form
          class="row"
          onsubmit={(e) => {
            e.preventDefault();
            if (verdict === 'none') checkRead();
            else newRead();
          }}
        >
          <label for="m-coord">M(</label>
          <input id="m-coord" class="coord" inputmode="numeric" autocomplete="off" bind:value={answer} disabled={verdict !== 'none'} />
          <span>)</span>
          {#if verdict === 'none'}<button class="button">Verifică</button>{:else}<button class="button">Următorul</button>{/if}
        </form>
        {#if verdict === 'right'}
          <p class="note note--ok">Corect! M este la {tick} unități de O, deci M({tick} · {unit}) = M({tick * unit}).</p>
        {:else if verdict === 'wrong'}
          <p class="note note--warn">
            Numără gradațiile de la O până la M: sunt {tick}. Fiecare valorează {unit}, deci M are coordonata {tick} · {unit} = {tick *
              unit}.
          </p>
        {/if}
      </div>
      <p class="score">Corecte: {readScore}</p>
    {/if}
  </div>
</div>

<style>
  svg.clickable {
    cursor: crosshair;
  }

  .tick {
    font-size: 20px;
    fill: var(--ink-2);
  }

  .tick.hi {
    fill: var(--brand);
    font-weight: 700;
  }

  .tick.prev {
    fill: var(--pv-z);
    font-weight: 700;
  }

  .tick.next {
    fill: var(--pv-u);
    font-weight: 700;
  }

  .tick.faint {
    fill: var(--ink-muted);
    font-size: 17px;
  }

  .small {
    font-size: 17px;
    fill: var(--ink-2);
    font-weight: 700;
  }

  .lbl {
    font-size: 22px;
    font-weight: 700;
  }

  .win {
    font-size: 26px;
    font-weight: 700;
    fill: var(--ok);
  }

  .miss {
    animation: shake 0.35s;
  }

  @keyframes shake {
    25% {
      transform: translateX(-5px);
    }
    75% {
      transform: translateX(5px);
    }
  }

  .target-name {
    color: var(--brand);
  }

  .todo {
    margin-top: var(--space-2) !important;
  }

  .chip {
    padding: 2px var(--space-3);
    border-radius: 999px;
    border: 2px solid var(--border);
    font-weight: 700;
    font-size: var(--text-sm);
  }

  .chip.now {
    border-color: var(--brand);
    color: var(--brand);
  }

  .chip.done {
    border-color: var(--ok);
    background: var(--ok-soft);
    color: var(--ok);
  }

  .coord {
    width: 6rem;
    min-height: var(--touch);
    padding: var(--space-1) var(--space-3);
    border: 2px solid var(--border);
    border-radius: var(--radius-sm);
    font: inherit;
    font-size: var(--text-lg);
    font-weight: 700;
  }

  form label,
  form span {
    font-size: var(--text-lg);
    font-weight: 700;
  }
</style>
