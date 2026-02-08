let audioContext: AudioContext | null = null

function getContext(): AudioContext {
  if (!audioContext) {
    audioContext = new AudioContext()
  }
  return audioContext
}

/** Play a short alert tone for "input needed" */
export function playInputNeededSound(): void {
  try {
    const ctx = getContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.connect(gain)
    gain.connect(ctx.destination)

    // Two-tone alert: beep-beep
    osc.type = 'sine'
    osc.frequency.setValueAtTime(880, ctx.currentTime)
    osc.frequency.setValueAtTime(660, ctx.currentTime + 0.15)

    gain.gain.setValueAtTime(0.15, ctx.currentTime)
    gain.gain.setValueAtTime(0, ctx.currentTime + 0.1)
    gain.gain.setValueAtTime(0.15, ctx.currentTime + 0.15)
    gain.gain.setTargetAtTime(0.001, ctx.currentTime + 0.25, 0.05)

    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.4)
  } catch {
    // Audio not available
  }
}

/** Play a softer completion chime */
export function playCompletionSound(): void {
  try {
    const ctx = getContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.connect(gain)
    gain.connect(ctx.destination)

    // Rising two-note chime
    osc.type = 'sine'
    osc.frequency.setValueAtTime(523, ctx.currentTime)        // C5
    osc.frequency.setValueAtTime(659, ctx.currentTime + 0.15) // E5

    gain.gain.setValueAtTime(0.12, ctx.currentTime)
    gain.gain.setValueAtTime(0.12, ctx.currentTime + 0.15)
    gain.gain.setTargetAtTime(0.001, ctx.currentTime + 0.3, 0.05)

    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.5)
  } catch {
    // Audio not available
  }
}
