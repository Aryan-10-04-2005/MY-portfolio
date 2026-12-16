let sharedAudioCtx = null;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  if (!sharedAudioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/**
 * Synthesizes a crisp mechanical keycap click + low housing thock on keydown.
 */
export function playKeyDownSound(enabled) {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Low switch housing thock
    const thock = ctx.createOscillator();
    const thockGain = ctx.createGain();
    thock.type = "triangle";
    thock.frequency.setValueAtTime(195, now);
    thock.frequency.exponentialRampToValueAtTime(68, now + 0.055);
    thockGain.gain.setValueAtTime(0.14, now);
    thockGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    thock.connect(thockGain);
    thockGain.connect(ctx.destination);
    thock.start(now);
    thock.stop(now + 0.065);

    // High tactile switch leaf click
    const click = ctx.createOscillator();
    const clickGain = ctx.createGain();
    click.type = "square";
    click.frequency.setValueAtTime(1450, now);
    click.frequency.exponentialRampToValueAtTime(420, now + 0.018);
    clickGain.gain.setValueAtTime(0.045, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
    click.connect(clickGain);
    clickGain.connect(ctx.destination);
    click.start(now);
    click.stop(now + 0.022);
  } catch {
    // Audio blocked prior to user gesture
  }
}

/**
 * Lighter top-out clack when a keycap returns to rest.
 */
export function playKeyUpSound(enabled) {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.032);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.038);
  } catch {
    // Ignore audio errors
  }
}
