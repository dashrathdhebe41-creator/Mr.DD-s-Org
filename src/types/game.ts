export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'ROUND_SUMMARY';

export type GameMode = 'daily' | 'practice';

export type TileStatus = 'exact' | 'present' | 'absent' | 'empty' | 'revealed';

export type HintTier = 0 | 1 | 2 | 3;

export interface PuzzleDefinition {
  id: number;
  title: string;
  words: [string, string, string, string, string, string];
  bridges: [string, string, string, string, string];
  clues: [string, string, string, string];
}

export interface LinkProgress {
  guesses: string[];
  solved: boolean;
  hintTier: HintTier;
  revealedIndices: number[];
}

export interface PuzzleSession {
  key: string;
  puzzleId: number;
  mode: GameMode;
  dateKey: string;
  activeLinkIndex: 0 | 1 | 2 | 3;
  maxGuesses: number;
  links: [LinkProgress, LinkProgress, LinkProgress, LinkProgress];
  status: 'playing' | 'won' | 'lost';
  completedAt?: string;
}

export interface PlayerStats {
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  maxStreak: number;
  perfectSolves: number;
  lastWonDateKey: string | null;
  guessDistribution: {
    '1-4': number;
    '5-6': number;
    '7-8': number;
    '9-10': number;
    '11-12': number;
  };
}
