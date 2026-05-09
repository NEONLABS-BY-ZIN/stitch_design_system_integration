// trip-detail.js — détail + groupe (places multiples) + suivi chauffeur + lien ami
VoyajiiRouter.register('trip-detail', () => `
<div class="bg-bg-deep-indigo text-on-surface min-h-full flex flex-col font-body-md" id="trip-detail-root">
  <header class="sticky top-0 z-50 bg-bg-deep-indigo border-b border-border-subtle flex items-center justify-between px-container-padding h-16">
    <button type="button" onclick="VoyajiiRouter.goBack()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
      <span class="material-symbols-outlined text-on-surface-variant">arrow_back</span>
    </button>
    <h1 class="font-h3 text-h3 text-on-surface">Détails du Trajet</h1>
    <button type="button" onclick="VoyajiiDrawer.open()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
      <span class="material-symbols-outlined text-on-surface-variant">menu</span>
    </button>
  </header>
  <main class="flex-1 px-container-padding py-lg flex flex-col gap-lg pb-[120px]">
    <div id="td-loading" class="flex justify-center py-12">
      <div class="w-8 h-8 border-2 border-primary-container border-t-transparent rounded-full animate-spin"></div>
    </div>
    <div id="td-content" class="hidden flex flex-col gap-lg"></div>
  </main>
  <div class="sticky bottom-0 bg-bg-deep-indigo border-t border-border-subtle p-md z-40 shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
    <div id="td-footer-book" class="max-w-lg mx-auto flex gap-4 items-center">
      <div class="flex-1 flex flex-col">
        <span class="font-caption text-caption text-text-muted">Places · <span id="td-seat-lbl" class="text-on-surface font-bold">—</span></span>
        <span id="td-price-lbl" class="font-h3 text-h3 text-secondary-container">—</span>
      </div>
      <button type="button" id="td-confirm" disabled onclick="window.tdConfirmBooking()" class="flex-1 h-button-height bg-secondary-container/50 text-white/70 rounded-lg font-label-bold text-label-bold flex items-center justify-center transition-all duration-200">
        Confirmer
      </button>
    </div>
    <div id="td-footer-waitlist" class="hidden max-w-lg mx-auto flex flex-col gap-3">
      <p class="font-caption text-caption text-text-muted text-center">Trajet complet. Vous serez notifié si une place se libère.</p>
      <button type="button" id="td-waitlist-join" onclick="window.tdJoinWaitlist()" class="w-full h-button-height bg-secondary-container text-white rounded-lg font-label-bold text-label-bold">
        Rejoindre la liste d’attente
      </button>
      <div id="td-waitlist-active" class="hidden flex flex-col gap-2 items-center">
        <p id="td-waitlist-pos" class="font-caption text-status-success text-center"></p>
        <button type="button" onclick="window.tdLeaveWaitlist()" class="font-caption text-text-muted underline underline-offset-2">
          Quitter la file
        </button>
      </div>
    </div>
  </div>
</div>
`);

let tdTripCache = null;
let tdPassengerCount = 1;
let tdSelectedSeats = [];
let tdMap = null;

function fmtDuration(d) {
  return d || '—';
}

function tripInfoHtml(trip) {
  const dr = trip.driver || {};
  const reviews = dr.reviews != null ? `(${dr.reviews} avis)` : '';
  const vehicleLabel = trip.vehicleType === 'taxi7' ? 'Taxi 7 places' : 'Bus';
  const routeMeta = trip.routeMeta || {};
  const routeText =
    routeMeta.distanceKm != null && routeMeta.durationMin != null
      ? `${routeMeta.distanceKm} km · ${routeMeta.durationMin} min`
      : 'Distance/temps indisponibles';
  return `
    <section class="bg-bg-card rounded-xl p-md border border-border-subtle shadow-[0_4px_20px_rgba(108,43,217,0.1)]">
      <div class="flex items-center justify-between mb-md">
        <div class="flex flex-col gap-sm min-w-0">
          <div class="flex items-center gap-xs">
            <span class="w-2.5 h-2.5 rounded-full bg-primary-container shrink-0"></span>
            <span class="font-h3 text-h3 text-on-surface truncate">${trip.departure}</span>
          </div>
          <span class="font-caption text-caption text-text-muted ml-4">${trip.university || ''} • ${trip.departureTime}</span>
          <span class="font-caption text-caption text-primary-container ml-4">${vehicleLabel}</span>
          <span class="font-caption text-caption text-text-muted ml-4">${routeText}</span>
          <div class="h-4 border-l-2 border-dotted border-border-subtle ml-[5px]"></div>
          <div class="flex items-center gap-xs">
            <span class="w-2.5 h-2.5 rounded-full bg-secondary-container shrink-0"></span>
            <span class="font-h3 text-h3 text-on-surface truncate">${trip.destination}</span>
          </div>
        </div>
        <div class="flex flex-col items-end gap-sm shrink-0">
          <span class="font-h2 text-h2 text-secondary-container">${trip.price} DA</span>
          <span class="bg-status-success/20 text-status-success px-2 py-1 rounded-full font-caption text-caption border border-status-success/30">${fmtDuration(trip.duration)}</span>
          <span class="font-caption text-text-muted">/ place</span>
        </div>
      </div>
      <div class="flex items-center gap-md pt-md border-t border-border-subtle">
        <div class="w-10 h-10 rounded-full bg-primary-container/20 flex items-center justify-center">
          <span class="material-symbols-outlined text-primary-container">person</span>
        </div>
        <div class="flex flex-col min-w-0">
          <span class="font-label-bold text-label-bold text-on-surface truncate">${dr.name || 'Chauffeur'}</span>
          <div class="flex items-center gap-1">
            <span class="material-symbols-outlined text-rating-yellow text-[14px]" style="font-variation-settings: 'FILL' 1;">star</span>
            <span class="font-caption text-caption text-text-muted">${dr.rating != null ? dr.rating : '—'} ${reviews}</span>
          </div>
        </div>
      </div>
    </section>`;
}

function tripActionsHtml() {
  return `
    <section class="flex flex-wrap gap-sm">
      <button type="button" onclick="window.tdFollowDriver()" class="flex-1 min-w-[140px] h-11 rounded-xl border border-primary-container text-primary-container font-label-bold text-caption flex items-center justify-center gap-1 active:scale-[0.98]">
        <span class="material-symbols-outlined text-[18px]">bookmark_add</span> Suivre
      </button>
      <button type="button" onclick="window.tdCopyTripInvite()" class="flex-1 min-w-[140px] h-11 rounded-xl border border-secondary-container text-secondary-container font-label-bold text-caption flex items-center justify-center gap-1 active:scale-[0.98]">
        <span class="material-symbols-outlined text-[18px]">link</span> Inviter
      </button>
    </section>`;
}

function tdFreeSeatCount(trip) {
  const seats = trip && trip.seats ? trip.seats : [];
  if (!seats.length) return trip && trip.availableSeats != null ? trip.availableSeats : 0;
  return seats.filter((s) => s.status !== 'taken').length;
}

function tdPartyHtml(trip) {
  const avail = (trip.seats || []).filter((s) => s.status !== 'taken').length;
  const maxP = Math.min(4, Math.max(1, avail));
  return `
    <section class="bg-bg-card rounded-xl p-md border border-border-subtle shadow-[0_4px_20px_rgba(108,43,217,0.08)]">
      <div class="flex items-center justify-between gap-md flex-wrap">
        <div>
          <h3 class="font-label-bold text-label-bold text-on-surface">Groupe / ami</h3>
          <p class="font-caption text-text-muted mt-xs">Jusqu’à ${maxP} place(s) · même trajet</p>
        </div>
        <div class="flex items-center gap-2 bg-surface-container-high rounded-lg p-1 border border-border-subtle">
          <button type="button" onclick="window.tdChangeParty(-1)" class="w-9 h-9 rounded-md bg-bg-card border border-border-subtle font-bold text-on-surface leading-none">−</button>
          <span id="td-party-lbl" class="w-8 text-center font-label-bold text-on-surface">${tdPassengerCount}</span>
          <button type="button" onclick="window.tdChangeParty(1)" class="w-9 h-9 rounded-md bg-bg-card border border-border-subtle font-bold text-on-surface leading-none">+</button>
        </div>
      </div>
    </section>`;
}

function routeMapHtml() {
  return `
  <section class="bg-bg-card rounded-xl p-md border border-border-subtle shadow-[0_4px_20px_rgba(108,43,217,0.1)]">
    <h3 class="font-h3 text-h3 text-on-surface mb-sm">Carte & itinéraire</h3>
    <div id="td-map" class="w-full h-[220px] rounded-lg border border-border-subtle overflow-hidden bg-surface-container-high"></div>
  </section>`;
}

function tdInitMap(trip) {
  const mapEl = document.getElementById('td-map');
  if (!mapEl || !window.L) return;
  if (tdMap) {
    tdMap.remove();
    tdMap = null;
  }
  mapEl.innerHTML = '';
  const from = trip.routeMeta && trip.routeMeta.from;
  const to = trip.routeMeta && trip.routeMeta.to;
  if (!from || !to) {
    mapEl.innerHTML = '<p class="text-center text-text-muted py-8">Carte indisponible.</p>';
    return;
  }
  tdMap = window.L.map(mapEl, { zoomControl: false });
  window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(tdMap);
  const start = window.L.latLng(from.lat, from.lng);
  const end = window.L.latLng(to.lat, to.lng);
  window.L.marker(start).addTo(tdMap).bindPopup('Départ');
  window.L.marker(end).addTo(tdMap).bindPopup('Destination');
  const coords = trip.routeMeta.geometry && trip.routeMeta.geometry.coordinates;
  const fitMapBounds = () => {
    if (!tdMap) return;
    tdMap.invalidateSize();
    if (coords && coords.length) {
      const latlngs = coords.map((c) => [c[1], c[0]]);
      tdMap.fitBounds(window.L.latLngBounds(latlngs), { padding: [20, 20] });
      return;
    }
    tdMap.fitBounds(window.L.latLngBounds([start, end]), { padding: [20, 20] });
  };
  if (coords && coords.length) {
    const latlngs = coords.map((c) => [c[1], c[0]]);
    window.L.polyline(latlngs, { color: '#FF6A00', weight: 4 }).addTo(tdMap);
    fitMapBounds();
  } else {
    fitMapBounds();
  }
  requestAnimationFrame(() => {
    setTimeout(() => {
      fitMapBounds();
    }, 140);
  });
}

function seatRowsHtml(trip) {
  const seats = trip.seats || [];
  if (!seats.length) return '<p class="text-text-muted text-center">Places indisponibles.</p>';
  const rows = [];
  for (let i = 0; i < seats.length; i += 4) {
    rows.push(seats.slice(i, i + 4));
  }
  return `
    <section>
      <div class="flex justify-between items-center mb-md">
        <h3 class="font-h3 text-h3 text-on-surface">Places</h3>
        <span class="font-caption text-caption text-text-muted">${trip.totalSeats || seats.length} places</span>
      </div>
      <div class="flex justify-center gap-6 mb-lg flex-wrap">
        <div class="flex items-center gap-2"><div class="w-4 h-4 rounded-[4px] border border-outline bg-transparent"></div><span class="font-caption text-caption text-text-muted">Libre</span></div>
        <div class="flex items-center gap-2"><div class="w-4 h-4 rounded-[4px] bg-primary-container"></div><span class="font-caption text-caption text-on-surface">Choisi</span></div>
        <div class="flex items-center gap-2"><div class="w-4 h-4 rounded-[4px] bg-surface-variant"></div><span class="font-caption text-caption text-text-muted">Occupée</span></div>
      </div>
      <div class="bg-surface-container-high rounded-xl p-md border border-border-subtle flex flex-col items-center gap-y-3 max-h-[320px] overflow-y-auto">
        <div class="w-full flex justify-end mb-2 border-b border-border-subtle pb-3">
          <div class="w-10 h-10 rounded-lg bg-surface-variant flex items-center justify-center opacity-50">
            <span class="material-symbols-outlined text-text-muted">directions_car</span>
          </div>
        </div>
        ${rows
          .map(
            (row) => `
        <div class="flex w-full justify-between max-w-[260px] gap-2">
          ${row
            .map((s) => {
              const taken = s.status === 'taken';
              if (taken) {
                return `<div class="w-10 h-10 rounded-lg bg-surface-variant flex items-center justify-center opacity-50 cursor-not-allowed"><span class="font-caption text-caption text-text-muted">${s.number}</span></div>`;
              }
              return `<button type="button" data-seat="${s.number}" onclick="window.tdToggleSeat(${s.number})" class="td-seat w-10 h-10 rounded-lg border border-outline flex items-center justify-center hover:border-primary-container transition-colors active:scale-95"><span class="font-caption text-caption text-on-surface">${s.number}</span></button>`;
            })
            .join('')}
        </div>`
          )
          .join('')}
      </div>
    </section>`;
}

function tdSyncSeatSelection() {
  const trip = tdTripCache;
  if (!trip || !trip.seats) return;
  const avail = trip.seats.filter((s) => s.status !== 'taken').map((s) => s.number).sort((a, b) => a - b);
  const maxParty = Math.min(4, avail.length);
  tdPassengerCount = Math.max(1, Math.min(tdPassengerCount, maxParty));
  tdSelectedSeats = tdSelectedSeats.filter((n) => avail.includes(n));
  while (tdSelectedSeats.length < tdPassengerCount) {
    const next = avail.find((n) => !tdSelectedSeats.includes(n));
    if (next == null) break;
    tdSelectedSeats.push(next);
  }
  tdSelectedSeats.sort((a, b) => a - b);
  tdSelectedSeats = tdSelectedSeats.slice(0, tdPassengerCount);
}

function tdRefreshFooter() {
  const lbl = document.getElementById('td-seat-lbl');
  const priceLbl = document.getElementById('td-price-lbl');
  const btn = document.getElementById('td-confirm');
  const partyLbl = document.getElementById('td-party-lbl');
  if (partyLbl) partyLbl.textContent = String(tdPassengerCount);
  if (!tdTripCache) return;
  const seatsStr = tdSelectedSeats.length ? tdSelectedSeats.join(', ') : '—';
  if (lbl) lbl.textContent = seatsStr;
  const total = tdTripCache.price * tdSelectedSeats.length;
  if (priceLbl) priceLbl.textContent = tdSelectedSeats.length ? `${total} DA` : '—';
  const ok = tdSelectedSeats.length === tdPassengerCount && tdPassengerCount > 0;
  if (btn) {
    btn.disabled = !ok;
    btn.classList.toggle('bg-secondary-container/50', !ok);
    btn.classList.toggle('text-white/70', !ok);
    btn.classList.toggle('bg-secondary-container', ok);
    btn.classList.toggle('text-white', ok);
  }
  document.querySelectorAll('.td-seat').forEach((el) => {
    const n = parseInt(el.getAttribute('data-seat'), 10);
    const on = tdSelectedSeats.includes(n);
    el.classList.toggle('bg-primary-container', on);
    el.classList.toggle('border-primary-container', on);
    el.classList.toggle('border-outline', !on);
    const sp = el.querySelector('span');
    if (sp) sp.classList.toggle('text-white', on);
  });
}

window.tdChangeParty = function (delta) {
  if (!tdTripCache) return;
  const avail = tdTripCache.seats.filter((s) => s.status !== 'taken').length;
  const maxP = Math.min(4, avail);
  tdPassengerCount = Math.max(1, Math.min(maxP, tdPassengerCount + delta));
  tdSyncSeatSelection();
  tdRefreshFooter();
};

window.tdToggleSeat = function (num) {
  if (!tdTripCache) return;
  const seat = tdTripCache.seats.find((s) => s.number === num && s.status !== 'taken');
  if (!seat) return;
  const i = tdSelectedSeats.indexOf(num);
  if (i >= 0) {
    tdSelectedSeats.splice(i, 1);
  } else if (tdSelectedSeats.length < tdPassengerCount) {
    tdSelectedSeats.push(num);
  } else {
    tdSelectedSeats.shift();
    tdSelectedSeats.push(num);
  }
  tdSelectedSeats.sort((a, b) => a - b);
  tdRefreshFooter();
};

window.tdFollowDriver = function () {
  const dr = tdTripCache && tdTripCache.driver;
  if (!dr || !dr.id) {
    showToast('Chauffeur introuvable.', 'error');
    return;
  }
  VoyajiiAPI.addFollowedDriver(dr);
  showToast('Chauffeur ajouté à vos suivis.', 'success');
};

window.tdCopyTripInvite = async function () {
  if (!tdTripCache || !tdTripCache.id) return;
  const url = VoyajiiGroupInvite.linkForTrip(tdTripCache.id);
  if (!url) return;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(url);
      showToast('Lien copié — envoyez-le à votre ami.', 'success');
    } else {
      prompt('Lien trajet', url);
    }
  } catch {
    prompt('Lien trajet', url);
  }
};

async function tdRefreshWaitlistUi() {
  const trip = tdTripCache;
  const joinBtn = document.getElementById('td-waitlist-join');
  const active = document.getElementById('td-waitlist-active');
  const posEl = document.getElementById('td-waitlist-pos');
  if (!trip || !joinBtn || !active || !posEl) return;
  const u = VoyajiiState.get('user');
  if (!u) {
    joinBtn.classList.remove('hidden');
    active.classList.add('hidden');
    joinBtn.textContent = 'Connexion pour rejoindre la file';
    return;
  }
  joinBtn.textContent = 'Rejoindre la liste d’attente';
  try {
    const pos = await VoyajiiAPI.getTripWaitlistPosition(trip.id, u.id);
    if (pos > 0) {
      joinBtn.classList.add('hidden');
      active.classList.remove('hidden');
      posEl.textContent = `Position ${pos} sur la liste d’attente. Nous vous prévenons dès qu’une place se libère.`;
    } else {
      joinBtn.classList.remove('hidden');
      active.classList.add('hidden');
    }
  } catch {
    joinBtn.classList.remove('hidden');
    active.classList.add('hidden');
  }
}

window.tdJoinWaitlist = async function () {
  const trip = tdTripCache;
  const u = VoyajiiState.get('user');
  if (!trip) return;
  if (!u) {
    VoyajiiRouter.navigate('login', { role: 'student', tab: 'login' });
    return;
  }
  const name = [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email || 'Étudiant';
  try {
    const r = await VoyajiiAPI.joinTripWaitlist(trip.id, u.id, name);
    showToast(r.already ? 'Vous êtes déjà sur la liste.' : 'Inscrit sur la liste d’attente.', 'success');
    await tdRefreshWaitlistUi();
  } catch {
    showToast('Impossible de rejoindre la file.', 'error');
  }
};

window.tdLeaveWaitlist = async function () {
  const trip = tdTripCache;
  const u = VoyajiiState.get('user');
  if (!trip || !u) return;
  try {
    await VoyajiiAPI.leaveTripWaitlist(trip.id, u.id);
    showToast('Vous avez quitté la liste.', 'success');
    await tdRefreshWaitlistUi();
  } catch {
    showToast('Action impossible.', 'error');
  }
};

window.tdConfirmBooking = function () {
  if (!tdTripCache || tdSelectedSeats.length !== tdPassengerCount) {
    showToast(`Choisissez ${tdPassengerCount} place(s).`, 'error');
    return;
  }
  VoyajiiState.set({
    bookingDraft: {
      tripId: tdTripCache.id,
      seatNumber: tdSelectedSeats[0],
      seatNumbers: [...tdSelectedSeats],
      price: tdTripCache.price * tdSelectedSeats.length,
      trip: tdTripCache,
    },
  });
  VoyajiiRouter.navigate('payment');
};

window['onScreen_trip-detail'] = async function (params) {
  const tripId = params && params.tripId;
  tdTripCache = null;
  tdPassengerCount = 1;
  tdSelectedSeats = [];
  if (tdMap) {
    tdMap.remove();
    tdMap = null;
  }
  const loading = document.getElementById('td-loading');
  const content = document.getElementById('td-content');
  const lbl = document.getElementById('td-seat-lbl');
  const priceLbl = document.getElementById('td-price-lbl');
  const btn = document.getElementById('td-confirm');
  const bookFoot = document.getElementById('td-footer-book');
  const wlFoot = document.getElementById('td-footer-waitlist');
  if (lbl) lbl.textContent = '—';
  if (priceLbl) priceLbl.textContent = '—';
  if (bookFoot) bookFoot.classList.remove('hidden');
  if (wlFoot) wlFoot.classList.add('hidden');
  if (btn) {
    btn.disabled = true;
    btn.classList.add('bg-secondary-container/50', 'text-white/70');
    btn.classList.remove('bg-secondary-container', 'text-white');
  }
  if (loading) loading.classList.remove('hidden');
  if (content) {
    content.classList.add('hidden');
    content.innerHTML = '';
  }
  if (!tripId) {
    if (loading) loading.classList.add('hidden');
    return;
  }
  try {
    const trip = await VoyajiiAPI.getTrip(tripId);
    tdTripCache = trip;
    tdPassengerCount = 1;
    tdSelectedSeats = [];
    const full = tdFreeSeatCount(trip) <= 0;
    tdSyncSeatSelection();
    if (content) {
      const waitBlurb = `
    <section class="bg-bg-card rounded-xl p-md border border-border-subtle border-dashed">
      <h3 class="font-label-bold text-label-bold text-on-surface mb-sm">Liste d’attente</h3>
      <p class="font-caption text-text-muted">Ce trajet est affiché comme complet. Rejoignez la file ci-dessous : vous recevrez une notification lorsqu’un passager annule.</p>
    </section>`;
      content.innerHTML =
        tripInfoHtml(trip) +
        tripActionsHtml() +
        (full ? waitBlurb : tdPartyHtml(trip) + seatRowsHtml(trip)) +
        routeMapHtml();
      content.classList.remove('hidden');
      tdInitMap(trip);
      const bookFoot = document.getElementById('td-footer-book');
      const wlFoot = document.getElementById('td-footer-waitlist');
      if (full) {
        if (bookFoot) bookFoot.classList.add('hidden');
        if (wlFoot) wlFoot.classList.remove('hidden');
        tdRefreshWaitlistUi();
      } else {
        if (bookFoot) bookFoot.classList.remove('hidden');
        if (wlFoot) wlFoot.classList.add('hidden');
        tdRefreshFooter();
      }
    }
    if (params && params.fromInvite) {
      showToast('Lien d’invitation : réservez vos places sur ce trajet.', 'success');
    }
  } catch {
    if (content) {
      content.innerHTML = '<p class="text-status-error text-center py-8">Trajet introuvable.</p>';
      content.classList.remove('hidden');
    }
  }
  if (loading) loading.classList.add('hidden');
};
