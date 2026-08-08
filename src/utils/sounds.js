// Lightweight synthesized sound effects using the Web Audio API.
// This avoids shipping binary audio assets while still satisfying
// hover/click/ending/achievement/timer-tick sound cues.
// If the user drops real files into src/assets/sounds, swap the
// implementation of `playTone` for an <audio> based player.

let ctx = null
function getCtx() {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return null
    ctx = new AudioCtx()
  }
  return ctx
}

function playTone({ freq = 440, duration = 0.08, type = 'sine', volume = 0.06, slideTo = null }) {
  const audioCtx = getCtx()
  if (!audioCtx) return
  if (audioCtx.state === 'suspended') audioCtx.resume()

  const osc = audioCtx.createOscillator()
  const gain = audioCtx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime)
  if (slideTo) {
    osc.frequency.linearRampToValueAtTime(slideTo, audioCtx.currentTime + duration)
  }
  gain.gain.setValueAtTime(volume, audioCtx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration)

  osc.connect(gain)
  gain.connect(audioCtx.destination)
  osc.start()
  osc.stop(audioCtx.currentTime + duration)
}

let enabled = true
export function setSoundEnabled(value) {
  enabled = value
}

export const sounds = {
  hover: () => enabled && playTone({ freq: 620, duration: 0.05, type: 'sine', volume: 0.03 }),
  click: () => enabled && playTone({ freq: 320, duration: 0.08, type: 'triangle', volume: 0.07, slideTo: 460 }),
  ending: () =>
    enabled &&
    [0, 120, 240].forEach((delay, i) =>
      setTimeout(() => playTone({ freq: 440 + i * 140, duration: 0.22, type: 'sine', volume: 0.06 }), delay)
    ),
  achievement: () =>
    enabled &&
    [0, 90, 180].forEach((delay, i) =>
      setTimeout(() => playTone({ freq: 523 + i * 100, duration: 0.16, type: 'square', volume: 0.045 }), delay)
    ),
  tick: () => enabled && playTone({ freq: 880, duration: 0.03, type: 'square', volume: 0.02 }),
  timeout: () => enabled && playTone({ freq: 200, duration: 0.4, type: 'sawtooth', volume: 0.05, slideTo: 80 }),

  // --- Nood Games additions ---
  go: () => enabled && playTone({ freq: 660, duration: 0.12, type: 'square', volume: 0.08, slideTo: 990 }),
  win: () =>
    enabled &&
    [0, 100, 200].forEach((delay, i) =>
      setTimeout(() => playTone({ freq: 523 + i * 130, duration: 0.2, type: 'triangle', volume: 0.07 }), delay)
    ),
  lose: () => enabled && playTone({ freq: 260, duration: 0.3, type: 'sawtooth', volume: 0.05, slideTo: 120 }),
  falseStart: () => enabled && playTone({ freq: 150, duration: 0.25, type: 'sawtooth', volume: 0.06 }),
  combo: () => enabled && playTone({ freq: 740, duration: 0.09, type: 'triangle', volume: 0.06, slideTo: 920 }),
}

export default sounds
