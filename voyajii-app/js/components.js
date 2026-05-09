// components.js — shared autocomplete
const Autocomplete = (function() {
  let wilayas = [], universities = [], loaded = false;

  async function load() {
    if (loaded) return;
    [wilayas, universities] = await Promise.all([VoyajiiAPI.getWilayas(), VoyajiiAPI.getUniversities()]);
    loaded = true;
  }

  function getSuggestions(query) {
    const q = query.toLowerCase();
    const combined = [...wilayas, ...universities];
    return combined.filter(s => s.toLowerCase().includes(q)).slice(0, 6);
  }

  function attach(inputEl, listEl, onSelect) {
    load();
    inputEl.addEventListener('input', () => {
      const q = inputEl.value.trim();
      if (q.length < 1) { listEl.innerHTML = ''; listEl.classList.add('hidden'); return; }
      const suggestions = getSuggestions(q);
      if (!suggestions.length) { listEl.classList.add('hidden'); return; }
      listEl.innerHTML = suggestions.map(s =>
        `<div class="autocomplete-item" onclick="(function(){document.getElementById('${inputEl.id}').value='${s}';document.getElementById('${listEl.id}').classList.add('hidden');${onSelect?`(${onSelect})('${s}')`:''}})()">${s}</div>`
      ).join('');
      listEl.classList.remove('hidden');
    });
    document.addEventListener('click', (e) => {
      if (!inputEl.contains(e.target) && !listEl.contains(e.target)) listEl.classList.add('hidden');
    }, { capture: false });
  }

  return { attach, load };
})();

const VoyajiiDrawer = (function () {
  function itemsForRole(role) {
    if (role === 'driver') {
      return [
        { icon: 'directions_bus', label: 'Mes trajets', action: () => VoyajiiRouter.navigate('driver-home') },
        {
          icon: 'forum',
          label: 'Messagerie trajet',
          action: () => {
            const tid = VoyajiiState.get('activeDriverTripId');
            if (!tid) {
              showToast('Démarrez un trajet pour ouvrir le fil passagers.', 'error');
              return;
            }
            VoyajiiRouter.navigate('driver-trip-chat', { tripId: tid });
          },
        },
        { icon: 'dark_mode', label: 'Thème clair/sombre', syncTheme: true, action: () => window.toggleTheme && window.toggleTheme() },
        { icon: 'add_road', label: 'Publier trajet', action: () => VoyajiiRouter.navigate('driver-publish-wizard') },
        { icon: 'insights', label: 'Demand Heatmap', action: () => VoyajiiRouter.navigate('driver-demand-heatmap') },
        { icon: 'payments', label: 'Revenus', action: () => VoyajiiRouter.navigate('driver-earnings') },
        { icon: 'notifications', label: 'Notifications', action: () => VoyajiiRouter.navigate('notifications') },
        { icon: 'person', label: 'Profil', action: () => VoyajiiRouter.navigate('driver-profile') },
        { icon: 'logout', label: 'Déconnexion', action: () => VoyajiiAuth.logout() },
      ];
    }
    return [
      { icon: 'home', label: 'Accueil', action: () => VoyajiiRouter.navigate('student-home') },
      { icon: 'dark_mode', label: 'Thème clair/sombre', syncTheme: true, action: () => window.toggleTheme && window.toggleTheme() },
      { icon: 'notifications_active', label: 'Alertes trajets', action: () => VoyajiiRouter.navigate('student-trip-alerts') },
      { icon: 'badge', label: 'Chauffeurs suivis', action: () => VoyajiiRouter.navigate('student-followed-drivers') },
      { icon: 'history', label: 'Mes trajets', action: () => VoyajiiRouter.navigate('trip-history') },
      { icon: 'notifications', label: 'Notifications', action: () => VoyajiiRouter.navigate('notifications') },
      { icon: 'person', label: 'Profil', action: () => VoyajiiRouter.navigate('student-profile') },
      { icon: 'logout', label: 'Déconnexion', action: () => VoyajiiAuth.logout() },
    ];
  }

  function render() {
    const role = VoyajiiState.get('role') || 'student';
    const user = VoyajiiState.get('user') || {};
    const userLabel =
      [user.firstName, user.lastName].filter(Boolean).join(' ') ||
      user.name ||
      user.email ||
      'Utilisateur';
    const userEl = document.getElementById('drawer-user');
    const nav = document.getElementById('drawer-nav');
    if (userEl) userEl.textContent = `${userLabel} · ${role === 'driver' ? 'Chauffeur' : 'Étudiant'}`;
    if (!nav) return;
    const items = itemsForRole(role);
    nav.innerHTML = items
      .map(
        (item, idx) =>
          `<button type="button" class="drawer-item" onclick="VoyajiiDrawer.run(${idx})"><span class="material-symbols-outlined ${item.syncTheme ? 'theme-icon-sync' : ''}">${item.icon}</span><span>${item.label}</span></button>`
      )
      .join('');
    nav._items = items;
    if (typeof window.syncThemeIcons === 'function') window.syncThemeIcons();
  }

  function open() {
    render();
    document.getElementById('drawer-overlay')?.classList.remove('hidden');
  }

  function close() {
    document.getElementById('drawer-overlay')?.classList.add('hidden');
  }

  function run(index) {
    const nav = document.getElementById('drawer-nav');
    const item = nav && nav._items && nav._items[index];
    close();
    if (item && typeof item.action === 'function') item.action();
  }

  return { open, close, run };
})();

/** Deep link pour inviter un ami sur le même trajet (ouvre trip-detail). */
const VoyajiiGroupInvite = {
  linkForTrip(tripId) {
    if (!tripId) return '';
    try {
      const payload = { tripId: String(tripId) };
      return `${location.origin}${location.pathname}#invite-trip=${btoa(JSON.stringify(payload))}`;
    } catch {
      return '';
    }
  },
};

const VoyajiiSafetyShare = (function () {
  function makeShareLink(payload) {
    const encoded = btoa(JSON.stringify(payload));
    return `${location.origin}${location.pathname}#live-trip=${encoded}`;
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    return false;
  }

  async function shareTrip(tripId, opts) {
    if (!tripId) {
      showToast('Trajet introuvable.', 'error');
      return;
    }
    try {
      const trip = await VoyajiiAPI.getTrip(tripId);
      const now = Date.now();
      const payload = {
        tripId: trip.id,
        from: trip.departure,
        to: trip.destination,
        etaMin: trip.routeMeta?.durationMin || null,
        driverName: trip.driver?.name || '',
        plate: trip.licensePlate || trip.matricule || 'N/A',
        liveLat: opts && opts.loc ? Number(opts.loc.lat).toFixed(5) : null,
        liveLng: opts && opts.loc ? Number(opts.loc.lng).toFixed(5) : null,
        expiresAt: now + 30 * 60 * 1000,
      };
      const link = makeShareLink(payload);
      const copied = await copyToClipboard(link);
      if (copied) {
        showToast('Lien de suivi copié (valide 30 min).', 'success');
      } else {
        showModal(`
        <div class="p-md text-on-surface">
          <p class="font-h3 mb-2">Lien de suivi live</p>
          <p class="font-caption text-text-muted mb-3">Valide pendant 30 minutes.</p>
          <textarea readonly class="w-full h-24 bg-surface-container rounded-lg border border-border-subtle p-sm text-body-md">${link}</textarea>
          <button onclick="hideModal()" class="mt-3 w-full h-button-height bg-primary-container text-white rounded-xl font-label-bold">Fermer</button>
        </div>`);
      }
    } catch {
      showToast('Partage temporairement indisponible.', 'error');
    }
  }

  return { shareTrip };
})();
