import { resolveOwnerId } from '../game/rules';
import type { DisplayMode, F4TUser, NetMessage } from '../game/types';

export const F4T_PARENT_ORIGIN = 'https://www.free4talk.com';

class Free4TalkSDK {
  private readySent = false;
  private initialized = false;
  public inFree4Talk = false;
  public hasParticipantList = false;
  public me: F4TUser | null = null;
  public participants: F4TUser[] = [];
  public displayMode: DisplayMode = 'NORMAL';

  private updateListeners = new Set<() => void>();
  private messageListeners = new Set<(fromId: string, payload: NetMessage) => void>();

  public subscribe(
    onUpdate: () => void,
    onMessage: (fromId: string, payload: NetMessage) => void
  ): () => void {
    this.updateListeners.add(onUpdate);
    this.messageListeners.add(onMessage);
    this.initOnce();
    return () => {
      this.updateListeners.delete(onUpdate);
      this.messageListeners.delete(onMessage);
    };
  }

  private emitUpdate() {
    this.updateListeners.forEach((fn) => fn());
  }

  private initOnce() {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;

    window.addEventListener('message', (event: MessageEvent) => {
      if (event.origin !== F4T_PARENT_ORIGIN) {
        return;
      }
      const data = event.data;
      if (!data || typeof data !== 'object') return;

      if (data.cmd === 'ME' && data.data?.id) {
        this.inFree4Talk = true;
        this.me = { id: String(data.data.id), role: data.data.role };
        this.emitUpdate();
      } else if (data.cmd === 'PARTICIPANT_LIST' && Array.isArray(data.data)) {
        this.inFree4Talk = true;
        this.hasParticipantList = true;
        this.participants = data.data
          .filter((u: unknown) => u && typeof u === 'object' && 'id' in u)
          .map((u: Record<string, unknown>) => ({
            id: String(u.id),
            role: typeof u.role === 'string' ? u.role : undefined,
          }));
        this.emitUpdate();
      } else if (data.cmd === 'DISPLAY_MODE') {
        const mode = String(data.data || '').toUpperCase();
        if (mode === 'MINIMIZED' || mode === 'NORMAL') {
          this.displayMode = mode as DisplayMode;
          this.emitUpdate();
        }
      } else if (data.cmd === 'MESSAGE' && data.data) {
        const fromId = String(
          data.from || data.fromId || data.sender || data.data.from || ''
        );
        const rawPayload = data.data.payload ?? data.data;
        if (rawPayload && typeof rawPayload === 'object' && 'type' in rawPayload) {
          this.messageListeners.forEach((fn) =>
            fn(fromId, rawPayload as NetMessage)
          );
        }
      }
    });

    // Send READY exactly once when embedded inside an iframe parent window.
    if (!this.readySent && window.parent && window.parent !== window) {
      this.readySent = true;
      window.parent.postMessage({ cmd: 'READY' }, F4T_PARENT_ORIGIN);
    }
  }

  public getOwnerId(): string | null {
    return resolveOwnerId(
      this.inFree4Talk,
      this.me,
      this.participants,
      this.hasParticipantList
    );
  }

  public isHost(): boolean {
    if (!this.inFree4Talk) return true;
    if (!this.me) return false;
    if (this.me.role === 'OWNER') return true;
    const ownerId = this.getOwnerId();
    return ownerId !== null && ownerId === this.me.id;
  }

  public sendTo(
    targetId: string,
    payload: NetMessage,
    protocol: 'TCP' | 'UDP' = 'TCP'
  ) {
    if (
      !this.inFree4Talk ||
      !this.me ||
      !targetId ||
      targetId === this.me.id ||
      targetId.startsWith('bot-')
    ) {
      return;
    }
    window.parent.postMessage(
      { cmd: 'MESSAGE', protocol, to: targetId, data: payload },
      F4T_PARENT_ORIGIN
    );
  }

  public broadcast(payload: NetMessage, protocol: 'TCP' | 'UDP' = 'TCP') {
    if (!this.inFree4Talk || !this.me) return;
    for (const p of this.participants) {
      if (p.id !== this.me.id) {
        this.sendTo(p.id, payload, protocol);
      }
    }
  }

  public getAvatarUrl(userId: string): string {
    const params = new URLSearchParams({
      id: userId,
      type: 'avatar',
      width: '100%',
      height: '100%',
    });
    return `${F4T_PARENT_ORIGIN}/external-app-client.html?${params.toString()}`;
  }

  public getNameUrl(
    userId: string,
    opts: Record<string, string> = {}
  ): string {
    const params = new URLSearchParams({
      id: userId,
      type: 'name',
      width: '100%',
      height: '100%',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      fontFamily:
        "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif",
      fontSize: '13px',
      fontWeight: '700',
      lineHeight: '18px',
      color: '#F7F3E9',
      ...opts,
    });
    return `${F4T_PARENT_ORIGIN}/external-app-client.html?${params.toString()}`;
  }
}

export const f4tSdk = new Free4TalkSDK();
