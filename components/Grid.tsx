
import React, { useState, useEffect } from 'react';
import { MAX_TRIES, WORD_LENGTH } from '../constants';
import { LetterState } from '../types';
import { getGuessStates } from '../utils/gameUtils';

interface GridProps {
  guesses: string[];
  currentGuess: string;
  solution: string;
  isRevealing: boolean;
  turn: number;
}

const Tile: React.FC<{ letter: string; state: LetterState; isRevealing: boolean; position: number }> = ({ letter, state, isRevealing, position }) => {
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    if (isRevealing) {
      const timer = setTimeout(() => setIsFlipped(true), position * 200);
      return () => clearTimeout(timer);
    }
  }, [isRevealing, position]);
  
  const isRevealed = !isRevealing || isFlipped;

  const baseClasses = "w-14 h-14 sm:w-16 sm:h-16 border-2 flex items-center justify-center text-3xl font-bold uppercase transition-all duration-500 ease-in-out";
  
  const stateClasses = {
    [LetterState.Correct]: 'bg-green-600 border-green-600',
    [LetterState.Present]: 'bg-yellow-500 border-yellow-500',
    [LetterState.Absent]: 'bg-gray-700 border-gray-700',
    [LetterState.Empty]: 'bg-transparent border-gray-500',
    [LetterState.Tbd]: 'bg-transparent border-gray-400 text-white',
  };

  const frontFaceClasses = `${baseClasses} ${stateClasses[LetterState.Tbd]} ${!!letter && 'border-gray-300'}`;
  const backFaceClasses = `absolute top-0 left-0 ${baseClasses} ${stateClasses[state]}`;

  const commonStyle: React.CSSProperties = {
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
  };
  
  const frontFaceStyle: React.CSSProperties = {
    ...commonStyle,
    transform: isRevealed ? 'rotateX(-180deg)' : 'rotateX(0deg)',
  };

  const backFaceStyle: React.CSSProperties = {
    ...commonStyle,
    transform: isRevealed ? 'rotateX(0deg)' : 'rotateX(180deg)',
  };

  return (
    <div className="relative" style={{ perspective: '1000px' }}>
      <div style={frontFaceStyle} className={frontFaceClasses}>
        {letter?.toUpperCase()}
      </div>
      <div style={backFaceStyle} className={backFaceClasses}>
        {letter?.toUpperCase()}
      </div>
    </div>
  );
};


const CompletedRow: React.FC<{ guess: string; solution: string; isRevealing: boolean }> = ({ guess, solution, isRevealing }) => {
  const states = getGuessStates(guess, solution);
  
  return (
    <div className="grid grid-cols-5 gap-1.5">
      {states.map((state, i) => (
         <Tile key={i} letter={guess[i]} state={state} isRevealing={isRevealing} position={i} />
      ))}
    </div>
  );
};


const CurrentRow: React.FC<{ guess: string }> = ({ guess }) => {
  const letters = guess.padEnd(WORD_LENGTH, ' ').split('');
  return (
    <div className="grid grid-cols-5 gap-1.5">
      {letters.map((letter, i) => (
        <div key={i} className={`w-14 h-14 sm:w-16 sm:h-16 border-2 flex items-center justify-center text-3xl font-bold uppercase ${letter.trim() ? 'border-gray-400' : 'border-gray-600'}`}>
          {letter.toUpperCase()}
        </div>
      ))}
    </div>
  );
};

const EmptyRow: React.FC<{}> = () => {
  return (
    <div className="grid grid-cols-5 gap-1.5">
      {Array.from(Array(WORD_LENGTH)).map((_, i) => (
        <div key={i} className="w-14 h-14 sm:w-16 sm:h-16 border-2 border-gray-600" />
      ))}
    </div>
  );
};


const Grid: React.FC<GridProps> = ({ guesses, currentGuess, solution, isRevealing, turn }) => {
  const empties = guesses.length < MAX_TRIES - 1 ? Array.from(Array(MAX_TRIES - 1 - guesses.length)) : [];

  return (
    <div className="grid grid-rows-6 gap-1.5 mb-4">
      {guesses.map((guess, i) => (
        <CompletedRow 
          key={i} 
          guess={guess} 
          solution={solution}
          isRevealing={isRevealing && turn - 1 === i}
        />
      ))}
      {guesses.length < MAX_TRIES && <CurrentRow guess={currentGuess} />}
      {empties.map((_, i) => (
        <EmptyRow key={i} />
      ))}
    </div>
  );
};

export default Grid;