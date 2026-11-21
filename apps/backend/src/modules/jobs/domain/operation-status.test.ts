import { OperationStatus } from '@channelcue/contracts';
import { describe, expect, it } from 'vitest';
import {
  assertTransition,
  canTransition,
  InvalidTransitionError,
  toDisplayStatus,
} from './operation-status.js';

describe('operation transitions', () => {
  it('lets a worker claim a ready operation', () => {
    expect(canTransition('ready', 'in_progress')).toBe(true);
  });

  it('never re-sends from needs_review without an operator decision path', () => {
    expect(canTransition('needs_review', 'in_progress')).toBe(false);
  });

  it.each(['confirmed', 'failed', 'superseded'] as const)('%s is terminal', (from) => {
    for (const to of OperationStatus.options) expect(canTransition(from, to)).toBe(false);
  });

  it('throws a named error on an invalid move', () => {
    expect(() => assertTransition('ready', 'confirmed')).toThrow(InvalidTransitionError);
  });
});

describe('toDisplayStatus', () => {
  const now = new Date('2026-11-21T03:00:00Z');

  it('shows a future ready operation as scheduled in app', () => {
    expect(toDisplayStatus('ready', new Date('2026-11-21T04:00:00Z'), now)).toBe('scheduled');
  });

  it('shows a due ready operation as queued', () => {
    expect(toDisplayStatus('ready', now, now)).toBe('queued');
  });

  it('maps the remaining states', () => {
    expect(toDisplayStatus('in_progress', now, now)).toBe('confirming');
    expect(toDisplayStatus('confirmed', now, now)).toBe('published');
    expect(toDisplayStatus('needs_review', now, now)).toBe('needs_action');
    expect(toDisplayStatus('failed', now, now)).toBe('error');
  });
});
