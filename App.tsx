import React, { useState, useEffect, useCallback } from 'react';
import { Menu, HelpCircle, BarChart2, Settings } from 'lucide-react';
import { Grid } from './components/Grid';
import { Keyboard } from './components/Keyboard';
import { WelcomeScreen } from './components/WelcomeScreen';
import { PaywallModal, StatsModal, SettingsModal } from './components/Modals';
import { 
  WORD_LENGTH, 
  MAX_CHALLENGES, 
  SUCCESS_MESSAGES 
} from './constants';
import { 
  getDailySolution, 
  getRandomSolution, 
  isValidWord 
} from './services/gameLogic';
import { 
  loadGameState, 
  saveGameState, 
  loadStats, 
  saveStats, 
  isPremiumUser, 
  setPremiumUser,
  loadDarkMode,
  saveDarkMode
} from './services/storage';
import { GameMode, GameStatus, GameState } from './types';

function App() {
  // --- State ---
  const [showWelcome, setShowWelcome] = useState(true);
  const [mode, setMode] = useState<GameMode>('daily');
  const [solution, setSolution] = useState<string>('');
  const [guesses, setGuesses] = useState<string[]>([]);
  const [currentGuess, setCurrentGuess] = useState<string>('');
  const [gameStatus, setGameStatus] = useState<GameStatus>('playing');
  const [isShake, setIsShake] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Modals
  const [showPaywall, setShowPaywall] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Timer
  const [nextGameTime, setNextGameTime] = useState('');

  // --- Initialization ---
  useEffect(() => {
    initGame('daily');
    const timer = setInterval(updateNextGameTimer, 1000);
    
    // Theme Init
    const savedDark = loadDarkMode();
    setIsDarkMode(savedDark);
    if (savedDark) {
      document.documentElement.classList.add('dark');
    }

    return () => clearInterval(timer);
  }, []);

  const initGame = (targetMode: GameMode) => {
    let sol = '';
    const today = new Date().toDateString();

    if (targetMode === 'daily') {
      const saved = loadGameState(false);
      
      // If saved state exists and matches today, load it
      if (saved && saved.lastPlayedDate === today) {
        sol = saved.solution;
        setGuesses(saved.guesses);
        setGameStatus(saved.gameStatus);
        // If game is in progress or done, maybe we skip welcome? 
        // For now, we respect the default showWelcome=true to satisfy the "Home Screen" requirement.
      } else {
        // New daily game
        sol = getDailySolution();
        setGuesses([]);
        setGameStatus('playing');
      }
    } else {
      // Practice Mode
      const saved = loadGameState(true);
      if (saved && saved.gameStatus === 'playing') {
        sol = saved.solution;
        setGuesses(saved.guesses);
        setGameStatus(saved.gameStatus);
      } else {
        sol = getRandomSolution();
        setGuesses([]);
        setGameStatus('playing');
      }
    }
    setSolution(sol);
    setMode(targetMode);
    setCurrentGuess('');
  };

  const updateNextGameTimer = () => {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setHours(24, 0, 0, 0);
    const diff = tomorrow.getTime() - now.getTime();
    
    const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((diff % (1000 * 60)) / 1000);
    
    setNextGameTime(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
  };

  // --- Theme Handler ---
  const toggleDarkMode = () => {
    const newVal = !isDarkMode;
    setIsDarkMode(newVal);
    saveDarkMode(newVal);
    if (newVal) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // --- Interaction Handlers ---
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2000);
  };

  const handleChar = useCallback((char: string) => {
    if (showWelcome) return; // Disable input on welcome screen
    if (gameStatus !== 'playing' || currentGuess.length >= WORD_LENGTH) return;
    setCurrentGuess((prev) => prev + char);
  }, [gameStatus, currentGuess, showWelcome]);

  const handleDelete = useCallback(() => {
    if (showWelcome) return;
    if (gameStatus !== 'playing') return;
    setCurrentGuess((prev) => prev.slice(0, -1));
  }, [gameStatus, showWelcome]);

  const handleEnter = useCallback(() => {
    if (showWelcome) {
      setShowWelcome(false);
      return;
    }

    if (gameStatus !== 'playing') return;
    
    if (currentGuess.length !== WORD_LENGTH) {
      setIsShake(true);
      showToast('Fjala duhet të ketë 5 shkronja');
      setTimeout(() => setIsShake(false), 600);
      return;
    }

    if (!isValidWord(currentGuess)) {
      setIsShake(true);
      showToast('Nuk është në listën e fjalëve');
      setTimeout(() => setIsShake(false), 600);
      return;
    }

    const newGuesses = [...guesses, currentGuess];
    setGuesses(newGuesses);
    setCurrentGuess('');

    let newStatus: GameStatus = 'playing';
    
    if (currentGuess === solution) {
      newStatus = 'won';
      showToast(SUCCESS_MESSAGES[Math.floor(Math.random() * SUCCESS_MESSAGES.length)]);
      setTimeout(() => setShowStats(true), 1500);
      updateStats(true, newGuesses.length);
    } else if (newGuesses.length >= MAX_CHALLENGES) {
      newStatus = 'lost';
      showToast(solution);
      setTimeout(() => setShowStats(true), 1500);
      updateStats(false, 0);
    }

    setGameStatus(newStatus);
    
    // Save State
    const stateToSave: GameState = {
      guesses: newGuesses,
      currentGuess: '',
      gameStatus: newStatus,
      lastPlayedDate: mode === 'daily' ? new Date().toDateString() : null,
      solution: solution
    };
    saveGameState(stateToSave, mode === 'practice');

  }, [gameStatus, currentGuess, guesses, solution, mode, showWelcome]);

  const updateStats = (won: boolean, attempts: number) => {
    // Only update stats for Daily mode
    if (mode !== 'daily') return;

    const stats = loadStats();
    stats.gamesPlayed += 1;
    if (won) {
      stats.gamesWon += 1;
      stats.currentStreak += 1;
      stats.maxStreak = Math.max(stats.currentStreak, stats.maxStreak);
      stats.guesses[attempts] = (stats.guesses[attempts] || 0) + 1;
    } else {
      stats.currentStreak = 0;
    }
    saveStats(stats);
  };

  // --- Keyboard Listeners ---
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      
      const key = e.key.toUpperCase();
      if (key === 'ENTER') {
        handleEnter();
      } else if (key === 'BACKSPACE') {
        handleDelete();
      } else if (/^[A-ZËÇ]$/.test(key)) {
        handleChar(key);
      } else if (key === '[' || key === '{') {
         handleChar('Ë');
      } else if (key === ';' || key === ':') {
         handleChar('Ç');
      }
    };

    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [handleEnter, handleDelete, handleChar]);

  // --- Mode Switching ---
  const switchToPractice = () => {
    if (isPremiumUser()) {
      initGame('practice');
    } else {
      setShowPaywall(true);
    }
  };

  const handlePurchase = () => {
    setPremiumUser(true);
    setShowPaywall(false);
    showToast("Premium u aktivizua!");
    initGame('practice');
  };

  // --- Render ---
  if (showWelcome) {
    return <WelcomeScreen onPlay={() => setShowWelcome(false)} />;
  }

  return (
    <div className="flex flex-col h-full max-w-lg mx-auto bg-white dark:bg-[#121213] transition-colors duration-300">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-2 border-b border-gray-300 dark:border-gray-800">
        <div className="flex gap-2">
           <button className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded" onClick={() => {
             if(mode === 'practice') initGame('daily');
           }}>
             <Menu className="w-6 h-6 text-gray-800 dark:text-gray-200" />
           </button>
        </div>
        
        <h1 className="font-serif-header text-3xl font-bold tracking-tight text-black dark:text-white relative top-1">
          Fjalëz
          {mode === 'practice' && <span className="text-xs text-[#6aaa64] dark:text-[#538d4e] absolute -bottom-3 right-0 font-sans">Practice</span>}
        </h1>

        <div className="flex gap-2">
          <button 
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
            onClick={switchToPractice}
            title="Praktikë"
          >
             <HelpCircle className="w-6 h-6 text-gray-800 dark:text-gray-200" />
          </button>
          <button 
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
            onClick={() => setShowStats(true)}
          >
             <BarChart2 className="w-6 h-6 text-gray-800 dark:text-gray-200" />
          </button>
          <button 
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
            onClick={() => setShowSettings(true)}
          >
             <Settings className="w-6 h-6 text-gray-800 dark:text-gray-200" />
          </button>
        </div>
      </header>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="absolute top-20 left-1/2 transform -translate-x-1/2 z-50">
          <div className="bg-black dark:bg-white text-white dark:text-black px-4 py-3 rounded-md font-bold text-sm shadow-lg">
            {toastMessage}
          </div>
        </div>
      )}

      {/* Main Grid */}
      <Grid 
        currentGuess={currentGuess}
        guesses={guesses}
        solution={solution}
        isShake={isShake}
      />

      {/* Keyboard */}
      <Keyboard 
        onChar={handleChar}
        onDelete={handleDelete}
        onEnter={handleEnter}
        guesses={guesses}
        solution={solution}
      />

      {/* Modals */}
      <PaywallModal 
        isOpen={showPaywall} 
        onClose={() => setShowPaywall(false)}
        onPurchase={handlePurchase}
      />

      <StatsModal 
        isOpen={showStats}
        onClose={() => setShowStats(false)}
        stats={loadStats()}
        gameStatus={gameStatus}
        solution={solution}
        nextGameTime={nextGameTime}
      />

      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        isDarkMode={isDarkMode}
        toggleDarkMode={toggleDarkMode}
      />
    </div>
  );
}

export default App;