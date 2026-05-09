// Driver Trip Detail + Passenger List
VoyajiiRouter.register('driver-trip-detail', (params) => `
<div class="screen-driver-trip-detail">
  <div class="app-bar">
    <button class="app-bar-back" onclick="VoyajiiRouter.goBack()">
      <span class="material-symbols-outlined">arrow_back</span>
    </button>
    <div class="app-bar-title">Détail du trajet</div>
    <div style="width:36px"></div>
  </div>
  <div id="driver-trip-content" class="driver-trip-scroll">
    <div style="display:flex;justify-content:center;padding:40px"><div class="spinner spinner-purple"></div></div>
  </div>
  <div class="driver-trip-footer">
    <button type="button" class="btn btn-primary w-full" onclick="window.driverScanPassengerQr()">
      <span class="material-symbols-outlined">qr_code_scanner</span>
      Scanner QR passager
    </button>
    <div id="driver-cta-area" class="driver-trip-start-wrap hidden">
      <button type="button" class="btn btn-orange w-full" id="start-btn" onclick="startDriverTrip()">
        <span class="material-symbols-outlined">play_circle</span>
        Démarrer le trajet
      </button>
    </div>
  </div>
</div>`);

window['onScreen_driver-trip-detail'] = async function (params) {
  const tripId = params && params.tripId;
  if (!tripId) return;
  try {
    const [trip, passengers, waitlist] = await Promise.all([
      VoyajiiAPI.getDriverTripDetail(tripId),
      VoyajiiAPI.getDriverTripPassengers(tripId),
      VoyajiiAPI.getTripWaitlist(tripId),
    ]);
    trip.passengers = passengers.length ? passengers : trip.passengers;
    VoyajiiState.set({ driverTripContext: { tripId: trip.id } });
    renderDriverTripDetail(trip, waitlist);
  } catch (e) {
    const content = document.getElementById('driver-trip-content');
    if (content) content.innerHTML = '<p style="padding:24px;color:#f87171;text-align:center">Chargement impossible.</p>';
  }
};

function renderDriverTripDetail(trip, waitlist) {
  const content = document.getElementById('driver-trip-content');
  if (!content) return;
  const wl = waitlist || [];
  const d = new Date(trip.date + 'T00:00:00');
  const dateStr = isNaN(d) ? trip.date : d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});

  content.innerHTML = `
  <div class="driver-trip-info-card">
    <div style="font-family:var(--font-heading);font-size:18px;font-weight:700;color:#fff;margin-bottom:12px">
      ${trip.departure} → ${trip.destination}
    </div>
    <div class="info-row">
      <span class="material-symbols-outlined info-row-icon">calendar_today</span>
      <div><div class="info-row-label">Date & Heure</div><div class="info-row-value">${dateStr} à ${trip.departureTime}</div></div>
    </div>
    <div class="info-row">
      <span class="material-symbols-outlined info-row-icon">school</span>
      <div><div class="info-row-label">Université desservie</div><div class="info-row-value">${trip.university}</div></div>
    </div>
    <div class="info-row" style="border:none">
      <span class="material-symbols-outlined info-row-icon">people</span>
      <div><div class="info-row-label">Passagers réservés</div><div class="info-row-value">${trip.reservedPassengers} / ${trip.totalSeats} places</div></div>
    </div>
  </div>

  <div class="passengers-section">
    <div class="passengers-title">Passagers réservés (${trip.passengers?.length||0})</div>
    <div class="passengers-list">
      ${(trip.passengers||[]).map((p,i) => `
      <div class="passenger-card" style="${i===trip.passengers.length-1?'border-bottom:none':''}">
        <div class="avatar avatar-sm">${p.initials}</div>
        <div class="passenger-info">
          <div class="passenger-name">${p.name} ${p.checkedIn ? '<span style="font-size:11px;color:var(--success);margin-left:8px">• Check-in OK</span>' : ''}</div>
          <div class="passenger-meta">
            <span class="material-symbols-outlined" style="font-size:12px;vertical-align:middle">location_on</span> ${p.departurePoint}
            &nbsp;·&nbsp;
            <span class="material-symbols-outlined" style="font-size:12px;vertical-align:middle">phone</span> ${p.phone}
            &nbsp;·&nbsp; QR: VJ-${trip.id}-${p.id}
          </div>
        </div>
      </div>`).join('')}
      ${!trip.passengers?.length ? '<div style="padding:24px;text-align:center;color:var(--text-muted);font-size:13px">Aucun passager inscrit pour l\'instant.</div>' : ''}
    </div>
  </div>

  <div style="display:flex;gap:8px;flex-wrap:wrap;margin:16px 4px 12px">
    <button type="button" class="btn btn-outline-purple" style="flex:1;min-width:132px;color:#d2bcff;border-color:#6c2bd9;background:rgba(108,43,217,0.08)" onclick="VoyajiiRouter.navigate('driver-trip-chat',{tripId:'${trip.id}'})">
      <span class="material-symbols-outlined" style="font-size:18px;vertical-align:middle">forum</span> Messagerie trajet
    </button>
    <button type="button" class="btn btn-outline-purple" style="flex:1;min-width:120px;color:#ffb694;border-color:#ff6a00;background:rgba(255,106,0,0.08)" onclick="window.driverOpenIncidentModal('${trip.id}')">
      <span class="material-symbols-outlined" style="font-size:18px;vertical-align:middle">report</span> Incident
    </button>
  </div>

  <div class="passengers-section">
    <div class="passengers-title">Liste d’attente (${wl.length})</div>
    <p style="font-size:12px;color:var(--text-muted);margin:0 0 12px 16px;line-height:1.4">
      Les étudiants en file reçoivent une notification automatique quand une place se libère (annulation).
    </p>
    <div class="passengers-list">
      ${wl.length ? wl.map((q) => `
      <div class="passenger-card" style="border-bottom:none">
        <div class="avatar avatar-sm">${String(q.name||'?').slice(0,2).toUpperCase()}</div>
        <div class="passenger-info">
          <div class="passenger-name">${q.name || 'Étudiant'} <span style="font-size:11px;color:var(--text-muted)">· position ${q.position}</span></div>
          <div class="passenger-meta">Depuis ${(() => { const x = new Date(q.queuedAtIso); return q.queuedAtIso && !isNaN(x.getTime()) ? x.toLocaleString('fr-FR') : '—'; })()}</div>
        </div>
      </div>`).join('') : '<div style="padding:20px;text-align:center;color:var(--text-muted);font-size:13px">Personne en attente sur ce trajet.</div>'}
    </div>
  </div>`;

  const ctaArea = document.getElementById('driver-cta-area');
  if (ctaArea) {
    if (trip.status === 'upcoming') ctaArea.classList.remove('hidden');
    else ctaArea.classList.add('hidden');
  }
}

function extractVoyajiiQrCode(raw) {
  const s = String(raw || '').trim();
  const m = s.match(/VJ-[A-Za-z0-9]+-[A-Za-z0-9]+/);
  return (m && m[0]) || s;
}

function driverCleanupQrScanner() {
  const inst = window.__driverHtml5Qr;
  window.__driverHtml5Qr = null;
  if (!inst) return;
  inst
    .stop()
    .catch(() => {})
    .finally(() => {
      try {
        inst.clear();
      } catch (e) {
        /* ignore */
      }
    });
}

async function driverStartHtml5Scanner(scanner, onDecoded) {
  const cfg = { fps: 10, qrbox: { width: 240, height: 240 } };
  const ignoreScanError = () => {};
  try {
    await scanner.start({ facingMode: 'environment' }, cfg, onDecoded, ignoreScanError);
  } catch (e1) {
    const cams = await Html5Qrcode.getCameras();
    if (!cams || !cams.length) throw e1;
    await scanner.start(cams[0].id, cfg, onDecoded, ignoreScanError);
  }
}

window.driverScanPassengerQr = async function () {
  const ctx = VoyajiiState.get('driverTripContext') || {};
  const tripId = ctx.tripId;
  if (!tripId) return;

  if (typeof Html5Qrcode === 'undefined') {
    const qr = prompt('Scanner indisponible. Collez le code billet (VJ-…):');
    if (!qr) return;
    try {
      await VoyajiiAPI.checkInPassenger(tripId, extractVoyajiiQrCode(qr));
      showToast('Passager check-in confirmé.', 'success');
      window['onScreen_driver-trip-detail']({ tripId });
    } catch (e) {
      showToast(e.message || 'QR invalide.', 'error');
    }
    return;
  }

  let processing = false;
  window.__onModalHide = function () {
    processing = true;
    driverCleanupQrScanner();
  };

  showModal(`
    <div class="driver-qr-modal" style="padding:20px;max-width:380px;margin:0 auto;color:var(--on-surface,#e7e0ee)">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;gap:12px">
        <h3 style="margin:0;font-family:var(--font-heading);font-size:18px;font-weight:700">Scanner le billet</h3>
        <button type="button" class="drawer-close" onclick="hideModal()" aria-label="Fermer">
          <span class="material-symbols-outlined">close</span>
        </button>
      </div>
      <p style="font-size:13px;color:var(--text-muted);margin:0 0 12px;line-height:1.45">
        Cadrez le QR code du passager. La caméra arrière est utilisée si l’appareil le permet (HTTPS recommandé).
      </p>
      <div id="driver-qr-reader" style="width:100%;min-height:260px;border-radius:12px;overflow:hidden;background:#0f0a1a"></div>
      <button type="button" class="btn btn-secondary" style="margin-top:16px;width:100%" onclick="hideModal()">Annuler</button>
    </div>
  `);

  const scanner = new Html5Qrcode('driver-qr-reader');
  window.__driverHtml5Qr = scanner;

  const onDecoded = async (text) => {
    if (processing) return;
    processing = true;
    const code = extractVoyajiiQrCode(text);
    try {
      await scanner.stop();
      try {
        scanner.clear();
      } catch (e) {
        /* ignore */
      }
    } catch (e) {
      /* ignore */
    }
    window.__driverHtml5Qr = null;
    window.__onModalHide = null;
    hideModal();
    try {
      await VoyajiiAPI.checkInPassenger(tripId, code);
      showToast('Passager check-in confirmé.', 'success');
      window['onScreen_driver-trip-detail']({ tripId });
    } catch (e) {
      showToast(e.message || 'QR invalide.', 'error');
    }
  };

  setTimeout(() => {
    driverStartHtml5Scanner(scanner, onDecoded).catch((err) => {
      window.__onModalHide = null;
      driverCleanupQrScanner();
      hideModal();
      showToast(err.message || 'Caméra indisponible. Autorisez l’accès ou utilisez HTTPS.', 'error');
    });
  }, 120);
};

async function startDriverTrip() {
  const btn = document.getElementById('start-btn');
  const ctx = VoyajiiState.get('driverTripContext') || {};
  const tripId = ctx.tripId;
  if (!tripId) return;
  btn.disabled = true;
  btn.innerHTML = '<div class="spinner" style="width:20px;height:20px;border-width:2px"></div> Démarrage...';
  try {
    await VoyajiiAPI.startTrip(tripId);
    VoyajiiState.set({ activeDriverTripId: tripId });
    showToast('Trajet démarré ! GPS activé.', 'success');
    VoyajiiRouter.navigate('driver-active', { tripId });
  } catch (e) {
    btn.disabled = false;
    btn.innerHTML = '<span class="material-symbols-outlined">play_circle</span> Démarrer le trajet';
    showToast('Erreur lors du démarrage.', 'error');
  }
}
