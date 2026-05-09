// student-followed-drivers.js — chauffeurs suivis + trajets catalogue (mock)
VoyajiiRouter.register('student-followed-drivers', () => `
<div class="bg-bg-deep-indigo text-on-surface min-h-full flex flex-col font-body-md">
  <header class="sticky top-0 z-50 bg-bg-deep-indigo border-b border-border-subtle flex items-center justify-between px-container-padding h-16">
    <button type="button" onclick="VoyajiiRouter.goBack()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high">
      <span class="material-symbols-outlined text-on-surface-variant">arrow_back</span>
    </button>
    <h1 class="font-h3 text-h3">Chauffeurs suivis</h1>
    <button type="button" onclick="VoyajiiDrawer.open()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high">
      <span class="material-symbols-outlined text-on-surface-variant">menu</span>
    </button>
  </header>
  <main class="flex-1 px-container-padding py-md flex flex-col gap-md pb-24 overflow-y-auto">
    <p class="font-caption text-text-muted leading-relaxed">
      Note et ponctualité indicative (démo). Ajoutez un chauffeur depuis <strong>Détails du trajet</strong> → <strong>Suivre</strong>.
    </p>
    <div id="sfd-main" class="flex flex-col gap-md"></div>
  </main>
</div>
`);

window.sfdTrips = async function (driverId) {
  const trips = await VoyajiiAPI.listTripsForDriver(driverId);
  if (!trips.length) {
    showToast('Aucun trajet dans le catalogue démo pour ce chauffeur.', 'info');
    return;
  }
  const lines = trips
    .slice(0, 10)
    .map(
      (t) => `
    <button type="button" onclick="hideModal();VoyajiiRouter.navigate('trip-detail',{tripId:'${t.id}'})" class="w-full text-left py-md px-sm border-b border-border-subtle hover:bg-surface-container-low font-body-md text-on-surface rounded-none">
      <span class="font-label-bold">${t.departure} → ${t.destination}</span><br/>
      <span class="font-caption text-text-muted">${t.date} · ${t.departureTime} · ${t.price} DA</span>
    </button>`
    )
    .join('');
  showModal(`
    <div class="max-h-[72vh] overflow-hidden flex flex-col text-on-surface">
      <p class="font-h3 p-md pb-sm shrink-0">Trajets disponibles</p>
      <div class="flex-1 overflow-y-auto">${lines}</div>
      <button type="button" onclick="hideModal()" class="m-md h-11 rounded-xl border border-border-subtle font-label-bold shrink-0">Fermer</button>
    </div>
  `);
};

window.sfdUnfollow = function (id) {
  VoyajiiAPI.removeFollowedDriver(id);
  window['onScreen_student-followed-drivers']();
  showToast('Chauffeur retiré.', 'success');
};

window['onScreen_student-followed-drivers'] = function () {
  const main = document.getElementById('sfd-main');
  const drivers = VoyajiiAPI.getFollowedDrivers();
  if (!main) return;
  if (!drivers.length) {
    main.innerHTML =
      '<p class="text-text-muted text-center py-12 font-body-md">Vous ne suivez encore aucun chauffeur.</p>';
    return;
  }
  main.innerHTML = drivers
    .map(
      (d) => `
    <div class="bg-bg-card rounded-xl border border-border-subtle p-md flex flex-col gap-sm shadow-[0_4px_20px_rgba(108,43,217,0.08)]">
      <div class="flex justify-between items-start gap-sm">
        <div class="min-w-0">
          <p class="font-label-bold text-label-bold text-on-surface">${d.name}</p>
          <p class="font-caption text-text-muted mt-xs">
            ${d.rating != null ? d.rating + ' ★' : '—'}${d.reviews != null ? ` (${d.reviews} avis)` : ''}
            · Ponctualité ~${d.punctualityPct ?? '—'}%
          </p>
        </div>
        <button type="button" onclick="window.sfdUnfollow('${d.id}')" class="font-caption text-status-error shrink-0 px-2 py-1 rounded-lg hover:bg-status-error/10">Retirer</button>
      </div>
      <button type="button" onclick="window.sfdTrips('${d.id}')" class="w-full h-10 rounded-lg bg-primary-container/15 border border-primary-container/35 font-label-bold text-caption text-primary-fixed-dim">
        Voir les trajets
      </button>
    </div>
  `
    )
    .join('');
};
