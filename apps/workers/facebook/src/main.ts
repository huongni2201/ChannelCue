import { createFakeAdapter, runWorker } from '@channelcue/worker-kit';

const stop = new AbortController();
for (const sig of ['SIGTERM', 'SIGINT'] as const) process.on(sig, () => stop.abort());

// shortcut: fake adapter until the real facebook adapter lands (P02/P05).
await runWorker({ platform: 'facebook', adapters: [createFakeAdapter('api')] }, process.env, stop.signal);
