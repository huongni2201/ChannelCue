import { z } from 'zod';

export const Platform = z.enum(['facebook', 'youtube', 'tiktok']);
export type Platform = z.infer<typeof Platform>;

export const PLATFORM_LABEL: Record<Platform, string> = {
  facebook: 'Facebook',
  youtube: 'YouTube',
  tiktok: 'TikTok',
};

/** How a target is published (ADR-0005). Stored on `targets.delivery`. */
export const DeliveryMethod = z.enum(['api', 'n8n', 'browser', 'handoff']);
export type DeliveryMethod = z.infer<typeof DeliveryMethod>;

export const PublishMode = z.enum(['now', 'scheduled']);
export type PublishMode = z.infer<typeof PublishMode>;

/** Internal operation state owned by the backend (ADR-0006). Transitions live in jobs/domain. */
export const OperationStatus = z.enum([
  'ready',
  'in_progress',
  'confirmed',
  'needs_review',
  'failed',
  'superseded',
]);
export type OperationStatus = z.infer<typeof OperationStatus>;

/** What Sheet and desktop show. Derived from internal state, never stored. */
export const DisplayStatus = z.enum([
  'awaiting_approval',
  'rewriting',
  'queued',
  'scheduled',
  'confirming',
  'published',
  'needs_action',
  'error',
]);
export type DisplayStatus = z.infer<typeof DisplayStatus>;

export const DISPLAY_STATUS_LABEL: Record<DisplayStatus, string> = {
  awaiting_approval: 'Chờ duyệt',
  rewriting: 'Đang viết lại',
  queued: 'Chờ gửi',
  scheduled: 'Hẹn trong app',
  confirming: 'Đang xác nhận',
  published: 'Đã đăng',
  needs_action: 'Chờ thao tác',
  error: 'Lỗi',
};
