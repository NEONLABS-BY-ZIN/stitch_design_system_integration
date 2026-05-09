// driver-home.js — trajets assignés (GET /driver/trips)
VoyajiiRouter.register('driver-home', () => {
  const nav = VoyajiiNav.driver('trips');
  return `
<div class="bg-bg-deep-indigo text-on-surface min-h-full flex flex-col font-body-md">
  <header class="sticky top-0 w-full z-50 border-b border-[#3D2480] flex justify-between items-center px-4 h-16 bg-bg-deep-indigo">
    <button type="button" onclick="VoyajiiDrawer.open()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
      <span class="material-symbols-outlined text-on-surface-variant">menu</span>
    </button>
    <h1 class="font-['League_Spartan'] font-bold text-lg tracking-tight text-white">Mes trajets</h1>
    <div class="flex items-center gap-2">
      <button onclick="window.toggleTheme()" type="button" class="w-10 h-10 flex items-center justify-center text-text-muted hover:text-primary transition-colors active:scale-90 rounded-full">
        <span class="material-symbols-outlined theme-icon-sync">light_mode</span>
      </button>
      <button type="button" onclick="VoyajiiRouter.navigate('driver-profile')" class="h-9 w-9 rounded-full bg-primary-container flex items-center justify-center text-white text-sm font-bold" id="dh-av">•</button>
    </div>
  </header>
  <main class="flex-1 px-container-padding py-lg flex flex-col gap-lg pb-2" id="dh-main">
    <section id="dh-dashboard" class="bg-bg-card rounded-xl border border-border-subtle p-md">
      <div class="flex justify-center py-6"><div class="w-8 h-8 border-2 border-primary-container border-t-transparent rounded-full animate-spin"></div></div>
    </section>
    <section class="grid grid-cols-2 gap-sm">
      <button type="button" onclick="VoyajiiRouter.navigate('driver-publish-wizard')" class="h-button-height bg-primary-container text-white rounded-lg font-label-bold flex items-center justify-center gap-2">
        <span class="material-symbols-outlined text-[18px]">add_road</span>Publier trajet
      </button>
      <button type="button" onclick="VoyajiiRouter.navigate('driver-demand-heatmap')" class="h-button-height border border-border-subtle rounded-lg font-label-bold flex items-center justify-center gap-2">
        <span class="material-symbols-outlined text-[18px]">insights</span>Heatmap
      </button>
    </section>
    <section class="grid grid-cols-2 gap-sm">
      <button type="button" onclick="VoyajiiRouter.navigate('driver-earnings')" class="h-button-height border border-border-subtle rounded-lg font-label-bold flex items-center justify-center gap-2">
        <span class="material-symbols-outlined text-[18px]">payments</span>Revenus
      </button>
      <button type="button" onclick="VoyajiiRouter.navigate('notifications')" class="h-button-height border border-border-subtle rounded-lg font-label-bold flex items-center justify-center gap-2">
        <span class="material-symbols-outlined text-[18px]">notifications</span>Smart notifs
      </button>
    </section>
    <div id="dh-list" class="flex flex-col gap-md">
      <div class="flex justify-center py-16"><div class="w-8 h-8 border-2 border-primary-container border-t-transparent rounded-full animate-spin"></div></div>
    </div>
  </main>
  ${nav}
</div>`;
});

function dhStatusPill(status) {
  const s = (status || '').toLowerCase();
  if (s === 'in_progress' || s === 'en cours')
    return { label: 'En cours', cls: 'bg-status-success/15 text-status-success border-status-success/30' };
  if (s === 'completed' || s === 'terminé')
    return { label: 'Terminé', cls: 'bg-surface-container-highest text-on-surface-variant border-border-subtle' };
  return { label: 'À venir', cls: 'bg-primary-container/20 text-primary-container border-primary-container/30' };
}

function dhCard(t) {
  const pill = dhStatusPill(t.status);
  return `
<div role="button" onclick="VoyajiiState.set({driverTripContext:{tripId:'${t.id}'}}); VoyajiiRouter.navigate('driver-trip-detail',{tripId:'${t.id}'})" class="bg-bg-card rounded-xl p-md border border-border-subtle shadow-[0px_4px_20px_rgba(108,43,217,0.08)] flex flex-col gap-sm cursor-pointer active:scale-[0.99] transition-transform">
  <div class="flex justify-between items-start gap-sm">
    <div>
      <p class="font-caption text-caption text-text-muted">${t.date} · ${t.departureTime}</p>
      <h3 class="font-label-bold text-label-bold text-white mt-1">${t.departure} → ${t.destination}</h3>
      <p class="font-body-md text-body-md text-text-muted mt-1">${t.university || ''}</p>
    </div>
    <span class="shrink-0 font-label-bold text-[10px] uppercase tracking-wider px-2 py-1 rounded-full border ${pill.cls}">${pill.label}</span>
  </div>
  <div class="flex items-center justify-between pt-2 border-t border-border-subtle">
    <span class="font-body-md text-text-muted"><span class="material-symbols-outlined text-[16px] align-middle">event_seat</span> ${t.reservedPassengers} / ${t.totalSeats} places réservées</span>
  </div>
</div>`;
}

window['onScreen_driver-home'] = async function () {
  const user = VoyajiiState.get('user');
  if (!user || VoyajiiState.get('role') !== 'driver') {
    VoyajiiRouter.navigate('login', { role: 'driver' });
    return;
  }
  const av = document.getElementById('dh-av');
  if (av) {
    const a = ((user.firstName && user.firstName[0]) || 'D').toUpperCase();
    av.textContent = a;
  }
  const listEl = document.getElementById('dh-list');
  const dashEl = document.getElementById('dh-dashboard');
  try {
    const [trips, dash] = await Promise.all([VoyajiiAPI.getDriverTrips(user.id), VoyajiiAPI.getDriverDashboard(user.id)]);
    if (listEl) {
      listEl.innerHTML = trips.length
        ? trips.map(dhCard).join('')
        : '<div class="text-center py-16 text-text-muted"><p class="font-body-md">Aucun trajet assigné</p></div>';
    }
    if (dashEl) {
      dashEl.innerHTML = `
        <div class="flex items-center justify-between">
          <div>
            <p class="font-caption text-text-muted">Aujourd’hui</p>
            <p class="font-h3 text-h3 text-secondary-container">${dash.earnings.today.toLocaleString()} DZD</p>
          </div>
          <div class="text-right">
            <p class="font-caption text-text-muted">Semaine</p>
            <p class="font-h3 text-h3">${dash.earnings.week.toLocaleString()} DZD</p>
          </div>
        </div>
        <div class="grid grid-cols-3 gap-sm mt-md">
          <div class="bg-surface-container rounded-lg border border-border-subtle p-sm text-center">
            <p class="font-caption text-text-muted">Places</p>
            <p class="font-h3 text-h3">${dash.seatsReserved}</p>
          </div>
          <div class="bg-surface-container rounded-lg border border-border-subtle p-sm text-center">
            <p class="font-caption text-text-muted">Trajets</p>
            <p class="font-h3 text-h3">${dash.earnings.completedTripsWeek}</p>
          </div>
          <div class="bg-surface-container rounded-lg border border-border-subtle p-sm text-center">
            <p class="font-caption text-text-muted">Remplissage</p>
            <p class="font-h3 text-h3">${Math.round((dash.earnings.occupancyRateWeek || 0) * 100)}%</p>
          </div>
        </div>
        <div class="mt-md pt-md border-t border-border-subtle">
          <div class="flex items-center justify-between mb-sm">
            <p class="font-label-bold text-label-bold">Aperçu smart notifications</p>
            <button class="font-body-md text-primary-container" onclick="VoyajiiRouter.navigate('notifications')">Voir</button>
          </div>
          ${
            (dash.notifPreview || []).length
              ? (dash.notifPreview || [])
                  .map(
                    (n) => `<div class="bg-surface-container rounded-lg border border-border-subtle p-sm mb-sm">
                      <p class="font-label-bold text-label-bold">${n.title}</p>
                      <p class="font-caption text-text-muted">${n.body}</p>
                    </div>`
                  )
                  .join('')
              : '<p class="text-text-muted">Aucune alerte.</p>'
          }
        </div>
      `;
    }
  } catch {
    if (listEl) listEl.innerHTML = '<p class="text-status-error text-center py-10">Erreur de chargement.</p>';
    if (dashEl) dashEl.innerHTML = '<p class="text-status-error text-center py-6">Dashboard indisponible.</p>';
  }
};
