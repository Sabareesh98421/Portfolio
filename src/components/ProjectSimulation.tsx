import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  DEFAULT_POOL_JOBS,
  STAR_TRACE_STEPS,
  simulateBillingTransaction,
  simulateWorkerPool,
} from '../utils/simulations';

interface ProjectSimulationProps {
  projectId: string;
  onSyncDiagramNode?: (nodeId: string) => void;
}

export function ProjectSimulation({ projectId, onSyncDiagramNode }: ProjectSimulationProps) {
  if (projectId === 'star-backend') {
    return <StarTraceSimulator onSyncDiagramNode={onSyncDiagramNode} />;
  }
  if (projectId === 'desktop-billing-app') {
    return <BillingTransactionSimulator />;
  }
  if (projectId === 'img-gen') {
    return <WorkerPoolSimulator />;
  }
  return null;
}

function StarTraceSimulator({
  onSyncDiagramNode,
}: {
  onSyncDiagramNode?: (nodeId: string) => void;
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const current = STAR_TRACE_STEPS[stepIdx];

  const selectStep = (nextIdx: number) => {
    setStepIdx(nextIdx);
    onSyncDiagramNode?.(STAR_TRACE_STEPS[nextIdx].nodeId);
  };

  return (
    <div className="border border-ink bg-paper p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-4">
        <div>
          <p className="font-mono-label text-[11px] text-vermilion">Interactive Walkthrough</p>
          <h4 className="mt-1 font-display text-base font-bold text-ink md:text-lg">
            Trace a multi-model peer-review run
          </h4>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => selectStep(stepIdx - 1)}
            aria-label="Previous trace stage"
            className="inline-flex h-9 w-9 items-center justify-center border border-ink bg-surface text-ink disabled:cursor-not-allowed disabled:opacity-35 hover:bg-ink hover:text-white transition-colors"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="font-mono-label min-w-[48px] text-center text-xs text-ink">
            {current.index} / {STAR_TRACE_STEPS.length}
          </span>
          <button
            type="button"
            disabled={stepIdx === STAR_TRACE_STEPS.length - 1}
            onClick={() => selectStep(stepIdx + 1)}
            aria-label="Next trace stage"
            className="inline-flex h-9 w-9 items-center justify-center border border-ink bg-surface text-ink disabled:cursor-not-allowed disabled:opacity-35 hover:bg-ink hover:text-white transition-colors"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Stage Stepper */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {STAR_TRACE_STEPS.map((step, idx) => {
          const active = idx === stepIdx;
          return (
            <button
              key={step.nodeId}
              type="button"
              onClick={() => selectStep(idx)}
              className={`min-h-[34px] border px-3 py-1 font-mono-label text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'border-vermilion bg-vermilion text-white'
                  : 'border-rule bg-surface text-graphite hover:border-ink hover:text-ink'
              }`}
            >
              0{step.index}. {step.stage}
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-12">
        <div className="space-y-2 md:col-span-7">
          <p className="text-sm leading-[1.65] text-ink">{current.summary}</p>
          <p className="text-xs leading-[1.6] text-graphite">
            <span className="font-semibold text-ink">Invariant:</span> {current.contract}
          </p>
        </div>
        <div className="md:col-span-5">
          <pre className="h-full overflow-x-auto border border-rule bg-ink p-3.5 font-mono-label text-[11px] leading-relaxed text-paper">
            {current.payloadSample}
          </pre>
        </div>
      </div>
    </div>
  );
}

function BillingTransactionSimulator() {
  const [mode, setMode] = useState<'normal' | 'fail-ledger'>('normal');
  const result = useMemo(() => simulateBillingTransaction(mode), [mode]);

  return (
    <div className="border border-ink bg-paper p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-4">
        <div>
          <p className="font-mono-label text-[11px] text-vermilion">Interactive Transaction Lab</p>
          <h4 className="mt-1 font-display text-base font-bold text-ink md:text-lg">
            Atomic SQLite boundary across three tables
          </h4>
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Transaction scenario">
          <button
            type="button"
            onClick={() => setMode('normal')}
            className={`min-h-[36px] border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'normal'
                ? 'border-ink bg-ink text-white'
                : 'border-rule bg-surface text-graphite hover:border-ink hover:text-ink'
            }`}
          >
            Normal sale
          </button>
          <button
            type="button"
            onClick={() => setMode('fail-ledger')}
            className={`min-h-[36px] border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'fail-ledger'
                ? 'border-vermilion bg-vermilion text-white'
                : 'border-rule bg-surface text-graphite hover:border-ink hover:text-ink'
            }`}
          >
            Simulate ledger error
          </button>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[460px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-ink font-mono-label text-[11px] text-graphite">
              <th className="py-2 pr-4 font-medium">Table</th>
              <th className="py-2 pr-4 font-medium">Record</th>
              <th className="py-2 pr-4 font-medium">Operation</th>
              <th className="py-2 font-medium text-right">Outcome</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule">
            {result.rows.map((row) => (
              <tr key={row.table}>
                <td className="py-3 pr-4 font-semibold text-ink">{row.table}</td>
                <td className="py-3 pr-4 font-mono-label text-graphite">{row.recordId}</td>
                <td className="py-3 pr-4 text-graphite">{row.mutation}</td>
                <td className="py-3 text-right">
                  {row.status === 'committed' && (
                    <span className="inline-flex items-center gap-1.5 font-mono-label font-medium text-ink">
                      <CheckCircle2 className="h-3.5 w-3.5 text-ink" aria-hidden="true" />
                      COMMITTED
                    </span>
                  )}
                  {row.status === 'rolled-back' && (
                    <span className="inline-flex items-center gap-1.5 font-mono-label font-medium text-graphite">
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      ROLLED BACK
                    </span>
                  )}
                  {row.status === 'failed' && (
                    <span className="inline-flex items-center gap-1.5 font-mono-label font-medium text-vermilion">
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      FAILED
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-3 text-xs">
        <p className="max-w-[60ch] text-graphite">{result.summary}</p>
        <p className="font-mono-label font-medium text-ink">
          SQL TX: {result.outcome} · Partial records: {result.partialRecords}
        </p>
      </div>
    </div>
  );
}

function WorkerPoolSimulator() {
  const [concurrency, setConcurrency] = useState(2);
  const [failIndex, setFailIndex] = useState<number | null>(1);

  const result = useMemo(
    () => simulateWorkerPool(concurrency, failIndex, DEFAULT_POOL_JOBS),
    [concurrency, failIndex],
  );

  return (
    <div className="border border-ink bg-paper p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-rule pb-4">
        <div>
          <p className="font-mono-label text-[11px] text-vermilion">Interactive Concurrency Lab</p>
          <h4 className="mt-1 font-display text-base font-bold text-ink md:text-lg">
            Bounded worker pool &amp; deterministic output ordering
          </h4>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-mono-label text-graphite">Pool cap:</span>
            <div className="flex gap-1" role="group" aria-label="Concurrency limit">
              {[1, 2, 3, 4].map((cap) => (
                <button
                  key={cap}
                  type="button"
                  onClick={() => setConcurrency(cap)}
                  className={`h-8 w-8 border font-mono-label text-xs font-medium transition-colors ${
                    concurrency === cap
                      ? 'border-ink bg-ink text-white'
                      : 'border-rule bg-surface text-ink hover:border-ink'
                  }`}
                >
                  {cap}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 font-mono-label text-graphite">
            <span>Inject error:</span>
            <select
              aria-label="Select prompt slot to simulate API failure"
              value={failIndex === null ? 'none' : String(failIndex)}
              onChange={(event) =>
                setFailIndex(event.target.value === 'none' ? null : Number(event.target.value))
              }
              className="h-8 border border-ink bg-surface px-2 text-xs text-ink focus:outline-2 focus:outline-vermilion"
            >
              <option value="none">None</option>
              {DEFAULT_POOL_JOBS.map((job) => (
                <option key={job.index} value={String(job.index)}>
                  Slot #{job.index + 1}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Deterministic Execution Lanes */}
      <div className="mt-5 space-y-2.5">
        {result.orderedOutput.map((slot) => {
          const leftPct = (slot.startTick / result.totalTicks) * 100;
          const widthPct = ((slot.endTick - slot.startTick) / result.totalTicks) * 100;
          return (
            <div key={slot.index} className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center sm:gap-3">
              <div className="flex items-center justify-between text-xs sm:col-span-4">
                <span className="truncate font-medium text-ink">{slot.label}</span>
                <span className="ml-2 font-mono-label text-[11px] text-graphite shrink-0">
                  W{slot.workerId}
                </span>
              </div>
              <div className="relative h-6 border border-rule bg-surface sm:col-span-6">
                <div
                  className={`absolute top-0 bottom-0 flex items-center justify-center font-mono-label text-[10px] font-medium transition-all duration-200 ${
                    slot.status === 'error'
                      ? 'bg-vermilion text-white'
                      : 'bg-ink text-white'
                  }`}
                  style={{ left: `${leftPct}%`, width: `${Math.max(widthPct, 6)}%` }}
                >
                  {slot.status === 'error' ? 'ERR' : `#${slot.index + 1}`}
                </div>
              </div>
              <div className="font-mono-label text-[11px] sm:col-span-2 sm:text-right">
                {slot.status === 'error' ? (
                  <span className="text-vermilion">Isolated error</span>
                ) : (
                  <span className="text-graphite">Slot {slot.index + 1} OK</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 border-t border-rule pt-3 text-xs font-mono-label sm:grid-cols-3">
        <div>
          <span className="text-graphite">Completion order: </span>
          <span className="text-ink">
            {result.completionOrder.map((idx) => `#${idx + 1}`).join(' → ')}
          </span>
        </div>
        <div>
          <span className="text-graphite">Output order: </span>
          <span className="text-ink">
            {result.orderedOutput.map((slot) => `#${slot.index + 1}`).join(' → ')}
          </span>
        </div>
        <div className="sm:text-right">
          <span className="text-graphite">Peak workers: </span>
          <span className="text-ink">
            {result.maxActiveWorkers} / {result.concurrency} · {result.succeededCount} OK,{' '}
            {result.failedCount} ERR
          </span>
        </div>
      </div>
    </div>
  );
}
