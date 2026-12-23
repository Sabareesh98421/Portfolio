<script lang="ts">
  import type { ArchitectureNode, ProjectCaseStudy } from '../data/portfolio';
  import { handleTabListKeyDown } from '../utils/keyboard';

  interface Props {
    project: ProjectCaseStudy;
    compact?: boolean;
    selectedNodeId?: string;
    onSelectNode?: (nodeId: string) => void;
  }

  let { project, compact = false, selectedNodeId, onSelectNode }: Props = $props();

  let internalId = $state('');

  const architecture = $derived(project.architecture);
  const currentId = $derived(selectedNodeId || internalId || architecture.nodes[0]?.id || '');
  const selectedNode = $derived(
    architecture.nodes.find((node) => node.id === currentId) ?? architecture.nodes[0],
  );
  const suffix = $derived(`${project.id}-${compact ? 'compact' : 'full'}`);
  const arrowId = $derived(`arrow-${suffix}`);
  const arrowActiveId = $derived(`arrow-active-${suffix}`);
  const nodeIds = $derived(architecture.nodes.map((node) => node.id));

  function getEdgePath(fromNode: ArchitectureNode, toNode: ArchitectureNode) {
    const fromRight = fromNode.x + fromNode.width;
    const fromCenterY = fromNode.y + fromNode.height / 2;
    const toLeft = toNode.x;
    const toCenterY = toNode.y + toNode.height / 2;

    const deltaX = toLeft - fromRight;
    if (Math.abs(fromCenterY - toCenterY) < 4) {
      return {
        path: `M ${fromRight} ${fromCenterY} L ${toLeft} ${toCenterY}`,
        labelX: fromRight + deltaX / 2,
        labelY: fromCenterY - 11,
      };
    }

    const midX = fromRight + deltaX * 0.5;
    return {
      path: `M ${fromRight} ${fromCenterY} C ${midX} ${fromCenterY}, ${midX} ${toCenterY}, ${toLeft} ${toCenterY}`,
      labelX: midX,
      labelY: (fromCenterY + toCenterY) / 2 - 10,
    };
  }

  function handleSelect(nodeId: string) {
    if (onSelectNode) {
      onSelectNode(nodeId);
    } else {
      internalId = nodeId;
    }
  }
</script>

<div class={compact ? 'space-y-3' : 'space-y-4'}>
  <div class="overflow-x-auto border border-rule bg-paper">
    <svg
      viewBox="0 0 {architecture.viewBoxWidth} {architecture.viewBoxHeight}"
      role="img"
      aria-label="Interactive system architecture diagram for {project.title}"
      class="block h-auto w-full {compact ? 'min-w-[460px]' : 'min-w-[620px]'}"
    >
      <defs>
        <marker
          id={arrowId}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#6D7077" />
        </marker>
        <marker
          id={arrowActiveId}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#C42E16" />
        </marker>
        <pattern id="grid-{suffix}" width="24" height="24" patternUnits="userSpaceOnUse">
          <path
            d="M 24 0 L 0 0 0 24"
            fill="none"
            stroke="rgba(13,14,16,0.045)"
            stroke-width="1"
          />
        </pattern>
      </defs>

      <rect
        x="0"
        y="0"
        width={architecture.viewBoxWidth}
        height={architecture.viewBoxHeight}
        fill="url(#grid-{suffix})"
      />

      <!-- Directed Edges -->
      {#each architecture.edges as edge (`${edge.from}-${edge.to}`)}
        {@const fromNode = architecture.nodes.find((node) => node.id === edge.from)}
        {@const toNode = architecture.nodes.find((node) => node.id === edge.to)}
        {#if fromNode && toNode}
          {@const isConnected =
            Boolean(selectedNode) && (edge.from === selectedNode.id || edge.to === selectedNode.id)}
          {@const geometry = getEdgePath(fromNode, toNode)}
          <g>
            <path
              d={geometry.path}
              fill="none"
              stroke={isConnected ? '#C42E16' : '#8A8D93'}
              stroke-width={isConnected ? (compact ? 1.8 : 2.1) : 1.15}
              stroke-opacity={isConnected ? 1 : 0.45}
              stroke-dasharray={isConnected ? '6 4' : undefined}
              class={isConnected ? 'animate-edge-flow' : undefined}
              marker-end="url(#{isConnected ? arrowActiveId : arrowId})"
            />
            {#if !compact && edge.label}
              <g>
                <rect
                  x={geometry.labelX - (edge.label.length * 3.5 + 7)}
                  y={geometry.labelY - 10}
                  width={edge.label.length * 7 + 14}
                  height={15}
                  fill="#F4F4F2"
                  stroke={isConnected ? '#C42E16' : 'transparent'}
                  stroke-width="0.75"
                />
                <text
                  x={geometry.labelX}
                  y={geometry.labelY + 0.5}
                  text-anchor="middle"
                  fill={isConnected ? '#C42E16' : '#4E5157'}
                  font-size="9.5"
                  font-family="IBM Plex Mono, monospace"
                  font-weight={isConnected ? '500' : '400'}
                >
                  {edge.label}
                </text>
              </g>
            {/if}
          </g>
        {/if}
      {/each}

      <!-- Architectural Nodes -->
      {#each architecture.nodes as node, index (node.id)}
        {@const isSelected = selectedNode?.id === node.id}
        {@const hasIncoming = architecture.edges.some((edge) => edge.to === node.id)}
        {@const hasOutgoing = architecture.edges.some((edge) => edge.from === node.id)}
        {@const fill = isSelected ? '#0D0E10' : '#FFFFFF'}
        {@const stroke = isSelected ? '#0D0E10' : node.accent ? '#C42E16' : '#0D0E10'}
        {@const titleColor = isSelected ? '#FFFFFF' : '#0D0E10'}
        {@const subtitleColor = isSelected ? '#D6D6D1' : '#4E5157'}
        {@const indexColor = isSelected ? '#F9735C' : '#C42E16'}

        <g
          onclick={() => handleSelect(node.id)}
          class="cursor-pointer"
          role="button"
          tabindex="0"
          aria-label="Inspect {node.label} component"
          onkeydown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              handleSelect(node.id);
            }
          }}
        >
          <rect
            x={node.x}
            y={node.y}
            width={node.width}
            height={node.height}
            {fill}
            {stroke}
            stroke-width={isSelected || node.accent ? 2 : 1.2}
          />
          {#if node.accent || isSelected}
            <rect x={node.x} y={node.y} width={node.width} height={3.5} fill="#C42E16" />
          {/if}

          {#if hasIncoming}
            <circle
              cx={node.x}
              cy={node.y + node.height / 2}
              r="3.2"
              fill={isSelected ? '#C42E16' : '#FFFFFF'}
              stroke={isSelected ? '#FFFFFF' : '#0D0E10'}
              stroke-width="1.2"
            />
          {/if}
          {#if hasOutgoing}
            <circle
              cx={node.x + node.width}
              cy={node.y + node.height / 2}
              r="3.2"
              fill={isSelected ? '#C42E16' : '#FFFFFF'}
              stroke={isSelected ? '#FFFFFF' : '#0D0E10'}
              stroke-width="1.2"
            />
          {/if}

          <text
            x={node.x + 12}
            y={node.y + 22}
            fill={indexColor}
            font-size="9.5"
            font-family="IBM Plex Mono, monospace"
            font-weight="500"
          >
            {String(index + 1).padStart(2, '0')}
          </text>
          <text
            x={node.x + 12}
            y={node.y + 44}
            fill={titleColor}
            font-size={compact ? 12.2 : 13}
            font-weight="700"
            font-family="Archivo, sans-serif"
          >
            {node.label}
          </text>
          <text
            x={node.x + 12}
            y={node.y + 63}
            fill={subtitleColor}
            font-size={compact ? 9.5 : 10}
            font-family="IBM Plex Mono, monospace"
          >
            {node.sublabel}
          </text>
        </g>
      {/each}
    </svg>
  </div>

  <!-- Synchronized Component Selector & Inspector -->
  {#if selectedNode}
    <div class={compact ? 'space-y-2.5' : 'space-y-4'}>
      <div
        class="flex flex-wrap gap-1.5"
        role="tablist"
        aria-label="Architecture components for {project.title}"
        tabindex="0"
        onkeydown={(event) =>
          handleTabListKeyDown(event, nodeIds, selectedNode.id, handleSelect)}
      >
        {#each architecture.nodes as node, index (node.id)}
          {@const active = node.id === selectedNode.id}
          <button
            type="button"
            role="tab"
            aria-selected={active}
            onclick={() => handleSelect(node.id)}
            class="min-h-[32px] border font-mono-label transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion {compact
              ? 'px-2 py-1 text-[10px]'
              : 'px-2.5 py-1 text-[11px]'} {active
              ? 'border-ink bg-ink text-white'
              : 'border-rule bg-surface text-graphite hover:border-ink hover:text-ink'}"
          >
            {String(index + 1).padStart(2, '0')} {node.label}
          </button>
        {/each}
      </div>

      <div class="border-t border-rule pt-3" role="tabpanel">
        <p class="font-mono-label text-[11px] text-vermilion">
          {selectedNode.role} · {selectedNode.sublabel}
        </p>
        {#if !compact}
          <h4 class="mt-1 font-display text-lg font-bold text-ink">{selectedNode.label}</h4>
        {/if}
        <p class="mt-1 max-w-[68ch] text-[13px] leading-[1.6] text-graphite md:text-sm">
          {selectedNode.detail}
        </p>
      </div>
    </div>
  {/if}
</div>
