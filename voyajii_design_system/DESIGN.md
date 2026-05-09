---
name: Voyajii Design System
colors:
  surface: '#15121b'
  surface-dim: '#15121b'
  surface-bright: '#3b3742'
  surface-container-lowest: '#100d16'
  surface-container-low: '#1d1a24'
  surface-container: '#211e28'
  surface-container-high: '#2c2832'
  surface-container-highest: '#37333e'
  on-surface: '#e7e0ee'
  on-surface-variant: '#ccc3d7'
  inverse-surface: '#e7e0ee'
  inverse-on-surface: '#332f39'
  outline: '#958da1'
  outline-variant: '#4a4455'
  surface-tint: '#d2bcff'
  primary: '#d2bcff'
  on-primary: '#3e008e'
  primary-container: '#6c2bd9'
  on-primary-container: '#dac7ff'
  inverse-primary: '#7233df'
  secondary: '#ffb694'
  on-secondary: '#571f00'
  secondary-container: '#ff6a00'
  on-secondary-container: '#571f00'
  tertiary: '#ffb68b'
  on-tertiary: '#522300'
  tertiary-container: '#914200'
  on-tertiary-container: '#ffc3a1'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#eaddff'
  primary-fixed-dim: '#d2bcff'
  on-primary-fixed: '#25005a'
  on-primary-fixed-variant: '#5900c7'
  secondary-fixed: '#ffdbcc'
  secondary-fixed-dim: '#ffb694'
  on-secondary-fixed: '#351000'
  on-secondary-fixed-variant: '#7b2f00'
  tertiary-fixed: '#ffdbc8'
  tertiary-fixed-dim: '#ffb68b'
  on-tertiary-fixed: '#321200'
  on-tertiary-fixed-variant: '#753400'
  background: '#15121b'
  on-background: '#e7e0ee'
  surface-variant: '#37333e'
  bg-deep-indigo: '#1F1147'
  bg-card: '#2A1660'
  bg-off-white: '#F8F7FC'
  text-muted: '#9B8EC4'
  border-subtle: '#3D2480'
  status-success: '#22C55E'
  status-error: '#EF4444'
  rating-yellow: '#FBBF24'
typography:
  h1:
    fontFamily: League Spartan
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
  h2:
    fontFamily: League Spartan
    fontSize: 24px
    fontWeight: '700'
    lineHeight: '1.2'
  h3:
    fontFamily: League Spartan
    fontSize: 20px
    fontWeight: '600'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  label-bold:
    fontFamily: League Spartan
    fontSize: 16px
    fontWeight: '700'
    lineHeight: '1'
  caption:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: '1.4'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  container-padding: 16px
  button-height: 48px
  input-height: 48px
  nav-height: 64px
---

# DESIGN.md — Voyajii MVP
## Mobile App Design Specification for Stitch AI

---

## 1. Brand Identity

**App Name:** Voyajii  
**Category:** Transport / Mobility  
**Market:** Algeria — Student inter-wilaya transport  
**Design Inspiration:** Yassir, Heetch, Uber, Bolt — dark-accented ride-hailing aesthetics adapted to a youth-focused brand  
**Brand Values:** Jeunesse (Youth), Confiance (Trust), Mobilité (Mobility), Innovation

---

## 2. Color Palette

| Role | Name | Hex |
|------|------|-----|
| Primary | Electric Purple | `#6C2BD9` |
| Background Dark | Deep Indigo | `#1F1147` |
| Accent / CTA | Neon Orange | `#FF6A00` |
| Background Light | Off White | `#F8F7FC` |
| Text on Dark | White | `#FFFFFF` |
| Text on Light | Deep Indigo | `#1F1147` |
| Muted Text | `#9B8EC4` | |
| Card Background | `#2A1660` | |
| Divider / Border | `#3D2480` | |
| Success | `#22C55E` | |
| Error | `#EF4444` | |

**Usage Rules:**
- Primary screens: Deep Indigo `#1F1147` as base background
- Cards and surfaces: `#2A1660`
- All primary buttons and key actions: Electric Purple `#6C2BD9`
- Confirm / Pay CTAs: Neon Orange `#FF6A00`
- Light mode screens (e.g., forms): Off White `#F8F7FC` background with Deep Indigo text

---

## 3. Typography

| Role | Font | Weight |
|------|------|--------|
| Titles / Headers | League Spartan | Bold |
| Sub-titles / Section labels | League Spartan | SemiBold |
| Body text / Labels / Input | Inter | Regular |
| Captions / Metadata | Inter | Regular, smaller size |

---

## 4. Global Design Rules

- Corner radius: 16px for cards, 12px for buttons, 8px for chips/tags
- Shadows: subtle purple-tinted drop shadows on cards (`#6C2BD9` at 10% opacity)
- Icon style: outlined, rounded (similar to Uber/Bolt icon language)
- All interactive elements must have visible active/pressed states
- Bottom navigation bar: always visible, Deep Indigo background, Electric Purple active icon
- Status bar: dark style (white icons)
- Spacing unit: 8px grid
- Language support: French (default), Arabic (RTL layout required), English

---

## 5. App Architecture — 3 Profiles

The app serves 3 distinct user profiles, each with their own interface:

1. **Étudiant (Student / Passenger)** — Mobile app (Android + iOS)
2. **Chauffeur (Driver)** — Mobile app (Android + iOS)
3. **Admin Voyajii** — Web dashboard (browser)

> This design spec covers the **Student** and **Driver** mobile interfaces.

---

## 6. Student Profile — Screen Specifications

### 6.1 Onboarding / Splash Screen
- Full-screen Deep Indigo `#1F1147` background
- Centered Voyajii logo (white wordmark)
- Tagline below logo in Inter Regular, Off White, small size
- Neon Orange animated loading indicator at bottom
- Transition to Login screen after 2s

---

### 6.2 Registration / Login Screen
- Background: Off White `#F8F7FC`
- Top section: Electric Purple `#6C2BD9` header band with white Voyajii logo
- Toggle tabs: "Connexion" | "Inscription" — Electric Purple active underline
- Input fields: white background, `#3D2480` border, Inter Regular, rounded 8px
  - Fields: Email or phone number, Password
  - Registration adds: Full name, University, Wilaya d'origine
- Verification mention: "Vérification par SMS/email"
- Primary CTA button: Electric Purple `#6C2BD9`, full-width, rounded 12px, white League Spartan Bold text
- Student badge mention visible on registration form

---

### 6.3 Student Profile Screen
- Header: Deep Indigo background, white text
- Avatar circle: Electric Purple border
- Fields displayed: Photo, Nom complet, Université, Wilaya d'origine
- Badge étudiant: chip/tag in Electric Purple with white text "Étudiant Vérifié"
- Edit profile button: outlined Electric Purple button

---

### 6.4 Home Screen (Main — Étudiant)
- Background: Deep Indigo `#1F1147`
- Top bar: "Bonjour [Prénom] 👋" in League Spartan Bold white, small Voyajii logo top-right
- **Search Card** (prominent, on top):
  - Card background: `#2A1660`, rounded 16px
  - Two input rows: "Wilaya / Université de départ" and "Wilaya / Université d'arrivée"
  - Swap icon between the two fields (Neon Orange)
  - Date picker row below inputs
  - CTA: "Rechercher" — Neon Orange `#FF6A00` full-width rounded button
- **Available Trips Section** below search card:
  - Section title: "Trajets disponibles" — League Spartan SemiBold, white
  - Trip cards: see Trip Card spec below

---

### 6.5 Trip Card Component
- Background: `#2A1660`, rounded 16px, subtle purple shadow
- Left column: departure time (League Spartan Bold, white large) and arrival time (muted)
- Route label: "Alger → [Wilaya]" in Inter Regular, Off White
- University badge: small chip — Electric Purple bg, white text
- Price: Neon Orange `#FF6A00`, League Spartan Bold, right-aligned
- Stars rating row: yellow stars + count in Inter Regular muted text
- Available seats indicator: small pill — green bg (`#22C55E`), white text "X places"
- "Réserver" button: Neon Orange, small, rounded 12px

---

### 6.6 Trip Search Results Screen
- Background: Deep Indigo
- Search bar at top (pre-filled, editable)
- Filter chips row (scrollable horizontal): Date, Heure, Prix, Places — Off White outlined chips, Electric Purple when active
- List of Trip Cards (see 6.5)
- Empty state: centered illustration, "Aucun trajet disponible" in white

---

### 6.7 Trip Detail Screen
- Background: Deep Indigo
- Top: Route header "Alger → [Wilaya]" League Spartan Bold white, back arrow
- Info card: `#2A1660` rounded, contains:
  - Date & Heure de départ
  - Durée estimée
  - Université desservie
  - Nombre de places disponibles
  - Prix total (Neon Orange, large)
  - Transporteur rating (stars + name)
- **Seat Selection Section**:
  - Grid of seat buttons: available (white outlined), selected (Electric Purple filled), taken (grey/muted)
- "Confirmer la réservation" CTA: Neon Orange full-width rounded button at bottom

---

### 6.8 Payment Screen
- Background: Off White `#F8F7FC`
- Header: Electric Purple band, white text "Paiement"
- Booking summary card: Deep Indigo bg, white text — route, date, seat, price
- Payment method section:
  - CIB card option (icon + label)
  - Dahabia card option (icon + label)
  - Active selection: Electric Purple border
- Price breakdown: subtotal, commission Voyajii (15%), total in Neon Orange bold
- "Payer maintenant" CTA: Neon Orange full-width rounded 12px button
- Security note below: small Inter Regular muted text "Paiement sécurisé"

---

### 6.9 Booking Confirmation Screen
- Background: Deep Indigo
- Centered success checkmark: Neon Orange animated circle with white checkmark
- "Réservation confirmée !" in League Spartan Bold white large
- Booking reference number in Inter Regular muted
- Summary: route, date, heure, seat
- "Voir mon billet" button: Electric Purple outlined
- "Retour à l'accueil" button: Neon Orange filled

---

### 6.10 GPS Live Tracking Screen
- Full-screen map (Google Maps style, dark map theme matching Deep Indigo palette)
- Bottom drawer (collapsed): `#2A1660` rounded top, shows route info, ETA, driver name
- Bus icon on map: Electric Purple custom marker
- "Bus en route" status pill: top center, Deep Indigo bg, white text, pulsing green dot
- ETA: League Spartan Bold white large, bottom drawer

---

### 6.11 Notifications Screen
- Background: Deep Indigo
- List of notification cards: `#2A1660` bg, rounded 12px
- Icon left (colored by type: purple for booking, orange for alerts, green for arrival)
- Title: Inter SemiBold white
- Body: Inter Regular muted
- Timestamp: Inter Regular small muted, right-aligned

---

### 6.12 Rating Screen (Post-Trip)
- Background: Off White `#F8F7FC`
- Prompt: "Comment s'est passé votre trajet ?" League Spartan Bold Deep Indigo
- 5-star selector: large yellow stars, tappable
- Optional comment text area: white bg, `#3D2480` border
- "Envoyer mon avis" CTA: Electric Purple full-width button

---

### 6.13 Customer Service Chat Screen
- Background: Off White `#F8F7FC`
- Header: Electric Purple bg, white "Service Client Voyajii"
- Chat bubbles:
  - Student messages: Electric Purple bg, white text, right-aligned
  - Admin replies: `#2A1660` bg, white text, left-aligned
- Input bar: white bg, rounded, send button Neon Orange
- History of exchanges visible in scrollable list

---

### 6.14 Trip History Screen
- Background: Deep Indigo
- List of past trip cards: `#2A1660` bg, rounded 16px
- Status pill per trip: Terminé (green), Annulé (red)
- Each card: route, date, price, "Voir le reçu" link in Electric Purple

---

### 6.15 Trip Cancellation Screen
- Background: Off White
- Warning card: Neon Orange border, cancellation policy text in Inter Regular
- "Confirmer l'annulation" button: red `#EF4444`
- "Garder ma réservation" button: Electric Purple

---

### 6.16 Bottom Navigation Bar (Student)
- Background: Deep Indigo `#1F1147`
- 4 tabs: Accueil | Trajets | Notifications | Profil
- Active tab: Electric Purple icon + label
- Inactive: muted `#9B8EC4`
- Height: 64px, top border `#3D2480`

---

## 7. Driver Profile — Screen Specifications

### 7.1 Driver Login Screen
- Same visual structure as Student Login
- Label: "Espace Chauffeur"
- Subtitle note: "Identifiants fournis par l'admin Voyajii"
- Electric Purple header band

---

### 7.2 Driver Home — Assigned Trips
- Background: Deep Indigo
- Header: "Mes Trajets Assignés" League Spartan Bold white
- List of assigned trip cards: `#2A1660` bg, rounded 16px
  - Route: "Alger → [Wilaya]"
  - Date & heure
  - Université desservie
  - Nombre de places réservées
  - Status pill: À venir (purple), En cours (orange), Terminé (green)
- Empty state: "Aucun trajet assigné" centered white text

> ⚠️ No "Create Trip" button. Drivers cannot create or modify trips.

---

### 7.3 Driver Trip Detail — Passenger List
- Background: Deep Indigo
- Trip header card: `#2A1660`, route + date + heure
- Section: "Passagers réservés" — list of student cards:
  - Avatar circle (initials), Nom, contact, point de départ
  - Inter Regular white
- "Démarrer le trajet" CTA button: Neon Orange, full-width, bottom

---

### 7.4 Driver Active Trip (GPS Active)
- Full-screen map, dark theme
- Top status bar: "Trajet en cours" Electric Purple bg, white text
- Bottom drawer: passenger count, route name, "Clôturer le trajet" button (Neon Orange)
- GPS tracking is activated and visible to passengers in real-time

---

### 7.5 Driver Notifications Screen
- Same design pattern as Student Notifications
- Notification types: nouvelle réservation, rappel avant départ

---

### 7.6 Bottom Navigation Bar (Driver)
- 3 tabs: Mes Trajets | Notifications | Profil
- Same styling as Student nav bar

---

## 8. Component Library

| Component | Spec |
|-----------|------|
| Primary Button | Electric Purple `#6C2BD9` bg, white League Spartan Bold, 48px height, 12px radius, full-width |
| CTA Button | Neon Orange `#FF6A00` bg, white League Spartan Bold, 48px height, 12px radius, full-width |
| Outlined Button | Electric Purple border, transparent bg, Electric Purple text |
| Destructive Button | `#EF4444` bg, white text |
| Input Field | White bg, `#3D2480` border 1px, 8px radius, Inter Regular, 48px height |
| Card | `#2A1660` bg, 16px radius, 16px padding, purple shadow |
| Status Pill — Active | `#22C55E` bg, white text, 6px radius |
| Status Pill — Cancelled | `#EF4444` bg, white text |
| Status Pill — Pending | Electric Purple bg, white text |
| Chip / Filter | Off White outlined, Electric Purple when selected |
| Rating Stars | Yellow `#FBBF24`, 5-star row |
| Bottom Nav Tab | 64px height, Deep Indigo bg |
| Avatar Circle | Electric Purple border, initials fallback |

---

## 9. Map Style
- Map theme: Dark (matching Deep Indigo palette)
- Custom bus marker: Electric Purple pin with bus icon
- Route polyline: Electric Purple `#6C2BD9`
- Destination marker: Neon Orange `#FF6A00`

---

## 10. Screens Summary

### Student Screens
1. Splash / Onboarding
2. Login / Registration
3. Home (Search + Trip list)
4. Search Results
5. Trip Detail + Seat Selection
6. Payment
7. Booking Confirmation
8. GPS Live Tracking
9. Notifications
10. Rating (Post-trip)
11. Customer Service Chat
12. Trip History
13. Trip Cancellation
14. Profile

### Driver Screens
1. Login
2. Assigned Trips List
3. Trip Detail + Passenger List
4. Active Trip (GPS)
5. Notifications
6. Profile

---

*Voyajii — Brief Technique MVP v1.0 — Avril 2026*  
*Transport Étudiant Inter-Wilayas • Algérie*
