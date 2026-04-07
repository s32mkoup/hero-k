# Tech Stack — hero-koupaei

## Overview
Fully free stack. No backend in V1. All data local via Dexie.js.
Deployed on Vercel free tier. Works offline as a PWA.

---

## Core Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | React + Vite | Fast setup, great PWA support |
| Language | TypeScript | Type safety, better DX |
| Styling | Tailwind CSS | Mobile-first, no custom CSS fighting |
| Local DB | Dexie.js | IndexedDB wrapper, fast, offline-capable |
| Charts | Recharts | Free, React-native, simple API |
| PWA | vite-plugin-pwa | One config, handles manifest and service worker |
| Body SVG | Custom SVG files | Two files, CSS classes for highlight states |
| Notifications | Web Push API | Built into PWA, works on iOS 16.4+ when installed |
| Hosting | Vercel | Free tier, deploy from GitHub, HTTPS included |
| Version control | GitHub | Free |

## Total Monthly Cost
Zero euros.

---

## Folder Structure

- hero-koupaei/
  - public/
    - icons/ — PWA icons
  - src/
    - assets/
      - body-front.svg — front body SVG
      - body-back.svg — back body SVG
    - data/
      - exercises.ts — static exercise library, 70 exercises
      - muscles.ts — muscle metadata and helper functions
    - db/
      - db.ts — Dexie schema and initialization
    - models/
      - types.ts — all TypeScript interfaces and types
    - services/
      - sessionService.ts — CRUD for workout sessions
      - templateService.ts — CRUD for workout templates
      - progressService.ts — queries for charts and comparisons
      - bodyWeightService.ts — CRUD for bodyweight log
    - hooks/
      - useToday.ts — today page data
      - useSession.ts — active workout session state
      - useProgress.ts — progress chart data
      - useSettings.ts — user settings
    - components/
      - BodyViewer/ — SVG body and highlight logic
      - ExerciseCard/ — single exercise in logging view
      - SetRow/ — single set row, reps, weight, done
      - RestTimer/ — countdown timer between sets
      - charts/ — Recharts wrappers
    - pages/
      - Today.tsx
      - WorkoutStart.tsx
      - WorkoutActive.tsx
      - WorkoutSummary.tsx
      - History.tsx
      - HistoryDetail.tsx
      - Progress.tsx
      - Templates.tsx
      - TemplateEdit.tsx
      - Settings.tsx
    - App.tsx
    - main.tsx
  - docs/
  - CLAUDE.md
  - index.html
  - vite.config.ts
  - tailwind.config.ts
  - package.json

---

## Key Dependencies

- react
- react-dom
- react-router-dom
- dexie
- dexie-react-hooks
- recharts
- vite
- vite-plugin-pwa
- tailwindcss
- typescript
- uuid

---

## PWA Configuration
- manifest includes name, short_name, icons, theme_color, display standalone
- service worker handles offline caching via vite-plugin-pwa workbox
- iOS requires user to manually add to home screen for notifications to work
- notifications only work on iOS 16.4+ after app is added to home screen

---

## Deployment
- Push to GitHub
- Connect repo to Vercel
- Vercel auto-deploys on every push to main
- Free tier is more than enough for personal use
- Custom domain optional, Vercel provides free subdomain

---

## V2 Additions (not in V1)
- Supabase free tier for cross-device sync
- No structural changes needed, services layer abstracts the DB calls