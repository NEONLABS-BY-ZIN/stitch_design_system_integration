/* ============================================================
   VOYAJII APP.JS — Main entry point
   ============================================================ */

// ---- Update Status Bar Clock ----
function updateClock() {
  const el = document.getElementById('status-time');
  if (el) el.textContent = new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
}
setInterval(updateClock, 30000);
updateClock();

// ---- Offline Detection ----
window.addEventListener('online', () => {
  VoyajiiState.set({ isOnline: true });
  document.getElementById('offline-banner')?.remove();
});
window.addEventListener('offline', () => {
  VoyajiiState.set({ isOnline: false });
  showOfflineBanner();
});

function showOfflineBanner() {
  if (document.getElementById('offline-banner')) return;
  const banner = document.createElement('div');
  banner.id = 'offline-banner';
  banner.style.cssText = 'position:absolute;top:28px;left:0;right:0;background:rgba(239,68,68,0.9);padding:6px;text-align:center;font-size:11px;color:#fff;z-index:9998;backdrop-filter:blur(4px)';
  banner.textContent = '📵 Mode hors-ligne — Certaines fonctionnalités sont indisponibles';
  document.getElementById('app-shell').appendChild(banner);
}

// ---- Theme Handling ----
function applyTheme(theme) {
  const shell = document.getElementById('app-shell');
  const root = document.documentElement;
  const body = document.body;
  if (theme) {
    [shell, root, body].forEach((el) => {
      if (!el) return;
      el.classList.remove('theme-light', 'theme-dark');
      el.classList.add(`theme-${theme}`);
    });
  }
  document.querySelectorAll('.theme-icon-sync').forEach(icon => {
    icon.textContent = theme === 'dark' ? 'light_mode' : 'dark_mode';
  });
}

window.syncThemeIcons = function () {
  applyTheme(VoyajiiState.get('theme') || 'dark');
};

VoyajiiState.subscribe((state) => {
  if (state.theme) {
    applyTheme(state.theme);
  }
});

window.toggleTheme = function() {
  const current = VoyajiiState.get('theme');
  const next = current === 'dark' ? 'light' : 'dark';
  VoyajiiState.set({ theme: next });
  VoyajiiState.saveSession();
  applyTheme(next);
};

// ---- Keyboard avoidance (basic) ----
window.visualViewport?.addEventListener('resize', () => {
  const shell = document.getElementById('app-shell');
  if (!shell) return;
  const ratio = window.visualViewport.height / window.screen.height;
  // When keyboard is up, scroll active input into view
  if (ratio < 0.75) {
    const active = document.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
      setTimeout(() => active.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 100);
    }
  }
});

// ---- App Bootstrap ----
document.addEventListener('DOMContentLoaded', () => {
  const state = VoyajiiState.get();
  applyTheme(state.theme || 'dark');

  const inviteHash = (location.hash || '').match(/^#invite-trip=(.+)$/);
  if (inviteHash && inviteHash[1]) {
    try {
      const payload = JSON.parse(atob(inviteHash[1]));
      if (payload && payload.tripId) {
        history.replaceState(null, '', location.pathname + location.search);
        VoyajiiRouter.navigate('trip-detail', { tripId: String(payload.tripId), fromInvite: true });
        return;
      }
    } catch (e) {
      console.warn('invite-trip hash', e);
    }
  }

  const liveHash = (location.hash || '').match(/^#live-trip=(.+)$/);
  if (liveHash && liveHash[1]) {
    VoyajiiRouter.navigate('live-share-view', { token: liveHash[1] });
    return;
  }

  // Start with splash screen always
  VoyajiiRouter.navigate('splash');

  console.log('%c🚌 Voyajii MVP Loaded', 'color:#6C2BD9;font-size:16px;font-weight:bold');
  console.log('%cDemo credentials: karim@etu.dz / voyajii2026', 'color:#FF6A00;font-size:12px');
  console.log('%cDriver demo: driver@voyajii.dz / voyajii2026', 'color:#9B8EC4;font-size:12px');
});
