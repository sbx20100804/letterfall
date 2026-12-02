// Letterfall's input: keyboard letters catch tiles, mouse clicks catch them too.
// Every frame the game asks what happened since last time: letters typed, clicks made,
// and the one-shot actions (submit, backspace, pause, confirm, mute).
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_SUBMIT = 4;
export const ACTION_BACKSPACE = 8;
export const ACTION_MUTE = 16;

export function createInput(canvas) {
  let letters = [];
  let clicks = [];
  let actions = 0;

  function keyDown(event) {
    if (event.repeat) return;
    const key = event.key;
    if (key.length === 1 && key >= 'a' && key <= 'z') letters.push(key.toUpperCase());
    else if (key.length === 1 && key >= 'A' && key <= 'Z') letters.push(key);
    else if (key === 'Enter') actions |= ACTION_SUBMIT;
    else if (key === 'Backspace') actions |= ACTION_BACKSPACE;
    else if (key === ' ' || key === 'r' || key === 'R') actions |= ACTION_CONFIRM;
    else if (key === 'p' || key === 'P' || key === 'Escape') actions |= ACTION_PAUSE;
    else if (key === 'm' || key === 'M') actions |= ACTION_MUTE;
    if (key === ' ' || key === 'ArrowUp' || key === 'ArrowDown') event.preventDefault();
  }

  function pointerDown(event) {
    // CSS pixels inside the canvas; main.js converts them to field coordinates.
    const rect = canvas.getBoundingClientRect();
    clicks.push({ x: event.clientX - rect.left, y: event.clientY - rect.top });
  }

  window.addEventListener('keydown', keyDown);
  canvas.addEventListener('pointerdown', pointerDown);

  return {
    /** Letters typed since last call, in order. */
    takeLetters() {
      const taken = letters;
      letters = [];
      return taken;
    },
    /** Clicks since last call, in canvas pixels. */
    takeClicks() {
      const taken = clicks;
      clicks = [];
      return taken;
    },
    /** One-shot actions since last call, as a bitmask. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
