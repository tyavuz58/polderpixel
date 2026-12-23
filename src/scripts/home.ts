/**
 * Laadt de polder pas als de pagina staat. Zonder WebGL 2, met databesparing of zonder grafische
 * kaart blijven de stilstaande beelden staan. `?gl=1` dwingt de polder af (tests en beelden).
 */
const query = new URLSearchParams(location.search);
const force = query.has('gl');
const saver = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData === true;
const canvas = document.querySelector<HTMLCanvasElement>('#polder');

const go = async (): Promise<void> => {
  if (!canvas || !('WebGL2RenderingContext' in window)) return;
  const { startPolder } = await import('./polder/index');
  const ok = await startPolder(canvas, {
    calm: matchMedia('(prefers-reduced-motion: reduce)').matches,
    force,
    freeze: query.get('gl') === 'still',
  });
  if (!ok) return;
  const { sound } = await import('./polder/sound');
  const b = document.querySelector<HTMLButtonElement>('.sound');
  if (!b) return;
  b.hidden = false;
  b.addEventListener('click', () => b.setAttribute('aria-pressed', String(sound.toggle())));
};
if (force || !saver) {
  const later = (): void => {
    if ('requestIdleCallback' in window) requestIdleCallback(() => void go(), { timeout: 1500 });
    else setTimeout(() => void go(), 200);
  };
  if (document.readyState === 'complete') later();
  else addEventListener('load', later, { once: true });
}
