import { useCallback, useEffect, useRef, useState } from 'react';
import { BarChart3, HelpCircle, Pause, Volume2, VolumeX } from 'lucide-react';
import { ChainTrack } from './components/ChainTrack';
import {
  ArchiveModal,
  HelpModal,
  PauseModal,
  StatsModal,
  SummaryModal,
} from './components/GameModals';
import { TileWorkbench } from './components/TileWorkbench';
import { TitleScreen } from './components/TitleScreen';
import { PUZZLES, formatReadableDate, getDailyPuzzle, getTodayDateKey } from './data/puzzles';
import type { GameState, PlayerStats, PuzzleDefinition, PuzzleSession } from './types/game';
import {
  evaluateGuess,
  getTotalGuessesUsed,
  pickNextRevealIndex,
  validateGuess,
} from './utils/logic';
import { sound } from './utils/sound';
import {
  createFreshSession,
  getSavedPracticeMap,
  loadSession,
  loadStats,
  recordDailyOutcome,
  saveSession,
} from './utils/storage';

type OverlayModal = 'none' | 'help' | 'stats' | 'archive';

export default function App() {
  const [dateKey] = useState<string>(() => getTodayDateKey());
  const dailyInfo = getDailyPuzzle(dateKey);

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [overlayModal, setOverlayModal] = useState<OverlayModal>('none');
  const [activePuzzle, setActivePuzzle] = useState<PuzzleDefinition>(dailyInfo.puzzle);
  const [session, setSession] = useState<PuzzleSession>(() =>
    loadSession(dailyInfo.puzzle, 'daily', dateKey)
  );
  const [stats, setStats] = useState<PlayerStats>(() => loadStats());
  const [muted, setMuted] = useState<boolean>(() => sound.isMuted());

  const [currentInput, setCurrentInput] = useState<string>('');
  const [shakeRow, setShakeRow] = useState<boolean>(false);
  const [justSubmittedLink, setJustSubmittedLink] = useState<number | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [practiceMap, setPracticeMap] = useState<Record<number, 'playing' | 'won' | 'lost'>>(() =>
    getSavedPracticeMap()
  );

  const timersRef = useRef<number[]>([]);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const triggerShake = useCallback((message: string) => {
    sound.playError();
    setFeedbackMessage(message);
    setShakeRow(true);
    scheduleTimeout(() => setShakeRow(false), 260);
  }, [scheduleTimeout]);

  const handleToggleMute = useCallback(() => {
    const next = !muted;
    sound.setMuted(next);
    setMuted(next);
  }, [muted]);

  const handleStartDaily = useCallback(() => {
    const dailySession = loadSession(dailyInfo.puzzle, 'daily', dateKey);
    setActivePuzzle(dailyInfo.puzzle);
    setSession(dailySession);
    setCurrentInput('');
    setFeedbackMessage(null);
    setJustSubmittedLink(null);
    setOverlayModal('none');
    if (dailySession.status !== 'playing') {
      setGameState('ROUND_SUMMARY');
    } else {
      setGameState('PLAYING');
    }
  }, [dailyInfo.puzzle, dateKey]);

  const handleSelectPractice = useCallback((puzzleId: number) => {
    const found = PUZZLES.find((p) => p.id === puzzleId) || PUZZLES[0];
    const practiceSession = loadSession(found, 'practice', dateKey);
    setActivePuzzle(found);
    setSession(practiceSession);
    setCurrentInput('');
    setFeedbackMessage(null);
    setJustSubmittedLink(null);
    setOverlayModal('none');
    if (practiceSession.status !== 'playing') {
      setGameState('ROUND_SUMMARY');
    } else {
      setGameState('PLAYING');
    }
  }, [dateKey]);

  const handleRestartPractice = useCallback(() => {
    if (session.mode !== 'practice') return;
    const fresh = createFreshSession(activePuzzle, 'practice', dateKey);
    saveSession(fresh);
    setSession(fresh);
    setPracticeMap(getSavedPracticeMap());
    setCurrentInput('');
    setFeedbackMessage(null);
    setJustSubmittedLink(null);
    setGameState('PLAYING');
  }, [activePuzzle, dateKey, session.mode]);

  const handleSelectLink = useCallback(
    (index: 0 | 1 | 2 | 3) => {
      if (session.activeLinkIndex === index) return;
      setSession((prev) => {
        const next = { ...prev, activeLinkIndex: index };
        saveSession(next);
        return next;
      });
      setCurrentInput('');
      setFeedbackMessage(null);
    },
    [session.activeLinkIndex]
  );

  const handleSwitchLink = useCallback(
    (dir: -1 | 1) => {
      const nextIdx = (((session.activeLinkIndex + dir) % 4) + 4) % 4;
      handleSelectLink(nextIdx as 0 | 1 | 2 | 3);
    },
    [handleSelectLink, session.activeLinkIndex]
  );

  const handleTypeLetter = useCallback(
    (letter: string) => {
      if (gameState !== 'PLAYING' || overlayModal !== 'none') return;
      const link = session.links[session.activeLinkIndex];
      if (session.status !== 'playing' || link.solved) return;
      const targetLen = activePuzzle.words[session.activeLinkIndex + 1].length;
      if (currentInput.length >= targetLen) return;

      sound.playTileTap();
      setFeedbackMessage(null);
      setCurrentInput((prev) => prev + letter.toUpperCase());
    },
    [activePuzzle.words, currentInput.length, gameState, overlayModal, session]
  );

  const handleBackspace = useCallback(() => {
    if (gameState !== 'PLAYING' || overlayModal !== 'none') return;
    if (currentInput.length === 0) return;
    sound.playBackspace();
    setFeedbackMessage(null);
    setCurrentInput((prev) => prev.slice(0, -1));
  }, [currentInput.length, gameState, overlayModal]);

  const handleClearInput = useCallback(() => {
    if (currentInput.length === 0) return;
    sound.playBackspace();
    setFeedbackMessage(null);
    setCurrentInput('');
  }, [currentInput.length]);

  const finalizeIfComplete = useCallback(
    (updatedSession: PuzzleSession) => {
      const allSolved = updatedSession.links.every((l) => l.solved);
      const totalGuesses = getTotalGuessesUsed(updatedSession);

      if (allSolved) {
        const wonSession: PuzzleSession = {
          ...updatedSession,
          status: 'won',
          completedAt: new Date().toISOString(),
        };
        saveSession(wonSession);
        setSession(wonSession);
        if (wonSession.mode === 'daily') {
          setStats((prev) => recordDailyOutcome(prev, wonSession));
        } else {
          setPracticeMap(getSavedPracticeMap());
        }
        scheduleTimeout(() => {
          sound.playVictory();
          setGameState('ROUND_SUMMARY');
        }, 560);
        return true;
      }

      if (totalGuesses >= updatedSession.maxGuesses) {
        const lostSession: PuzzleSession = {
          ...updatedSession,
          status: 'lost',
          completedAt: new Date().toISOString(),
        };
        saveSession(lostSession);
        setSession(lostSession);
        if (lostSession.mode === 'daily') {
          setStats((prev) => recordDailyOutcome(prev, lostSession));
        } else {
          setPracticeMap(getSavedPracticeMap());
        }
        scheduleTimeout(() => {
          sound.playError();
          setGameState('ROUND_SUMMARY');
        }, 560);
        return true;
      }

      return false;
    },
    [scheduleTimeout]
  );

  const handleSubmitGuess = useCallback(() => {
    if (gameState !== 'PLAYING' || overlayModal !== 'none') return;
    if (session.status !== 'playing') return;

    const linkIdx = session.activeLinkIndex;
    const link = session.links[linkIdx];
    if (link.solved) return;

    const targetWord = activePuzzle.words[linkIdx + 1];
    const check = validateGuess(currentInput, targetWord.length, link.guesses);
    if (!check.valid) {
      triggerShake(check.reason || 'Check your letters');
      return;
    }

    const guessWord = currentInput.toUpperCase();
    const evals = evaluateGuess(guessWord, targetWord);
    const isExactMatch = guessWord === targetWord;

    evals.forEach((status, i) => {
      sound.playTileFlip(status === 'exact' ? 'exact' : status === 'present' ? 'present' : 'absent', i);
    });

    const nextLinks = [...session.links] as PuzzleSession['links'];
    nextLinks[linkIdx] = {
      ...link,
      guesses: [...link.guesses, guessWord],
      solved: isExactMatch,
    };

    const nextSession: PuzzleSession = {
      ...session,
      links: nextLinks,
    };

    saveSession(nextSession);
    setSession(nextSession);
    if (nextSession.mode === 'practice') {
      setPracticeMap(getSavedPracticeMap());
    }
    setCurrentInput('');
    setFeedbackMessage(null);
    setJustSubmittedLink(linkIdx);
    scheduleTimeout(() => setJustSubmittedLink(null), 650);

    const ended = finalizeIfComplete(nextSession);
    if (!ended && isExactMatch) {
      scheduleTimeout(() => {
        sound.playLinkSolved();
        const nextUnsolved = nextLinks.findIndex((l, i) => i > linkIdx && !l.solved);
        const fallbackUnsolved = nextLinks.findIndex((l) => !l.solved);
        const autoTarget = nextUnsolved !== -1 ? nextUnsolved : fallbackUnsolved;
        if (autoTarget !== -1) {
          setSession((curr) => {
            const advanced = { ...curr, activeLinkIndex: autoTarget as 0 | 1 | 2 | 3 };
            saveSession(advanced);
            return advanced;
          });
        }
      }, 460);
    }
  }, [
    activePuzzle.words,
    currentInput,
    finalizeIfComplete,
    gameState,
    overlayModal,
    scheduleTimeout,
    session,
    triggerShake,
  ]);

  const handleRequestHint = useCallback(() => {
    if (gameState !== 'PLAYING' || session.status !== 'playing') return;
    const linkIdx = session.activeLinkIndex;
    const link = session.links[linkIdx];
    if (link.solved || link.hintTier >= 3) return;

    const targetWord = activePuzzle.words[linkIdx + 1];
    const nextTier = (link.hintTier + 1) as 1 | 2 | 3;
    sound.playHint(nextTier);

    const nextLinks = [...session.links] as PuzzleSession['links'];

    if (nextTier === 1) {
      nextLinks[linkIdx] = { ...link, hintTier: 1 };
    } else if (nextTier === 2) {
      const revealIdx = pickNextRevealIndex(link, targetWord);
      const nextRevealed =
        revealIdx !== null && !link.revealedIndices.includes(revealIdx)
          ? [...link.revealedIndices, revealIdx]
          : link.revealedIndices;
      nextLinks[linkIdx] = {
        ...link,
        hintTier: 2,
        revealedIndices: nextRevealed,
      };
    } else {
      // Tier 3 solves and locks this link cleanly
      nextLinks[linkIdx] = {
        ...link,
        hintTier: 3,
        solved: true,
        revealedIndices: Array.from({ length: targetWord.length }, (_, i) => i),
      };
      setCurrentInput('');
    }

    const nextSession: PuzzleSession = {
      ...session,
      links: nextLinks,
    };

    saveSession(nextSession);
    setSession(nextSession);
    if (nextSession.mode === 'practice') {
      setPracticeMap(getSavedPracticeMap());
    }
    setFeedbackMessage(null);

    const ended = finalizeIfComplete(nextSession);
    if (!ended && nextTier === 3) {
      scheduleTimeout(() => {
        sound.playLinkSolved();
        const nextUnsolved = nextLinks.findIndex((l) => !l.solved);
        if (nextUnsolved !== -1) {
          setSession((curr) => {
            const advanced = { ...curr, activeLinkIndex: nextUnsolved as 0 | 1 | 2 | 3 };
            saveSession(advanced);
            return advanced;
          });
        }
      }, 420);
    }
  }, [activePuzzle.words, finalizeIfComplete, gameState, scheduleTimeout, session]);

  // Global Keyboard Shortcuts for Active Play & Modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'Escape') {
        if (overlayModal !== 'none') {
          e.preventDefault();
          setOverlayModal('none');
          return;
        }
        if (gameState === 'PLAYING') {
          e.preventDefault();
          setGameState('PAUSED');
          return;
        }
        if (gameState === 'PAUSED' || gameState === 'ROUND_SUMMARY') {
          e.preventDefault();
          setGameState('PLAYING');
          return;
        }
      }

      if (gameState !== 'PLAYING' || overlayModal !== 'none') return;

      if (e.key === 'Tab') {
        e.preventDefault();
        handleSwitchLink(e.shiftKey ? -1 : 1);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        handleSwitchLink(-1);
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleSwitchLink(1);
        return;
      }
      if (e.key >= '1' && e.key <= '4') {
        e.preventDefault();
        handleSelectLink((Number(e.key) - 1) as 0 | 1 | 2 | 3);
        return;
      }
      if (e.key === 'Enter') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'BUTTON') return;
        e.preventDefault();
        handleSubmitGuess();
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
        return;
      }
      if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handleTypeLetter(e.key);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    gameState,
    handleBackspace,
    handleSelectLink,
    handleSubmitGuess,
    handleSwitchLink,
    handleTypeLetter,
    overlayModal,
  ]);

  const guessesRemaining = session.maxGuesses - getTotalGuessesUsed(session);

  return (
    <div className="min-h-screen w-full bg-[#0E1E18] text-[#F5F6F2] flex flex-col">
      {gameState === 'TITLE_MENU' ? (
        <TitleScreen
          puzzle={dailyInfo.puzzle}
          puzzleNumber={dailyInfo.puzzleNumber}
          dateKey={dateKey}
          dailySession={loadSession(dailyInfo.puzzle, 'daily', dateKey)}
          stats={stats}
          muted={muted}
          modalOpen={overlayModal !== 'none'}
          onStartDaily={handleStartDaily}
          onOpenArchive={() => setOverlayModal('archive')}
          onOpenStats={() => setOverlayModal('stats')}
          onOpenHelp={() => setOverlayModal('help')}
          onToggleMute={handleToggleMute}
        />
      ) : (
        <div className="flex-1 flex flex-col max-w-[1160px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 gap-5">
          {/* Compact World-Matched Top HUD (Low Occlusion, Tabular Metrics) */}
          <header className="flex items-center justify-between gap-4 pb-3 border-b border-[#213A2F]">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setGameState('TITLE_MENU')}
                className="inline-flex items-center gap-2.5 text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399] rounded-lg pr-2"
              >
                <svg
                  width="30"
                  height="30"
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
                <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#FAFAF7] group-hover:text-white whitespace-nowrap">
                  Chainfold
                </span>
              </button>

              <span className="hidden sm:inline text-xs font-mono tabular-nums text-[#8FA69A] truncate">
                {session.mode === 'daily'
                  ? `Daily #${dailyInfo.puzzleNumber} · ${formatReadableDate(dateKey)}`
                  : `Practice #${activePuzzle.id} · ${activePuzzle.title}`}
              </span>
            </div>

            <div className="flex items-center gap-3 sm:gap-4 shrink-0">
              {/* Unboxed Numeric HUD Readouts */}
              <div className="flex items-center gap-3 text-xs sm:text-sm font-mono tabular-nums">
                <div>
                  <span className="text-[#8FA69A] mr-1.5">Guesses</span>
                  <span
                    className={`font-bold ${
                      guessesRemaining <= 3 ? 'text-[#FBBF24]' : 'text-[#FAFAF7]'
                    }`}
                  >
                    {guessesRemaining}
                  </span>
                </div>
                <span className="text-[#355346]" aria-hidden="true">
                  /
                </span>
                <div className="hidden xs:block sm:block">
                  <span className="text-[#8FA69A] mr-1.5">Streak</span>
                  <span className="font-bold text-[#34D399]">{stats.currentStreak}</span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setOverlayModal('help')}
                  aria-label="How to play"
                  className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg text-[#C7D4CD] hover:bg-[#1A3127] hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399]"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOverlayModal('stats')}
                  aria-label="Statistics"
                  className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg text-[#C7D4CD] hover:bg-[#1A3127] hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399]"
                >
                  <BarChart3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={muted ? 'Unmute sound' : 'Mute sound'}
                  className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg text-[#C7D4CD] hover:bg-[#1A3127] hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399]"
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setGameState('PAUSED')}
                  aria-label="Pause game"
                  className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg text-[#C7D4CD] hover:bg-[#1A3127] hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399]"
                >
                  <Pause className="w-4 h-4" />
                </button>
              </div>
            </div>
          </header>

          {/* Main Two-Column Tabletop Board */}
          <main className="flex-1 grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6 items-start">
            <ChainTrack
              puzzle={activePuzzle}
              session={session}
              onSelectLink={handleSelectLink}
            />

            <TileWorkbench
              puzzle={activePuzzle}
              session={session}
              currentInput={currentInput}
              shakeRow={shakeRow}
              justSubmittedLink={justSubmittedLink}
              feedbackMessage={feedbackMessage}
              onTypeLetter={handleTypeLetter}
              onBackspace={handleBackspace}
              onClearInput={handleClearInput}
              onSubmitGuess={handleSubmitGuess}
              onSwitchLink={handleSwitchLink}
              onRequestHint={handleRequestHint}
              onOpenSummary={() => setGameState('ROUND_SUMMARY')}
            />
          </main>
        </div>
      )}

      {/* Game Shell Modals */}
      {gameState === 'PAUSED' && overlayModal === 'none' && (
        <PauseModal
          mode={session.mode}
          onResume={() => setGameState('PLAYING')}
          onRestartPractice={handleRestartPractice}
          onOpenArchive={() => setOverlayModal('archive')}
          onOpenHelp={() => setOverlayModal('help')}
          onReturnTitle={() => setGameState('TITLE_MENU')}
        />
      )}

      {gameState === 'ROUND_SUMMARY' && overlayModal === 'none' && (
        <SummaryModal
          puzzle={activePuzzle}
          puzzleNumber={dailyInfo.puzzleNumber}
          session={session}
          stats={stats}
          onClose={() => setGameState('PLAYING')}
          onOpenArchive={() => setOverlayModal('archive')}
          onOpenStats={() => setOverlayModal('stats')}
        />
      )}

      {overlayModal === 'help' && <HelpModal onClose={() => setOverlayModal('none')} />}

      {overlayModal === 'stats' && (
        <StatsModal stats={stats} onClose={() => setOverlayModal('none')} />
      )}

      {overlayModal === 'archive' && (
        <ArchiveModal
          dailyPuzzleId={dailyInfo.puzzle.id}
          practiceStatusMap={practiceMap}
          onSelectDaily={handleStartDaily}
          onSelectPractice={handleSelectPractice}
          onClose={() => setOverlayModal('none')}
        />
      )}
    </div>
  );
}
