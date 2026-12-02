// The screenshot scenes behind ?shot=start|play|word|end. Each one plays the real rules
// forward from a fresh world for a fixed time, steered by a simple autopilot that picks a
// word the falling letters can spell and catches its letters in order, so every frame is
// what a short game really looks like and the same seed always gives the same frame.
import { FLOOR_Y, STEP } from './config.js';
import { EVENT_OVER, EVENT_WORD } from './world.js';
import { WORDS } from './words.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 24;
const END_LIMIT_SECONDS = 600;
const SAMPLE = STEP;

/** The longest word the tray can still grow into, spelled from the tray plus the rain. */
function pickTarget(state) {
  const tray = state.tray.join('');
  const falling = new Set(state.tiles.map((tile) => tile.letter));
  let best = null;
  for (const word of WORDS) {
    if (word.length < 3 || word.length > 5) continue;
    if (!word.startsWith(tray)) continue;
    const needed = word.slice(tray.length);
    const have = new Set(falling);
    let spellable = true;
    for (const letter of needed) {
      if (!have.has(letter)) { spellable = false; break; }
      have.delete(letter);
    }
    if (!spellable) continue;
    if (best === null || word.length > best.length || (word.length === best.length && word < best)) best = word;
  }
  return best;
}

/** One autopilot decision per step: submit when a word is ready, else catch the next
 *  letter of the target word — or sweep up whatever is about to hit the floor, because
 *  a landed letter costs a life and a junk letter in the tray costs only a backspace. */
function autopilot(world, target) {
  const state = world.state;
  if (state.trayReady || state.tray.length >= 7) return { submit: true, catches: [], target };
  if (target === null || !target.startsWith(state.tray.join(''))) {
    target = pickTarget(state);
    if (target === null) return { submit: state.tray.length > 0, catches: [], target };
  }
  const next = target[state.tray.length];
  const wanted = state.tiles.find((candidate) => candidate.letter === next);
  if (wanted) return { submit: false, catches: [next], target };
  let lowest = null;
  for (const tile of state.tiles) {
    if (tile.y < FLOOR_Y - 140) continue;
    if (lowest === null || tile.y > lowest.y) lowest = tile;
  }
  return { submit: false, catches: lowest ? [lowest.letter] : [], target };
}

/** Play the autopilot forward; stop early on game over, or on the first banked word. */
function playForward(world, seconds, stopOnWord) {
  let target = null;
  let banked = false;
  for (let time = 0; time < seconds; time += SAMPLE) {
    const decision = autopilot(world, target);
    target = decision.target;
    let events = EVENT_OVER;
    if (decision.submit) {
      events = world.submitTray();
      if (events & EVENT_WORD) banked = true;
    } else {
      events = world.step(SAMPLE, decision.catches);
    }
    if (events & EVENT_WORD) banked = true;
    if (stopOnWord && banked) break;
    if (events & EVENT_OVER || world.state.over) break;
  }
  return banked;
}

/**
 * Set `world` to the named scene (start, play, word or end; any other name is start) and
 * return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'word' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / SAMPLE; index += 1) world.step(SAMPLE, []);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'word') {
    // Play a while first so the sky is full, then freeze just after the next word is
    // banked, while its banner is still fresh.
    playForward(world, 10, false);
    playForward(world, END_LIMIT_SECONDS, true);
    for (let index = 0; index < 0.15 / SAMPLE; index += 1) world.step(SAMPLE, []);
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'end') {
    // Bank a word or two first, then stop catching entirely: the rain lands, the lives
    // run out, and the game ends with a real score and a best word to show for it.
    playForward(world, 8, false);
    for (let index = 0; index < END_LIMIT_SECONDS / SAMPLE; index += 1) {
      if (world.step(SAMPLE, []) & EVENT_OVER) break;
    }
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  playForward(world, PLAY_SECONDS, false);
  const over = world.state.over;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
