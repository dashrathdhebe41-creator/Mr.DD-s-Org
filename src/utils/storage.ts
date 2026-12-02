import type {
  GameMode,
  PlayerStats,
  PuzzleDefinition,
  PuzzleSession,
} from '../types/game';
import { MAX_GUESSES, getTotalGuessesUsed, getTotalHintsUsed } from './logic';

const STATS_KEY = 'chainfold_stats_v1';
const SESSION_PREFIX = 'chainfold_session_v1_';

export const DEFAULT_STATS: PlayerStats = {
  gamesPlayed: 0,
  gamesWon: 0,
  currentStreak: 0,
  maxStreak: 0,
  perfectSolves: 0,
  lastWonDateKey: null,
  guessDistribution: {
    '1-4': 0,
    '5-6': 0,
    '7-8': 0,
    '9-10': 0,
    '11-12': 0,
  },
};

export function loadStats(): PlayerStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { ...DEFAULT_STATS, guessDistribution: { ...DEFAULT_STATS.guessDistribution } };
    const parsed = JSON.parse(raw) as Partial<PlayerStats>;
    return {
      ...DEFAULT_STATS,
      ...parsed,
      guessDistribution: {
        ...DEFAULT_STATS.guessDistribution,
        ...(parsed.guessDistribution || {}),
      },
    };
  } catch {
    return { ...DEFAULT_STATS, guessDistribution: { ...DEFAULT_STATS.guessDistribution } };
  }
}

export function saveStats(stats: PlayerStats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage failures
  }
}

function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  const py = dt.getFullYear();
  const pm = String(dt.getMonth() + 1).padStart(2, '0');
  const pd = String(dt.getDate()).padStart(2, '0');
  return `${py}-${pm}-${pd}`;
}

export function recordDailyOutcome(
  currentStats: PlayerStats,
  session: PuzzleSession
): PlayerStats {
  if (session.mode !== 'daily') return currentStats;

  const won = session.status === 'won';
  const next: PlayerStats = {
    ...currentStats,
    gamesPlayed: currentStats.gamesPlayed + 1,
    gamesWon: currentStats.gamesWon + (won ? 1 : 0),
    guessDistribution: { ...currentStats.guessDistribution },
  };

  if (won) {
    const yesterday = getPreviousDateKey(session.dateKey);
    if (currentStats.lastWonDateKey === session.dateKey) {
      // Already recorded today
      return currentStats;
    }
    const continuesStreak = currentStats.lastWonDateKey === yesterday;
    next.currentStreak = continuesStreak ? currentStats.currentStreak + 1 : 1;
    next.maxStreak = Math.max(currentStats.maxStreak, next.currentStreak);
    next.lastWonDateKey = session.dateKey;

    if (getTotalHintsUsed(session) === 0) {
      next.perfectSolves += 1;
    }

    const total = getTotalGuessesUsed(session);
    if (total <= 4) next.guessDistribution['1-4'] += 1;
    else if (total <= 6) next.guessDistribution['5-6'] += 1;
    else if (total <= 8) next.guessDistribution['7-8'] += 1;
    else if (total <= 10) next.guessDistribution['9-10'] += 1;
    else next.guessDistribution['11-12'] += 1;
  } else {
    next.currentStreak = 0;
  }

  saveStats(next);
  return next;
}

export function getSessionKey(mode: GameMode, dateKey: string, puzzleId: number): string {
  return mode === 'daily' ? `daily_${dateKey}` : `practice_${puzzleId}`;
}

export function createFreshSession(
  puzzle: PuzzleDefinition,
  mode: GameMode,
  dateKey: string
): PuzzleSession {
  return {
    key: getSessionKey(mode, dateKey, puzzle.id),
    puzzleId: puzzle.id,
    mode,
    dateKey,
    activeLinkIndex: 0,
    maxGuesses: MAX_GUESSES,
    links: [
      { guesses: [], solved: false, hintTier: 0, revealedIndices: [] },
      { guesses: [], solved: false, hintTier: 0, revealedIndices: [] },
      { guesses: [], solved: false, hintTier: 0, revealedIndices: [] },
      { guesses: [], solved: false, hintTier: 0, revealedIndices: [] },
    ],
    status: 'playing',
  };
}

export function loadSession(
  puzzle: PuzzleDefinition,
  mode: GameMode,
  dateKey: string
): PuzzleSession {
  const key = getSessionKey(mode, dateKey, puzzle.id);
  try {
    const raw = localStorage.getItem(`${SESSION_PREFIX}${key}`);
    if (!raw) return createFreshSession(puzzle, mode, dateKey);
    const parsed = JSON.parse(raw) as PuzzleSession;
    if (parsed.puzzleId !== puzzle.id || !Array.isArray(parsed.links) || parsed.links.length !== 4) {
      return createFreshSession(puzzle, mode, dateKey);
    }
    return parsed;
  } catch {
    return createFreshSession(puzzle, mode, dateKey);
  }
}

export function saveSession(session: PuzzleSession): void {
  try {
    localStorage.setItem(`${SESSION_PREFIX}${session.key}`, JSON.stringify(session));
  } catch {
    // Ignore storage failures
  }
}

export function getSavedPracticeMap(): Record<number, 'playing' | 'won' | 'lost'> {
  const map: Record<number, 'playing' | 'won' | 'lost'> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(`${SESSION_PREFIX}practice_`)) {
        const raw = localStorage.getItem(k);
        if (raw) {
          const parsed = JSON.parse(raw) as PuzzleSession;
          map[parsed.puzzleId] = parsed.status;
        }
      }
    }
  } catch {
    // Ignore storage failures
  }
  return map;
}
