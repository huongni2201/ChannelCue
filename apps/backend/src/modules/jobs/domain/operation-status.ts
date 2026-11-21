import type { DisplayStatus, OperationStatus } from '@channelcue/contracts';

/** Single source of truth for operation transitions (ADR-0006, ADR-0007). */
const TRANSITIONS: Record<OperationStatus, readonly OperationStatus[]> = {
  ready: ['in_progress', 'superseded'],
  // in_progress → ready only when the adapter proved nothing was sent.
  in_progress: ['confirmed', 'failed', 'needs_review', 'ready'],
  needs_review: ['confirmed', 'failed', 'ready'],
  confirmed: [],
  failed: [],
  superseded: [],
};

export class InvalidTransitionError extends Error {
  constructor(
    readonly from: OperationStatus,
    readonly to: OperationStatus,
  ) {
    super(`Invalid operation transition ${from} -> ${to}`);
    this.name = 'InvalidTransitionError';
  }
}

export function canTransition(from: OperationStatus, to: OperationStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

export function assertTransition(from: OperationStatus, to: OperationStatus): void {
  if (!canTransition(from, to)) throw new InvalidTransitionError(from, to);
}

/** Superseded operations are history; the job shows its active revision instead. */
export type VisibleOperationStatus = Exclude<OperationStatus, 'superseded'>;

export function toDisplayStatus(
  status: VisibleOperationStatus,
  dispatchAtUtc: Date,
  now: Date,
): DisplayStatus {
  switch (status) {
    case 'ready':
      return dispatchAtUtc > now ? 'scheduled' : 'queued';
    case 'in_progress':
      return 'confirming';
    case 'confirmed':
      return 'published';
    case 'needs_review':
      return 'needs_action';
    case 'failed':
      return 'error';
  }
}
