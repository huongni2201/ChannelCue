import { z } from 'zod';
import { DeliveryMethod, Platform } from './enums.js';

export const HealthResponse = z.object({
  status: z.enum(['ok', 'degraded']),
  version: z.string(),
  db: z.enum(['up', 'down']),
});
export type HealthResponse = z.infer<typeof HealthResponse>;

/** Opaque adapter state saved before every external call (ADR-0007). */
export const Checkpoint = z.record(z.string(), z.unknown());
export type Checkpoint = z.infer<typeof Checkpoint>;

/** A unit of work handed to a platform worker by the dispatch module. */
export const ClaimedJob = z.object({
  operationId: z.uuid(),
  jobId: z.string().startsWith('CC-'),
  revision: z.number().int().positive(),
  platform: Platform,
  targetKey: z.string(),
  delivery: DeliveryMethod,
  checkpoint: Checkpoint.nullable(),
});
export type ClaimedJob = z.infer<typeof ClaimedJob>;

/** The only result shape an adapter may return (ADR-0005). */
export const PublishResult = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('confirmed'), externalId: z.string(), url: z.url() }),
  z.object({ kind: z.literal('failed'), code: z.string(), message: z.string() }),
  z.object({ kind: z.literal('unknown'), checkpoint: Checkpoint, reason: z.string() }),
  z.object({ kind: z.literal('handoff'), instructions: z.string() }),
]);
export type PublishResult = z.infer<typeof PublishResult>;
