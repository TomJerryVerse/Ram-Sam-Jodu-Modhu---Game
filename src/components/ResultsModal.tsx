import { RotateCcw, Trophy, Users } from 'lucide-react';
import {
  formatEliminationReason,
  formatModeLabel,
  getLocalizedChit,
  getSeatAccent,
} from '../game/rules';
import type { RoomState } from '../game/types';
import { F4TAvatar, F4TName } from './F4TIdentity';

interface ResultsModalProps {
  room: RoomState;
  inFree4Talk: boolean;
  isHost: boolean;
  contentLang: 'bn' | 'en';
  onPlayAgain: () => void;
  onReturnLobby: () => void;
  onExitTitle: () => void;
}

export function ResultsModal({
  room,
  inFree4Talk,
  isHost,
  contentLang,
  onPlayAgain,
  onReturnLobby,
  onExitTitle,
}: ResultsModalProps) {
  const winner =
    room.winnerSeatIndex !== null ? room.seats[room.winnerSeatIndex] : null;
  const activeSeats = room.seats.filter((s) => s.userId !== null);
  const sorted = [...activeSeats].sort((a, b) => {
    if (a.alive !== b.alive) return a.alive ? -1 : 1;
    if (a.score !== b.score) return b.score - a.score;
    return (b.eliminatedAt ?? 0) - (a.eliminatedAt ?? 0);
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04120f]/80 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Round Results"
    >
      <div className="animate-card-reveal landscape-modal-pad rsjm-scroll max-h-[88dvh] w-full max-w-[460px] overflow-y-auto rounded-2xl border-2 border-[#F2B929] bg-[#10382e] p-5 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-[#F2B929] text-[#17191c]">
            <Trophy className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-extrabold tracking-tight text-[#F7F3E9]">
            {winner
              ? `${winner.folkName} (${winner.folkBn}) Wins Round ${room.roundNumber}`
              : `Round ${room.roundNumber} · Tie (No Winner)`}
          </h2>

          {winner && (
            <div className="mt-3 flex items-center gap-2.5 rounded-xl bg-[#0a2721] px-3.5 py-2">
              <F4TAvatar
                userId={winner.userId}
                folkName={winner.folkName}
                accent={getSeatAccent(winner.seatIndex)}
                isBot={winner.isBot}
                inFree4Talk={inFree4Talk}
                sizeClass="h-10 w-10"
              />
              <div className="flex flex-col items-start">
                <F4TName
                  userId={winner.userId}
                  fallback={winner.isBot ? `${winner.folkName} (Bot)` : winner.folkName}
                  inFree4Talk={inFree4Talk}
                  isBot={winner.isBot}
                  widthClass="w-[140px]"
                  fontSize={14}
                  fontWeight={800}
                  color="#F2B929"
                />
                <span className="font-f4t text-xs text-[#b7cdc5]">
                  Seat {winner.seatIndex + 1} · {winner.folkName} ({winner.folkBn})
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Summary metrics */}
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-[#0a2721] p-2.5">
            <div className="tabular-nums text-lg font-extrabold text-[#F2B929]">
              {room.rallyCount}
            </div>
            <div className="text-[11px] font-semibold text-[#b7cdc5]">
              {room.config.mode === 'CLASSIC_CHIT' ? 'Passes' : 'Rally'}
            </div>
          </div>
          <div className="rounded-xl bg-[#0a2721] p-2.5">
            <div className="tabular-nums text-lg font-extrabold text-[#3AD28A]">
              {room.bestRally}
            </div>
            <div className="text-[11px] font-semibold text-[#b7cdc5]">
              {room.config.mode === 'CLASSIC_CHIT' ? 'Best' : 'Best Rally'}
            </div>
          </div>
          <div className="rounded-xl bg-[#0a2721] p-2.5">
            <div className="tabular-nums text-sm font-extrabold text-[#F7F3E9] sm:text-base">
              {formatModeLabel(room.config.mode, true)}
            </div>
            <div className="text-[11px] font-semibold text-[#b7cdc5]">Mode</div>
          </div>
        </div>

        {/* Standings */}
        <div className="mt-4 space-y-1.5">
          {sorted.map((seat, idx) => (
            <div
              key={seat.seatIndex}
              className="flex items-center justify-between gap-2 rounded-xl bg-[#0a2721] px-3 py-2"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span className="tabular-nums w-4 text-xs font-bold text-[#b7cdc5]">
                  {idx + 1}.
                </span>
                <F4TAvatar
                  userId={seat.userId}
                  folkName={seat.folkName}
                  accent={getSeatAccent(seat.seatIndex)}
                  isBot={seat.isBot}
                  inFree4Talk={inFree4Talk}
                  sizeClass="h-8 w-8"
                />
                <div className="flex min-w-0 flex-col">
                  <F4TName
                    userId={seat.userId}
                    fallback={seat.isBot ? `${seat.folkName} (Bot)` : seat.folkName}
                    inFree4Talk={inFree4Talk}
                    isBot={seat.isBot}
                    widthClass="w-[105px]"
                    fontSize={13}
                    fontWeight={700}
                    color="#F7F3E9"
                  />
                  <span className="truncate text-[11px] text-[#b7cdc5]">
                    {seat.alive
                      ? 'Winner'
                      : formatEliminationReason(seat.eliminatedReason)}
                    {room.chitsRevealed && seat.revealedChit
                      ? ` · ${contentLang === 'bn' ? 'চিরকুট' : 'Chit'}: ${getLocalizedChit(seat.revealedChit, contentLang).title}`
                      : ''}
                  </span>
                </div>
              </div>
              <span className="tabular-nums shrink-0 text-xs font-bold text-[#F2B929]">
                {seat.score} W
              </span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          {isHost ? (
            <>
              <button
                type="button"
                data-start="true"
                onClick={onPlayAgain}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#F2B929] px-4 py-2.5 text-sm font-extrabold text-[#17191c] transition-opacity hover:opacity-95"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Rematch
              </button>
              <button
                type="button"
                onClick={onReturnLobby}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#245e51] bg-[#0a2721] px-4 py-2.5 text-sm font-bold text-[#F7F3E9] transition-colors hover:bg-[#17483d]"
              >
                <Users className="h-4 w-4" aria-hidden="true" />
                Back to Lobby
              </button>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center rounded-xl bg-[#0a2721] px-4 py-3 text-sm font-semibold text-[#b7cdc5]">
              Waiting for host to start rematch...
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onExitTitle}
          className="mt-2 min-h-[40px] w-full rounded-xl text-xs font-semibold text-[#b7cdc5] transition-colors hover:text-[#F7F3E9]"
        >
          Back to Title
        </button>
      </div>
    </div>
  );
}
