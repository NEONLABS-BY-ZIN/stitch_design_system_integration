// live-share-view.js — public safety link viewer
VoyajiiRouter.register('live-share-view', () => `
<div class="bg-bg-deep-indigo text-on-surface min-h-full flex flex-col font-body-md">
  <header class="sticky top-0 z-50 bg-bg-deep-indigo border-b border-border-subtle flex items-center justify-between px-container-padding h-16">
    <div class="w-10"></div>
    <h1 class="font-h3 text-h3 text-on-surface">Suivi partagé</h1>
    <div class="w-10"></div>
  </header>
  <main class="flex-1 px-container-padding py-lg flex flex-col gap-md">
    <div id="lsv-alert" class="hidden rounded-lg border px-md py-sm font-body-md"></div>
    <section class="bg-bg-card rounded-xl p-md border border-border-subtle">
      <h2 class="font-h3 text-h3 mb-sm">Infos trajet</h2>
      <div id="lsv-info" class="text-text-muted">Chargement…</div>
    </section>
    <section class="bg-bg-card rounded-xl p-md border border-border-subtle">
      <h2 class="font-h3 text-h3 mb-sm">Localisation</h2>
      <div id="lsv-map" class="w-full h-[260px] rounded-lg border border-border-subtle overflow-hidden bg-surface-container-high"></div>
    </section>
  </main>
</div>
`);

let lsvMap = null;

function decodeLiveToken(token) {
  try {
    const json = atob(token);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function showLiveAlert(msg, type) {
  const el = document.getElementById('lsv-alert');
  if (!el) return;
  el.classList.remove('hidden');
  if (type === 'error') {
    el.className = 'rounded-lg border border-status-error/40 bg-status-error/10 text-status-error px-md py-sm font-body-md';
  } else {
    el.className = 'rounded-lg border border-status-success/40 bg-status-success/10 text-status-success px-md py-sm font-body-md';
  }
  el.textContent = msg;
}

window['onScreen_live-share-view'] = async function (params) {
  const token = (params && params.token) || ((location.hash || '').match(/^#live-trip=(.+)$/) || [])[1];
  const payload = decodeLiveToken(token || '');
  if (!payload) {
    showLiveAlert('Lien de suivi invalide.', 'error');
    return;
  }
  if (payload.expiresAt && Date.now() > Number(payload.expiresAt)) {
    showLiveAlert('Ce lien de suivi a expiré.', 'error');
  } else {
    showLiveAlert('Lien actif. Partage sécurisé en cours.', 'ok');
  }

  const info = document.getElementById('lsv-info');
  if (info) {
    const etaText = payload.etaMin != null ? `${payload.etaMin} min` : '—';
    const plate = payload.plate || 'N/A';
    info.innerHTML = `
      <p><span class="text-text-muted">Trajet:</span> <span class="text-on-surface">${payload.from || '—'} → ${payload.to || '—'}</span></p>
      <p><span class="text-text-muted">ETA:</span> <span class="text-on-surface">${etaText}</span></p>
      <p><span class="text-text-muted">Chauffeur:</span> <span class="text-on-surface">${payload.driverName || '—'}</span></p>
      <p><span class="text-text-muted">Matricule:</span> <span class="text-on-surface">${plate}</span></p>
    `;
  }

  const mapEl = document.getElementById('lsv-map');
  if (!mapEl || !window.L) return;
  if (lsvMap) {
    lsvMap.remove();
    lsvMap = null;
  }
  mapEl.innerHTML = '';

  const trip = payload.tripId ? await VoyajiiAPI.getTrip(payload.tripId) : null;
  const from = trip?.routeMeta?.from || null;
  const to = trip?.routeMeta?.to || null;
  const liveLat = payload.liveLat != null ? Number(payload.liveLat) : null;
  const liveLng = payload.liveLng != null ? Number(payload.liveLng) : null;

  if (!from && (liveLat == null || liveLng == null)) {
    mapEl.innerHTML = '<p class="text-center text-text-muted py-8">Localisation indisponible.</p>';
    return;
  }

  lsvMap = window.L.map(mapEl, { zoomControl: true });
  window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(lsvMap);

  const boundsPoints = [];
  if (from) {
    const p = window.L.latLng(from.lat, from.lng);
    boundsPoints.push(p);
    window.L.marker(p).addTo(lsvMap).bindPopup('Départ');
  }
  if (to) {
    const p = window.L.latLng(to.lat, to.lng);
    boundsPoints.push(p);
    window.L.marker(p).addTo(lsvMap).bindPopup('Destination');
  }
  if (liveLat != null && liveLng != null) {
    const p = window.L.latLng(liveLat, liveLng);
    boundsPoints.push(p);
    window.L.circleMarker(p, { radius: 8, color: '#FF6A00', fillColor: '#FF6A00', fillOpacity: 0.9 }).addTo(lsvMap).bindPopup('Position live');
  }
  const coords = trip?.routeMeta?.geometry?.coordinates;
  if (coords && coords.length) {
    const latlngs = coords.map((c) => [c[1], c[0]]);
    window.L.polyline(latlngs, { color: '#6C2BD9', weight: 4 }).addTo(lsvMap);
  }
  if (boundsPoints.length === 1) lsvMap.setView(boundsPoints[0], 12);
  else lsvMap.fitBounds(window.L.latLngBounds(boundsPoints), { padding: [20, 20] });
  setTimeout(() => lsvMap && lsvMap.invalidateSize(), 120);
};
