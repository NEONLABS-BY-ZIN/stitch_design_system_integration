// driver-demand-heatmap.js — demand zones on a real map + detail list (Voyajii visual language)
VoyajiiRouter.register('driver-demand-heatmap', () => `
<div class="screen-driver-demand-heatmap bg-bg-deep-indigo text-on-surface flex flex-col font-body-md flex-1 min-h-0 h-full">
  <header class="ddh-screen-header sticky top-0 z-50 shrink-0">
    <div class="flex items-center justify-between px-container-padding h-16">
      <button type="button" onclick="VoyajiiRouter.goBack()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors">
        <span class="material-symbols-outlined ddh-header-icon">arrow_back</span>
      </button>
      <div class="flex flex-col items-center flex-1 px-2 min-w-0">
        <h1 class="ddh-heatmap-title font-h3 text-h3 truncate w-full text-center">Carte de demande</h1>
        <span class="ddh-heatmap-sub font-caption mt-0.5">Zones étudiants · Démo</span>
      </div>
      <button type="button" onclick="VoyajiiDrawer.open()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors">
        <span class="material-symbols-outlined ddh-header-icon">menu</span>
      </button>
    </div>
  </header>
  <main class="flex-1 flex flex-col min-h-0 px-container-padding pt-md pb-2 gap-md">
    <div class="ddh-legend shrink-0 flex flex-wrap items-center gap-2 justify-center sm:justify-start">
      <span class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-secondary-container/40 bg-secondary-container/10 font-caption text-secondary-container">
        <span class="ddh-legend-swatch" style="background:#FF6A00"></span> Pic ≥90
      </span>
      <span class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-primary-container/35 bg-primary-container/10 font-caption text-primary-fixed-dim">
        <span class="ddh-legend-swatch" style="background:#6C2BD9"></span> Fort 82–89
      </span>
      <span class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-border-subtle bg-bg-card font-caption text-text-muted">
        <span class="ddh-legend-swatch" style="background:#9B8EC4"></span> Modéré &lt;82
      </span>
    </div>
    <div class="ddh-map-shell relative w-full rounded-xl overflow-hidden shrink-0 border border-[#6C2BD9]/35 shadow-[0_8px_32px_rgba(108,43,217,0.18)] bg-[#130b28]" style="height:40vh;max-height:340px;min-height:220px">
      <div id="ddh-map" class="ddh-leaflet-host absolute inset-0 z-[1]"></div>
      <div class="pointer-events-none absolute inset-0 z-[2] rounded-xl shadow-[inset_0_0_80px_rgba(31,17,71,0.55)]"></div>
      <div class="pointer-events-none absolute inset-x-0 bottom-0 h-16 z-[2] bg-gradient-to-t from-[#1F1147]/90 to-transparent rounded-b-xl"></div>
    </div>
    <div class="flex items-center justify-between shrink-0 px-0.5">
      <h2 class="ddh-section-title font-label-bold text-label-bold">Classement des corridors</h2>
      <span class="font-caption text-text-muted" id="ddh-count"></span>
    </div>
    <div id="ddh-list" class="flex-1 min-h-0 overflow-y-auto flex flex-col gap-sm pb-[calc(12px+env(safe-area-inset-bottom,0px))] pr-0.5">
      <div class="flex justify-center py-10"><div class="w-8 h-8 border-2 border-primary-container border-t-transparent rounded-full animate-spin"></div></div>
    </div>
  </main>
</div>
`);

function demandBadge(score) {
  if (score >= 90) return 'bg-secondary-container/15 text-secondary-container border-secondary-container/35';
  if (score >= 82) return 'bg-primary-container/15 text-primary-fixed-dim border-primary-container/35';
  return 'bg-surface-container-high/80 text-text-muted border-border-subtle';
}

function ddhEscapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function ddhDemandStyle(score) {
  if (score >= 90) {
    return {
      stroke: '#FF6A00',
      fill: '#6C2BD9',
      fillOpacity: 0.33,
      weight: 2.5,
      radiusMul: 1.12,
    };
  }
  if (score >= 82) {
    return {
      stroke: '#B794F6',
      fill: '#6C2BD9',
      fillOpacity: 0.26,
      weight: 2,
      radiusMul: 1,
    };
  }
  if (score >= 72) {
    return {
      stroke: '#9B8EC4',
      fill: '#4a3485',
      fillOpacity: 0.22,
      weight: 1.75,
      radiusMul: 0.9,
    };
  }
  return {
    stroke: '#645C84',
    fill: '#3a2668',
    fillOpacity: 0.2,
    weight: 1.5,
    radiusMul: 0.82,
  };
}

function ddhPopupHtml(d) {
  const tier =
    d.score >= 90 ? 'Pic de demande' : d.score >= 82 ? 'Forte demande' : d.score >= 72 ? 'Demande modérée' : 'Demande basse';
  const tierMod =
    d.score >= 90 ? 'ddh-popup-tier--peak' : d.score >= 82 ? 'ddh-popup-tier--high' : 'ddh-popup-tier--soft';
  return `
    <div class="ddh-popup-card">
      <div class="ddh-popup-tier ${tierMod}">${ddhEscapeHtml(tier)}</div>
      <div class="ddh-popup-route">${ddhEscapeHtml(d.route)}</div>
      <div class="ddh-popup-meta">${ddhEscapeHtml(d.day)} · ${ddhEscapeHtml(d.hour)}</div>
      <div class="ddh-popup-score"><span>Score</span><strong>${d.score}</strong></div>
    </div>`;
}

function ddhDestroyMap() {
  if (window.__ddhDemandMap) {
    try {
      window.__ddhDemandMap.remove();
    } catch (e) {
      /* ignore */
    }
    window.__ddhDemandMap = null;
  }
}

window['onScreen_driver-demand-heatmap'] = async function () {
  ddhDestroyMap();

  const mapEl = document.getElementById('ddh-map');
  const listEl = document.getElementById('ddh-list');
  const countEl = document.getElementById('ddh-count');

  try {
    const raw = await VoyajiiAPI.getDemandHeatmap();
    const list = [...raw].sort((a, b) => (b.score || 0) - (a.score || 0));

    if (countEl) countEl.textContent = `${list.length} zones`;

    if (listEl) {
      listEl.innerHTML = list
        .map(
          (d, i) => `
      <div class="bg-bg-card rounded-xl border border-border-subtle p-md shadow-[0_4px_20px_rgba(108,43,217,0.06)] flex gap-md items-start">
        <div class="flex-shrink-0 min-w-[2.25rem] h-9 px-1 rounded-lg bg-primary-container/20 border border-primary-container/30 flex items-center justify-center font-label-bold text-primary-fixed-dim text-sm" style="font-family:var(--font-heading)">${i + 1}</div>
        <div class="min-w-0 flex-1">
          <div class="flex items-start justify-between gap-sm">
            <h3 class="font-label-bold text-label-bold text-white leading-tight" style="font-family:var(--font-heading)">${ddhEscapeHtml(d.route)}</h3>
            <span class="px-2 py-1 rounded-full border font-caption shrink-0 ${demandBadge(d.score)}">${d.score}</span>
          </div>
          <p class="font-body-md text-text-muted mt-xs flex items-center gap-1">
            <span class="material-symbols-outlined text-[14px] opacity-80">schedule</span>
            ${ddhEscapeHtml(d.day)} · ${ddhEscapeHtml(d.hour)}
          </p>
        </div>
      </div>
    `
        )
        .join('');
    }

    if (!mapEl || typeof L === 'undefined') {
      if (mapEl) {
        mapEl.innerHTML =
          '<div class="flex items-center justify-center h-full text-text-muted text-sm p-4 text-center font-body-md">Carte non chargée (Leaflet).</div>';
      }
      return;
    }

    mapEl.innerHTML = '';

    const map = L.map(mapEl, {
      zoomControl: true,
      attributionControl: true,
      zoomControlOptions: { position: 'topright' },
    });
    window.__ddhDemandMap = map;
    window.__voyajiiScreenCleanup = ddhDestroyMap;

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 19,
      className: 'ddh-tiles',
    }).addTo(map);

    const latLngBounds = L.latLngBounds([]);

    list.forEach((d) => {
      const lat = Number(d.lat);
      const lng = Number(d.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
      const sty = ddhDemandStyle(d.score || 0);
      const radiusM = (4200 + (d.score || 50) * 85) * sty.radiusMul;

      latLngBounds.extend([lat, lng]);

      L.circle([lat, lng], {
        radius: radiusM,
        stroke: true,
        color: sty.stroke,
        weight: sty.weight,
        opacity: 0.95,
        fillColor: sty.fill,
        fillOpacity: sty.fillOpacity,
      })
        .addTo(map)
        .bindPopup(ddhPopupHtml(d), { maxWidth: 260, className: 'ddh-map-popup', closeButton: true });
    });

    if (latLngBounds.isValid()) {
      if (latLngBounds.getNorthEast().equals(latLngBounds.getSouthWest())) {
        map.setView(latLngBounds.getCenter(), 8);
      } else {
        map.fitBounds(latLngBounds.pad(0.12), { padding: [36, 36], maxZoom: 9 });
      }
    } else {
      map.setView([36.75, 3.06], 6);
    }

    requestAnimationFrame(() => {
      setTimeout(() => map.invalidateSize(), 200);
    });
  } catch {
    ddhDestroyMap();
    if (countEl) countEl.textContent = '';
    if (listEl) {
      listEl.innerHTML = '<p class="text-status-error text-center py-8 font-body-md">Impossible de charger la carte de demande.</p>';
    }
    if (mapEl) {
      mapEl.innerHTML =
        '<div class="flex items-center justify-center h-full text-status-error text-sm p-4 text-center">Erreur de chargement.</div>';
    }
  }
};
