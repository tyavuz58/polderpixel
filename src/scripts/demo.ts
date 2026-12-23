/** Speelbare demo: pas na een tik geladen, over het hele scherm, altijd met een sluitknop. */
export {};
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-demo]')) {
  b.addEventListener('click', () => {
    const d = document.createElement('dialog');
    d.className = 'demo';
    d.setAttribute('aria-label', b.dataset['title'] ?? '');
    const wait = document.createElement('p');
    wait.textContent = b.dataset['wait'] ?? '';
    const frame = document.createElement('iframe');
    frame.title = b.dataset['title'] ?? '';
    frame.allow = 'autoplay; fullscreen';
    const query = new URLSearchParams({ lang: document.documentElement.lang });
    if (b.dataset['store']) query.set('store', b.dataset['store']);
    frame.src = `${b.dataset['demo']}?${query}`;
    // Escape in het frame sluit ook.
    const escape = (e: MessageEvent): void => {
      if (e.source === frame.contentWindow && e.data === 'rocketbike-demo:close') d.close();
    };
    addEventListener('message', escape);
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'demo-close';
    close.textContent = b.dataset['close'] ?? '';
    close.addEventListener('click', () => d.close());
    d.append(wait, frame, close);
    d.addEventListener('close', () => {
      removeEventListener('message', escape);
      d.remove();
      document.documentElement.classList.remove('demo-open');
      b.focus();
    });
    document.body.append(d);
    document.documentElement.classList.add('demo-open');
    d.showModal();
    frame.addEventListener('load', () => frame.focus());
  });
}
