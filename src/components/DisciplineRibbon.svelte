<script lang="ts">
  import { DISCIPLINE_RIBBON } from '../data/portfolio';

  const repeated = [...DISCIPLINE_RIBBON, ...DISCIPLINE_RIBBON];
</script>

<div
  aria-label="Engineering disciplines"
  class="discipline-ribbon overflow-hidden border-b border-ink bg-ink py-3 text-paper"
>
  <div class="discipline-ribbon-track flex items-center gap-8 whitespace-nowrap">
    {#each repeated as label, idx (`${label}-${idx}`)}
      <span
        class="inline-flex items-center gap-8 font-mono-label text-xs tracking-wide text-paper/90"
        aria-hidden={idx >= DISCIPLINE_RIBBON.length ? 'true' : undefined}
      >
        <span>{label}</span>
        <span class="h-1 w-1 bg-vermilion" aria-hidden="true"></span>
      </span>
    {/each}
  </div>
</div>
