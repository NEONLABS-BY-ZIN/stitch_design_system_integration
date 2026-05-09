/* Shared bottom navigation — matches Voyajii spec (student 4 tabs, driver 3 tabs) */
const VoyajiiNav = (function () {
  function student(activeTab) {
    const n = VoyajiiState.get('unreadNotifCount') || 0;
    const tabs = [
      { key: 'home', screen: 'student-home', label: 'Accueil', icon: 'home' },
      { key: 'trips', screen: 'trip-history', label: 'Trajets', icon: 'directions_bus' },
      { key: 'notif', screen: 'notifications', label: 'Notifications', icon: 'notifications', badge: true },
      { key: 'profile', screen: 'student-profile', label: 'Profil', icon: 'person' },
    ];
    return `
<nav class="flex justify-around items-center w-full px-2 bg-[#1F1147] border-t border-[#2A1660] shadow-[0_-4px_20px_rgba(108,43,217,0.15)] h-[64px] sticky bottom-0 z-50 safe-pb">
  ${tabs.map((t) => {
    const on = activeTab === t.key;
    const cls = on ? 'text-[#6C2BD9] scale-110' : 'text-slate-400 opacity-70 hover:text-white';
    const fill = on ? 1 : 0;
    const badgeDot =
      t.badge && n > 0
        ? `<span class="absolute top-1 right-3 w-2 h-2 bg-secondary-container rounded-full"></span>`
        : '';
    return `
  <button onclick="VoyajiiRouter.navigate('${t.screen}')" class="flex flex-col items-center justify-center ${cls} transition-all w-16 relative">
    ${badgeDot}
    <span class="material-symbols-outlined mb-1" style="font-variation-settings: 'FILL' ${fill};">${t.icon}</span>
    <span class="text-[10px] font-bold uppercase tracking-wider font-label-bold">${t.label}</span>
  </button>`;
  }).join('')}
</nav>`;
  }

  function driver(activeTab) {
    const n = VoyajiiState.get('unreadNotifCount') || 0;
    const tabs = [
      { key: 'trips', screen: 'driver-home', label: 'Mes Trajets', icon: 'directions_bus' },
      { key: 'notif', screen: 'notifications', label: 'Notifications', icon: 'notifications', badge: true },
      { key: 'profile', screen: 'driver-profile', label: 'Profil', icon: 'person' },
    ];
    return `
<nav class="bg-[#1F1147] flex justify-around items-center px-2 h-16 border-t border-[#3D2480] shadow-[0_-4px_20px_rgba(108,43,217,0.1)] sticky bottom-0 z-50 safe-pb">
  ${tabs.map((t) => {
    const on = activeTab === t.key;
    const cls = on ? 'text-[#6C2BD9]' : 'text-indigo-400 opacity-80 hover:text-white';
    const fill = on ? 1 : 0;
    const badgeDot = t.badge && n > 0 ? `<span class="absolute top-0 right-4 h-2 w-2 rounded-full bg-secondary-container"></span>` : '';
    return `
  <button onclick="VoyajiiRouter.navigate('${t.screen}')" class="flex flex-col items-center justify-center ${cls} transition-colors active:scale-90 p-2 rounded-xl w-24 relative">
    ${badgeDot}
    <span class="material-symbols-outlined mb-1" style="font-variation-settings: 'FILL' ${fill};">${t.icon}</span>
    <span class="font-['League_Spartan'] font-bold text-[10px] uppercase">${t.label}</span>
  </button>`;
  }).join('')}
</nav>`;
  }

  /** Notifications screen: show student or driver nav based on role */
  function forNotifications() {
    return VoyajiiState.get('role') === 'driver' ? driver('notif') : student('notif');
  }

  return { student, driver, forNotifications };
})();
