import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { BackendHealth } from '../../../shared/ipc.js';

const POLL_MS = 15_000;

const Ctx = createContext<{ state: BackendHealth | null; refresh(): void } | null>(null);

export function BackendHealthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BackendHealth | null>(null);
  const refresh = useCallback(() => {
    void window.channelCue.backend.health().then(setState);
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, POLL_MS);
    return () => clearInterval(id);
  }, [refresh]);

  return <Ctx.Provider value={{ state, refresh }}>{children}</Ctx.Provider>;
}

export function useBackendHealth() {
  const value = useContext(Ctx);
  if (!value) throw new Error('useBackendHealth needs BackendHealthProvider');
  return value;
}

/** One sentence and a pill tone (mock classes) describing the backend. */
export function describeHealth(state: BackendHealth | null): { label: string; tone: string } {
  if (!state) return { label: 'Đang kiểm tra backend', tone: 'c-queued' };
  if (!state.reachable) return { label: 'Không kết nối được backend', tone: 'c-fix' };
  if (state.health.db !== 'up') return { label: 'Cơ sở dữ liệu không phản hồi', tone: 'c-fix' };
  return { label: 'Backend đang chạy', tone: 'c-published' };
}
