import { describe, expect, it } from 'vitest';
import { fetchHealth } from './backend.js';

const respond = (status: number, body: unknown) => async () =>
  new Response(JSON.stringify(body), { status });

describe('fetchHealth', () => {
  it('returns the backend version when healthy', async () => {
    const r = await fetchHealth(
      'http://127.0.0.1:3000',
      respond(200, { status: 'ok', version: '1.2.0', db: 'up' }),
    );
    expect(r).toMatchObject({ reachable: true, health: { version: '1.2.0', db: 'up' } });
  });

  it('keeps a degraded 503 body so the UI can show the database is down', async () => {
    const r = await fetchHealth(
      'http://127.0.0.1:3000',
      respond(503, { status: 'degraded', version: '1.2.0', db: 'down' }),
    );
    expect(r).toMatchObject({ reachable: true, health: { status: 'degraded', db: 'down' } });
  });

  it('reports an unexpected body as unreachable', async () => {
    const r = await fetchHealth('http://127.0.0.1:3000', respond(200, { hello: 'world' }));
    expect(r).toMatchObject({ reachable: false });
  });

  it('reports a network failure as unreachable', async () => {
    const r = await fetchHealth('http://127.0.0.1:3000', async () => {
      throw new TypeError('fetch failed');
    });
    expect(r).toMatchObject({ reachable: false, detail: 'TypeError: fetch failed' });
  });
});
