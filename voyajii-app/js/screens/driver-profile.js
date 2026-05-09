// driver-profile.js
VoyajiiRouter.register('driver-profile', () => {
  const nav = VoyajiiNav.driver('profile');
  return `
<div class="bg-bg-deep-indigo text-on-surface min-h-full flex flex-col font-body-md">
  <header class="sticky top-0 z-50 bg-bg-deep-indigo border-b border-border-subtle flex items-center justify-between px-container-padding h-16">
    <button type="button" onclick="VoyajiiRouter.goBack()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
      <span class="material-symbols-outlined text-on-surface-variant">arrow_back</span>
    </button>
    <h1 class="font-h3 text-h3 text-on-surface">Profil</h1>
    <button type="button" onclick="VoyajiiDrawer.open()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
      <span class="material-symbols-outlined text-on-surface-variant">menu</span>
    </button>
  </header>
  <main class="flex-1 px-container-padding py-lg flex flex-col gap-lg pb-2">
    <div id="dp-loading" class="flex justify-center py-12"><div class="w-8 h-8 border-2 border-primary-container border-t-transparent rounded-full animate-spin"></div></div>
    <div id="dp-main" class="hidden flex flex-col gap-lg"></div>
  </main>
  ${nav}
</div>`;
});

window['onScreen_driver-profile'] = async function () {
  const u = VoyajiiState.get('user');
  if (!u || VoyajiiState.get('role') !== 'driver') {
    VoyajiiRouter.navigate('login', { role: 'driver' });
    return;
  }
  const load = document.getElementById('dp-loading');
  const main = document.getElementById('dp-main');
  try {
    const p = await VoyajiiAPI.getDriverProfile(u.id);
    const name = [p.firstName, p.lastName].filter(Boolean).join(' ') || p.email || 'Chauffeur';
    const v = p.verifications || {};
    function badge(ok, label) {
      const on = ok === true || ok === 'verified';
      const pend = ok === 'pending';
      const cls = on ? 'bg-status-success/15 text-status-success border-status-success/40' : pend ? 'bg-rating-yellow/15 text-rating-yellow border-rating-yellow/40' : 'bg-surface-container-high text-text-muted border-border-subtle';
      const ic = on ? 'verified' : pend ? 'schedule' : 'help';
      return `<span class="inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-label-bold ${cls}"><span class="material-symbols-outlined text-[14px]">${ic}</span>${label}</span>`;
    }
    const docCg = v.carteGrise === 'verified' ? 'verified' : v.carteGrise === 'pending' ? 'pending' : false;
    const docAss = v.assurance === 'verified' ? 'verified' : v.assurance === 'pending' ? 'pending' : false;
    if (main) {
      main.innerHTML = `
      <section class="bg-bg-card rounded-xl p-md border border-border-subtle flex flex-col items-center gap-md">
        <div class="w-20 h-20 rounded-full bg-surface-container-high border-2 border-primary-container flex items-center justify-center">
          <span class="material-symbols-outlined text-primary-container text-[44px]">person</span>
        </div>
        <h2 class="font-h2 text-h2">${name}</h2>
        <p class="font-caption text-text-muted text-center">Vérifications (fictives · démo API)</p>
        <div class="flex flex-wrap justify-center gap-2 w-full">
          ${badge(v.phoneVerified, 'Téléphone')}
          ${badge(v.vehicleVerified, 'Véhicule')}
          ${badge(docCg, 'Carte grise')}
          ${badge(docAss, 'Assurance')}
        </div>
        <p class="font-body-md text-text-muted">${p.phone || ''}</p>
        <p class="font-body-md text-text-muted break-all">${p.email || ''}</p>
        <div class="w-full border-t border-border-subtle pt-md text-center font-caption text-text-muted">
          ${p.vehicle || ''} ${p.vehicleType ? '· ' + p.vehicleType : ''}
        </div>
      </section>
      <button type="button" onclick="VoyajiiRouter.navigate('driver-incidents')" class="h-button-height w-full rounded-xl flex items-center justify-center gap-2 font-label-bold border border-border-subtle bg-surface-container-high hover:bg-surface-container">
        <span class="material-symbols-outlined">assignment</span> Journal des signalements
      </button>
      <button type="button" onclick="VoyajiiAuth.logout()" class="h-button-height w-full rounded-xl flex items-center justify-center gap-2 text-status-error font-label-bold border border-border-subtle hover:bg-status-error/10">
        <span class="material-symbols-outlined">logout</span> Se déconnecter
      </button>`;
      main.classList.remove('hidden');
    }
  } catch {
    if (main) {
      main.innerHTML = '<p class="text-status-error text-center">Profil indisponible.</p>';
      main.classList.remove('hidden');
    }
  }
  if (load) load.classList.add('hidden');
};
