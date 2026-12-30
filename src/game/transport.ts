import { isStaleRoom } from './rules';
import type { NetMessage, RoomState } from './types';

const CHANNEL_NAME = 'rsjm_local_room_v1';
const STORAGE_KEY = 'rsjm_local_lobby_state_v1';
const SESSION_USER_KEY = 'rsjm_local_user_id_v1';

/**
 * Generates or restores a random local session token (no personal data or user input).
 */
export function getLocalUserId(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_USER_KEY);
    if (existing) return existing;
    const id = `guest-${Math.random().toString(36).slice(2, 8)}`;
    window.sessionStorage.setItem(SESSION_USER_KEY, id);
    return id;
  } catch {
    return `guest-${Math.random().toString(36).slice(2, 8)}`;
  }
}

export function loadStoredLocalRoom(now: number = Date.now()): RoomState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RoomState;
    if (!parsed || typeof parsed !== 'object' || !parsed.roomId) return null;
    if (isStaleRoom(parsed.updatedAt || 0, now)) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function persistLocalRoom(room: RoomState | null) {
  try {
    if (!room) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(room));
    }
  } catch {
    // Ignore storage quota issues in restricted iframes.
  }
}

export interface LocalEnvelope {
  fromId: string;
  toId: string | '*';
  payload: NetMessage;
}

class LocalRoomBus {
  private channel: BroadcastChannel | null = null;
  private listeners = new Set<(env: LocalEnvelope) => void>();

  private ensureChannel() {
    if (this.channel || typeof BroadcastChannel === 'undefined') return;
    try {
      this.channel = new BroadcastChannel(CHANNEL_NAME);
      this.channel.onmessage = (event: MessageEvent) => {
        const env = event.data as LocalEnvelope;
        if (env && env.payload && typeof env.payload === 'object') {
          this.listeners.forEach((fn) => fn(env));
        }
      };
    } catch {
      this.channel = null;
    }
  }

  public subscribe(listener: (env: LocalEnvelope) => void): () => void {
    this.ensureChannel();
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public send(fromId: string, toId: string | '*', payload: NetMessage) {
    this.ensureChannel();
    if (!this.channel) return;
    try {
      this.channel.postMessage({ fromId, toId, payload } satisfies LocalEnvelope);
    } catch {
      // Ignore closed channel errors.
    }
  }
}

export const localRoomBus = new LocalRoomBus();
