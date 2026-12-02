// Letterfall's sound: four tiny synthesized blips from the Web Audio API, no files.
// The context is created on the first user gesture, so a silent page (or a headless
// screenshot run) never errors, and M toggles it off.
export function createSound() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context !== null) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      context = null;
    }
    return context;
  }

  function blip(frequency, duration, type, volume) {
    if (muted) return;
    const audio = ensure();
    if (audio === null) return;
    try {
      if (audio.state === 'suspended') void audio.resume();
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(volume, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start();
      oscillator.stop(audio.currentTime + duration);
    } catch {
      // Sound is garnish: a failed blip never stops the game.
    }
  }

  return {
    catch() { blip(660, 0.07, 'sine', 0.12); },
    word() {
      blip(523, 0.1, 'triangle', 0.14);
      setTimeout(() => blip(784, 0.14, 'triangle', 0.14), 70);
    },
    invalid() { blip(160, 0.18, 'sawtooth', 0.08); },
    land() { blip(110, 0.22, 'square', 0.1); },
    level() {
      blip(440, 0.09, 'triangle', 0.13);
      setTimeout(() => blip(660, 0.09, 'triangle', 0.13), 80);
      setTimeout(() => blip(880, 0.16, 'triangle', 0.13), 160);
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() { return muted; },
  };
}
