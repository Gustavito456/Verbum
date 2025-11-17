
import React, { useState, useEffect, useCallback } from 'react';
import Grid from './components/Grid';
import Keyboard from './components/Keyboard';
import StatsModal from './components/StatsModal';
import Toast from './components/Toast';
import { getNewSolution, isWordValid } from './services/wordService';
import { MAX_TRIES, WORD_LENGTH } from './constants';
import { GameStats } from './types';
import { normalize } from './utils/textUtils';

const App: React.FC = () => {
  const [solution, setSolution] = useState<string>(getNewSolution());
  const [guesses, setGuesses] = useState<string[]>([]);
  const [currentGuess, setCurrentGuess] = useState<string>('');
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [isWin, setIsWin] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>('');
  const [isStatsModalOpen, setIsStatsModalOpen] = useState<boolean>(false);
  const [isRevealing, setIsRevealing] = useState<boolean>(false);
  
  const [stats, setStats] = useState<GameStats>(() => {
    const savedStats = localStorage.getItem('verbum-stats');
    if (savedStats) {
      const parsedStats = JSON.parse(savedStats);
      return { ...parsedStats, totalGuesses: parsedStats.totalGuesses || 0 };
    }
    return {
      gamesPlayed: 0,
      wins: 0,
      currentStreak: 0,
      maxStreak: 0,
      guessDistribution: {},
      totalGuesses: 0,
    };
  });

  useEffect(() => {
    localStorage.setItem('verbum-stats', JSON.stringify(stats));
  }, [stats]);

  const showToast = (message: string) => {
    setToastMessage(message);
  };

  const handleNewGame = () => {
    setSolution(getNewSolution());
    setGuesses([]);
    setCurrentGuess('');
    setIsGameOver(false);
    setIsWin(false);
    setIsStatsModalOpen(false);
    setIsRevealing(false);
  };
  
  const handleEnter = useCallback(() => {
    if (isGameOver || isRevealing) {
      return;
    }

    if (currentGuess.length !== WORD_LENGTH) {
      showToast('Letras insuficientes');
      return;
    }

    if (!isWordValid(currentGuess)) {
      showToast('Palavra não encontrada');
      return;
    }

    setIsRevealing(true);
    const newGuesses = [...guesses, currentGuess];
    setGuesses(newGuesses);
    setCurrentGuess('');

    const gameWon = normalize(currentGuess) === normalize(solution);
    const gameLost = newGuesses.length === MAX_TRIES && !gameWon;
    
    // Total animation time: (last tile delay) + (animation duration)
    const animationDuration = (WORD_LENGTH - 1) * 200 + 500;

    // Wait for reveal animation to complete
    setTimeout(() => {
        setIsRevealing(false);

        if (gameWon || gameLost) {
            setIsGameOver(true);
            setIsWin(gameWon);
            
            setStats(prevStats => {
              const newGamesPlayed = prevStats.gamesPlayed + 1;
              const newWins = gameWon ? prevStats.wins + 1 : prevStats.wins;
              const newCurrentStreak = gameWon ? prevStats.currentStreak + 1 : 0;
              const newMaxStreak = Math.max(prevStats.maxStreak, newCurrentStreak);
              
              const newGuessDistribution = { ...prevStats.guessDistribution };
              if (gameWon) {
                const guessCount = newGuesses.length;
                newGuessDistribution[guessCount] = (newGuessDistribution[guessCount] || 0) + 1;
              }

              const newTotalGuesses = gameWon
                ? prevStats.totalGuesses + newGuesses.length
                : prevStats.totalGuesses;

              return {
                gamesPlayed: newGamesPlayed,
                wins: newWins,
                currentStreak: newCurrentStreak,
                maxStreak: newMaxStreak,
                guessDistribution: newGuessDistribution,
                totalGuesses: newTotalGuesses,
              };
            });

            setTimeout(() => setIsStatsModalOpen(true), 500);
        }
    }, animationDuration);

  }, [currentGuess, guesses, isGameOver, solution, isRevealing]);

  const handleChar = useCallback((char: string) => {
    if (currentGuess.length < WORD_LENGTH && !isGameOver && !isRevealing) {
      setCurrentGuess(prev => prev + char.toLowerCase());
    }
  }, [currentGuess, isGameOver, isRevealing]);

  const handleDelete = useCallback(() => {
    if (!isRevealing) {
        setCurrentGuess(prev => prev.slice(0, -1));
    }
  }, [isRevealing]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isGameOver || isStatsModalOpen) return;
      if (event.key === 'Enter') {
        handleEnter();
      } else if (event.key === 'Backspace') {
        handleDelete();
      } else {
        const key = event.key.toLowerCase();
        if (key.length === 1 && key >= 'a' && key <= 'z') {
          handleChar(key);
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleEnter, handleDelete, handleChar, isGameOver, isStatsModalOpen]);
  
  return (
    <div className="flex flex-col h-screen max-w-lg mx-auto p-4">
      <header className="flex items-center justify-between pb-4 border-b border-gray-600 mb-4">
        <h1 className="text-4xl font-bold tracking-tighter">Verbum</h1>
        <button onClick={() => setIsStatsModalOpen(true)} className="text-white">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </button>
      </header>

      <main className="flex-grow flex flex-col items-center justify-center">
        <Grid 
          guesses={guesses} 
          currentGuess={currentGuess} 
          solution={solution}
          isRevealing={isRevealing}
          turn={guesses.length}
        />
      </main>
      
      <footer className="w-full">
        <Keyboard 
          onChar={handleChar}
          onDelete={handleDelete}
          onEnter={handleEnter}
          guesses={guesses}
          solution={solution}
        />
      </footer>
      
      <Toast message={toastMessage} onHide={() => setToastMessage('')} />
      
      <StatsModal 
        isOpen={isStatsModalOpen}
        onClose={() => setIsStatsModalOpen(false)}
        stats={stats}
        isGameOver={isGameOver}
        isWin={isWin}
        solution={solution}
        onNewGame={handleNewGame}
        guesses={guesses}
        showToast={showToast}
      />
    </div>
  );
};

export default App;
