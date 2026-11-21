import type { HealthResponse } from '@channelcue/contracts';

/** IPC channel names shared by main and preload. The renderer only sees `window.channelCue`. */
export const IPC = {
  backendHealth: 'backend:health',
} as const;

export type BackendHealth = { baseUrl: string; checkedAt: string } & (
  | { reachable: true; health: HealthResponse }
  | { reachable: false; detail: string }
);

/** Everything the renderer may ask of the main process. Keep it narrow (ADR-0012). */
export interface ChannelCueApi {
  backend: {
    health(): Promise<BackendHealth>;
  };
}
