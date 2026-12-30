import { useState } from 'react';
import { BookOpen, Volume2, VolumeX, Play, Plus, Users, Bot, Clock } from 'lucide-react';
import { TEMPO_PRESETS, formatModeLabel, getKickRemainingSec } from '../game/rules';
import type { GameMode, RoomState, TempoKey } from '../game/types';
import { F4TName } from './F4TIdentity';
import { TitleEmblem } from './TitleEmblem';

interface TitleScreenProps {
  inFree4Talk: boolean;
  isHost: boolean;
  hasParticipantList: boolean;
  myUserId: string;
  liveLobby: RoomState | null;
  muted: boolean;
  nowMs: number;
  selectedMode: GameMode;
  selectedTempo: TempoKey;
  onChangeMode: (mode: GameMode) => void;
  onChangeTempo: (tempo: TempoKey) => void;
  onToggleMute: () => void;
  onOpenRules: () => void;
  onCreateRoom: () => void;
  onJoinRoom: () => void;
  onStartSolo: () => void;
}

export function TitleScreen({
  inFree4Talk,
  isHost,
  hasParticipantList,
  myUserId,
  liveLobby,
  muted,
  nowMs,
  selectedMode,
  selectedTempo,
  onChangeMode,
  onChangeTempo,
  onToggleMute,
  onOpenRules,
  onCreateRoom,
  onJoinRoom,
  onStartSolo,
}: TitleScreenProps) {
  const [activeTab, setActiveTab] = useState<'room' | 'solo'>('room');

  const kickSec = liveLobby
    ? getKickRemainingSec(liveLobby.kickCooldowns, myUserId, nowMs)
    : 0;
  const seatedCount = liveLobby
    ? liveLobby.seats.filter((s) => s.userId !== null).length
    : 0;

  // Inside Free4Talk, Guests strictly wait or join (never see Create Room / Solo vs Bots).
  const isF4TGuest = inFree4Talk && !isHost;

  return (
    <div className="safe-shell landscape-compact-shell relative flex h-full w-full flex-col items-center justify-between overflow-hidden">
      {/* Subtle Bengali Alpana courtyard ring ornament */}
      <svg
        viewBox="0 0 800 600"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid slice"
      >
        <circle cx="400" cy="300" r="245" fill="none" stroke="#F2B929" strokeWidth="1" strokeDasharray="8 10" />
        <circle cx="400" cy="300" r="195" fill="none" stroke="#3AD28A" strokeWidth="1" />
        <circle cx="400" cy="300" r="305" fill="none" stroke="#F2B929" strokeWidth="0.8" strokeOpacity="0.5" />
      </svg>

      {/* Compact top-right utility control (zero website nav bar) */}
      <div className="relative z-10 flex w-full max-w-[920px] items-center justify-between">
        <span className="font-f4t text-xs font-semibold text-[#b7cdc5]">
          {inFree4Talk
            ? isHost
              ? 'Voice Room Host'
              : hasParticipantList
                ? 'Voice Room Guest'
                : 'Connecting...'
            : 'Bengali Folk Rhythm Game'}
        </span>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenRules}
            className="flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#F2B929]/70 bg-[#1a3c2f] px-3 text-xs font-extrabold text-[#F2B929] transition-colors hover:bg-[#245240]"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Rules!
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute beat audio' : 'Mute beat audio'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#245e51] bg-[#0d2f27] text-[#f7f3e9] transition-colors hover:bg-[#16473b]"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Center Stage */}
      <main className="landscape-title-stack flex w-full max-w-[460px] flex-1 flex-col items-center justify-center gap-5 py-2">
        <TitleEmblem />

        {isF4TGuest ? (
          <div className="w-full rounded-2xl border border-[#245e51] bg-[#10382e] p-5 text-center shadow-xl">
            {liveLobby ? (
              <div className="flex flex-col items-center gap-3">
                <div className="font-f4t inline-flex items-center justify-center gap-1.5 text-[14px] font-bold leading-[20px] text-[#f7f3e9]">
                  <span className="inline-flex h-[20px] items-center leading-[20px]">
                    Lobby by
                  </span>
                  <F4TName
                    userId={liveLobby.hostId}
                    fallback="Host"
                    inFree4Talk={inFree4Talk}
                    widthClass="w-[96px]"
                    heightPx={20}
                    fontSize={14}
                    fontWeight={800}
                    color="#F2B929"
                    align="left"
                  />
                </div>
                <p className="font-f4t text-xs text-[#b7cdc5]">
                  {formatModeLabel(liveLobby.config.mode)}
                  {' · '}
                  {seatedCount}/{liveLobby.config.maxPlayers} seated
                  {' · '}
                  {TEMPO_PRESETS[liveLobby.config.tempo].hint}
                </p>
                <button
                  type="button"
                  disabled={kickSec > 0}
                  onClick={onJoinRoom}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#F2B929] px-5 py-2.5 text-sm font-extrabold text-[#17191c] transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:bg-[#2a4a42] disabled:text-[#b7cdc5]"
                >
                  {kickSec > 0 ? (
                    <>
                      <Clock className="h-4 w-4" aria-hidden="true" />
                      <span className="tabular-nums">Rejoin in {kickSec}s</span>
                    </>
                  ) : (
                    <>
                      <Users className="h-4 w-4" aria-hidden="true" />
                      Join Room
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 py-2">
                <Users className="h-6 w-6 text-[#F2B929]" aria-hidden="true" />
                <p className="text-sm font-bold text-[#f7f3e9]">
                  Waiting for room...
                </p>
                <p className="max-w-[280px] text-xs text-[#b7cdc5]">
                  The Room Owner can open the lobby to start Ram Sam Jodu Modhu together.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="w-full rounded-2xl border border-[#245e51] bg-[#10382e] p-4 shadow-xl sm:p-5">
            {/* Segmented Mode Tabs */}
            <div
              role="tablist"
              aria-label="Play mode"
              className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-[#08201b] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'room'}
                onClick={() => setActiveTab('room')}
                className={`flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-bold transition-colors ${
                  activeTab === 'room'
                    ? 'bg-[#1a5244] text-[#F7F3E9]'
                    : 'text-[#b7cdc5] hover:text-[#F7F3E9]'
                }`}
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                Friends Room
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'solo'}
                onClick={() => setActiveTab('solo')}
                className={`flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-bold transition-colors ${
                  activeTab === 'solo'
                    ? 'bg-[#1a5244] text-[#F7F3E9]'
                    : 'text-[#b7cdc5] hover:text-[#F7F3E9]'
                }`}
              >
                <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                Solo vs Bots
              </button>
            </div>

            {/* Game style & beat tempo */}
            <div className="mb-4 space-y-2.5">
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[#b7cdc5]">Game Style</span>
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#08201b] p-0.5">
                  <button
                    type="button"
                    onClick={() => onChangeMode('RHYTHM')}
                    className={`min-h-[36px] whitespace-nowrap rounded-md px-1.5 text-[11px] font-bold transition-colors sm:text-xs ${
                      selectedMode === 'RHYTHM'
                        ? 'bg-[#F2B929] text-[#17191c]'
                        : 'text-[#b7cdc5] hover:text-[#F7F3E9]'
                    }`}
                  >
                    Rhythm
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeMode('CLASSIC_CHIT')}
                    className={`min-h-[36px] whitespace-nowrap rounded-md px-1.5 text-[11px] font-bold transition-colors sm:text-xs ${
                      selectedMode === 'CLASSIC_CHIT'
                        ? 'bg-[#F2B929] text-[#17191c]'
                        : 'text-[#b7cdc5] hover:text-[#F7F3E9]'
                    }`}
                  >
                    Classic Chits
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeMode('CHIT')}
                    className={`min-h-[36px] whitespace-nowrap rounded-md px-1.5 text-[11px] font-bold transition-colors sm:text-xs ${
                      selectedMode === 'CHIT'
                        ? 'bg-[#F2B929] text-[#17191c]'
                        : 'text-[#b7cdc5] hover:text-[#F7F3E9]'
                    }`}
                  >
                    Mystery
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#b7cdc5]">Beat Speed</span>
                <div className="flex gap-1 rounded-lg bg-[#08201b] p-0.5">
                  {(['relaxed', 'classic', 'fast'] as TempoKey[]).map((key) => (
                    <button
                      type="button"
                      key={key}
                      onClick={() => onChangeTempo(key)}
                      className={`min-h-[34px] whitespace-nowrap rounded-md px-2.5 text-xs font-bold transition-colors ${
                        selectedTempo === key
                          ? 'bg-[#1f5d4e] text-[#F7F3E9]'
                          : 'text-[#b7cdc5] hover:text-[#F7F3E9]'
                      }`}
                    >
                      {TEMPO_PRESETS[key].label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {activeTab === 'solo' ? (
              <button
                type="button"
                data-start="true"
                onClick={onStartSolo}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#F2B929] px-5 py-2.5 text-sm font-extrabold text-[#17191c] transition-opacity hover:opacity-95"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                Start Solo Match
              </button>
            ) : liveLobby && !inFree4Talk ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between rounded-xl bg-[#08201b] px-3 py-2 text-xs text-[#b7cdc5]">
                  <span>Active lobby</span>
                  <span className="tabular-nums font-bold text-[#F2B929]">
                    {seatedCount}/{liveLobby.config.maxPlayers} seated
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={kickSec > 0}
                    onClick={onJoinRoom}
                    className="flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#F2B929] px-4 py-2.5 text-sm font-extrabold text-[#17191c] transition-opacity hover:opacity-95 disabled:bg-[#2a4a42] disabled:text-[#b7cdc5]"
                  >
                    {kickSec > 0 ? `Rejoin in ${kickSec}s` : 'Join Room'}
                  </button>
                  <button
                    type="button"
                    onClick={onCreateRoom}
                    className="flex min-h-[46px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#245e51] bg-[#0a2721] px-3.5 text-xs font-bold text-[#F7F3E9] hover:bg-[#16473b]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    New
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                data-start="true"
                onClick={onCreateRoom}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#F2B929] px-5 py-2.5 text-sm font-extrabold text-[#17191c] transition-opacity hover:opacity-95"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create Room
              </button>
            )}
          </div>
        )}
      </main>

      {/* Quiet single-line control hint */}
      <footer className="landscape-hide pb-1 text-center text-xs text-[#b7cdc5]">
        Tap another seat on the beat · Keys 1–6 to pass · M to mute · No account or nickname required
      </footer>
    </div>
  );
}
