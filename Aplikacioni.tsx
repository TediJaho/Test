import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowLeft, BarChart2, Settings } from 'lucide-react';
import { Rrjeti } from './komponente/Rrjeti';
import { Tastiera } from './komponente/Tastiera';
import { EkraniMireseardhjes } from './komponente/EkraniMireseardhjes';
import { PaywallModal, StatsModal, SettingsModal } from './komponente/Modale';
import { 
  WORD_LENGTH, 
  MAX_CHALLENGES, 
  SUCCESS_MESSAGES 
} from './konstante';
import { 
  getDailySolution, 
  getRandomSolution, 
  isValidWord 
} from './sherbime/logjikaLojes';
import { 
  loadGameState, 
  saveGameState, 
  loadStats, 
  saveStats, 
  isPremiumUser, 
  setPremiumUser,
  loadDarkMode,
  saveDarkMode
} from './sherbime/ruajtja';
import { GameMode, GameStatus, GameState } from './llojet';

function Aplikacioni() {
  // --- State ---
  const [showWelcome, setShowWelcome] = useState(true);
  const [mode, setMode] = useState<GameMode>('daily');
  const [solution, setSolution] = useState<string>('');
  const [guesses, setGuesses] = useState<string[]>([]);
  const [currentGuess, setCurrentGuess] = useState<string>('');
  const [gameStatus, setGameStatus] = useState<GameStatus>('playing');
  const [isShake, setIsShake] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isPremium, setIsPremium] = useState(false); // Initialize false, sync in effect to avoid hydration mismatch if SSR (though not here)
  const [hasActiveDaily, setHasActiveDaily] = useState(false);
  
  // Track initialization to prevent overwriting save on mount
  const isInitialized = useRef(false);
  
  // Modals
  const [showPaywall, setShowPaywall] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Timer
  const [nextGameTime, setNextGameTime] = useState('');

  // --- Initialization ---
  useEffect(() => {
    // Sync Premium State immediately
    setIsPremium(isPremiumUser());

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
  
  // Update Document Title
  useEffect(() => {
    document.title = isPremium ? "Fjalëz Premium" : "Fjalëz - Wordle Shqip";
  }, [isPremium]);

  // Check for active daily game to update Welcome Screen button
  useEffect(() => {
    if (showWelcome) {
      const daily = loadGameState(false);
      const today = new Date().toDateString();
      // Considered active if played today and has guesses
      const isActive = daily && daily.lastPlayedDate === today && daily.guesses.length > 0;
      setHasActiveDaily(!!isActive);
    }
  }, [showWelcome]); // Only check when entering welcome screen

  // --- Auto-Save Effect ---
  useEffect(() => {
    if (!isInitialized.current || !solution) return;

    const stateToSave: GameState = {
      guesses,
      currentGuess,
      gameStatus,
      lastPlayedDate: mode === 'daily' ? new Date().toDateString() : null,
      solution
    };
    saveGameState(stateToSave, mode === 'practice');
  }, [guesses, currentGuess, gameStatus, solution, mode]);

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
        setCurrentGuess(saved.currentGuess || '');
      } else {
        // New daily game
        sol = getDailySolution();
        setGuesses([]);
        setGameStatus('playing');
        setCurrentGuess('');
      }
    } else {
      // Practice Mode
      const saved = loadGameState(true);
      // Resume practice if playing, otherwise new game
      if (saved && saved.gameStatus === 'playing') {
        sol = saved.solution;
        setGuesses(saved.guesses);
        setGameStatus(saved.gameStatus);
        setCurrentGuess(saved.currentGuess || '');
      } else {
        sol = getRandomSolution();
        setGuesses([]);
        setGameStatus('playing');
        setCurrentGuess('');
      }
    }
    setSolution(sol);
    setMode(targetMode);
    
    // Mark as initialized so auto-save can start working
    isInitialized.current = true;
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
      handlePlayClick();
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
    // Auto-save handles saving the state change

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

  // --- Navigation & Mode Switching ---
  const handleBackToMenu = () => {
    // Explicitly save current state before going back
    if (solution) {
      const stateToSave: GameState = {
        guesses,
        currentGuess,
        gameStatus,
        lastPlayedDate: mode === 'daily' ? new Date().toDateString() : null,
        solution
      };
      saveGameState(stateToSave, mode === 'practice');
    }
    setShowWelcome(true);
  };

  const handlePurchase = () => {
    setPremiumUser(true);
    setIsPremium(true);
    setShowPaywall(false);
    showToast("Premium u aktivizua!");
    // Force a small delay or state update order to ensure title renders correctly if needed, 
    // but React batching handles this. 
    initGame('practice');
    setShowWelcome(false);
  };

  const handlePlayClick = () => {
    initGame('daily');
    setShowWelcome(false);
  };

  const handlePracticeClick = () => {
    if (isPremiumUser()) {
      initGame('practice');
      setShowWelcome(false);
    } else {
      setShowPaywall(true);
    }
  };

  // --- Render ---
  if (showWelcome) {
    return (
      <>
        <EkraniMireseardhjes 
          onPlay={handlePlayClick} 
          onPractice={handlePracticeClick} 
          isPremium={isPremium}
          hasActiveGame={hasActiveDaily}
        />
        <PaywallModal 
          isOpen={showPaywall} 
          onClose={() => setShowPaywall(false)}
          onPurchase={handlePurchase}
        />
      </>
    );
  }

  return (
    <div className="flex flex-col h-full max-w-lg mx-auto bg-white dark:bg-[#121213] transition-colors duration-300">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-2 border-b border-gray-300 dark:border-gray-800 h-16 shrink-0">
        <div className="flex gap-2 w-20">
           <button 
             className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded" 
             onClick={handleBackToMenu}
             title="Kthehu në meny"
           >
             <ArrowLeft className="w-6 h-6 text-gray-800 dark:text-gray-200" />
           </button>
        </div>
        
        <div className="flex flex-col items-center justify-center flex-1">
          <h1 key={isPremium ? 'premium' : 'normal'} className={`${isPremium ? 'text-2xl' : 'text-3xl'} font-serif-header font-bold tracking-tight text-black dark:text-white`}>
            {isPremium ? 'Fjalëz Premium' : 'Fjalëz'}
          </h1>
          {mode === 'practice' && <span className="text-[10px] text-[#6aaa64] dark:text-[#538d4e] font-sans uppercase tracking-widest leading-none">Practice</span>}
        </div>

        <div className="flex gap-2 justify-end w-20">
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
      <Rrjeti 
        currentGuess={currentGuess}
        guesses={guesses}
        solution={solution}
        isShake={isShake}
      />

      {/* Keyboard */}
      <Tastiera 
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

export default Aplikacioni;