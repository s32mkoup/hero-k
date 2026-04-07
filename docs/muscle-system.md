# Muscle System — hero-koupaei

## Overview
19 muscle regions total. Split across front and back body views.
Each muscle has an ID used in three places: TypeScript types, exercise library, and SVG file.

---

## Muscle ID Reference

### Front Body

| ID | Label | SVG Group ID |
|---|---|---|
| chest | Chest | svg-chest |
| anterior-deltoid | Front Delt | svg-anterior-deltoid |
| lateral-deltoid | Side Delt | svg-lateral-deltoid |
| biceps | Biceps | svg-biceps |
| forearms | Forearms | svg-forearms |
| abs | Abs | svg-abs |
| obliques | Obliques | svg-obliques |
| quads | Quads | svg-quads |
| hip-flexors | Hip Flexors | svg-hip-flexors |
| adductors | Adductors | svg-adductors |

### Back Body

| ID | Label | SVG Group ID |
|---|---|---|
| upper-traps | Upper Traps | svg-upper-traps |
| posterior-deltoid | Rear Delt | svg-posterior-deltoid |
| triceps | Triceps | svg-triceps |
| lats | Lats | svg-lats |
| rhomboids | Rhomboids | svg-rhomboids |
| lower-back | Lower Back | svg-lower-back |
| glutes | Glutes | svg-glutes |
| hamstrings | Hamstrings | svg-hamstrings |
| calves | Calves | svg-calves |

---

## TypeScript Union Type

The MuscleId type in src/models/types.ts must include exactly these 19 values:

chest, anterior-deltoid, lateral-deltoid, biceps, forearms, abs, obliques,
quads, hip-flexors, adductors, upper-traps, posterior-deltoid, triceps,
lats, rhomboids, lower-back, glutes, hamstrings, calves

---

## SVG Specification

Two SVG files are needed:

- src/assets/body-front.svg
- src/assets/body-back.svg

### SVG Rules
- Each muscle region is wrapped in a group tag with the exact SVG Group ID from the table above
- Example structure: a group with id="svg-chest" containing the chest shape paths
- Base fill color: a neutral grey (e.g. #CBD5E1)
- No inline styles on individual paths — styling is handled by CSS classes only

### CSS Highlight Classes
Three states applied dynamically by JavaScript:

| Class | Use case | Suggested color |
|---|---|---|
| muscle-primary | Primary muscle for selected exercise | bright accent e.g. #F97316 |
| muscle-secondary | Secondary muscle for selected exercise | softer e.g. #FCD34D |
| muscle-workout | Any muscle trained today (workout-level view) | medium e.g. #60A5FA |

### How Highlighting Works
- Workout-level view: combine all primary muscles from all exercises in today's session, add muscle-workout class to each matching SVG group
- Exercise-level view: when user taps an exercise, add muscle-primary to primary muscles and muscle-secondary to secondary muscles
- Switching between exercises: remove all classes first, then apply new ones
- JavaScript targets groups by ID: document.getElementById("svg-chest")

---

## Metadata File Location
src/data/muscles.ts exports the full muscle metadata array.
Each entry includes: id, label, side (front/back/both), svgGroupId.

lateral-deltoid is the only muscle with side = "both" (visible front and back).