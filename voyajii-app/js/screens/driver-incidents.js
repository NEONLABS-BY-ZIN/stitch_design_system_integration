// driver-incidents.js — journal local des signalements (horodaté)
VoyajiiRouter.register('driver-incidents', () => `
<div class="bg-bg-deep-indigo text-on-surface min-h-full flex flex-col font-body-md">
  <header class="sticky top-0 z-50 bg-bg-deep-indigo border-b border-border-subtle flex items-center justify-between px-container-padding h-16">
    <button type="button" onclick="VoyajiiRouter.goBack()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high">
      <span class="material-symbols-outlined text-on-surface-variant">arrow_back</span>
    </button>
    <h1 class="font-h3 text-h3 text-on-surface">Signalements</h1>
    <button type="button" onclick="VoyajiiDrawer.open()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high">
      <span class="material-symbols-outlined text-on-surface-variant">menu</span>
    </button>
  </header>
  <main class="flex-1 px-container-padding py-lg flex flex-col gap-md pb-24">
    <p class="font-caption text-text-muted">Données locales (démo). Export utile pour une future équipe support.</p>
    <button type="button" onclick="window.drvIncCopy()" class="h-10 rounded-xl border border-border-subtle font-label-bold text-caption text-primary-container">
      Copier tout le journal
    </button>
    <div id="drv-inc-list" class="flex flex-col gap-sm"></div>
  </main>
</div>`);

function drvIncEscape(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');
}

window.drvIncCopy = async function () {
  try {
    const log = await VoyajiiAPI.getIncidentLog();
    const lines = log.map(
      (e) =>
        `[${e.atIso}] ${e.category}${e.tripId ? ' · trajet ' + e.tripId : ''}${e.note ? '\n  ' + e.note : ''}`
    );
    const txt = lines.join('\n\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(txt || '(vide)');
      showToast('Journal copié.', 'success');
    } else {
      prompt('Copier', txt);
    }
  } catch {
    showToast('Copie impossible.', 'error');
  }
};

window['onScreen_driver-incidents'] = async function () {
  const u = VoyajiiState.get('user');
  if (!u || VoyajiiState.get('role') !== 'driver') {
    VoyajiiRouter.navigate('login', { role: 'driver' });
    return;
  }
  const box = document.getElementById('drv-inc-list');
  if (!box) return;
  try {
    const log = await VoyajiiAPI.getIncidentLog();
    if (!log.length) {
      box.innerHTML =
        '<p class="text-center text-text-muted font-body-md py-8">Aucun signalement enregistré.</p>';
      return;
    }
    box.innerHTML = log
      .map((e) => {
        const d = new Date(e.atIso);
        const ds = isNaN(d.getTime()) ? e.atIso : d.toLocaleString('fr-FR');
        return `
      <div class="bg-bg-card rounded-xl p-md border border-border-subtle">
        <div class="flex justify-between gap-2 flex-wrap">
          <span class="font-label-bold text-caption text-secondary-container">${drvIncEscape(e.category)}</span>
          <span class="font-caption text-text-muted">${ds}</span>
        </div>
        ${e.tripId ? `<p class="font-caption text-text-muted mt-1">Trajet ${drvIncEscape(e.tripId)}</p>` : ''}
        ${e.note ? `<p class="font-body-md text-on-surface mt-2 whitespace-pre-wrap">${drvIncEscape(e.note)}</p>` : ''}
      </div>`;
      })
      .join('');
  } catch {
    box.innerHTML = '<p class="text-status-error text-center">Chargement impossible.</p>';
  }
};
