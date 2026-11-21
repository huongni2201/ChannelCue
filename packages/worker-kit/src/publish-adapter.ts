import type { Checkpoint, ClaimedJob, DeliveryMethod, PublishResult } from '@channelcue/contracts';

/**
 * Port every platform integration implements (ADR-0005).
 * `saveCheckpoint` must be awaited before any call that may create a post (ADR-0007).
 */
export interface PublishAdapter {
  readonly delivery: DeliveryMethod;
  publish(job: ClaimedJob, saveCheckpoint: (c: Checkpoint) => Promise<void>): Promise<PublishResult>;
  /** Look the post up from the saved checkpoint; never re-post. */
  reconcile(job: ClaimedJob): Promise<PublishResult>;
}
