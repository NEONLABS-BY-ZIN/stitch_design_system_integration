// booking-confirm.js — confirmation + GET /reservations/:id
VoyajiiRouter.register('booking-confirm', () => `
<div class="bg-bg-deep-indigo text-on-surface min-h-full flex flex-col antialiased">
  <main class="flex-grow flex flex-col items-center justify-center p-container-padding relative">
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-[10%] left-[50%] -translate-x-1/2 w-[300px] h-[300px] bg-primary-container/20 rounded-full blur-[80px]"></div>
    </div>
    <div id="bc-loading" class="w-full max-w-md flex flex-col items-center z-10 py-12">
      <div class="w-10 h-10 border-2 border-secondary-container border-t-transparent rounded-full animate-spin"></div>
    </div>
    <div id="bc-main" class="w-full max-w-md flex flex-col items-center z-10 hidden"></div>
  </main>
</div>
`);

window['onScreen_booking-confirm'] = async function (params) {
  const rid = (params && params.reservationId) || VoyajiiState.get('lastReservationId');
  const load = document.getElementById('bc-loading');
  const main = document.getElementById('bc-main');
  if (load) load.classList.remove('hidden');
  if (main) {
    main.classList.add('hidden');
    main.innerHTML = '';
  }
  if (!rid) {
    if (load) load.classList.add('hidden');
    if (main) {
      main.classList.remove('hidden');
      main.innerHTML =
        '<p class="text-status-error">Référence manquante.</p><button onclick="VoyajiiRouter.navigate(\'student-home\')" class="mt-4 h-button-height bg-primary-container text-white rounded-xl px-6 font-label-bold">Accueil</button>';
    }
    return;
  }
  try {
    const r = await VoyajiiAPI.getReservation(rid);
    const t = r.trip || {};
    const ref = r.reference || rid;
    const boardingQr = `VJ-${r.tripId || t.id || ''}-${r.userId || 'U001'}`;
    const boardingQrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=8&data=${encodeURIComponent(boardingQr)}`;
    const seatList = r.seatNumbers || (r.seatNumber ? [r.seatNumber] : []);
    const seatsLabel = seatList.length ? seatList.join(', ') : String(r.seatNumber || '—');
    const groupLink = VoyajiiGroupInvite.linkForTrip(r.tripId || '');
    window.__bcGroupLink = groupLink;
    const dateStr = t.date
      ? new Date(t.date + 'T12:00:00').toLocaleDateString('fr-FR', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        })
      : '';
    if (main) {
      main.innerHTML = `
      <div class="w-24 h-24 bg-bg-card rounded-full flex items-center justify-center mb-lg shadow-lg shadow-primary-container/10 border border-border-subtle relative">
        <span class="material-symbols-outlined text-[64px] text-secondary-container relative z-10" style="font-variation-settings: 'FILL' 1;">check_circle</span>
      </div>
      <div class="text-center mb-xl">
        <h1 class="font-h1 text-h1 text-on-surface mb-sm">Réservation confirmée !</h1>
        <p class="font-body-lg text-body-lg text-text-muted">${seatList.length > 1 ? 'Vos places sont réservées.' : 'Votre place est réservée.'}</p>
        <div class="mt-md bg-surface-container-lowest/50 px-md py-sm rounded-lg border border-border-subtle inline-block">
          <span class="font-caption text-caption text-text-muted block mb-xs uppercase tracking-wider">Référence</span>
          <span class="font-label-bold text-label-bold text-secondary-container">${ref}</span>
        </div>
      </div>
      <div class="w-full bg-bg-card rounded-xl border border-border-subtle p-md mb-xl shadow-lg shadow-primary-container/10">
        <div class="grid grid-cols-2 gap-md">
          <div class="col-span-2 flex items-start gap-md">
            <div class="flex flex-col items-center mt-1">
              <div class="w-3 h-3 rounded-full border-2 border-primary-container bg-bg-card"></div>
              <div class="w-0.5 h-8 bg-border-subtle"></div>
              <span class="material-symbols-outlined text-[16px] text-secondary-container">location_on</span>
            </div>
            <div class="flex flex-col gap-sm flex-grow min-w-0">
              <div>
                <span class="font-caption text-caption text-text-muted block">Trajet</span>
                <span class="font-body-md text-body-md text-on-surface font-medium">${t.departure || '—'} → ${t.destination || '—'}</span>
              </div>
            </div>
          </div>
          <div class="bg-surface-container-lowest/40 rounded-lg p-sm border border-border-subtle/50">
            <span class="font-caption text-caption text-text-muted block mb-xs">Date</span>
            <span class="font-body-md text-body-md text-on-surface font-medium">${dateStr}</span>
            <span class="font-body-md text-body-md text-primary-fixed-dim font-bold">${t.departureTime || ''}</span>
          </div>
          <div class="bg-surface-container-lowest/40 rounded-lg p-sm border border-border-subtle/50">
            <span class="font-caption text-caption text-text-muted block mb-xs">Place(s)</span>
            <span class="font-label-bold text-label-bold text-on-surface block mt-1">${seatsLabel}</span>
          </div>
        </div>
        <div class="col-span-2 flex flex-col items-center pt-md border-t border-border-subtle/50 mt-sm">
          <span class="font-caption text-caption text-text-muted block mb-sm text-center">QR embarquement (montrez au chauffeur)</span>
          <img src="${boardingQrSrc}" width="200" height="200" alt="QR billet ${boardingQr}" class="rounded-xl border border-border-subtle bg-white p-2 max-w-full h-auto" loading="lazy" />
          <span class="font-caption text-caption text-text-muted mt-sm text-center break-all">${boardingQr}</span>
        </div>
      </div>
      <div class="w-full flex flex-col gap-sm mt-auto">
        <button type="button" id="bc-group-link-btn" class="w-full h-button-height border border-primary-container text-primary-container rounded-xl font-label-bold text-label-bold flex items-center justify-center transition-all active:scale-95 hover:bg-primary-container/10">
          Copier lien trajet (ami)
        </button>
        <button type="button" onclick="window.bcShareLive('${r.tripId || ''}')" class="w-full h-button-height border border-secondary-container text-secondary-container rounded-xl font-label-bold text-label-bold flex items-center justify-center transition-all active:scale-95 hover:bg-secondary-container/10">
          Partager trajet en direct
        </button>
        <button type="button" onclick="VoyajiiRouter.navigate('trip-history')" class="w-full h-button-height border border-primary-container text-primary-container rounded-xl font-label-bold text-label-bold flex items-center justify-center transition-all active:scale-95 hover:bg-primary-container/10">
          Voir mon billet
        </button>
        <button type="button" onclick="VoyajiiRouter.navigate('student-home')" class="w-full h-button-height bg-secondary-container text-on-surface rounded-xl font-label-bold text-label-bold flex items-center justify-center shadow-lg shadow-secondary-container/20 transition-all active:scale-95 hover:bg-secondary-container/90">
          Retour à l'accueil
        </button>
      </div>`;
      main.classList.remove('hidden');
      const glBtn = document.getElementById('bc-group-link-btn');
      if (glBtn) {
        glBtn.onclick = () => window.bcCopyGroupLink(window.__bcGroupLink || '');
      }
    }
    if (typeof showToast === 'function') {
      showToast('Notification locale : réservation enregistrée (FCM en production).', 'success');
    }
  } catch {
    if (main) {
      main.classList.remove('hidden');
      main.innerHTML =
        '<p class="text-status-error text-center">Impossible de charger la réservation.</p><button onclick="VoyajiiRouter.navigate(\'student-home\')" class="mt-4 w-full h-button-height bg-primary-container rounded-xl text-white font-label-bold">Accueil</button>';
    }
  }
  if (load) load.classList.add('hidden');
};

window.bcCopyGroupLink = async function (url) {
  if (!url) {
    showToast('Lien indisponible.', 'error');
    return;
  }
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(url);
      showToast('Lien copié — même trajet pour votre ami.', 'success');
    } else {
      prompt('Lien', url);
    }
  } catch {
    prompt('Lien', url);
  }
};

window.bcShareLive = async function (tripId) {
  if (!tripId) {
    showToast('Trajet indisponible.', 'error');
    return;
  }
  await VoyajiiSafetyShare.shareTrip(tripId, { loc: window.__stuGpsLastLoc || null });
};
