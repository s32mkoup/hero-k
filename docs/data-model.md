# Data Model — hero-koupaei

## Overview
All data lives in IndexedDB via Dexie.js. Exercise library is static code, never stored in Dexie.
Date format is always "YYYY-MM-DD" strings. Never store Date objects in the DB.

## Dexie Tables

### templates
Stores workout plans the user creates.

| Field | Type | Notes |
|---|---|---|
| id | string | uuid |
| name | string | "Push A", "Pull A", "Legs A" |
| exercises | TemplateExercise[] | ordered list |
| createdAt | string | "YYYY-MM-DD" |
| updatedAt | string | "YYYY-MM-DD" |

**TemplateExercise fields:**

| Field | Type | Notes |
|---|---|---|
| exerciseId | string | matches static library |
| order | number | display order |
| defaultSets | number | |
| defaultReps | number | |
| defaultWeight | number or null | null means bodyweight |
| restSeconds | number | |

---

### sessions
One record per training day. Core table.

| Field | Type | Notes |
|---|---|---|
| id | string | uuid |
| date | string | "YYYY-MM-DD", one per date max |
| templateId | string or null | null if ad-hoc |
| templateName | string or null | snapshot at log time |
| isRestDay | boolean | |
| startedAt | string or null | ISO datetime |
| completedAt | string or null | ISO datetime |
| notes | string | |
| exercises | LoggedExercise[] | |

**LoggedExercise fields:**

| Field | Type | Notes |
|---|---|---|
| exerciseId | string | |
| exerciseName | string | snapshot at log time |
| muscles | object | snapshot at log time |
| muscles.primary | MuscleId[] | |
| muscles.secondary | MuscleId[] | |
| order | number | |
| sets | LoggedSet[] | |

**LoggedSet fields:**

| Field | Type | Notes |
|---|---|---|
| setNumber | number | |
| reps | number or null | |
| weight | number or null | null means bodyweight |
| isBodyweight | boolean | |
| completed | boolean | |
| completedAt | string | ISO datetime |

---

### bodyWeight
One entry per date. Used for progress charts.

| Field | Type | Notes |
|---|---|---|
| id | string | uuid |
| date | string | "YYYY-MM-DD" |
| weight | number | |
| unit | string | "kg" or "lbs" |

---

### settings
Singleton record. Always ID = 1.

| Field | Type | Notes |
|---|---|---|
| id | 1 | always 1, singleton |
| unit | string | "kg" or "lbs" |
| defaultRestSeconds | number | |
| reminderEnabled | boolean | |
| reminderTime | string | "HH:MM" |
| currentBodyWeight | number or null | |

---

## Dexie Indexes

| Table | Index |
|---|---|
| templates | id, name, createdAt |
| sessions | id, date, templateId, isRestDay, completedAt |
| bodyWeight | id, date |
| settings | id |

---

## Critical Rules
- Sessions indexed on date — most common query is "give me session for today"
- Always snapshot exerciseName and muscles into LoggedExercise at log time
- Exercise library is static code, never stored in Dexie
- One session per date maximum
- templateName is snapshotted so history stays accurate if template is renamed later

---

## File Locations
- All TypeScript interfaces live in src/models/types.ts
- MuscleId is a union type with 19 possible values (see muscle-system.md)
- All Dexie operations go through src/services/ only
- Components never call Dexie directly, always use hooks in src/hooks/