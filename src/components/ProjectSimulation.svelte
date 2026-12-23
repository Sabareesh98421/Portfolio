<script lang="ts">
  import BillingTransactionSimulator from './simulations/BillingTransactionSimulator.svelte';
  import StarTraceSimulator from './simulations/StarTraceSimulator.svelte';
  import WorkerPoolSimulator from './simulations/WorkerPoolSimulator.svelte';

  interface Props {
    projectId: string;
    onSyncDiagramNode?: (nodeId: string) => void;
  }

  let { projectId, onSyncDiagramNode }: Props = $props();
</script>

{#if projectId === 'star-backend'}
  <StarTraceSimulator {onSyncDiagramNode} />
{:else if projectId === 'desktop-billing-app'}
  <BillingTransactionSimulator />
{:else if projectId === 'img-gen'}
  <WorkerPoolSimulator />
{/if}
