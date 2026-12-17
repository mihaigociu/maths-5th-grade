<script lang="ts">
  /**
   * General form of a number: abcd = 1000·a + 100·b + 10·c + d, drawn as
   * base-10 blocks (thousand cubes, hundred flats, ten rods, unit squares).
   * The reversed number is one toggle away, and so is ab + ba = 11·(a + b).
   * Practice: build the number from its decomposition, or decompose it.
   */
  import Segmented from '../../ui/Segmented.svelte';
  import { fmt, fromDigits, orderAt, randInt } from '../../math/numbers';

  const LETTERS = 'abcd';
  const pv = (pos: number) => `var(--pv-${pos >= 3 ? 'm' : orderAt(pos)})`;
  const POWER_NAME = ['unități', 'zeci', 'sute', 'mii'];

  let mode = $state<'explore' | 'practice'>('explore');
  let len = $state<2 | 3 | 4>(3);
  let digits = $state([3, 4, 5, 7]);
  let showReversed = $state(false);

  // Digits in use, left to right. `digits` keeps 4 so switching length doesn't lose them.
  const ds = $derived(digits.slice(4 - len));
  const letters = $derived(LETTERS.slice(0, len).split(''));
  const n = $derived(fromDigits(ds));
  const rev = $derived([...ds].reverse());
  const revN = $derived(fromDigits(rev));
  const posOf = (k: number) => len - 1 - k;

  function step(k: number, delta: number) {
    const i = 4 - len + k;
    const min = k === 0 ? 1 : 0;
    const next = digits[i]! + delta;
    digits[i] = next > 9 ? min : next < min ? 9 : next;
  }

  function onDigitKey(e: KeyboardEvent, k: number) {
    if (/^\d$/.test(e.key)) {
      const d = Number(e.key);
      if (k === 0 && d === 0) return;
      digits[4 - len + k] = d;
      e.preventDefault();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      step(k, e.key === 'ArrowUp' ? 1 : -1);
      e.preventDefault();
    }
  }

  // ---- Base-10 blocks layout (SVG units) ----
  const W = 760;
  const H = 300;
  const groupsShown = $derived(ds.map((d, k) => ({ d, pos: posOf(k) })));
  const colW = $derived(W / len);

  // ---- Practice ----
  type Task = { kind: 'build' | 'split'; n: number; len: number };
  const firstTask = newTaskValue();
  let task = $state<Task>(firstTask);
  let built = $state('');
  let boxes = $state<string[]>(Array.from({ length: firstTask.len }, () => ''));
  let verdict = $state<'none' | 'right' | 'wrong'>('none');
  let score = $state(0);

  function newTaskValue(): Task {
    const l = randInt(3, 4);
    const kind = Math.random() < 0.5 ? 'build' : 'split';
    // Zeros in the middle are where mistakes happen, so make them common
    const d = [randInt(1, 9), ...Array.from({ length: l - 1 }, () => (Math.random() < 0.3 ? 0 : randInt(1, 9)))];
    return { kind, n: fromDigits(d), len: l };
  }

  function newTask() {
    task = newTaskValue();
    built = '';
    boxes = Array.from({ length: task.len }, () => '');
    verdict = 'none';
  }

  const taskDigits = $derived(String(task.n).split('').map(Number));
  const ready = $derived(task.kind === 'build' ? /^\d+$/.test(built.trim()) : boxes.every((b) => /^\d$/.test(b.trim())));

  function checkTask() {
    const ok =
      task.kind === 'build'
        ? Number(built.trim()) === task.n
        : boxes.every((b, k) => Number(b.trim()) === taskDigits[k]);
    verdict = ok ? 'right' : 'wrong';
    if (ok) score++;
  }
</script>

<div class="lab">
  <div class="lab__scene">
    {#if mode === 'explore'}
      <div class="digits" role="group" aria-label="Cifrele numărului">
        {#each ds as d, k (k)}
          {@const pos = posOf(k)}
          <div class="digit" style:--c={pv(pos)}>
            <span class="letter">{letters[k]}</span>
            <button type="button" class="arrow" aria-label="mărește {letters[k]}" onclick={() => step(k, 1)}>▲</button>
            <span
              class="value"
              role="spinbutton"
              tabindex="0"
              aria-label="cifra {letters[k]}, {POWER_NAME[pos]}"
              aria-valuenow={d}
              aria-valuemin={k === 0 ? 1 : 0}
              aria-valuemax="9"
              onkeydown={(e) => onDigitKey(e, k)}>{d}</span
            >
            <button type="button" class="arrow" aria-label="micșorează {letters[k]}" onclick={() => step(k, -1)}>▼</button>
            <span class="pname">{POWER_NAME[pos]}</span>
          </div>
        {/each}
      </div>

      <svg viewBox="0 0 {W} {H}" role="img" aria-label="Numărul {n} din blocuri: {groupsShown.map((g) => `${g.d} ${POWER_NAME[g.pos]}`).join(', ')}">
        {#each groupsShown as g, k (g.pos)}
          {@const cx = colW * k + colW / 2}
          <g style:--c={pv(g.pos)}>
            {#if g.pos === 3}
              {#each Array.from({ length: g.d }, (_, i) => i) as i (i)}
                {@const x = cx - 75 + (i % 3) * 52}
                {@const y = 40 + Math.floor(i / 3) * 70}
                <g transform="translate({x} {y})">
                  <polygon points="0,14 14,0 54,0 40,14" class="cube-top" />
                  <polygon points="40,14 54,0 54,40 40,54" class="cube-side" />
                  <rect x="0" y="14" width="40" height="40" class="cube-front" />
                  <path d="M10 14V54M20 14V54M30 14V54M0 24H40M0 34H40M0 44H40" class="grid" />
                </g>
              {/each}
            {:else if g.pos === 2}
              {#each Array.from({ length: g.d }, (_, i) => i) as i (i)}
                {@const x = cx - 80 + (i % 3) * 56}
                {@const y = 30 + Math.floor(i / 3) * 76}
                <g transform="translate({x} {y})">
                  <rect width="50" height="50" class="flat" />
                  <path d="M5 0V50M10 0V50M15 0V50M20 0V50M25 0V50M30 0V50M35 0V50M40 0V50M45 0V50M0 5H50M0 10H50M0 15H50M0 20H50M0 25H50M0 30H50M0 35H50M0 40H50M0 45H50" class="grid" />
                </g>
              {/each}
            {:else if g.pos === 1}
              {#each Array.from({ length: g.d }, (_, i) => i) as i (i)}
                <g transform="translate({cx - 76 + i * 17} 34)">
                  <rect width="14" height="200" rx="2" class="rod" />
                  <path d="M0 20H14M0 40H14M0 60H14M0 80H14M0 100H14M0 120H14M0 140H14M0 160H14M0 180H14" class="grid" />
                </g>
              {/each}
            {:else}
              {#each Array.from({ length: g.d }, (_, i) => i) as i (i)}
                <rect x={cx - 40 + (i % 3) * 28} y={110 + Math.floor(i / 3) * 28} width="20" height="20" rx="3" class="unit" />
              {/each}
            {/if}
            {#if g.d === 0}
              <text x={cx} y="140" text-anchor="middle" class="zero">0 {POWER_NAME[g.pos]}</text>
            {/if}
            <text x={cx} y={H - 16} text-anchor="middle" class="caption">{fmt(g.d * 10 ** g.pos)}</text>
          </g>
        {/each}
      </svg>
    {:else}
      <div class="practice">
        {#if task.kind === 'build'}
          <p class="task-title">Ce număr este?</p>
          <p class="eq big">
            {#each taskDigits as d, k (k)}
              {@const pos = task.len - 1 - k}
              {#if k > 0}<span class="op"> + </span>{/if}
              {#if pos > 0}<span style:color={pv(pos)}>{fmt(10 ** pos)} · {d}</span>{:else}<span style:color={pv(0)}>{d}</span>{/if}
            {/each}
            <span class="op"> = </span>
          </p>
          <form
            class="row center"
            onsubmit={(e) => {
              e.preventDefault();
              if (verdict === 'none' && ready) checkTask();
              else if (verdict !== 'none') newTask();
            }}
          >
            <input class="answer" inputmode="numeric" autocomplete="off" aria-label="Numărul" bind:value={built} disabled={verdict !== 'none'} />
            {#if verdict === 'none'}<button class="button" disabled={!ready}>Verifică</button>{:else}<button class="button">Următorul</button>{/if}
          </form>
        {:else}
          <p class="task-title">Scrie numărul în forma generală</p>
          <form
            class="eq big split"
            onsubmit={(e) => {
              e.preventDefault();
              if (verdict === 'none' && ready) checkTask();
              else if (verdict !== 'none') newTask();
            }}
          >
            <span>{task.n} = </span>
            {#each taskDigits as _, k (k)}
              {@const pos = task.len - 1 - k}
              {#if k > 0}<span class="op">+</span>{/if}
              <span class="term" style:color={pv(pos)}>
                {#if pos > 0}{fmt(10 ** pos)} ·{/if}
                <input
                  class="box"
                  style:border-color={pv(pos)}
                  inputmode="numeric"
                  maxlength="1"
                  autocomplete="off"
                  aria-label="cifra {POWER_NAME[pos]}"
                  bind:value={boxes[k]}
                  disabled={verdict !== 'none'}
                />
              </span>
            {/each}
            <span class="submit">
              {#if verdict === 'none'}<button class="button" disabled={!ready}>Verifică</button>{:else}<button class="button">Următorul</button>{/if}
            </span>
          </form>
        {/if}
        {#if verdict === 'right'}
          <p class="note note--ok">Corect! {task.n} = {taskDigits.map((d, k) => fmt(d * 10 ** (task.len - 1 - k))).join(' + ')}</p>
        {:else if verdict === 'wrong'}
          <p class="note note--warn">
            Nu chiar. {task.n} = {taskDigits.map((d, k) => fmt(d * 10 ** (task.len - 1 - k))).join(' + ')}.
            {#if taskDigits.includes(0)}Cifra 0 ține locul gol: fără ea, celelalte cifre s-ar muta.{/if}
          </p>
        {/if}
      </div>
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
      <Segmented
        label="Câte cifre"
        bind:value={len}
        options={[
          { value: 2, label: '2 cifre' },
          { value: 3, label: '3 cifre' },
          { value: 4, label: '4 cifre' },
        ]}
      />

      <div class="card">
        <h3>Forma generală</h3>
        <p class="eq">
          <span class="ov">{letters.join('')}</span> =
          {#each letters as l, k (k)}
            {@const pos = posOf(k)}
            {#if k > 0}{' + '}{/if}
            <span style:color={pv(pos)}>{pos > 0 ? `${fmt(10 ** pos)}·` : ''}{l}</span>
          {/each}
        </p>
        <p class="eq">
          {n} =
          {#each ds as d, k (k)}
            {@const pos = posOf(k)}
            {#if k > 0}{' + '}{/if}
            <span style:color={pv(pos)}>{pos > 0 ? `${fmt(10 ** pos)}·` : ''}{d}</span>
          {/each}
        </p>
        <p class="eq">
          <span class="muted-eq">=</span>
          {#each ds as d, k (k)}
            {@const pos = posOf(k)}
            {#if k > 0}{' + '}{/if}
            <span style:color={pv(pos)}>{fmt(d * 10 ** pos)}</span>
          {/each}
        </p>
      </div>

      <label class="toggle">
        <input type="checkbox" bind:checked={showReversed} />
        <span>Arată răsturnatul</span>
      </label>

      {#if showReversed}
        <div class="card">
          <h3>Răsturnatul lui {n}</h3>
          <p class="eq">
            <span class="ov">{letters.join('')}</span> → <span class="ov">{[...letters].reverse().join('')}</span>
          </p>
          <p class="eq">{n} → {rev.join('')}{rev[0] === 0 ? ` = ${revN}` : ''}</p>
          {#if rev[0] === 0}
            <p class="note note--warn">
              {n} se termină cu 0, așa că răsturnatul începe cu 0. Un număr nu începe cu 0: {rev.join('')} este de fapt {revN}, care
              are doar {String(revN).length} {String(revN).length === 1 ? 'cifră' : 'cifre'}.
            </p>
          {:else if revN === n}
            <p class="note note--ok">{n} este același și răsturnat. Se numește <strong>palindrom</strong>.</p>
          {/if}
          {#if len === 2 && rev[0] !== 0}
            <p class="note">
              <strong>Descoperire:</strong> {n} + {revN} = {n + revN} = 11 · {ds[0]! + ds[1]!}. Merge mereu:
              <span class="ov">ab</span> + <span class="ov">ba</span> = 11·a + 11·b = 11 · (a + b). Încearcă alte cifre!
            </p>
          {/if}
        </div>
      {/if}
    {:else}
      <div class="card">
        <h3>Cum lucrezi</h3>
        <p class="muted">Fiecare cifră se înmulțește cu valoarea locului ei: 1000, 100, 10 sau 1. Uită-te la culori.</p>
      </div>
      <p class="score">Corecte: {score}</p>
    {/if}
  </div>
</div>

<style>
  .lab__scene {
    padding: var(--space-4);
  }

  .digits {
    display: flex;
    justify-content: space-around;
    gap: var(--space-2);
  }

  .digit {
    display: grid;
    justify-items: center;
    gap: 2px;
    color: var(--c);
  }

  .letter {
    font-style: italic;
    font-weight: 700;
    font-size: var(--text-lg);
  }

  .value {
    display: grid;
    place-items: center;
    width: 4.2rem;
    height: 4.6rem;
    border: 3px solid var(--c);
    border-radius: var(--radius-sm);
    background: #fff;
    font-size: 2.8rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .arrow {
    width: 4.2rem;
    min-height: 36px;
    border: 0;
    border-radius: var(--radius-sm);
    background: color-mix(in srgb, var(--c) 12%, white);
    color: var(--c);
    font-size: 1.1rem;
    cursor: pointer;
  }

  .arrow:hover {
    background: color-mix(in srgb, var(--c) 22%, white);
  }

  .pname {
    font-size: var(--text-sm);
    font-weight: 700;
  }

  svg {
    margin-top: var(--space-3);
  }

  .cube-front {
    fill: color-mix(in srgb, var(--c) 30%, white);
    stroke: var(--c);
    stroke-width: 1.5;
  }

  .cube-top {
    fill: color-mix(in srgb, var(--c) 18%, white);
    stroke: var(--c);
    stroke-width: 1.5;
  }

  .cube-side {
    fill: color-mix(in srgb, var(--c) 45%, white);
    stroke: var(--c);
    stroke-width: 1.5;
  }

  .flat,
  .rod,
  .unit {
    fill: color-mix(in srgb, var(--c) 25%, white);
    stroke: var(--c);
    stroke-width: 2;
  }

  .grid {
    stroke: var(--c);
    stroke-width: 0.7;
    opacity: 0.55;
    fill: none;
  }

  .caption {
    font-size: 34px;
    font-weight: 700;
    fill: var(--c);
  }

  .zero {
    font-size: 18px;
    fill: var(--ink-muted);
  }

  .muted-eq {
    color: var(--ink-2);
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

  .practice {
    display: grid;
    gap: var(--space-4);
    padding: var(--space-6) var(--space-2);
    text-align: center;
  }

  .task-title {
    margin: 0;
    font-weight: 700;
    color: var(--ink-2);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    font-size: var(--text-sm);
  }

  .big {
    font-size: var(--text-xl);
  }

  .center {
    justify-content: center;
  }

  .split {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: var(--space-2);
  }

  .term {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
  }

  .op {
    color: var(--ink-2);
  }

  .box {
    width: 2.8rem;
    height: 3.2rem;
    border: 3px solid;
    border-radius: var(--radius-sm);
    font: inherit;
    font-size: var(--text-xl);
    text-align: center;
  }

  .answer {
    width: 9rem;
    min-height: var(--touch);
    padding: var(--space-1) var(--space-3);
    border: 2px solid var(--border);
    border-radius: var(--radius-sm);
    font: inherit;
    font-size: var(--text-xl);
    font-weight: 700;
    text-align: center;
  }

  .submit {
    flex-basis: 100%;
  }

  .practice .note {
    max-width: 34rem;
    margin: 0 auto;
    text-align: left;
  }
</style>
