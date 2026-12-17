<script lang="ts">
  /** Home-page art: numbers from the notebook roll by, coloured by order, with their words. */
  import { onMount } from 'svelte';
  import { digitsOf, orderAt, toWords } from '../math/numbers';

  const NUMBERS = [1241234567, 703400124, 4735, 98760054321, 2026, 73111, 320];
  let k = $state(0);
  const n = $derived(NUMBERS[k]!);
  const ds = $derived(digitsOf(n));

  onMount(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => (k = (k + 1) % NUMBERS.length), 3200);
    return () => clearInterval(id);
  });
</script>

<div class="hero-number" aria-hidden="true">
  {#key n}
    <p class="digits">
      {#each ds as d, i (i)}
        {@const pos = ds.length - 1 - i}
        <span class="d" style:color="var(--pv-{pos >= 3 ? 'm' : orderAt(pos)})" style:animation-delay="{i * 45}ms"
          >{d}</span
        >{#if pos % 3 === 0 && pos > 0}<span class="gap"></span>{/if}
      {/each}
    </p>
    <p class="words">{toWords(n)}</p>
  {/key}
</div>

<style>
  .hero-number {
    display: grid;
    align-content: center;
    height: 100%;
    padding: var(--space-6);
    border-radius: var(--radius);
    background: var(--surface-raised);
    box-shadow: var(--shadow);
    text-align: center;
  }

  .digits {
    margin: 0;
    font-size: clamp(2rem, 1rem + 4vw, 3.6rem);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .d {
    display: inline-block;
    animation: roll 0.45s ease-out both;
  }

  .gap {
    display: inline-block;
    width: 0.3em;
  }

  .words {
    margin: var(--space-3) 0 0;
    color: var(--ink-2);
    font-size: var(--text-lg);
    min-height: 3.2em;
  }

  @keyframes roll {
    from {
      transform: translateY(-0.6em);
      opacity: 0;
    }
  }
</style>
