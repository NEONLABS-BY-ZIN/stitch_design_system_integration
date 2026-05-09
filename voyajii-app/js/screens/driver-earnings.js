// driver-earnings.js — earnings dashboard (mock)
VoyajiiRouter.register('driver-earnings', () => `
<div class="bg-bg-deep-indigo text-on-surface min-h-full flex flex-col font-body-md">
  <header class="sticky top-0 z-50 bg-bg-deep-indigo border-b border-border-subtle flex items-center justify-between px-container-padding h-16">
    <button type="button" onclick="VoyajiiRouter.goBack()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high">
      <span class="material-symbols-outlined text-on-surface-variant">arrow_back</span>
    </button>
    <h1 class="font-h3 text-h3">Revenus</h1>
    <button type="button" onclick="VoyajiiDrawer.open()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high">
      <span class="material-symbols-outlined text-on-surface-variant">menu</span>
    </button>
  </header>
  <main class="flex-1 px-container-padding py-md flex flex-col gap-md">
    <div id="de-body" class="bg-bg-card rounded-xl border border-border-subtle p-md">
      <div class="flex justify-center py-10"><div class="w-8 h-8 border-2 border-primary-container border-t-transparent rounded-full animate-spin"></div></div>
    </div>
  </main>
</div>
`);

function pct(x) {
  return `${Math.round((x || 0) * 100)}%`;
}

window['onScreen_driver-earnings'] = async function () {
  const u = VoyajiiState.get('user');
  if (!u || VoyajiiState.get('role') !== 'driver') {
    VoyajiiRouter.navigate('login', { role: 'driver' });
    return;
  }
  const el = document.getElementById('de-body');
  try {
    const e = await VoyajiiAPI.getDriverEarnings(u.id);
    if (!el) return;
    el.innerHTML = `
      <div class="flex items-center justify-between">
        <div>
          <p class="font-caption text-text-muted">Aujourd’hui</p>
          <p class="font-h2 text-h2 text-secondary-container">${e.today.toLocaleString()} ${e.currency}</p>
        </div>
        <div class="text-right">
          <p class="font-caption text-text-muted">Cette semaine</p>
          <p class="font-h3 text-h3">${e.week.toLocaleString()} ${e.currency}</p>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-sm mt-md">
        <div class="bg-surface-container rounded-lg border border-border-subtle p-sm">
          <p class="font-caption text-text-muted">Ce mois</p>
          <p class="font-h3 text-h3">${e.month.toLocaleString()} ${e.currency}</p>
        </div>
        <div class="bg-surface-container rounded-lg border border-border-subtle p-sm">
          <p class="font-caption text-text-muted">Taux de remplissage (sem.)</p>
          <p class="font-h3 text-h3">${pct(e.occupancyRateWeek)}</p>
        </div>
        <div class="bg-surface-container rounded-lg border border-border-subtle p-sm col-span-2">
          <p class="font-caption text-text-muted">Trajets terminés (sem.)</p>
          <p class="font-h3 text-h3">${e.completedTripsWeek}</p>
        </div>
      </div>
      <div class="mt-md pt-md border-t border-border-subtle">
        <p class="font-caption text-text-muted">Dernier paiement</p>
        <p class="font-body-md">${e.lastPayout.amount.toLocaleString()} ${e.currency} · ${e.lastPayout.date}</p>
      </div>
    `;
  } catch {
    if (el) el.innerHTML = '<p class="text-status-error text-center py-8">Données indisponibles.</p>';
  }
};
