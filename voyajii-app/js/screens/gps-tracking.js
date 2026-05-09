// gps-tracking.js — suivi bus + ETA vers point de départ + SOS
VoyajiiRouter.register('gps-tracking', () => `
<div class="bg-bg-deep-indigo text-on-surface min-h-full flex flex-col font-body-md relative">
  <button type="button" onclick="window.gpsOpenSos()" class="fixed bottom-[88px] left-4 z-[60] w-11 h-11 rounded-full bg-[#2A1660] border border-[#EF4444]/60 text-[#EF4444] shadow-lg flex items-center justify-center active:scale-95" aria-label="Urgence">
    <span class="font-caption font-bold text-[10px] tracking-wide">SOS</span>
  </button>
  <header class="sticky top-0 z-50 bg-bg-deep-indigo border-b border-border-subtle flex items-center justify-between px-container-padding h-16">
    <button type="button" onclick="if(window.__stuGps)clearInterval(window.__stuGps); VoyajiiRouter.goBack()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
      <span class="material-symbols-outlined text-on-surface-variant">arrow_back</span>
    </button>
    <h1 class="font-h3 text-h3 text-on-surface">Suivi en direct</h1>
    <button type="button" onclick="VoyajiiDrawer.open()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
      <span class="material-symbols-outlined text-on-surface-variant">menu</span>
    </button>
  </header>
  <div class="relative bg-surface-container-high flex-1 min-h-[260px] overflow-hidden">
    <div id="gps-map" class="absolute inset-0"></div>
    <div class="absolute top-sm right-sm bg-bg-card/90 backdrop-blur-sm rounded-lg px-md py-sm border border-border-subtle z-20 max-w-[48%]">
      <p class="font-caption text-caption text-text-muted">Vers destination</p>
      <p id="gps-eta" class="font-h3 text-h3 text-secondary-container">—</p>
    </div>
    <div class="absolute top-sm left-sm bg-bg-card/90 backdrop-blur-sm rounded-lg px-md py-sm border border-primary-container/40 z-20 max-w-[48%]">
      <p class="font-caption text-caption text-text-muted">Vers départ (vous)</p>
      <p id="gps-eta-pickup" class="font-label-bold text-label-bold text-primary-fixed-dim leading-tight">—</p>
      <p id="gps-km-pickup" class="font-caption text-text-muted mt-1 hidden"></p>
    </div>
    <div class="absolute left-sm bottom-sm bg-bg-card/90 backdrop-blur-sm rounded-lg px-md py-sm border border-border-subtle z-20 max-w-[70%]">
      <p id="gps-coords" class="font-caption text-text-muted text-center">Connexion au bus…</p>
    </div>
  </div>
  <div class="bg-bg-deep-indigo px-container-padding py-md flex flex-col gap-md pb-8">
    <div class="flex items-center justify-between">
      <span class="font-body-md text-status-success flex items-center gap-2">
        <span class="w-2 h-2 rounded-full bg-status-success animate-pulse"></span> En route
      </span>
      <div class="flex items-center gap-2">
        <span id="gps-line" class="bg-surface-container-highest px-3 py-1.5 rounded-lg border border-border-subtle font-label-bold text-label-bold">—</span>
        <button type="button" id="gps-share-btn" onclick="window.gpsShareLive()" class="h-9 px-3 rounded-lg border border-primary-container text-primary-container font-label-bold text-caption">
          Partager live
        </button>
      </div>
    </div>
    <div class="flex items-start gap-md bg-surface-container-low p-md rounded-lg border border-border-subtle" id="gps-route-txt">
    </div>
    <div class="flex items-center gap-md" id="gps-driver">
    </div>
    <p class="font-caption text-text-muted text-center">ETA départ : estimation selon position du bus et le point de ramassage (démo).</p>
  </div>
</div>
`);

window.gpsShareLive = async function () {
  const tripId = VoyajiiState.get('trackingTripId') || VoyajiiState.get('bookingDraft')?.tripId || 'T001';
  await VoyajiiSafetyShare.shareTrip(tripId, { loc: window.__stuGpsLastLoc || null });
};

window.gpsOpenSos = function () {
  const p = VoyajiiAPI.getEmergencyPrefs();
  showModal(`
    <div class="p-md text-on-surface max-w-sm mx-auto">
      <p class="font-h3 mb-1 text-center">Urgence</p>
      <p class="font-caption text-text-muted text-center mb-md">Contacts rapides (modifiables dans Profil).</p>
      <div class="flex flex-col gap-sm">
        <a href="tel:${p.police || '17'}" class="h-12 rounded-xl bg-bg-card border border-border-subtle flex items-center justify-between px-md font-label-bold">
          Police / Gendarmerie <span class="text-secondary-container">${p.police || '17'}</span>
        </a>
        <a href="tel:${p.ambulance || '14'}" class="h-12 rounded-xl bg-bg-card border border-border-subtle flex items-center justify-between px-md font-label-bold">
          SAMU / Ambulance <span class="text-secondary-container">${p.ambulance || '14'}</span>
        </a>
        <a href="tel:${p.fire || '14'}" class="h-12 rounded-xl bg-bg-card border border-border-subtle flex items-center justify-between px-md font-label-bold">
          Protection civile <span class="text-secondary-container">${p.fire || '14'}</span>
        </a>
        ${
          p.trusted
            ? `<a href="tel:${p.trusted.replace(/\s/g, '')}" class="h-12 rounded-xl bg-primary-container/15 border border-primary-container/40 flex items-center justify-between px-md font-label-bold">
          Contact de confiance <span class="text-primary-fixed-dim">${p.trusted}</span>
        </a>`
            : ''
        }
      </div>
      <button type="button" onclick="hideModal()" class="mt-md w-full h-11 rounded-xl border border-border-subtle font-label-bold">Fermer</button>
    </div>
  `);
};

function gpsDestroyMap() {
  if (window.__gpsMap) {
    try {
      window.__gpsMap.remove();
    } catch (e) {
      /* ignore */
    }
  }
  window.__gpsMap = null;
  window.__gpsBusMarker = null;
  window.__gpsFromMarker = null;
  window.__gpsToMarker = null;
  window.__gpsRouteLine = null;
}

function gpsEnsureMap(trip) {
  const mapEl = document.getElementById('gps-map');
  if (!mapEl || !window.L) return;
  if (window.__gpsMap) return;
  mapEl.innerHTML = '';
  const map = window.L.map(mapEl, { zoomControl: true });
  window.__gpsMap = map;
  window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(map);
  const from = trip && trip.routeMeta && trip.routeMeta.from;
  const to = trip && trip.routeMeta && trip.routeMeta.to;
  const coords = trip && trip.routeMeta && trip.routeMeta.geometry && trip.routeMeta.geometry.coordinates;
  if (coords && coords.length) {
    const latlngs = coords.map((c) => [c[1], c[0]]);
    window.__gpsRouteLine = window.L.polyline(latlngs, { color: '#6C2BD9', weight: 4 }).addTo(map);
    map.fitBounds(window.L.latLngBounds(latlngs), { padding: [20, 20] });
  } else if (from && to) {
    const start = window.L.latLng(from.lat, from.lng);
    const end = window.L.latLng(to.lat, to.lng);
    map.fitBounds(window.L.latLngBounds([start, end]), { padding: [20, 20] });
  } else {
    map.setView([36.737, 3.086], 10);
  }
  if (from && Number.isFinite(Number(from.lat)) && Number.isFinite(Number(from.lng))) {
    window.__gpsFromMarker = window.L.marker([Number(from.lat), Number(from.lng)]).addTo(map).bindPopup('Point de départ');
  }
  if (to && Number.isFinite(Number(to.lat)) && Number.isFinite(Number(to.lng))) {
    window.__gpsToMarker = window.L.marker([Number(to.lat), Number(to.lng)]).addTo(map).bindPopup('Destination');
  }
  setTimeout(() => map.invalidateSize(), 120);
}

window['onScreen_gps-tracking'] = async function (params) {
  const tripId =
    (params && params.tripId) ||
    VoyajiiState.get('trackingTripId') ||
    VoyajiiState.get('bookingDraft')?.tripId ||
    'T001';
  if (window.__stuGps) clearInterval(window.__stuGps);
  gpsDestroyMap();
  window.__voyajiiScreenCleanup = function () {
    if (window.__stuGps) {
      clearInterval(window.__stuGps);
      window.__stuGps = null;
    }
    gpsDestroyMap();
    window.__voyajiiScreenCleanup = null;
  };

  async function tick() {
    try {
      const trip = await VoyajiiAPI.getTrip(tripId);
      gpsEnsureMap(trip);
      const from = trip.routeMeta && trip.routeMeta.from;
      const locOpts =
        from && from.lat != null && from.lng != null
          ? { pickupLat: Number(from.lat), pickupLng: Number(from.lng) }
          : {};
      const loc = await VoyajiiAPI.getTripLocation(tripId, locOpts);
      const el = document.getElementById('gps-coords');
      if (el) el.textContent = `Bus · ${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)}`;
      window.__stuGpsLastLoc = { lat: loc.lat, lng: loc.lng };
      if (window.__gpsMap) {
        const busLatLng = window.L.latLng(loc.lat, loc.lng);
        if (!window.__gpsBusMarker) {
          window.__gpsBusMarker = window.L.circleMarker(busLatLng, {
            radius: 8,
            color: '#FF6A00',
            fillColor: '#FF6A00',
            fillOpacity: 0.95,
          })
            .addTo(window.__gpsMap)
            .bindPopup('Bus en temps réel');
        } else {
          window.__gpsBusMarker.setLatLng(busLatLng);
        }
      }
      const eta = document.getElementById('gps-eta');
      if (eta) eta.textContent = loc.eta || '—';
      const etaPu = document.getElementById('gps-eta-pickup');
      const kmPu = document.getElementById('gps-km-pickup');
      if (etaPu) {
        if (loc.etaPickupMin != null) {
          etaPu.textContent = `~${loc.etaPickupMin} min`;
          if (kmPu) {
            kmPu.textContent = loc.kmToPickup != null ? `${loc.kmToPickup} km` : '';
            kmPu.classList.toggle('hidden', loc.kmToPickup == null);
          }
        } else {
          etaPu.textContent = '—';
          if (kmPu) kmPu.classList.add('hidden');
        }
      }
      const line = document.getElementById('gps-line');
      if (line) line.textContent = `${trip.departure} → ${trip.destination}`;
      const routeBox = document.getElementById('gps-route-txt');
      if (routeBox) {
        routeBox.innerHTML = `
        <div class="flex flex-col gap-2 flex-1 min-w-0">
          <div><span class="font-caption text-text-muted">Départ</span><p class="font-label-bold text-on-surface">${trip.departure}</p></div>
          <div><span class="font-caption text-text-muted">Destination</span><p class="font-label-bold text-secondary-container">${trip.destination}</p></div>
        </div>`;
      }
      const drEl = document.getElementById('gps-driver');
      if (drEl && trip.driver) {
        drEl.innerHTML = `
        <div class="w-12 h-12 rounded-full bg-surface-container-highest flex items-center justify-center border border-border-subtle">
          <span class="material-symbols-outlined text-primary-container text-[28px]">person</span>
        </div>
        <div class="flex-1">
          <p class="font-label-bold text-label-bold">${trip.driver.name || ''}</p>
          <p class="font-caption text-text-muted">${trip.driver.rating != null ? trip.driver.rating + ' ★' : ''}${trip.vehicleType ? ' · ' + (trip.vehicleType === 'taxi7' ? 'Taxi 7 places' : 'Bus') : ''}</p>
        </div>
        ${
          trip.driver.phone
            ? `<a href="tel:${String(trip.driver.phone).replace(/\s/g, '')}" class="h-10 px-3 rounded-lg border border-primary-container text-primary-container font-label-bold text-caption flex items-center justify-center">Appeler</a>`
            : ''
        }`;
      }
    } catch {}
  }
  await tick();
  window.__stuGps = setInterval(tick, 10000);
};
