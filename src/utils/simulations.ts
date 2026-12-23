export interface StarTraceStep {
  index: number;
  nodeId: string;
  stage: string;
  summary: string;
  contract: string;
  payloadSample: string;
}

export const STAR_TRACE_STEPS: StarTraceStep[] = [
  {
    index: 1,
    nodeId: 'prompt-dispatch',
    stage: 'Parallel Dispatch',
    summary:
      'Playwright dispatches the identical prompt simultaneously across ChatGPT, Claude, and Gemini contexts instead of waiting sequentially.',
    contract: 'Input prompt hash matches across all model sessions; timeout bounded per worker.',
    payloadSample: 'dispatch({ runId: "r_01", promptHash: "9f2a…c4", targets: ["chatgpt","claude","gemini"] })',
  },
  {
    index: 2,
    nodeId: 'anonymizer',
    stage: 'Blind Anonymization',
    summary:
      'Model identifiers and stylistic wrappers are stripped before cross-model critique so reviewers evaluate substance rather than author identity.',
    contract: 'Mapping table stays server-side; reviewer sees only neutral labels (A, B, C).',
    payloadSample: 'anonymize(responses) -> [Candidate A, Candidate B, Candidate C] (origin stripped)',
  },
  {
    index: 3,
    nodeId: 'elysia-api',
    stage: 'Elysia Orchestration',
    summary:
      'Bun and Elysia coordinate run state, validate request payloads, and route transitions between workers and the Nuxt 4 / Vue 3 client.',
    contract: 'Strict typed contracts enforce run lifecycle state transitions across API boundaries.',
    payloadSample: 'orchestrate({ runId: "r_01", stage: "critique", runtime: "bun/elysia" })',
  },
  {
    index: 4,
    nodeId: 'postgres-redis',
    stage: 'Durable Persistence',
    summary:
      'Prisma 7 persists run records and event sequences in PostgreSQL while Redis and Valkey manage transient coordination state.',
    contract: 'Events commit in sequence before clients receive live broadcast updates.',
    payloadSample: 'commitEvent({ runId: "r_01", seq: 12, cache: "redis/valkey" })',
  },
  {
    index: 5,
    nodeId: 'ws-replay',
    stage: 'Durable Stream & Replay',
    summary:
      'Every orchestration transition persists in sequence so reconnecting WebSocket clients replay missed events in exact order.',
    contract: 'Monotonic event seq allows clients to resume via lastSeenSeq with zero gaps.',
    payloadSample: 'subscribe({ runId: "r_01", lastSeenSeq: 12 }) -> replay [13, 14, 15]',
  },
];

export interface BillingTableRow {
  table: 'Invoices' | 'Stock Movements' | 'Ledger Entries';
  recordId: string;
  mutation: string;
  status: 'committed' | 'rolled-back' | 'failed';
}

export interface BillingTransactionResult {
  mode: 'normal' | 'fail-ledger';
  outcome: 'COMMIT' | 'ROLLBACK';
  rows: BillingTableRow[];
  summary: string;
  partialRecords: number;
}

export function simulateBillingTransaction(
  mode: 'normal' | 'fail-ledger',
): BillingTransactionResult {
  if (mode === 'normal') {
    return {
      mode,
      outcome: 'COMMIT',
      partialRecords: 0,
      summary:
        'All three mutations succeeded inside a single SQLite transaction boundary and committed together.',
      rows: [
        {
          table: 'Invoices',
          recordId: 'INV-1042',
          mutation: 'INSERT total=1480.00, state=PAID',
          status: 'committed',
        },
        {
          table: 'Stock Movements',
          recordId: 'MOV-3891',
          mutation: 'UPDATE sku=BR-08, qty = qty - 2',
          status: 'committed',
        },
        {
          table: 'Ledger Entries',
          recordId: 'LDG-7720',
          mutation: 'INSERT debit=cash, credit=sales (1480.00)',
          status: 'committed',
        },
      ],
    };
  }

  return {
    mode,
    outcome: 'ROLLBACK',
    partialRecords: 0,
    summary:
      'Ledger constraint failed mid-sale. SQLx rolled back the entire SQLite transaction so neither the invoice nor the stock decrement persisted.',
    rows: [
      {
        table: 'Invoices',
        recordId: 'INV-1042',
        mutation: 'INSERT reverted before commit',
        status: 'rolled-back',
      },
      {
        table: 'Stock Movements',
        recordId: 'MOV-3891',
        mutation: 'UPDATE reverted; qty unchanged',
        status: 'rolled-back',
      },
      {
        table: 'Ledger Entries',
        recordId: 'LDG-7720',
        mutation: 'Simulated balance check error',
        status: 'failed',
      },
    ],
  };
}

export interface PoolPromptJob {
  index: number;
  label: string;
  durationUnits: number;
}

export interface PoolExecutionSlot {
  index: number;
  label: string;
  workerId: number;
  startTick: number;
  endTick: number;
  status: 'ok' | 'error';
  detail: string;
}

export interface WorkerPoolResult {
  concurrency: number;
  totalTicks: number;
  maxActiveWorkers: number;
  completionOrder: number[];
  orderedOutput: PoolExecutionSlot[];
  succeededCount: number;
  failedCount: number;
}

export const DEFAULT_POOL_JOBS: PoolPromptJob[] = [
  { index: 0, label: 'Prompt 01 · Brutalist concrete grid', durationUnits: 5 },
  { index: 1, label: 'Prompt 02 · Monochrome drafting desk', durationUnits: 2 },
  { index: 2, label: 'Prompt 03 · Architectural shadow study', durationUnits: 4 },
  { index: 3, label: 'Prompt 04 · Minimalist brass instrument', durationUnits: 1 },
  { index: 4, label: 'Prompt 05 · Glass atrium geometry', durationUnits: 3 },
];

export function simulateWorkerPool(
  concurrencyInput: number,
  failSlotIndex: number | null = 1,
  jobs: PoolPromptJob[] = DEFAULT_POOL_JOBS,
): WorkerPoolResult {
  const concurrency = Math.max(1, Math.min(4, Math.floor(concurrencyInput)));
  const workerFreeAt = Array.from({ length: concurrency }, () => 0);
  const slotResults: PoolExecutionSlot[] = [];

  for (const job of jobs) {
    let bestWorker = 0;
    for (let w = 1; w < concurrency; w += 1) {
      if (workerFreeAt[w] < workerFreeAt[bestWorker]) {
        bestWorker = w;
      }
    }
    const startTick = workerFreeAt[bestWorker];
    const endTick = startTick + job.durationUnits;
    workerFreeAt[bestWorker] = endTick;

    const failed = failSlotIndex === job.index;
    slotResults.push({
      index: job.index,
      label: job.label,
      workerId: bestWorker + 1,
      startTick,
      endTick,
      status: failed ? 'error' : 'ok',
      detail: failed
        ? 'API error isolated to slot; sibling workers continued unaffected.'
        : 'Rendered & placed back at original prompt index.',
    });
  }

  const completionOrder = [...slotResults]
    .sort((a, b) => a.endTick - b.endTick || a.index - b.index)
    .map((slot) => slot.index);

  const orderedOutput = [...slotResults].sort((a, b) => a.index - b.index);
  const totalTicks = Math.max(0, ...slotResults.map((slot) => slot.endTick));

  // Compute exact peak concurrency across integer tick boundaries.
  let maxActiveWorkers = 0;
  for (let tick = 0; tick < totalTicks; tick += 1) {
    const active = slotResults.filter((slot) => slot.startTick <= tick && tick < slot.endTick).length;
    if (active > maxActiveWorkers) {
      maxActiveWorkers = active;
    }
  }

  return {
    concurrency,
    totalTicks,
    maxActiveWorkers,
    completionOrder,
    orderedOutput,
    succeededCount: orderedOutput.filter((slot) => slot.status === 'ok').length,
    failedCount: orderedOutput.filter((slot) => slot.status === 'error').length,
  };
}
