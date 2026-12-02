import { ChevronLeft, ChevronRight, CornerDownLeft, Delete, Lightbulb } from 'lucide-react';
import type { PuzzleDefinition, PuzzleSession, TileStatus } from '../types/game';
import {
  evaluateGuess,
  getKnownExactMap,
  getLinkKeyboardState,
  getTotalGuessesUsed,
} from '../utils/logic';

interface TileWorkbenchProps {
  puzzle: PuzzleDefinition;
  session: PuzzleSession;
  currentInput: string;
  shakeRow: boolean;
  justSubmittedLink: number | null;
  feedbackMessage: string | null;
  onTypeLetter: (letter: string) => void;
  onBackspace: () => void;
  onClearInput: () => void;
  onSubmitGuess: () => void;
  onSwitchLink: (dir: -1 | 1) => void;
  onRequestHint: () => void;
  onOpenSummary: () => void;
}

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
];

function getStatusGlyph(status: TileStatus): string {
  if (status === 'exact') return '✓';
  if (status === 'present') return '◐';
  if (status === 'absent') return '×';
  return '';
}

export function TileWorkbench({
  puzzle,
  session,
  currentInput,
  shakeRow,
  justSubmittedLink,
  feedbackMessage,
  onTypeLetter,
  onBackspace,
  onClearInput,
  onSubmitGuess,
  onSwitchLink,
  onRequestHint,
  onOpenSummary,
}: TileWorkbenchProps) {
  const linkIdx = session.activeLinkIndex;
  const link = session.links[linkIdx];
  const wordIdx = linkIdx + 1;
  const targetWord = puzzle.words[wordIdx];
  const prevWord =
    wordIdx - 1 === 0 || session.links[wordIdx - 2].solved || session.status !== 'playing'
      ? puzzle.words[wordIdx - 1]
      : '????';
  const nextWord =
    wordIdx + 1 === 5 || session.links[wordIdx].solved || session.status !== 'playing'
      ? puzzle.words[wordIdx + 1]
      : '????';

  const knownMap = getKnownExactMap(link, targetWord);
  const keyboardState = getLinkKeyboardState(link, targetWord);
  const guessesRemaining = session.maxGuesses - getTotalGuessesUsed(session);
  const canPlayLink = session.status === 'playing' && !link.solved && guessesRemaining > 0;

  const nextHintLabel =
    link.solved || session.status !== 'playing'
      ? 'Link Solved'
      : link.hintTier === 0
        ? 'Hint 1: Phrase Clue'
        : link.hintTier === 1
          ? 'Hint 2: Reveal Tile'
          : link.hintTier === 2
            ? 'Hint 3: Solve Link'
            : 'All Hints Used';

  const hintDisabled = link.solved || session.status !== 'playing' || link.hintTier >= 3;

  return (
    <section
      aria-label="Active link deduction workbench"
      className="rounded-2xl bg-[#13241D] border border-[#264136] p-5 sm:p-6 flex flex-col justify-between gap-5"
    >
      {/* Top Context Strip: Link Navigation + Compound Neighbor Bridge */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-mono tabular-nums text-[#A5B8AE]">
            <span className="text-[#FAFAF7] font-semibold">Link {linkIdx + 1} of 4</span>
            <span aria-hidden="true">·</span>
            <span>{targetWord.length} Letters</span>
            {link.hintTier > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#93C5FD]">Hint Tier {link.hintTier}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSwitchLink(-1)}
              aria-label="Previous link"
              className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg border border-[#2B473B] text-[#DCE5E0] hover:bg-[#1C332A] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onSwitchLink(1)}
              aria-label="Next link"
              className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg border border-[#2B473B] text-[#DCE5E0] hover:bg-[#1C332A] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Immediate Compound Context Bridge */}
        <div className="rounded-xl bg-[#0D1A15] border border-[#21382E] px-4 py-3 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-sm sm:text-base font-mono">
          <span
            className={`font-semibold tracking-wider ${
              prevWord === '????' ? 'text-[#6A8277]' : 'text-[#FAFAF7]'
            }`}
          >
            {prevWord}
          </span>
          <span className="text-[#4F6B5E]" aria-hidden="true">
            +
          </span>
          <span className="font-bold tracking-widest text-[#34D399]">
            {link.solved || session.status !== 'playing'
              ? targetWord
              : targetWord
                  .split('')
                  .map((_, i) => knownMap[i] || '_')
                  .join(' ')}
          </span>
          <span className="text-[#4F6B5E]" aria-hidden="true">
            +
          </span>
          <span
            className={`font-semibold tracking-wider ${
              nextWord === '????' ? 'text-[#6A8277]' : 'text-[#FAFAF7]'
            }`}
          >
            {nextWord}
          </span>
        </div>

        {/* Tier 1 Editorial Clue Box (No thick left accent border!) */}
        {link.hintTier >= 1 && (
          <div className="animate-card-settle rounded-xl bg-[#192F26] border border-[#325747] px-4 py-2.5 text-sm text-[#E7EFEA] flex items-start gap-2.5">
            <Lightbulb className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <span className="font-mono text-xs text-[#93C5FD] mr-2">Clue:</span>
              <span>{puzzle.clues[linkIdx]}</span>
            </div>
          </div>
        )}
      </div>

      {/* Central Tile Matrix */}
      <div className="flex flex-col items-center justify-center gap-2.5 my-1">
        {/* Legend with Explicit Glyphs (Never Hue-Only) */}
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[#9BB0A5] mb-1">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-4 rounded bg-[#15803D] text-white text-[10px] font-bold inline-flex items-center justify-center">
              ✓
            </span>
            <span>Exact Spot</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-4 rounded bg-[#B45309] text-white text-[10px] font-bold inline-flex items-center justify-center">
              ◐
            </span>
            <span>In Word</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-4 rounded bg-[#475569] text-white text-[10px] font-bold inline-flex items-center justify-center">
              ×
            </span>
            <span>Not Present</span>
          </span>
        </div>

        {/* Previous Guess Rows */}
        {link.guesses.map((guess, rowIdx) => {
          const evals = evaluateGuess(guess, targetWord);
          const isNewestRow =
            justSubmittedLink === linkIdx && rowIdx === link.guesses.length - 1;

          return (
            <div key={`${linkIdx}-g-${rowIdx}`} className="flex items-center gap-2">
              {guess.split('').map((ch, colIdx) => {
                const status = evals[colIdx];
                const bgClass =
                  status === 'exact'
                    ? 'bg-[#15803D] border-[#16A34A] text-white shadow-[0_2px_0_0_#0F5328]'
                    : status === 'present'
                      ? 'bg-[#B45309] border-[#D97706] text-white shadow-[0_2px_0_0_#78350F]'
                      : 'bg-[#3E4852] border-[#525E6B] text-[#E2E8F0] shadow-[0_2px_0_0_#273038]';

                return (
                  <div
                    key={colIdx}
                    style={isNewestRow ? { animationDelay: `${colIdx * 55}ms` } : undefined}
                    className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-lg border font-sans text-xl sm:text-2xl font-bold flex items-center justify-center select-none ${bgClass} ${
                      isNewestRow ? 'animate-tile-flip' : ''
                    }`}
                    aria-label={`${ch}, ${status}`}
                  >
                    <span>{ch}</span>
                    <span
                      aria-hidden="true"
                      className="absolute top-0.5 right-1 text-[9px] leading-none opacity-85 font-mono"
                    >
                      {getStatusGlyph(status)}
                    </span>
                  </div>
                );
              })}
            </div>
          );
        })}

        {/* Tier 3 or Lost Answer Reveal Banner Tile Row if solved without typing exact match */}
        {(link.solved || session.status === 'lost') &&
          link.guesses[link.guesses.length - 1] !== targetWord && (
            <div className="flex items-center gap-2 animate-card-settle">
              {targetWord.split('').map((ch, colIdx) => (
                <div
                  key={colIdx}
                  className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-lg border font-sans text-xl sm:text-2xl font-bold flex items-center justify-center select-none ${
                    link.solved
                      ? 'bg-[#1D4ED8] border-[#3B82F6] text-white shadow-[0_2px_0_0_#1E3A8A]'
                      : 'bg-[#991B1B] border-[#DC2626] text-white shadow-[0_2px_0_0_#7F1D1D]'
                  }`}
                >
                  <span>{ch}</span>
                </div>
              ))}
            </div>
          )}

        {/* Active Typing Input Row */}
        {canPlayLink && (
          <div className={`flex items-center gap-2 ${shakeRow ? 'animate-row-shake' : ''}`}>
            {Array.from({ length: targetWord.length }).map((_, colIdx) => {
              const typedChar = currentInput[colIdx] || '';
              const guideChar = knownMap[colIdx] || '';
              const isNextCursor = colIdx === currentInput.length;

              return (
                <div
                  key={colIdx}
                  className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-lg font-sans text-xl sm:text-2xl font-bold flex items-center justify-center select-none transition-[border-color,transform] duration-150 ${
                    typedChar
                      ? 'bg-[#FAFAF7] text-[#111815] border-2 border-[#FAFAF7] shadow-[0_3px_0_0_#BCC4BD] animate-tile-pop'
                      : guideChar
                        ? 'bg-[#17362A] text-[#6EE7B7]/65 border border-[#34D399]/60'
                        : isNextCursor
                          ? 'bg-[#0F1E18] text-[#FAFAF7] border-2 border-[#34D399]'
                          : 'bg-[#0F1E18] text-[#6B8276] border border-[#2B473B]'
                  }`}
                >
                  <span>{typedChar || guideChar}</span>
                  {!typedChar && guideChar && (
                    <span
                      aria-hidden="true"
                      className="absolute top-0.5 right-1 text-[9px] leading-none text-[#34D399] font-mono"
                    >
                      ✓
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Fixed-height Inline Feedback Line */}
        <div className="h-6 flex items-center justify-center" role="status" aria-live="polite">
          {feedbackMessage ? (
            <span className="text-xs sm:text-sm font-medium text-[#FCD34D]">
              {feedbackMessage}
            </span>
          ) : link.solved && session.status === 'playing' ? (
            <span className="text-xs sm:text-sm font-medium text-[#6EE7B7]">
              Link locked — select another link or press Tab to continue
            </span>
          ) : session.status !== 'playing' ? (
            <button
              type="button"
              onClick={onOpenSummary}
              className="text-xs sm:text-sm font-semibold text-[#34D399] underline underline-offset-4 hover:text-white cursor-pointer"
            >
              View Result Summary & Share Grid
            </button>
          ) : null}
        </div>
      </div>

      {/* 3-Tier Hint Ladder + Action Buttons */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={hintDisabled}
              onClick={onRequestHint}
              className={`min-h-11 px-4 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-2 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399] ${
                hintDisabled
                  ? 'bg-[#192C24] text-[#6E8479] border border-[#253E33] cursor-not-allowed'
                  : 'bg-[#1D3B2F] text-[#FAFAF7] border border-[#32634E] hover:bg-[#24483A] cursor-pointer'
              }`}
            >
              <Lightbulb className="w-4 h-4 text-[#FBBF24]" aria-hidden="true" />
              <span>{nextHintLabel}</span>
            </button>

            {/* Unboxed 3-Tier Progress Stepper */}
            <div
              className="hidden sm:flex items-center gap-1.5 text-xs font-mono tabular-nums"
              aria-label={`Hint tier ${link.hintTier} of 3 used`}
            >
              {[1, 2, 3].map((tier) => (
                <span
                  key={tier}
                  className={
                    link.hintTier >= tier ? 'text-[#93C5FD] font-semibold' : 'text-[#5A7266]'
                  }
                >
                  T{tier}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {canPlayLink && currentInput.length > 0 && (
              <button
                type="button"
                onClick={onClearInput}
                className="min-h-11 px-3.5 py-2 rounded-lg text-sm font-medium text-[#C5D1CB] border border-[#2B473B] hover:bg-[#1C332A] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399]"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              disabled={!canPlayLink || currentInput.length < targetWord.length}
              onClick={onSubmitGuess}
              className={`min-h-11 px-5 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399] ${
                canPlayLink && currentInput.length === targetWord.length
                  ? 'bg-[#FAFAF7] text-[#111815] shadow-[0_2px_0_0_#BCC4BD] hover:bg-white cursor-pointer'
                  : 'bg-[#1A2F26] text-[#6B8276] border border-[#274035] cursor-not-allowed'
              }`}
            >
              <span>Submit</span>
              <CornerDownLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Tactile Tile Keyboard */}
        <div className="flex flex-col gap-1.5 pt-1" role="group" aria-label="Letter tile keyboard">
          {KEYBOARD_ROWS.map((row, rowIdx) => (
            <div key={rowIdx} className="flex items-center justify-center gap-1 sm:gap-1.5">
              {row.map((keyVal) => {
                const isEnter = keyVal === 'ENTER';
                const isBack = keyVal === 'BACK';
                const keyStatus: TileStatus =
                  !isEnter && !isBack ? keyboardState[keyVal] || 'empty' : 'empty';

                let keyClass =
                  'bg-[#FAFAF7] text-[#111815] shadow-[0_2px_0_0_#B8C0B9] hover:bg-white';
                if (isEnter) {
                  keyClass =
                    canPlayLink && currentInput.length === targetWord.length
                      ? 'bg-[#15803D] text-white shadow-[0_2px_0_0_#0D5226] hover:bg-[#169345]'
                      : 'bg-[#20382E] text-[#9EB2A8] border border-[#2E4D40]';
                } else if (isBack) {
                  keyClass =
                    'bg-[#253E33] text-[#E6ECE8] border border-[#355547] hover:bg-[#2D4B3E]';
                } else if (keyStatus === 'exact') {
                  keyClass = 'bg-[#15803D] text-white shadow-[0_2px_0_0_#0D5226]';
                } else if (keyStatus === 'present') {
                  keyClass = 'bg-[#B45309] text-white shadow-[0_2px_0_0_#78350F]';
                } else if (keyStatus === 'absent') {
                  keyClass = 'bg-[#212E29] text-[#7A8C84] border border-[#2B3B34]';
                }

                return (
                  <button
                    key={keyVal}
                    type="button"
                    disabled={!canPlayLink}
                    onClick={() => {
                      if (isEnter) onSubmitGuess();
                      else if (isBack) onBackspace();
                      else onTypeLetter(keyVal);
                    }}
                    aria-label={
                      isEnter
                        ? 'Submit guess'
                        : isBack
                          ? 'Backspace'
                          : `${keyVal}${keyStatus !== 'empty' ? `, ${keyStatus}` : ''}`
                    }
                    className={`min-h-11 ${
                      isEnter || isBack ? 'px-3 sm:px-4 text-xs' : 'flex-1 max-w-[44px] text-sm sm:text-base'
                    } rounded-lg font-sans font-bold inline-flex items-center justify-center transition-[transform,background-color] duration-100 active:translate-y-[1px] select-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#34D399] ${keyClass}`}
                  >
                    {isBack ? (
                      <Delete className="w-4 h-4" />
                    ) : isEnter ? (
                      'Enter'
                    ) : (
                      keyVal
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
