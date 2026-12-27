(() => {
  const links = [...document.querySelectorAll('.pub-links a')];
  // Keep the inline shapes as fallbacks for missing IDs and disabled JavaScript.
  const overlay = document.querySelector('.pub-links');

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

  async function syncShapes() {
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
  loadShapes();

  const directory = document.querySelector('.pub-directory');
  const pumps = links.filter(link => link.querySelector('[id^="pump_clip_"]'));
  const reviews = links.filter(link => link.closest('.review-board'));

  function showLinks(title, choices) {
    directory.querySelector('h2').textContent = title;
    directory.querySelector('nav').replaceChildren(...choices.map(link => {
      const item = document.createElement('a');
      item.href = link.getAttribute('href');
      item.textContent = link.querySelector('.pub-name')?.textContent ||
        link.getAttribute('aria-label');
      if (link.hasAttribute('target')) {
        item.target = '_blank';
        item.rel = 'noopener noreferrer';
      }
      return item;
    }));
    directory.showModal();
    directory.scrollTop = 0;
  }

  directory.addEventListener('click', event => {
    if (event.target !== directory) return;
    const box = directory.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) directory.close();
  });

  // Keep direct keyboard and mouse links. On touch screens, give small
  // objects a 44px hit area and offer a choice for tightly packed groups.
  overlay.addEventListener('click', event => {
    if (!event.detail || (event.pointerType !== 'touch' &&
        !matchMedia('(pointer: coarse)').matches)) return;
    let link = event.target.closest('a');
    if (!link) {
      let nearest = Infinity;
      for (const candidate of links) {
        const box = candidate.getBoundingClientRect();
        const dx = Math.abs(event.clientX - box.left - box.width / 2);
        const dy = Math.abs(event.clientY - box.top - box.height / 2);
        if (dx > Math.max(22, box.width / 2) || dy > Math.max(22, box.height / 2)) continue;
        const distance = Math.hypot(dx, dy);
        if (distance < nearest) {
          nearest = distance;
          link = candidate;
        }
      }
    }
    if (!link) return;
    if (pumps.includes(link) || reviews.includes(link)) {
      event.preventDefault();
      if (pumps.includes(link)) showLinks('Beer pumps', pumps);
      else showLinks('Dartboard reviews', reviews);
    } else if (!event.target.closest('a')) {
      link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    }
  });

  const enabled = matchMedia('(min-width: 48em) and (prefers-reduced-motion: no-preference)');
  let timer;
  let previous;

  function schedule(first = false) {
    clearTimeout(timer);
    previous?.classList.remove('hint');
    if (!enabled.matches || document.hidden || !links.length) return;
    timer = setTimeout(() => {
      schedule();
      if (document.querySelector('.pub a:hover, .pub a:focus')) return;
      const choices = links.filter(link => link !== previous);
      previous = choices[Math.floor(Math.random() * choices.length)] || links[0];
      previous.classList.add('hint');
    }, first === true ? 1800 : 10000 + Math.random() * 10000);
  }

  enabled.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', schedule);
  schedule(true);
})();
