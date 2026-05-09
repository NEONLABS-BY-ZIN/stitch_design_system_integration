// trip-history.js — historique réservations API
VoyajiiRouter.register('trip-history', () => {
  const nav = VoyajiiNav.student('trips');
  return `
<div class="bg-bg-deep-indigo text-on-surface min-h-full flex flex-col font-body-md">
  <header class="sticky top-0 z-50 bg-bg-deep-indigo border-b border-border-subtle flex items-center justify-between px-container-padding h-16 shadow-[0_4px_20px_rgba(108,43,217,0.08)]">
    <button type="button" onclick="VoyajiiRouter.goBack()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
      <span class="material-symbols-outlined text-on-surface-variant">arrow_back</span>
    </button>
    <h1 class="font-h3 text-h3 text-on-surface">Mes trajets</h1>
    <button type="button" onclick="VoyajiiDrawer.open()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
      <span class="material-symbols-outlined text-on-surface-variant">menu</span>
    </button>
  </header>
  <main class="flex-1 px-container-padding py-md flex flex-col gap-md pb-2">
    <div id="th-list" class="flex flex-col gap-md">
      <div class="flex justify-center py-12"><div class="w-8 h-8 border-2 border-primary-container border-t-transparent rounded-full animate-spin"></div></div>
    </div>
  </main>
  ${nav}
</div>`;
});

function thCard(r) {
  const st = (r.status || '').toLowerCase();
  const done = st === 'completed' || st === 'terminé';
  const cancelled = st === 'cancelled' || st === 'annulé';
  const pill = done
    ? 'bg-status-success/20 text-status-success border-status-success/30'
    : cancelled
      ? 'bg-status-error/20 text-status-error border-status-error/30'
      : 'bg-primary-container/20 text-primary-container border-primary-container/30';
  const label = done ? 'Terminé' : cancelled ? 'Annulé' : 'À venir';
  const t = r.trip || {};
  const price = r.price != null ? `${r.price} DA` : '—';
  const dateStr = t.date
    ? new Date(t.date + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
    : '';
  return `
<div class="bg-bg-card rounded-xl p-md border border-border-subtle shadow-[0_4px_12px_rgba(108,43,217,0.1)] flex flex-col gap-sm">
  <div class="flex justify-between items-start">
    <div class="flex items-center gap-2 flex-wrap">
      <span class="font-label-bold text-caption px-2 py-1 rounded-md uppercase tracking-wide border ${pill}">${label}</span>
      <span class="font-caption text-caption text-text-muted">${dateStr}</span>
    </div>
    <span class="font-h3 text-h3 ${cancelled ? 'text-text-muted line-through' : 'text-secondary-container'}">${price}</span>
  </div>
  <div class="flex gap-md items-stretch mt-2">
    <div class="flex flex-col items-center justify-between py-1">
      <div class="w-3 h-3 rounded-full ${cancelled ? 'bg-outline-variant' : 'bg-primary-container'}"></div>
      <div class="w-[2px] h-full ${cancelled ? 'bg-outline-variant/30' : 'bg-border-subtle'} my-1"></div>
      <div class="w-3 h-3 rounded-full border-2 ${cancelled ? 'border-outline-variant' : 'border-secondary-container'} bg-bg-card"></div>
    </div>
    <div class="flex flex-col justify-between flex-1 py-0.5 min-w-0">
      <div>
        <h3 class="font-h3 text-body-lg text-on-surface truncate">${t.departure || '—'}</h3>
        <p class="font-body-md text-body-md text-text-muted mt-xs">${t.departureTime || ''}</p>
      </div>
      <div class="mt-2">
        <h3 class="font-h3 text-body-lg text-on-surface truncate">${t.destination || '—'}</h3>
      </div>
    </div>
  </div>
  <div class="mt-2 pt-3 border-t border-border-subtle flex justify-between items-center flex-wrap gap-2">
    <button type="button" onclick="window.thReceipt('${r.id}')" class="font-body-md text-primary-container hover:text-on-surface">Voir le reçu</button>
    ${
      done
        ? `<button type="button" onclick="VoyajiiRouter.navigate('rating',{tripId:'${r.tripId}'})" class="font-body-md text-text-muted hover:text-on-surface">Noter</button>`
        : !cancelled
          ? `<div class="flex items-center gap-3">
              <button type="button" onclick="window.thTrackTrip('${r.tripId}')" class="font-body-md text-primary-container">Suivre trajet</button>
              <button type="button" onclick="VoyajiiRouter.navigate('cancellation',{reservationId:'${r.id}'})" class="font-body-md text-status-error">Annuler</button>
            </div>`
          : ''
    }
  </div>
</div>`;
}

window.thTrackTrip = function (tripId) {
  if (!tripId) {
    showToast('Trajet introuvable.', 'error');
    return;
  }
  VoyajiiState.set({ trackingTripId: tripId });
  VoyajiiRouter.navigate('gps-tracking', { tripId });
};

window.thReceipt = function (id) {
  const list = VoyajiiState.get('reservationsCache') || [];
  const r = list.find((x) => x.id === id);
  if (!r) {
    showToast('Reçu indisponible.', 'error');
    return;
  }
  const t = r.trip || {};
  showModal(`
  <div class="p-md max-w-sm text-on-surface">
    <h3 class="font-h3 text-h3 mb-md">Reçu Voyajii</h3>
    <p class="font-caption text-text-muted">Réservation ${r.id}</p>
    <p class="font-body-md mt-2">${t.departure} → ${t.destination}</p>
    <p class="font-body-md">${t.date} ${t.departureTime || ''}</p>
    <p class="font-h3 text-secondary-container mt-4">${r.price} DA</p>
    <button type="button" onclick="hideModal()" class="mt-6 w-full h-button-height bg-primary-container text-white rounded-xl font-label-bold">Fermer</button>
  </div>`);
};

window['onScreen_trip-history'] = async function () {
  const user = VoyajiiState.get('user');
  if (!user) {
    VoyajiiRouter.navigate('login', { role: 'student', tab: 'login' });
    return;
  }
  const el = document.getElementById('th-list');
  try {
    const list = await VoyajiiAPI.getReservations(user.id);
    VoyajiiState.set({ reservationsCache: list });
    if (el) {
      el.innerHTML = list.length ? list.map(thCard).join('') : '<p class="text-center text-text-muted py-10">Aucun trajet pour le moment.</p>';
    }
  } catch {
    if (el) el.innerHTML = '<p class="text-center text-status-error py-10">Erreur de chargement.</p>';
  }
};
