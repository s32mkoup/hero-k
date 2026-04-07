# Roadmap — hero-koupaei

## V1 Scope (Build Now)

### Core Features
- Today page with recent history and workout picker
- Body SVG visualization at workout level and exercise level
- Fast workout logging with sets, reps, weight, bodyweight support
- Built-in exercise library with 70 exercises and muscle mappings
- Workout templates (create, edit, delete)
- Flexible date-based scheduling, no fixed weekdays
- Rest day logging
- History list and session detail
- Progress charts (bodyweight, exercise weight, reps, workouts per week)
- Comparison cards (week, month, session, bodyweight)
- PWA setup (installable, offline, manifest, service worker)
- Reminders via Web Push API
- Settings (units, rest timer, reminder time, bodyweight)

### Technical Foundation
- React + Vite + TypeScript
- Tailwind CSS mobile-first
- Dexie.js local database
- Recharts for all charts
- vite-plugin-pwa for PWA
- Deployed on Vercel free tier
- GitHub for version control

---

## V2 Scope (After V1 Ships and Is Used Daily)

### Features
- Cross-device sync via Supabase free tier
- Custom exercises (user-created, beyond built-in library)
- Per-muscle fatigue tracking across the week
- PR badges and achievement system
- Exercise images in library browser
- Animated muscle highlight transitions
- Full anatomical SVG detail (more regions)
- Workout notes per set
- Plate calculator for barbell exercises
- Warm-up set tracking separate from working sets

### Technical
- Supabase backend (free tier, 500MB plenty for personal use)
- No structural refactor needed, services layer already abstracts DB calls

---

## Never (Not Planned)
- AI features or coaching logic
- Social features or sharing
- Paid subscriptions or monetization
- App Store version
- Multi-user support

---

## Build Order for V1

Phase 1 — Foundation
1. Vite + React + TypeScript + Tailwind setup
2. PWA configuration
3. Dexie schema and db.ts
4. TypeScript types in models/types.ts
5. Static data: exercises.ts and muscles.ts

Phase 2 — Data Layer
6. All four services (session, template, progress, bodyWeight)
7. All hooks

Phase 3 — Core UI
8. App.tsx with routing and bottom nav
9. Today page
10. WorkoutStart page
11. WorkoutActive page (highest priority, most complex)
12. WorkoutSummary page

Phase 4 — Supporting Pages
13. History list and detail
14. Templates list and editor
15. Settings page

Phase 5 — Progress and Polish
16. Progress charts
17. Comparison cards
18. Body SVG integration
19. Rest timer
20. Reminders and notifications
21. PWA icons and manifest polish

---

## Definition of Done for V1
- Erfan can open the app on iPhone from home screen
- Can create a Push Day template in under 2 minutes
- Can log a full workout in under the time it takes to do the workout
- History shows all past sessions correctly
- Progress charts update after every session
- App works fully offline
- Body SVG highlights correctly for workout and exercise level