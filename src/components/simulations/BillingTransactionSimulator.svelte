<script lang="ts">
  import { AlertTriangle, CheckCircle2, RotateCcw } from '@lucide/svelte';
  import { simulateBillingTransaction } from '../../utils/simulations';

  let mode = $state<'normal' | 'fail-ledger'>('normal');
  const result = $derived(simulateBillingTransaction(mode));
</script>

<div class="border border-ink bg-paper p-5 md:p-6">
  <div class="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-4">
    <div>
      <p class="font-mono-label text-[11px] text-vermilion">Interactive Transaction Lab</p>
      <h4 class="mt-1 font-display text-base font-bold text-ink md:text-lg">
        Atomic SQLite boundary across three tables
      </h4>
    </div>
    <div class="flex flex-wrap gap-1.5" role="group" aria-label="Transaction scenario">
      <button
        type="button"
        onclick={() => (mode = 'normal')}
        class="min-h-[36px] border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 {mode === 'normal'
          ? 'border-ink bg-ink text-white'
          : 'border-rule bg-surface text-graphite hover:border-ink hover:text-ink'}"
      >
        Normal sale
      </button>
      <button
        type="button"
        onclick={() => (mode = 'fail-ledger')}
        class="min-h-[36px] border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 {mode === 'fail-ledger'
          ? 'border-vermilion bg-vermilion text-white'
          : 'border-rule bg-surface text-graphite hover:border-ink hover:text-ink'}"
      >
        Simulate ledger error
      </button>
    </div>
  </div>

  <div class="mt-5 overflow-x-auto">
    <table class="w-full min-w-[460px] border-collapse text-left text-xs">
      <thead>
        <tr class="border-b border-ink font-mono-label text-[11px] text-graphite">
          <th class="py-2 pr-4 font-medium">Table</th>
          <th class="py-2 pr-4 font-medium">Record</th>
          <th class="py-2 pr-4 font-medium">Operation</th>
          <th class="py-2 font-medium text-right">Outcome</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-rule">
        {#each result.rows as row (row.table)}
          <tr>
            <td class="py-3 pr-4 font-semibold text-ink">{row.table}</td>
            <td class="py-3 pr-4 font-mono-label text-graphite">{row.recordId}</td>
            <td class="py-3 pr-4 text-graphite">{row.mutation}</td>
            <td class="py-3 text-right">
              {#if row.status === 'committed'}
                <span class="inline-flex items-center gap-1.5 font-mono-label font-medium text-ink">
                  <CheckCircle2 class="h-3.5 w-3.5 text-ink" aria-hidden="true" />
                  COMMITTED
                </span>
              {:else if row.status === 'rolled-back'}
                <span class="inline-flex items-center gap-1.5 font-mono-label font-medium text-graphite">
                  <RotateCcw class="h-3.5 w-3.5" aria-hidden="true" />
                  ROLLED BACK
                </span>
              {:else}
                <span class="inline-flex items-center gap-1.5 font-mono-label font-medium text-vermilion">
                  <AlertTriangle class="h-3.5 w-3.5" aria-hidden="true" />
                  FAILED
                </span>
              {/if}
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>

  <div class="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-3 text-xs">
    <p class="max-w-[60ch] text-graphite">{result.summary}</p>
    <p class="font-mono-label font-medium text-ink">
      SQL TX: {result.outcome} · Partial records: {result.partialRecords}
    </p>
  </div>
</div>
