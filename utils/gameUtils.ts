
import { LetterState } from '../types';
import { WORD_LENGTH } from '../constants';
import { normalize } from './textUtils';

export const getGuessStates = (guess: string, solution: string): LetterState[] => {
  const normalizedGuess = normalize(guess);
  const normalizedSolution = normalize(solution);
  
  const solutionLetters: (string | null)[] = normalizedSolution.split('');
  const guessLetters = normalizedGuess.split('');

  const states: LetterState[] = Array(WORD_LENGTH).fill(LetterState.Absent);

  // First pass for correct letters
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guessLetters[i] === solutionLetters[i]) {
      states[i] = LetterState.Correct;
      solutionLetters[i] = null; // Mark as used
    }
  }

  // Second pass for present letters
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (states[i] === LetterState.Correct) {
      continue;
    }
    const letterIndex = solutionLetters.indexOf(guessLetters[i]);
    if (letterIndex !== -1) {
      states[i] = LetterState.Present;
      solutionLetters[letterIndex] = null; // Mark as used
    }
  }

  return states;
};
