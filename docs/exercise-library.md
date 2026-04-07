# Exercise Library — hero-koupaei

## Overview
~70 built-in exercises with predefined muscle mappings.
Static data shipped with the app. Never stored in Dexie.
Lives in src/data/exercises.ts and exported as EXERCISES array.

---

## Exercise Object Shape

| Field | Type | Notes |
|---|---|---|
| id | string | kebab-case, stable, never changes |
| name | string | display name |
| category | string | push, pull, legs, or core |
| equipment | string | see equipment types below |
| isBodyweight | boolean | true means no weight field shown |
| muscles.primary | MuscleId[] | main muscles targeted |
| muscles.secondary | MuscleId[] | supporting muscles |

## Equipment Types
barbell, dumbbell, cable, machine, bodyweight, kettlebell, band, other

---

## Full Exercise List

### PUSH — Chest

| ID | Name | Equipment | Primary | Secondary |
|---|---|---|---|---|
| bench-press | Bench Press | barbell | chest | anterior-deltoid, triceps |
| incline-bench-press | Incline Bench Press | barbell | chest, anterior-deltoid | triceps |
| decline-bench-press | Decline Bench Press | barbell | chest | triceps |
| dumbbell-press | Dumbbell Bench Press | dumbbell | chest | anterior-deltoid, triceps |
| incline-dumbbell-press | Incline Dumbbell Press | dumbbell | chest, anterior-deltoid | triceps |
| cable-fly | Cable Fly | cable | chest | anterior-deltoid |
| pec-deck | Pec Deck | machine | chest | |
| push-up | Push-Up | bodyweight | chest | anterior-deltoid, triceps |
| dips | Dips | bodyweight | chest, triceps | anterior-deltoid |

### PUSH — Shoulders

| ID | Name | Equipment | Primary | Secondary |
|---|---|---|---|---|
| overhead-press | Overhead Press | barbell | anterior-deltoid, lateral-deltoid | triceps, upper-traps |
| dumbbell-shoulder-press | Dumbbell Shoulder Press | dumbbell | anterior-deltoid, lateral-deltoid | triceps |
| arnold-press | Arnold Press | dumbbell | anterior-deltoid, lateral-deltoid | triceps |
| lateral-raise | Lateral Raise | dumbbell | lateral-deltoid | |
| cable-lateral-raise | Cable Lateral Raise | cable | lateral-deltoid | |
| front-raise | Front Raise | dumbbell | anterior-deltoid | |
| face-pull | Face Pull | cable | posterior-deltoid, rhomboids | upper-traps |
| reverse-fly | Reverse Fly | dumbbell | posterior-deltoid, rhomboids | |

### PUSH — Triceps

| ID | Name | Equipment | Primary | Secondary |
|---|---|---|---|---|
| tricep-pushdown | Tricep Pushdown | cable | triceps | |
| overhead-tricep-extension | Overhead Tricep Extension | dumbbell | triceps | |
| skull-crusher | Skull Crusher | barbell | triceps | |
| tricep-kickback | Tricep Kickback | dumbbell | triceps | |
| close-grip-bench | Close Grip Bench Press | barbell | triceps | chest, anterior-deltoid |
| diamond-push-up | Diamond Push-Up | bodyweight | triceps | chest |

---

### PULL — Back

| ID | Name | Equipment | Primary | Secondary |
|---|---|---|---|---|
| pull-up | Pull-Up | bodyweight | lats | biceps, rhomboids |
| chin-up | Chin-Up | bodyweight | lats, biceps | rhomboids |
| barbell-row | Barbell Row | barbell | lats, rhomboids | biceps, lower-back |
| dumbbell-row | Dumbbell Row | dumbbell | lats, rhomboids | biceps |
| cable-row | Cable Row | cable | lats, rhomboids | biceps |
| lat-pulldown | Lat Pulldown | cable | lats | biceps, rhomboids |
| t-bar-row | T-Bar Row | barbell | lats, rhomboids | biceps, lower-back |
| seated-cable-row | Seated Cable Row | cable | rhomboids, lats | biceps |
| straight-arm-pulldown | Straight Arm Pulldown | cable | lats | |
| deadlift | Deadlift | barbell | lower-back, glutes, hamstrings | lats, upper-traps |

### PULL — Biceps

| ID | Name | Equipment | Primary | Secondary |
|---|---|---|---|---|
| barbell-curl | Barbell Curl | barbell | biceps | forearms |
| dumbbell-curl | Dumbbell Curl | dumbbell | biceps | forearms |
| hammer-curl | Hammer Curl | dumbbell | biceps, forearms | |
| incline-dumbbell-curl | Incline Dumbbell Curl | dumbbell | biceps | |
| cable-curl | Cable Curl | cable | biceps | forearms |
| preacher-curl | Preacher Curl | barbell | biceps | |
| concentration-curl | Concentration Curl | dumbbell | biceps | |

### PULL — Rear Delt and Traps

| ID | Name | Equipment | Primary | Secondary |
|---|---|---|---|---|
| shrugs | Shrugs | barbell | upper-traps | |
| dumbbell-shrugs | Dumbbell Shrugs | dumbbell | upper-traps | |
| upright-row | Upright Row | barbell | upper-traps, lateral-deltoid | |

---

### LEGS — Quads

| ID | Name | Equipment | Primary | Secondary |
|---|---|---|---|---|
| squat | Squat | barbell | quads, glutes | hamstrings, lower-back |
| front-squat | Front Squat | barbell | quads | glutes |
| leg-press | Leg Press | machine | quads, glutes | hamstrings |
| hack-squat | Hack Squat | machine | quads | glutes |
| leg-extension | Leg Extension | machine | quads | |
| bulgarian-split-squat | Bulgarian Split Squat | dumbbell | quads, glutes | hamstrings |
| lunge | Lunge | dumbbell | quads, glutes | hamstrings |
| goblet-squat | Goblet Squat | kettlebell | quads, glutes | |

### LEGS — Hamstrings and Glutes

| ID | Name | Equipment | Primary | Secondary |
|---|---|---|---|---|
| romanian-deadlift | Romanian Deadlift | barbell | hamstrings, glutes | lower-back |
| leg-curl | Leg Curl | machine | hamstrings | |
| nordic-curl | Nordic Curl | bodyweight | hamstrings | |
| hip-thrust | Hip Thrust | barbell | glutes | hamstrings |
| glute-bridge | Glute Bridge | bodyweight | glutes | hamstrings |
| cable-kickback | Cable Kickback | cable | glutes | |
| sumo-deadlift | Sumo Deadlift | barbell | glutes, adductors | hamstrings, lower-back |

### LEGS — Calves

| ID | Name | Equipment | Primary | Secondary |
|---|---|---|---|---|
| standing-calf-raise | Standing Calf Raise | machine | calves | |
| seated-calf-raise | Seated Calf Raise | machine | calves | |
| donkey-calf-raise | Donkey Calf Raise | machine | calves | |

---

### CORE

| ID | Name | Equipment | Primary | Secondary |
|---|---|---|---|---|
| plank | Plank | bodyweight | abs | obliques |
| crunch | Crunch | bodyweight | abs | |
| cable-crunch | Cable Crunch | cable | abs | |
| leg-raise | Leg Raise | bodyweight | abs, hip-flexors | |
| hanging-leg-raise | Hanging Leg Raise | bodyweight | abs, hip-flexors | |
| russian-twist | Russian Twist | bodyweight | obliques | abs |
| side-plank | Side Plank | bodyweight | obliques | abs |
| ab-wheel | Ab Wheel | other | abs | obliques |
| back-extension | Back Extension | machine | lower-back | glutes |
| good-morning | Good Morning | barbell | lower-back, hamstrings | |

---

## Rules
- IDs are stable and permanent — never rename an ID after sessions reference it
- isBodyweight exercises show no weight input field in the logging UI
- muscles.secondary can be an empty array but must always be present
- All muscle IDs must match exactly the 19 IDs defined in muscle-system.md