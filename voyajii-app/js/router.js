/* ============================================================
   VOYAJII ROUTER & COMPONENTS
   ============================================================ */
const VoyajiiRouter = (function () {
  const screenMap = {};
  let history = [];
  let historyIndex = -1;

  function register(name, renderFn) {
    screenMap[name] = renderFn;
  }

  function navigate(screenName, params, back) {
    if (typeof window.__voyajiiScreenCleanup === 'function') {
      try {
        window.__voyajiiScreenCleanup();
      } catch (e) {
        console.warn('Screen cleanup', e);
      }
      window.__voyajiiScreenCleanup = null;
    }
    if (window.VoyajiiDrawer && typeof window.VoyajiiDrawer.close === 'function') {
      window.VoyajiiDrawer.close();
    }
    const container = document.getElementById('screen-container');
    const current = container.querySelector('.screen');

    if (current && !back) {
      current.classList.add('leaving');
      setTimeout(() => current.remove(), 280);
    } else if (current && back) {
      current.classList.add('leaving-back');
      setTimeout(() => current.remove(), 280);
    }

    const renderFn = screenMap[screenName];
    if (!renderFn) { console.warn('Screen not found:', screenName); return; }

    const el = document.createElement('div');
    el.className = 'screen ' + (back ? 'entering-back' : 'entering');
    el.dataset.screen = screenName;
    el.innerHTML = renderFn(params || {});
    container.appendChild(el);
    if (typeof window.syncThemeIcons === 'function') {
      window.syncThemeIcons();
    }

    // Update status bar style
    const statusBar = document.getElementById('status-bar');
    const lightScreens = ['login','register','payment','rating','chat','cancellation'];
    if (lightScreens.includes(screenName)) {
      statusBar.className = 'status-bar light';
      statusBar.style.background = 'transparent';
    } else {
      statusBar.className = 'status-bar dark';
      statusBar.style.background = 'transparent';
    }

    if (!back) {
      // If user navigates after going back, drop forward history.
      if (historyIndex < history.length - 1) {
        history = history.slice(0, historyIndex + 1);
      }
      history.push({ name: screenName, params });
      historyIndex = history.length - 1;
    }
    const prevIdx = historyIndex - 1;
    VoyajiiState.set({ currentScreen: screenName, previousScreen: prevIdx >= 0 ? history[prevIdx]?.name : null });

    if (typeof window['onScreen_' + screenName] === 'function') {
      setTimeout(() => window['onScreen_' + screenName](params || {}), 50);
    }
  }

  function goBack(params) {
    if (historyIndex <= 0) return;
    historyIndex -= 1;
    const prev = history[historyIndex];
    navigate(prev.name, { ...(prev.params || {}), ...params }, true);
  }

  return { register, navigate, goBack, history };
})();

// ---- Toast Utility ----
function showToast(msg, type, duration) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'toast ' + (type || '');
  el.classList.add('show');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove('show'), duration || 3000);
}

// ---- Modal Utility ----
function showModal(html) {
  document.getElementById('modal-box').innerHTML = html;
  document.getElementById('modal-overlay').classList.remove('hidden');
}
function hideModal() {
  if (typeof window.__onModalHide === 'function') {
    try {
      window.__onModalHide();
    } catch (err) {
      console.warn('Modal hide hook', err);
    }
    window.__onModalHide = null;
  }
  document.getElementById('modal-overlay').classList.add('hidden');
}
document.addEventListener('click', (e) => {
  if (e.target === document.getElementById('modal-overlay')) hideModal();
});

// ---- Icon Helper ----
function icon(name, extra) {
  return `<span class="material-symbols-outlined ${extra||''}" style="font-variation-settings:'FILL' 0,'wght' 400">${name}</span>`;
}
function iconFill(name, extra) {
  return `<span class="material-symbols-outlined ${extra||''}" style="font-variation-settings:'FILL' 1,'wght' 400">${name}</span>`;
}

// ---- Stars Helper ----
function renderStars(rating, size) {
  let html = '';
  for (let i=1;i<=5;i++) {
    const filled = i <= Math.round(rating);
    html += `<span class="material-symbols-outlined" style="font-size:${size||16}px;color:${filled?'#FBBF24':'rgba(255,255,255,0.2)'};">${filled?'star':'star'}</span>`;
  }
  return html;
}

// ---- Trip Card Helper ----
function renderTripCard(trip, clickHandler) {
  const seatsLeft = trip.availableSeats;
  const pillClass = seatsLeft === 0 ? 'pill-error' : seatsLeft < 5 ? 'pill-orange' : 'pill-success';
  const pillText = seatsLeft === 0 ? 'Complet' : `${seatsLeft} places`;
  return `
  <div class="trip-card" onclick="${clickHandler}('${trip.id}')">
    <div class="trip-card-header">
      <div>
        <div class="trip-card-route">
          ${iconFill('location_on','text-orange')}
          <span class="trip-card-route-text">${trip.departure}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;margin-top:6px">
          ${iconFill('flag','text-purple')}
          <span class="trip-card-route-text">${trip.destination}</span>
        </div>
      </div>
      <div style="text-align:right">
        <div class="trip-card-price">${trip.price.toLocaleString()} DA</div>
        <div style="font-size:12px;color:var(--text-muted);margin-top:3px">/étudiant</div>
      </div>
    </div>
    <div class="trip-card-meta">
      <div class="badge-univ">${iconFill('school','')} ${trip.university.split(' ').slice(0,2).join(' ')}</div>
      <div class="pill ${pillClass} pill-dot">${pillText}</div>
    </div>
    <div class="trip-card-footer">
      <div style="display:flex;align-items:center;gap:6px">
        ${iconFill('schedule','text-muted')}
        <span style="font-size:13px;color:var(--text-muted)">${trip.departureTime} · ${trip.duration}</span>
      </div>
      <div style="display:flex;align-items:center;gap:4px">
        <div class="trip-card-stars">${renderStars(trip.driver.rating,13)}</div>
        <span style="font-size:11px;color:var(--text-muted)">${trip.driver.rating}</span>
      </div>
    </div>
  </div>`;
}

// ---- Bottom Nav (Student) ----
function renderStudentNav(active) {
  const tabs = [
    { id:'home', icon:'home', label:'Accueil', screen:'student-home' },
    { id:'trips', icon:'directions_bus', label:'Trajets', screen:'trip-history' },
    { id:'notifs', icon:'notifications', label:'Alertes', screen:'notifications' },
    { id:'profile', icon:'person', label:'Profil', screen:'student-profile' }
  ];
  const notifCount = VoyajiiState.get('unreadNotifCount');
  return `<nav class="bottom-nav">
    ${tabs.map(t => `
    <button class="nav-tab ${active===t.id?'active':''}" onclick="VoyajiiRouter.navigate('${t.screen}')">
      ${t.id==='notifs' && notifCount > 0 ? '<span class="nav-badge"></span>' : ''}
      <span class="material-symbols-outlined nav-icon" style="font-variation-settings:'FILL' ${active===t.id?1:0}">${t.icon}</span>
      <span class="nav-label">${t.label}</span>
    </button>`).join('')}
  </nav>`;
}

// ---- Bottom Nav (Driver) ----
function renderDriverNav(active) {
  const tabs = [
    { id:'trips', icon:'directions_bus', label:'Mes Trajets', screen:'driver-home' },
    { id:'notifs', icon:'notifications', label:'Alertes', screen:'notifications' },
    { id:'profile', icon:'person', label:'Profil', screen:'driver-profile' }
  ];
  return `<nav class="bottom-nav">
    ${tabs.map(t => `
    <button class="nav-tab ${active===t.id?'active':''}" onclick="VoyajiiRouter.navigate('${t.screen}')">
      <span class="material-symbols-outlined nav-icon" style="font-variation-settings:'FILL' ${active===t.id?1:0}">${t.icon}</span>
      <span class="nav-label">${t.label}</span>
    </button>`).join('')}
  </nav>`;
}

// ---- Loading Overlay ----
function showLoading(text) {
  const el = document.getElementById('screen-container').querySelector('.screen');
  if (!el) return;
  const ov = document.createElement('div');
  ov.id = 'loading-overlay';
  ov.style.cssText = 'position:absolute;inset:0;background:rgba(31,17,71,0.7);display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:999;gap:16px;backdrop-filter:blur(4px)';
  ov.innerHTML = `<div class="spinner"></div><span style="font-family:var(--font-body);font-size:14px;color:#fff">${text||'Chargement...'}</span>`;
  el.appendChild(ov);
}
function hideLoading() {
  document.getElementById('loading-overlay')?.remove();
}
