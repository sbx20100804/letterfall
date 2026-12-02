// Drawing only: the world's state and the current screen in, pixels out. The 1280x480
// playfield scales to fit the window and is centred, the margin filled with the backdrop
// colour. Flat tiles with big letters, a HUD that reads at a glance, and panels for the
// title, pause and game-over screens. Text that holds a number is rebuilt only when the
// number changes, so a frame allocates nothing.
import { COLUMNS, FIELD, FLOOR_Y, FONT, LIVES_START, PALETTE, TILE, TRAY_HEIGHT, TRAY_MAX, WORDS_PER_LEVEL } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const SLOT = 58;
const SLOT_GAP = 8;
const HEART = '♥';

function cachedLabel(prefix) {
  let value = '';
  let text = '';
  return function label(next) {
    if (next !== value) {
      value = next;
      text = prefix + next;
    }
    return text;
  };
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const scoreLabel = cachedLabel('SCORE ');
  const levelLabel = cachedLabel('LEVEL ');
  const wordsLabel = cachedLabel('WORDS ');
  const comboLabel = cachedLabel('COMBO ×');
  const finalLabel = cachedLabel('FINAL SCORE ');
  const bestLabel = cachedLabel('BEST ');
  const bestWordLabel = cachedLabel('BEST WORD  ');
  const wordsBankedLabel = cachedLabel('WORDS BANKED  ');

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, weight) {
    const key = size + (weight ? 'b' : '');
    if (!fonts.has(key)) fonts.set(key, `${weight ? '700 ' : ''}${size}px ${FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function roundRect(x, y, width, height, radius) {
    context.beginPath();
    context.moveTo(x + radius, y);
    context.arcTo(x + width, y, x + width, y + height, radius);
    context.arcTo(x + width, y + height, x, y + height, radius);
    context.arcTo(x, y + height, x, y, radius);
    context.arcTo(x, y, x + width, y, radius);
    context.closePath();
  }

  function drawField(state) {
    context.textBaseline = 'alphabetic';
    const gradient = context.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, PALETTE.skyTop);
    gradient.addColorStop(1, PALETTE.skyBottom);
    context.fillStyle = gradient;
    context.fillRect(0, 0, FIELD.width, FIELD.height);

    // Faint column guides, so the eye can follow one falling letter.
    context.fillStyle = PALETTE.column;
    for (let column = 1; column < COLUMNS; column += 1) {
      context.fillRect((FIELD.width / COLUMNS) * column - 1, 0, 2, FLOOR_Y);
    }

    // The floor: a bright line, flashing red when a letter lands on it.
    context.fillStyle = PALETTE.floor;
    context.fillRect(0, FLOOR_Y, FIELD.width, TRAY_HEIGHT);
    context.fillStyle = state.flash > 0 ? PALETTE.floorHot : PALETTE.floorLine;
    context.fillRect(0, FLOOR_Y, FIELD.width, 4);
    if (state.flash > 0) {
      context.fillStyle = `rgba(229, 72, 77, ${state.flash * 0.18})`;
      context.fillRect(0, FLOOR_Y - 60, FIELD.width, 60);
    }

    for (const tile of state.tiles) {
      const cx = tile.x + TILE / 2;
      const cy = tile.y + TILE / 2;
      context.fillStyle = tile.golden ? PALETTE.tileGold : PALETTE.tile;
      roundRect(tile.x, tile.y, TILE, TILE, 10);
      context.fill();
      context.strokeStyle = tile.golden ? PALETTE.tileGoldEdge : PALETTE.tileEdge;
      context.lineWidth = 2;
      context.stroke();
      text(tile.letter, cx, cy + 13, 36, tile.golden ? PALETTE.tileGoldText : PALETTE.tileText, 'center', true);
      text(String(tile.value), tile.x + TILE - 8, tile.y + TILE - 8, 13, tile.golden ? PALETTE.tileGoldText : PALETTE.dim, 'right');
    }
  }

  function drawHud(state, muted) {
    // A dim strip behind the HUD, so falling letters never muddle the numbers.
    context.fillStyle = 'rgba(13, 18, 38, 0.6)';
    context.fillRect(0, 0, FIELD.width, 74);
    context.textBaseline = 'top';
    text(scoreLabel(state.score), 24, 14, 26, PALETTE.text, 'left', true);
    text(levelLabel(state.level), FIELD.width / 2 - 90, 14, 26, PALETTE.text, 'center', true);
    text(wordsLabel(state.wordsBanked), FIELD.width / 2 + 90, 14, 26, PALETTE.muted, 'center');
    const comboColor = state.combo > 1 ? PALETTE.combo : PALETTE.dim;
    text(comboLabel(state.combo), FIELD.width - 24, 14, 26, comboColor, 'right', true);
    let hearts = '';
    for (let life = 0; life < LIVES_START; life += 1) hearts += life < state.lives ? HEART : '·';
    text(hearts, FIELD.width - 24, 44, 22, state.lives <= 1 ? PALETTE.bad : PALETTE.good, 'right', true);
    text(muted ? 'M — sound off' : 'M — mute', 24, 44, 14, PALETTE.dim, 'left');
  }

  function drawTray(state, ready) {
    const total = TRAY_MAX * SLOT + (TRAY_MAX - 1) * SLOT_GAP;
    const startX = (FIELD.width - total) / 2;
    const slotY = FLOOR_Y + (TRAY_HEIGHT - SLOT) / 2;
    context.textBaseline = 'middle';
    // Side notes, level with the slots: what the last word paid, and how to bank.
    const last = state.lastWord === '' ? 'No word banked yet' : `LAST WORD  ${state.lastWord}  +${state.lastWordScore}`;
    text(last, 24, slotY + SLOT / 2, 15, PALETTE.dim, 'left');
    const right = ready ? '✓ A real word — ENTER to bank!' : 'ENTER banks · BKSP undoes';
    text(right, FIELD.width - 24, slotY + SLOT / 2, 15, ready ? PALETTE.trayReady : PALETTE.dim, 'right');
    for (let slot = 0; slot < TRAY_MAX; slot += 1) {
      const x = startX + slot * (SLOT + SLOT_GAP);
      const filled = slot < state.tray.length;
      context.fillStyle = filled ? PALETTE.tile : PALETTE.tray;
      roundRect(x, slotY, SLOT, SLOT, 8);
      context.fill();
      context.strokeStyle = ready ? PALETTE.trayReady : PALETTE.panelEdge;
      context.lineWidth = filled ? 2 : 1;
      context.stroke();
      if (filled) text(state.tray[slot], x + SLOT / 2, slotY + SLOT / 2 + 1, 32, PALETTE.tileText, 'center', true);
    }
  }

  function drawBanner(state) {
    if (state.bannerTime <= 0 || state.banner === '') return;
    const alpha = Math.min(1, state.bannerTime * 2);
    context.globalAlpha = alpha;
    context.textBaseline = 'alphabetic';
    const color = state.bannerKind === 'bad' ? PALETTE.bad : state.bannerKind === 'level' ? PALETTE.combo : PALETTE.good;
    text(state.banner, FIELD.width / 2, 150, 44, color, 'center', true);
    context.globalAlpha = 1;
  }

  function drawPanel(title, lines, prompt, accent) {
    const width = 780;
    const lineHeight = 30;
    const height = 120 + lines.length * lineHeight + 64;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = PALETTE.panel;
    roundRect(x, y, width, height, 16);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    context.stroke();
    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 66, 52, accent, 'center', true);
    for (let index = 0; index < lines.length; index += 1) {
      text(lines[index], FIELD.width / 2, y + 116 + index * lineHeight, 20, PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 26, 22, PALETTE.accent, 'center', true);
  }

  const TITLE_LINES = [
    'Letters rain from the sky. Catch them, spell words, bank points.',
    'Type a letter — or click a tile — to catch the lowest tile with it.',
    'ENTER banks your word (3+ letters). Longer words and rare gold',
    'letters score more; bank words in a row to raise your combo to ×5.',
    'A letter that hits the floor costs a life. You have 5. P pauses.',
    '',
  ];
  const PAUSED_LINES = ['The rain is waiting for you.', 'P or ESC resumes · M mutes'];
  const OVER_LINES = ['', '', ''];

  /** Paint one frame: the field, then the HUD, tray and banner, or a panel for the screen. */
  function draw(state, screen, best, muted) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    const shakeX = state.shake > 0 ? Math.sin(state.time * 91) * state.shake * 14 : 0;
    const shakeY = state.shake > 0 ? Math.cos(state.time * 83) * state.shake * 8 : 0;
    context.setTransform(view.scale, 0, 0, view.scale, view.x + shakeX * view.scale, view.y + shakeY * view.scale);
    drawField(state);
    if (screen === SCREEN_TITLE) {
      TITLE_LINES[5] = best > 0 ? bestLabel(best) : 'No best score yet — be the first to set one';
      drawPanel('LETTERFALL', TITLE_LINES, 'Press SPACE or click to start', PALETTE.accent);
      return;
    }
    drawHud(state, muted);
    drawTray(state, state.trayReady);
    if (screen === SCREEN_PLAY) {
      drawBanner(state);
    } else if (screen === SCREEN_PAUSED) {
      drawPanel('PAUSED', PAUSED_LINES, 'Press P or click to resume', PALETTE.text);
    } else if (screen === SCREEN_OVER) {
      OVER_LINES[0] = finalLabel(state.score);
      OVER_LINES[1] = state.bestWord === ''
        ? 'No word banked this game'
        : bestWordLabel(`${state.bestWord}  +${state.bestWordScore}`);
      OVER_LINES[2] = `${wordsBankedLabel(state.wordsBanked)}   ·   ${bestLabel(best)}`;
      drawPanel('GAME OVER', OVER_LINES, 'Press SPACE or click to play again', PALETTE.bad);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
