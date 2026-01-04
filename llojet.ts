export type LetterStatus = 'correct' | 'present' | 'absent' | 'initial';

export type WordStats = {
  [key: string]: LetterStatus;
};

export type GameStatus = 'playing' | 'won' | 'lost';

export type GameMode = 'daily' | 'practice';

export interface GameState {
  guesses: string[];
  currentGuess: string;
  gameStatus: GameStatus;
  lastPlayedDate: string | null; // For daily mode
  solution: string;
}

export interface Stats {
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  maxStreak: number;
  guesses: Record<number, number>; // Distribution 1-6
}