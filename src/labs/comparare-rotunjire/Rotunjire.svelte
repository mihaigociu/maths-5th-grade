<script lang="ts">
  /**
   * Rounding as "which round neighbour is closer?", drawn on a piece of the
   * number line; then comparing two numbers digit by digit, and putting a
   * handful of numbers in order.
   */
  import Segmented from '../../ui/Segmented.svelte';
  import { Width } from '../../ui/width.svelte';
  import { compareWhy, digitsOf, fmt, fromDigits, orderAt, randInt, roundTo, shuffle } from '../../math/numbers';

  const pv = (pos: number) => `var(--pv-${pos >= 3 ? 'm' : orderAt(pos)})`;
  const PLACE = { 10: 'zeci', 100: 'sute', 1000: 'mii' } as const;
  const LOOK_AT = { 10: 'unităților', 100: 'zecilor', 1000: 'sutelor' } as const;
  type Step = 10 | 100 | 1000;

  let mode = $state<'round' | 'compare' | 'order'>('round');

  // ---- Rounding ----
  let n = $state(5449);
  let step = $state<Step>(100);
  let text = $state('5449');
  const MAXN = 99999;

  const lo = $derived(Math.floor(n / step) * step);
  const hi = $derived(lo + step);
  const rounded = $derived(roundTo(n, step));
  const lookPos = $derived(Math.log10(step) - 1);
  const lookDigit = $derived(Math.floor(n / 10 ** lookPos) % 10);
  const ds = $derived(digitsOf(n));

  function setN(v: number) {
    n = Math.max(0, Math.min(MAXN, v));
    text = String(n);
  }

  function onText() {
    const clean = text.replace(/\s/g, '');
    if (/^\d{1,5}$/.test(clean)) n = Number(clean);
  }

  // Scene: the stretch from lo to hi
  const sceneWidth = new Width();
  let sceneEl: HTMLElement | undefined = $state();
  $effect(() => (sceneEl ? sceneWidth.observe(sceneEl) : undefined));
  const W = $derived(sceneWidth.px < 560 ? 460 : 760);
  const H = 230;
  const Y = 130;
  const XA = 50;
  const XB = $derived(W - 50);
  const sx = $derived((v: number) => XA + ((v - lo) / step) * (XB - XA));

  // Practice question
  let q = $state({ n: 7351, step: 100 as Step });
  let qAnswer = $state('');
  let qVerdict = $state<'none' | 'right' | 'wrong'>('none');
  let qScore = $state(0);

  function newQuestion() {
    const s = ([10, 100, 1000] as const)[randInt(0, 2)]!;
    // Half the time put a 5 (or 4) right after the rounding place: the borderline cases
    let v = randInt(1000, 99999);
    if (Math.random() < 0.5) {
      const p = Math.log10(s) - 1;
      const d = Math.random() < 0.5 ? 5 : 4;
      v = v - (Math.floor(v / 10 ** p) % 10) * 10 ** p + d * 10 ** p;
    }
    q = { n: v, step: s };
    qAnswer = '';
    qVerdict = 'none';
  }

  function checkQuestion() {
    const v = Number(qAnswer.replace(/\s/g, ''));
    if (!qAnswer.trim() || !Number.isFinite(v)) return;
    qVerdict = v === roundTo(q.n, q.step) ? 'right' : 'wrong';
    if (qVerdict === 'right') qScore++;
  }

  // ---- Comparing ----
  let pair = $state<[number, number]>([8243, 8199]);
  let pickSign = $state<'<' | '=' | '>' | null>(null);
  let cmpScore = $state(0);
  const why = $derived(compareWhy(pair[0], pair[1]));

  function similar(len: number, base: number[]): number {
    // Keep a common start, change the rest
    const keep = randInt(1, len - 1);
    const out = base.slice(0, keep);
    while (out.length < len) out.push(randInt(0, 9));
    return fromDigits(out);
  }

  function newPair() {
    const len = randInt(3, 6);
    const a = digitsOf(randInt(10 ** (len - 1), 10 ** len - 1));
    let b: number;
    const r = Math.random();
    if (r < 0.2) b = randInt(10 ** (len - 3), 10 ** (len - 2) - 1) * 10 + 9; // one digit fewer, but big ones
    else if (r < 0.3) b = fromDigits(a);
    else b = similar(len, a);
    pair = Math.random() < 0.5 ? [fromDigits(a), b] : [b, fromDigits(a)];
    pickSign = null;
  }

  function choose(s: '<' | '=' | '>') {
    if (pickSign) return;
    pickSign = s;
    if (s === why.sign) cmpScore++;
  }

  // ---- Ordering ----
  let pool = $state<number[]>([8259, 8199, 8243, 8234, 8919]);
  let ascending = $state(true);
  let picked = $state<number[]>([]);
  let wrongPick = $state<number | null>(null);
  let orderRounds = $state(0);
  const sorted = $derived([...pool].sort((x, y) => (ascending ? x - y : y - x)));
  const nextExpected = $derived(sorted[picked.length]);

  function newOrder() {
    const len = randInt(3, 5);
    const base = digitsOf(randInt(10 ** (len - 1), 10 ** len - 1));
    const set = new Set<number>();
    while (set.size < 5) set.add(similar(len, base));
    pool = shuffle([...set]);
    ascending = Math.random() < 0.5;
    picked = [];
    wrongPick = null;
  }

  function tap(v: number) {
    if (picked.includes(v) || nextExpected === undefined) return;
    if (v === nextExpected) {
      picked = [...picked, v];
      wrongPick = null;
      if (picked.length === pool.length) orderRounds++;
    } else wrongPick = v;
  }

  // Digits of the two compared numbers, right-aligned
  const width = $derived(Math.max(digitsOf(pair[0]).length, digitsOf(pair[1]).length));
  const padded = (v: number) => {
    const d = digitsOf(v);
    return [...Array<null>(width - d.length).fill(null), ...d];
  };
</script>

<div class="lab">
  <div class="lab__scene" bind:this={sceneEl}>
    {#if mode === 'round'}
      <p class="digits" aria-label="Numărul {n}">
        {#each ds as d, k (k)}
          {@const pos = ds.length - 1 - k}
          <span
            class="d"
            class:place={10 ** pos === step}
            class:look={pos === lookPos}
            class:dim={pos < lookPos}
            style:--c={pv(pos)}>{d}</span
          >
        {/each}
      </p>
      <svg viewBox="0 0 {W} {H}" role="img" aria-label="{n} se află între {lo} și {hi}. Cel mai aproape este {rounded}.">
        <line x1={XA} y1={Y} x2={XB} y2={Y} stroke="var(--ink)" stroke-width="3" />
        {#each Array.from({ length: 11 }, (_, i) => i) as i (i)}
          <line
            x1={XA + (i * (XB - XA)) / 10}
            y1={Y - (i % 5 === 0 ? 14 : 7)}
            x2={XA + (i * (XB - XA)) / 10}
            y2={Y + (i % 5 === 0 ? 14 : 7)}
            stroke={i === 5 ? 'var(--ink-muted)' : 'var(--ink)'}
            stroke-width={i % 10 === 0 ? 3 : 1.5}
          />
        {/each}
        <line x1={(XA + XB) / 2} y1={Y - 20} x2={(XA + XB) / 2} y2={Y + 20} stroke="var(--ink-muted)" stroke-width="2" stroke-dasharray="5 5" />
        <text x={(XA + XB) / 2} y={Y + 44} text-anchor="middle" class="half">jumătatea: {fmt(lo + step / 2)}</text>
        <text x={XA} y={Y + 44} text-anchor="middle" class="end" class:win={rounded === lo}>{fmt(lo)}</text>
        <text x={XB} y={Y + 44} text-anchor="middle" class="end" class:win={rounded === hi}>{fmt(hi)}</text>

        <!-- distances -->
        <text x={(XA + sx(n)) / 2} y={Y + 80} text-anchor="middle" class="dist">← {fmt(n - lo)}</text>
        <text x={(XB + sx(n)) / 2} y={Y + 80} text-anchor="middle" class="dist">{fmt(hi - n)} →</text>

        <!-- arrow to the rounded value -->
        {#if rounded !== n}
          {@const dir = rounded === lo ? -1 : 1}
          {@const x1 = sx(n) + dir * 14}
          {@const x2 = rounded === lo ? XA : XB}
          <path d="M {x1} {Y - 6} Q {(x1 + x2) / 2} {Y - 60} {x2} {Y - 18}" fill="none" stroke="var(--brand)" stroke-width="3.5" />
          <path
            d="M {x2 - 8} {Y - 30} L {x2} {Y - 16} L {x2 + 8} {Y - 30}"
            fill="none"
            stroke="var(--brand)"
            stroke-width="3.5"
            stroke-linejoin="round"
          />
        {/if}
        <circle cx={sx(n)} cy={Y} r="11" fill="var(--pv-u)" stroke="#fff" stroke-width="3" />
        <text x={sx(n)} y={Y - 44} text-anchor="middle" class="nlabel">{fmt(n)}</text>
      </svg>
    {:else if mode === 'compare'}
      <div class="compare">
        <p class="pair">
          <span class="num">{fmt(pair[0])}</span>
          <span class="sign" class:shown={pickSign !== null}>{pickSign ? why.sign : '?'}</span>
          <span class="num">{fmt(pair[1])}</span>
        </p>
        {#if pickSign}
          <div class="aligned" aria-hidden="true">
            {#each [pair[0], pair[1]] as v, r (r)}
              <div class="aligned__row">
                {#each padded(v) as d, k (k)}
                  {@const first = !why.byLength && k - (width - digitsOf(v).length) === why.pos && why.pos >= 0}
                  {@const same = !why.byLength && why.pos >= 0 && k - (width - digitsOf(v).length) < why.pos}
                  <span class="cell" class:first class:same class:empty={d === null}>{d ?? ''}</span>
                {/each}
              </div>
            {/each}
          </div>
        {/if}
      </div>
    {:else}
      <div class="order">
        <p class="order__goal">Atinge numerele {ascending ? 'de la cel mai mic la cel mai mare' : 'de la cel mai mare la cel mai mic'}</p>
        <div class="order__pool">
          {#each pool as v (v)}
            <button
              type="button"
              class="tile"
              class:used={picked.includes(v)}
              class:bad={wrongPick === v}
              disabled={picked.includes(v)}
              onclick={() => tap(v)}>{fmt(v)}</button
            >
          {/each}
        </div>
        <p class="order__line" aria-live="polite">
          {#each picked as v, i (v)}
            {#if i > 0}<span class="rel">{ascending ? '<' : '>'}</span>{/if}<span class="placed">{fmt(v)}</span>
          {/each}
          {#if picked.length === 0}<span class="muted">…</span>{/if}
        </p>
      </div>
    {/if}
  </div>

  <div class="lab__panel">
    <Segmented
      label="Mod"
      bind:value={mode}
      options={[
        { value: 'round', label: 'Rotunjire' },
        { value: 'compare', label: 'Compară' },
        { value: 'order', label: 'Ordonează' },
      ]}
    />

    {#if mode === 'round'}
      <Segmented
        label="Rotunjește la"
        bind:value={step}
        options={[
          { value: 10, label: 'zeci' },
          { value: 100, label: 'sute' },
          { value: 1000, label: 'mii' },
        ]}
      />
      <div class="card">
        <h3><label for="round-n">Numărul</label></h3>
        <input id="round-n" class="num-input" inputmode="numeric" autocomplete="off" bind:value={text} oninput={onText} />
        <p class="row steps">
          {#each [-100, -10, -1, 1, 10, 100] as d (d)}
            <button type="button" class="button button--small button--secondary" onclick={() => setN(n + d)}>{d > 0 ? `+${d}` : `−${-d}`}</button>
          {/each}
        </p>
      </div>
      <div class="card">
        <h3>Rotunjit la {PLACE[step]}: {fmt(n)} ≈ {fmt(rounded)}</h3>
        {#if n % step === 0}
          <p>{fmt(n)} este deja un număr „rotund” de {PLACE[step]}.</p>
        {:else}
          <p>
            Ne uităm la cifra {LOOK_AT[step]}: <strong style:color={pv(lookPos)}>{lookDigit}</strong>.
            {#if lookDigit < 5}
              {lookDigit} &lt; 5, deci rotunjim <strong>în jos</strong>, la {fmt(lo)}.
            {:else}
              {lookDigit} ≥ 5, deci rotunjim <strong>în sus</strong>, la {fmt(hi)}.
            {/if}
          </p>
          {#if lookDigit === 5 && n - lo === step / 2}
            <p class="note">Exact la jumătate! Prin înțelegere, atunci rotunjim în sus.</p>
          {/if}
        {/if}
      </div>
      <div class="card">
        <h3>Exersează</h3>
        <form
          class="row"
          onsubmit={(e) => {
            e.preventDefault();
            if (qVerdict === 'none') checkQuestion();
            else newQuestion();
          }}
        >
          <label for="q-ans">Rotunjește <strong>{fmt(q.n)}</strong> la {PLACE[q.step]}:</label>
          <input id="q-ans" class="num-input short" inputmode="numeric" autocomplete="off" bind:value={qAnswer} disabled={qVerdict !== 'none'} />
          {#if qVerdict === 'none'}<button class="button">Verifică</button>{:else}<button class="button">Alta</button>{/if}
        </form>
        {#if qVerdict === 'right'}
          <p class="note note--ok">Corect! {fmt(q.n)} ≈ {fmt(roundTo(q.n, q.step))}. Corecte: {qScore}</p>
        {:else if qVerdict === 'wrong'}
          <p class="note note--warn">
            {fmt(q.n)} ≈ {fmt(roundTo(q.n, q.step))}. Uită-te la cifra {LOOK_AT[q.step]}:
            {Math.floor(q.n / (q.step / 10)) % 10}.
            <button type="button" class="linklike" onclick={() => ((step = q.step), setN(q.n))}>Vezi pe axă</button>
          </p>
        {/if}
      </div>
    {:else if mode === 'compare'}
      <div class="card">
        <h3>Ce semn pui între ele?</h3>
        <div class="signs" role="group" aria-label="Semnul">
          {#each ['<', '=', '>'] as const as s (s)}
            <button
              type="button"
              class="sign-btn"
              class:right={pickSign !== null && s === why.sign}
              class:wrong={pickSign === s && s !== why.sign}
              disabled={pickSign !== null}
              onclick={() => choose(s)}>{s}</button
            >
          {/each}
        </div>
        {#if pickSign}
          <p class="note" class:note--ok={pickSign === why.sign} class:note--warn={pickSign !== why.sign}>
            {pickSign === why.sign ? 'Corect!' : 'Nu chiar.'}
            {#if why.byLength}
              Numerele au un număr diferit de cifre. Cel cu mai multe cifre este mai mare, oricare ar fi cifrele.
            {:else if why.sign === '='}
              Au aceleași cifre, în aceeași ordine: sunt egale.
            {:else}
              Au același număr de cifre. Compari de la stânga: primele cifre diferite (marcate) decid.
            {/if}
          </p>
          <p><button type="button" class="button" onclick={newPair}>Altă pereche</button></p>
        {/if}
      </div>
      <p class="score">Corecte: {cmpScore}</p>
    {:else}
      <div class="card">
        {#if picked.length === pool.length}
          <p class="note note--ok">Perfect! {picked.map(fmt).join(ascending ? ' < ' : ' > ')}</p>
          <p><button type="button" class="button" onclick={newOrder}>Alte numere</button></p>
        {:else if wrongPick !== null}
          <p class="note note--warn">
            {fmt(wrongPick)} nu este următorul. Caută cel mai {ascending ? 'mic' : 'mare'} dintre numerele rămase: compară întâi numărul
            de cifre, apoi cifrele de la stânga.
          </p>
        {:else}
          <h3>Ordonează {ascending ? 'crescător' : 'descrescător'}</h3>
          <p class="muted">{ascending ? 'Crescător' : 'Descrescător'} înseamnă de la cel mai {ascending ? 'mic' : 'mare'} la cel mai {ascending ? 'mare' : 'mic'}.</p>
        {/if}
      </div>
      <p class="score">Runde reușite: {orderRounds}</p>
    {/if}
  </div>
</div>

<style>
  .lab__scene {
    padding: var(--space-4);
  }

  .digits {
    margin: var(--space-2) 0 0;
    text-align: center;
    font-size: clamp(2.2rem, 1.4rem + 3vw, 3.6rem);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .d {
    display: inline-block;
    min-width: 0.8em;
    color: var(--c);
    border-bottom: 5px solid transparent;
  }

  .d.place {
    border-bottom-color: var(--c);
  }

  .d.look {
    border-radius: 50%;
    outline: 4px solid var(--c);
    outline-offset: -2px;
  }

  .d.dim {
    opacity: 0.45;
  }

  .half {
    font-size: 16px;
    fill: var(--ink-muted);
  }

  .end {
    font-size: 22px;
    font-weight: 700;
    fill: var(--ink-2);
  }

  .end.win {
    fill: var(--brand);
  }

  .dist {
    font-size: 17px;
    fill: var(--ink-2);
  }

  .nlabel {
    font-size: 24px;
    font-weight: 700;
    fill: var(--pv-u);
  }

  .num-input {
    width: 100%;
    min-height: var(--touch);
    padding: var(--space-1) var(--space-3);
    border: 2px solid var(--border);
    border-radius: var(--radius-sm);
    font: inherit;
    font-size: var(--text-lg);
    font-weight: 700;
  }

  .num-input.short {
    width: 8rem;
  }

  .steps {
    margin-top: var(--space-2) !important;
  }

  .linklike {
    border: 0;
    background: none;
    padding: 0;
    color: var(--brand);
    font: inherit;
    font-weight: 700;
    text-decoration: underline;
    cursor: pointer;
  }

  .compare {
    padding: var(--space-8) var(--space-2);
    text-align: center;
  }

  .pair {
    display: flex;
    justify-content: center;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--space-4);
    font-size: clamp(1.8rem, 1rem + 3vw, 3rem);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .sign {
    display: grid;
    place-items: center;
    width: 1.6em;
    height: 1.6em;
    border: 3px dashed var(--border);
    border-radius: var(--radius-sm);
    color: var(--ink-muted);
  }

  .sign.shown {
    border-style: solid;
    border-color: var(--brand);
    color: var(--brand);
  }

  .aligned {
    display: inline-grid;
    gap: var(--space-1);
    margin-top: var(--space-4);
  }

  .aligned__row {
    display: flex;
    gap: var(--space-1);
  }

  .cell {
    display: grid;
    place-items: center;
    width: 2.2rem;
    height: 2.6rem;
    border: 2px solid var(--border);
    border-radius: 6px;
    font-size: var(--text-lg);
    font-weight: 700;
  }

  .cell.empty {
    border-style: dashed;
    background: var(--warn-soft);
  }

  .cell.same {
    color: var(--ink-muted);
  }

  .cell.first {
    border-color: var(--brand);
    background: var(--brand-soft);
    color: var(--brand);
  }

  .signs {
    display: flex;
    gap: var(--space-3);
  }

  .sign-btn {
    flex: 1;
    min-height: 64px;
    border: 3px solid var(--border);
    border-radius: var(--radius-sm);
    background: #fff;
    font: inherit;
    font-size: 2rem;
    font-weight: 700;
    cursor: pointer;
  }

  .sign-btn:hover:not(:disabled) {
    border-color: var(--brand);
  }

  .sign-btn.right {
    border-color: var(--ok);
    background: var(--ok-soft);
    color: var(--ok);
  }

  .sign-btn.wrong {
    border-color: var(--bad);
    background: var(--bad-soft);
    color: var(--bad);
  }

  .order {
    padding: var(--space-6) var(--space-2);
    text-align: center;
  }

  .order__goal {
    font-weight: 700;
    color: var(--ink-2);
  }

  .order__pool {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--space-3);
  }

  .tile {
    min-width: 6.5rem;
    min-height: 64px;
    padding: var(--space-2) var(--space-4);
    border: 3px solid var(--border);
    border-radius: var(--radius-sm);
    background: #fff;
    font: inherit;
    font-size: var(--text-xl);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
    box-shadow: var(--shadow);
  }

  .tile:hover:not(:disabled) {
    border-color: var(--brand);
  }

  .tile.used {
    opacity: 0.25;
    box-shadow: none;
  }

  .tile.bad {
    border-color: var(--bad);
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

  .order__line {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: var(--space-2);
    min-height: 3rem;
    margin-top: var(--space-6);
    font-size: var(--text-xl);
    font-weight: 700;
  }

  .placed {
    color: var(--ok);
  }

  .rel {
    color: var(--ink-2);
  }

  .muted {
    color: var(--ink-2);
  }
</style>
