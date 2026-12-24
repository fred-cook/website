(() => {
  if (!window.L) return;
  const container = document.querySelector('#map');
  const filters = document.querySelector('#map-filters');
  container.replaceChildren();
  const map = L.map(container, { scrollWheelZoom: false });
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);

  const markers = L.featureGroup().addTo(map);
  const toggle = document.querySelector('#show-scores');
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
    return { marker, id, score, area };
  });

  function showPubs(focus) {
    markers.clearLayers();
    const values = filters && new FormData(filters);
    for (const pub of pubs) {
      if (values) {
        const status = pub.score ? 'reviewed' : 'pending';
        if (values.get('status') && status !== values.get('status')) continue;
        if (values.get('area') && values.get('area') !== pub.area) continue;
        if (Number(pub.score || 0) < Number(values.get('score'))) continue;
      }
      markers.addLayer(pub.marker);
    }
    const selected = focus && pubs.find(pub => pub.id === focus);
    if (selected) {
      map.setView(selected.marker.getLatLng(), 16);
      selected.marker.openPopup();
    } else if (markers.getBounds().isValid()) {
      map.fitBounds(markers.getBounds(), { padding: [24, 24], maxZoom: 16 });
    } else {
      map.setView([51.4545, -2.5879], 12);
    }
    if (filters) {
      const count = markers.getLayers().length;
      document.querySelector('#matches').textContent = count + (count === 1 ? ' pub' : ' pubs');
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
    updateKey();
    for (const pub of pubs) {
      if (pub.score) pub.marker.setIcon(markerIcon(pub.score));
    }
  });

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
