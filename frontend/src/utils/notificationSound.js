// Beginner-friendly Web Audio API chime (zero external audio files needed)
let audioCtx = null;
let pendingChime = false;
let listenersBound = false;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioCtx) {
    audioCtx = new AudioCtx();
  }
  return audioCtx;
}

function playTwoToneChime(ctx) {
  const now = ctx.currentTime;

  // Pleasant two-note notification chime (A5 -> D6)
  const notes = [
    { freq: 880, start: 0, duration: 0.18, peak: 0.18 },
    { freq: 1174.66, start: 0.16, duration: 0.32, peak: 0.16 },
  ];

  notes.forEach(({ freq, start, duration, peak }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + start);

    gain.gain.setValueAtTime(0.0001, now + start);
    gain.gain.exponentialRampToValueAtTime(peak, now + start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + start);
    osc.stop(now + start + duration + 0.02);
  });
}

// Unlock audio and play any queued chime after the user's first click/key press
export function bindAudioUnlockListeners() {
  if (typeof window === 'undefined' || listenersBound) return () => {};
  listenersBound = true;

  const unlock = () => {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          if (pendingChime) {
            pendingChime = false;
            playTwoToneChime(ctx);
          }
        })
        .catch(() => {});
    } else if (pendingChime) {
      pendingChime = false;
      playTwoToneChime(ctx);
    }
  };

  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });

  return () => {
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
    listenersBound = false;
  };
}

// Play the chime immediately, or queue it if browser autoplay requires a click first
export function playComplaintNotificationSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'running') {
      pendingChime = false;
      playTwoToneChime(ctx);
    } else {
      pendingChime = true;
      ctx
        .resume()
        .then(() => {
          if (ctx.state === 'running' && pendingChime) {
            pendingChime = false;
            playTwoToneChime(ctx);
          }
        })
        .catch(() => {
          // Will play on the next user click/key press via bindAudioUnlockListeners
        });
    }
  } catch {
    // Ignore audio errors on restricted devices
  }
}
