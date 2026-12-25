(() => {
  if (!window.L) return;
  const container = document.querySelector('#map');
  const filters = document.querySelector('#map-filters');
  container.replaceChildren();
  const map = L.map(container, { scrollWheelZoom: false, maxZoom: 19 });
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);

  const clustered = filters && L.markerClusterGroup;
  const markers = (clustered ? L.markerClusterGroup({
    maxClusterRadius: 38,
    disableClusteringAtZoom: 16,
    showCoverageOnHover: false,
    iconCreateFunction(group) {
      const count = group.getChildCount();
      return L.divIcon({
        className: 'pub-cluster', iconSize: [36, 36],
        html: '<span aria-label="Zoom to ' + count + ' pubs">+' + count + '</span>'
      });
    }
  }) : L.featureGroup()).addTo(map);
  const toggle = document.querySelector('#show-scores');
  const preference = 'darts-show-scores';
  if (toggle) {
    try { toggle.checked = localStorage.getItem(preference) === 'true'; }
    catch { /* Storage can be disabled in private browsing. */ }
  }
  const pubIcon = type => L.icon({
    iconUrl: '/images/' + type + '_icon.svg',
    iconSize: [25, 25], popupAnchor: [0, -13]
  });
  const reviewed = pubIcon('reviewed');
  const pending = pubIcon('unreviewed');

  function markerIcon(score) {
    if (!score) return pending;
    if (!toggle?.checked) return reviewed;
    const shade = score >= 8 ? 'high' : score >= 5 ? 'mid' : 'low';
    return L.divIcon({
      className: 'score-marker ' + shade,
      html: score, iconSize: [28, 28], popupAnchor: [0, -14]
    });
  }

  const pubs = [...document.querySelector('#pub-data').content.children].map(popup => {
    const { lat, lon, score, area, id } = popup.dataset;
    const name = popup.querySelector('strong').textContent;
    const bass = popup.hasAttribute('data-bass');
    if (bass) popup.querySelector('strong').append(' · Bass');
    const directions = document.createElement('a');
    directions.href = 'https://www.google.com/maps/dir/?api=1&destination=' + lat + ',' + lon;
    directions.textContent = 'Directions ↗';
    directions.target = '_blank';
    directions.rel = 'noopener noreferrer';
    popup.append(directions);
    const marker = L.marker([lat, lon], {
      title: name + (score ? ' – ' + score + '/10' : ' – unreviewed'),
      zIndexOffset: score ? 1000 : 0,
      alt: name,
      icon: markerIcon(score)
    });
    marker.bindPopup(() => {
      const image = popup.querySelector('img');
      if (image) image.src = image.dataset.src;
      return popup;
    }, { maxWidth: 190 });
    return { marker, id, score, area, bass };
  });

  function showPubs(focus) {
    markers.clearLayers();
    const values = filters && new FormData(filters);
    const visible = [];
    for (const pub of pubs) {
      if (values) {
        if (values.has('bass') && !pub.bass) continue;
        const status = pub.score ? 'reviewed' : 'pending';
        if (values.get('status') && status !== values.get('status')) continue;
        if (values.get('area') && values.get('area') !== pub.area) continue;
        if (Number(pub.score || 0) < Number(values.get('score'))) continue;
      }
      visible.push(pub.marker);
    }
    if (clustered) markers.addLayers(visible);
    else visible.forEach(marker => markers.addLayer(marker));
    const selected = focus && pubs.find(pub => pub.id === focus && visible.includes(pub.marker));
    if (selected) {
      map.setView(selected.marker.getLatLng(), 16);
      selected.marker.openPopup();
    } else if (markers.getBounds().isValid()) {
      map.fitBounds(markers.getBounds(), { padding: [24, 24], maxZoom: 16 });
    } else if (!map.getZoom()) {
      map.setView([51.4545, -2.5879], 12);
    }
    if (filters) {
      const active = [...values.values()].filter(Boolean).length;
      document.querySelector('#filter-button').textContent = active ? 'Filters (' + active + ')' : 'Filters';
      const count = visible.length;
      document.querySelector('#matches').textContent = count ? count + (count === 1 ? ' pub' : ' pubs') : 'No matches';
    }
  }

  showPubs(filters ? location.hash.slice(1) : container.dataset.focus);
  if (!filters) return;

  function updateKey() {
    document.querySelector('#reviewed-key').hidden = toggle.checked;
    document.querySelector('#score-key').hidden = !toggle.checked;
  }
  updateKey();
  toggle.addEventListener('change', () => {
    try { localStorage.setItem(preference, String(toggle.checked)); }
    catch { /* The toggle still works for this visit. */ }
    updateKey();
    for (const pub of pubs) {
      if (pub.score) pub.marker.setIcon(markerIcon(pub.score));
    }
  });

  const filterButton = document.querySelector('#filter-button');
  function setFilters(open) {
    filters.hidden = !open;
    filterButton.setAttribute('aria-expanded', String(open));
  }
  setFilters(matchMedia('(min-width: 48em)').matches);
  filterButton.addEventListener('click', () => setFilters(filters.hidden));

  // A modal fills the viewport on phones without requiring the Fullscreen API.
  const shell = container.closest('.map-shell');
  const expand = document.querySelector('#expand-map');
  const dialog = document.createElement('dialog');
  dialog.className = 'map-dialog';
  dialog.setAttribute('aria-label', 'Full screen pub map');
  shell.after(dialog);
  expand.addEventListener('click', () => {
    if (dialog.open) return dialog.close();
    dialog.append(shell);
    dialog.showModal();
    expand.textContent = 'Exit';
    expand.setAttribute('aria-pressed', 'true');
    expand.focus();
  });
  dialog.addEventListener('close', () => {
    dialog.before(shell);
    expand.textContent = 'Full screen';
    expand.setAttribute('aria-pressed', 'false');
    expand.focus({ preventScroll: true });
  });
  new ResizeObserver(() => map.invalidateSize()).observe(container);

  const message = document.querySelector('#location-message');
  function update() {
    if (location.hash) history.replaceState(null, '', location.pathname);
    showPubs();
  }
  filters.addEventListener('change', update);
  filters.addEventListener('reset', () => setTimeout(update, 0));
  let position;
  document.querySelector('#locate').addEventListener('click', () => {
    message.textContent = 'Finding your location…';
    map.locate({ timeout: 10000 });
  });
  map.on('locationfound', event => {
    message.textContent = '';
    if (position) position.remove();
    position = L.circleMarker(event.latlng).addTo(map).bindTooltip('You are here');
    map.setView(event.latlng, 15);
  });
  map.on('locationerror', () => {
    message.textContent = 'Location unavailable. Check location permissions or move the map manually.';
  });
})();
