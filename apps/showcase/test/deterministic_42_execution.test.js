import test from 'node:test';
import assert from 'node:assert/strict';
import { FederalRegisterClient } from 'federal-register-ts';
import v2Responses from './fixtures/v2-synthetic-responses.json' with { type: 'json' };
import canonicalRegistry from '../src/data/canonicalRegistry.json' with { type: 'json' };
import { executeOperation, STATIC_EXECUTOR_MAP } from '../src/lib/executor.ts';
import { PRESENTATION_OVERLAYS } from '../src/data/presentationOverlay.ts';

test('Deterministic 42/42 Synthetic SDK Execution Suite', async (t) => {
  let networkCallCount = 0;
  let activeOperation;

  // Custom mock fetch returning deterministic synthetic JSON responses
  const mockFetch = async (url, init) => {
    networkCallCount++;
    const urlStr = String(url);

    // Independent pinned T05 per-operation sample; no generic envelope used for unrelated endpoints.
    const fixture = v2Responses[activeOperation];
    assert.ok(fixture, 'Missing response fixture for '+activeOperation);
    return new Response(fixture.format === 'json' ? JSON.stringify(fixture.value) : String(fixture.value), {
      status: 200, headers: { 'Content-Type': fixture.format === 'json' ? 'application/json' : 'text/plain' }
    });
  };

  const syntheticClient = new FederalRegisterClient({
    baseUrl: 'https://mock.federalregister.test/api/v1',
    fetch: mockFetch,
  });

  const runnableOps = canonicalRegistry.filter((op) => op.tier === 'Tier A' || op.tier === 'Tier B');
  assert.equal(runnableOps.length, 42);

  for (const op of runnableOps) {
    await t.test(`Execute runnable operation #${op.ordinal} ${op.id} (${op.path})`, async () => {
      const sampleParams = PRESENTATION_OVERLAYS[op.id]?.sampleParams || undefined;
      const initialCount = networkCallCount;
      activeOperation = op.path.replace(/^client\./, "");

      const result = await executeOperation(syntheticClient, op.id, sampleParams);

      assert.ok(result !== undefined, `Operation ${op.id} must return a result`);
      assert.ok(networkCallCount > initialCount, `Operation ${op.id} must invoke mock fetch transport`);
    });
  }

  await t.test('All 42 runnable operations executed deterministically with mock transport', () => {
    assert.equal(networkCallCount, 42);
  });
});
