/** Mainkan nada khas "Sim-pa-nin" (file di public/sounds/simpanin.mp3). */
export function playJingle() {
  try {
    const audio = new Audio("/sounds/simpanin.mp3");
    audio.volume = 0.8;
    void audio.play().catch(() => {});
  } catch {}
}
