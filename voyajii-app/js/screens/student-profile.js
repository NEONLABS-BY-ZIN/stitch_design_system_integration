// student-profile.js — GET/PATCH profil étudiant
VoyajiiRouter.register('student-profile', () => {
  const nav = VoyajiiNav.student('profile');
  return `
<div class="bg-bg-deep-indigo text-on-surface min-h-full flex flex-col font-body-md">
  <header class="bg-[#1F1147] border-b border-[#3D2480] shadow-[0_4px_20px_rgba(0,0,0,0.3)] flex items-center justify-between h-16 px-4 w-full sticky top-0 z-50">
    <button type="button" onclick="VoyajiiRouter.goBack()" class="text-[#d2bcff] hover:opacity-80 p-2 -ml-2 rounded-full active:scale-95">
      <span class="material-symbols-outlined">arrow_back</span>
    </button>
    <h1 class="text-[#d2bcff] font-['League_Spartan'] font-bold text-xl uppercase tracking-wider absolute left-1/2 -translate-x-1/2">Profil</h1>
    <div class="flex items-center gap-1">
      <button type="button" onclick="window.toggleTheme()" class="w-10 h-10 flex items-center justify-center text-text-muted hover:text-primary transition-colors active:scale-90 rounded-full">
        <span class="material-symbols-outlined theme-icon-sync">light_mode</span>
      </button>
      <button type="button" onclick="VoyajiiDrawer.open()" class="w-10 h-10 flex items-center justify-center text-text-muted hover:text-primary transition-colors active:scale-90 rounded-full">
        <span class="material-symbols-outlined">menu</span>
      </button>
    </div>
  </header>
  <main class="flex-grow w-full max-w-lg mx-auto px-container-padding py-lg flex flex-col gap-lg pb-2">
    <div id="sp-loading" class="flex justify-center py-12"><div class="w-8 h-8 border-2 border-primary-container border-t-transparent rounded-full animate-spin"></div></div>
    <div id="sp-main" class="hidden flex flex-col gap-lg"></div>
  </main>
  ${nav}
</div>`;
});

function spEscapeAttr(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
}

window['onScreen_student-profile'] = async function () {
  const u = VoyajiiState.get('user');
  if (!u || VoyajiiState.get('role') !== 'student') {
    VoyajiiRouter.navigate('login', { role: 'student', tab: 'login' });
    return;
  }
  const load = document.getElementById('sp-loading');
  const main = document.getElementById('sp-main');
  try {
    const apiProfile = await VoyajiiAPI.getStudentProfile(u.id);
    const profile = { ...apiProfile, ...u, firstName: u.firstName || apiProfile.firstName, lastName: u.lastName || apiProfile.lastName, university: u.university || apiProfile.university, wilaya: u.wilaya || apiProfile.wilaya, email: u.email || apiProfile.email };
    const em = VoyajiiAPI.getEmergencyPrefs();
    const verified = profile.verified;
    const initials =
      ((profile.firstName && profile.firstName[0]) || '') + ((profile.lastName && profile.lastName[0]) || '') || '?';
    const name = [profile.firstName, profile.lastName].filter(Boolean).join(' ') || profile.email || '—';
    if (main) {
      main.innerHTML = `
    <section class="flex flex-col items-center justify-center gap-md mt-sm">
      <div class="relative">
        <div class="w-24 h-24 rounded-full border-4 border-[#6C2BD9] p-0.5 overflow-hidden bg-surface-container-high flex items-center justify-center">
          <span class="font-h2 text-h2 text-white">${initials.toUpperCase()}</span>
        </div>
      </div>
      <div class="text-center">
        <h2 class="font-h2 text-h2 text-white">${name}</h2>
        ${
          verified
            ? `<div class="mt-base inline-flex items-center gap-xs bg-[#6C2BD9] text-white px-3 py-1.5 rounded-full shadow-md">
          <span class="material-symbols-outlined text-[16px]">verified</span>
          <span class="font-label-bold text-caption">Étudiant Vérifié</span>
        </div>`
            : ''
        }
      </div>
    </section>
    <section class="grid grid-cols-1 gap-base mt-base">
      <div class="bg-[#2A1660] border border-[#3D2480] rounded-xl p-md flex flex-col gap-xs">
        <span class="font-caption text-caption text-[#9B8EC4] uppercase tracking-wider">Université</span>
        <div class="flex items-center gap-sm"><span class="material-symbols-outlined text-[#d2bcff] text-[20px]">school</span><span class="font-body-lg text-body-lg text-white">${profile.university || '—'}</span></div>
      </div>
      <div class="bg-[#2A1660] border border-[#3D2480] rounded-xl p-md flex flex-col gap-xs">
        <span class="font-caption text-caption text-[#9B8EC4] uppercase tracking-wider">Wilaya d'origine</span>
        <div class="flex items-center gap-sm"><span class="material-symbols-outlined text-[#d2bcff] text-[20px]">location_on</span><span class="font-body-lg text-body-lg text-white">${profile.wilaya || '—'}</span></div>
      </div>
      <div class="bg-[#2A1660] border border-[#3D2480] rounded-xl p-md flex flex-col gap-xs">
        <span class="font-caption text-caption text-[#9B8EC4] uppercase tracking-wider">Contact</span>
        <div class="flex items-center gap-sm"><span class="material-symbols-outlined text-[#d2bcff] text-[20px]">mail</span><span class="font-body-md text-white break-all">${profile.email || '—'}</span></div>
      </div>
      <div class="sp-em-card col-span-1">
        <div class="sp-em-title">Urgences · SOS</div>
        <p class="sp-em-intro">Ces numéros s’ouvrent depuis <strong>Suivi en direct</strong> (bouton SOS discret). Valeurs indicatives pour l’Algérie — modifiez si besoin.</p>
        <div class="sp-em-stack">
          <label for="sp-em-police">Police / Gendarmerie</label>
          <input id="sp-em-police" class="sp-em-field" type="tel" inputmode="tel" autocomplete="tel-national" value="${spEscapeAttr(em.police || '17')}" />
          <label for="sp-em-ambulance">SAMU / Ambulance</label>
          <input id="sp-em-ambulance" class="sp-em-field" type="tel" inputmode="tel" value="${spEscapeAttr(em.ambulance || '14')}" />
          <label for="sp-em-fire">Protection civile</label>
          <input id="sp-em-fire" class="sp-em-field" type="tel" inputmode="tel" value="${spEscapeAttr(em.fire || '14')}" />
          <label for="sp-em-trusted">Contact de confiance (optionnel)</label>
          <input id="sp-em-trusted" class="sp-em-field" type="tel" inputmode="tel" placeholder="Ex. 0555 12 34 56" value="${spEscapeAttr(em.trusted || '')}" />
        </div>
        <button type="button" onclick="window.spSaveEmergency()" class="sp-em-save">Enregistrer les numéros</button>
      </div>
    </section>
    <section class="mt-lg flex flex-col gap-md">
      <button type="button" onclick="VoyajiiRouter.navigate('chat')" class="w-full h-button-height rounded-xl border border-border-subtle text-on-surface font-label-bold flex items-center justify-center gap-sm hover:bg-surface-container-high active:scale-95">
        <span class="material-symbols-outlined text-[20px]">support_agent</span>Service client
      </button>
      <button type="button" onclick="window.spEdit()" class="w-full h-button-height rounded-xl border-2 border-[#6C2BD9] text-[#d2bcff] font-label-bold text-label-bold flex items-center justify-center gap-sm hover:bg-[#6C2BD9]/10 active:scale-95">
        <span class="material-symbols-outlined text-[20px]">edit_note</span>Modifier mon profil
      </button>
      <button type="button" onclick="VoyajiiAuth.logout()" class="w-full h-button-height rounded-xl border-2 border-[#3D2480] text-status-error font-label-bold text-label-bold flex items-center justify-center gap-sm hover:bg-status-error/10 active:scale-95">
        <span class="material-symbols-outlined text-[20px]">logout</span>Se déconnecter
      </button>
    </section>`;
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

window.spSaveEmergency = function () {
  VoyajiiAPI.saveEmergencyPrefs({
    police: document.getElementById('sp-em-police')?.value?.trim() || '17',
    ambulance: document.getElementById('sp-em-ambulance')?.value?.trim() || '14',
    fire: document.getElementById('sp-em-fire')?.value?.trim() || '14',
    trusted: document.getElementById('sp-em-trusted')?.value?.trim() || '',
  });
  showToast('Numéros d’urgence enregistrés (appareil).', 'success');
};

window.spEdit = function () {
  const u = VoyajiiState.get('user');
  if (!u) return;
  const uni = prompt('Université', u.university || '');
  const wil = prompt('Wilaya', u.wilaya || '');
  if (uni === null && wil === null) return;
  VoyajiiAPI.updateStudentProfile(u.id, { university: uni || u.university, wilaya: wil || u.wilaya }).then((p) => {
    VoyajiiState.set({ user: { ...u, ...p } });
    VoyajiiState.saveSession();
    showToast('Profil mis à jour.', 'success');
    window['onScreen_student-profile']();
  });
};
