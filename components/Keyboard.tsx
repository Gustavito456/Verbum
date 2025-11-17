
import React, { useMemo } from 'react';
import { LetterState } from '../types';
import { getGuessStates } from '../utils/gameUtils';
import { normalize } from '../utils/textUtils';

interface KeyboardProps {
  onChar: (value: string) => void;
  onDelete: () => void;
  onEnter: () => void;
  guesses: string[];
  solution: string;
}

const Key: React.FC<{
  value: string;
  status?: LetterState;
  onClick: (value: string) => void;
  width?: number;
}> = ({ value, status, onClick, width = 40 }) => {
  
  const statusClasses = {
    [LetterState.Correct]: 'bg-green-600 text-white',
    [LetterState.Present]: 'bg-yellow-500 text-white',
    [LetterState.Absent]: 'bg-gray-700 text-white',
  };

  const classes = `
    h-14 flex items-center justify-center rounded uppercase font-bold cursor-pointer select-none
    transition-colors duration-150 active:scale-95
    ${status ? statusClasses[status] : 'bg-gray-500 hover:bg-gray-600'}
  `;

  return (
    <button style={{ width: `${width}px` }} className={classes} onClick={() => onClick(value)}>
      {value}
    </button>
  );
};


const Keyboard: React.FC<KeyboardProps> = ({ onChar, onDelete, onEnter, guesses, solution }) => {
  const charStatuses = useMemo(() => {
    const statuses: { [key: string]: LetterState } = {};
    
    guesses.forEach(guess => {
      const states = getGuessStates(guess, solution);
      const normalizedGuessChars = normalize(guess).split('');

      normalizedGuessChars.forEach((char, i) => {
        const currentState = statuses[char];
        const newState = states[i];

        if (newState === LetterState.Correct) {
          statuses[char] = LetterState.Correct;
        } else if (newState === LetterState.Present && currentState !== LetterState.Correct) {
          statuses[char] = LetterState.Present;
        } else if (newState === LetterState.Absent && !statuses[char]) {
          statuses[char] = LetterState.Absent;
        }
      });
    });
    
    return statuses;
  }, [guesses, solution]);

  const onClick = (value: string) => {
    if (value === 'ENTER') {
      onEnter();
    } else if (value === 'DELETE') {
      onDelete();
    } else {
      onChar(value.toLowerCase());
    }
  };

  const keys1 = ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'];
  const keys2 = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'];
  const keys3 = ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'DELETE'];

  return (
    <div className="w-full max-w-lg mx-auto">
      <div className="flex justify-center gap-1.5 mb-1.5">
        {keys1.map(key => <Key key={key} value={key} onClick={onClick} status={charStatuses[key.toLowerCase()]} />)}
      </div>
      <div className="flex justify-center gap-1.5 mb-1.5">
        {keys2.map(key => <Key key={key} value={key} onClick={onClick} status={charStatuses[key.toLowerCase()]} />)}
      </div>
      <div className="flex justify-center gap-1.5">
        {keys3.map(key => (
          <Key 
            key={key} 
            value={key} 
            onClick={onClick} 
            status={charStatuses[key.toLowerCase()]} 
            width={key.length > 1 ? 65 : 40}
          />
        ))}
      </div>
    </div>
  );
};

export default Keyboard;
