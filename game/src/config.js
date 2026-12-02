// Letterfall: the numbers that tune the rain. One file, one job: every constant the
// world, the renderer and the screenshots agree on lives here, so tuning the game means
// editing this file and nothing else.
export const FIELD = { width: 1280, height: 480 };
export const STEP = 1 / 60;
export const COLUMNS = 8;
export const TILE = 64;
/** The tray strip at the bottom; tiles land on its top edge. */
export const TRAY_HEIGHT = 84;
export const FLOOR_Y = FIELD.height - TRAY_HEIGHT;
export const TRAY_MAX = 7;
export const LIVES_START = 5;
export const COMBO_MAX = 5;
export const WORDS_PER_LEVEL = 4;
export const BEST_KEY = 'letterfall.best.v1';

/** Fall speed in px/s at a level, and the gap between spawns in seconds. */
export function fallSpeed(level) {
  return 46 + level * 9;
}
export function spawnGap(level) {
  return Math.max(0.42, 1.12 - level * 0.07);
}

/** Scrabble-style letter values: rare letters are worth catching. */
export const LETTER_VALUE = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3,
  N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};
/** The golden letters: rare, gold on screen, worth the reach. */
export const GOLDEN = new Set(['J', 'Q', 'X', 'Z']);

/** How often each letter rains, roughly English frequency, so words stay spellable. */
export const LETTER_WEIGHTS = {
  A: 82, B: 15, C: 28, D: 43, E: 127, F: 22, G: 20, H: 61, I: 70, J: 2, K: 8,
  L: 40, M: 24, N: 68, O: 75, P: 19, Q: 1, R: 60, S: 63, T: 91, U: 28, V: 10,
  W: 24, X: 2, Y: 20, Z: 1,
};

export const PALETTE = {
  backdrop: '#0d1226',
  skyTop: '#141b3d',
  skyBottom: '#0d1226',
  column: '#ffffff10',
  floor: '#1d2b52',
  floorLine: '#3b5bdb',
  floorHot: '#e5484d',
  tile: '#f4f1de',
  tileEdge: '#d8d2b0',
  tileText: '#1d2b52',
  tileGold: '#ffd43b',
  tileGoldEdge: '#fab005',
  tileGoldText: '#5c3d00',
  tileCaught: '#69db7c',
  text: '#f8f9fa',
  muted: '#adb5bd',
  dim: '#868e96',
  accent: '#ffd43b',
  good: '#69db7c',
  bad: '#ff6b6b',
  combo: '#ffa94d',
  panel: '#101736ee',
  panelEdge: '#3b5bdb',
  tray: '#ffffff14',
  trayReady: '#69db7c',
  trayFull: '#ffa94d',
};

export const FONT = 'system-ui, "Segoe UI", sans-serif';
