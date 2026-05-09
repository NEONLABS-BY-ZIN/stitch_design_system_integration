// driver-publish-wizard.js — 3-step publish flow with suggestions
VoyajiiRouter.register('driver-publish-wizard', () => `
<div class="bg-bg-deep-indigo text-on-surface min-h-full flex flex-col font-body-md">
  <header class="sticky top-0 z-50 bg-bg-deep-indigo border-b border-border-subtle flex items-center justify-between px-container-padding h-16">
    <button type="button" onclick="VoyajiiRouter.goBack()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high">
      <span class="material-symbols-outlined text-on-surface-variant">arrow_back</span>
    </button>
    <h1 class="font-h3 text-h3">Publier un trajet</h1>
    <button type="button" onclick="VoyajiiDrawer.open()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high">
      <span class="material-symbols-outlined text-on-surface-variant">menu</span>
    </button>
  </header>
  <main class="flex-1 px-container-padding py-md">
    <div class="bg-bg-card rounded-xl border border-border-subtle p-md">
      <div id="dpw-steps" class="font-caption text-text-muted mb-md">Étape 1/3</div>
      <div id="dpw-body"></div>
      <div class="flex gap-sm mt-md">
        <button type="button" id="dpw-prev" onclick="window.dpwPrev()" class="h-button-height px-md rounded-lg border border-border-subtle text-text-muted">Précédent</button>
        <button type="button" id="dpw-next" onclick="window.dpwNext()" class="flex-1 h-button-height bg-primary-container text-white rounded-lg font-label-bold">Suivant</button>
      </div>
    </div>
  </main>
</div>
`);

let dpwStep = 1;
let dpwDraft = {};

function dpwRender() {
  const el = document.getElementById('dpw-body');
  const st = document.getElementById('dpw-steps');
  const prev = document.getElementById('dpw-prev');
  const next = document.getElementById('dpw-next');
  if (!el || !st || !prev || !next) return;
  st.textContent = `Étape ${dpwStep}/3`;
  prev.style.visibility = dpwStep === 1 ? 'hidden' : 'visible';
  next.textContent = dpwStep === 3 ? 'Publier trajet' : 'Suivant';

  if (dpwStep === 1) {
    el.innerHTML = `
      <div class="flex flex-col gap-sm">
        <label>Route</label>
        <input id="dpw-dep" class="h-input-height bg-surface-container rounded-lg border border-border-subtle px-sm" placeholder="Départ (ex: Alger)" value="${dpwDraft.departure || ''}">
        <input id="dpw-dest" class="h-input-height bg-surface-container rounded-lg border border-border-subtle px-sm" placeholder="Destination (ex: Oran)" value="${dpwDraft.destination || ''}">
        <input id="dpw-univ" class="h-input-height bg-surface-container rounded-lg border border-border-subtle px-sm" placeholder="Université desservie" value="${dpwDraft.university || ''}">
        <p class="font-caption text-text-muted">Suggestion intelligente: départ tôt matin pour maximiser le taux de remplissage.</p>
      </div>`;
    return;
  }
  if (dpwStep === 2) {
    el.innerHTML = `
      <div class="flex flex-col gap-sm">
        <label>Planning</label>
        <input id="dpw-date" type="date" class="h-input-height bg-surface-container rounded-lg border border-border-subtle px-sm" value="${dpwDraft.date || ''}">
        <input id="dpw-time" type="time" class="h-input-height bg-surface-container rounded-lg border border-border-subtle px-sm" value="${dpwDraft.departureTime || ''}">
        <p class="font-caption text-text-muted">Suggestion: créneaux 06:00–08:00 performants pour trajets universitaires.</p>
      </div>`;
    return;
  }
  el.innerHTML = `
    <div class="flex flex-col gap-sm">
      <label>Places & Prix</label>
      <select id="dpw-vehicle" class="h-input-height bg-surface-container rounded-lg border border-border-subtle px-sm">
        <option value="bus" ${dpwDraft.vehicleType === 'bus' ? 'selected' : ''}>Bus</option>
        <option value="taxi7" ${dpwDraft.vehicleType === 'taxi7' ? 'selected' : ''}>Taxi 7 places</option>
      </select>
      <input id="dpw-price" type="number" min="0" class="h-input-height bg-surface-container rounded-lg border border-border-subtle px-sm" placeholder="Prix (DZD)" value="${dpwDraft.price || ''}">
      <p class="font-caption text-text-muted">Suggestion tarif: Bus 600–1800 DZD, Taxi 7 places 900–2500 DZD selon distance.</p>
    </div>`;
}

function dpwCollect() {
  if (dpwStep === 1) {
    dpwDraft.departure = document.getElementById('dpw-dep')?.value?.trim();
    dpwDraft.destination = document.getElementById('dpw-dest')?.value?.trim();
    dpwDraft.university = document.getElementById('dpw-univ')?.value?.trim();
  } else if (dpwStep === 2) {
    dpwDraft.date = document.getElementById('dpw-date')?.value;
    dpwDraft.departureTime = document.getElementById('dpw-time')?.value;
  } else {
    dpwDraft.vehicleType = document.getElementById('dpw-vehicle')?.value;
    dpwDraft.price = Number(document.getElementById('dpw-price')?.value || 0);
  }
}

window.dpwPrev = function () {
  dpwCollect();
  dpwStep = Math.max(1, dpwStep - 1);
  dpwRender();
};

window.dpwNext = async function () {
  dpwCollect();
  if (dpwStep < 3) {
    dpwStep += 1;
    dpwRender();
    return;
  }
  if (!dpwDraft.departure || !dpwDraft.destination || !dpwDraft.date || !dpwDraft.departureTime || !dpwDraft.vehicleType || !dpwDraft.price) {
    showToast('Complétez tous les champs avant publication.', 'error');
    return;
  }
  try {
    const t = await VoyajiiAPI.createDriverTrip(dpwDraft);
    showToast('Trajet publié avec succès.', 'success');
    VoyajiiRouter.navigate('driver-trip-detail', { tripId: t.id });
  } catch {
    showToast('Publication impossible.', 'error');
  }
};

window['onScreen_driver-publish-wizard'] = function () {
  dpwStep = 1;
  dpwDraft = { vehicleType: 'bus' };
  dpwRender();
};
