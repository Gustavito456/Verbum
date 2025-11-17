export enum LetterState {
  Correct = 'correct',
  Present = 'present',
  Absent = 'absent',
  Empty = 'empty',
  Tbd = 'tbd'
}

export interface GameStats {
  gamesPlayed: number;
  wins: number;
  currentStreak: number;
  maxStreak: number;
  guessDistribution: { [key: number]: number };
  totalGuesses: number;
}