const map = L.map('map', { maxZoom: 19, scrollWheelZoom: false }).setView([53, -2], 6);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

const clusters = L.markerClusterGroup({
  // At city scale keep only pins within one pixel together so they can fan out.
  maxClusterRadius: zoom => zoom >= 12 ? 1 : zoom >= 10 ? 36 : 65,
  animate: false,
  showCoverageOnHover: false,
  spiderfyOnMaxZoom: true,
  iconCreateFunction: group => L.divIcon({
    className: 'cluster', html: group.getChildCount(), iconSize: [42, 42]
  })
}).addTo(map);

const search = document.querySelector('.bass input');
const statusFilter = document.querySelector('.bass select');
const count = document.querySelector('.bass output');
const normalise = value => value.toLowerCase().replace(/\s/g, '');

function popup(pub) {
  const box = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = pub.name;
  const info = document.createElement('div');
  info.textContent = [pub.status === 'Perm' ? 'Permanent' : 'Guest', pub.method, pub.last_sighted]
    .filter(Boolean).join(' · ');
  const approx = pub.location_source === 'postcode';
  box.append(title, info, pub.place + ', ' + pub.lookup_postcode);
  if (pub.notes) box.append(document.createElement('br'), pub.notes);
  if (approx) box.append(document.createElement('br'), 'Approximate postcode location');
  const link = document.createElement('a');
  const destination = approx ? pub.name + ', ' + pub.lookup_postcode : pub.latitude + ',' + pub.longitude;
  link.href = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(destination);
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = 'Directions ↗';
  box.append(document.createElement('br'), link);
  return box;
}

function makeIcon(type) {
  return L.icon({
    iconUrl: '/images/' + type,
    iconSize: [26, 31],
    popupAnchor: [0, -16]
  });
}

const icons = { Perm: makeIcon('permanent_logo.png'), Guest: makeIcon('guest_logo.svg') };

async function load() {
  const response = await fetch('/bass/locations.json');
  if (!response.ok) throw Error(response.statusText);
  const rows = await response.json();
  return rows.map(pub => ({
    status: pub.status,
    text: normalise([pub.name, pub.place, pub.region, pub.postcode, pub.lookup_postcode].join(' ')),
    marker: pub.latitude && pub.longitude
      ? L.marker([+pub.latitude, +pub.longitude], { icon: icons[pub.status], title: pub.name, alt: pub.name })
          .bindPopup(() => popup(pub))
      : null
  }));
}

function display(pubs) {
  const query = normalise(search.value);
  const results = pubs.filter(pub => (!statusFilter.value || pub.status === statusFilter.value)
    && pub.text.includes(query));
  const markers = results.map(pub => pub.marker).filter(Boolean);
  clusters.clearLayers();
  clusters.addLayers(markers);
  count.textContent = markers.length + ' mapped';
  if (results.length > markers.length) count.textContent += ' · ' + (results.length - markers.length) + ' unlocated';
  if (markers.length) map.fitBounds(clusters.getBounds(), { padding: [30, 30], maxZoom: 16, animate: false });
}

load().then(pubs => {
  search.addEventListener('input', () => display(pubs));
  statusFilter.addEventListener('change', () => display(pubs));
  display(pubs);
}).catch(error => {
  console.error(error);
  count.textContent = 'Could not load the directory';
});
