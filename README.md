# جدولي — AY Schedule

`[ DAILY // WEEKLY PLANNER ]`

An Arabic RTL daily timeline and weekly matrix planner built with React, Vite, and Tailwind CSS v4. Designed around the **AY Engineering Blueprint** design system with zero custom backend, optional Supabase cloud sync, automatic local-first fallback, geolocation-based prayer times, and an integrated `1080 × 1350` PNG export studio.

---

## [ 01 // FEATURES ]

- **Daily Timeline (`اليوم`)**: Vertical chronological schedule with live `NOW` task highlighting, completion progress tracking, editable featured daily banner, and live prayer times bar.
- **Weekly Overview (`الأسبوع`)**: Responsive dual-mode view — stacked day-by-day cards on mobile (`قائمة الأيام`) and a fixed-layout 7-day × time matrix with a sticky time column on desktop (`شبكة الأسبوع`), complete with category filters and editable weekly notes.
- **HD Export Studio (`1080 × 1350` PNG)**: Client-side HTML5 Canvas renderer with strict text clipping and wrapping. Exports the Daily Timeline, Weekly Overview Matrix, or a complete 8-image weekly pack with direct Web Share API support.
- **Location-Aware Prayer Times**: Uses the browser Geolocation API + AlAdhan API with `localStorage` caching and an automatic fallback when location access is unavailable.
- **Zero-Backend Accounts & Local-First Sync**: Optional Email/Password authentication and PostgreSQL persistence via Supabase REST API. Runs automatically in `LOCAL` mode when environment variables are not configured, with full JSON backup export/import.
- **Browser Reminders & Runtime Recovery**: Live clock with scheduled task notifications and a branded React `ErrorBoundary` preventing white-screen crashes.

---

## [ 02 // TECH STACK ]

| Layer | Technology |
| :--- | :--- |
| **Framework** | React 19 + Vite 8 |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`) |
| **Auth & Database** | Supabase Auth & PostgREST (optional, env-driven) |
| **Prayer Times** | AlAdhan API + Browser Geolocation API |
| **Image Generation** | Native HTML5 Canvas API (`1080 × 1350`) |
| **Typography** | Cairo, JetBrains Mono, Space Grotesk |

---

## [ 03 // ARCHITECTURE ]

```text
ay-schedule/
├── index.html
└── src/
    ├── index.css
    ├── main.jsx
    ├── App.jsx
    ├── constants/
    │   └── brand.js                 # Design tokens, categories, storage keys
    ├── utils/
    │   ├── date.js                  # RTL week/date helpers & timeline sorting
    │   ├── storage.js               # Safe env reader, localStorage & seed data
    │   └── canvasExport.js          # 1080×1350 Daily & Weekly Canvas renderer
    ├── services/
    │   ├── supabase.js              # Lightweight Supabase Auth & REST client
    │   └── prayerTimes.js           # Geolocation + AlAdhan API + cache
    ├── hooks/
    │   ├── useScheduleSync.js       # Local-first state + debounced cloud sync
    │   └── useClockAndReminders.js  # Live clock & browser notification engine
    └── components/
        ├── ui/                      # AYLogo, Icon, Toast, ErrorBoundary
        ├── layout/                  # Header, ActionBar, WeekStrip
        ├── planner/                 # DailyView, WeeklyView
        └── modals/                  # TaskModal, BannerModal, AccountModal, ExportStudioModal
```

---

## [ 04 // LOCAL SETUP ]

### Prerequisites
- Node.js `18+`
- npm `9+`

### Installation

```bash
git clone https://github.com/ammaryasser21/ay-schedule.git
cd ay-schedule
npm install
npm run dev
```

### Production Build

```bash
npm run build
npm run preview
```

---

## [ 05 // DEPLOYMENT ]

Recommended deployment via **Vercel**:

1. Push the repository to GitHub.
2. Import the repository in Vercel (Vite preset is detected automatically).
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in **Project Settings → Environment Variables** (optional).
4. Deploy.

> Geolocation and Browser Notifications require HTTPS, which Vercel provides automatically.

---

## [ 06 // DESIGN SYSTEM ]

Built strictly on **AY Brand Guidelines v1.0** (`85% Obsidian / 12% Off-White / 3% Signal Orange`, `1px` hairlines, `0px` square corners):

| Token | Hex | Usage |
| :--- | :--- | :--- |
| **Obsidian** | `#0A0A09` | Primary canvas & blueprint grid background |
| **Surface** | `#10100E` | Cards, panels, and modal containers |
| **Hairline** | `#262623` | `1px` structural borders and dividers |
| **Off-White Ink** | `#F4F3EF` | Primary headings and body copy |
| **Muted Gray** | `#8E8D86` | Secondary metadata and timestamps |
| **Signal Orange** | `#FF4F00` | Single primary action & active indicators |

---

## [ 07 // AUTHOR ]

**Ammar Yasser** — `[ FULL-STACK ENGINEER — NODE.JS + REACT ]`

- Portfolio: [ammar-dev-protofolio.vercel.app](https://ammar-dev-protofolio.vercel.app)
- GitHub: [github.com/ammaryasser21](https://github.com/ammaryasser21)
- LinkedIn: [linkedin.com/in/ammar-yasser-farouk](https://linkedin.com/in/ammar-yasser-farouk/)
- Email: `ammar.yaser.farouk@gmail.com`