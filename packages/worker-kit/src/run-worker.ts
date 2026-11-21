import { writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { HealthResponse, type Platform } from '@channelcue/contracts';
import { z } from 'zod';
import type { PublishAdapter } from './publish-adapter.js';

export const WorkerEnv = z.object({
  BACKEND_URL: z.url(),
  WORKER_TOKEN: z.string().min(16),
  POLL_INTERVAL_MS: z.coerce.number().int().positive().default(5000),
  // Compose healthcheck reads this file's mtime.
  HEARTBEAT_FILE: z.string().default(join(tmpdir(), 'channelcue-worker.heartbeat')),
});
export type WorkerEnv = z.infer<typeof WorkerEnv>;

function log(level: 'info' | 'warn' | 'error', msg: string, fields: Record<string, unknown> = {}) {
  console.log(JSON.stringify({ time: new Date().toISOString(), level, msg, ...fields }));
}

export async function runWorker(
  opts: { platform: Platform; adapters: PublishAdapter[] },
  env: NodeJS.ProcessEnv = process.env,
  signal?: AbortSignal,
): Promise<void> {
  const config = WorkerEnv.parse(env);
  const { platform } = opts;
  log('info', 'worker started', { platform, deliveries: opts.adapters.map((a) => a.delivery) });

  while (!signal?.aborted) {
    try {
      const res = await fetch(new URL('/api/v1/health', config.BACKEND_URL), { signal });
      const health = HealthResponse.parse(await res.json());
      if (health.status === 'ok') await writeFile(config.HEARTBEAT_FILE, new Date().toISOString());
      // shortcut: claim → checkpoint → report loop arrives with the dispatch module (P01.3);
      // until then the worker only proves it can reach a healthy backend.
    } catch (err) {
      if (signal?.aborted) break;
      log('warn', 'backend unreachable', { platform, error: String(err) });
    }
    await sleep(config.POLL_INTERVAL_MS, undefined, { signal }).catch(() => undefined);
  }
  log('info', 'worker stopped', { platform });
}
