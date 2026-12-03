import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { fetchManagerPicks } from '../src/services/managerService.ts';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

const validPicks = Array.from({ length: 15 }, (_, index) => ({
  element: index + 1,
  position: index + 1,
  multiplier: 1,
  is_captain: index === 0,
  is_vice_captain: index === 1,
}));

const validPayload = {
  active_chip: null,
  entry_history: {
    event: 12,
    points: 64,
    overall_rank: 125000,
    bank: 5,
    value: 1000,
  },
  picks: validPicks,
};

test('fetchManagerPicks requests a valid manager and gameweek', async () => {
  let requestedUrl = '';
  globalThis.fetch = async (input) => {
    requestedUrl = String(input);
    return Response.json(validPayload);
  };

  const result = await fetchManagerPicks(12345, 12);
  assert.equal(requestedUrl, '/api/team-picks?id=12345&gw=12');
  assert.equal(result.status, 'ok');
});

test('fetchManagerPicks rejects invalid manager IDs and gameweeks without a request', async () => {
  let called = false;
  globalThis.fetch = async () => {
    called = true;
    return Response.json(validPayload);
  };

  assert.deepEqual(await fetchManagerPicks(0, 1), { status: 'unavailable' });
  assert.deepEqual(await fetchManagerPicks(1_000_000_000, 1), { status: 'unavailable' });
  assert.deepEqual(await fetchManagerPicks(123, 39), { status: 'unavailable' });
  assert.equal(called, false);
});

test('fetchManagerPicks rejects malformed squad and entry-history payloads', async () => {
  globalThis.fetch = async () => Response.json({
    ...validPayload,
    picks: validPicks.map((pick, index) => index === 1 ? { ...pick, element: 1 } : pick),
  });
  assert.deepEqual(await fetchManagerPicks(12345, 12), { status: 'unavailable' });

  globalThis.fetch = async () => Response.json({
    ...validPayload,
    entry_history: { ...validPayload.entry_history, bank: '5' },
  });
  assert.deepEqual(await fetchManagerPicks(12345, 12), { status: 'unavailable' });
});

test('fetchManagerPicks handles not-found, HTTP errors, invalid JSON and network failures', async () => {
  globalThis.fetch = async () => new Response(null, { status: 404 });
  assert.deepEqual(await fetchManagerPicks(12345, 12), { status: 'not-found' });

  globalThis.fetch = async () => new Response(null, { status: 503 });
  assert.deepEqual(await fetchManagerPicks(12345, 12), { status: 'unavailable' });

  globalThis.fetch = async () => new Response('not-json');
  assert.deepEqual(await fetchManagerPicks(12345, 12), { status: 'unavailable' });

  globalThis.fetch = async () => {
    throw new Error('network unavailable');
  };
  assert.deepEqual(await fetchManagerPicks(12345, 12), { status: 'unavailable' });
});
