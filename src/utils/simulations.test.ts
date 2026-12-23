import assert from 'node:assert/strict';
import test from 'node:test';
import {
  STAR_TRACE_STEPS,
  simulateBillingTransaction,
  simulateWorkerPool,
} from './simulations';

test('STAR_TRACE_STEPS forms a 5-stage ordered sequence covering every architecture node', () => {
  assert.equal(STAR_TRACE_STEPS.length, 5);
  assert.deepEqual(
    STAR_TRACE_STEPS.map((step) => step.index),
    [1, 2, 3, 4, 5],
  );
  assert.deepEqual(
    STAR_TRACE_STEPS.map((step) => step.nodeId),
    ['prompt-dispatch', 'anonymizer', 'elysia-api', 'postgres-redis', 'ws-replay'],
  );
});

test('simulateBillingTransaction commits all tables atomically on normal sale', () => {
  const result = simulateBillingTransaction('normal');
  assert.equal(result.outcome, 'COMMIT');
  assert.equal(result.partialRecords, 0);
  assert.equal(result.rows.length, 3);
  assert.ok(result.rows.every((row) => row.status === 'committed'));
});

test('simulateBillingTransaction rolls back every prior table when ledger write fails', () => {
  const result = simulateBillingTransaction('fail-ledger');
  assert.equal(result.outcome, 'ROLLBACK');
  assert.equal(result.partialRecords, 0);
  assert.equal(result.rows.find((row) => row.table === 'Invoices')?.status, 'rolled-back');
  assert.equal(result.rows.find((row) => row.table === 'Stock Movements')?.status, 'rolled-back');
  assert.equal(result.rows.find((row) => row.table === 'Ledger Entries')?.status, 'failed');
});

test('simulateWorkerPool obeys concurrency cap, preserves input ordering, and isolates failure', () => {
  const pool2 = simulateWorkerPool(2, 1);
  assert.equal(pool2.concurrency, 2);
  assert.ok(pool2.maxActiveWorkers <= 2);
  assert.deepEqual(
    pool2.orderedOutput.map((slot) => slot.index),
    [0, 1, 2, 3, 4],
  );
  assert.equal(pool2.failedCount, 1);
  assert.equal(pool2.succeededCount, 4);
  assert.equal(pool2.orderedOutput[1].status, 'error');
  assert.notDeepEqual(pool2.completionOrder, [0, 1, 2, 3, 4]);

  const pool1 = simulateWorkerPool(1, null);
  assert.equal(pool1.maxActiveWorkers, 1);
  assert.equal(pool1.failedCount, 0);
  assert.equal(pool1.succeededCount, 5);
  assert.ok(pool1.totalTicks > pool2.totalTicks);
});

test('simulateWorkerPool clamps extreme concurrency values between 1 and 4', () => {
  assert.equal(simulateWorkerPool(0, null).concurrency, 1);
  assert.equal(simulateWorkerPool(99, null).concurrency, 4);
});
