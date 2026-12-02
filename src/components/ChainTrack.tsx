import { Check, Link2, Lock } from 'lucide-react';
import type { PuzzleDefinition, PuzzleSession } from '../types/game';
import { getKnownExactMap } from '../utils/logic';

interface ChainTrackProps {
  puzzle: PuzzleDefinition;
  session: PuzzleSession;
  onSelectLink: (index: 0 | 1 | 2 | 3) => void;
}

export function ChainTrack({ puzzle, session, onSelectLink }: ChainTrackProps) {
  const isNodeVisible = (wordIdx: number): boolean => {
    if (wordIdx === 0 || wordIdx === 5) return true;
    return session.links[wordIdx - 1].solved || session.status !== 'playing';
  };

  return (
    <aside aria-label="Word chain sequence" className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between px-1 mb-1">
        <h2 className="text-sm font-semibold text-[#D5DFDA] tracking-wide">Word Chain</h2>
        <span className="text-xs font-mono tabular-nums text-[#95A99F]">
          {session.links.filter((l) => l.solved).length}/4 Linked
        </span>
      </div>

      {/* Start Anchor Card */}
      <div className="rounded-xl bg-[#FAFAF7] text-[#111815] px-4 py-3 border border-[#D4DAD4] shadow-[0_2px_0_0_#C2C9C2] flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-xs font-mono tabular-nums text-[#5B6861] shrink-0">Start</span>
          <span className="font-display text-lg font-bold tracking-wider text-[#111815] truncate">
            {puzzle.words[0]}
          </span>
        </div>
        <span className="text-xs font-mono text-[#15803D] font-semibold shrink-0">Anchor</span>
      </div>

      {/* 4 Interactive Link Cards + 5 Compound Bridges */}
      {session.links.map((link, idx) => {
        const linkIdx = idx as 0 | 1 | 2 | 3;
        const wordIdx = idx + 1;
        const targetWord = puzzle.words[wordIdx];
        const isActive = session.activeLinkIndex === linkIdx && session.status === 'playing';
        const showFullWord = link.solved || session.status !== 'playing';
        const knownMap = getKnownExactMap(link, targetWord);
        const topBridgeOpen = isNodeVisible(wordIdx - 1) && isNodeVisible(wordIdx);

        return (
          <div key={wordIdx} className="flex flex-col gap-1.5">
            {/* Bridge Connector Above Node */}
            <div className="flex items-center justify-center py-0.5">
              {topBridgeOpen ? (
                <div className="animate-card-settle inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#6EE7B7]">
                  <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{puzzle.bridges[wordIdx - 1]}</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-[#5B7367]" aria-hidden="true">
                  <span className="w-4 h-px bg-[#2D453B]" />
                  <span className="text-[11px] font-mono">+</span>
                  <span className="w-4 h-px bg-[#2D453B]" />
                </div>
              )}
            </div>

            {/* Interactive Link Card */}
            <button
              type="button"
              onClick={() => onSelectLink(linkIdx)}
              aria-current={isActive ? 'step' : undefined}
              className={`w-full min-h-[60px] rounded-xl px-4 py-3 text-left transition-[transform,background-color,border-color] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399] ${
                isActive
                  ? 'bg-[#FAFAF7] text-[#111815] border-2 border-[#34D399] shadow-[0_3px_0_0_#15803D]'
                  : link.solved
                    ? 'bg-[#17362A] text-[#FAFAF7] border border-[#2C6B4F] hover:bg-[#1C4133]'
                    : session.status === 'lost'
                      ? 'bg-[#2C1C1C] text-[#FAFAF7] border border-[#6E3B3B]'
                      : 'bg-[#152820] text-[#E6ECE8] border border-[#284237] hover:bg-[#1B3329]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`text-xs font-mono tabular-nums font-semibold shrink-0 ${
                      isActive ? 'text-[#15803D]' : 'text-[#8DA599]'
                    }`}
                  >
                    0{idx + 1}
                  </span>

                  {/* Mini Tile Letter Strip */}
                  <div className="flex items-center gap-1">
                    {targetWord.split('').map((ch, charIdx) => {
                      const revealedChar = showFullWord ? ch : knownMap[charIdx] || '';
                      const isRevealed = Boolean(revealedChar);
                      return (
                        <span
                          key={charIdx}
                          className={`w-7 h-7 rounded-md font-sans text-xs font-bold inline-flex items-center justify-center transition-colors duration-150 ${
                            showFullWord
                              ? link.solved && link.hintTier === 3 && link.guesses[link.guesses.length - 1] !== targetWord
                                ? 'bg-[#1D4ED8] text-white'
                                : link.solved
                                  ? 'bg-[#15803D] text-white'
                                  : 'bg-[#991B1B] text-white'
                              : isRevealed
                                ? 'bg-[#15803D]/25 text-[#6EE7B7] border border-[#34D399]/50'
                                : isActive
                                  ? 'bg-[#E6EAE6] text-[#111815]'
                                  : 'bg-[#0F1E18] text-[#7D9488] border border-[#274035]'
                          }`}
                        >
                          {revealedChar}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Unboxed Status Metadata (No Pills) */}
                <div className="flex items-center gap-2 text-xs font-mono tabular-nums shrink-0">
                  {link.hintTier > 0 && (
                    <span className={isActive ? 'text-[#1D4ED8] font-semibold' : 'text-[#93C5FD]'}>
                      T{link.hintTier}
                    </span>
                  )}
                  {link.solved ? (
                    <span className="inline-flex items-center gap-1 text-[#6EE7B7] font-semibold">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{link.guesses.length || 1}</span>
                    </span>
                  ) : session.status === 'lost' ? (
                    <span className="text-[#FCA5A5]">Missed</span>
                  ) : (
                    <span
                      className={`inline-flex items-center gap-1 ${
                        isActive ? 'text-[#15803D] font-semibold' : 'text-[#8DA599]'
                      }`}
                    >
                      {!isActive && <Lock className="w-3 h-3" aria-hidden="true" />}
                      <span>{link.guesses.length > 0 ? `${link.guesses.length} tries` : `${targetWord.length}L`}</span>
                    </span>
                  )}
                </div>
              </div>
            </button>
          </div>
        );
      })}

      {/* Final Bridge Connector Before End Anchor */}
      <div className="flex items-center justify-center py-0.5">
        {isNodeVisible(4) && isNodeVisible(5) ? (
          <div className="animate-card-settle inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#6EE7B7]">
            <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{puzzle.bridges[4]}</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-[#5B7367]" aria-hidden="true">
            <span className="w-4 h-px bg-[#2D453B]" />
            <span className="text-[11px] font-mono">+</span>
            <span className="w-4 h-px bg-[#2D453B]" />
          </div>
        )}
      </div>

      {/* End Anchor Card */}
      <div className="rounded-xl bg-[#FAFAF7] text-[#111815] px-4 py-3 border border-[#D4DAD4] shadow-[0_2px_0_0_#C2C9C2] flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-xs font-mono tabular-nums text-[#5B6861] shrink-0">End</span>
          <span className="font-display text-lg font-bold tracking-wider text-[#111815] truncate">
            {puzzle.words[5]}
          </span>
        </div>
        <span className="text-xs font-mono text-[#15803D] font-semibold shrink-0">Anchor</span>
      </div>
    </aside>
  );
}
