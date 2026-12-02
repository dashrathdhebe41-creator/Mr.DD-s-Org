import type {
  HintTier,
  LinkProgress,
  PlayerStats,
  PuzzleDefinition,
  PuzzleSession,
  TileStatus,
} from '../types/game';

export const MAX_GUESSES = 12;

export function evaluateGuess(guess: string, target: string): TileStatus[] {
  const g = guess.toUpperCase().split('');
  const t = target.toUpperCase().split('');
  const result: TileStatus[] = new Array(t.length).fill('absent');
  const remainingCounts: Record<string, number> = {};

  // First pass: mark exact positional matches
  for (let i = 0; i < t.length; i++) {
    if (g[i] === t[i]) {
      result[i] = 'exact';
    } else {
      remainingCounts[t[i]] = (remainingCounts[t[i]] || 0) + 1;
    }
  }

  // Second pass: mark misplaced matches respecting remaining counts
  for (let i = 0; i < g.length; i++) {
    if (result[i] !== 'exact') {
      const letter = g[i];
      if (remainingCounts[letter] && remainingCounts[letter] > 0) {
        result[i] = 'present';
        remainingCounts[letter] -= 1;
      }
    }
  }

  return result;
}

export function validateGuess(
  rawWord: string,
  requiredLength: number,
  previousGuesses: string[]
): { valid: boolean; reason?: string } {
  const word = rawWord.trim().toUpperCase();
  if (word.length < requiredLength) {
    return { valid: false, reason: `Enter all ${requiredLength} letters` };
  }
  if (!/^[A-Z]+$/.test(word)) {
    return { valid: false, reason: 'Letters A–Z only' };
  }
  if (!/[AEIOUY]/.test(word)) {
    return { valid: false, reason: 'Word must include a vowel' };
  }
  if (/(.)\1\1/.test(word)) {
    return { valid: false, reason: 'Avoid triple repeated letters' };
  }
  if (previousGuesses.includes(word)) {
    return { valid: false, reason: 'Already tried on this link' };
  }
  return { valid: true };
}

export function getTotalGuessesUsed(session: PuzzleSession): number {
  return session.links.reduce((sum, link) => sum + link.guesses.length, 0);
}

export function getTotalHintsUsed(session: PuzzleSession): number {
  return session.links.reduce((sum, link) => sum + link.hintTier, 0);
}

export function getSolvedCount(session: PuzzleSession): number {
  return session.links.filter((l) => l.solved).length;
}

export function getKnownExactMap(link: LinkProgress, target: string): Record<number, string> {
  const exact: Record<number, string> = {};
  for (const idx of link.revealedIndices) {
    exact[idx] = target[idx];
  }
  for (const guess of link.guesses) {
    const evals = evaluateGuess(guess, target);
    evals.forEach((status, idx) => {
      if (status === 'exact') {
        exact[idx] = target[idx];
      }
    });
  }
  return exact;
}

export function getLinkKeyboardState(
  link: LinkProgress,
  target: string
): Record<string, TileStatus> {
  const keyMap: Record<string, TileStatus> = {};
  const priority: Record<TileStatus, number> = {
    empty: 0,
    absent: 1,
    present: 2,
    revealed: 3,
    exact: 4,
  };

  for (const idx of link.revealedIndices) {
    const ch = target[idx];
    keyMap[ch] = 'exact';
  }

  for (const guess of link.guesses) {
    const evals = evaluateGuess(guess, target);
    for (let i = 0; i < guess.length; i++) {
      const ch = guess[i];
      const nextStatus = evals[i];
      const current = keyMap[ch] || 'empty';
      if (priority[nextStatus] > priority[current]) {
        keyMap[ch] = nextStatus;
      }
    }
  }

  return keyMap;
}

export function pickNextRevealIndex(link: LinkProgress, target: string): number | null {
  const known = getKnownExactMap(link, target);
  // Prefer index 0 first, then last letter, then remaining unknowns
  const candidateOrder = [
    0,
    target.length - 1,
    ...Array.from({ length: target.length }, (_, i) => i),
  ];
  for (const idx of candidateOrder) {
    if (known[idx] === undefined && !link.revealedIndices.includes(idx)) {
      return idx;
    }
  }
  // Fallback if all positions were already guessed exact via tile logic
  for (let i = 0; i < target.length; i++) {
    if (!link.revealedIndices.includes(i)) {
      return i;
    }
  }
  return null;
}

export function getHintTierLabel(tier: HintTier): string {
  switch (tier) {
    case 0:
      return 'No Hints';
    case 1:
      return 'T1 Clue';
    case 2:
      return 'T2 Tile';
    case 3:
      return 'T3 Solved';
  }
}

export function buildShareText(
  puzzle: PuzzleDefinition,
  session: PuzzleSession,
  stats: PlayerStats,
  puzzleNumber: number
): string {
  const totalGuesses = getTotalGuessesUsed(session);
  const solvedCount = getSolvedCount(session);
  const headerTag =
    session.mode === 'daily'
      ? `Chainfold #${puzzleNumber}`
      : `Chainfold Practice #${puzzle.id}`;
  const scoreLabel =
    session.status === 'won'
      ? `${totalGuesses}/${session.maxGuesses} guesses`
      : `${solvedCount}/4 links`;
  const streakPart =
    session.mode === 'daily' && stats.currentStreak > 0
      ? ` · Streak ${stats.currentStreak}`
      : '';

  const rows = session.links.map((link, idx) => {
    const target = puzzle.words[idx + 1];
    const hintTag = link.hintTier > 0 ? ` · T${link.hintTier}` : '';
    const lastGuess = link.guesses[link.guesses.length - 1];

    let squareRow = '';
    if (link.solved && link.hintTier === 3 && lastGuess !== target) {
      squareRow = '🟦'.repeat(target.length);
    } else if (lastGuess) {
      const evals = evaluateGuess(lastGuess, target);
      squareRow = evals
        .map((s) => (s === 'exact' ? '🟩' : s === 'present' ? '🟨' : '⬛'))
        .join('');
    } else {
      squareRow = '⬜'.repeat(target.length);
    }

    const attemptsLabel =
      link.guesses.length > 0 ? ` (${link.guesses.length})` : ' (0)';
    return `[${idx + 1}] ${squareRow}${attemptsLabel}${hintTag}`;
  });

  return `${headerTag} · ${scoreLabel}${streakPart}\n\n${rows.join('\n')}`;
}
