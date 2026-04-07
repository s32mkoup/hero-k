# Pages and Routes — hero-koupaei

## Navigation Structure
4 bottom tabs visible at all times except during active workout.

| Tab | Icon | Route |
|---|---|---|
| Today | Home | / |
| History | Calendar | /history |
| Progress | Chart | /progress |
| Templates | List | /templates |

---

## All Routes

| Route | Page | Notes |
|---|---|---|
| / | Today | default landing page |
| /workout/start | WorkoutStart | choose template to begin |
| /workout/active | WorkoutActive | logging screen, hides bottom nav |
| /workout/summary | WorkoutSummary | post-workout summary |
| /history | History | past sessions list |
| /history/:date | HistoryDetail | single session detail |
| /progress | Progress | charts and comparison cards |
| /templates | Templates | list of saved workout plans |
| /templates/new | TemplateEdit | create new template |
| /templates/:id | TemplateEdit | edit existing template |
| /settings | Settings | reminders, units, bodyweight |

---

## Page Descriptions

### / Today
The main daily entry point.

Contents:
- greeting with today's date
- what was done yesterday (exercise name, sets summary)
- last 3 sessions as small cards
- body SVG showing muscles trained in most recent session
- two action buttons: Start Workout and Log Rest Day

---

### /workout/start — WorkoutStart
Choose which template to run today.

Contents:
- list of all saved templates
- each template shows name and exercise count
- muscle preview on tap (body SVG highlights what this template trains)
- Start button per template
- option to start a blank ad-hoc workout

---

### /workout/active — WorkoutActive
The core logging screen. Highest priority for speed and usability.

Contents:
- current exercise name and muscle highlight on body SVG
- set rows: set number, reps input, weight input, done checkbox
- add set button
- rest timer (starts automatically when set is marked done)
- previous session data shown per exercise (last weight and reps used)
- next exercise and previous exercise navigation
- finish workout button
- bottom nav hidden on this screen

UX Rules:
- big tap targets on all inputs
- weight and reps pre-filled from last session
- bodyweight exercises hide weight field
- rest timer is one tap to dismiss or restart

---

### /workout/summary — WorkoutSummary
Shown immediately after finishing a workout.

Contents:
- total duration
- exercises completed
- total sets and volume
- any PRs detected (heavier weight or more reps than previous session)
- body SVG showing all muscles trained today
- done button returns to Today

---

### /history — History
List of all past sessions.

Contents:
- sessions sorted by date, newest first
- each row shows date, template name, exercise count, duration
- rest days shown differently (grey, no detail tap)
- tap any session to go to HistoryDetail

---

### /history/:date — HistoryDetail
Full detail of one past session.

Contents:
- date and template name
- body SVG showing muscles trained that day
- each exercise with all logged sets (reps, weight)
- total duration and volume

---

### /progress — Progress
Charts and comparison cards.

Charts:
- bodyweight over time (line chart)
- exercise weight progression, select exercise from dropdown (line chart)
- exercise reps progression, select exercise from dropdown (line chart)
- workouts per week (bar chart)

Comparison cards:
- this week vs last week (session count, total volume)
- this month vs last month (session count, total volume)
- bodyweight change vs 7 days ago and 30 days ago

All data computed client-side from Dexie. No backend needed.

---

### /templates — Templates
List of saved workout plans.

Contents:
- all templates with name and exercise count
- tap to view or edit
- create new template button
- delete template option with confirmation

---

### /templates/new and /templates/:id — TemplateEdit
Create or edit a workout template.

Contents:
- template name input
- exercise list with drag to reorder
- add exercise button opens exercise library browser
- per exercise: default sets, default reps, default weight, rest seconds
- save button

---

### /settings — Settings
User preferences.

Contents:
- weight unit toggle (kg or lbs)
- default rest timer duration
- reminder toggle and time picker
- current bodyweight input

---

## UX Rules Across All Pages
- bottom nav always visible except on /workout/active
- back navigation always available on detail pages
- no modals deeper than one level
- all inputs use large tap targets
- loading states shown for any Dexie query over 100ms
- empty states shown clearly with a helpful action button