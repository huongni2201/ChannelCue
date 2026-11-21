import type { DeliveryMethod, PublishResult } from '@channelcue/contracts';
import type { PublishAdapter } from './publish-adapter.js';

/**
 * Scripted adapter for tests and demos before platform access exists.
 * Returns `results` in order, then repeats the last one.
 */
export function createFakeAdapter(
  delivery: DeliveryMethod,
  results: PublishResult[] = [
    { kind: 'confirmed', externalId: 'fake-1', url: 'https://example.com/fake-1' },
  ],
): PublishAdapter {
  let i = 0;
  const next = (): PublishResult => results[Math.min(i++, results.length - 1)]!;
  return {
    delivery,
    async publish(_job, saveCheckpoint) {
      await saveCheckpoint({ fake: true, attempt: i });
      return next();
    },
    async reconcile() {
      return next();
    },
  };
}
