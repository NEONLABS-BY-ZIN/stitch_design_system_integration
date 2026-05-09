// notifications.js — liste + marquer lu (mock)
VoyajiiRouter.register('notifications', () => {
  const nav = VoyajiiNav.forNotifications();
  const isDriver = VoyajiiState.get('role') === 'driver';
  return `
<div class="bg-bg-deep-indigo text-on-surface min-h-full flex flex-col font-body-md">
  <header class="sticky top-0 z-50 bg-bg-deep-indigo border-b border-[#3D2480] flex items-center justify-between px-container-padding h-16 shadow-[0_4px_20px_rgba(108,43,217,0.08)]">
    <button type="button" onclick="VoyajiiRouter.goBack()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
      <span class="material-symbols-outlined text-on-surface-variant">arrow_back</span>
    </button>
    <h1 class="font-h3 text-h3 text-on-surface">${isDriver ? 'Smart Notifications' : 'Notifications'}</h1>
    <button type="button" onclick="VoyajiiDrawer.open()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
      <span class="material-symbols-outlined text-on-surface-variant">menu</span>
    </button>
  </header>
  <main class="flex-1 px-container-padding py-md flex flex-col gap-sm pb-2">
    <div id="nf-list" class="flex flex-col gap-sm">
      <div class="flex justify-center py-12"><div class="w-8 h-8 border-2 border-primary-container border-t-transparent rounded-full animate-spin"></div></div>
    </div>
  </main>
  ${nav}
</div>`;
});

function nfCardFixed(n) {
  let iconWrap = 'bg-secondary-container/10 text-secondary-container';
  let ico = 'confirmation_number';
  if (n.type === 'alert') {
    iconWrap = 'bg-rating-yellow/10 text-rating-yellow';
    ico = 'warning';
  } else if (n.type === 'arrival') {
    iconWrap = 'bg-status-success/10 text-status-success';
    ico = 'check_circle';
  }
  const unread = !n.read;
  const border = unread ? 'border-l-4 border-l-primary-container' : 'border-l-4 border-l-transparent opacity-90';
  const dot = unread
    ? '<div class="absolute top-3 right-3 w-2.5 h-2.5 rounded-full bg-secondary-container"></div>'
    : '';
  const smartTag = VoyajiiState.get('role') === 'driver'
    ? `<span class="inline-block text-[10px] px-2 py-[2px] rounded-full border border-primary-container/30 text-primary-container mb-1">Smart</span>`
    : '';
  return `
<div class="relative bg-bg-card rounded-xl p-4 flex gap-4 items-start shadow-[0_4px_20px_rgba(108,43,217,0.1)] border border-border-subtle ${border} hover:opacity-95 transition-opacity cursor-pointer" role="button" onclick="window.nfOpen('${n.id}')">
  ${dot}
  <div class="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${iconWrap}">
    <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">${ico}</span>
  </div>
  <div class="flex-1 min-w-0 flex flex-col gap-1 pt-1">
    ${smartTag}
    <h3 class="font-label-bold text-label-bold text-on-surface truncate">${n.title}</h3>
    <p class="font-body-md text-body-md text-text-muted leading-relaxed">${n.body}</p>
    <span class="font-caption text-caption text-text-muted/60 mt-1">${n.time}</span>
  </div>
</div>`;
}

function nfResolveAction(n) {
  const role = VoyajiiState.get('role');
  if (n && n.action && n.action.screen) return n.action;
  if (role === 'driver') {
    if (n.type === 'alert') return { screen: 'driver-demand-heatmap' };
    return { screen: 'driver-home' };
  }
  if (n.type === 'arrival') {
    return { screen: 'gps-tracking', params: { tripId: n?.meta?.tripId || 'T001' } };
  }
  if (n.type === 'booking' && n?.meta?.tripId) {
    return { screen: 'trip-detail', params: { tripId: n.meta.tripId } };
  }
  return { screen: 'trip-history' };
}

window.nfOpen = async function (id) {
  try {
    await VoyajiiAPI.markNotificationRead(id);
    const userId = VoyajiiState.get('user')?.id;
    const list = await VoyajiiAPI.getNotifications(userId);
    const selected = (list || []).find((x) => x.id === id);
    const unread = (list || []).filter((x) => !x.read).length;
    VoyajiiState.set({ unreadNotifCount: unread });
    const action = nfResolveAction(selected || {});
    if (action && action.screen) {
      VoyajiiRouter.navigate(action.screen, action.params || {});
      return;
    }
    window['onScreen_notifications']();
  } catch {}
};

window['onScreen_notifications'] = async function () {
  const user = VoyajiiState.get('user');
  if (!user) {
    VoyajiiRouter.navigate('login', { role: 'student', tab: 'login' });
    return;
  }
  const el = document.getElementById('nf-list');
  try {
    const list = await VoyajiiAPI.getNotifications(user.id);
    const unread = list.filter((x) => !x.read).length;
    VoyajiiState.set({ unreadNotifCount: unread });
    if (el) {
      el.innerHTML = list.length
        ? list.map(nfCardFixed).join('')
        : '<p class="text-center text-text-muted py-10">Aucune notification.</p>';
    }
  } catch {
    if (el) el.innerHTML = '<p class="text-status-error text-center py-10">Erreur de chargement.</p>';
  }
};
