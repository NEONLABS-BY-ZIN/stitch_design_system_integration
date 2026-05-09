/* ============================================================
   VOYAJII APP STATE MANAGER
   ============================================================ */
const VoyajiiState = (function () {
  let state = {
    currentScreen: 'splash',
    previousScreen: null,
    user: null,
    role: null, // 'student' | 'driver'
    token: null,
    activeNav: 'home',
    selectedTrip: null,
    selectedSeat: null,
    searchParams: { departure: '', destination: '', date: '' },
    searchResults: [],
    activeReservation: null,
    notifications: [],
    chatMessages: [],
    reservations: [],
    driverTrips: [],
    selectedReservation: null,
    unreadNotifCount: 2,
    isOnline: true,
    pendingRating: null,
    theme: 'dark', // 'dark' | 'light'
    bookingDraft: null, // { tripId, seatNumber, price, trip }
    trackingTripId: null,
    activeDriverTripId: null,
    searchSort: null,
    searchOnlyAvailable: false,
    locale: 'fr',
  };

  const listeners = [];

  function get(key) {
    return key ? state[key] : { ...state };
  }

  function set(updates) {
    state = { ...state, ...updates };
    listeners.forEach(fn => fn(state));
  }

  function subscribe(fn) {
    listeners.push(fn);
    return () => listeners.splice(listeners.indexOf(fn), 1);
  }

  // Persist token & user to sessionStorage
  function loadSession() {
    try {
      const saved = JSON.parse(sessionStorage.getItem('voyajii_session') || 'null');
      if (saved) {
        state = { ...state, ...saved };
        // Apply theme class to app-shell on load
        if (state.theme) {
          document.addEventListener('DOMContentLoaded', () => {
             document.getElementById('app-shell')?.classList.add(`theme-${state.theme}`);
          });
        }
      }
    } catch(e) {}
  }

  function saveSession() {
    sessionStorage.setItem('voyajii_session', JSON.stringify({
      user: state.user, role: state.role, token: state.token, theme: state.theme
    }));
  }

  function clearSession() {
    sessionStorage.removeItem('voyajii_session');
    set({ user: null, role: null, token: null });
  }

  loadSession();
  return { get, set, subscribe, saveSession, clearSession };
})();
