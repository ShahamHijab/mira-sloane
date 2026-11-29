/** Small synthesised blips, so no audio files. Off until the visitor opts in. */
let context: AudioContext | null = null;
let enabled: boolean | null = null;

export function soundOn() {
  if (enabled === null) {
    try {
      enabled = localStorage.getItem("sound") === "on";
    } catch {
      enabled = false;
    }
  }
  return enabled;
}

export function setSound(on: boolean) {
  enabled = on;
  try {
    localStorage.setItem("sound", on ? "on" : "off");
  } catch {
    /* Remembered for this visit only. */
  }
}

export function blip(...notes: number[]) {
  if (!soundOn()) return;
  try {
    context ??= new AudioContext();
    void context.resume();
    const start = context.currentTime;
    notes.forEach((frequency, i) => {
      const osc = context!.createOscillator();
      const gain = context!.createGain();
      const at = start + i * 0.07;
      osc.type = "triangle";
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.09, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.16);
      osc.connect(gain).connect(context!.destination);
      osc.start(at);
      osc.stop(at + 0.18);
    });
  } catch {
    /* Audio is unavailable. The page works the same without it. */
  }
}
