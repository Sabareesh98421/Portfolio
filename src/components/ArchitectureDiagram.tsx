import { useState } from 'react';
import type { ArchitectureNode, ProjectCaseStudy } from '../data/portfolio';
import { handleTabListKeyDown } from '../utils/keyboard';

interface ArchitectureDiagramProps {
  project: ProjectCaseStudy;
  compact?: boolean;
  selectedNodeId?: string;
  onSelectNode?: (nodeId: string) => void;
}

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

export function ArchitectureDiagram({
  project,
  compact = false,
  selectedNodeId,
  onSelectNode,
}: ArchitectureDiagramProps) {
  const { architecture } = project;
  const [internalId, setInternalId] = useState<string>(architecture.nodes[0]?.id ?? '');

  const currentId = selectedNodeId ?? internalId;
  const selectedNode =
    architecture.nodes.find((node) => node.id === currentId) ?? architecture.nodes[0];

  const handleSelect = (nodeId: string) => {
    if (onSelectNode) {
      onSelectNode(nodeId);
    } else {
      setInternalId(nodeId);
    }
  };

  const suffix = `${project.id}-${compact ? 'compact' : 'full'}`;
  const arrowId = `arrow-${suffix}`;
  const arrowActiveId = `arrow-active-${suffix}`;
  const nodeIds = architecture.nodes.map((node) => node.id);

  return (
    <div className={compact ? 'space-y-3' : 'space-y-4'}>
      <div className="overflow-x-auto border border-rule bg-paper">
        <svg
          viewBox={`0 0 ${architecture.viewBoxWidth} ${architecture.viewBoxHeight}`}
          role="img"
          aria-label={`Interactive system architecture diagram for ${project.title}`}
          className={`block h-auto w-full ${compact ? 'min-w-[460px]' : 'min-w-[620px]'}`}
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
            <pattern
              id={`grid-${suffix}`}
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="rgba(13,14,16,0.045)"
                strokeWidth="1"
              />
            </pattern>
          </defs>

          <rect
            x="0"
            y="0"
            width={architecture.viewBoxWidth}
            height={architecture.viewBoxHeight}
            fill={`url(#grid-${suffix})`}
          />

          {/* Directed Edges */}
          {architecture.edges.map((edge) => {
            const fromNode = architecture.nodes.find((node) => node.id === edge.from);
            const toNode = architecture.nodes.find((node) => node.id === edge.to);
            if (!fromNode || !toNode) return null;

            const isConnected =
              selectedNode && (edge.from === selectedNode.id || edge.to === selectedNode.id);
            const { path, labelX, labelY } = getEdgePath(fromNode, toNode);

            return (
              <g key={`${edge.from}-${edge.to}`}>
                <path
                  d={path}
                  fill="none"
                  stroke={isConnected ? '#C42E16' : '#8A8D93'}
                  strokeWidth={isConnected ? (compact ? 1.8 : 2.1) : 1.15}
                  strokeOpacity={isConnected ? 1 : 0.45}
                  strokeDasharray={isConnected ? '6 4' : undefined}
                  className={isConnected ? 'animate-edge-flow' : undefined}
                  markerEnd={`url(#${isConnected ? arrowActiveId : arrowId})`}
                />
                {!compact && edge.label && (
                  <g>
                    <rect
                      x={labelX - (edge.label.length * 3.5 + 7)}
                      y={labelY - 10}
                      width={edge.label.length * 7 + 14}
                      height={15}
                      fill="#F4F4F2"
                      stroke={isConnected ? '#C42E16' : 'transparent'}
                      strokeWidth="0.75"
                    />
                    <text
                      x={labelX}
                      y={labelY + 0.5}
                      textAnchor="middle"
                      fill={isConnected ? '#C42E16' : '#4E5157'}
                      fontSize="9.5"
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight={isConnected ? '500' : '400'}
                    >
                      {edge.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Architectural Nodes */}
          {architecture.nodes.map((node, index) => {
            const isSelected = selectedNode?.id === node.id;
            const hasIncoming = architecture.edges.some((edge) => edge.to === node.id);
            const hasOutgoing = architecture.edges.some((edge) => edge.from === node.id);
            const fill = isSelected ? '#0D0E10' : '#FFFFFF';
            const stroke = isSelected ? '#0D0E10' : node.accent ? '#C42E16' : '#0D0E10';
            const titleColor = isSelected ? '#FFFFFF' : '#0D0E10';
            const subtitleColor = isSelected ? '#D6D6D1' : '#4E5157';
            const indexColor = isSelected ? '#F9735C' : '#C42E16';

            return (
              <g
                key={node.id}
                onClick={() => handleSelect(node.id)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${node.label} component`}
                onKeyDown={(event) => {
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
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isSelected || node.accent ? 2 : 1.2}
                />
                {node.accent && !isSelected && (
                  <rect x={node.x} y={node.y} width={node.width} height={3.5} fill="#C42E16" />
                )}
                {isSelected && (
                  <rect x={node.x} y={node.y} width={node.width} height={3.5} fill="#C42E16" />
                )}

                {/* Port sockets */}
                {hasIncoming && (
                  <circle
                    cx={node.x}
                    cy={node.y + node.height / 2}
                    r="3.2"
                    fill={isSelected ? '#C42E16' : '#FFFFFF'}
                    stroke={isSelected ? '#FFFFFF' : '#0D0E10'}
                    strokeWidth="1.2"
                  />
                )}
                {hasOutgoing && (
                  <circle
                    cx={node.x + node.width}
                    cy={node.y + node.height / 2}
                    r="3.2"
                    fill={isSelected ? '#C42E16' : '#FFFFFF'}
                    stroke={isSelected ? '#FFFFFF' : '#0D0E10'}
                    strokeWidth="1.2"
                  />
                )}

                <text
                  x={node.x + 12}
                  y={node.y + 22}
                  fill={indexColor}
                  fontSize="9.5"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="500"
                >
                  {String(index + 1).padStart(2, '0')}
                </text>
                <text
                  x={node.x + 12}
                  y={node.y + 44}
                  fill={titleColor}
                  fontSize={compact ? 12.2 : 13}
                  fontWeight="700"
                  fontFamily="Archivo, sans-serif"
                >
                  {node.label}
                </text>
                <text
                  x={node.x + 12}
                  y={node.y + 63}
                  fill={subtitleColor}
                  fontSize={compact ? 9.5 : 10}
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {node.sublabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Synchronized Component Selector & Inspector (works inline AND inside modal) */}
      {selectedNode && (
        <div className={compact ? 'space-y-2.5' : 'space-y-4'}>
          <div
            className="flex flex-wrap gap-1.5"
            role="tablist"
            aria-label={`Architecture components for ${project.title}`}
            onKeyDown={(event) =>
              handleTabListKeyDown(event, nodeIds, selectedNode.id, handleSelect)
            }
          >
            {architecture.nodes.map((node, index) => {
              const active = node.id === selectedNode.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelect(node.id)}
                  className={`min-h-[32px] border font-mono-label transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion ${
                    compact ? 'px-2 py-1 text-[10px]' : 'px-2.5 py-1 text-[11px]'
                  } ${
                    active
                      ? 'border-ink bg-ink text-white'
                      : 'border-rule bg-surface text-graphite hover:border-ink hover:text-ink'
                  }`}
                >
                  {String(index + 1).padStart(2, '0')} {node.label}
                </button>
              );
            })}
          </div>

          <div className="border-t border-rule pt-3" role="tabpanel">
            <p className="font-mono-label text-[11px] text-vermilion">
              {selectedNode.role} · {selectedNode.sublabel}
            </p>
            {!compact && (
              <h4 className="mt-1 font-display text-lg font-bold text-ink">{selectedNode.label}</h4>
            )}
            <p className="mt-1 max-w-[68ch] text-[13px] leading-[1.6] text-graphite md:text-sm">
              {selectedNode.detail}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
