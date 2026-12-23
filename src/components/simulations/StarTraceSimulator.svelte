<script lang="ts">
  import { ChevronLeft, ChevronRight } from '@lucide/svelte';
  import { STAR_TRACE_STEPS } from '../../utils/simulations';

  interface Props {
    onSyncDiagramNode?: (nodeId: string) => void;
  }

  let { onSyncDiagramNode }: Props = $props();

  let stepIdx = $state(0);
  const current = $derived(STAR_TRACE_STEPS[stepIdx]);

  function selectStep(nextIdx: number) {
    stepIdx = nextIdx;
    onSyncDiagramNode?.(STAR_TRACE_STEPS[nextIdx].nodeId);
  }
</script>

<div class="border border-ink bg-paper p-5 md:p-6">
  <div class="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-4">
    <div>
      <p class="font-mono-label text-[11px] text-vermilion">Interactive Walkthrough</p>
      <h4 class="mt-1 font-display text-base font-bold text-ink md:text-lg">
        Trace a multi-model peer-review run
      </h4>
    </div>
    <div class="flex items-center gap-2">
      <button
        type="button"
        disabled={stepIdx === 0}
        onclick={() => selectStep(stepIdx - 1)}
        aria-label="Previous trace stage"
        class="inline-flex h-9 w-9 items-center justify-center border border-ink bg-surface text-ink disabled:cursor-not-allowed disabled:opacity-35 hover:bg-ink hover:text-white transition-colors"
      >
        <ChevronLeft class="h-4 w-4" aria-hidden="true" />
      </button>
      <span class="font-mono-label min-w-[48px] text-center text-xs text-ink">
        {current.index} / {STAR_TRACE_STEPS.length}
      </span>
      <button
        type="button"
        disabled={stepIdx === STAR_TRACE_STEPS.length - 1}
        onclick={() => selectStep(stepIdx + 1)}
        aria-label="Next trace stage"
        class="inline-flex h-9 w-9 items-center justify-center border border-ink bg-surface text-ink disabled:cursor-not-allowed disabled:opacity-35 hover:bg-ink hover:text-white transition-colors"
      >
        <ChevronRight class="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  </div>

  <div class="mt-4 flex flex-wrap gap-1.5">
    {#each STAR_TRACE_STEPS as step, idx (step.nodeId)}
      {@const active = idx === stepIdx}
      <button
        type="button"
        onclick={() => selectStep(idx)}
        class="min-h-[34px] border px-3 py-1 font-mono-label text-[11px] transition-colors whitespace-nowrap shrink-0 {active
          ? 'border-vermilion bg-vermilion text-white'
          : 'border-rule bg-surface text-graphite hover:border-ink hover:text-ink'}"
      >
        0{step.index}. {step.stage}
      </button>
    {/each}
  </div>

  <div class="mt-5 grid grid-cols-1 gap-5 md:grid-cols-12">
    <div class="space-y-2 md:col-span-7">
      <p class="text-sm leading-[1.65] text-ink">{current.summary}</p>
      <p class="text-xs leading-[1.6] text-graphite">
        <span class="font-semibold text-ink">Invariant:</span> {current.contract}
      </p>
    </div>
    <div class="md:col-span-5">
      <pre class="h-full overflow-x-auto border border-rule bg-ink p-3.5 font-mono-label text-[11px] leading-relaxed text-paper">{current.payloadSample}</pre>
    </div>
  </div>
</div>
