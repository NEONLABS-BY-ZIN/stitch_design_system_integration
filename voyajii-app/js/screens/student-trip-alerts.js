// student-trip-alerts.js — trajets habituels → notifications (mock + matching catalogue)
VoyajiiRouter.register('student-trip-alerts', () => `
<div class="bg-bg-deep-indigo text-on-surface min-h-full flex flex-col font-body-md">
  <header class="sticky top-0 z-50 bg-bg-deep-indigo border-b border-border-subtle flex items-center justify-between px-container-padding h-16">
    <button type="button" onclick="VoyajiiRouter.goBack()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high">
      <span class="material-symbols-outlined text-on-surface-variant">arrow_back</span>
    </button>
    <h1 class="font-h3 text-h3">Alertes trajets</h1>
    <button type="button" onclick="VoyajiiDrawer.open()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high">
      <span class="material-symbols-outlined text-on-surface-variant">menu</span>
    </button>
  </header>
  <main class="flex-1 px-container-padding py-md flex flex-col gap-md pb-24 overflow-y-auto">
    <p class="font-caption text-text-muted leading-relaxed">
      Quand un trajet publié correspond à vos critères, une entrée apparaît dans <strong>Notifications</strong> (rafraîchissement automatique en démo).
    </p>
    <section class="bg-bg-card rounded-xl border border-border-subtle p-md flex flex-col gap-sm shadow-[0_4px_20px_rgba(108,43,217,0.08)]">
      <h2 class="font-label-bold text-label-bold text-on-surface">Nouvelle alerte</h2>
      <label class="font-caption text-text-muted">Départ (texte à retrouver)</label>
      <input id="sta-dep" class="w-full h-10 rounded-lg bg-surface-container-low border border-border-subtle px-sm text-on-surface" placeholder="Ex. Blida" />
      <label class="font-caption text-text-muted">Destination</label>
      <input id="sta-dest" class="w-full h-10 rounded-lg bg-surface-container-low border border-border-subtle px-sm text-on-surface" placeholder="Ex. USTHB, Alger" />
      <label class="font-caption text-text-muted">Jour du départ</label>
      <select id="sta-day" class="w-full h-10 rounded-lg bg-surface-container-low border border-border-subtle px-sm text-on-surface">
        <option value="">Tous les jours</option>
        <option value="0">Dimanche</option>
        <option value="1">Lundi</option>
        <option value="2">Mardi</option>
        <option value="3">Mercredi</option>
        <option value="4">Jeudi</option>
        <option value="5">Vendredi</option>
        <option value="6">Samedi</option>
      </select>
      <div class="grid grid-cols-2 gap-sm">
        <div>
          <label class="font-caption text-text-muted block mb-xs">Heure min</label>
          <input id="sta-from" type="time" value="06:00" class="w-full h-10 rounded-lg bg-surface-container-low border border-border-subtle px-sm text-on-surface" />
        </div>
        <div>
          <label class="font-caption text-text-muted block mb-xs">Heure max</label>
          <input id="sta-to" type="time" value="22:00" class="w-full h-10 rounded-lg bg-surface-container-low border border-border-subtle px-sm text-on-surface" />
        </div>
      </div>
      <label class="font-caption text-text-muted">Type de véhicule</label>
      <select id="sta-veh" class="w-full h-10 rounded-lg bg-surface-container-low border border-border-subtle px-sm text-on-surface">
        <option value="all">Tous</option>
        <option value="bus">Bus</option>
        <option value="taxi7">Taxi 7 places</option>
      </select>
      <button type="button" onclick="window.staSave()" class="w-full h-button-height bg-secondary-container text-white rounded-xl font-label-bold mt-sm active:scale-[0.99]">
        Enregistrer l’alerte
      </button>
    </section>
    <h3 class="font-label-bold text-label-bold text-on-surface px-1">Vos alertes</h3>
    <div id="sta-list" class="flex flex-col gap-sm"></div>
  </main>
</div>
`);

const STA_DAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

function staRenderList() {
  const el = document.getElementById('sta-list');
  if (!el) return;
  const rows = VoyajiiAPI.getTripAlerts();
  if (!rows.length) {
    el.innerHTML =
      '<p class="text-text-muted text-center py-10 font-body-md">Aucune alerte pour l’instant.</p>';
    return;
  }
  el.innerHTML = rows
    .map(
      (a) => `
    <div class="bg-bg-card rounded-xl border border-border-subtle p-md flex justify-between gap-sm items-start shadow-[0_4px_16px_rgba(0,0,0,0.12)]">
      <div class="min-w-0">
        <p class="font-label-bold text-on-surface">${a.departure} → ${a.destination}</p>
        <p class="font-caption text-text-muted mt-xs">
          ${a.dayOfWeek !== null && a.dayOfWeek !== '' ? STA_DAYS[Number(a.dayOfWeek)] + ' · ' : ''}${a.timeFrom}–${a.timeTo}
          · ${a.vehicleType === 'all' ? 'tous types' : a.vehicleType}
        </p>
      </div>
      <button type="button" onclick="window.staDel('${a.id}')" class="text-status-error font-caption shrink-0 px-2 py-1 rounded-lg hover:bg-status-error/10">Supprimer</button>
    </div>
  `
    )
    .join('');
}

window.staSave = function () {
  const departure = document.getElementById('sta-dep')?.value?.trim();
  const destination = document.getElementById('sta-dest')?.value?.trim();
  if (!departure || !destination) {
    showToast('Indiquez au moins départ et destination.', 'error');
    return;
  }
  VoyajiiAPI.saveTripAlert({
    departure,
    destination,
    dayOfWeek: document.getElementById('sta-day')?.value,
    timeFrom: document.getElementById('sta-from')?.value || '06:00',
    timeTo: document.getElementById('sta-to')?.value || '22:00',
    vehicleType: document.getElementById('sta-veh')?.value || 'all',
  });
  VoyajiiAPI.refreshTripAlertHits();
  staRenderList();
  showToast('Alerte enregistrée. Consultez Notifications.', 'success');
};

window.staDel = function (id) {
  VoyajiiAPI.removeTripAlert(id);
  staRenderList();
  showToast('Alerte supprimée.', 'success');
};

window['onScreen_student-trip-alerts'] = function () {
  staRenderList();
};
