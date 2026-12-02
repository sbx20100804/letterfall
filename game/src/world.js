// Letterfall's world: the rain, the tray, the score. No drawing here, no input here —
// just the state and the rules, stepped in fixed slices so a screenshot can replay them.
import {
  COLUMNS, COMBO_MAX, FIELD, FLOOR_Y, GOLDEN, LETTER_VALUE, LETTER_WEIGHTS, LIVES_START,
  TILE, TRAY_MAX, WORDS_PER_LEVEL, fallSpeed, spawnGap,
} from './config.js';
import { WORD_SET } from './words.js';
import { weightedLetter } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_CAUGHT = 1;
export const EVENT_WORD = 2;
export const EVENT_INVALID = 4;
export const EVENT_LANDED = 8;
export const EVENT_LEVEL = 16;
export const EVENT_OVER = 32;

const COLUMN_WIDTH = FIELD.width / COLUMNS;

export function createWorld(random) {
  const state = freshState();

  function freshState() {
    return {
      time: 0,
      tiles: [],
      tray: [],
      trayReady: false,
      score: 0,
      combo: 1,
      level: 1,
      lives: LIVES_START,
      wordsBanked: 0,
      bestWord: '',
      bestWordScore: 0,
      lastWord: '',
      lastWordScore: 0,
      banner: '',
      bannerKind: '',
      bannerTime: 0,
      shake: 0,
      flash: 0,
      spawnIn: 0.6,
      over: false,
    };
  }

  function reset() {
    const kept = state;
    Object.assign(kept, freshState());
  }

  /** Where a tile sits: centred in its column, with a little wobble so the rain looks alive.
   *  A column whose top is still crowded is skipped, so fresh tiles never stack on each other. */
  function spawnTile() {
    let column = Math.floor(random() * COLUMNS);
    for (let attempt = 0; attempt < COLUMNS; attempt += 1) {
      const crowded = state.tiles.some((tile) => tile.column === column && tile.y < 100);
      if (!crowded) break;
      column = (column + 1) % COLUMNS;
    }
    const letter = weightedLetter(random, LETTER_WEIGHTS);
    const x = column * COLUMN_WIDTH + (COLUMN_WIDTH - TILE) / 2;
    state.tiles.push({
      letter,
      value: LETTER_VALUE[letter],
      golden: GOLDEN.has(letter),
      column,
      x,
      y: -TILE - random() * 30,
      speed: fallSpeed(state.level) * (0.9 + random() * 0.2),
      id: state.time.toFixed(3) + ':' + state.tiles.length,
    });
  }

  /** The lowest falling tile carrying this letter, or null when none is in the air. */
  function lowestTile(letter) {
    let found = null;
    for (const tile of state.tiles) {
      if (tile.letter !== letter) continue;
      if (found === null || tile.y > found.y) found = tile;
    }
    return found;
  }

  function dropTile(tile) {
    const index = state.tiles.indexOf(tile);
    if (index !== -1) state.tiles.splice(index, 1);
  }

  /** Catch one tile: by letter (keyboard) or by the tile itself (mouse click). */
  function catchTile(tile) {
    if (state.over || !tile) return EVENT_NONE;
    if (state.tray.length >= TRAY_MAX) return EVENT_NONE;
    dropTile(tile);
    state.tray.push(tile.letter);
    state.trayReady = trayIsWord();
    state.score += tile.value;
    return EVENT_CAUGHT;
  }

  function catchLetter(letter) {
    return catchTile(lowestTile(letter));
  }

  function trayWord() {
    return state.tray.join('');
  }

  function trayIsWord() {
    return state.tray.length >= 3 && WORD_SET.has(trayWord());
  }

  function clearTray() {
    state.tray.length = 0;
    state.trayReady = false;
  }

  /** Bank the tray as a word. Returns the event raised, and scores when the word is real. */
  function submitTray() {
    if (state.over || state.tray.length === 0) return EVENT_NONE;
    const word = trayWord();
    if (!trayIsWord()) {
      clearTray();
      state.combo = 1;
      state.banner = `"${word}" is not a word`;
      state.bannerKind = 'bad';
      state.bannerTime = 1.4;
      return EVENT_INVALID;
    }
    const letters = state.tray.reduce((sum, letter) => sum + LETTER_VALUE[letter], 0);
    const points = letters * word.length * state.combo;
    state.score += points;
    state.wordsBanked += 1;
    state.lastWord = word;
    state.lastWordScore = points;
    if (points > state.bestWordScore) {
      state.bestWord = word;
      state.bestWordScore = points;
    }
    clearTray();
    state.banner = `${word}  +${points}`;
    state.bannerKind = 'good';
    state.bannerTime = 1.6;
    let event = EVENT_WORD;
    state.combo = Math.min(COMBO_MAX, state.combo + 1);
    const level = 1 + Math.floor(state.wordsBanked / WORDS_PER_LEVEL);
    if (level > state.level) {
      state.level = level;
      state.banner = `LEVEL ${level} — faster rain!`;
      state.bannerKind = 'level';
      state.bannerTime = 1.8;
      event |= EVENT_LEVEL;
    }
    return event;
  }

  function backspace() {
    if (state.over || state.tray.length === 0) return EVENT_NONE;
    state.tray.pop();
    state.trayReady = trayIsWord();
    return EVENT_CAUGHT;
  }

  /** One fixed step: spawn, fall, land. `catches` is a list of letters to catch this step. */
  function step(dt, catches) {
    if (state.over) return EVENT_NONE;
    let events = EVENT_NONE;
    state.time += dt;
    if (state.bannerTime > 0) state.bannerTime -= dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 3);
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 2);

    state.spawnIn -= dt;
    if (state.spawnIn <= 0) {
      spawnTile();
      state.spawnIn = spawnGap(state.level);
    }
    for (const letter of catches) events |= catchLetter(letter);

    for (let index = state.tiles.length - 1; index >= 0; index -= 1) {
      const tile = state.tiles[index];
      tile.y += tile.speed * dt;
      if (tile.y + TILE >= FLOOR_Y) {
        state.tiles.splice(index, 1);
        state.lives -= 1;
        state.shake = 0.35;
        state.flash = 0.6;
        events |= EVENT_LANDED;
        if (state.lives <= 0) {
          state.over = true;
          events |= EVENT_OVER;
          break;
        }
      }
    }
    return events;
  }

  return {
    state,
    reset,
    step,
    catchLetter,
    catchTile,
    submitTray,
    backspace,
    trayWord,
    trayIsWord,
    lowestTile,
    spawnTile,
  };
}
