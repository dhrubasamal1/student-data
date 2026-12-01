# Campus Saathi — Public Edition (Teachers, Papers & Mess)

A lightweight, public, offline-capable Progressive Web App for VIT Bhopal students featuring **Teachers Directory & Anonymous Reviews**, **Previous Year Question Papers (CAT 1, CAT 2, MTE, TEE)**, and **Hostel Mess Menu**.

> This `public` branch runs completely independently in parallel with the private `main` branch. It contains only the public Teachers Directory, Question Papers archive, and Mess Menu, with no student rosters, timetables, or private management screens.

---

## Features

### 1. Teachers Directory & Reviews
- **359+ Faculty Members** searchable by name, initials, school (`SCOPE`, `SASL`, `SEEE`, `SCAI`, etc.), cabin/room number, phone, email, or courses taught.
- **Live Firebase Reviews** synced from consolidated chunk documents (`/teacher_reviews/all_reviews`, `all_reviews_1`, …) with anonymous Firebase Auth plus automatic Firestore REST fallback and retry controls.
- **Anonymous Ratings** covering 1–5 star ratings, Class Average (Low/Medium/High), Faculty Behavior (Good/Bad), Late Entry policy, and student tips.

### 2. Question Papers Archive
- **All papers shown by default** (grouped by subject code across CAT 1, CAT 2, MTE, and TEE) with instant search by course code, subject name, exam type, or formatted date (`01 Jan 2025`).
- **Live Sync + Offline Fallback**: Fetches live updates from PassVitian via primary Cloudflare Worker CORS proxy with public CORS proxy fallbacks and bundled [papers.json](papers.json) for instant offline access.
- **In-App Preview & 1-Click Report**: View PDFs and images in-app, open/download files, upload new papers to PassVitian, and report falsely uploaded papers in one click (`/teacher_reviews/papers_moderation`).
- **Auto-Hidden Bad Papers**: Papers marked hidden in `/teacher_reviews/papers_moderation` are automatically filtered out from the public UI.

### 3. Hostel Mess Menu
- **8 Campus Mess Caterers**: Mayuri (Boys & Girls), AB Catering, JMB Mess, CRCL Mess, Food Sutra, Safal Mess, and Anchor Mess.
- **Live Dining Status & Countdown**: Shows current serving status or next meal countdown in IST, plus a 7-day date selector capsule and Show/Hide Previous Meals toggle.
- **Daily + Weekly Schedule Sync**: Fetches live dishes from the public HAC Firestore (`messmenu-a387b`) with local offline weekly caching.

---

## Project Structure

```text
.
├── index.html             # Standalone public app (Teachers, Papers & Mess Menu tabs)
├── papers.json            # Offline snapshot of PassVitian PYQ index
├── manifest.json          # PWA manifest (light theme)
├── manifest-dark.json     # PWA manifest (dark theme)
├── sw.js                  # Service worker for offline caching
├── firestore.rules        # Shared public + private Firestore security rules
├── icons/                 # App icons
├── scripts/
│   └── sync-papers.js     # Refreshes papers.json from PassVitian
├── teacher_review/        # Standalone redirect & helper module
└── vendor/                # Pre-compiled Tailwind CSS, Font Awesome, Firebase compat SDKs
```

---

## Deployment Notes

1. Deploy the `public` branch as its own static site (Vercel, Cloudflare Pages, GitHub Pages, or Firebase Hosting) alongside your `main` branch deployment.
2. Deploy the updated [firestore.rules](firestore.rules) in Firebase Console (`student-data-b1244`) so public anonymous users can read/write `all_reviews*` and read/report `papers_moderation`, while private squad collections (`pay_me_later_records`, `user_activity_tracker`, `authorized_devices`) stay strictly locked.
3. To refresh [papers.json](papers.json), run:
   ```bash
   node scripts/sync-papers.js
   ```
