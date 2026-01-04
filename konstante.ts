export const WORD_LENGTH = 5;
export const MAX_CHALLENGES = 6;
export const ANIMATION_DELAY_MS = 350;

// NYT Colors
export const COLORS = {
  correct: '#6aaa64', // Green
  present: '#c9b458', // Yellow
  absent: '#787c7e',  // Gray
  border: '#d3d6da',
  borderFilled: '#878a8c',
  text: '#ffffff',
  keyBg: '#d3d6da',
};

// Keyboard Layout specific for Albanian + QWERTY
export const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ë', 'Ç'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACKSPACE'],
];

// Valid Albanian Words (Sample subset for demo functionality)
export const ALBANIAN_WORDS = [
  'ZEMRA', 'DIELL', 'BUKUR', 'LETRA', 'SHTËP', 
  'LULET', 'MENDJ', 'KURRË', 'PUNA', 'KAFSH',
  'LIBËR', 'QENIE', 'JETA', 'DITËN', 'NATËN',
  'RRUGA', 'MALI', 'DETI', 'VALA', 'GURI',
  'ZJARRI', 'AJRI', 'TOKA', 'BUKA', 'UJI',
  'BIMËT', 'KOHA', 'VITI', 'JAVA', 'MUAJI',
  'SHKOL', 'MËSU', 'MIKU', 'NËNA', 'BABI',
  'MOTRA', 'VËLLA', 'SHPIR', 'SYRI', 'DORA',
  'KËMBA', 'GJUHA', 'GOJA', 'VESHI', 'HUNDA',
  'FLOKË', 'FAQE', 'QYTET', 'FSHAT', 'SHTET'
];

export const SUCCESS_MESSAGES = [
  'Gjeniale!',
  'E shkëlqyeshme!',
  'Mbresëlënëse!',
  'Bukur!',
  'Mirë!',
  'Për pak...'
];