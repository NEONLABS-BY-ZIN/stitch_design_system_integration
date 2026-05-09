// cancellation.js — politique + DELETE réservation
VoyajiiRouter.register('cancellation', () => `
<div class="bg-bg-deep-indigo text-on-surface min-h-full flex flex-col font-body-md">
  <header class="sticky top-0 z-50 bg-bg-deep-indigo border-b border-border-subtle flex items-center justify-between px-container-padding h-16">
    <button type="button" onclick="VoyajiiRouter.goBack()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
      <span class="material-symbols-outlined text-on-surface-variant">arrow_back</span>
    </button>
    <h1 class="font-h3 text-h3 text-on-surface">Annulation</h1>
    <button type="button" onclick="VoyajiiDrawer.open()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
      <span class="material-symbols-outlined text-on-surface-variant">menu</span>
    </button>
  </header>
  <main class="flex-1 px-container-padding py-xl flex flex-col gap-lg">
    <div id="cx-policy" class="font-body-md text-body-md text-text-muted whitespace-pre-line bg-bg-card rounded-xl p-md border border-border-subtle">
      Chargement de la politique…
    </div>
    <div id="cx-sum" class="bg-bg-card rounded-xl p-md border border-border-subtle"></div>
    <div class="flex flex-col gap-base mt-auto pb-lg">
      <button type="button" onclick="VoyajiiRouter.goBack()" class="w-full h-button-height bg-primary-container text-white font-label-bold rounded-lg flex items-center justify-center">
        Garder ma réservation
      </button>
      <button type="button" onclick="window.cxConfirm()" class="w-full h-button-height bg-status-error/90 text-white font-label-bold rounded-lg flex items-center justify-center">
        Confirmer l'annulation
      </button>
    </div>
  </main>
</div>
`);

let cxReservationId = null;

window.cxConfirm = async function () {
  if (!cxReservationId) return;
  try {
    await VoyajiiAPI.cancelReservation(cxReservationId);
    showToast('Réservation annulée.', 'success');
    VoyajiiRouter.navigate('trip-history');
  } catch {
    showToast('Annulation impossible.', 'error');
  }
};

window['onScreen_cancellation'] = async function (params) {
  cxReservationId = params && params.reservationId;
  const policyEl = document.getElementById('cx-policy');
  const sumEl = document.getElementById('cx-sum');
  try {
    const policy = await VoyajiiAPI.getCancellationPolicy();
    if (policyEl) policyEl.textContent = policy;
  } catch {
    if (policyEl) policyEl.textContent = 'Politique indisponible.';
  }
  const list = VoyajiiState.get('reservationsCache') || [];
  const r = list.find((x) => x.id === cxReservationId);
  const t = r?.trip || {};
  if (sumEl) {
    sumEl.innerHTML = r
      ? `<h3 class="font-h3 mb-2">${t.departure} → ${t.destination}</h3><p class="font-body-md text-text-muted">${t.date} · siège ${r.seatNumber}</p>`
      : '<p>Réservation introuvable.</p>';
  }
};
