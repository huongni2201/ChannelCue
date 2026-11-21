import type { ChannelCueApi } from '../../shared/ipc.js';

declare global {
  interface Window {
    /** Exposed by the preload script; the renderer's only way to reach the main process. */
    channelCue: ChannelCueApi;
  }
}

export {};
