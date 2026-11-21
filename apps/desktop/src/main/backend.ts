import { HealthResponse } from '@channelcue/contracts';
import type { BackendHealth } from '../shared/ipc.js';

export async function fetchHealth(
  baseUrl: string,
  fetchImpl: typeof fetch = fetch,
): Promise<BackendHealth> {
  const checkedAt = new Date().toISOString();
  try {
    const res = await fetchImpl(new URL('/api/v1/health', baseUrl), {
      signal: AbortSignal.timeout(3000),
    });
    // A 503 still carries a HealthResponse body (database down).
    const parsed = HealthResponse.safeParse(await res.json());
    if (!parsed.success) {
      return { baseUrl, checkedAt, reachable: false, detail: `Unexpected response, HTTP ${res.status}` };
    }
    return { baseUrl, checkedAt, reachable: true, health: parsed.data };
  } catch (err) {
    return { baseUrl, checkedAt, reachable: false, detail: String(err) };
  }
}
