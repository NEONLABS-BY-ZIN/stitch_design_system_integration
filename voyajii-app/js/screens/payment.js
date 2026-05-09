// payment.js — récapitulatif + POST /reservations (mock)
VoyajiiRouter.register('payment', () => `
<div class="bg-bg-deep-indigo text-on-surface min-h-full flex flex-col font-body-md antialiased">
  <header class="bg-primary-container text-on-primary-container w-full pt-8 pb-6 px-4 rounded-b-2xl shadow-lg shadow-primary-container/20 flex items-center relative z-10">
    <button type="button" onclick="VoyajiiRouter.goBack()" class="absolute left-4 top-1/2 -translate-y-1/2 p-2 mt-3 rounded-full bg-black/10 hover:bg-black/20 transition-colors flex items-center justify-center">
      <span class="material-symbols-outlined text-white">arrow_back</span>
    </button>
    <button type="button" onclick="VoyajiiDrawer.open()" class="absolute right-4 top-1/2 -translate-y-1/2 p-2 mt-3 rounded-full bg-black/10 hover:bg-black/20 transition-colors flex items-center justify-center">
      <span class="material-symbols-outlined text-white">menu</span>
    </button>
    <h1 class="font-h1 text-h1 text-white w-full text-center mt-6">Paiement</h1>
  </header>
  <main class="flex-1 w-full max-w-lg mx-auto px-container-padding py-xl flex flex-col gap-lg pb-[100px]">
    <div id="pay-error" class="hidden bg-error-container/30 border border-error text-on-error-container rounded-lg p-md text-body-md"></div>
    <section class="bg-bg-card rounded-xl border border-border-subtle p-md shadow-lg shadow-primary-container/10 relative overflow-hidden" id="pay-summary">
      <p class="text-text-muted text-center py-8">Chargement…</p>
    </section>
    <section class="flex flex-col gap-sm">
      <h2 class="font-h3 text-h3 text-primary-fixed mb-xs">Moyen de paiement</h2>
      <div class="grid grid-cols-2 gap-md">
        <label class="relative cursor-pointer group">
          <input class="peer sr-only" name="payment_method" type="radio" value="CIB" checked id="pay-cib"/>
          <div class="h-24 bg-surface-container rounded-xl border border-border-subtle flex flex-col items-center justify-center gap-2 peer-checked:border-secondary-container peer-checked:bg-secondary-container/10 transition-all shadow-md shadow-black/20">
            <span class="material-symbols-outlined text-primary-fixed text-3xl">credit_card</span>
            <span class="font-label-bold text-label-bold text-on-surface">CIB</span>
          </div>
        </label>
        <label class="relative cursor-pointer group">
          <input class="peer sr-only" name="payment_method" type="radio" value="Dahabia" id="pay-dahabia"/>
          <div class="h-24 bg-surface-container rounded-xl border border-border-subtle flex flex-col items-center justify-center gap-2 peer-checked:border-secondary-container peer-checked:bg-secondary-container/10 transition-all shadow-md shadow-black/20">
            <span class="material-symbols-outlined text-rating-yellow text-3xl">payments</span>
            <span class="font-label-bold text-label-bold text-on-surface">Dahabia</span>
          </div>
        </label>
      </div>
    </section>
    <section class="bg-surface-container rounded-xl border border-border-subtle p-md shadow-md mt-sm" id="pay-breakdown"></section>
  </main>
  <div class="sticky bottom-0 p-container-padding bg-bg-deep-indigo/90 backdrop-blur-md border-t border-border-subtle z-40">
    <button type="button" id="pay-btn" onclick="window.paySubmit()" class="w-full h-button-height bg-secondary-container hover:bg-secondary-container/90 text-white rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all shadow-lg shadow-secondary-container/20">
      <span class="material-symbols-outlined">lock</span>
      <span class="font-label-bold text-label-bold uppercase tracking-wider">Payer maintenant</span>
    </button>
  </div>
</div>
`);

function payBreakdownTTC(totalTTC) {
  const total = Math.round(totalTTC);
  const subtotal = Math.round(total / 1.15);
  const commission = total - subtotal;
  return { total, subtotal, commission };
}

window.paySubmit = async function () {
  const draft = VoyajiiState.get('bookingDraft');
  if (!draft) {
    showToast('Sélection incomplète.', 'error');
    return;
  }
  const method =
    (document.getElementById('pay-dahabia')?.checked && 'Dahabia') ||
    (document.getElementById('pay-cib')?.checked && 'CIB') ||
    'CIB';
  const errEl = document.getElementById('pay-error');
  const btn = document.getElementById('pay-btn');
  if (errEl) errEl.classList.add('hidden');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML =
      '<span class="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>';
  }
  try {
    const uid = VoyajiiState.get('user')?.id;
    const res = await VoyajiiAPI.createReservation({
      tripId: draft.tripId,
      seatNumber: draft.seatNumber,
      seatNumbers: draft.seatNumbers || [draft.seatNumber],
      paymentMethod: method,
      userId: uid,
    });
    VoyajiiState.set({ lastReservationId: res.id, bookingDraft: null });
    VoyajiiRouter.navigate('booking-confirm', { reservationId: res.id });
  } catch (e) {
    const msg = e.message || 'Paiement refusé. Réessayez.';
    if (errEl) {
      errEl.textContent = msg;
      errEl.classList.remove('hidden');
    }
    showModal(
      `<div class="p-md text-on-surface"><p class="font-h3 mb-2">Erreur</p><p class="font-body-md text-text-muted">${msg}</p><button onclick="hideModal()" class="mt-4 w-full h-button-height bg-primary-container text-white rounded-xl font-label-bold">OK</button></div>`
    );
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML =
        '<span class="material-symbols-outlined">lock</span><span class="font-label-bold text-label-bold uppercase tracking-wider">Payer maintenant</span>';
    }
  }
};

window['onScreen_payment'] = function () {
  const draft = VoyajiiState.get('bookingDraft');
  const summary = document.getElementById('pay-summary');
  const breakdown = document.getElementById('pay-breakdown');
  if (!draft || !draft.trip) {
    if (summary) {
      summary.innerHTML =
        '<p class="text-center text-status-error py-6">Aucune réservation en cours. Revenez au trajet.</p>';
    }
    return;
  }
  const t = draft.trip;
  const tripDate = t.date
    ? new Date(t.date + 'T12:00:00').toLocaleDateString('fr-FR', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      })
    : '';
  if (summary) {
    summary.innerHTML = `
      <div class="absolute top-0 right-0 w-32 h-32 bg-primary-container/10 rounded-full blur-2xl -mr-16 -mt-16 pointer-events-none"></div>
      <h2 class="font-h3 text-h3 text-primary-fixed mb-sm">Récapitulatif</h2>
      <div class="flex items-center gap-md mb-md mt-sm">
        <div class="flex flex-col items-center">
          <span class="material-symbols-outlined text-secondary-container" style="font-variation-settings: 'FILL' 1;">trip_origin</span>
          <div class="w-0.5 h-8 bg-border-subtle my-1 rounded-full"></div>
          <span class="material-symbols-outlined text-primary-container" style="font-variation-settings: 'FILL' 1;">location_on</span>
        </div>
        <div class="flex flex-col justify-between min-h-[84px] py-1">
          <div>
            <p class="font-label-bold text-label-bold text-on-surface">${t.departure}</p>
            <p class="font-caption text-caption text-text-muted">${t.departureTime}</p>
          </div>
          <div>
            <p class="font-label-bold text-label-bold text-on-surface">${t.destination}</p>
            <p class="font-caption text-caption text-text-muted">${tripDate}</p>
          </div>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-sm border-t border-border-subtle pt-md mt-sm">
        <div class="flex items-center gap-2">
          <span class="material-symbols-outlined text-text-muted text-[18px]">calendar_today</span>
          <span class="font-body-md text-body-md text-on-surface">${tripDate}</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="material-symbols-outlined text-text-muted text-[18px]">airline_seat_recline_normal</span>
          <span class="font-body-md text-body-md text-on-surface">Place(s) ${(draft.seatNumbers || [draft.seatNumber]).join(', ')}</span>
        </div>
      </div>`;
  }
  const { total, subtotal, commission } = payBreakdownTTC(draft.price);
  if (breakdown) {
    breakdown.innerHTML = `
      <h3 class="font-h3 text-h3 text-primary-fixed mb-md">Détail du prix</h3>
      <div class="flex flex-col gap-sm border-b border-border-subtle pb-md mb-md">
        <div class="flex justify-between items-center">
          <span class="font-body-md text-body-md text-text-muted">Sous-total (hors commission)</span>
          <span class="font-body-md text-body-md text-on-surface">${subtotal} DZD</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="font-body-md text-body-md text-text-muted">Commission Voyajii (incluse, 15%)</span>
          <span class="font-body-md text-body-md text-on-surface">${commission} DZD</span>
        </div>
      </div>
      <div class="flex justify-between items-center">
        <span class="font-h3 text-h3 text-on-surface">Total</span>
        <span class="font-h2 text-h2 text-secondary-container font-bold">${total} DZD</span>
      </div>
      <p class="font-caption text-caption text-text-muted mt-2">Le prix affiché inclut déjà la commission (transparence).</p>`;
  }
};
