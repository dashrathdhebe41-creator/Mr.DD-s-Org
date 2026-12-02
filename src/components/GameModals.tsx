import { useState } from 'react';
import { Check, Copy, Link2, RotateCcw, Trophy, X } from 'lucide-react';
import { PUZZLES, formatReadableDate } from '../data/puzzles';
import type { PlayerStats, PuzzleDefinition, PuzzleSession } from '../types/game';
import {
  buildShareText,
  getSolvedCount,
  getTotalGuessesUsed,
  getTotalHintsUsed,
} from '../utils/logic';

interface ModalWrapperProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
}

function ModalWrapper({
  title,
  onClose,
  children,
  maxWidthClass = 'max-w-lg',
}: ModalWrapperProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`animate-modal-enter w-full ${maxWidthClass} rounded-2xl bg-[#13241D] border border-[#2C4A3E] text-[#FAFAF7] shadow-2xl p-6 my-auto`}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#233D32]">
          <h2 className="font-display text-2xl font-bold text-[#FAFAF7]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg text-[#B5C4BC] hover:bg-[#1E362C] hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="pt-5">{children}</div>
      </div>
    </div>
  );
}

export function HelpModal({ onClose }: { onClose: () => void }) {
  return (
    <ModalWrapper title="How to Play Chainfold" onClose={onClose}>
      <div className="space-y-5 text-sm text-[#D6E0DB] leading-relaxed">
        <p>
          Bridge the <strong className="text-white">Start Anchor</strong> and{' '}
          <strong className="text-white">End Anchor</strong> by solving four hidden link words
          across <strong className="text-white">12 total guesses</strong>.
        </p>

        <div className="rounded-xl bg-[#0D1A15] border border-[#21382E] p-4 space-y-2">
          <div className="text-xs font-mono text-[#95A99F]">Compound Bridge Rule</div>
          <p className="text-sm">
            Every adjacent pair forms a common compound word or two-word phrase:
          </p>
          <div className="font-mono text-sm text-[#6EE7B7] pt-1">
            BOOK → MARK → DOWN → TOWN → HALL → WAY
          </div>
          <div className="text-xs text-[#9BB0A5]">
            BOOKMARK · MARKDOWN · DOWNTOWN · TOWN HALL · HALLWAY
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="text-xs font-mono text-[#95A99F]">Tile Logic Feedback</div>
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-lg bg-[#15803D] text-white font-bold flex items-center justify-center relative shrink-0">
              M
              <span className="absolute top-0.5 right-1 text-[9px] font-mono">✓</span>
            </span>
            <span>Green (✓): Letter is in the exact spot.</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-lg bg-[#B45309] text-white font-bold flex items-center justify-center relative shrink-0">
              R
              <span className="absolute top-0.5 right-1 text-[9px] font-mono">◐</span>
            </span>
            <span>Amber (◐): Letter is in the word, different spot.</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-lg bg-[#3E4852] text-[#E2E8F0] font-bold flex items-center justify-center relative shrink-0">
              K
              <span className="absolute top-0.5 right-1 text-[9px] font-mono">×</span>
            </span>
            <span>Slate (×): Letter is not in this link word.</span>
          </div>
        </div>

        <div className="rounded-xl bg-[#0D1A15] border border-[#21382E] p-4 space-y-1.5">
          <div className="text-xs font-mono text-[#93C5FD]">Three-Tier Hint System</div>
          <p className="text-xs sm:text-sm text-[#C7D4CD]">
            Each link offers progressive hints without costing guesses:{' '}
            <strong className="text-white">T1 Phrase Clue</strong>,{' '}
            <strong className="text-white">T2 Reveal Tile</strong>, and{' '}
            <strong className="text-white">T3 Solve Link</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-11 rounded-lg bg-[#FAFAF7] text-[#111815] font-semibold hover:bg-white transition-colors cursor-pointer"
        >
          Back to Board
        </button>
      </div>
    </ModalWrapper>
  );
}

export function StatsModal({
  stats,
  onClose,
}: {
  stats: PlayerStats;
  onClose: () => void;
}) {
  const winRate =
    stats.gamesPlayed > 0 ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100) : 0;
  const distEntries = Object.entries(stats.guessDistribution) as Array<
    [keyof PlayerStats['guessDistribution'], number]
  >;
  const maxVal = Math.max(1, ...distEntries.map(([, val]) => val));

  return (
    <ModalWrapper title="Daily Streak Statistics" onClose={onClose}>
      <div className="space-y-6">
        <div className="grid grid-cols-4 gap-3 text-center">
          <div className="rounded-xl bg-[#0D1A15] border border-[#223B30] p-3">
            <div className="font-mono text-2xl font-bold tabular-nums text-white">
              {stats.gamesPlayed}
            </div>
            <div className="text-xs text-[#9BB0A5] mt-1">Played</div>
          </div>
          <div className="rounded-xl bg-[#0D1A15] border border-[#223B30] p-3">
            <div className="font-mono text-2xl font-bold tabular-nums text-white">{winRate}%</div>
            <div className="text-xs text-[#9BB0A5] mt-1">Win Rate</div>
          </div>
          <div className="rounded-xl bg-[#0D1A15] border border-[#223B30] p-3">
            <div className="font-mono text-2xl font-bold tabular-nums text-[#34D399]">
              {stats.currentStreak}
            </div>
            <div className="text-xs text-[#9BB0A5] mt-1">Streak</div>
          </div>
          <div className="rounded-xl bg-[#0D1A15] border border-[#223B30] p-3">
            <div className="font-mono text-2xl font-bold tabular-nums text-[#FBBF24]">
              {stats.maxStreak}
            </div>
            <div className="text-xs text-[#9BB0A5] mt-1">Best Streak</div>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs font-mono text-[#9BB0A5]">
            <span>Guess Distribution (Daily Wins)</span>
            <span className="tabular-nums">No-Hint Wins: {stats.perfectSolves}</span>
          </div>

          <div className="space-y-2">
            {distEntries.map(([bucket, count]) => {
              const pct = Math.round((count / maxVal) * 100);
              return (
                <div key={bucket} className="flex items-center gap-3 text-xs font-mono">
                  <span className="w-12 text-[#C8D4CE] tabular-nums shrink-0">{bucket}</span>
                  <div className="flex-1 h-7 rounded-md bg-[#0D1A15] border border-[#21382E] overflow-hidden flex items-center">
                    <div
                      style={{ width: count > 0 ? `${Math.max(12, pct)}%` : '0%' }}
                      className="h-full bg-[#15803D] flex items-center justify-end px-2 transition-[width] duration-200"
                    >
                      {count > 0 && (
                        <span className="text-white font-semibold tabular-nums">{count}</span>
                      )}
                    </div>
                    {count === 0 && (
                      <span className="px-2 text-[#647B70] tabular-nums">0</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-11 rounded-lg bg-[#FAFAF7] text-[#111815] font-semibold hover:bg-white transition-colors cursor-pointer"
        >
          Close
        </button>
      </div>
    </ModalWrapper>
  );
}

export function SummaryModal({
  puzzle,
  puzzleNumber,
  session,
  stats,
  onClose,
  onOpenArchive,
  onOpenStats,
}: {
  puzzle: PuzzleDefinition;
  puzzleNumber: number;
  session: PuzzleSession;
  stats: PlayerStats;
  onClose: () => void;
  onOpenArchive: () => void;
  onOpenStats: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const shareText = buildShareText(puzzle, session, stats, puzzleNumber);
  const guessesUsed = getTotalGuessesUsed(session);
  const hintsUsed = getTotalHintsUsed(session);
  const solvedCount = getSolvedCount(session);
  const isWin = session.status === 'won';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <ModalWrapper
      title={isWin ? 'Chain Completed' : 'Chain Incomplete'}
      onClose={onClose}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between text-xs font-mono text-[#9BB0A5]">
          <span>
            {session.mode === 'daily'
              ? `Daily #${puzzleNumber} · ${formatReadableDate(session.dateKey)}`
              : `Practice #${puzzle.id}`}
            {' · '}
            {puzzle.title}
          </span>
          {isWin && (
            <span className="inline-flex items-center gap-1 text-[#34D399] font-semibold">
              <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Solved</span>
            </span>
          )}
        </div>

        {/* Metrics Strip */}
        <div className="grid grid-cols-4 gap-2.5 text-center">
          <div className="rounded-xl bg-[#0D1A15] border border-[#223B30] p-2.5">
            <div className="font-mono text-xl font-bold tabular-nums text-white">
              {guessesUsed}/{session.maxGuesses}
            </div>
            <div className="text-[11px] text-[#9BB0A5] mt-0.5">Guesses</div>
          </div>
          <div className="rounded-xl bg-[#0D1A15] border border-[#223B30] p-2.5">
            <div className="font-mono text-xl font-bold tabular-nums text-white">
              {solvedCount}/4
            </div>
            <div className="text-[11px] text-[#9BB0A5] mt-0.5">Links</div>
          </div>
          <div className="rounded-xl bg-[#0D1A15] border border-[#223B30] p-2.5">
            <div className="font-mono text-xl font-bold tabular-nums text-[#93C5FD]">
              {hintsUsed}
            </div>
            <div className="text-[11px] text-[#9BB0A5] mt-0.5">Hint Tiers</div>
          </div>
          <div className="rounded-xl bg-[#0D1A15] border border-[#223B30] p-2.5">
            <div className="font-mono text-xl font-bold tabular-nums text-[#34D399]">
              {stats.currentStreak}
            </div>
            <div className="text-[11px] text-[#9BB0A5] mt-0.5">Daily Streak</div>
          </div>
        </div>

        {/* Full Solved Chain Review */}
        <div className="rounded-xl bg-[#0D1A15] border border-[#21382E] p-4 space-y-2">
          <div className="text-xs font-mono text-[#95A99F]">Complete Word Chain</div>
          <div className="flex flex-wrap items-center gap-1.5 font-display text-sm sm:text-base font-bold text-[#FAFAF7]">
            {puzzle.words.map((word, idx) => (
              <span key={idx} className="inline-flex items-center gap-1.5">
                <span
                  className={
                    idx === 0 || idx === 5
                      ? 'text-[#D8E1DC]'
                      : session.links[idx - 1].solved
                        ? 'text-[#6EE7B7]'
                        : 'text-[#FCA5A5]'
                  }
                >
                  {word}
                </span>
                {idx < 5 && (
                  <span className="text-[#4B665A] font-mono text-xs" aria-hidden="true">
                    →
                  </span>
                )}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-mono text-[#8CA398] pt-1">
            {puzzle.bridges.map((b, i) => (
              <span key={i} className="inline-flex items-center gap-1">
                <Link2 className="w-3 h-3 text-[#34D399]" aria-hidden="true" />
                <span>{b}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Spoiler-Free Share Grid Preview */}
        <div className="rounded-xl bg-[#0B1511] border border-[#233D32] p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono text-[#95A99F]">Spoiler-Free Share Grid</span>
          </div>
          <pre className="font-mono text-xs sm:text-sm leading-relaxed text-[#E7EFEA] whitespace-pre-wrap select-all">
            {shareText}
          </pre>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 min-h-11 px-5 py-2.5 rounded-lg bg-[#15803D] text-white font-semibold hover:bg-[#169345] inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399]"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied Result Grid' : 'Copy Result'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenArchive}
            className="min-h-11 px-4 py-2.5 rounded-lg border border-[#2E4D40] text-[#E2E8E4] hover:bg-[#1C332A] text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            Practice Archive
          </button>

          <button
            type="button"
            onClick={onOpenStats}
            className="min-h-11 px-4 py-2.5 rounded-lg border border-[#2E4D40] text-[#E2E8E4] hover:bg-[#1C332A] text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            Stats
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
}

export function PauseModal({
  mode,
  onResume,
  onRestartPractice,
  onOpenArchive,
  onOpenHelp,
  onReturnTitle,
}: {
  mode: 'daily' | 'practice';
  onResume: () => void;
  onRestartPractice: () => void;
  onOpenArchive: () => void;
  onOpenHelp: () => void;
  onReturnTitle: () => void;
}) {
  return (
    <ModalWrapper title="Game Paused" onClose={onResume} maxWidthClass="max-w-sm">
      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={onResume}
          className="min-h-11 w-full rounded-lg bg-[#FAFAF7] text-[#111815] font-semibold hover:bg-white transition-colors cursor-pointer"
        >
          Resume Game
        </button>

        {mode === 'practice' && (
          <button
            type="button"
            onClick={onRestartPractice}
            className="min-h-11 w-full rounded-lg border border-[#2E4D40] text-[#E2E8E4] hover:bg-[#1C332A] font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restart Practice Puzzle</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenArchive}
          className="min-h-11 w-full rounded-lg border border-[#2E4D40] text-[#E2E8E4] hover:bg-[#1C332A] font-medium transition-colors cursor-pointer"
        >
          Practice Archive
        </button>

        <button
          type="button"
          onClick={onOpenHelp}
          className="min-h-11 w-full rounded-lg border border-[#2E4D40] text-[#E2E8E4] hover:bg-[#1C332A] font-medium transition-colors cursor-pointer"
        >
          How to Play
        </button>

        <button
          type="button"
          onClick={onReturnTitle}
          className="min-h-11 w-full rounded-lg text-[#B5C4BC] hover:bg-[#1C332A] hover:text-white font-medium transition-colors cursor-pointer"
        >
          Title Screen
        </button>
      </div>
    </ModalWrapper>
  );
}

export function ArchiveModal({
  dailyPuzzleId,
  practiceStatusMap,
  onSelectDaily,
  onSelectPractice,
  onClose,
}: {
  dailyPuzzleId: number;
  practiceStatusMap: Record<number, 'playing' | 'won' | 'lost'>;
  onSelectDaily: () => void;
  onSelectPractice: (puzzleId: number) => void;
  onClose: () => void;
}) {
  return (
    <ModalWrapper title="Practice Archive" onClose={onClose} maxWidthClass="max-w-2xl">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-[#C3D0C9]">
            Play any curated chain in Practice Mode without affecting your Daily Streak.
          </p>
          <button
            type="button"
            onClick={onSelectDaily}
            className="min-h-11 px-4 rounded-lg bg-[#15803D] text-white text-sm font-semibold hover:bg-[#169345] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Play Daily
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[55vh] overflow-y-auto pr-1">
          {PUZZLES.map((p) => {
            const status = practiceStatusMap[p.id];
            const isToday = p.id === dailyPuzzleId;

            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectPractice(p.id)}
                className="min-h-[58px] rounded-xl bg-[#0D1A15] border border-[#243E33] hover:border-[#34D399] hover:bg-[#142720] px-4 py-3 text-left transition-colors cursor-pointer flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-mono text-[#8FA59A] flex items-center gap-2">
                    <span className="tabular-nums">#{p.id}</span>
                    {isToday && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#34D399]">Today’s Set</span>
                      </>
                    )}
                  </div>
                  <div className="font-display text-base font-bold text-[#FAFAF7] truncate">
                    {p.words[0]} → {p.words[5]}
                  </div>
                </div>

                <div className="text-xs font-mono shrink-0">
                  {status === 'won' ? (
                    <span className="text-[#6EE7B7] font-semibold">✓ Solved</span>
                  ) : status === 'lost' ? (
                    <span className="text-[#FCA5A5]">Tried</span>
                  ) : status === 'playing' ? (
                    <span className="text-[#FBBF24]">In Progress</span>
                  ) : (
                    <span className="text-[#788E83]">Play</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </ModalWrapper>
  );
}
