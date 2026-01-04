import React, { useEffect } from 'react';
import { KEYBOARD_ROWS } from '../konstante';
import { LetterStatus } from '../llojet';
import { Delete } from 'lucide-react';

interface KeyboardProps {
  onChar: (char: string) => void;
  onDelete: () => void;
  onEnter: () => void;
  guesses: string[];
  solution: string;
}

export const Tastiera: React.FC<KeyboardProps> = ({
  onChar,
  onDelete,
  onEnter,
  guesses,
  solution,
}) => {
  const [charStatuses, setCharStatuses] = React.useState<{ [key: string]: LetterStatus }>({});

  useEffect(() => {
    const statuses: { [key: string]: LetterStatus } = {};

    guesses.forEach((guess) => {
      guess.split('').forEach((letter, i) => {
        if (!solution.includes(letter)) {
          if (statuses[letter] !== 'correct' && statuses[letter] !== 'present') {
            statuses[letter] = 'absent';
          }
        } else if (letter === solution[i]) {
          statuses[letter] = 'correct';
        } else if (statuses[letter] !== 'correct') {
          statuses[letter] = 'present';
        }
      });
    });

    setCharStatuses(statuses);
  }, [guesses, solution]);

  const getKeyStyle = (key: string) => {
    const status = charStatuses[key];
    let base = "flex-1 flex items-center justify-center rounded-md font-bold cursor-pointer select-none uppercase h-14 text-sm ";
    
    if (key.length > 1) {
      base += "text-xs px-1 "; // Smaller text for ENTER
    }

    switch (status) {
      case 'correct':
        return base + "bg-[#6aaa64] dark:bg-[#538d4e] text-white";
      case 'present':
        return base + "bg-[#c9b458] dark:bg-[#b59f3b] text-white";
      case 'absent':
        return base + "bg-[#787c7e] dark:bg-[#3a3a3c] text-white";
      default:
        return base + "bg-[#d3d6da] dark:bg-[#818384] text-black dark:text-white active:bg-[#878a8c] dark:active:bg-[#565758]";
    }
  };

  const handleClick = (key: string) => {
    if (key === 'ENTER') {
      onEnter();
    } else if (key === 'BACKSPACE') {
      onDelete();
    } else {
      onChar(key);
    }
  };

  return (
    <div className="w-full max-w-[500px] mx-auto px-2 pb-8 pt-2 select-none">
      {KEYBOARD_ROWS.map((row, i) => (
        <div key={i} className="flex gap-1.5 mb-2 justify-center touch-manipulation">
          {row.map((key) => (
            <div
              key={key}
              onClick={() => handleClick(key)}
              className={getKeyStyle(key)}
              style={{ flexGrow: key.length > 1 ? 1.5 : 1 }}
            >
              {key === 'BACKSPACE' ? <Delete size={24} /> : key}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};