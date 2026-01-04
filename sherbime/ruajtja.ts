import { GameState, Stats } from '../llojet';

const STORE_KEY_DAILY = 'fjalëz_daily_state';
const STORE_KEY_PRACTICE = 'fjalëz_practice_state';
const STORE_KEY_STATS = 'fjalëz_stats';
const STORE_KEY_PREMIUM = 'fjalëz_premium';
const STORE_KEY_THEME = 'fjalëz_theme_dark';

export const loadGameState = (isPractice: boolean): GameState | null => {
  const key = isPractice ? STORE_KEY_PRACTICE : STORE_KEY_DAILY;
  const item = localStorage.getItem(key);
  return item ? JSON.parse(item) : null;
};

export const saveGameState = (state: GameState, isPractice: boolean) => {
  const key = isPractice ? STORE_KEY_PRACTICE : STORE_KEY_DAILY;
  localStorage.setItem(key, JSON.stringify(state));
};

export const loadStats = (): Stats => {
  const item = localStorage.getItem(STORE_KEY_STATS);
  return item ? JSON.parse(item) : {
    gamesPlayed: 0,
    gamesWon: 0,
    currentStreak: 0,
    maxStreak: 0,
    guesses: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 }
  };
};

export const saveStats = (stats: Stats) => {
  localStorage.setItem(STORE_KEY_STATS, JSON.stringify(stats));
};

export const isPremiumUser = (): boolean => {
  return localStorage.getItem(STORE_KEY_PREMIUM) === 'true';
};

export const setPremiumUser = (status: boolean) => {
  localStorage.setItem(STORE_KEY_PREMIUM, String(status));
};

export const loadDarkMode = (): boolean => {
  return localStorage.getItem(STORE_KEY_THEME) === 'true';
};

export const saveDarkMode = (isDark: boolean) => {
  localStorage.setItem(STORE_KEY_THEME, String(isDark));
};