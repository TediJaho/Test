import { ALBANIAN_WORDS } from '../konstante';
import { LetterStatus } from '../llojet';

export const getDaySeed = () => {
  const now = new Date();
  const start = new Date(2024, 0, 0);
  const diff = now.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
};

export const getDailySolution = () => {
  const dayIndex = getDaySeed();
  return ALBANIAN_WORDS[dayIndex % ALBANIAN_WORDS.length];
};

export const getRandomSolution = () => {
  return ALBANIAN_WORDS[Math.floor(Math.random() * ALBANIAN_WORDS.length)];
};

export const checkGuess = (guess: string, solution: string): LetterStatus[] => {
  const guessChars = guess.split('');
  const solutionChars = solution.split('');
  const result: LetterStatus[] = Array(guess.length).fill('absent');

  // Check for correct letters first (Greens)
  guessChars.forEach((char, i) => {
    if (char === solutionChars[i]) {
      result[i] = 'correct';
      solutionChars[i] = '_'; // Mark as handled
      guessChars[i] = '_';
    }
  });

  // Check for present letters (Yellows)
  guessChars.forEach((char, i) => {
    if (char !== '_') {
      const indexInSolution = solutionChars.indexOf(char);
      if (indexInSolution > -1) {
        result[i] = 'present';
        solutionChars[indexInSolution] = '_'; // Mark as handled
      }
    }
  });

  return result;
};

export const isValidWord = (word: string) => {
  // In a real app, this should check a massive dictionary. 
  // For this replica, we check our constants.
  return ALBANIAN_WORDS.includes(word);
};