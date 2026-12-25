/**
 * Video's laden en spelen alleen in beeld. Bij verminderde beweging (of databesparing) blijft het
 * posterbeeld staan tot iemand op de knop tikt.
 */
const calm =
  matchMedia('(prefers-reduced-motion: reduce)').matches ||
  (navigator as { connection?: { saveData?: boolean } }).connection?.saveData === true;

const portrait = matchMedia('(max-width: 640px) and (orientation: portrait)');

interface State {
  video: HTMLVideoElement;
  want: boolean;
  seen: boolean;
}
const states = new Map<Element, State>();

function sync(el: Element, s: State): void {
  const run = s.want && s.seen && !document.hidden;
  if (run) {
    if (!s.video.src) s.video.src = (portrait.matches && s.video.dataset['tall']) || (s.video.dataset['src'] ?? '');
    s.video.play().catch((e: unknown) => {
      // Snel voorbij gescrold: wij stopten hem zelf, dus straks mag hij gewoon weer spelen.
      if ((e as DOMException).name === 'AbortError') return;
      // Energiebesparing op een iPhone houdt video's tegen: dan blijft de knop staan.
      s.want = false;
      paint(el, s);
    });
  } else if (!s.video.paused) s.video.pause();
}
function paint(el: Element, s: State): void {
  const b = el.querySelector<HTMLButtonElement>('.clip-toggle');
  if (!b) return;
  el.classList.toggle('is-on', s.want);
  b.setAttribute('aria-label', (s.want ? b.dataset['pause'] : b.dataset['play']) ?? '');
}

const io = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      const s = states.get(e.target);
      if (!s) continue;
      s.seen = e.isIntersecting;
      sync(e.target, s);
    }
  },
  { threshold: 0.35 },
);
for (const el of document.querySelectorAll('[data-clip]')) {
  const video = el.querySelector('video');
  const button = el.querySelector<HTMLButtonElement>('.clip-toggle');
  if (!video || !button) continue;
  const s: State = { video, want: !calm, seen: false };
  states.set(el, s);
  video.addEventListener('playing', () => el.classList.add('has-frame'));
  button.hidden = false;
  button.addEventListener('click', () => {
    s.want = !s.want;
    s.seen = true;
    paint(el, s);
    sync(el, s);
  });
  paint(el, s);
  io.observe(el);
}
document.addEventListener('visibilitychange', () => {
  for (const [el, s] of states) sync(el, s);
});
