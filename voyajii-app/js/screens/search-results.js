// search-results.js — résultats + filtres API
VoyajiiRouter.register('search-results', (params) => {
  const p = params || {};
  const nav = VoyajiiNav.student('home');
  const dep = escapeHtml(p.departure || '');
  const dest = escapeHtml(p.destination || '');
  const date = escapeHtml(p.date || '');
  const dateLabel = date
    ? new Date(date + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })
    : 'Date';
  return `
<div class="bg-bg-deep-indigo text-on-surface min-h-full flex flex-col font-body-md">
  <header class="sticky top-0 z-50 bg-bg-deep-indigo border-b border-border-subtle px-container-padding pt-md pb-sm flex flex-col gap-sm shadow-[0_4px_20px_rgba(108,43,217,0.08)]">
    <div class="flex items-center gap-sm">
      <button type="button" onclick="VoyajiiRouter.goBack()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors shrink-0">
        <span class="material-symbols-outlined text-on-surface-variant">arrow_back</span>
      </button>
      <div class="flex-1 flex flex-col min-w-0">
        <h1 class="font-label-bold text-label-bold text-on-surface leading-tight truncate">${dep || 'Départ'} → ${dest || 'Destination'}</h1>
        <span class="font-caption text-caption text-text-muted">${dateLabel}</span>
      </div>
      <button type="button" onclick="VoyajiiDrawer.open()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors shrink-0">
        <span class="material-symbols-outlined text-on-surface-variant">menu</span>
      </button>
    </div>
    <div class="flex flex-col gap-sm">
      <div class="flex flex-wrap gap-xs items-center">
        <label class="font-caption text-text-muted">Date</label>
        <input type="date" id="sr-date" value="${escapeAttr(p.date || '')}" class="bg-bg-card border border-border-subtle rounded-lg px-sm py-1 text-body-md text-on-surface"/>
      </div>
      <div class="flex gap-xs overflow-x-auto pb-xs scrollbar-none" id="sr-filters">
        <button type="button" data-filter="all" onclick="window.srSetFilter('all')" class="sr-chip px-md py-sm rounded-full border border-border-subtle bg-bg-card text-on-surface font-body-md text-[14px] whitespace-nowrap">Tous</button>
        <button type="button" data-filter="time" onclick="window.srSetFilter('time')" class="sr-chip px-md py-sm rounded-full border border-border-subtle bg-bg-card text-on-surface font-body-md text-[14px] whitespace-nowrap">Heure</button>
        <button type="button" data-filter="price_asc" onclick="window.srSetFilter('price_asc')" class="sr-chip px-md py-sm rounded-full border border-border-subtle bg-bg-card text-on-surface font-body-md text-[14px] whitespace-nowrap">Prix ↑</button>
        <button type="button" data-filter="price_desc" onclick="window.srSetFilter('price_desc')" class="sr-chip px-md py-sm rounded-full border border-border-subtle bg-bg-card text-on-surface font-body-md text-[14px] whitespace-nowrap">Prix ↓</button>
        <button type="button" data-filter="places" onclick="window.srTogglePlaces()" class="sr-chip px-md py-sm rounded-full border border-border-subtle bg-bg-card text-on-surface font-body-md text-[14px] whitespace-nowrap">Places</button>
        <button type="button" data-vehicle="all" onclick="window.srSetVehicle('all')" class="sr-chip sr-vehicle px-md py-sm rounded-full border border-border-subtle bg-bg-card text-on-surface font-body-md text-[14px] whitespace-nowrap">Tous types</button>
        <button type="button" data-vehicle="bus" onclick="window.srSetVehicle('bus')" class="sr-chip sr-vehicle px-md py-sm rounded-full border border-border-subtle bg-bg-card text-on-surface font-body-md text-[14px] whitespace-nowrap">Bus</button>
        <button type="button" data-vehicle="taxi7" onclick="window.srSetVehicle('taxi7')" class="sr-chip sr-vehicle px-md py-sm rounded-full border border-border-subtle bg-bg-card text-on-surface font-body-md text-[14px] whitespace-nowrap">Taxi 7 places</button>
      </div>
    </div>
  </header>
  <main class="flex-1 px-container-padding py-md flex flex-col gap-md pb-2">
    <p id="sr-count" class="font-body-md text-text-muted mb-xs"></p>
    <div id="sr-list" class="flex flex-col gap-md">
      <div class="flex justify-center py-12"><div class="w-8 h-8 border-2 border-primary-container border-t-transparent rounded-full animate-spin"></div></div>
    </div>
    <div id="sr-empty" class="hidden flex flex-col items-center py-12 text-center">
      <span class="material-symbols-outlined text-6xl text-text-muted/40 mb-4">travel_explore</span>
      <p class="font-h3 text-h3 text-on-surface mb-2">Aucun trajet disponible</p>
      <p class="font-body-md text-text-muted max-w-xs">Essayez d'autres dates ou villes.</p>
    </div>
  </main>
  ${nav}
</div>`;
});

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
}

window.srSetFilter = function (kind) {
  let sort = null;
  let only = VoyajiiState.get('searchOnlyAvailable');
  if (kind === 'all') {
    sort = null;
    only = false;
  } else if (kind === 'time') sort = 'time';
  else if (kind === 'price_asc') sort = 'price_asc';
  else if (kind === 'price_desc') sort = 'price_desc';
  VoyajiiState.set({ searchSort: sort, searchOnlyAvailable: only });
  window['onScreen_search-results']();
};

window.srTogglePlaces = function () {
  const cur = VoyajiiState.get('searchOnlyAvailable');
  VoyajiiState.set({ searchOnlyAvailable: !cur });
  window['onScreen_search-results']();
};

window.srSetVehicle = function (vehicleType) {
  const sp = VoyajiiState.get('searchParams') || {};
  VoyajiiState.set({ searchParams: { ...sp, vehicleType } });
  window['onScreen_search-results']();
};

function srCard(t) {
  const vehicleLabel = t.vehicleType === 'taxi7' ? 'Taxi 7 places' : 'Bus';
  const routeInfo =
    t.routeMeta && t.routeMeta.distanceKm != null && t.routeMeta.durationMin != null
      ? `${t.routeMeta.distanceKm} km · ${t.routeMeta.durationMin} min`
      : 'Distance/temps indisponibles';
  return `
<div onclick="VoyajiiRouter.navigate('trip-detail',{tripId:'${t.id}'})" class="bg-bg-card rounded-xl p-md shadow-[0_4px_20px_rgba(108,43,217,0.1)] border border-transparent hover:border-border-subtle transition-all duration-200 flex gap-md relative overflow-hidden group cursor-pointer">
  <div class="flex flex-col justify-between border-r border-border-subtle pr-md min-w-[72px] py-xs">
    <div class="flex flex-col">
      <span class="font-h2 text-h2 text-white">${t.departureTime}</span>
      <span class="font-caption text-caption text-text-muted">${t.duration || ''}</span>
    </div>
    <div class="h-8 flex items-center justify-center">
      <div class="w-[2px] h-full bg-border-subtle rounded-full relative">
        <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[6px] h-[6px] bg-text-muted rounded-full"></div>
      </div>
    </div>
    <div class="flex flex-col">
      <span class="font-h3 text-h3 text-text-muted">${t.arrivalTime || ''}</span>
    </div>
  </div>
  <div class="flex-1 flex flex-col justify-between py-xs min-w-0">
    <div>
      <h3 class="font-label-bold text-label-bold text-white mb-1 truncate">${t.departure} → ${t.destination}</h3>
      <div class="flex items-center gap-xs text-text-muted">
        <span class="material-symbols-outlined text-[16px]">school</span>
        <span class="font-caption text-caption truncate">${t.university || ''}</span>
      </div>
      <div class="flex items-center gap-xs text-primary-container mt-1">
        <span class="material-symbols-outlined text-[16px]">directions_bus</span>
        <span class="font-caption text-caption truncate">${vehicleLabel}</span>
      </div>
      <div class="flex items-center gap-xs text-text-muted mt-1">
        <span class="material-symbols-outlined text-[16px]">route</span>
        <span class="font-caption text-caption truncate">${routeInfo}</span>
      </div>
    </div>
    <div class="mt-auto">
      <span class="inline-flex items-center gap-1 bg-status-success/20 text-status-success px-2 py-1 rounded-full font-label-bold text-[12px]">
        <span class="material-symbols-outlined text-[14px]">event_seat</span>${t.availableSeats} places
      </span>
    </div>
  </div>
  <div class="flex flex-col items-end justify-between py-xs pl-sm shrink-0">
    <span class="font-h2 text-h2 text-secondary-container">${t.price}<span class="text-sm"> DA</span></span>
    <button type="button" onclick="event.stopPropagation(); VoyajiiRouter.navigate('trip-detail',{tripId:'${t.id}'})" class="bg-secondary-container text-white px-md py-2 rounded-lg font-label-bold text-[14px] active:scale-95 transition-transform shadow-md mt-sm">Réserver</button>
  </div>
</div>`;
}

window['onScreen_search-results'] = async function (navParams) {
  if (navParams && (navParams.departure != null || navParams.destination != null || navParams.date != null)) {
    VoyajiiState.set({
      searchParams: {
        ...(VoyajiiState.get('searchParams') || {}),
        ...navParams,
      },
    });
  }
  const sp = VoyajiiState.get('searchParams') || {};
  const sort = VoyajiiState.get('searchSort');
  const only = VoyajiiState.get('searchOnlyAvailable');
  const vehicleType = sp.vehicleType || 'all';
  const dateIn = document.getElementById('sr-date');
  const dateVal = dateIn ? dateIn.value : sp.date;
  if (dateVal && dateVal !== sp.date) {
    VoyajiiState.set({ searchParams: { ...sp, date: dateVal } });
  }
  const params = {
    departure: sp.departure,
    destination: sp.destination,
    date: dateVal || sp.date,
    sort: sort || undefined,
    onlyAvailable: only || undefined,
    vehicleType: vehicleType === 'all' ? undefined : vehicleType,
  };
  const listEl = document.getElementById('sr-list');
  const emptyEl = document.getElementById('sr-empty');
  const countEl = document.getElementById('sr-count');
  try {
    const tripsRaw = await VoyajiiAPI.searchTrips(params);
    const trips = await VoyajiiAPI.enrichTripsWithRouteMeta(tripsRaw);
    if (countEl) countEl.textContent = `${trips.length} trajet${trips.length > 1 ? 's' : ''} trouvé${trips.length > 1 ? 's' : ''}`;
    if (!trips.length) {
      listEl && (listEl.innerHTML = '');
      emptyEl && emptyEl.classList.remove('hidden');
    } else {
      emptyEl && emptyEl.classList.add('hidden');
      if (listEl) listEl.innerHTML = trips.map(srCard).join('');
    }
  } catch {
    if (listEl) listEl.innerHTML = '<p class="text-status-error text-center py-8">Erreur de chargement.</p>';
  }

  const chips = document.querySelectorAll('.sr-chip');
  chips.forEach((c) => {
    const f = c.getAttribute('data-filter');
    let active = false;
    if (f === 'places') active = only;
    else if (f === 'all') active = !sort && !only;
    else if (f === 'time') active = sort === 'time';
    else if (f === 'price_asc') active = sort === 'price_asc';
    else if (f === 'price_desc') active = sort === 'price_desc';
    c.classList.toggle('bg-primary-container', active);
    c.classList.toggle('text-white', active);
    c.classList.toggle('border-primary-container', active);
  });

  const vchips = document.querySelectorAll('.sr-vehicle');
  vchips.forEach((c) => {
    const v = c.getAttribute('data-vehicle');
    const active = (v || 'all') === vehicleType;
    c.classList.toggle('bg-primary-container', active);
    c.classList.toggle('text-white', active);
    c.classList.toggle('border-primary-container', active);
  });

  const d = document.getElementById('sr-date');
  if (d) {
    d.onchange = () => {
      const sp2 = VoyajiiState.get('searchParams') || {};
      VoyajiiState.set({ searchParams: { ...sp2, date: d.value } });
      window['onScreen_search-results']();
    };
  }
};
