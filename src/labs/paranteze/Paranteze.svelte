<script lang="ts">
  /**
   * Order of operations with + and − only: brackets first (innermost), then
   * left to right. The student taps the operation to do; a wrong choice gets
   * a reason, and for "left to right" the wrong-way result, so they see
   * that the order really changes the answer.
   * Second mode: open a bracket after a minus, setting each sign yourself.
   */
  import Segmented from '../../ui/Segmented.svelte';
  import {
    checkMove,
    evaluate,
    moves,
    NOTEBOOK_EXPRESSIONS,
    openBrackets,
    parse,
    randomExpression,
    randomOpening,
    seqAt,
    show,
    SIGN,
    step,
    wrongWay,
    type Op,
    type Path,
    type Seq,
  } from '../../math/arith';

  type Tok =
    | { k: 'num'; v: number }
    | { k: 'op'; op: Op; path: Path; i: number; label: string }
    | { k: 'open' | 'close'; ch: string; depth: number };

  function flatten(s: Seq, path: Path = [], depth = 0): Tok[] {
    const out: Tok[] = [];
    s.terms.forEach((t, k) => {
      if (k > 0) {
        const op = s.ops[k - 1]!;
        const a = s.terms[k - 1]!;
        const label = typeof a === 'number' && typeof t === 'number' ? `calculează ${a} ${SIGN[op]} ${t}` : `semnul ${SIGN[op]}`;
        out.push({ k: 'op', op, path, i: k - 1, label });
      }
      if (typeof t === 'number') out.push({ k: 'num', v: t });
      else {
        out.push({ k: 'open', ch: t.bracket, depth });
        out.push(...flatten(t.seq, [...path, k], depth + 1));
        out.push({ k: 'close', ch: t.bracket === '(' ? ')' : ']', depth });
      }
    });
    return out;
  }

  const samePath = (p: Path, q: Path) => p.length === q.length && p.every((x, k) => x === q[k]);
  const BRACKET_COLOR: Record<string, string> = { '(': '#e8590c', ')': '#e8590c', '[': '#5f3dc4', ']': '#5f3dc4' };

  let mode = $state<'steps' | 'open'>('steps');

  // ---- Step by step ----
  let choice = $state<string>(NOTEBOOK_EXPRESSIONS[3]);
  let expr = $state<Seq>(parse(NOTEBOOK_EXPRESSIONS[3]));
  let lines = $state<string[]>([show(parse(NOTEBOOK_EXPRESSIONS[3]))]);
  let message = $state<{ kind: 'ok' | 'warn'; text: string } | null>(null);
  let showHint = $state(false);
  let solvedCount = $state(0);

  const toks = $derived(flatten(expr));
  const finished = $derived(expr.terms.length === 1);
  const allowed = $derived(moves(expr));
  const result = $derived(evaluate(expr));

  function load(s: Seq) {
    expr = s;
    lines = [show(s)];
    message = null;
    showHint = false;
  }

  function onChoose() {
    load(choice === 'random' ? randomExpression() : parse(choice));
  }

  function tapOp(t: Extract<Tok, { k: 'op' }>) {
    const verdict = checkMove(expr, t.path, t.i);
    const inner = seqAt(expr, t.path);
    if (verdict === 'ok') {
      expr = step(expr, t.path);
      lines = [...lines, show(expr)];
      showHint = false;
      message = expr.terms.length === 1 ? { kind: 'ok', text: `Gata! Rezultatul este ${evaluate(expr)}.` } : null;
      if (expr.terms.length === 1) solvedCount++;
      return;
    }
    if (verdict === 'bracket-first') {
      message = { kind: 'warn', text: 'Nu încă: întâi calculezi ce e în paranteze. Începi cu cea mai dinăuntru, rotundă ( ).' };
      return;
    }
    const a = inner.terms[t.i] as number;
    const b = inner.terms[t.i + 1] as number;
    const wrong = wrongWay(inner, t.i);
    const first = `${inner.terms[0]} ${SIGN[inner.ops[0]!]} ${inner.terms[1]}`;
    message = {
      kind: 'warn',
      text:
        `De la stânga la dreapta: întâi ${first}.` +
        (wrong !== null && wrong !== evaluate(inner) ? ` Dacă faci întâi ${a} ${SIGN[t.op]} ${b}, ți-ar ieși ${wrong}, nu ${evaluate(inner)}.` : ''),
    };
  }

  // ---- Opening brackets ----
  let task = $state<Seq>(parse('100 - (43 - 19)'));
  let signs = $state<(Op | null)[]>([null, null]);
  let checked = $state(false);
  let openScore = $state(0);
  const opened = $derived(openBrackets(task));
  const minusBefore = $derived(task.ops.some((op, k) => op === '-' && typeof task.terms[k + 1] !== 'number'));
  const openRight = $derived(signs.every((s, k) => s === opened.ops[k]));

  function newOpening(s: Seq = randomOpening()) {
    task = s;
    signs = openBrackets(s).ops.map(() => null);
    checked = false;
  }

  function cycle(k: number) {
    if (checked) return;
    signs[k] = signs[k] === '-' ? '+' : '-';
  }

  function checkOpen() {
    checked = true;
    if (openRight) openScore++;
  }
</script>

<div class="lab">
  <div class="lab__scene">
    {#if mode === 'steps'}
      <div class="expr" role="group" aria-label="Expresia">
        {#each toks as t, k (k)}
          {#if t.k === 'num'}
            <span class="num">{t.v}</span>
          {:else if t.k === 'op'}
            {@const hinted = showHint && allowed.some((p) => samePath(p, t.path)) && t.i === 0}
            <button type="button" class="op" class:hinted aria-label={t.label} onclick={() => tapOp(t)}>{SIGN[t.op]}</button>
          {:else}
            <span class="br" style:color={BRACKET_COLOR[t.ch]}>{t.ch}</span>
          {/if}
        {/each}
      </div>

      {#if message}
        <p class="note {message.kind === 'ok' ? 'note--ok' : 'note--warn'} msg" role="status">{message.text}</p>
      {:else if !finished}
        <p class="hint">Atinge semnul operației pe care o faci acum.</p>
      {/if}

      <ol class="lines" aria-label="Calculul pe rânduri, ca în caiet">
        {#each lines as l, k (k)}
          <li><span class="eqsign">{k === 0 ? '' : '='}</span>{l}</li>
        {/each}
      </ol>
    {:else}
      <div class="open">
        <p class="expr small-gap">
          {#each flatten(task) as t, k (k)}
            {#if t.k === 'num'}<span class="num">{t.v}</span>
            {:else if t.k === 'op'}<span class="sign" class:flip={t.op === '-' && t.path.length === 0 && minusBefore}>{SIGN[t.op]}</span>
            {:else}<span class="br" style:color={BRACKET_COLOR[t.ch]}>{t.ch}</span>{/if}
          {/each}
        </p>
        <p class="expr small-gap" aria-label="Fără paranteze">
          <span class="eqsign">=</span>
          {#each opened.terms as v, k (k)}
            {#if k > 0}
              {@const s = signs[k - 1] ?? null}
              {@const bad = checked && s !== opened.ops[k - 1]}
              <button
                type="button"
                class="slot"
                class:bad
                class:good={checked && !bad}
                aria-label="semnul dinaintea lui {v}: {s === null ? 'necompletat' : SIGN[s]}"
                onclick={() => cycle(k - 1)}>{s === null ? '?' : SIGN[s]}</button
              >
            {/if}
            <span class="num">{v}</span>
          {/each}
        </p>
        <div class="row center">
          {#if !checked}
            <button type="button" class="button" disabled={signs.some((s) => s === null)} onclick={checkOpen}>Verifică</button>
          {:else}
            <button type="button" class="button" onclick={() => newOpening()}>Următorul</button>
          {/if}
        </div>
        {#if checked}
          <p class="note {openRight ? 'note--ok' : 'note--warn'} msg" role="status">
            {openRight ? 'Corect!' : `Nu chiar. Corect este: ${show(opened)}.`}
            {#if minusBefore}
              Minusul din fața parantezei schimbă fiecare semn din ea: primul număr din paranteză (care nu are semn scris, deci are +) primește −, iar
              − devine +.
            {:else}
              Plusul din fața parantezei nu schimbă niciun semn.
            {/if}
            Verificare: {show(task)} = {evaluate(task)} și {show(opened)} = {evaluate(opened)} ✓
          </p>
        {:else}
          <p class="hint">Atinge fiecare „?” ca să alegi semnul: + sau −.</p>
        {/if}
      </div>
    {/if}
  </div>

  <div class="lab__panel">
    <Segmented
      label="Mod"
      bind:value={mode}
      onchange={(m) => {
        if (m === 'open') newOpening(parse('100 - (43 - 19)'));
      }}
      options={[
        { value: 'steps', label: 'Pas cu pas' },
        { value: 'open', label: 'Desfă paranteza' },
      ]}
    />

    {#if mode === 'steps'}
      <label class="pick">
        <span>Exercițiul</span>
        <select bind:value={choice} onchange={onChoose}>
          {#each NOTEBOOK_EXPRESSIONS as e (e)}
            <option value={e}>{show(parse(e))}</option>
          {/each}
          <option value="random">Altul, la întâmplare</option>
        </select>
      </label>
      <div class="row">
        <button type="button" class="button button--secondary" onclick={() => (showHint = true)} disabled={finished}>Ce urmează?</button>
        <button type="button" class="button button--secondary" onclick={() => load(choice === 'random' ? randomExpression() : parse(choice))}>
          {choice === 'random' ? 'Alt exercițiu' : 'De la capăt'}
        </button>
      </div>
      <div class="card">
        <h3>Ordinea</h3>
        <ol class="rules">
          <li>Parantezele rotunde <span style:color={BRACKET_COLOR['(']}>( )</span>.</li>
          <li>Apoi parantezele drepte <span style:color={BRACKET_COLOR['[']}>[ ]</span>.</li>
          <li>Ce rămâne: de la stânga la dreapta.</li>
        </ol>
      </div>
      {#if finished}
        <p class="eq">Rezultat: {result}</p>
      {/if}
      {#if solvedCount > 0}<p class="score">Exerciții terminate: {solvedCount}</p>{/if}
    {:else}
      <div class="card">
        <h3>Regula</h3>
        <p><strong>Minus</strong> în fața parantezei: când o desfaci, <strong>schimbi semnele</strong> din ea.</p>
        <p class="eq">a − (b − c) = a − b + c</p>
        <p class="eq">a − (b + c) = a − b − c</p>
        <p><strong>Plus</strong> în fața parantezei: semnele rămân la fel.</p>
        <p class="eq">a + (b − c) = a + b − c</p>
      </div>
      <p class="note">Merge și cu litere: 13 − (4a − b) = 13 − 4a + b.</p>
      <p class="score">Corecte: {openScore}</p>
    {/if}
  </div>
</div>

<style>
  .lab__scene {
    display: grid;
    gap: var(--space-4);
    padding: var(--space-6) var(--space-4);
    min-height: 20rem;
    align-content: start;
  }

  .expr {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: var(--space-1);
    margin: 0;
    font-size: clamp(1.6rem, 1.1rem + 2vw, 2.4rem);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .br {
    font-weight: 700;
  }

  .op,
  .slot {
    min-width: var(--touch);
    min-height: var(--touch);
    padding: 0 var(--space-2);
    border: 2px solid var(--border);
    border-radius: var(--radius-sm);
    background: #fff;
    color: var(--ink);
    font: inherit;
    cursor: pointer;
  }

  .op:hover,
  .slot:hover {
    border-color: var(--brand);
    background: var(--brand-soft);
  }

  .op.hinted {
    border-color: var(--ok);
    background: var(--ok-soft);
    animation: pulse 1s ease-in-out infinite alternate;
  }

  @keyframes pulse {
    to {
      transform: scale(1.12);
    }
  }

  .slot {
    border-style: dashed;
    color: var(--brand);
  }

  .slot.good {
    border: 2px solid var(--ok);
    background: var(--ok-soft);
    color: var(--ok);
  }

  .slot.bad {
    border: 2px solid var(--bad);
    background: var(--bad-soft);
    color: var(--bad);
  }

  .sign.flip {
    padding: 0 0.3em;
    border: 3px solid var(--ink-muted);
    border-radius: 50%;
  }

  .eqsign {
    color: var(--ink-2);
    min-width: 1.2em;
  }

  .hint {
    margin: 0;
    text-align: center;
    color: var(--ink-2);
  }

  .msg {
    max-width: 36rem;
    margin: 0 auto;
  }

  .lines {
    list-style: none;
    margin: 0 auto;
    padding: 0;
    font-size: var(--text-lg);
    font-variant-numeric: tabular-nums;
    color: var(--ink-2);
  }

  .lines li {
    display: flex;
    gap: var(--space-2);
  }

  .lines li:last-child {
    color: var(--ink);
    font-weight: 700;
  }

  .open {
    display: grid;
    gap: var(--space-4);
  }

  .center {
    justify-content: center;
  }

  .pick {
    display: grid;
    gap: var(--space-1);
    font-weight: 700;
  }

  .rules {
    margin: 0;
    padding-left: var(--space-6);
  }
</style>
