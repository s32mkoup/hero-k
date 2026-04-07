# hero-koupaei — Gym Tracker PWA

## Project Overview
A personal gym tracking Progressive Web App (PWA), mobile-first, installable on iPhone via "Add to Home Screen". Built with React + Vite + Tailwind + Dexie.js + Recharts. Deployed free on Vercel.

## Core Stack
- Framework: React + Vite
- Styling: Tailwind CSS
- Local DB: Dexie.js (IndexedDB)
- Charts: Recharts
- PWA: vite-plugin-pwa
- Deployment: Vercel (free)

## Key Principles
- Mobile-first, fast interactions above all
- Local-first: no backend in V1, all data in Dexie (IndexedDB)
- No AI, no social, no overengineering
- Simple, clean, usable daily

## Architecture
- `src/data/` — static data (exercises, muscles) — never touches Dexie
- `src/db/` — Dexie schema and initialization
- `src/models/` — TypeScript interfaces
- `src/services/` — all Dexie CRUD operations
- `src/hooks/` — React hooks (components never call Dexie directly)
- `src/components/` — UI components
- `src/pages/` — page-level components

## Commands
- `npm run dev` — start dev server
- `npm run build` — production build
- `npm run preview` — preview production build

## Rules
- Components never call Dexie directly — always go through hooks
- Exercise library is static data shipped with the app, never stored in Dexie
- Always snapshot exercise name and muscle data into WorkoutSession at log time
- Date format is always "YYYY-MM-DD" strings, never Date objects in the DB
- Units are always kg unless user sets lbs in settings
- No fixed weekly schedule — everything is date-based and flexible

## References
- @docs/product-spec.md — full product decisions
- @docs/data-model.md — complete schema
- @docs/muscle-system.md — 19 muscle IDs and SVG spec
- @docs/exercise-library.md — 70 exercises with muscle mappings
- @docs/tech-stack.md — stack details and folder structure
- @docs/pages-and-routes.md — all screens and navigation
- @docs/roadmap.md — V1 scope and V2 deferrals