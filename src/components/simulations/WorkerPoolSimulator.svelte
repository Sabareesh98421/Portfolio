<script lang="ts">
  import { DEFAULT_POOL_JOBS, simulateWorkerPool } from '../../utils/simulations';

  let concurrency = $state(2);
  let failSelection = $state('1');

  const failIndex = $derived(failSelection === 'none' ? null : Number(failSelection));
  const result = $derived(simulateWorkerPool(concurrency, failIndex, DEFAULT_POOL_JOBS));
</script>

<div class="border border-ink bg-paper p-5 md:p-6">
  <div class="flex flex-wrap items-start justify-between gap-4 border-b border-rule pb-4">
    <div>
      <p class="font-mono-label text-[11px] text-vermilion">Interactive Concurrency Lab</p>
      <h4 class="mt-1 font-display text-base font-bold text-ink md:text-lg">
        Bounded worker pool &amp; deterministic output ordering
      </h4>
    </div>

    <div class="flex flex-wrap items-center gap-4 text-xs">
      <div class="flex items-center gap-2">
        <span class="font-mono-label text-graphite">Pool cap:</span>
        <div class="flex gap-1" role="group" aria-label="Concurrency limit">
          {#each [1, 2, 3, 4] as cap (cap)}
            <button
              type="button"
              onclick={() => (concurrency = cap)}
              class="h-8 w-8 border font-mono-label text-xs font-medium transition-colors {concurrency === cap
                ? 'border-ink bg-ink text-white'
                : 'border-rule bg-surface text-ink hover:border-ink'}"
            >
              {cap}
            </button>
          {/each}
        </div>
      </div>

      <label class="flex items-center gap-2 font-mono-label text-graphite">
        <span>Inject error:</span>
        <select
          aria-label="Select prompt slot to simulate API failure"
          bind:value={failSelection}
          class="h-8 border border-ink bg-surface px-2 text-xs text-ink focus:outline-2 focus:outline-vermilion"
        >
          <option value="none">None</option>
          {#each DEFAULT_POOL_JOBS as job (job.index)}
            <option value={String(job.index)}>Slot #{job.index + 1}</option>
          {/each}
        </select>
      </label>
    </div>
  </div>

  <!-- Deterministic Execution Lanes -->
  <div class="mt-5 space-y-2.5">
    {#each result.orderedOutput as slot (slot.index)}
      {@const leftPct = (slot.startTick / result.totalTicks) * 100}
      {@const widthPct = ((slot.endTick - slot.startTick) / result.totalTicks) * 100}
      <div class="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center sm:gap-3">
        <div class="flex items-center justify-between text-xs sm:col-span-4">
          <span class="truncate font-medium text-ink">{slot.label}</span>
          <span class="ml-2 font-mono-label text-[11px] text-graphite shrink-0">
            W{slot.workerId}
          </span>
        </div>
        <div class="relative h-6 border border-rule bg-surface sm:col-span-6">
          <div
            class="absolute top-0 bottom-0 flex items-center justify-center font-mono-label text-[10px] font-medium transition-all duration-200 {slot.status === 'error'
              ? 'bg-vermilion text-white'
              : 'bg-ink text-white'}"
            style="left: {leftPct}%; width: {Math.max(widthPct, 6)}%"
          >
            {slot.status === 'error' ? 'ERR' : `#${slot.index + 1}`}
          </div>
        </div>
        <div class="font-mono-label text-[11px] sm:col-span-2 sm:text-right">
          {#if slot.status === 'error'}
            <span class="text-vermilion">Isolated error</span>
          {:else}
            <span class="text-graphite">Slot {slot.index + 1} OK</span>
          {/if}
        </div>
      </div>
    {/each}
  </div>

  <div class="mt-5 grid grid-cols-1 gap-3 border-t border-rule pt-3 text-xs font-mono-label sm:grid-cols-3">
    <div>
      <span class="text-graphite">Completion order: </span>
      <span class="text-ink">
        {result.completionOrder.map((idx) => `#${idx + 1}`).join(' → ')}
      </span>
    </div>
    <div>
      <span class="text-graphite">Output order: </span>
      <span class="text-ink">
        {result.orderedOutput.map((slot) => `#${slot.index + 1}`).join(' → ')}
      </span>
    </div>
    <div class="sm:text-right">
      <span class="text-graphite">Peak workers: </span>
      <span class="text-ink">
        {result.maxActiveWorkers} / {result.concurrency} · {result.succeededCount} OK,
        {result.failedCount} ERR
      </span>
    </div>
  </div>
</div>
