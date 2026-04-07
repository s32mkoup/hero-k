# Product Spec — hero-koupaei

## What We Are Building
A personal gym tracking PWA, mobile-first, installable on iPhone via "Add to Home Screen". No App Store required. Open from a URL, works offline.

## Core Value
Open the app → see what you did recently → pick today's workout → log sets fast → see your body light up with muscles trained. Done.

## What It Is NOT
- No AI features
- No social features
- No coaching logic
- No fixed weekly schedule
- No backend in V1

## Target User
One person: Erfan. Personal use. Must be usable daily without friction.

## Key Design Decisions
- Flexible date-based scheduling (no fixed weekday assignments)
- Local-first: all data lives in IndexedDB via Dexie, no backend
- Body visualization via SVG with CSS class highlighting
- Built-in exercise library with predefined muscle mappings
- Fast logging is the highest priority UX goal

## Core Features (V1)
1. Today page — see recent history, choose today's workout or rest
2. Body SVG visualization — workout-level and exercise-level muscle highlighting
3. Fast workout logging — sets, reps, weight, bodyweight support
4. Flexible scheduling — date-based, no fixed weekdays
5. History — past sessions by date
6. Progress charts — bodyweight, exercise weight/reps, workouts per week
7. Comparison cards — this week vs last, this month vs last, session vs previous
8. Reminders — PWA push notifications (works on iOS 16.4+ when installed)

## Daily User Flow
1. Open app
2. See yesterday's workout + recent history
3. Choose: which template to do today, or Rest
4. Start workout
5. Log sets per exercise (fast, minimal taps)
6. Finish → see summary
7. Progress charts update automatically

## Scheduling Model
- No fixed weekday assignments (Monday ≠ always Push)
- User has workout templates (Push A, Pull A, Legs A, etc.)
- Each day the user picks which template to run, or marks Rest
- App tracks what was done on each date
- History is purely date-based

## Platform
- PWA, React + Vite
- Mobile-first (iPhone primary target)
- Add to Home Screen on iOS
- Free hosting on Vercel
- No App Store