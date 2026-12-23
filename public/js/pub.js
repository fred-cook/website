(() => {
  const links = [...document.querySelectorAll('.pub-links a')];
  // Keep the inline shapes as fallbacks for missing IDs and disabled JavaScript.
  const overlay = document.querySelector('.pub-links');
  const desktop = matchMedia('(min-width: 48em)');

  function fitLine(line, width) {
    line.removeAttribute('textLength');
    if (line.getComputedTextLength() > width) {
      line.setAttribute('lengthAdjust', 'spacingAndGlyphs');
      line.setAttribute('textLength', width);
    }
  }

  function fitClub(title) {
    const full = title.dataset.full ||= title.textContent;
    title.textContent = full;
    title.removeAttribute('textLength');
    title.setAttribute('y', 83);
    if (title.getComputedTextLength() <= 240) return;

    // Break near the middle, keeping words together when possible.
    const spaces = [...full.matchAll(/ /g)].map(match => match.index);
    const distance = index => Math.abs(index - full.length / 2);
    const split = spaces.sort((a, b) => distance(a) - distance(b))[0];
    if (!split) return fitLine(title, 240);
    title.replaceChildren();
    [full.slice(0, split), full.slice(split + 1)].forEach((part, index) => {
      const line = document.createElementNS(overlay.namespaceURI, 'tspan');
      line.setAttribute('x', 125);
      line.setAttribute('y', 68 + index * 28);
      line.textContent = part.trim();
      title.append(line);
      fitLine(line, 240);
    });
  }

  function fitChalk() {
    if (!desktop.matches) return;
    for (const board of overlay.querySelectorAll('.chalk')) {
      const shape = board.previousElementSibling;
      const bounds = shape.getBBox();
      board.setAttribute('x', bounds.x);
      board.setAttribute('y', bounds.y);
      board.setAttribute('width', bounds.width);
      board.setAttribute('height', bounds.height);
      board.setAttribute('transform', shape.getAttribute('transform') || '');
      board.querySelectorAll('.pub-name').forEach(name => fitLine(name, 132));
      board.querySelectorAll('.club-title').forEach(fitClub);
      board.querySelectorAll('.club-detail').forEach(detail => fitLine(detail, 240));
    }
  }

  document.fonts.ready.then(fitChalk);
  desktop.addEventListener('change', fitChalk);

  async function syncShapes() {
    if (!desktop.matches) return;
    desktop.removeEventListener('change', loadShapes);
    const response = await fetch('/images/background_2_optimised.svg');
    if (!response.ok) throw new Error(response.statusText);
    const art = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
    if (art.documentElement.localName !== 'svg') throw new Error('Invalid pub SVG');

    overlay.setAttribute('viewBox', art.documentElement.getAttribute('viewBox'));
    for (const fallback of overlay.querySelectorAll('a > [id], .review-board > [id]')) {
      const source = art.getElementById(fallback.id);
      if (!source || !['rect', 'path', 'ellipse', 'circle', 'polygon', 'image'].includes(source.localName)) {
        console.warn('Using fallback pub shape:', fallback.id);
        continue;
      }

      // Copy geometry only. The artwork's paint would obscure the hover styles.
      const shape = document.createElementNS(overlay.namespaceURI, source.localName === 'image' ? 'rect' : source.localName);
      shape.id = fallback.id;
      for (const name of ['x', 'y', 'width', 'height', 'cx', 'cy', 'r', 'rx', 'ry', 'd', 'points']) {
        if (source.hasAttribute(name)) shape.setAttribute(name, source.getAttribute(name));
      }
      const transforms = [];
      for (let node = source; node && node !== art.documentElement; node = node.parentElement) {
        if (node.hasAttribute('transform')) transforms.unshift(node.getAttribute('transform'));
      }
      if (transforms.length) shape.setAttribute('transform', transforms.join(' '));
      fallback.replaceWith(shape);
    }
  }

  function loadShapes() {
    syncShapes().then(fitChalk).catch(error => console.warn('Using fallback pub shapes', error));
  }
  desktop.addEventListener('change', loadShapes);
  loadShapes();

  const enabled = matchMedia('(min-width: 48em) and (prefers-reduced-motion: no-preference)');
  let timer;
  let previous;

  function schedule() {
    clearTimeout(timer);
    previous?.classList.remove('hint');
    if (!enabled.matches || document.hidden || !links.length) return;
    timer = setTimeout(() => {
      schedule();
      if (document.querySelector('.pub a:hover, .pub a:focus')) return;
      const choices = links.filter(link => link !== previous);
      previous = choices[Math.floor(Math.random() * choices.length)] || links[0];
      previous.classList.add('hint');
    }, 10000 + Math.random() * 10000);
  }

  enabled.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', schedule);
  schedule();
})();
