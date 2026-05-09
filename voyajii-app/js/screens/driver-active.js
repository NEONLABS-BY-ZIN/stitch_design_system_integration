// driver-active.js — trajet en cours + diffusion GPS (mock 10s)
VoyajiiRouter.register('driver-active', () => {
  return `
<div class="bg-bg-deep-indigo text-white font-body-md min-h-full flex flex-col">
  <header class="sticky top-0 w-full z-50 border-b border-[#3D2480] flex items-center px-4 h-14 bg-bg-deep-indigo/95 backdrop-blur">
    <button type="button" onclick="if(window.__drvGps)clearInterval(window.__drvGps); VoyajiiRouter.goBack()" class="p-2 rounded-full hover:bg-surface-container-high">
      <span class="material-symbols-outlined">arrow_back</span>
    </button>
    <h1 class="flex-1 text-center font-label-bold text-label-bold">Trajet en cours</h1>
    <button type="button" onclick="VoyajiiDrawer.open()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
      <span class="material-symbols-outlined">menu</span>
    </button>
  </header>
  <div class="flex-1 min-h-[45vh] bg-surface-container-high relative flex items-center justify-center">
    <div id="da-map" class="absolute inset-0"></div>
    <div class="absolute left-3 top-3 z-20 bg-bg-card/90 backdrop-blur-sm rounded-lg px-3 py-2 border border-border-subtle">
      <p id="da-loc" class="font-caption text-text-muted">GPS actif — position envoyée au serveur</p>
    </div>
  </div>
  <div class="bg-bg-deep-indigo border-t border-border-subtle rounded-t-2xl p-md shadow-[0_-8px_40px_rgba(0,0,0,0.4)]">
    <div id="da-info" class="mb-4">
      <p class="font-h3 text-h3 text-white mb-1" id="da-route">…</p>
      <p class="font-body-md text-text-muted" id="da-pass"></p>
    </div>
    <div class="flex flex-col gap-2 mb-3">
      <button type="button" onclick="window.daGoTripChat()" class="w-full h-11 rounded-xl border border-primary-container text-primary-container font-label-bold text-label-bold flex items-center justify-center gap-2">
        <span class="material-symbols-outlined text-[20px]">forum</span>
        Messages passagers
      </button>
      <button type="button" onclick="window.driverOpenIncidentModal()" class="w-full py-2 text-[11px] text-text-muted hover:text-on-surface-variant font-caption underline-offset-2 underline">
        Signaler un incident
      </button>
    </div>
    <button type="button" onclick="window.daCompleteConfirm()" class="w-full h-button-height bg-secondary-container text-white font-label-bold text-label-bold rounded-xl shadow-lg">
      Clôturer le trajet
    </button>
  </div>
</div>`;
});

let daMap = null;
let daMarker = null;
let daRouteLine = null;

function daDestroyMap() {
  if (daMap) {
    daMap.remove();
    daMap = null;
    daMarker = null;
    daRouteLine = null;
  }
}

function daInitMap(trip) {
  const mapEl = document.getElementById('da-map');
  if (!mapEl || !window.L) return;
  daDestroyMap();
  mapEl.innerHTML = '';
  daMap = window.L.map(mapEl, { zoomControl: true });
  window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(daMap);

  const from = trip?.routeMeta?.from;
  const to = trip?.routeMeta?.to;
  const coords = trip?.routeMeta?.geometry?.coordinates;
  if (coords && coords.length) {
    const latlngs = coords.map((c) => [c[1], c[0]]);
    daRouteLine = window.L.polyline(latlngs, { color: '#6C2BD9', weight: 4 }).addTo(daMap);
    daMap.fitBounds(window.L.latLngBounds(latlngs), { padding: [20, 20] });
  } else if (from && to) {
    const start = window.L.latLng(from.lat, from.lng);
    const end = window.L.latLng(to.lat, to.lng);
    window.L.marker(start).addTo(daMap).bindPopup('Départ');
    window.L.marker(end).addTo(daMap).bindPopup('Destination');
    daMap.fitBounds(window.L.latLngBounds([start, end]), { padding: [20, 20] });
  } else {
    daMap.setView([36.737, 3.086], 11);
  }

  setTimeout(() => daMap && daMap.invalidateSize(), 120);
}

window.daGoTripChat = function () {
  const id = VoyajiiState.get('activeDriverTripId');
  if (!id) {
    showToast('Aucun trajet actif.', 'error');
    return;
  }
  VoyajiiRouter.navigate('driver-trip-chat', { tripId: id });
};

window.driverOpenIncidentModal = function (tripIdOpt) {
  const tid =
    tripIdOpt ||
    VoyajiiState.get('activeDriverTripId') ||
    (VoyajiiState.get('driverTripContext') || {}).tripId ||
    '';
  VoyajiiState.set({ incidentDraftTripId: tid || null });
  showModal(`
  <div class="p-md text-on-surface max-w-sm">
    <p class="font-h3 text-h3 mb-2">Signaler un incident</p>
    <p class="font-caption text-text-muted mb-3">Journal horodaté en local (démo). Visible sous Profil → Signalements.</p>
    <select id="inc-cat" class="w-full rounded-xl bg-surface-container border border-border-subtle p-2 mb-2 text-on-surface text-sm">
      <option value="retard">Retard / circulation</option>
      <option value="passager">Passager</option>
      <option value="vehicule">Véhicule</option>
      <option value="route">Itinéraire / sécurité</option>
      <option value="autre">Autre</option>
    </select>
    <textarea id="inc-note" rows="3" class="w-full rounded-xl bg-surface-container border border-border-subtle p-2 text-on-surface text-sm placeholder-text-muted" placeholder="Précisions (optionnel)"></textarea>
    <div class="flex gap-2 mt-4">
      <button type="button" onclick="hideModal()" class="flex-1 h-11 rounded-xl border border-border-subtle font-label-bold">Annuler</button>
      <button type="button" onclick="window.driverSubmitIncident()" class="flex-1 h-11 rounded-xl bg-secondary-container text-white font-label-bold">Enregistrer</button>
    </div>
  </div>`);
};

window.driverSubmitIncident = async function () {
  const tripId = VoyajiiState.get('incidentDraftTripId');
  const cat = document.getElementById('inc-cat');
  const note = document.getElementById('inc-note');
  try {
    await VoyajiiAPI.reportIncident({
      tripId: tripId || null,
      category: cat ? cat.value : 'autre',
      note: note ? note.value : '',
    });
    hideModal();
    showToast('Incident enregistré.', 'success');
  } catch {
    showToast('Enregistrement impossible.', 'error');
  }
};

window.daCompleteConfirm = function () {
  showModal(`
  <div class="p-md text-on-surface max-w-sm">
    <p class="font-h3 text-h3 mb-4">Êtes-vous arrivé à destination ?</p>
    <div class="flex gap-2">
      <button type="button" onclick="hideModal()" class="flex-1 h-12 rounded-xl border border-border-subtle font-label-bold">Non</button>
      <button type="button" onclick="hideModal(); window.daComplete();" class="flex-1 h-12 rounded-xl bg-secondary-container text-white font-label-bold">Oui</button>
    </div>
  </div>`);
};

window.daComplete = async function () {
  if (window.__drvGps) {
    clearInterval(window.__drvGps);
    window.__drvGps = null;
  }
  daDestroyMap();
  const tripId = VoyajiiState.get('activeDriverTripId');
  if (!tripId) {
    VoyajiiRouter.navigate('driver-home');
    return;
  }
  try {
    await VoyajiiAPI.completeTrip(tripId);
    VoyajiiState.set({ activeDriverTripId: null });
    showToast('Trajet clôturé.', 'success');
    VoyajiiRouter.navigate('driver-home');
  } catch {
    showToast('Erreur à la clôture.', 'error');
  }
};

window['onScreen_driver-active'] = async function (params) {
  let tripId = (params && params.tripId) || VoyajiiState.get('activeDriverTripId');
  if (!tripId) {
    showToast('Aucun trajet actif.', 'error');
    VoyajiiRouter.navigate('driver-home');
    return;
  }
  VoyajiiState.set({ activeDriverTripId: tripId });
  try {
    const trip = await VoyajiiAPI.getDriverTripDetail(tripId);
    const routeTrip = await VoyajiiAPI.getTrip(tripId);
    const routeEl = document.getElementById('da-route');
    const passEl = document.getElementById('da-pass');
    if (routeEl) routeEl.textContent = `${trip.departure} → ${trip.destination}`;
    if (passEl) passEl.textContent = `${trip.reservedPassengers} passagers · ${trip.university || ''}`;
    daInitMap(routeTrip);
  } catch {}

  if (window.__drvGps) clearInterval(window.__drvGps);
  let lat = 36.737,
    lng = 3.086;
  window.__drvGps = setInterval(() => {
    lat += (Math.random() - 0.5) * 0.01;
    lng += (Math.random() - 0.5) * 0.01;
    VoyajiiAPI.broadcastLocation(tripId, lat, lng);
    const loc = document.getElementById('da-loc');
    if (loc) loc.textContent = `Dernière position : ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    if (daMap) {
      const next = window.L.latLng(lat, lng);
      if (!daMarker) {
        daMarker = window.L.circleMarker(next, {
          radius: 8,
          color: '#FF6A00',
          fillColor: '#FF6A00',
          fillOpacity: 0.95,
        })
          .addTo(daMap)
          .bindPopup('Position du chauffeur');
      } else {
        daMarker.setLatLng(next);
      }
    }
  }, 10000);
  VoyajiiAPI.broadcastLocation(tripId, lat, lng);
  if (daMap) {
    const initial = window.L.latLng(lat, lng);
    daMarker = window.L.circleMarker(initial, {
      radius: 8,
      color: '#FF6A00',
      fillColor: '#FF6A00',
      fillOpacity: 0.95,
    })
      .addTo(daMap)
      .bindPopup('Position du chauffeur');
  }
};
