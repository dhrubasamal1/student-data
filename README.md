# Campus Saathi

Campus Saathi is a mobile-first progressive web app for VIT Bhopal students. It brings timetable information, squad availability, academic calendar details, faculty reviews, a mess menu companion, expense tracking, parcel requests, and live notifications into one interface.

## Features

- **Schedule & Timetable** — View the master timetable by day and time slot with individual or squad-wide filtering. Tap any slot card for course, venue, and faculty details.
- **Squad Sync** — Compare schedules and free slots across squad members with inline toggle pills. See who's free now and who's walking between blocks.
- **Individual Student View** — Open a student's registered courses, stats grid, and full weekly timetable in one place.
- **Academic Calendar** — Browse academic calendar events, exams, holidays, and remote days.
- **Teachers Directory** — Search faculty by name, cabin number, or phone. View school affiliation, cabin, phone, and schedule details. Submit or browse anonymous teacher reviews with star ratings, class-average difficulty, behavior, and late-entry tags.
- **Mess Menu** — View the daily campus hostel dining menu (breakfast, lunch, snacks, dinner) for the current day and meal window.
- **Pay Me Later** — Track money borrowed and owed between squad members with per-person balances, expense history, and settle-up actions. Data persists in Firestore with device-level access control.
- **Parcel Helper** — Create and claim parcel collection requests for squad members. The route-matching engine automatically ranks who is best positioned to pick up a parcel based on current location, next class venue, and free slots.
- **Notifications** — Receive class reminders, parcel alerts, and schedule notifications via the Service Worker and Web Push.
- **PWA & Offline** — Install the app from the browser for a standalone mobile experience. All vendor assets (Tailwind CSS, Font Awesome, Firebase SDKs) are vendored locally for full offline support.
- **Dark Mode** — System-preference-aware dark mode with manual toggle and a dedicated dark manifest.
- **Device Access Control** — Hardened Firestore security rules restrict squad data to verified, registered devices via anonymous Firebase Auth.
- **Boot Watchdog** — Self-repair handler detects stale or truncated service worker caches and offers a one-tap cache purge and reload.

## Tech Stack

- HTML, CSS, and vanilla JavaScript (single-page, no build step)
- Tailwind CSS (pre-compiled, vendored)
- Font Awesome (local webfonts)
- Google Fonts (optional, non-blocking)
- Firebase Authentication (anonymous)
- Firebase Firestore (compat SDKs, vendored)
- Web App Manifest and Service Worker (cache-first with integrity verification)

## Project Structure

```text
.
├── index.html                 # Main application (all tabs, modals, and inline JS)
├── manifest.json              # PWA manifest (light theme)
├── manifest-dark.json         # PWA manifest (dark theme)
├── sw.js                      # Service worker: caching, push, notification click
├── firestore.rules            # Production Firestore security rules
├── icons/                     # App icons (favicon, 192, 512, maskable, SVG)
├── delivery/
│   ├── index.html             # Standalone parcel helper page
│   ├── delivery.js            # Parcel helper logic
│   └── README.md              # Delivery module documentation
├── teacher_review/
│   ├── index.html             # Standalone teacher review page
│   ├── teacher_review.js      # Review submission and display logic
│   └── README.md              # Teacher review module documentation
├── scripts/
│   └── delete-anonymous-users.js  # Firebase Admin utility
├── vendor/
│   ├── tailwind.css           # Pre-compiled Tailwind build
│   ├── firebase/              # Vendored Firebase compat SDKs
│   └── fontawesome/           # Vendored Font Awesome CSS & webfonts
└── scratch/                   # Development and data-processing scripts
```

## Firebase Configuration

The main app initialises Firebase Firestore in `index.html` with anonymous authentication. Data lives in two top-level Firestore collections:

| Collection | Purpose |
|---|---|
| `/teacher_reviews` | Faculty reviews (chunked documents), device registry, access config, pay-me-later dues, and activity tracker |
| `/deliveries` | Parcel collection requests |

> **Seamless Fallback** — If `/deliveries` is not yet configured in your Firestore rules, the parcel helper client automatically syncs via the authorised `/teacher_reviews` collection using `docType: "parcel_request"`, so real-time squad synchronisation works out of the box.

For detailed document schemas and security rules, see:

- [Teacher Reviews Module](teacher_review/README.md)
- [Delivery & Parcel Helper Module](delivery/README.md)

### Security Rules

The production rules in [`firestore.rules`](firestore.rules) implement device-level access control:

1. **Device Access Config** — readable by all; writable when registration is open or the caller is authenticated.
2. **Authorised Devices Registry** — manages active device registrations.
3. **Access Logs** — open read/write for blocked-device audit trails.
4. **Squad Data** (`/teacher_reviews/{docId}`, `/deliveries/{deliveryId}`) — restricted to verified squad devices only.

## PWA and Notifications

The app includes a web app manifest (with a dark-theme variant) and a service worker. Supported browsers can install it from the install prompt or browser menu. iOS users can add it to their home screen via Safari's Share menu.

### Service Worker Strategy

| Request type | Strategy |
|---|---|
| HTML navigation | Network-first with 3.5 s stall guard, integrity check (`</html>` + `initAppImmediate`), and cache fallback |
| Same-origin assets | Cache-first (vendor CSS/JS, icons, manifests) |
| External assets | Stale-while-revalidate (Google Fonts) |
| Firebase / Google APIs | Not intercepted — always goes to the network |

Notifications require browser permission and may require HTTPS when hosted outside `localhost`. The service worker supports both client-triggered notifications and Web Push / FCM payloads.

## Running Locally

Serve the project root with any static HTTP server:

```bash
# Python
python -m http.server 8000

# Node (npx)
npx serve .
```

Then open `http://localhost:8000` in a browser.

## Authors

Made by **Dhruba**, **Ajay**, and **Suvayan**.
