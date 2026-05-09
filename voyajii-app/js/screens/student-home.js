// student-home.js — Accueil étudiant + liste trajets API
VoyajiiRouter.register('student-home', () => {
  const nav = VoyajiiNav.student('home');
  const sp = VoyajiiState.get('searchParams') || {};
  const dateVal = sp.date || '';
  const dep = sp.departure || '';
  const dest = sp.destination || '';
  const vehicleType = sp.vehicleType || 'all';
  const budget = sp.budget || '';
  return `
<div class="bg-bg-deep-indigo text-on-surface min-h-full flex flex-col font-body-md">
  <header class="sticky top-0 z-50 bg-bg-deep-indigo border-b border-border-subtle flex items-center justify-between px-container-padding h-16 w-full shadow-[0_4px_20px_rgba(108,43,217,0.08)]">
    <div class="flex items-center gap-sm">
      <button type="button" onclick="VoyajiiDrawer.open()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
        <span class="material-symbols-outlined text-on-surface-variant">menu</span>
      </button>
      <h1 class="font-h2 text-h2 text-on-surface tracking-tight">Voyajii</h1>
      <div class="flex gap-0.5 ml-1">
        <span class="w-1.5 h-1.5 rounded-full bg-primary-container"></span>
        <span class="w-1.5 h-1.5 rounded-full bg-secondary-container"></span>
        <span class="w-1.5 h-1.5 rounded-full bg-status-success"></span>
      </div>
    </div>
    <div class="flex items-center gap-sm">
      <button onclick="window.toggleTheme()" type="button" class="w-10 h-10 flex items-center justify-center text-text-muted hover:text-primary transition-colors active:scale-90 rounded-full">
        <span class="material-symbols-outlined theme-icon-sync">light_mode</span>
      </button>
      <button onclick="VoyajiiRouter.navigate('notifications')" type="button" class="relative w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
        <span class="material-symbols-outlined text-on-surface-variant">notifications</span>
        <span id="sh-notif-dot" class="absolute top-1 right-1 w-2 h-2 bg-secondary-container rounded-full border-2 border-bg-deep-indigo hidden"></span>
      </button>
      <button onclick="VoyajiiRouter.navigate('student-profile')" type="button" id="sh-avatar-btn" class="w-9 h-9 rounded-full bg-primary-container flex items-center justify-center text-white font-bold text-sm">?</button>
    </div>
  </header>
  <main class="flex-1 px-container-padding py-lg flex flex-col gap-lg pb-2">
    <section class="flex flex-col gap-xs">
      <p id="sh-greeting" class="font-body-md text-body-md text-text-muted">Bonjour 👋</p>
      <h2 class="font-h2 text-h2 text-on-surface">Où vas-tu aujourd'hui ?</h2>
    </section>
    <section class="flex gap-sm overflow-x-auto pb-1 -mx-1 px-1 scrollbar-none">
      <button type="button" onclick="VoyajiiRouter.navigate('student-trip-alerts')" class="shrink-0 px-md py-2 rounded-full bg-bg-card border border-primary-container/40 font-caption font-bold text-primary-container whitespace-nowrap active:scale-[0.98]">
        Alertes trajets
      </button>
      <button type="button" onclick="VoyajiiRouter.navigate('student-followed-drivers')" class="shrink-0 px-md py-2 rounded-full bg-bg-card border border-secondary-container/40 font-caption font-bold text-secondary-container whitespace-nowrap active:scale-[0.98]">
        Chauffeurs suivis
      </button>
    </section>
    <section class="bg-bg-card rounded-xl p-md border border-border-subtle shadow-[0_4px_20px_rgba(108,43,217,0.1)] flex flex-col gap-md">
      <div class="flex flex-col gap-xs relative">
        <label class="font-caption text-caption text-text-muted ml-sm" for="sh-dep">Départ (wilaya ou université)</label>
        <div class="relative flex items-center">
          <span class="material-symbols-outlined absolute left-sm text-text-muted">trip_origin</span>
          <input id="sh-dep" value="${escapeAttr(dep)}" class="w-full h-input-height bg-surface-container-low border border-border-subtle rounded-lg pl-xl pr-sm font-body-md text-body-md text-on-surface placeholder:text-outline-variant focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors" placeholder="Ex. Alger, USTHB" type="text" autocomplete="off"/>
        </div>
        <div id="sh-dep-sug" class="autocomplete-list hidden"></div>
      </div>
      <div class="flex items-center gap-sm">
        <div class="flex-1 h-[1px] bg-border-subtle"></div>
        <button type="button" onclick="window.shSwapSearch()" class="w-8 h-8 rounded-full bg-surface-container-high border border-border-subtle flex items-center justify-center hover:bg-primary-container/20 transition-colors" title="Inverser">
          <span class="material-symbols-outlined text-[18px] text-on-surface-variant">swap_vert</span>
        </button>
        <div class="flex-1 h-[1px] bg-border-subtle"></div>
      </div>
      <div class="flex flex-col gap-xs relative">
        <label class="font-caption text-caption text-text-muted ml-sm" for="sh-dest">Destination</label>
        <div class="relative flex items-center">
          <span class="material-symbols-outlined absolute left-sm text-text-muted">location_on</span>
          <input id="sh-dest" value="${escapeAttr(dest)}" class="w-full h-input-height bg-surface-container-low border border-border-subtle rounded-lg pl-xl pr-sm font-body-md text-body-md text-on-surface placeholder:text-outline-variant focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors" placeholder="Ex. Oran" type="text" autocomplete="off"/>
        </div>
        <div id="sh-dest-sug" class="autocomplete-list hidden"></div>
      </div>
      <div class="flex flex-col gap-xs mt-sm">
        <label class="font-caption text-caption text-text-muted ml-sm" for="sh-date">Date</label>
        <div class="relative flex items-center">
          <span class="material-symbols-outlined absolute left-sm text-text-muted">calendar_month</span>
          <input id="sh-date" value="${escapeAttr(dateVal)}" class="w-full h-input-height bg-surface-container-low border border-border-subtle rounded-lg pl-xl pr-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors cursor-pointer" type="date"/>
        </div>
      </div>
      <div class="flex flex-col gap-xs">
        <label class="font-caption text-caption text-text-muted ml-sm" for="sh-vehicle-type">Type de transport</label>
        <div class="relative flex items-center">
          <span class="material-symbols-outlined absolute left-sm text-text-muted">directions_bus</span>
          <select id="sh-vehicle-type" class="w-full h-input-height bg-surface-container-low border border-border-subtle rounded-lg pl-xl pr-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors">
            <option value="all" ${vehicleType === 'all' ? 'selected' : ''}>Tous</option>
            <option value="bus" ${vehicleType === 'bus' ? 'selected' : ''}>Bus</option>
            <option value="taxi7" ${vehicleType === 'taxi7' ? 'selected' : ''}>Taxi 7 places</option>
          </select>
        </div>
      </div>
      <div class="flex flex-col gap-xs">
        <label class="font-caption text-caption text-text-muted ml-sm" for="sh-budget">Budget max (DZD)</label>
        <div class="relative flex items-center">
          <span class="material-symbols-outlined absolute left-sm text-text-muted">payments</span>
          <input id="sh-budget" value="${escapeAttr(budget)}" class="w-full h-input-height bg-surface-container-low border border-border-subtle rounded-lg pl-xl pr-sm font-body-md text-body-md text-on-surface placeholder:text-outline-variant focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors" placeholder="Ex. 1500" type="number" min="0" step="50"/>
        </div>
      </div>
      <div class="grid grid-cols-1 gap-sm mt-sm">
        <button type="button" onclick="window.shSearch()" class="w-full h-button-height bg-secondary-container hover:bg-[#E65C00] text-on-surface font-label-bold text-label-bold rounded-lg transition-colors active:scale-[0.98] shadow-md flex items-center justify-center gap-sm">
          Rechercher
          <span class="material-symbols-outlined">search</span>
        </button>
      </div>
    </section>
    <section class="flex flex-col gap-md mt-sm">
      <div class="flex justify-between items-center">
        <h2 class="font-h3 text-h3 text-on-surface">Trajets disponibles</h2>
        <button type="button" onclick="window.shRefreshTrips()" class="font-body-md text-body-md text-primary-container hover:text-primary transition-colors flex items-center gap-1">
          <span class="material-symbols-outlined text-[18px]">refresh</span>
        </button>
      </div>
      <div id="sh-trip-list" class="flex flex-col gap-md">
        <div class="flex justify-center py-8"><div class="spinner-purple w-8 h-8 border-2 border-primary-container border-t-transparent rounded-full animate-spin"></div></div>
      </div>
    </section>
  </main>
  ${nav}
</div>`;
});

function escapeAttr(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
}

window.shSwapSearch = function () {
  const a = document.getElementById('sh-dep');
  const b = document.getElementById('sh-dest');
  if (!a || !b) return;
  const t = a.value;
  a.value = b.value;
  b.value = t;
};

window.shSearch = function () {
  const departure = document.getElementById('sh-dep')?.value?.trim() || '';
  const destination = document.getElementById('sh-dest')?.value?.trim() || '';
  const date = document.getElementById('sh-date')?.value || '';
  const vehicleType = document.getElementById('sh-vehicle-type')?.value || 'all';
  const budget = document.getElementById('sh-budget')?.value || '';
  VoyajiiState.set({ searchParams: { departure, destination, date, vehicleType, budget } });
  VoyajiiRouter.navigate('search-results', { departure, destination, date, vehicleType, budget });
};

window.shRefreshTrips = function () {
  window['onScreen_student-home'] && window['onScreen_student-home']();
};

function tripCardHtml(t) {
  const seatsClass =
    t.availableSeats <= 3 ? 'bg-rating-yellow/20 text-rating-yellow border-rating-yellow/30' : 'bg-status-success/20 text-status-success border-status-success/30';
  const dot =
    t.availableSeats <= 3 ? 'bg-rating-yellow' : 'bg-status-success';
  const vehicleLabel = t.vehicleType === 'taxi7' ? 'Taxi 7 places' : 'Bus';
  const routeInfo =
    t.routeMeta && t.routeMeta.distanceKm != null && t.routeMeta.durationMin != null
      ? `${t.routeMeta.distanceKm} km · ${t.routeMeta.durationMin} min`
      : 'Distance/temps indisponibles';
  return `
<div role="button" onclick="VoyajiiRouter.navigate('trip-detail',{tripId:'${t.id}'})" class="bg-bg-card rounded-[12px] p-md flex gap-md shadow-[0_4px_20px_rgba(108,43,217,0.1)] border border-border-subtle active:scale-[0.98] transition-transform cursor-pointer hover:bg-surface-container-high">
  <div class="flex flex-col items-center justify-between w-[40px] py-sm">
    <span class="font-label-bold text-label-bold text-on-surface">${t.departureTime || '—'}</span>
    <div class="h-8 w-[2px] bg-border-subtle my-1"></div>
    <span class="font-body-md text-body-md text-text-muted">${t.arrivalTime || ''}</span>
  </div>
  <div class="flex-1 flex flex-col justify-between py-sm min-w-0">
    <div>
      <div class="flex items-center gap-xs">
        <span class="w-2 h-2 rounded-full bg-primary-container shrink-0"></span>
        <span class="font-body-lg text-body-lg text-on-surface font-medium truncate">${t.departure}</span>
      </div>
      <div class="h-4 border-l-2 border-dotted border-border-subtle ml-[3px] my-1"></div>
      <div class="flex items-center gap-xs">
        <span class="w-2 h-2 rounded-full bg-secondary-container shrink-0"></span>
        <span class="font-body-lg text-body-lg text-on-surface font-medium truncate">${t.destination}</span>
      </div>
    </div>
    <span class="font-caption text-caption text-text-muted mt-1">${t.university || ''}</span>
    <span class="font-caption text-caption text-primary-container mt-1">${vehicleLabel}</span>
    <span class="font-caption text-caption text-text-muted mt-1">${routeInfo}</span>
  </div>
  <div class="flex flex-col items-end justify-between py-sm shrink-0">
    <span class="font-h3 text-h3 text-secondary-container">${t.price} DA</span>
    <div class="${seatsClass} px-2 py-1 rounded-full font-caption text-caption flex items-center gap-1 border">
      <span class="w-1.5 h-1.5 rounded-full ${dot}"></span>${t.availableSeats} places
    </div>
  </div>
</div>`;
}

window['onScreen_student-home'] = async function () {
  const user = VoyajiiState.get('user');
  const token = VoyajiiState.get('token');
  const vehicleType = (VoyajiiState.get('searchParams') || {}).vehicleType || 'all';
  if (!user || !token) {
    VoyajiiRouter.navigate('login', { role: 'student', tab: 'login' });
    return;
  }
  try {
    VoyajiiAPI.refreshTripAlertHits();
  } catch (e) {
    /* ignore */
  }
  const first = user.firstName || (user.name && user.name.split(' ')[0]) || 'étudiant';
  const g = document.getElementById('sh-greeting');
  if (g) g.textContent = `Bonjour ${first}`;
  const av = document.getElementById('sh-avatar-btn');
  if (av) {
    const ini = (first[0] || '?').toUpperCase();
    av.textContent = ini;
  }
  const n = VoyajiiState.get('unreadNotifCount');
  const dot = document.getElementById('sh-notif-dot');
  if (dot) {
    dot.classList.toggle('hidden', !n);
  }

  const listEl = document.getElementById('sh-trip-list');
  if (listEl) {
    listEl.innerHTML = '<div class="flex justify-center py-8"><div class="w-8 h-8 border-2 border-primary-container border-t-transparent rounded-full animate-spin"></div></div>';
  }

  try {
    const tripsRaw = await VoyajiiAPI.listAvailableTrips({ limit: 10, vehicleType: vehicleType === 'all' ? undefined : vehicleType });
    const trips = await VoyajiiAPI.enrichTripsWithRouteMeta(tripsRaw);
    if (listEl) {
      listEl.innerHTML = trips.length
        ? trips.map(tripCardHtml).join('')
        : '<p class="text-center text-text-muted py-6">Aucun trajet pour le moment.</p>';
    }
  } catch {
    if (listEl) {
      listEl.innerHTML = '<p class="text-center text-status-error py-6">Impossible de charger les trajets.</p>';
    }
  }

  const depIn = document.getElementById('sh-dep');
  const destIn = document.getElementById('sh-dest');
  const depSug = document.getElementById('sh-dep-sug');
  const destSug = document.getElementById('sh-dest-sug');
  if (depIn && depSug) Autocomplete.attach(depIn, depSug, null);
  if (destIn && destSug) Autocomplete.attach(destIn, destSug, null);
};
