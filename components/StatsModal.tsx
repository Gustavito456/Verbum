
import React from 'react';
import { GameStats, LetterState } from '../types';
import { MAX_TRIES } from '../constants';
import { getGuessStates } from '../utils/gameUtils';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: GameStats;
  isGameOver: boolean;
  isWin: boolean;
  solution: string;
  onNewGame: () => void;
  guesses: string[];
  showToast: (message: string) => void;
}

const StatItem: React.FC<{ label: string; value: number | string }> = ({ label, value }) => (
  <div className="flex flex-col items-center">
    <div className="text-3xl font-bold">{value}</div>
    <div className="text-sm text-gray-400 text-center">{label}</div>
  </div>
);

const GuessDistribution: React.FC<{ dist: { [key: number]: number } }> = ({ dist }) => {
  const maxVal = Math.max(...(Object.values(dist) as number[]), 1);
  return (
    <div className="w-full">
      <h3 className="text-xl font-bold text-center mb-2">Distribuição de Tentativas</h3>
      {Array.from(Array(MAX_TRIES)).map((_, i) => {
        const attempts = i + 1;
        const count = dist[attempts] || 0;
        const widthPercent = (count / maxVal) * 100;
        return (
          <div key={i} className="flex items-center text-sm mb-1">
            <div className="w-4">{attempts}</div>
            <div className="flex-1 ml-2">
              <div
                className="bg-gray-600 h-5 text-white font-bold flex items-center justify-end pr-2"
                style={{ width: `${widthPercent > 0 ? widthPercent : 0}%`, minWidth: '20px' }}
              >
                {count}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};


const StatsModal: React.FC<StatsModalProps> = ({ isOpen, onClose, stats, isGameOver, isWin, solution, onNewGame, guesses, showToast }) => {
  if (!isOpen) return null;

  const handleShare = () => {
    const emojiMap = {
      [LetterState.Correct]: '🟩',
      [LetterState.Present]: '🟨',
      [LetterState.Absent]: '⬛',
    };

    const title = `Verbum ${isWin ? guesses.length : 'X'}/${MAX_TRIES}\n\n`;

    const grid = guesses.map(guess => {
      const states = getGuessStates(guess, solution);
      return states.map(state => emojiMap[state] || '⬛').join('');
    }).join('\n');

    const shareText = title + grid;
    navigator.clipboard.writeText(shareText).then(() => {
      showToast('Resultados copiados!');
    });
  };

  const winPercentage = stats.gamesPlayed > 0 ? Math.round((stats.wins / stats.gamesPlayed) * 100) : 0;
  const losses = stats.gamesPlayed - stats.wins;
  const avgGuesses = stats.wins > 0 ? (stats.totalGuesses / stats.wins).toFixed(2) : '0.00';
  
  const title = isGameOver ? (isWin ? "Você Venceu!" : "Você Perdeu!") : "Estatísticas";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-gray-800 text-white p-6 sm:p-8 rounded-lg shadow-xl w-11/12 max-w-md flex flex-col items-center gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-2xl font-bold">{title}</h2>

        {isGameOver && !isWin && (
            <p className="text-center">A palavra era: <strong className="uppercase text-green-400 tracking-widest">{solution}</strong></p>
        )}

        <div className="grid grid-cols-3 gap-4 w-full text-center my-4">
          <StatItem label="Jogos" value={stats.gamesPlayed} />
          <StatItem label="Vitórias %" value={winPercentage} />
          <StatItem label="Derrotas" value={losses} />
          <StatItem label="Sequência Atual" value={stats.currentStreak} />
          <StatItem label="Melhor Sequência" value={stats.maxStreak} />
          <StatItem label="Média Tentativas" value={avgGuesses} />
        </div>
        
        <GuessDistribution dist={stats.guessDistribution} />
        
        <div className="w-full flex flex-col items-center gap-3 mt-4">
            {isGameOver && (
                <button
                    onClick={handleShare}
                    className="w-full px-6 py-2 rounded bg-blue-600 hover:bg-blue-700 transition-colors font-semibold"
                >
                    Compartilhar
                </button>
            )}
            <div className="w-full flex gap-3">
                <button
                    onClick={onClose}
                    className="flex-1 px-6 py-2 rounded bg-gray-600 hover:bg-gray-700 transition-colors font-semibold"
                >
                    {isGameOver ? "Ver Grade" : "Fechar"}
                </button>
                {isGameOver && (
                    <button
                        onClick={onNewGame}
                        className="flex-1 px-6 py-2 rounded bg-green-600 hover:bg-green-700 transition-colors font-semibold"
                    >
                        Jogar Novamente
                    </button>
                )}
            </div>
        </div>

      </div>
    </div>
  );
};

export default StatsModal;
