// driver-trip-chat.js — canal court chauffeur ↔ passagers (mock localStorage)
VoyajiiRouter.register('driver-trip-chat', () => `
<div class="bg-bg-deep-indigo text-on-surface min-h-full flex flex-col font-body-md">
  <header class="sticky top-0 z-50 bg-bg-deep-indigo border-b border-border-subtle flex items-center gap-md px-container-padding h-16">
    <button type="button" onclick="VoyajiiRouter.goBack()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high shrink-0">
      <span class="material-symbols-outlined text-on-surface-variant">arrow_back</span>
    </button>
    <div class="flex flex-col flex-1 min-w-0">
      <h1 class="font-label-bold text-label-bold truncate">Messagerie trajet</h1>
      <span id="dtc-sub" class="font-caption text-caption text-text-muted truncate">…</span>
    </div>
    <button type="button" onclick="VoyajiiDrawer.open()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high shrink-0">
      <span class="material-symbols-outlined text-on-surface-variant">menu</span>
    </button>
  </header>
  <main id="dtc-scroll" class="flex-1 px-container-padding py-md flex flex-col gap-md overflow-y-auto pb-[88px]">
    <div id="dtc-msgs" class="flex flex-col gap-md"></div>
  </main>
  <footer class="bg-surface-container-lowest p-container-padding border-t border-border-subtle/30 flex-shrink-0 z-50 sticky bottom-0">
    <div class="flex items-center gap-base">
      <div class="flex-1 bg-surface-container rounded-full border border-border-subtle flex items-center px-md h-input-height focus-within:border-primary-container">
        <input id="dtc-input" class="w-full bg-transparent border-none outline-none font-body-md text-body-md text-white placeholder-text-muted focus:ring-0 p-0" placeholder="Retard, lieu de prise en charge…" type="text"/>
      </div>
      <button type="button" onclick="window.dtcSend()" class="w-12 h-12 rounded-full bg-secondary-container flex items-center justify-center shadow-md">
        <span class="material-symbols-outlined text-white" style="font-variation-settings: 'FILL' 1;">send</span>
      </button>
    </div>
  </footer>
</div>`);

function dtcEscape(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');
}

function dtcBubble(m) {
  const t = new Date(m.atIso);
  const timeStr = isNaN(t.getTime())
    ? ''
    : t.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  if (m.role === 'system') {
    return `<div class="flex justify-center"><div class="bg-surface-container-high/80 px-md py-2 rounded-xl border border-border-subtle max-w-[92%]"><p class="font-caption text-text-muted text-center">${dtcEscape(
      m.text
    )}</p><span class="block text-center text-[10px] text-text-muted/70 mt-1">${timeStr}</span></div></div>`;
  }
  const mine = m.role === 'driver';
  const label = mine ? 'Vous' : dtcEscape(m.senderLabel || 'Passager');
  return mine
    ? `<div class="flex justify-end"><div class="bg-[#6C2BD9] p-md rounded-xl rounded-br-none max-w-[85%] shadow-lg"><p class="font-caption text-white/80 mb-1">${label}</p><p class="font-body-md text-white">${dtcEscape(
        m.text
      )}</p><span class="text-[10px] text-white/60">${timeStr}</span></div></div>`
    : `<div class="flex justify-start gap-sm"><div class="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-primary-container text-[18px]">person</span></div><div class="bg-[#2A1660] p-md rounded-xl rounded-bl-none max-w-[80%] border border-border-subtle/50"><p class="font-caption text-primary-container mb-1">${label}</p><p class="font-body-md text-white">${dtcEscape(
        m.text
      )}</p><span class="text-[10px] text-text-muted">${timeStr}</span></div></div>`;
}

async function dtcRenderAll(tripId) {
  const list = await VoyajiiAPI.getTripThreadMessages(tripId);
  const box = document.getElementById('dtc-msgs');
  if (!box) return;
  box.innerHTML = list.map((m) => dtcBubble(m)).join('');
  const sc = document.getElementById('dtc-scroll');
  if (sc) sc.scrollTop = sc.scrollHeight;
}

window.dtcSend = async function () {
  const tripId = VoyajiiState.get('dtcTripId');
  const input = document.getElementById('dtc-input');
  const text = input?.value?.trim();
  const u = VoyajiiState.get('user');
  if (!tripId || !text || !u) return;
  input.value = '';
  const label = [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email || 'Chauffeur';
  try {
    await VoyajiiAPI.postTripThreadMessage(tripId, { role: 'driver', text, senderLabel: label });
    await dtcRenderAll(tripId);
  } catch {
    showToast('Envoi impossible.', 'error');
  }
};

window['onScreen_driver-trip-chat'] = async function (params) {
  const tripId = params && params.tripId;
  VoyajiiState.set({ dtcTripId: tripId });
  if (window.__dtcPoll) {
    clearInterval(window.__dtcPoll);
    window.__dtcPoll = null;
  }
  window.__voyajiiScreenCleanup = function () {
    if (window.__dtcPoll) {
      clearInterval(window.__dtcPoll);
      window.__dtcPoll = null;
    }
    window.__voyajiiScreenCleanup = null;
  };

  if (!tripId || VoyajiiState.get('role') !== 'driver') {
    showToast('Accès réservé au chauffeur.', 'error');
    VoyajiiRouter.goBack();
    return;
  }

  const sub = document.getElementById('dtc-sub');
  try {
    const trip = await VoyajiiAPI.getDriverTripDetail(tripId);
    if (sub) sub.textContent = `${trip.departure} → ${trip.destination}`;
    await VoyajiiAPI.seedTripThreadIfEmpty(tripId);
    await dtcRenderAll(tripId);
    window.__dtcPoll = setInterval(() => {
      dtcRenderAll(tripId).catch(() => {});
    }, 4000);
  } catch {
    if (sub) sub.textContent = 'Trajet';
    showToast('Fil de discussion indisponible.', 'error');
  }
};
