/* ============================================================
   VOYAJII MOCK API LAYER
   (Simulates all REST endpoints with realistic mock data)
   ============================================================ */
const VoyajiiAPI = (function () {

  const BASE_URL = 'https://api.voyajii.dz/v1'; // real base URL when backend ready
  const DELAY = 600; // simulate network latency
  const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
  const OSRM_URL = 'https://router.project-osrm.org/route/v1/driving';
  const geoCache = {};
  const routeCache = {};

  const LS_ALERTS = 'voyajii_trip_alerts';
  const LS_FOLLOWED = 'voyajii_followed_drivers';
  const LS_EMERGENCY = 'voyajii_emergency_prefs';
  const LS_ALERT_HITS = 'voyajii_alert_hits';
  const LS_TRIP_THREAD = 'voyajii_trip_thread_msgs';
  const LS_INCIDENTS = 'voyajii_driver_incidents';
  const LS_WAITLIST = 'voyajii_trip_waitlist';

  function lsGet(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      if (v == null) return fallback;
      const parsed = JSON.parse(v);
      return parsed == null ? fallback : parsed;
    } catch {
      return fallback;
    }
  }
  function lsSet(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      /* ignore quota */
    }
  }

  function haversineKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  function timeToMinutes(s) {
    const parts = String(s || '0:0').split(':');
    const h = parseInt(parts[0], 10) || 0;
    const m = parseInt(parts[1], 10) || 0;
    return h * 60 + m;
  }
  function timeInWindow(departureTime, from, to) {
    const x = timeToMinutes(departureTime);
    return x >= timeToMinutes(from) && x <= timeToMinutes(to);
  }
  function strRouteMatch(hay, needle) {
    if (!needle || !hay) return false;
    const h = hay.toLowerCase();
    const n = needle.toLowerCase().trim();
    if (n.length < 2) return false;
    return h.includes(n) || n.includes(h.slice(0, Math.min(8, h.length)));
  }
  function tripMatchesSavedAlert(trip, alert) {
    if (!strRouteMatch(trip.departure || '', alert.departure || '')) return false;
    if (!strRouteMatch(trip.destination || '', alert.destination || '')) return false;
    if (alert.vehicleType && alert.vehicleType !== 'all') {
      if ((trip.vehicleType || 'bus') !== alert.vehicleType) return false;
    }
    if (alert.dayOfWeek != null && alert.dayOfWeek !== '' && trip.date) {
      const dow = new Date(trip.date + 'T12:00:00').getDay();
      if (dow !== Number(alert.dayOfWeek)) return false;
    }
    return timeInWindow(trip.departureTime || '12:00', alert.timeFrom || '00:00', alert.timeTo || '23:59');
  }

  function allTripsForAlertScan() {
    const list = MOCK_TRIPS.filter((t) => t.status === 'available' || t.status === 'full').map((t) => ({ ...t }));
    MOCK_DRIVER_TRIPS.forEach((t) => {
      const st = (t.status || '').toLowerCase();
      if (st !== 'upcoming' && st !== 'à venir') return;
      list.push({
        id: t.id,
        departure: t.departure,
        destination: t.destination,
        date: t.date,
        departureTime: t.departureTime,
        vehicleType: t.vehicleType || 'bus',
        university: t.university,
        driver: MOCK_USERS['driver@voyajii.dz'],
        status: 'available',
      });
    });
    return list;
  }

  function refreshTripAlertHits() {
    const alerts = getTripAlerts();
    if (!alerts.length) return;
    const trips = allTripsForAlertScan();
    const hits = lsGet(LS_ALERT_HITS, []);
    const keys = new Set(hits.map((h) => h.key));
    alerts.forEach((alert) => {
      trips.forEach((trip) => {
        if (!tripMatchesSavedAlert(trip, alert)) return;
        const key = `${alert.id}__${trip.id}__${trip.date || ''}`;
        if (keys.has(key)) return;
        keys.add(key);
        hits.unshift({
          key,
          title: 'Alerte trajet',
          body: `${trip.departure} → ${trip.destination} · ${trip.departureTime} (${trip.date || ''})`,
          at: new Date().toISOString(),
        });
      });
    });
    lsSet(LS_ALERT_HITS, hits.slice(0, 40));
  }

  function formatNotifTime(iso) {
    try {
      const d = new Date(iso);
      const diff = (Date.now() - d.getTime()) / 60000;
      if (diff < 2) return "à l'instant";
      if (diff < 60) return `il y a ${Math.floor(diff)} min`;
      return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    } catch {
      return '';
    }
  }

  function getTripAlerts() {
    const arr = lsGet(LS_ALERTS, []);
    return Array.isArray(arr) ? arr : [];
  }
  function saveTripAlert(payload) {
    const alerts = getTripAlerts();
    const row = {
      id: 'A' + Date.now(),
      departure: (payload.departure || '').trim(),
      destination: (payload.destination || '').trim(),
      dayOfWeek: payload.dayOfWeek === '' || payload.dayOfWeek == null ? null : Number(payload.dayOfWeek),
      timeFrom: payload.timeFrom || '05:00',
      timeTo: payload.timeTo || '22:00',
      vehicleType: payload.vehicleType || 'all',
      createdAt: new Date().toISOString(),
    };
    alerts.unshift(row);
    lsSet(LS_ALERTS, alerts.slice(0, 40));
    return row;
  }
  function removeTripAlert(id) {
    lsSet(
      LS_ALERTS,
      getTripAlerts().filter((a) => a.id !== id)
    );
  }

  function getFollowedDrivers() {
    const arr = lsGet(LS_FOLLOWED, []);
    return Array.isArray(arr) ? arr : [];
  }
  function addFollowedDriver(driver) {
    if (!driver || !driver.id) return null;
    const list = getFollowedDrivers().filter((x) => x.id !== driver.id);
    list.unshift({
      id: driver.id,
      name: driver.name || 'Chauffeur',
      rating: driver.rating,
      reviews: driver.reviews,
      punctualityPct: driver.punctualityPct != null ? driver.punctualityPct : 87 + Math.floor(Math.random() * 12),
      followedAt: new Date().toISOString(),
    });
    lsSet(LS_FOLLOWED, list.slice(0, 40));
    return list[0];
  }
  function removeFollowedDriver(driverId) {
    lsSet(
      LS_FOLLOWED,
      getFollowedDrivers().filter((x) => x.id !== driverId)
    );
  }

  function getEmergencyPrefs() {
    const d = lsGet(LS_EMERGENCY, {}) || {};
    const nz = (v, fallback) => (v != null && String(v).trim() !== '' ? String(v).trim() : fallback);
    return {
      police: nz(d.police, '17'),
      ambulance: nz(d.ambulance, '14'),
      fire: nz(d.fire, '14'),
      trusted: d.trusted != null ? String(d.trusted).trim() : '',
    };
  }
  function saveEmergencyPrefs(data) {
    const cur = getEmergencyPrefs();
    lsSet(LS_EMERGENCY, { ...cur, ...data });
    return getEmergencyPrefs();
  }

  const delay = (ms) => new Promise(r => setTimeout(r, ms));

  /** Max 3 retries for transient failures (spec) */
  async function withRetry(fn, maxRetries = 3) {
    let lastErr;
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await fn();
      } catch (e) {
        lastErr = e;
        await delay(300 * (i + 1));
      }
    }
    throw lastErr;
  }

  async function validateToken(token) {
    return withRetry(async () => {
      await delay(150);
      return !!(token && String(token).startsWith('jwt_mock_'));
    });
  }

  async function listAvailableTrips(opts = {}) {
    return withRetry(async () => {
      await delay(DELAY);
      const lim = opts.limit != null ? opts.limit : 10;
      let list = MOCK_TRIPS.filter((t) => t.status === 'available' || t.status === 'full');
      if (opts.vehicleType && opts.vehicleType !== 'all') {
        list = list.filter((t) => t.vehicleType === opts.vehicleType);
      }
      return list.slice(0, lim);
    });
  }

  async function getDriverTripPassengers(tripId) {
    return withRetry(async () => {
      await delay(300);
      const trip = MOCK_DRIVER_TRIPS.find((t) => t.id === tripId);
      return trip?.passengers || [];
    });
  }

  function routeKey(from, to) {
    return `${String(from || '').toLowerCase()}__${String(to || '').toLowerCase()}`;
  }

  function roundTo50(amount) {
    return Math.round(amount / 50) * 50;
  }

  function estimateRealisticPrice(vehicleType, distanceKm, fallbackPrice) {
    if (distanceKm == null || Number.isNaN(distanceKm)) return fallbackPrice;
    if (vehicleType === 'taxi7') {
      const raw = 220 + distanceKm * 32;
      return Math.max(600, Math.min(5000, roundTo50(raw)));
    }
    const raw = 180 + distanceKm * 14;
    return Math.max(400, Math.min(3500, roundTo50(raw)));
  }

  async function geocodePlace(query) {
    const q = `${query}, Algérie`;
    if (geoCache[q]) return geoCache[q];
    const url = `${NOMINATIM_URL}?format=json&limit=1&q=${encodeURIComponent(q)}`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error('Geocode failed');
    const list = await res.json();
    const first = list && list[0];
    if (!first) throw new Error('Geocode empty');
    const point = { lat: Number(first.lat), lng: Number(first.lon), name: first.display_name };
    geoCache[q] = point;
    return point;
  }

  async function getRouteMeta(from, to) {
    const key = routeKey(from, to);
    if (routeCache[key]) return routeCache[key];
    try {
      const a = await geocodePlace(from);
      const b = await geocodePlace(to);
      const url = `${OSRM_URL}/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson`;
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error('Route failed');
      const data = await res.json();
      const route = data && data.routes && data.routes[0];
      if (!route) throw new Error('Route empty');
      const out = {
        distanceKm: Number((route.distance / 1000).toFixed(1)),
        durationMin: Math.round(route.duration / 60),
        geometry: route.geometry,
        from: a,
        to: b,
      };
      routeCache[key] = out;
      return out;
    } catch {
      const fallback = { distanceKm: null, durationMin: null, geometry: null, from: null, to: null };
      routeCache[key] = fallback;
      return fallback;
    }
  }

  async function enrichTripWithRouteMeta(trip) {
    const meta = await getRouteMeta(trip.departure, trip.destination);
    const realisticPrice = estimateRealisticPrice(trip.vehicleType, meta.distanceKm, trip.price);
    return { ...trip, routeMeta: meta, price: realisticPrice };
  }

  async function enrichTripsWithRouteMeta(trips) {
    return Promise.all((trips || []).map((t) => enrichTripWithRouteMeta(t)));
  }

  // ---- Mock Data ----
  const WILAYAS = [
    'Alger','Oran','Constantine','Annaba','Blida','Batna','Sétif','Sidi Bel Abbès',
    'Biskra','Tébessa','El Oued','Skikda','Béjaïa','Tlemcen','Tiaret','Boumerdès',
    'Jijel','Médéa','Msila','Mostaganem','Chlef','Laghouat','Ouargla','Bordj Bou Arréridj',
    'Souk Ahras','Khenchela','Guelma','Ain Témouchent','Relizane','Tissemsilt'
  ];

  const UNIVERSITIES = [
    'USTHB Bab Ezzouar','USTO Oran','Université Mentouri Constantine',
    'Université Badji Mokhtar Annaba','SAAD Dahleb Blida','Université El Hadj Lakhdar Batna',
    'Université Ferhat Abbas Sétif','ESI Alger','ENPO Oran','ENS Kouba',
    'Université Aboubakr Belkaid Tlemcen','Université Ibn Khaldoun Tiaret',
    'Université A. Mira Béjaïa','Université Yahia Fares Médéa','ENSH Blida'
  ];

  const MOCK_TRIPS = [
    {
      id:'T001', departure:'Alger (USTHB)', destination:'Oran', university:'USTO Oran',
      date:'2026-05-08', departureTime:'06:30', arrivalTime:'12:00', duration:'5h30',
      price:1200, availableSeats:8, totalSeats:45, status:'available', vehicleType:'bus',
      driver:{ id:'D001', name:'Karim Mansouri', rating:4.7, reviews:128 },
      seats: Array.from({length:45}, (_,i) => ({
        number: i+1,
        status: [4,5,10,11,12,22,23,30,31].includes(i+1) ? 'taken' : 'available'
      }))
    },
    {
      id:'T002', departure:'Alger (Gare)', destination:'Constantine', university:'Université Mentouri Constantine',
      date:'2026-05-08', departureTime:'07:00', arrivalTime:'13:30', duration:'6h30',
      price:1500, availableSeats:3, totalSeats:45, status:'available', vehicleType:'bus',
      driver:{ id:'D002', name:'Ahmed Bouzid', rating:4.5, reviews:89 },
      seats: Array.from({length:45}, (_,i) => ({
        number: i+1,
        status: [1,2,3,4,5,6,7,8,9,10,15,16,17,25,26,33,34,35,40,41,42].includes(i+1) ? 'taken' : 'available'
      }))
    },
    {
      id:'T003', departure:'Alger (Gare)', destination:'Béjaïa', university:'Université A. Mira Béjaïa',
      date:'2026-05-09', departureTime:'08:00', arrivalTime:'12:30', duration:'4h30',
      price:900, availableSeats:15, totalSeats:45, status:'available', vehicleType:'bus',
      driver:{ id:'D003', name:'Sofiane Hamdi', rating:4.8, reviews:214 },
      seats: Array.from({length:45}, (_,i) => ({
        number: i+1,
        status: [2,7,13,19,20].includes(i+1) ? 'taken' : 'available'
      }))
    },
    {
      id:'T004', departure:'Oran', destination:'Alger (USTHB)', university:'USTHB Bab Ezzouar',
      date:'2026-05-09', departureTime:'05:30', arrivalTime:'11:00', duration:'5h30',
      price:1200, availableSeats:0, totalSeats:45, status:'full', vehicleType:'bus',
      driver:{ id:'D001', name:'Karim Mansouri', rating:4.7, reviews:128 },
      seats: Array.from({length:45}, (_,i) => ({ number:i+1, status:'taken' }))
    },
    {
      id:'T005', departure:'Batna', destination:'Alger (USTHB)', university:'USTHB Bab Ezzouar',
      date:'2026-05-10', departureTime:'05:00', arrivalTime:'11:00', duration:'6h00',
      price:1000, availableSeats:22, totalSeats:45, status:'available', vehicleType:'bus',
      driver:{ id:'D004', name:'Youssef Merakchi', rating:4.3, reviews:67 },
      seats: Array.from({length:45}, (_,i) => ({
        number: i+1,
        status: [1,2,3,5,7,9,11].includes(i+1) ? 'taken' : 'available'
      }))
    },
    {
      id:'T007', departure:'Blida', destination:'Alger (USTHB)', university:'USTHB Bab Ezzouar',
      date:'2026-05-10', departureTime:'07:30', arrivalTime:'08:45', duration:'1h15',
      price:600, availableSeats:3, totalSeats:7, status:'available', vehicleType:'taxi7',
      driver:{ id:'D001', name:'Karim Mansouri', rating:4.7, reviews:128 },
      seats: Array.from({length:7}, (_,i) => ({
        number: i+1,
        status: [1,2,4,5].includes(i+1) ? 'taken' : 'available'
      }))
    }
  ];

  const MOCK_USERS = {
    'karim@etu.dz': { id:'U001', email:'karim@etu.dz', firstName:'Karim', lastName:'Benali',
      phone:'0554321098', university:'USTHB Bab Ezzouar', wilaya:'Alger', verified:true, role:'student' },
    'driver@voyajii.dz': { id:'D001', email:'driver@voyajii.dz', firstName:'Karim', lastName:'Mansouri',
      phone:'0661234567', licenseNumber:'16-12345-01', role:'driver', vehicleType:'Taxi 7 places', vehicle:'Hyundai H1',
      verifications: {
        phoneVerified: true,
        vehicleVerified: true,
        carteGrise: 'verified',
        assurance: 'verified',
      },
    }
  };

  const MOCK_RESERVATIONS = [
    { id:'R001', tripId:'T001', userId:'U001', seatNumber:7, status:'upcoming',
      paidAt:'2026-05-05T10:30:00Z', price:1380, paymentMethod:'CIB',
      trip:{ departure:'Alger (USTHB)', destination:'Oran', date:'2026-05-08', departureTime:'06:30' }},
    { id:'R002', tripId:'T002', userId:'U001', seatNumber:18, status:'completed',
      paidAt:'2026-04-20T09:00:00Z', price:1725, paymentMethod:'Dahabia',
      trip:{ departure:'Alger (Gare)', destination:'Constantine', date:'2026-04-21', departureTime:'07:00' }},
    { id:'R003', tripId:'T003', userId:'U001', seatNumber:3, status:'cancelled',
      paidAt:'2026-04-10T14:20:00Z', price:1035, paymentMethod:'CIB',
      trip:{ departure:'Alger (Gare)', destination:'Béjaïa', date:'2026-04-15', departureTime:'08:00' }}
  ];

  const MOCK_NOTIFICATIONS = [
    {
      id:'N001', type:'booking', title:'Réservation confirmée', body:'Votre trajet Alger → Oran est confirmé. Place N°7.', time:'il y a 2h', read:false,
      action: { screen: 'trip-history' },
    },
    {
      id:'N002', type:'alert', title:'Rappel départ', body:'Votre bus part demain à 06:30. Soyez à l\'arrêt 15 min avant.', time:'il y a 1j', read:false,
      action: { screen: 'trip-history' },
    },
    {
      id:'N003', type:'arrival', title:'Bus bientôt arrivé', body:'Votre bus est à 10 minutes de la destination.', time:'il y a 3j', read:true,
      action: { screen: 'gps-tracking', params: { tripId: 'T001' } },
    },
    {
      id:'N004', type:'booking', title:'Nouvelle réservation', body:'Un étudiant a réservé sur votre trajet Alger → Oran.', time:'il y a 4j', read:true,
      action: { screen: 'driver-trip-detail', params: { tripId: 'T001' } },
    }
  ];

  const MOCK_CHAT_MESSAGES = [
    { id:'M001', from:'admin', text:'Bonjour ! Comment puis-je vous aider ?', time:'10:30', date:'Aujourd\'hui' },
    { id:'M002', from:'user', text:'Bonjour, j\'ai une question sur mon remboursement.', time:'10:32', date:'Aujourd\'hui' },
    { id:'M003', from:'admin', text:'Bien sûr ! Quel est votre numéro de réservation ?', time:'10:33', date:'Aujourd\'hui' },
    { id:'M004', from:'user', text:'C\'est la réservation R002.', time:'10:35', date:'Aujourd\'hui' },
    { id:'M005', from:'admin', text:'Je vérifie ça pour vous, un instant s\'il vous plaît.', time:'10:36', date:'Aujourd\'hui' }
  ];

  const MOCK_DRIVER_TRIPS = [
    { id:'T001', departure:'Alger (USTHB)', destination:'Oran', university:'USTO Oran',
      date:'2026-05-08', departureTime:'06:30', reservedPassengers:6, totalSeats:7, status:'upcoming',
      passengers: [
        { id:'U001', name:'Karim Benali', phone:'0554321098', departurePoint:'USTHB', initials:'KB' },
        { id:'U002', name:'Amina Bouakel', phone:'0661234567', departurePoint:'Gare Routière', initials:'AB' },
        { id:'U003', name:'Youcef Mazouz', phone:'0770123456', departurePoint:'USTHB', initials:'YM' },
        { id:'U004', name:'Sara Khelifi', phone:'0550987654', departurePoint:'Place du 1er Mai', initials:'SK' },
        { id:'U005', name:'Riad Amrani', phone:'0666543210', departurePoint:'USTHB', initials:'RA' },
        { id:'U006', name:'Lina Saadi', phone:'0555001122', departurePoint:'Bab Ezzouar', initials:'LS' },
      ]
    },
    { id:'T006', departure:'Alger (Gare)', destination:'Blida', university:'SAAD Dahleb Blida',
      date:'2026-05-07', departureTime:'14:00', reservedPassengers:28, totalSeats:45, status:'completed',
      passengers: []
    }
  ];

  /** Demand hotspots: origin / corridor centroid (Algérie), score 58–94 — demo data */
  const MOCK_DEMAND_HEATMAP = [
    { route: 'Alger (USTHB) → Oran', day: 'Lundi', hour: '06:15', score: 94, lat: 36.734, lng: 3.086 },
    { route: 'Alger Centre → Constantine', day: 'Lundi', hour: '06:45', score: 91, lat: 36.768, lng: 3.042 },
    { route: 'Tizi Ouzou → Alger', day: 'Lundi', hour: '05:45', score: 89, lat: 36.7118, lng: 4.0459 },
    { route: 'Blida → Alger Bab Ezzouar', day: 'Mardi', hour: '07:30', score: 87, lat: 36.4701, lng: 2.8277 },
    { route: 'Batna → Alger', day: 'Mardi', hour: '05:15', score: 86, lat: 35.5559, lng: 6.1747 },
    { route: 'Sétif → Alger', day: 'Mercredi', hour: '05:30', score: 84, lat: 36.1911, lng: 5.4137 },
    { route: 'Constantine → Alger', day: 'Mercredi', hour: '06:30', score: 83, lat: 36.365, lng: 6.1747 },
    { route: 'Oran → Alger', day: 'Jeudi', hour: '14:30', score: 81, lat: 35.6969, lng: -0.6331 },
    { route: 'Béjaïa → Alger', day: 'Mercredi', hour: '07:00', score: 79, lat: 36.7512, lng: 5.0643 },
    { route: 'Mostaganem → Oran', day: 'Vendredi', hour: '07:15', score: 78, lat: 35.9312, lng: 0.0892 },
    { route: 'Skikda → Alger', day: 'Jeudi', hour: '06:00', score: 76, lat: 36.8762, lng: 6.9087 },
    { route: 'Annaba → Constantine', day: 'Jeudi', hour: '08:00', score: 75, lat: 36.9, lng: 7.7667 },
    { route: 'Médéa → Alger', day: 'Lundi', hour: '06:00', score: 73, lat: 36.2675, lng: 2.75 },
    { route: 'Tipaza → Alger', day: 'Mardi', hour: '06:30', score: 72, lat: 36.5892, lng: 2.4489 },
    { route: 'Djelfa → Alger', day: 'Dimanche', hour: '05:00', score: 68, lat: 34.6726, lng: 3.263 },
    { route: 'Alger → Blida', day: 'Samedi', hour: '08:30', score: 71, lat: 36.745, lng: 3.072 },
    { route: 'Ouargla → Alger', day: 'Dimanche', hour: '04:30', score: 62, lat: 31.9526, lng: 5.325 },
    { route: 'Biskra → Alger', day: 'Mercredi', hour: '04:45', score: 58, lat: 34.8506, lng: 5.7281 },
    { route: 'Béchar → Oran', day: 'Vendredi', hour: '05:30', score: 55, lat: 31.6167, lng: -2.2167 },
    { route: 'Jijel → Alger', day: 'Samedi', hour: '06:45', score: 80, lat: 36.8211, lng: 5.7636 },
    { route: 'El Bayadh → Alger', day: 'Lundi', hour: '04:00', score: 52, lat: 33.6833, lng: 1.0167 },
  ];

  const MOCK_DRIVER_SMART_NOTIFS = [
    {
      id: 'DN001', type: 'alert', title: 'Forte demande maintenant', body: 'Zone Alger Centre: +28 étudiants recherchent un départ < 30 min.', time: 'à l’instant', read: false,
      action: { screen: 'driver-demand-heatmap' },
    },
    {
      id: 'DN002', type: 'booking', title: 'Trajet presque complet', body: 'Alger → Oran: 6/7 places réservées.', time: 'il y a 12 min', read: false,
      action: { screen: 'driver-trip-detail', params: { tripId: 'T001' } },
    },
    {
      id: 'DN003', type: 'arrival', title: 'Étudiants en attente', body: '3 étudiants attendent au point USTHB Porte Ouest.', time: 'il y a 28 min', read: true,
      action: { screen: 'driver-trip-detail', params: { tripId: 'T001' } },
    },
  ];

  const MOCK_DRIVER_EARNINGS = {
    today: 8200,
    week: 39250,
    month: 148900,
    currency: 'DZD',
    lastPayout: { amount: 24500, date: '2026-05-06' },
    occupancyRateWeek: 0.78,
    completedTripsWeek: 9,
  };

  // ---- API Methods ----
  async function login(identifier, password, role) {
    await delay(DELAY);
    const user = MOCK_USERS[identifier] || Object.values(MOCK_USERS).find(u => u.phone === identifier);
    if (!user) throw new Error('Identifiants incorrects. Vérifiez votre email ou téléphone.');
    if (password !== 'voyajii2026') throw new Error('Mot de passe incorrect.');
    if (role && user.role !== role) throw new Error(`Ce compte n'est pas un compte ${role === 'driver' ? 'chauffeur' : 'étudiant'}.`);
    const token = 'jwt_mock_' + Date.now();
    return { user, token };
  }

  async function register(data) {
    await delay(DELAY * 2);
    const parts = (data.fullName || '').trim().split(/\s+/);
    const newUser = {
      id: 'U_' + Date.now(),
      firstName: parts[0] || 'Étudiant',
      lastName: parts.slice(1).join(' ') || '',
      email: data.email,
      phone: data.phone,
      university: data.university,
      wilaya: data.wilaya,
      verified: false,
      role: 'student',
    };
    return { user: newUser, token: 'jwt_mock_' + Date.now() };
  }

  async function getWilayas() {
    await delay(200);
    return WILAYAS;
  }

  async function getUniversities() {
    await delay(200);
    return UNIVERSITIES;
  }

  async function searchTrips(params = {}) {
    return withRetry(async () => {
      await delay(DELAY);
      let results = MOCK_TRIPS.filter((t) => t.status !== 'cancelled');
      if (params.departure) {
        const d = params.departure.toLowerCase();
        results = results.filter(
          (t) =>
            t.departure.toLowerCase().includes(d) ||
            (t.university && t.university.toLowerCase().includes(d))
        );
      }
      if (params.destination) {
        const d = params.destination.toLowerCase();
        results = results.filter((t) => t.destination.toLowerCase().includes(d));
      }
      if (params.departure && params.destination) {
        const a = params.departure.toLowerCase();
        const b = params.destination.toLowerCase();
        results = MOCK_TRIPS.filter(
          (t) =>
            t.status !== 'cancelled' &&
            (t.departure.toLowerCase().includes(a) || (t.university && t.university.toLowerCase().includes(a))) &&
            t.destination.toLowerCase().includes(b)
        );
      }
      if (params.date) {
        results = results.filter((t) => t.date === params.date);
      }
      if (params.onlyAvailable) {
        results = results.filter((t) => t.availableSeats > 0);
      }
      if (params.vehicleType) {
        results = results.filter((t) => t.vehicleType === params.vehicleType);
      }
      if (params.sort === 'time') {
        results = [...results].sort((x, y) => x.departureTime.localeCompare(y.departureTime));
      } else if (params.sort === 'price_asc') {
        results = [...results].sort((x, y) => x.price - y.price);
      } else if (params.sort === 'price_desc') {
        results = [...results].sort((x, y) => y.price - x.price);
      }
      if (!results.length) {
        results = MOCK_TRIPS.filter((t) => t.status === 'available' || t.status === 'full').slice(0, 4);
      }
      return results;
    });
  }

  async function getTrip(tripId) {
    await delay(DELAY);
    const trip = MOCK_TRIPS.find(t => t.id === tripId) || MOCK_TRIPS[0];
    return enrichTripWithRouteMeta(trip);
  }

  async function getTripLocation(tripId, opts) {
    await delay(300);
    const lat = 36.737232 + (Math.random() - 0.5) * 0.05;
    const lng = 3.086472 + (Math.random() - 0.5) * 0.05;
    let etaPickupMin = null;
    let kmToPickup = null;
    const plat = opts && opts.pickupLat;
    const plng = opts && opts.pickupLng;
    if (plat != null && plng != null && Number.isFinite(plat) && Number.isFinite(plng)) {
      kmToPickup = Number(haversineKm(lat, lng, plat, plng).toFixed(1));
      etaPickupMin = Math.max(3, Math.min(240, Math.round((kmToPickup / 38) * 60)));
    }
    return {
      lat,
      lng,
      speed: 72,
      eta: '2h15',
      etaPickupMin,
      kmToPickup,
    };
  }

  async function createReservation(data) {
    return withRetry(async () => {
      await delay(DELAY * 1.5);
      const trip = await getTrip(data.tripId);
      const seatList =
        Array.isArray(data.seatNumbers) && data.seatNumbers.length
          ? [...new Set(data.seatNumbers)]
          : [data.seatNumber].filter(Boolean);
      if (!seatList.length) throw new Error('Choisissez au moins une place.');
      const raw = MOCK_TRIPS.find((t) => t.id === data.tripId);
      const seatArr = raw && raw.seats ? raw.seats : trip.seats;
      for (const sn of seatList) {
        const seat = seatArr && seatArr.find((s) => s.number === sn);
        if (!seat || seat.status === 'taken') throw new Error(`Place ${sn} indisponible.`);
      }
      const unitPrice = trip.price;
      const totalTTC = unitPrice * seatList.length;
      seatList.forEach((sn) => {
        const seat = seatArr.find((s) => s.number === sn);
        if (seat) seat.status = 'taken';
      });
      if (raw && raw.availableSeats != null) {
        raw.availableSeats = Math.max(0, raw.availableSeats - seatList.length);
      }
      const inviteTok = 'g' + Date.now().toString(36);
      const reservation = {
        id: 'R' + Date.now(),
        tripId: data.tripId,
        seatNumber: seatList[0],
        seatNumbers: seatList,
        paymentMethod: data.paymentMethod,
        status: 'upcoming',
        paidAt: new Date().toISOString(),
        price: totalTTC,
        reference: 'VJ-' + String(Math.floor(Math.random() * 90000 + 10000)) + '-DZ',
        groupInviteToken: inviteTok,
        trip: {
          departure: trip.departure,
          destination: trip.destination,
          date: trip.date,
          departureTime: trip.departureTime,
        },
      };
      MOCK_RESERVATIONS.unshift({
        id: reservation.id,
        tripId: reservation.tripId,
        userId: data.userId || 'U001',
        seatNumber: reservation.seatNumber,
        seatNumbers: seatList,
        status: 'upcoming',
        paidAt: reservation.paidAt,
        price: reservation.price,
        paymentMethod: data.paymentMethod,
        trip: reservation.trip,
        groupInviteToken: inviteTok,
      });
      return reservation;
    });
  }

  async function getReservations(userId) {
    await delay(DELAY);
    if (userId) return MOCK_RESERVATIONS.filter((r) => r.userId === userId);
    return MOCK_RESERVATIONS;
  }

  async function getReservation(reservationId) {
    await delay(DELAY);
    const r = MOCK_RESERVATIONS.find((x) => x.id === reservationId) || MOCK_RESERVATIONS[0];
    const seatNumbers = r.seatNumbers || (r.seatNumber ? [r.seatNumber] : []);
    return {
      ...r,
      seatNumbers,
      reference: r.reference || 'VJ-' + String(r.id).replace(/\D/g, '').slice(-6) + '-DZ',
    };
  }

  function promoteWaitlistAfterSeatsFreed(tripId, seatCount) {
    const n = Math.max(0, Math.floor(Number(seatCount) || 0));
    if (!n || !tripId) return;
    const w = lsGet(LS_WAITLIST, {});
    const arr = Array.isArray(w[tripId]) ? [...w[tripId]] : [];
    let freed = 0;
    while (freed < n && arr.length) {
      const next = arr.shift();
      MOCK_NOTIFICATIONS.unshift({
        id: 'WL' + Date.now() + '-' + freed,
        type: 'booking',
        title: 'Une place s’est libérée',
        body: 'Un passager a annulé. Ouvrez le trajet et réservez avant que la place soit reprise.',
        time: 'à l’instant',
        read: false,
        action: { screen: 'trip-detail', params: { tripId } },
        meta: { userId: next.userId, tripId },
      });
      freed++;
    }
    w[tripId] = arr;
    lsSet(LS_WAITLIST, w);
  }

  async function cancelReservation(reservationId) {
    await delay(DELAY);
    const r = MOCK_RESERVATIONS.find((x) => x.id === reservationId);
    if (!r) throw new Error('Réservation introuvable.');
    if (r.status === 'cancelled') return { success: true, message: 'Déjà annulée.' };
    const tripId = r.tripId;
    const seatNumbers =
      r.seatNumbers && r.seatNumbers.length
        ? [...new Set(r.seatNumbers)]
        : r.seatNumber != null
          ? [r.seatNumber]
          : [];
    const raw = MOCK_TRIPS.find((t) => t.id === tripId);
    if (raw && raw.seats && seatNumbers.length) {
      seatNumbers.forEach((sn) => {
        const seat = raw.seats.find((s) => s.number === sn);
        if (seat && seat.status === 'taken') seat.status = 'available';
      });
      if (raw.availableSeats != null) {
        raw.availableSeats = Math.min(
          raw.totalSeats != null ? raw.totalSeats : 999,
          (raw.availableSeats || 0) + seatNumbers.length
        );
      }
      const takenLeft = raw.seats.filter((s) => s.status === 'taken').length;
      if (raw.totalSeats != null && takenLeft < raw.totalSeats && raw.status === 'full') {
        raw.status = 'available';
      }
    }
    r.status = 'cancelled';
    promoteWaitlistAfterSeatsFreed(tripId, seatNumbers.length);
    return { success: true, message: 'Réservation annulée avec succès.' };
  }

  function tripThreadRead() {
    return lsGet(LS_TRIP_THREAD, {});
  }
  function tripThreadWrite(map) {
    lsSet(LS_TRIP_THREAD, map);
  }

  async function seedTripThreadIfEmpty(tripId) {
    await delay(80);
    const map = tripThreadRead();
    if ((map[tripId] || []).length) return;
    const trip = MOCK_DRIVER_TRIPS.find((t) => t.id === tripId);
    const passengers = trip?.passengers || [];
    const hint = passengers.length
      ? `Canal trajet · ${passengers.length} passager(s). Retards et points de prise en charge : écrivez ici.`
      : 'Canal trajet · messages courts (retard, lieu exact de prise en charge).';
    map[tripId] = [
      {
        id: 'seed-' + tripId,
        tripId,
        atIso: new Date().toISOString(),
        role: 'system',
        senderLabel: 'Voyajii',
        text: hint,
      },
    ];
    tripThreadWrite(map);
  }

  async function getTripThreadMessages(tripId) {
    await delay(200);
    const map = tripThreadRead();
    const list = map[tripId] || [];
    return [...list].sort((a, b) => String(a.atIso).localeCompare(String(b.atIso)));
  }

  async function postTripThreadMessage(tripId, payload) {
    await delay(250);
    const text = String(payload && payload.text != null ? payload.text : '').trim();
    if (!text) throw new Error('Message vide.');
    const role = payload.role === 'driver' ? 'driver' : payload.role === 'system' ? 'system' : 'passenger';
    const map = tripThreadRead();
    const arr = map[tripId] || [];
    const msg = {
      id: 'tm' + Date.now(),
      tripId,
      atIso: new Date().toISOString(),
      role,
      senderLabel:
        payload.senderLabel ||
        (role === 'driver' ? 'Chauffeur' : role === 'system' ? 'Système' : 'Passager'),
      text,
    };
    arr.push(msg);
    map[tripId] = arr;
    tripThreadWrite(map);
    return msg;
  }

  async function reportIncident(payload) {
    await delay(200);
    const list = lsGet(LS_INCIDENTS, []);
    const entry = {
      id: 'inc-' + Date.now(),
      atIso: new Date().toISOString(),
      tripId: payload && payload.tripId != null ? payload.tripId : null,
      category: String((payload && payload.category) || 'autre'),
      note: String((payload && payload.note) || '').slice(0, 2000),
      reporterRole: typeof VoyajiiState !== 'undefined' ? VoyajiiState.get('role') || 'unknown' : 'unknown',
    };
    list.unshift(entry);
    lsSet(LS_INCIDENTS, list.slice(0, 200));
    return entry;
  }

  async function getIncidentLog() {
    await delay(120);
    return lsGet(LS_INCIDENTS, []);
  }

  async function getTripWaitlist(tripId) {
    await delay(150);
    const w = lsGet(LS_WAITLIST, {});
    const arr = w[tripId] || [];
    return arr.map((x, i) => ({ ...x, position: i + 1 }));
  }

  async function joinTripWaitlist(tripId, userId, displayName) {
    await delay(250);
    const w = lsGet(LS_WAITLIST, {});
    const arr = [...(w[tripId] || [])];
    const exists = arr.findIndex((x) => x.userId === userId);
    if (exists >= 0) return { position: exists + 1, already: true };
    arr.push({
      userId,
      name: displayName || 'Étudiant',
      queuedAtIso: new Date().toISOString(),
    });
    w[tripId] = arr;
    lsSet(LS_WAITLIST, w);
    return { position: arr.length, already: false };
  }

  async function leaveTripWaitlist(tripId, userId) {
    await delay(180);
    const w = lsGet(LS_WAITLIST, {});
    const arr = (w[tripId] || []).filter((x) => x.userId !== userId);
    w[tripId] = arr;
    lsSet(LS_WAITLIST, w);
    return { success: true };
  }

  async function getTripWaitlistPosition(tripId, userId) {
    await delay(80);
    const w = lsGet(LS_WAITLIST, {});
    const arr = w[tripId] || [];
    const idx = arr.findIndex((x) => x.userId === userId);
    return idx >= 0 ? idx + 1 : 0;
  }

  async function getCancellationPolicy() {
    await delay(300);
    return `En cas d'annulation effectuée plus de 48h avant le départ, vous serez remboursé à 100% du montant payé.\n\nPour une annulation entre 24h et 48h avant le départ, un remboursement de 50% sera appliqué.\n\nAucun remboursement ne sera effectué pour les annulations dans les 24h précédant le départ.`;
  }

  async function submitRating(data) {
    await delay(DELAY);
    return { success:true };
  }

  async function getNotifications(userId) {
    await delay(DELAY);
    const role = VoyajiiState.get('role');
    if (role === 'driver') return MOCK_DRIVER_SMART_NOTIFS;
    refreshTripAlertHits();
    const hits = lsGet(LS_ALERT_HITS, []);
    const alertNotifs = (Array.isArray(hits) ? hits : []).slice(0, 12).map((h, i) => ({
      id: `alert-hit-${h.key || i}`,
      type: 'alert',
      title: h.title || 'Alerte trajet',
      body: h.body || '',
      time: formatNotifTime(h.at),
      read: false,
      action: { screen: 'student-trip-alerts' },
    }));
    const mockStudent = MOCK_NOTIFICATIONS.filter((n) => {
      const uid = n.meta && n.meta.userId;
      if (!uid) return true;
      return uid === userId;
    });
    return [...alertNotifs, ...mockStudent];
  }

  async function markNotificationRead(notifId) {
    await delay(200);
    return { success:true };
  }

  async function getChatHistory(userId) {
    await delay(DELAY);
    return MOCK_CHAT_MESSAGES;
  }

  async function sendChatMessage(userId, message) {
    await delay(400);
    return { id:'M'+Date.now(), from:'user', text:message, time:new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}), date:"Aujourd'hui" };
  }

  async function getDriverTrips(driverId) {
    await delay(DELAY);
    return MOCK_DRIVER_TRIPS;
  }

  async function getDriverTripDetail(tripId) {
    await delay(DELAY);
    return MOCK_DRIVER_TRIPS.find(t => t.id === tripId) || MOCK_DRIVER_TRIPS[0];
  }

  async function createDriverTrip(data) {
    await delay(DELAY);
    const totalSeats = data.vehicleType === 'taxi7' ? 7 : 45;
    const newTrip = {
      id: 'T' + String(Date.now()).slice(-5),
      departure: data.departure,
      destination: data.destination,
      university: data.university || '',
      date: data.date,
      departureTime: data.departureTime,
      reservedPassengers: 0,
      totalSeats,
      status: 'upcoming',
      passengers: [],
      vehicleType: data.vehicleType,
      price: data.price || 0,
    };
    MOCK_DRIVER_TRIPS.unshift(newTrip);
    return newTrip;
  }

  async function getDemandHeatmap() {
    await delay(250);
    return MOCK_DEMAND_HEATMAP;
  }

  async function checkInPassenger(tripId, qrCode) {
    await delay(250);
    const trip = MOCK_DRIVER_TRIPS.find((t) => t.id === tripId);
    if (!trip) throw new Error('Trajet introuvable');
    const p = (trip.passengers || []).find((x) => `VJ-${tripId}-${x.id}` === qrCode);
    if (!p) throw new Error('QR invalide');
    p.checkedIn = true;
    return { success: true, passenger: p };
  }

  async function getDriverEarnings(driverId) {
    await delay(250);
    return MOCK_DRIVER_EARNINGS;
  }

  async function getDriverDashboard(driverId) {
    await delay(250);
    const trips = await getDriverTrips(driverId);
    const upcoming = trips.filter((t) => (t.status || '').toLowerCase() === 'upcoming' || (t.status || '').toLowerCase() === 'à venir');
    const todayTrips = upcoming.slice(0, 2);
    const notifs = (await getNotifications(driverId)).slice(0, 2);
    const earnings = await getDriverEarnings(driverId);
    const seatsReserved = trips.reduce((acc, t) => acc + (t.reservedPassengers || 0), 0);
    return {
      earnings,
      todayTrips,
      seatsReserved,
      notifPreview: notifs,
    };
  }

  async function startTrip(tripId) {
    await delay(DELAY);
    return { success:true, status:'in_progress' };
  }

  async function completeTrip(tripId) {
    await delay(DELAY);
    return { success:true, status:'completed' };
  }

  async function broadcastLocation(tripId, lat, lng) {
    await delay(200);
    return { success:true };
  }

  async function getDriverProfile(driverId) {
    await delay(DELAY);
    const u = MOCK_USERS['driver@voyajii.dz'];
    return {
      ...u,
      verifications: u.verifications || {
        phoneVerified: false,
        vehicleVerified: false,
        carteGrise: 'pending',
        assurance: 'pending',
      },
    };
  }

  async function getStudentProfile(userId) {
    await delay(DELAY);
    return MOCK_USERS['karim@etu.dz'];
  }

  async function updateStudentProfile(userId, data) {
    await delay(DELAY);
    return { ...MOCK_USERS['karim@etu.dz'], ...data };
  }

  async function listTripsForDriver(driverId) {
    await delay(DELAY);
    const list = MOCK_TRIPS.filter((t) => t.driver && t.driver.id === driverId);
    return enrichTripsWithRouteMeta(list);
  }

  return {
    withRetry,
    validateToken,
    listAvailableTrips,
    getDriverTripPassengers,
    getRouteMeta,
    enrichTripWithRouteMeta,
    enrichTripsWithRouteMeta,
    login,
    register,
    getWilayas,
    getUniversities,
    searchTrips,
    getTrip,
    getTripLocation,
    createReservation,
    getReservations,
    getReservation,
    cancelReservation,
    getCancellationPolicy,
    submitRating,
    getNotifications,
    markNotificationRead,
    getChatHistory,
    sendChatMessage,
    getDriverTrips,
    getDriverTripDetail,
    createDriverTrip,
    getDemandHeatmap,
    checkInPassenger,
    getDriverEarnings,
    getDriverDashboard,
    startTrip,
    completeTrip,
    broadcastLocation,
    getDriverProfile,
    getStudentProfile,
    updateStudentProfile,
    listTripsForDriver,
    getTripAlerts,
    saveTripAlert,
    removeTripAlert,
    refreshTripAlertHits,
    getFollowedDrivers,
    addFollowedDriver,
    removeFollowedDriver,
    getEmergencyPrefs,
    saveEmergencyPrefs,
    seedTripThreadIfEmpty,
    getTripThreadMessages,
    postTripThreadMessage,
    reportIncident,
    getIncidentLog,
    getTripWaitlist,
    joinTripWaitlist,
    leaveTripWaitlist,
    getTripWaitlistPosition,
  };
})();
