import React from 'react';
import { MAX_CHALLENGES, WORD_LENGTH } from '../konstante';
import { checkGuess } from '../sherbime/logjikaLojes';

interface GridProps {
  currentGuess: string;
  guesses: string[];
  solution: string;
  isShake: boolean;
}

export const Rrjeti: React.FC<GridProps> = ({ currentGuess, guesses, solution, isShake }) => {
  const empties =
    guesses.length < MAX_CHALLENGES - 1
      ? Array.from(Array(MAX_CHALLENGES - 1 - guesses.length))
      : [];

  return (
    <div className="flex-1 flex justify-center items-center p-2 overflow-y-auto">
      <div className="grid grid-rows-6 gap-1.5 w-[350px] max-w-full aspect-[5/6]">
        {guesses.map((guess, i) => (
          <CompletedRow key={i} guess={guess} solution={solution} />
        ))}
        {guesses.length < MAX_CHALLENGES && (
          <CurrentRow guess={currentGuess} isShake={isShake} />
        )}
        {empties.map((_, i) => (
          <EmptyRow key={i} />
        ))}
      </div>
    </div>
  );
};

const CompletedRow: React.FC<{ guess: string; solution: string }> = ({ guess, solution }) => {
  const statuses = checkGuess(guess, solution);

  return (
    <div className="grid grid-cols-5 gap-1.5">
      {guess.split('').map((letter, i) => (
        <div
          key={i}
          className={`
            w-full h-full border-2 flex items-center justify-center text-3xl font-bold uppercase select-none text-white
            animate-flip
            ${statuses[i] === 'correct' ? 'bg-[#6aaa64] border-[#6aaa64] dark:bg-[#538d4e] dark:border-[#538d4e]' : ''}
            ${statuses[i] === 'present' ? 'bg-[#c9b458] border-[#c9b458] dark:bg-[#b59f3b] dark:border-[#b59f3b]' : ''}
            ${statuses[i] === 'absent' ? 'bg-[#787c7e] border-[#787c7e] dark:bg-[#3a3a3c] dark:border-[#3a3a3c]' : ''}
          `}
          style={{ animationDelay: `${i * 300}ms` }}
        >
          {letter}
        </div>
      ))}
    </div>
  );
};

const CurrentRow: React.FC<{ guess: string; isShake: boolean }> = ({ guess, isShake }) => {
  const splitGuess = guess.split('');
  const emptyCells = Array.from(Array(WORD_LENGTH - splitGuess.length));

  return (
    <div className={`grid grid-cols-5 gap-1.5 ${isShake ? 'animate-shake' : ''}`}>
      {splitGuess.map((letter, i) => (
        <div
          key={i}
          className="w-full h-full border-2 border-[#878a8c] dark:border-[#565758] flex items-center justify-center text-3xl font-bold uppercase select-none text-black dark:text-white animate-pop"
        >
          {letter}
        </div>
      ))}
      {emptyCells.map((_, i) => (
        <div
          key={i}
          className="w-full h-full border-2 border-[#d3d6da] dark:border-[#3a3a3c] flex items-center justify-center"
        ></div>
      ))}
    </div>
  );
};

const EmptyRow: React.FC = () => {
  const emptyCells = Array.from(Array(WORD_LENGTH));
  return (
    <div className="grid grid-cols-5 gap-1.5">
      {emptyCells.map((_, i) => (
        <div
          key={i}
          className="w-full h-full border-2 border-[#d3d6da] dark:border-[#3a3a3c] flex items-center justify-center"
        ></div>
      ))}
    </div>
  );
};