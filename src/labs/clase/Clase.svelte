<script lang="ts">
  /**
   * The class table from the notebook: billions | millions | thousands | units,
   * each split into S Z U. Explore any number (table + words + digit values),
   * then practise: dictation (words → digits) and "find the digit".
   */
  import Segmented from '../../ui/Segmented.svelte';
  import {
    CLASSES,
    digitAt,
    digitValue,
    digitsOf,
    fmt,
    grouped,
    isEven,
    orderAt,
    parseNumber,
    placeName,
    randInt,
    randomNumber,
    toWords,
  } from '../../math/numbers';

  const COLS = 12;
  const ORDER_LETTER = { s: 'S', z: 'Z', u: 'U' } as const;
  const EXAMPLES = [1241234567, 703400124, 98760054321];

  let mode = $state<'explore' | 'dictation' | 'find'>('explore');

  // ---- Explore ----
  let text = $state('1 241 234 567');
  let selected = $state<number | null>(null);
  const value = $derived(parseNumber(text));
  const tooBig = $derived(value !== null && value >= 1e12);
  const shown = $derived(value !== null && !tooBig ? value : null);

  function setNumber(n: number) {
    text = grouped(n).replace(/ /g, ' ');
    selected = null;
  }

  /** Digit at table position `pos` (0 = units), or null where the number has no digit. */
  const cell = (n: number | null, pos: number) => (n === null || pos >= digitsOf(n).length ? null : digitAt(n, pos));

  const colour = (pos: number) => `var(--pv-${orderAt(pos)})`;

  // ---- Dictation ----
  let level = $state(4);
  let target = $state(randomNumber(4));
  let answer = $state('');
  let verdict = $state<'none' | 'right' | 'wrong'>('none');
  let score = $state(0);
  const typed = $derived(parseNumber(answer));

  function newDictation() {
    target = randomNumber(level, 0.35);
    answer = '';
    verdict = 'none';
  }

  function checkDictation() {
    if (typed === null) return;
    verdict = typed === target ? 'right' : 'wrong';
    if (verdict === 'right') {
      score++;
      // Longer numbers as you get them right
      if (score % 2 === 0 && level < 12) level++;
    }
  }

  // ---- Find the digit ----
  let findNumber = $state(703400124);
  let findPos = $state(5);
  let clicked = $state<number | null>(null);
  let findScore = $state(0);

  function newFind() {
    findNumber = randomNumber(randInt(6, 11), 0.15);
    findPos = randInt(0, digitsOf(findNumber).length - 1);
    clicked = null;
  }

  function onCell(pos: number) {
    if (mode === 'explore') selected = selected === pos ? null : pos;
    else if (mode === 'find' && clicked === null) {
      clicked = pos;
      if (pos === findPos) findScore++;
    }
  }

  const tableNumber = $derived(mode === 'explore' ? shown : mode === 'find' ? findNumber : verdict !== 'none' ? target : null);
</script>

<div class="lab lab--clase">
  <div class="lab__scene">
    <div class="table-wrap">
      <table class="classes" aria-label="Tabelul claselor">
        <thead>
          <tr>
            {#each [3, 2, 1, 0] as c (c)}
              <th colspan="3" class:tint={c % 2 === 1}>Clasa {CLASSES[c]}</th>
            {/each}
          </tr>
          <tr>
            {#each Array.from({ length: COLS }, (_, k) => COLS - 1 - k) as pos (pos)}
              <th class="order" class:tint={Math.floor(pos / 3) % 2 === 1} style:color={colour(pos)} title={placeName(pos)}
                >{ORDER_LETTER[orderAt(pos)]}</th
              >
            {/each}
          </tr>
        </thead>
        <tbody>
          <tr>
            {#each Array.from({ length: COLS }, (_, k) => COLS - 1 - k) as pos (pos)}
              {@const d = cell(tableNumber, pos)}
              {@const isSel = mode === 'explore' && selected === pos}
              {@const isTarget = mode === 'find' && clicked !== null && pos === findPos}
              {@const isWrong = mode === 'find' && clicked === pos && pos !== findPos}
              <td class:tint={Math.floor(pos / 3) % 2 === 1} class:sel={isSel} class:target={isTarget} class:wrong={isWrong}>
                {#if d !== null}
                  <button
                    type="button"
                    style:color={colour(pos)}
                    aria-label="cifra {d}, {placeName(pos)}"
                    aria-pressed={isSel}
                    disabled={mode === 'dictation'}
                    onclick={() => onCell(pos)}>{d}</button
                  >
                {/if}
              </td>
            {/each}
          </tr>
        </tbody>
      </table>
    </div>

    {#if mode === 'explore'}
      {#if shown !== null}
        <p class="big-number" aria-live="polite">{grouped(shown)}</p>
        <p class="words"><span class="muted">Se citește:</span> {toWords(shown)}</p>
      {:else}
        <p class="words muted">{tooBig ? 'Tabelul are loc pentru cel mult 12 cifre.' : 'Scrie un număr natural, numai cu cifre.'}</p>
      {/if}
    {:else if mode === 'dictation'}
      <p class="words dictation">„{toWords(target)}”</p>
    {:else}
      <p class="big-number">{grouped(findNumber)}</p>
      <p class="words">Atinge în tabel cifra <strong style:color={colour(findPos)}>{placeName(findPos)}</strong>.</p>
    {/if}
  </div>

  <div class="lab__panel">
    <Segmented
      label="Mod"
      bind:value={mode}
      options={[
        { value: 'explore', label: 'Explorează' },
        { value: 'dictation', label: 'Dictare' },
        { value: 'find', label: 'Unde e cifra?' },
      ]}
    />

    {#if mode === 'explore'}
      <div class="card">
        <h3><label for="number-input">Scrie un număr</label></h3>
        <input id="number-input" class="number-input" inputmode="numeric" autocomplete="off" bind:value={text} oninput={() => (selected = null)} />
        <p class="row examples">
          {#each EXAMPLES as ex (ex)}
            <button type="button" class="button button--small button--secondary" onclick={() => setNumber(ex)}>{grouped(ex)}</button>
          {/each}
          <button type="button" class="button button--small" onclick={() => setNumber(randomNumber(randInt(4, 12)))}>Aleator</button>
        </p>
      </div>

      {#if shown !== null}
        {@const n = digitsOf(shown).length}
        <div class="card">
          {#if selected !== null && selected < n}
            {@const d = digitAt(shown, selected)}
            <h3>Cifra <span style:color={colour(selected)}>{d}</span></h3>
            <p>Stă pe locul <strong style:color={colour(selected)}>{placeName(selected)}</strong>, în clasa {CLASSES[Math.floor(selected / 3)]}.</p>
            <p class="eq">valorează {d} {placeName(selected)} = {fmt(d * 10 ** selected)}</p>
          {:else}
            <h3>Atinge o cifră din tabel</h3>
            <p class="muted">Afli locul ei (ordinul) și cât valorează. Aceeași cifră valorează altceva în alt loc!</p>
          {/if}
        </div>
        <div class="card facts">
          <p>Are <strong>{n}</strong> {n === 1 ? 'cifră' : 'cifre'}, în <strong>{Math.ceil(n / 3)}</strong> {Math.ceil(n / 3) === 1 ? 'clasă' : 'clase'}.</p>
          <p>
            Ultima cifră este <strong>{shown % 10}</strong>, deci numărul este
            <strong>{isEven(shown) ? 'par' : 'impar'}</strong>.
          </p>
        </div>
      {/if}
    {:else if mode === 'dictation'}
      <div class="card">
        <h3>Scrie numărul cu cifre</h3>
        <p class="muted">Poți lăsa spații între clase: 703 400 124.</p>
        <form
          class="row"
          onsubmit={(e) => {
            e.preventDefault();
            if (verdict === 'none') checkDictation();
            else newDictation();
          }}
        >
          <input class="number-input" inputmode="numeric" autocomplete="off" aria-label="Numărul, cu cifre" bind:value={answer} disabled={verdict !== 'none'} />
          {#if verdict === 'none'}
            <button class="button" disabled={typed === null}>Verifică</button>
          {:else}
            <button class="button">Următorul</button>
          {/if}
        </form>
        {#if verdict === 'right'}
          <p class="note note--ok">Corect! {grouped(target)}</p>
        {:else if verdict === 'wrong' && typed !== null}
          {@const lt = digitsOf(target).length}
          {@const ly = digitsOf(typed).length}
          <p class="note note--warn">
            Numărul este <strong>{grouped(target)}</strong>, tu ai scris {grouped(typed)}.
            {#if ly !== lt}
              Ai scris {ly} cifre în loc de {lt}. Atenție la zerouri: fiecare clasă are 3 locuri, chiar dacă unele sunt goale.
            {:else}
              Uită-te în tabel, clasă cu clasă.
            {/if}
          </p>
        {/if}
      </div>
      <p class="score">Corecte: {score} · numere de {level} cifre</p>
    {:else}
      <div class="card">
        {#if clicked === null}
          <h3>Găsește cifra {placeName(findPos)}</h3>
          <p class="muted">Pornește de la dreapta: unități, zeci, sute, apoi clasa următoare.</p>
        {:else if clicked === findPos}
          <p class="note note--ok">
            Da! Cifra {placeName(findPos)} este <strong>{digitAt(findNumber, findPos)}</strong> și valorează {fmt(digitValue(findNumber, findPos))}.
          </p>
        {:else}
          <p class="note note--warn">
            Ai atins cifra {placeName(clicked)}. Cifra {placeName(findPos)} este cea marcată cu verde:
            <strong>{digitAt(findNumber, findPos)}</strong>.
          </p>
        {/if}
        {#if clicked !== null}
          <p><button type="button" class="button" onclick={newFind}>Alt număr</button></p>
        {/if}
      </div>
      <p class="score">Corecte: {findScore}</p>
    {/if}
  </div>
</div>

<style>
  .lab__scene {
    padding: var(--space-4);
  }

  .table-wrap {
    overflow-x: auto;
  }

  .classes {
    width: 100%;
    min-width: 19rem;
    border-collapse: collapse;
    table-layout: fixed;
    text-align: center;
  }

  th,
  td {
    border: 1.5px solid #c9c8c2;
    padding: 0;
  }

  thead th {
    font-size: clamp(0.62rem, 0.45rem + 0.6vw, 0.95rem);
    font-weight: 700;
    color: var(--ink-2);
    padding: var(--space-1) 2px;
    line-height: 1.2;
  }

  th.order {
    font-size: clamp(0.8rem, 0.6rem + 0.8vw, 1.15rem);
  }

  .tint {
    background: #f6f3fb;
  }

  td {
    height: clamp(2.6rem, 2rem + 2.4vw, 4rem);
  }

  td button {
    width: 100%;
    height: 100%;
    border: 0;
    background: none;
    font: inherit;
    font-size: clamp(1.25rem, 0.8rem + 2vw, 2.4rem);
    font-weight: 700;
    cursor: pointer;
  }

  td button:disabled {
    cursor: default;
  }

  td.sel {
    background: #fff3bf;
    box-shadow: inset 0 0 0 3px var(--focus);
  }

  td.target {
    background: var(--ok-soft);
    box-shadow: inset 0 0 0 3px var(--ok);
  }

  td.wrong {
    background: var(--bad-soft);
    box-shadow: inset 0 0 0 3px var(--bad);
  }

  .big-number {
    margin: var(--space-4) 0 var(--space-1);
    font-size: clamp(1.8rem, 1rem + 3vw, 3rem);
    font-weight: 700;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }

  .words {
    margin: var(--space-2) auto 0;
    max-width: 44rem;
    font-size: var(--text-lg);
    text-align: center;
  }

  .dictation {
    margin-block: var(--space-6);
    font-size: var(--text-xl);
    font-weight: 700;
    color: var(--brand);
  }

  .number-input {
    width: 100%;
    min-height: var(--touch);
    padding: var(--space-1) var(--space-3);
    border: 2px solid var(--border);
    border-radius: var(--radius-sm);
    font: inherit;
    font-size: var(--text-xl);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.04em;
  }

  form .number-input {
    flex: 1;
    min-width: 10rem;
  }

  .number-input:focus {
    border-color: var(--brand);
    outline: none;
  }

  .examples {
    margin-top: var(--space-2) !important;
  }

  .muted {
    color: var(--ink-2);
  }
</style>
