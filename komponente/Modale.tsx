import React from 'react';
import { Stats, GameStatus } from '../llojet';
import { X, Lock, Moon } from 'lucide-react';

interface ModalBaseProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title: string;
}

const ModalBase: React.FC<ModalBaseProps> = ({ isOpen, onClose, children, title }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-[#121213] dark:text-white rounded-lg shadow-xl w-full max-w-sm overflow-hidden animate-pop border dark:border-gray-800">
        <div className="flex justify-between items-center p-4 border-b dark:border-gray-800">
          <h2 className="text-xl font-bold font-serif-header">{title}</h2>
          <button onClick={onClose} className="text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white">
            <X />
          </button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
};

export const PaywallModal: React.FC<{ isOpen: boolean; onClose: () => void; onPurchase: () => void }> = ({
  isOpen, onClose, onPurchase
}) => (
  <ModalBase isOpen={isOpen} onClose={onClose} title="Fjalëz Premium">
    <div className="flex flex-col items-center text-center space-y-4">
      <div className="bg-yellow-100 dark:bg-yellow-900/30 p-4 rounded-full">
        <Lock className="w-12 h-12 text-yellow-600 dark:text-yellow-500" />
      </div>
      <h3 className="text-lg font-semibold">Zhblloko Modin e Praktikës</h3>
      <p className="text-gray-600 dark:text-gray-300 text-sm">
        Luaj pa limit! Praktikoni aftësitë tuaja në Fjalëz sa të dëshironi me versionin tonë Premium.
      </p>
      <button 
        onClick={onPurchase}
        className="w-full bg-black dark:bg-white text-white dark:text-black py-3 rounded-full font-bold text-sm uppercase hover:bg-gray-800 dark:hover:bg-gray-200 transition"
      >
        Bli Premium - 5 USD
      </button>
      <p className="text-xs text-gray-500">
        via Play Store
      </p>
    </div>
  </ModalBase>
);

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: Stats;
  gameStatus: GameStatus;
  solution: string;
  nextGameTime: string;
}

export const StatsModal: React.FC<StatsModalProps> = ({ isOpen, onClose, stats, gameStatus, solution, nextGameTime }) => (
  <ModalBase isOpen={isOpen} onClose={onClose} title="Statistika">
    <div className="flex justify-between mb-6">
      <StatItem value={stats.gamesPlayed} label="Luajtur" />
      <StatItem value={stats.gamesWon} label="Fituar %" suffix="%" />
      <StatItem value={stats.currentStreak} label="Rresht" />
      <StatItem value={stats.maxStreak} label="Max Rresht" />
    </div>

    <h3 className="font-bold text-sm uppercase mb-3">Shpërndarja e Gjetjeve</h3>
    <div className="space-y-2 mb-6">
      {[1, 2, 3, 4, 5, 6].map((idx) => (
        <div key={idx} className="flex items-center text-xs">
          <span className="w-4 mr-2">{idx}</span>
          <div 
            className={`h-5 ${stats.guesses[idx] > 0 ? 'bg-gray-500 dark:bg-gray-400' : 'bg-gray-200 dark:bg-gray-700'} text-white dark:text-black flex items-center justify-end px-2 min-w-[20px]`}
            style={{ width: `${Math.max(5, (stats.guesses[idx] / Math.max(1, stats.gamesPlayed)) * 100)}%` }}
          >
            {stats.guesses[idx]}
          </div>
        </div>
      ))}
    </div>

    {gameStatus !== 'playing' && (
      <div className="border-t dark:border-gray-700 pt-4 text-center">
        <div className="text-lg font-bold mb-2 uppercase">
          {gameStatus === 'won' ? 'E Gjetët!' : 'Fjala Ishte'}
        </div>
        <div className="text-3xl font-serif-header font-bold mb-4 tracking-wider text-black dark:text-white">
          {solution}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col items-center justify-center border-r dark:border-gray-700">
            <span className="uppercase text-xs font-bold">Fjala Tjetër</span>
            <span className="text-2xl font-mono">{nextGameTime}</span>
          </div>
          <button 
            onClick={() => window.location.reload()}
            className="bg-[#6aaa64] dark:bg-[#538d4e] text-white rounded-full font-bold uppercase text-sm px-6 py-2 shadow-lg"
          >
            Ndajeni
          </button>
        </div>
      </div>
    )}
  </ModalBase>
);

const StatItem: React.FC<{ value: number; label: string; suffix?: string }> = ({ value, label, suffix }) => (
  <div className="flex flex-col items-center w-1/4">
    <div className="text-3xl font-bold">{value}{suffix}</div>
    <div className="text-xs text-center text-gray-500 dark:text-gray-400">{label}</div>
  </div>
);

export const SettingsModal: React.FC<{ isOpen: boolean; onClose: () => void; isDarkMode: boolean; toggleDarkMode: () => void }> = ({
  isOpen, onClose, isDarkMode, toggleDarkMode
}) => (
  <ModalBase isOpen={isOpen} onClose={onClose} title="Cilësimet">
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b dark:border-gray-700 pb-4">
        <div className="flex items-center gap-2">
          <Moon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          <div>
            <div className="text-lg">Dark Mode</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Ndrysho temën në të errët</div>
          </div>
        </div>
        <button 
          onClick={toggleDarkMode}
          className={`w-12 h-6 rounded-full transition-colors relative ${isDarkMode ? 'bg-[#6aaa64] dark:bg-[#538d4e]' : 'bg-gray-300'}`}
        >
          <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${isDarkMode ? 'left-7' : 'left-1'}`} />
        </button>
      </div>
      
      <div className="text-xs text-gray-400 pt-4 text-center">
        <p>© 2024 Fjalëz - Albanian Wordle</p>
        <p>Replica for educational purposes</p>
      </div>
    </div>
  </ModalBase>
);