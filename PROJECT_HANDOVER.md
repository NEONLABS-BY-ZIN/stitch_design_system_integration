# Voyajii MVP - Handover Documentation

## 1) Project Overview
- Product: student inter-city transportation booking and driver operations demo.
- Type: front-end single-page app with mock API layer.
- Stack: vanilla JS, Tailwind utility classes, custom CSS design system, Leaflet maps.
- Language/UI: French-first UX.
- Back end status: not connected to real API yet; data persistence is mock + `localStorage`/`sessionStorage`.

## 2) Repository Structure
- `voyajii-app/index.html`: app shell, global modal, drawer, script load order.
- `voyajii-app/js/state.js`: global state manager (`VoyajiiState`).
- `voyajii-app/js/router.js`: SPA router (`VoyajiiRouter`), toast, modal helpers.
- `voyajii-app/js/api.js`: mock API (`VoyajiiAPI`), mock datasets, local storage keys.
- `voyajii-app/js/components.js`: reusable components (autocomplete, drawer, live-share helper).
- `voyajii-app/js/navigation.js`: bottom nav (student/driver).
- `voyajii-app/js/screens/*.js`: each screen module.
- `voyajii-app/css/design-system.css`: theme tokens + light mode overrides.
- `voyajii-app/css/components.css`, `screens.css`, `animations.css`: UI styling.

## 3) Runtime & Auth
- Demo student credentials: `karim@etu.dz` / `voyajii2026`
- Demo driver credentials: `driver@voyajii.dz` / `voyajii2026`
- Session persistence via `sessionStorage` key `voyajii_session`.
- Theme persistence also stored in session state.

## 4) Core Architecture
- Router registration pattern:
  - `VoyajiiRouter.register('screen-name', (params) => templateString)`
  - optional hook: `window['onScreen_screen-name'] = async function(params) {}`
- State:
  - `VoyajiiState.get(key)` / `set(updates)` / `subscribe(fn)` / `saveSession()`.
- API mock:
  - asynchronous functions with delay + some retry wrappers.
  - source of truth for trips/reservations/notifications/profile data.

## 5) Theme System
- Current theme classes: `theme-dark` / `theme-light`.
- Applied now on:
  - `#app-shell`
  - `document.documentElement`
  - `document.body`
- Toggle function: `window.toggleTheme()`.
- Icon sync: `.theme-icon-sync`.
- Driver-side fix included:
  - drawer theme icon now uses sync class.
  - immediate `applyTheme(next)` after toggle.

## 6) Student Flows Implemented
- Search and filtering from `student-home`.
- Trip details + seat/group booking (`trip-detail`).
- Payment + booking confirmation (`payment`, `booking-confirm`).
- History + cancellation + rating (`trip-history`, `cancellation`, `rating`).
- Notifications (`notifications`).
- Support chat (`chat`).
- Followed drivers and trip alerts screens.
- GPS tracking (`gps-tracking`) now includes:
  - real Leaflet map canvas
  - route drawing when geometry available
  - live bus marker updates
  - departure/destination markers
  - ETA to destination and pickup
  - driver block (name/rating/vehicle) + call button if phone exists
  - SOS emergency modal with tel links to saved emergency contacts

## 7) Driver Flows Implemented
- Driver home and dashboard (`driver-home`).
- Publish trip wizard.
- Earnings.
- Trip detail + passenger list + QR check-in.
- Active trip with simulated location broadcast.
- Driver profile with verification badges (mock/fictive):
  - phone, vehicle, carte grise, assurance.
- Driver trip chat (`driver-trip-chat`) scoped to active trip.
- Incident reporting:
  - discreet trigger from active trip/detail.
  - timestamped incident log (`driver-incidents`).

## 8) New/Recent Features (Important)
- Trip scoped messaging channel:
  - `seedTripThreadIfEmpty(tripId)`
  - `getTripThreadMessages(tripId)`
  - `postTripThreadMessage(tripId, payload)`
- Incident log:
  - `reportIncident(payload)`
  - `getIncidentLog()`
- Waitlist:
  - `joinTripWaitlist(tripId, userId, displayName)`
  - `leaveTripWaitlist(tripId, userId)`
  - `getTripWaitlist(tripId)`
  - `getTripWaitlistPosition(tripId, userId)`
  - integrated in student trip detail when trip is full.
- Cancellation upgrade:
  - frees seats in `MOCK_TRIPS`
  - updates available seats and `full/available` status
  - auto-promotes waitlist and creates targeted notification.
- Notification deep-links:
  - notifications now support contextual navigation via `action: { screen, params }`
  - click behavior routes users directly to related feature (tracking, trip detail, heatmap, alerts, etc.)
  - fallback routing is role-aware (student/driver).
- UI consistency pass:
  - notification cards migrated to design-system token classes (`bg-bg-card`, `border-border-subtle`, `text-on-surface`)
  - reduced hardcoded color use in notifications for better theme coherence.

## 9) Local Storage / Session Keys
- Session: `voyajii_session` (`sessionStorage`)
- API local keys:
  - `voyajii_trip_alerts`
  - `voyajii_followed_drivers`
  - `voyajii_emergency_prefs`
  - `voyajii_alert_hits`
  - `voyajii_trip_thread_msgs`
  - `voyajii_driver_incidents`
  - `voyajii_trip_waitlist`

## 10) Driver Heatmap Status
- Driver Demand Heatmap is active and accessible again from:
  - driver home quick actions (`Heatmap`)
  - driver drawer menu (`Demand Heatmap`)
- Screen file: `js/screens/driver-demand-heatmap.js`
- Data source: `VoyajiiAPI.getDemandHeatmap()`

## 11) Key Screen Entry Points
- Student:
  - `student-home`, `trip-detail`, `trip-history`, `gps-tracking`, `notifications`, `student-profile`.
- Driver:
  - `driver-home`, `driver-trip-detail`, `driver-active`, `driver-profile`, `driver-trip-chat`, `driver-incidents`.

## 12) Known Constraints / Tech Debt
- Mock API only; no remote persistence, auth, or RBAC.
- No backend real-time channel; trip chat uses polling + local storage.
- Waitlist notifications are mock notifications; no push service.
- Phone call links depend on device/browser support for `tel:`.
- Some legacy screens still have mixed utility/custom CSS patterns.
- No automated test suite currently wired.

## 13) Suggested Next Steps for Next Developer
1. Introduce real backend API contracts and DTO validation.
2. Move local storage data into backend entities (messages/incidents/waitlist).
3. Add role-based authorization checks server-side.
4. Add e2e smoke tests for booking/cancellation/waitlist/chat.
5. Add map telemetry abstraction (driver location websocket).
6. Normalize UI components and remove remaining duplicated inline styles.

## 14) Quick Dev Handoff Commands
- Start local static app (example): serve `voyajii-app` with any static server.
- Debug tips:
  - Check `VoyajiiState.get()` in devtools.
  - Inspect local storage keys listed above.
  - Use router history through `VoyajiiRouter.history`.

## 15) Ownership Notes
- This document intentionally captures current behavior, including mock-specific behavior, so another developer can continue implementation without guessing hidden assumptions.
