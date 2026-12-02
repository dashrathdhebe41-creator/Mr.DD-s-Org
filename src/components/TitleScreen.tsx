import { useEffect, useState } from 'react';
import { BarChart3, BookOpen, HelpCircle, Volume2, VolumeX } from 'lucide-react';
import { formatReadableDate } from '../data/puzzles';
import type { PlayerStats, PuzzleDefinition, PuzzleSession } from '../types/game';
import { getSolvedCount, getTotalGuessesUsed } from '../utils/logic';

interface TitleScreenProps {
  puzzle: PuzzleDefinition;
  puzzleNumber: number;
  dateKey: string;
  dailySession: PuzzleSession;
  stats: PlayerStats;
  muted: boolean;
  modalOpen: boolean;
  onStartDaily: () => void;
  onOpenArchive: () => void;
  onOpenStats: () => void;
  onOpenHelp: () => void;
  onToggleMute: () => void;
}

const BACKDROP_PATH = '/src/assets/images/chainfold_tabletop_backdrop_1796140191219.jpg';

export function TitleScreen({
  puzzle,
  puzzleNumber,
  dateKey,
  dailySession,
  stats,
  muted,
  modalOpen,
  onStartDaily,
  onOpenArchive,
  onOpenStats,
  onOpenHelp,
  onToggleMute,
}: TitleScreenProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const solvedCount = getSolvedCount(dailySession);
  const guessesUsed = getTotalGuessesUsed(dailySession);
  const ctaLabel =
    dailySession.status !== 'playing'
      ? "View Today's Result"
      : guessesUsed > 0 || solvedCount > 0
        ? 'Resume Daily Puzzle'
        : 'Play Daily Puzzle';

  useEffect(() => {
    if (modalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'BUTTON' || tag === 'A') return;
        e.preventDefault();
        onStartDaily();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalOpen, onStartDaily]);

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#0E1E18] text-[#F5F6F2] flex flex-col justify-between">
      {/* Tabletop Backdrop Image with Zero-Broken-Image CSS Fallback */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-[#12261E] via-[#0E1E18] to-[#08120E]"
      />
      {!imgFailed && (
        <img
          src={BACKDROP_PATH}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-85"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#08130F]/92 via-[#0A1813]/72 to-[#0A1813]/28"
      />

      {/* Minimal Top Utility Row (World-Matched, No Website Navbar) */}
      <header className="relative z-10 flex items-center justify-between px-6 sm:px-10 pt-6">
        <div className="text-xs sm:text-sm font-mono tabular-nums text-[#C9D3CD]">
          <span>Daily #{puzzleNumber}</span>
          <span className="mx-2 text-[#647A70]" aria-hidden="true">
            ·
          </span>
          <span>{formatReadableDate(dateKey)}</span>
          {stats.currentStreak > 0 && (
            <>
              <span className="mx-2 text-[#647A70]" aria-hidden="true">
                ·
              </span>
              <span>Streak {stats.currentStreak}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenHelp}
            aria-label="How to play"
            className="min-h-11 min-w-11 px-3 inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium text-[#E2E8E4] hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399] whitespace-nowrap shrink-0"
          >
            <HelpCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Rules</span>
          </button>
          <button
            type="button"
            onClick={onOpenStats}
            aria-label="Streak statistics"
            className="min-h-11 min-w-11 px-3 inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium text-[#E2E8E4] hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399] whitespace-nowrap shrink-0"
          >
            <BarChart3 className="w-4 h-4" />
            <span className="hidden sm:inline">Stats</span>
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg text-[#E2E8E4] hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399]"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Focal Title Lockup over Calm Negative Space */}
      <main className="relative z-10 flex-1 flex items-center px-6 sm:px-10 lg:px-16">
        <div className="max-w-xl">
          {/* Bespoke Inline SVG Title Lockup */}
          <div className="flex items-center gap-4 mb-5">
            <svg
              width="52"
              height="52"
              viewBox="0 0 52 52"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect
                x="3"
                y="6"
                width="26"
                height="26"
                rx="5"
                fill="#FAFAF7"
                stroke="#D1D5CE"
                strokeWidth="1.5"
              />
              <path d="M12 19H20" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" />
              <rect
                x="23"
                y="20"
                width="26"
                height="26"
                rx="5"
                fill="#15803D"
                stroke="#34D399"
                strokeWidth="1.5"
              />
              <path
                d="M32 33L35.2 36.2L41 29.8"
                stroke="#FAFAF7"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <h1
              className="font-display text-5xl sm:text-6xl font-bold tracking-tight text-[#FAFAF7] leading-none"
              style={{ textWrap: 'balance' }}
            >
              Chainfold
            </h1>
          </div>

          <p className="text-base sm:text-lg text-[#D8E1DC] leading-relaxed max-w-lg mb-3">
            Bridge two anchor words across four hidden links using everyday compound phrases and
            positional tile logic.
          </p>

          <p className="text-xs sm:text-sm font-mono tabular-nums text-[#9FB2A8] mb-8">
            <span>{puzzle.words[0]}</span>
            <span className="mx-2 text-[#5E766B]" aria-hidden="true">
              →
            </span>
            <span>4 Hidden Links</span>
            <span className="mx-2 text-[#5E766B]" aria-hidden="true">
              →
            </span>
            <span>{puzzle.words[5]}</span>
            <span className="mx-2 text-[#5E766B]" aria-hidden="true">
              ·
            </span>
            <span>{dailySession.maxGuesses} Total Guesses</span>
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStartDaily}
              className="min-h-12 px-7 py-3 rounded-lg bg-[#FAFAF7] text-[#0E1E18] font-semibold text-base shadow-[0_3px_0_0_#BFC6C0] hover:bg-white active:translate-y-[1px] active:shadow-[0_2px_0_0_#BFC6C0] transition-[transform,background-color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#34D399] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ctaLabel}
            </button>

            <button
              type="button"
              onClick={onOpenArchive}
              className="min-h-12 px-5 py-3 rounded-lg border border-white/20 text-[#ECF1EE] hover:bg-white/10 font-medium text-sm inline-flex items-center gap-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Practice Archive</span>
            </button>
          </div>
        </div>
      </main>

      {/* Single Flat Control-Hint Line */}
      <footer className="relative z-10 px-6 sm:px-10 pb-6">
        <p className="text-xs font-mono text-[#9FB2A8] tracking-wide">
          Type Letters · Enter Submit · Tab Switch Link · Esc Pause
        </p>
      </footer>
    </div>
  );
}
