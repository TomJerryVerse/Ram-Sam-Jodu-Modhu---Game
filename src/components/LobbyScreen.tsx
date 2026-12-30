import { BookOpen, Bot, LogOut, Play, UserMinus, Volume2, VolumeX } from 'lucide-react';
import { TEMPO_PRESETS, formatModeLabel, getSeatAccent } from '../game/rules';
import type { GameMode, RoomState, TempoKey } from '../game/types';
import { F4TAvatar, F4TName } from './F4TIdentity';

interface LobbyScreenProps {
  room: RoomState;
  inFree4Talk: boolean;
  isHost: boolean;
  myUserId: string;
  muted: boolean;
  onToggleMute: () => void;
  onOpenRules: () => void;
  onUpdateConfig: (patch: {
    maxPlayers?: number;
    mode?: GameMode;
    tempo?: TempoKey;
  }) => void;
  onFillBots: () => void;
  onClearBots: () => void;
  onKick: (userId: string) => void;
  onStartGame: () => void;
  onLeave: () => void;
}

export function LobbyScreen({
  room,
  inFree4Talk,
  isHost,
  myUserId,
  muted,
  onToggleMute,
  onOpenRules,
  onUpdateConfig,
  onFillBots,
  onClearBots,
  onKick,
  onStartGame,
  onLeave,
}: LobbyScreenProps) {
  const occupiedCount = room.seats.filter((s) => s.userId !== null).length;
  const hasBots = room.seats.some((s) => s.isBot);
  const canStart = occupiedCount >= 2;

  return (
    <div className="safe-shell landscape-compact-shell flex h-full w-full flex-col items-center overflow-hidden">
      <div className="flex h-full w-full max-w-[920px] flex-col gap-3">
        {/* Top bar */}
        <header className="flex items-center justify-between gap-2 rounded-xl border border-[#245e51] bg-[#10382e] px-3 py-2">
          <div className="font-f4t inline-flex min-w-0 items-center gap-1.5 text-[14px] font-bold leading-[20px] text-[#F7F3E9]">
            <span className="inline-flex h-[20px] shrink-0 items-center whitespace-nowrap leading-[20px]">
              Lobby by
            </span>
            <F4TName
              userId={room.hostId}
              fallback="Host"
              inFree4Talk={inFree4Talk}
              widthClass="w-[90px]"
              heightPx={20}
              fontSize={14}
              fontWeight={800}
              color="#F2B929"
              align="left"
            />
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenRules}
              className="flex min-h-[40px] items-center gap-1 whitespace-nowrap rounded-lg border border-[#F2B929]/70 bg-[#1a3c2f] px-2.5 text-xs font-extrabold text-[#F2B929] hover:bg-[#245240]"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Rules!</span>
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute beat audio' : 'Mute beat audio'}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#245e51] bg-[#0a2721] text-[#F7F3E9] hover:bg-[#17483d]"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onLeave}
              className="flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#245e51] bg-[#0a2721] px-3 text-xs font-bold text-[#F7F3E9] hover:bg-[#3c1f21]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Leave
            </button>
          </div>
        </header>

        {/* Scrollable lobby body */}
        <div className="rsjm-scroll flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pb-2">
          {/* Owner settings bar */}
          {isHost ? (
            <section className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#245e51] bg-[#0d2f27] p-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 rounded-lg bg-[#08201b] p-0.5">
                  {[2, 3, 4, 5, 6].map((n) => (
                    <button
                      type="button"
                      key={n}
                      onClick={() => onUpdateConfig({ maxPlayers: n })}
                      aria-label={`${n} Seats`}
                      className={`tabular-nums min-h-[36px] min-w-[34px] whitespace-nowrap rounded-md px-2 text-xs font-bold transition-colors ${
                        room.config.maxPlayers === n
                          ? 'bg-[#1f5d4e] text-[#F7F3E9]'
                          : 'text-[#b7cdc5] hover:text-[#F7F3E9]'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                  <span className="px-1.5 text-[11px] font-semibold text-[#b7cdc5]">
                    Seats
                  </span>
                </div>

                <div className="flex items-center gap-1 rounded-lg bg-[#08201b] p-0.5">
                  <button
                    type="button"
                    onClick={() => onUpdateConfig({ mode: 'RHYTHM' })}
                    className={`min-h-[36px] whitespace-nowrap rounded-md px-2 text-xs font-bold transition-colors ${
                      room.config.mode === 'RHYTHM'
                        ? 'bg-[#F2B929] text-[#17191c]'
                        : 'text-[#b7cdc5] hover:text-[#F7F3E9]'
                    }`}
                  >
                    Rhythm
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateConfig({ mode: 'CLASSIC_CHIT' })}
                    className={`min-h-[36px] whitespace-nowrap rounded-md px-2 text-xs font-bold transition-colors ${
                      room.config.mode === 'CLASSIC_CHIT'
                        ? 'bg-[#F2B929] text-[#17191c]'
                        : 'text-[#b7cdc5] hover:text-[#F7F3E9]'
                    }`}
                  >
                    Classic Chits
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateConfig({ mode: 'CHIT' })}
                    className={`min-h-[36px] whitespace-nowrap rounded-md px-2 text-xs font-bold transition-colors ${
                      room.config.mode === 'CHIT'
                        ? 'bg-[#F2B929] text-[#17191c]'
                        : 'text-[#b7cdc5] hover:text-[#F7F3E9]'
                    }`}
                  >
                    Mystery
                  </button>
                </div>

                <div className="flex items-center gap-1 rounded-lg bg-[#08201b] p-0.5">
                  {(['relaxed', 'classic', 'fast'] as TempoKey[]).map((key) => (
                    <button
                      type="button"
                      key={key}
                      onClick={() => onUpdateConfig({ tempo: key })}
                      className={`min-h-[36px] whitespace-nowrap rounded-md px-2.5 text-xs font-bold transition-colors ${
                        room.config.tempo === key
                          ? 'bg-[#1f5d4e] text-[#F7F3E9]'
                          : 'text-[#b7cdc5] hover:text-[#F7F3E9]'
                      }`}
                    >
                      {TEMPO_PRESETS[key].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {occupiedCount < room.config.maxPlayers && (
                  <button
                    type="button"
                    onClick={onFillBots}
                    className="flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#245e51] bg-[#0a2721] px-3 text-xs font-bold text-[#F7F3E9] hover:bg-[#17483d]"
                  >
                    <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                    Fill Bots
                  </button>
                )}
                {hasBots && (
                  <button
                    type="button"
                    onClick={onClearBots}
                    className="min-h-[38px] whitespace-nowrap rounded-lg border border-[#245e51] bg-[#0a2721] px-3 text-xs font-semibold text-[#b7cdc5] hover:text-[#F7F3E9]"
                  >
                    Clear Bots
                  </button>
                )}
              </div>
            </section>
          ) : (
            <div className="flex items-center justify-between rounded-xl border border-[#245e51] bg-[#0d2f27] px-3.5 py-2.5 text-xs text-[#b7cdc5]">
              <span>
                {formatModeLabel(room.config.mode)}
                {' · '}
                {TEMPO_PRESETS[room.config.tempo].label} ({TEMPO_PRESETS[room.config.tempo].hint})
              </span>
              <span className="font-semibold text-[#F2B929]">Waiting for host...</span>
            </div>
          )}

          {/* Seats grid */}
          <section
            aria-label="Table seats"
            className={`grid gap-2.5 ${
              room.config.maxPlayers === 2
                ? 'grid-cols-2'
                : room.config.maxPlayers === 3
                  ? 'grid-cols-2 sm:grid-cols-3'
                  : room.config.maxPlayers === 4
                    ? 'grid-cols-2 sm:grid-cols-4'
                    : 'grid-cols-2 sm:grid-cols-3'
            }`}
          >
            {room.seats.map((seat) => {
              const accent = getSeatAccent(seat.seatIndex);
              const isMe = seat.userId === myUserId;
              const isSeatHost = seat.userId === room.hostId;
              return (
                <div
                  key={seat.seatIndex}
                  className="flex min-w-0 flex-col justify-between gap-2 rounded-xl border p-3"
                  style={{
                    backgroundColor: seat.userId ? '#10382e' : '#0a251f',
                    borderColor: seat.userId ? accent : '#1d4d42',
                  }}
                >
                  <div className="flex items-start justify-between gap-1">
                    <div>
                      <div
                        className="text-sm font-extrabold leading-tight"
                        style={{ color: seat.userId ? '#F7F3E9' : '#6f9489' }}
                      >
                        {seat.folkName}{' '}
                        <span className="text-xs font-semibold opacity-80">
                          {seat.folkBn}
                        </span>
                      </div>
                      <div className="tabular-nums text-[11px] font-medium text-[#b7cdc5]">
                        Seat {seat.seatIndex + 1}
                        {isSeatHost ? ' · Host' : isMe ? ' · You' : seat.isBot ? ' · Bot' : ''}
                      </div>
                    </div>
                    {isHost && seat.userId && seat.userId !== myUserId && (
                      <button
                        type="button"
                        onClick={() => onKick(seat.userId!)}
                        aria-label={`Kick ${seat.folkName}`}
                        title="Remove for 30s"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#5c2c2e] bg-[#361b1d] text-[#ff9b96] transition-colors hover:bg-[#4e2427]"
                      >
                        <UserMinus className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex min-w-0 items-center gap-2 pt-1">
                    <F4TAvatar
                      userId={seat.userId}
                      folkName={seat.folkName}
                      accent={accent}
                      isBot={seat.isBot}
                      inFree4Talk={inFree4Talk}
                      sizeClass="h-9 w-9"
                    />
                    {seat.userId ? (
                      <F4TName
                        userId={seat.userId}
                        fallback={seat.isBot ? `${seat.folkName} Bot` : isMe ? 'You' : seat.folkName}
                        inFree4Talk={inFree4Talk}
                        isBot={seat.isBot}
                        widthClass="w-[82px]"
                        fontSize={12}
                        fontWeight={700}
                        color="#F7F3E9"
                      />
                    ) : (
                      <span className="text-xs font-medium text-[#6f9489]">Open seat</span>
                    )}
                  </div>
                </div>
              );
            })}
          </section>

          {/* Spectators list */}
          {room.spectators.length > 0 && (
            <section className="rounded-xl border border-[#245e51] bg-[#0d2f27] p-3">
              <div className="mb-2 text-xs font-bold text-[#b7cdc5]">
                Spectators ({room.spectators.length})
              </div>
              <div className="flex flex-wrap gap-2">
                {room.spectators.map((sp) => (
                  <div
                    key={sp.userId}
                    className="flex items-center gap-2 rounded-lg bg-[#08201b] px-2.5 py-1.5"
                  >
                    <F4TName
                      userId={sp.userId}
                      fallback="Spectator"
                      inFree4Talk={inFree4Talk}
                      widthClass="w-[80px]"
                      fontSize={12}
                      fontWeight={600}
                      color="#F7F3E9"
                    />
                    {isHost && sp.userId !== myUserId && (
                      <button
                        type="button"
                        onClick={() => onKick(sp.userId)}
                        aria-label="Kick spectator"
                        className="flex h-7 w-7 items-center justify-center rounded-md bg-[#361b1d] text-[#ff9b96] hover:bg-[#4e2427]"
                      >
                        <UserMinus className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sticky bottom CTA */}
        <footer className="flex items-center justify-between gap-3 pt-1">
          <div className="tabular-nums text-xs font-semibold text-[#b7cdc5]">
            {occupiedCount}/{room.config.maxPlayers} ready
            {!canStart && ' · Need at least 2 players'}
          </div>
          {isHost && (
            <button
              type="button"
              data-start="true"
              disabled={!canStart}
              onClick={onStartGame}
              className="flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#F2B929] px-6 py-2.5 text-sm font-extrabold text-[#17191c] transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              Start Game
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
