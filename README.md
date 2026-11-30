# Campus Saathi

Campus Saathi is a mobile-first progressive web app for VIT Bhopal students. It brings timetable information, squad availability, academic calendar details, faculty reviews, a mess menu companion, expense tracking, parcel requests, and live notifications into one interface — entirely offline-capable and installable on any device.

---

## Features

### 📅 Schedule & Timetable (Tab 1)

The main Schedule tab renders the VIT Bhopal 7-slot timetable grid (8:30 AM – 7:30 PM, Monday–Saturday) as a card feed optimised for mobile scrolling.

- **Day selector pills** — Tap MON through SAT to switch days. The app auto-selects the current IST weekday on launch.
- **Live slot indicator** — A pulsing green dot highlights the slot that is active right now based on IST clock time. Completed slots are dimmed and collapsible behind a "Show earlier slots" toggle.
- **Slot cards** — Each card shows the slot number, time range, course title, course code, venue/classroom, and the faculty name. If multiple squad members share the same slot, the card shows all of them with coloured avatar initials.
- **Free slot detection** — Slots with no classes for the active filter set display a "Free" badge. When viewing the full squad, free slots show exactly which members are free.
- **Remote learning override** — On dates flagged as "Remote Learning" in the academic calendar, the schedule banner shows an online-learning notice and swaps the timetable to follow the substitute day's slot pattern (e.g. a Saturday following Monday's timetable).

#### Squad Sync

- **Inline squad toggle pills** — A horizontal scrollable strip of squad-member pills lets you toggle individual students on/off to compare schedules.  "All" shows the merged squad grid; individual names show only that student's classes.
- **Individual student view** — Tapping a student pill switches to a detailed view with:
  - A 2×2 stats grid (total courses, total credits, lecture/tutorial/practical breakdown, occupied slots count).
  - A collapsible "Registered Courses" feed listing every course with its code, title, slot codes, venue, faculty, credit weight, and category (Programme Core, Open Elective, University Core, etc.).
  - A "Classmates" badge on each course card showing which other squad members share that exact course section.

#### Weekly Schedule Modal

- Tap the live-status banner or a student's avatar to open a full-screen **weekly schedule grid** (Mon–Sat × 7 slots) for any squad member.
- Each cell shows the course code and venue. Tap a cell for expanded course details inside the modal.
- Stats badge at the top shows total occupied vs. free slots for the week.

---

### 📆 Academic Calendar (Tab 2)

A searchable, filterable timeline of the full VIT Bhopal academic year.

- **Event types** — Each event is tagged with a colour-coded badge:
  - 🎓 **Exam** — CATs, FATs, supplementary exams
  - 🏖️ **Holiday** — National and university holidays
  - ⭐ **Sectional Holiday** — Region-specific optional holidays
  - 💻 **Remote Learning** — Online class days (usually Saturday catch-up)
  - 🎭 **Fest** — College cultural and tech fests
  - 📅 **Event / Academic** — Registration deadlines, orientation, convocation, etc.
- **Countdown badges** — Upcoming events show "Tomorrow", "In 3d", etc. Ongoing events pulse a green "Today" badge. Past events show a "Past" label.
- **Category filter pills** — Tap All, Exams, Holidays, Remote, Events, or Academic to narrow the list.
- **Search** — Free-text search across event titles, dates, type labels, and notes.
- **Auto-hide past events** — Past events are hidden by default. Toggle "Show past events" to reveal the full year.
- **Month grouping** — Events are grouped under month headers (e.g. "November 2026") for easy scanning.

---

### 👨‍🏫 Teachers Directory (Tab 3)

A complete faculty finder with crowdsourced anonymous reviews.

#### Search & Discovery
- **Search bar** — Search by teacher name, cabin/room number (e.g. "A-401"), phone number, or school abbreviation. Results update live as you type.
- **Quick-search pills** — One-tap shortcuts for popular queries (e.g. "Kannan", "Vinod", "Arindam", "Cabin A-401").
- **Teacher count badge** — Shows the total number of faculty in the directory (pulled from embedded data + extra faculty roster).

#### Teacher Cards
Each faculty card displays:
- Full name and school tag (SCOPE, SEEE, SASL, etc.)
- Cabin/office room number
- Phone number (tap to call)
- Email address (if available)
- List of courses they teach and which squad members are in each course
- Expandable "Students in this class" section showing all squad members under that teacher

#### Anonymous Reviews
- **Review modal** — Tap the review button on any teacher card to open a bottom-sheet form with:
  - ⭐ **1–5 star rating** (required) with descriptive labels (Terrible → Excellent)
  - 📊 **Class Average** — Low / Medium / High (optional)
  - 😊 **Faculty Behavior** — Good / Bad (required)
  - 🚪 **Late Class Entering** — Allowed / Not Allowed (required)
  - 💬 **Tips & Advice** — Free-text comment (optional, e.g. "PPTs are enough, strict with phone")
- **Aggregated review display** — Each teacher card shows the average star rating, review count, and a summary of class-average, behavior, and late-entry votes from all submitted reviews.
- **Firestore-backed** — Reviews are stored in chunked array documents (`/teacher_reviews/all_reviews`, `all_reviews_1`, etc.) using `arrayUnion`. When a document hits 80% of Firestore's 1 MiB limit, new reviews auto-roll to a new chunk. Opening the tab initially costs just 1 Firestore read.

---

### 🍽️ Mess Menu (Tab 4)

A campus hostel dining companion that shows the daily mess menu for the student's chosen mess hall.

- **8 supported messes** — Mayuri (Boys), Mayuri (Girls), AB Catering, JMB Mess, CRCL Mess, Food Sutra, Safal Mess, and Anchor Mess.
- **Mess selector modal** — On first visit, a modal prompts the student to pick their mess. The choice persists in `localStorage` and can be changed any time.
- **Meal cards** — Four cards per day: Breakfast, Lunch, Snacks, and Dinner. Each shows the full item list for that meal.
- **Live meal highlight** — The current meal window (based on IST time) is highlighted with a pulsing badge. Past meals are collapsible behind a "Show earlier meals" toggle.
- **Date navigation** — Browse menus for other days (fetched from Firestore on demand).
- **Data source** — Menus are fetched from a dedicated Firestore project (`messmenu-a387b`). The app first tries a date-specific document, then falls back to a weekly template, then to a hardcoded default.
- **Caching** — Fetched menus are cached in memory and `localStorage` for instant rendering on revisit.

---

### 💸 Pay Me Later (Tab 5)

A privacy-first expense and debt tracker for splitting costs between squad members.

#### Recording Dues
- **Single friend mode** — Record a simple "X owes me ₹Y" entry. Select the borrower, enter the amount (with ₹20/50/100/200/500 quick presets), add an optional reason, and save.
- **Multi-person split mode** — Split a group bill among selected friends:
  - **Total Bill (Split Equally)** — Enter the total amount, check/uncheck "Include myself in split", and the app calculates each person's share live.
  - **Exact Per Person** — Enter a fixed amount each selected person owes.
  - **Custom friends** — Add friends outside the squad roster by typing their name.
  - **Live preview box** — Shows "Each Person Owes: ₹X", "Total to Collect: ₹Y", "Your share: ₹Z", and the list of friends being split with, updating in real time as you adjust inputs.
- **Quick reason chips** — One-tap reason shortcuts: 🍔 Canteen, ☕ Chai, 🚖 Auto, 🖨️ Printout, 💵 Cash.
- **UPI ID field** — Optionally attach your UPI ID so the borrower sees a "Pay Now" button.

#### Viewing & Managing Dues
- **Filter pills** — All / Owed to Me / I Owe — with count badges.
- **Search** — Filter dues by friend name or reason note.
- **Per-friend grouping** — Dues are grouped by friend with a net balance summary. Each group card shows individual entries with timestamps, amounts, reasons, and status.
- **Mutual balance banner** — When both students owe each other, a smart banner shows the net balance and offers a one-tap "Settle" action.
- **Edit and delete** — Tap any due entry to edit the amount/note or delete it entirely.
- **Partial payments** — Adjust an existing due downward when someone pays part of what they owe.

#### Pay Now via UPI
- **Pay Now modal** — When a due entry has a UPI ID attached, the borrower can tap "Pay Now" to open a modal with:
  - Full Pay vs. Custom (partial) Pay toggle
  - The lender's UPI ID with a one-tap copy button
  - A dynamically generated UPI deep-link that opens the user's installed UPI app (GPay, PhonePe, Paytm, etc.) pre-filled with the amount and payee
  - QR code rendering for scan-to-pay

#### Privacy & Access
- Dues are **strictly private** — only visible to the two students involved (the lender and the borrower).
- All due data is synced to Firestore in real-time and protected by device-level access rules.
- **Proxy mode (Dhruba-only admin)** — A special "Others' Dues" workspace lets the admin view and record dues on behalf of any squad member.

---

### 📦 Parcel Helper (Tab 6)

A campus delivery buddy that matches parcel collection requests with squad members who happen to be walking near the parcel counter.

#### Creating a Request
- **Parcel request modal** — Fields include:
  - Requester name (from squad roster)
  - Delivery service (Amazon, Flipkart, Myntra, Swiggy/Zomato, SpeedPost, BlueDart, Courier/Other)
  - OTP / security code (optional)
  - Packet description / notes (optional)
- Submitting a request posts it to Firestore and triggers a push notification to squad members who have alerts enabled.

#### Route Matching Engine
The app automatically ranks which squad members are best positioned to pick up a parcel based on a priority scoring system:

| Priority | Condition |
|---|---|
| 100 | Currently in AB02, next slot is free (walks past parcel counter) |
| 95 | Walking from AB02 → AB (crosses counter passage) |
| 90 | Walking from AB → AB02 (crosses counter passage) |
| 85 | Free now and next slot free |
| 75 | Free right now, has class next slot |
| 65 | In class now, free next slot |

#### Request Lifecycle
- **Open** → **Claimed** (a squad member taps "I'll get it") → **Collected**
- Real-time Firestore sync means all squad members see status changes instantly.
- Filter pills let you view Open / Claimed / All requests.

---

### 🔔 Notifications & Live Status

- **Notification permission banner** — A non-intrusive banner prompts the user to enable browser notifications on first visit. Can be dismissed and won't reappear.
- **Service Worker notifications** — The SW handles both client-triggered notifications (parcel alerts, schedule reminders) and Web Push / FCM payloads.
- **Notification click routing** — Clicking a notification focuses the app window and navigates directly to the relevant tab (e.g. parcel tab for parcel alerts).
- **Live status banner** — Below the header, a micro-banner shows the identified student's current class status ("In class: CSE2001 at AB02-217" or "Free now"), with a tap-to-open weekly schedule button showing a live green/amber dot.

---

### 🌙 Dark Mode

- **System-aware** — Defaults to the OS preference (`prefers-color-scheme`).
- **Manual toggle** — Sun/moon button in the header persists the choice to `localStorage`.
- **Flash-free** — An inline `<script>` in `<head>` reads the saved theme before the first paint, so there is never a white flash on dark-mode pages.
- **Dual manifests** — `manifest.json` (white theme) and `manifest-dark.json` (dark theme) are swapped dynamically so the OS splash screen and status bar match.
- **Apple status bar** — `apple-mobile-web-app-status-bar-style` meta tag is set to `black-translucent` in dark mode and `default` in light mode.

---

### 👤 User Identity & Profile

- **Identity selection modal** — On first use the app asks "Who are you?" and presents the full squad roster. The selected name is saved in `localStorage` and shown in the header button.
- **Profile button** — The header shows the student's first name. Tapping it reopens the identity picker to switch users.
- **Searchable roster** — Type to filter the student list in the identity modal.
- **Logo easter egg** — Tapping the Campus Saathi logo in the header triggers a hidden action (admin shortcut).

---

### 🔒 Device Access Control & Security

A layered security system prevents unauthorised access to private squad data.

- **Anonymous Firebase Auth** — Each device gets a unique anonymous UID on first launch.
- **Device registration window** — An admin-controlled toggle opens/closes the registration window. When open, new devices can self-register.
- **Authorised devices registry** — A Firestore document tracks each registered device UID, status (active/blocked), student name, and registration timestamp.
- **Access-restricted modal** — Unregistered or blocked devices see a full-screen modal explaining that access is locked, with a "Request Access" flow.
- **Blocked device logging** — Unauthorised access attempts are logged to a Firestore audit trail.
- **User Activity Tracker** — An admin modal shows per-student usage analytics (visit counts by timeframe, device info) and device security management (block/unblock devices, search, filter).

---

### 📱 PWA & Offline

- **Installable** — The app registers a service worker and serves a Web App Manifest, so browsers offer a native install prompt. An "Install" button in the header triggers the prompt on supported browsers, and an iOS instruction modal guides Safari users through the Share → Add to Home Screen flow.
- **Full offline support** — All vendor assets (Tailwind CSS, Font Awesome webfonts, Firebase compat SDKs) are vendored locally and pre-cached by the service worker on install. The app works with zero network connectivity after first load.
- **Atomic cache updates** — The SW verifies that `index.html` contains `</html>` and `initAppImmediate` before committing it to cache, preventing truncated or partial deploys from breaking the offline shell.
- **Network-first HTML** — Navigation requests race the network against a 3.5-second stall guard; if the network is slow or offline, the cached version loads instantly.
- **Cache-first assets** — Vendor CSS, JS, fonts, and icons load from cache for zero-latency rendering that is atomically consistent with the HTML shell.
- **Stale-while-revalidate** — External assets (Google Fonts) are served from cache while a fresh copy is fetched in the background.
- **Boot watchdog** — If the main app doesn't boot within 2.8 seconds (e.g. a stale SW served a truncated page), a recovery UI appears with a one-tap "Refresh App" button that purges all caches, unregisters the SW, and hard-reloads.
- **Background sync** — `sync` and `periodicsync` listeners are registered for `check-updates` and `parcel-sync` events (currently no-op placeholders for future use).

---

### 🧭 Navigation & UX

- **Swipeable tabs** — Horizontal swipe gestures navigate between the 6 main tabs with momentum-based physics.
- **Animated pill indicator** — The nav bar's active tab pill slides smoothly between buttons with a CSS transition.
- **Deep linking** — URL hash routes (`#schedule`, `#calendar`, `#teachers`, `#mess`, `#paylater`, `#parcels`) allow direct navigation to any tab. Query parameters like `?tab=parcel` are also supported.
- **Fluid motion** — All modals, toasts, cards, and tab transitions use a shared CSS motion system (`--fluid-ease`, `--fluid-duration`) with GPU-composited `translate3d` and `scale3d` transforms for smooth 60 fps animation even on older devices.
- **Reduced motion** — The `prefers-reduced-motion` media query disables all animations and transitions for accessibility.
- **Feature announcement island** — A floating "dynamic island" banner can announce new features to users, dismissible with a tap.
- **Toast notifications** — Non-intrusive toast messages appear at the bottom for confirmations ("Review submitted!", "Mess set to Mayuri!").

---

## Tech Stack

| Layer | Technology |
|---|---|
| Structure | HTML5, semantic landmarks, ARIA roles |
| Styling | Tailwind CSS (pre-compiled, vendored), custom CSS variables, dark mode via `.dark` class |
| Typography | Google Sans + Plus Jakarta Sans + JetBrains Mono (optional, non-blocking via `media="print"` → `onload="this.media='all'"`) |
| Icons | Font Awesome 6 (local woff2 webfonts for offline) |
| Logic | Vanilla JavaScript (ES2017+, no framework, no build step) |
| Backend | Firebase Authentication (anonymous), Firebase Firestore (compat SDKs, vendored) |
| Mess data | Separate Firebase project (`messmenu-a387b`) queried via Firestore REST API |
| PWA | Web App Manifest (light + dark), Service Worker (cache-first + network-first hybrid) |
| Hosting | Any static HTTP server or Firebase Hosting |

## Project Structure

```text
.
├── index.html                 # Main application (all 6 tabs, modals, and inline JS)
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

## Running Locally

Serve the project root with any static HTTP server:

```bash
# Python
python -m http.server 8000

# Node (npx)
npx serve .
```

Then open `http://localhost:8000` in a browser. Notifications and service worker caching require HTTPS in production.

## Authors

Made by **Dhruba**, **Ajay**, and **Suvayan**.
