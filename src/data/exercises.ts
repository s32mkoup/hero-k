import type { Exercise } from "../models/types";

export const EXERCISES: Exercise[] = [
  // ─── PUSH — Chest ────────────────────────────────────────────
  {
    id: "bench-press",
    name: "Bench Press",
    category: "push",
    equipment: "barbell",
    isBodyweight: false,
    muscles: {
      primary: ["chest"],
      secondary: ["anterior-deltoid", "triceps"],
    },
  },
  {
    id: "incline-bench-press",
    name: "Incline Bench Press",
    category: "push",
    equipment: "barbell",
    isBodyweight: false,
    muscles: {
      primary: ["chest", "anterior-deltoid"],
      secondary: ["triceps"],
    },
  },
  {
    id: "decline-bench-press",
    name: "Decline Bench Press",
    category: "push",
    equipment: "barbell",
    isBodyweight: false,
    muscles: {
      primary: ["chest"],
      secondary: ["triceps"],
    },
  },
  {
    id: "dumbbell-press",
    name: "Dumbbell Bench Press",
    category: "push",
    equipment: "dumbbell",
    isBodyweight: false,
    muscles: {
      primary: ["chest"],
      secondary: ["anterior-deltoid", "triceps"],
    },
  },
  {
    id: "incline-dumbbell-press",
    name: "Incline Dumbbell Press",
    category: "push",
    equipment: "dumbbell",
    isBodyweight: false,
    muscles: {
      primary: ["chest", "anterior-deltoid"],
      secondary: ["triceps"],
    },
  },
  {
    id: "cable-fly",
    name: "Cable Fly",
    category: "push",
    equipment: "cable",
    isBodyweight: false,
    muscles: {
      primary: ["chest"],
      secondary: ["anterior-deltoid"],
    },
  },
  {
    id: "pec-deck",
    name: "Pec Deck",
    category: "push",
    equipment: "machine",
    isBodyweight: false,
    muscles: {
      primary: ["chest"],
      secondary: [],
    },
  },
  {
    id: "push-up",
    name: "Push-Up",
    category: "push",
    equipment: "bodyweight",
    isBodyweight: true,
    muscles: {
      primary: ["chest"],
      secondary: ["anterior-deltoid", "triceps"],
    },
  },
  {
    id: "dips",
    name: "Dips",
    category: "push",
    equipment: "bodyweight",
    isBodyweight: true,
    muscles: {
      primary: ["chest", "triceps"],
      secondary: ["anterior-deltoid"],
    },
  },

  // ─── PUSH — Shoulders ────────────────────────────────────────
  {
    id: "overhead-press",
    name: "Overhead Press",
    category: "push",
    equipment: "barbell",
    isBodyweight: false,
    muscles: {
      primary: ["anterior-deltoid", "lateral-deltoid"],
      secondary: ["triceps", "upper-traps"],
    },
  },
  {
    id: "dumbbell-shoulder-press",
    name: "Dumbbell Shoulder Press",
    category: "push",
    equipment: "dumbbell",
    isBodyweight: false,
    muscles: {
      primary: ["anterior-deltoid", "lateral-deltoid"],
      secondary: ["triceps"],
    },
  },
  {
    id: "arnold-press",
    name: "Arnold Press",
    category: "push",
    equipment: "dumbbell",
    isBodyweight: false,
    muscles: {
      primary: ["anterior-deltoid", "lateral-deltoid"],
      secondary: ["triceps"],
    },
  },
  {
    id: "lateral-raise",
    name: "Lateral Raise",
    category: "push",
    equipment: "dumbbell",
    isBodyweight: false,
    muscles: {
      primary: ["lateral-deltoid"],
      secondary: [],
    },
  },
  {
    id: "cable-lateral-raise",
    name: "Cable Lateral Raise",
    category: "push",
    equipment: "cable",
    isBodyweight: false,
    muscles: {
      primary: ["lateral-deltoid"],
      secondary: [],
    },
  },
  {
    id: "front-raise",
    name: "Front Raise",
    category: "push",
    equipment: "dumbbell",
    isBodyweight: false,
    muscles: {
      primary: ["anterior-deltoid"],
      secondary: [],
    },
  },
  {
    id: "face-pull",
    name: "Face Pull",
    category: "push",
    equipment: "cable",
    isBodyweight: false,
    muscles: {
      primary: ["posterior-deltoid", "rhomboids"],
      secondary: ["upper-traps"],
    },
  },
  {
    id: "reverse-fly",
    name: "Reverse Fly",
    category: "push",
    equipment: "dumbbell",
    isBodyweight: false,
    muscles: {
      primary: ["posterior-deltoid", "rhomboids"],
      secondary: [],
    },
  },

  // ─── PUSH — Triceps ──────────────────────────────────────────
  {
    id: "tricep-pushdown",
    name: "Tricep Pushdown",
    category: "push",
    equipment: "cable",
    isBodyweight: false,
    muscles: {
      primary: ["triceps"],
      secondary: [],
    },
  },
  {
    id: "overhead-tricep-extension",
    name: "Overhead Tricep Extension",
    category: "push",
    equipment: "dumbbell",
    isBodyweight: false,
    muscles: {
      primary: ["triceps"],
      secondary: [],
    },
  },
  {
    id: "skull-crusher",
    name: "Skull Crusher",
    category: "push",
    equipment: "barbell",
    isBodyweight: false,
    muscles: {
      primary: ["triceps"],
      secondary: [],
    },
  },
  {
    id: "tricep-kickback",
    name: "Tricep Kickback",
    category: "push",
    equipment: "dumbbell",
    isBodyweight: false,
    muscles: {
      primary: ["triceps"],
      secondary: [],
    },
  },
  {
    id: "close-grip-bench",
    name: "Close Grip Bench Press",
    category: "push",
    equipment: "barbell",
    isBodyweight: false,
    muscles: {
      primary: ["triceps"],
      secondary: ["chest", "anterior-deltoid"],
    },
  },
  {
    id: "diamond-push-up",
    name: "Diamond Push-Up",
    category: "push",
    equipment: "bodyweight",
    isBodyweight: true,
    muscles: {
      primary: ["triceps"],
      secondary: ["chest"],
    },
  },

  // ─── PULL — Back ─────────────────────────────────────────────
  {
    id: "pull-up",
    name: "Pull-Up",
    category: "pull",
    equipment: "bodyweight",
    isBodyweight: true,
    muscles: {
      primary: ["lats"],
      secondary: ["biceps", "rhomboids"],
    },
  },
  {
    id: "chin-up",
    name: "Chin-Up",
    category: "pull",
    equipment: "bodyweight",
    isBodyweight: true,
    muscles: {
      primary: ["lats", "biceps"],
      secondary: ["rhomboids"],
    },
  },
  {
    id: "barbell-row",
    name: "Barbell Row",
    category: "pull",
    equipment: "barbell",
    isBodyweight: false,
    muscles: {
      primary: ["lats", "rhomboids"],
      secondary: ["biceps", "lower-back"],
    },
  },
  {
    id: "dumbbell-row",
    name: "Dumbbell Row",
    category: "pull",
    equipment: "dumbbell",
    isBodyweight: false,
    muscles: {
      primary: ["lats", "rhomboids"],
      secondary: ["biceps"],
    },
  },
  {
    id: "cable-row",
    name: "Cable Row",
    category: "pull",
    equipment: "cable",
    isBodyweight: false,
    muscles: {
      primary: ["lats", "rhomboids"],
      secondary: ["biceps"],
    },
  },
  {
    id: "lat-pulldown",
    name: "Lat Pulldown",
    category: "pull",
    equipment: "cable",
    isBodyweight: false,
    muscles: {
      primary: ["lats"],
      secondary: ["biceps", "rhomboids"],
    },
  },
  {
    id: "t-bar-row",
    name: "T-Bar Row",
    category: "pull",
    equipment: "barbell",
    isBodyweight: false,
    muscles: {
      primary: ["lats", "rhomboids"],
      secondary: ["biceps", "lower-back"],
    },
  },
  {
    id: "seated-cable-row",
    name: "Seated Cable Row",
    category: "pull",
    equipment: "cable",
    isBodyweight: false,
    muscles: {
      primary: ["rhomboids", "lats"],
      secondary: ["biceps"],
    },
  },
  {
    id: "straight-arm-pulldown",
    name: "Straight Arm Pulldown",
    category: "pull",
    equipment: "cable",
    isBodyweight: false,
    muscles: {
      primary: ["lats"],
      secondary: [],
    },
  },
  {
    id: "deadlift",
    name: "Deadlift",
    category: "pull",
    equipment: "barbell",
    isBodyweight: false,
    muscles: {
      primary: ["lower-back", "glutes", "hamstrings"],
      secondary: ["lats", "upper-traps"],
    },
  },

  // ─── PULL — Biceps ───────────────────────────────────────────
  {
    id: "barbell-curl",
    name: "Barbell Curl",
    category: "pull",
    equipment: "barbell",
    isBodyweight: false,
    muscles: {
      primary: ["biceps"],
      secondary: ["forearms"],
    },
  },
  {
    id: "dumbbell-curl",
    name: "Dumbbell Curl",
    category: "pull",
    equipment: "dumbbell",
    isBodyweight: false,
    muscles: {
      primary: ["biceps"],
      secondary: ["forearms"],
    },
  },
  {
    id: "hammer-curl",
    name: "Hammer Curl",
    category: "pull",
    equipment: "dumbbell",
    isBodyweight: false,
    muscles: {
      primary: ["biceps", "forearms"],
      secondary: [],
    },
  },
  {
    id: "incline-dumbbell-curl",
    name: "Incline Dumbbell Curl",
    category: "pull",
    equipment: "dumbbell",
    isBodyweight: false,
    muscles: {
      primary: ["biceps"],
      secondary: [],
    },
  },
  {
    id: "cable-curl",
    name: "Cable Curl",
    category: "pull",
    equipment: "cable",
    isBodyweight: false,
    muscles: {
      primary: ["biceps"],
      secondary: ["forearms"],
    },
  },
  {
    id: "preacher-curl",
    name: "Preacher Curl",
    category: "pull",
    equipment: "barbell",
    isBodyweight: false,
    muscles: {
      primary: ["biceps"],
      secondary: [],
    },
  },
  {
    id: "concentration-curl",
    name: "Concentration Curl",
    category: "pull",
    equipment: "dumbbell",
    isBodyweight: false,
    muscles: {
      primary: ["biceps"],
      secondary: [],
    },
  },

  // ─── PULL — Traps ────────────────────────────────────────────
  {
    id: "shrugs",
    name: "Shrugs",
    category: "pull",
    equipment: "barbell",
    isBodyweight: false,
    muscles: {
      primary: ["upper-traps"],
      secondary: [],
    },
  },
  {
    id: "dumbbell-shrugs",
    name: "Dumbbell Shrugs",
    category: "pull",
    equipment: "dumbbell",
    isBodyweight: false,
    muscles: {
      primary: ["upper-traps"],
      secondary: [],
    },
  },
  {
    id: "upright-row",
    name: "Upright Row",
    category: "pull",
    equipment: "barbell",
    isBodyweight: false,
    muscles: {
      primary: ["upper-traps", "lateral-deltoid"],
      secondary: [],
    },
  },

  // ─── LEGS — Quads ────────────────────────────────────────────
  {
    id: "squat",
    name: "Squat",
    category: "legs",
    equipment: "barbell",
    isBodyweight: false,
    muscles: {
      primary: ["quads", "glutes"],
      secondary: ["hamstrings", "lower-back"],
    },
  },
  {
    id: "front-squat",
    name: "Front Squat",
    category: "legs",
    equipment: "barbell",
    isBodyweight: false,
    muscles: {
      primary: ["quads"],
      secondary: ["glutes"],
    },
  },
  {
    id: "leg-press",
    name: "Leg Press",
    category: "legs",
    equipment: "machine",
    isBodyweight: false,
    muscles: {
      primary: ["quads", "glutes"],
      secondary: ["hamstrings"],
    },
  },
  {
    id: "hack-squat",
    name: "Hack Squat",
    category: "legs",
    equipment: "machine",
    isBodyweight: false,
    muscles: {
      primary: ["quads"],
      secondary: ["glutes"],
    },
  },
  {
    id: "leg-extension",
    name: "Leg Extension",
    category: "legs",
    equipment: "machine",
    isBodyweight: false,
    muscles: {
      primary: ["quads"],
      secondary: [],
    },
  },
  {
    id: "bulgarian-split-squat",
    name: "Bulgarian Split Squat",
    category: "legs",
    equipment: "dumbbell",
    isBodyweight: false,
    muscles: {
      primary: ["quads", "glutes"],
      secondary: ["hamstrings"],
    },
  },
  {
    id: "lunge",
    name: "Lunge",
    category: "legs",
    equipment: "dumbbell",
    isBodyweight: false,
    muscles: {
      primary: ["quads", "glutes"],
      secondary: ["hamstrings"],
    },
  },
  {
    id: "goblet-squat",
    name: "Goblet Squat",
    category: "legs",
    equipment: "kettlebell",
    isBodyweight: false,
    muscles: {
      primary: ["quads", "glutes"],
      secondary: [],
    },
  },

  // ─── LEGS — Hamstrings and Glutes ────────────────────────────
  {
    id: "romanian-deadlift",
    name: "Romanian Deadlift",
    category: "legs",
    equipment: "barbell",
    isBodyweight: false,
    muscles: {
      primary: ["hamstrings", "glutes"],
      secondary: ["lower-back"],
    },
  },
  {
    id: "leg-curl",
    name: "Leg Curl",
    category: "legs",
    equipment: "machine",
    isBodyweight: false,
    muscles: {
      primary: ["hamstrings"],
      secondary: [],
    },
  },
  {
    id: "nordic-curl",
    name: "Nordic Curl",
    category: "legs",
    equipment: "bodyweight",
    isBodyweight: true,
    muscles: {
      primary: ["hamstrings"],
      secondary: [],
    },
  },
  {
    id: "hip-thrust",
    name: "Hip Thrust",
    category: "legs",
    equipment: "barbell",
    isBodyweight: false,
    muscles: {
      primary: ["glutes"],
      secondary: ["hamstrings"],
    },
  },
  {
    id: "glute-bridge",
    name: "Glute Bridge",
    category: "legs",
    equipment: "bodyweight",
    isBodyweight: true,
    muscles: {
      primary: ["glutes"],
      secondary: ["hamstrings"],
    },
  },
  {
    id: "cable-kickback",
    name: "Cable Kickback",
    category: "legs",
    equipment: "cable",
    isBodyweight: false,
    muscles: {
      primary: ["glutes"],
      secondary: [],
    },
  },
  {
    id: "sumo-deadlift",
    name: "Sumo Deadlift",
    category: "legs",
    equipment: "barbell",
    isBodyweight: false,
    muscles: {
      primary: ["glutes", "adductors"],
      secondary: ["hamstrings", "lower-back"],
    },
  },

  // ─── LEGS — Calves ───────────────────────────────────────────
  {
    id: "standing-calf-raise",
    name: "Standing Calf Raise",
    category: "legs",
    equipment: "machine",
    isBodyweight: false,
    muscles: {
      primary: ["calves"],
      secondary: [],
    },
  },
  {
    id: "seated-calf-raise",
    name: "Seated Calf Raise",
    category: "legs",
    equipment: "machine",
    isBodyweight: false,
    muscles: {
      primary: ["calves"],
      secondary: [],
    },
  },
  {
    id: "donkey-calf-raise",
    name: "Donkey Calf Raise",
    category: "legs",
    equipment: "machine",
    isBodyweight: false,
    muscles: {
      primary: ["calves"],
      secondary: [],
    },
  },

  // ─── CORE ────────────────────────────────────────────────────
  {
    id: "plank",
    name: "Plank",
    category: "core",
    equipment: "bodyweight",
    isBodyweight: true,
    muscles: {
      primary: ["abs"],
      secondary: ["obliques"],
    },
  },
  {
    id: "crunch",
    name: "Crunch",
    category: "core",
    equipment: "bodyweight",
    isBodyweight: true,
    muscles: {
      primary: ["abs"],
      secondary: [],
    },
  },
  {
    id: "cable-crunch",
    name: "Cable Crunch",
    category: "core",
    equipment: "cable",
    isBodyweight: false,
    muscles: {
      primary: ["abs"],
      secondary: [],
    },
  },
  {
    id: "leg-raise",
    name: "Leg Raise",
    category: "core",
    equipment: "bodyweight",
    isBodyweight: true,
    muscles: {
      primary: ["abs", "hip-flexors"],
      secondary: [],
    },
  },
  {
    id: "hanging-leg-raise",
    name: "Hanging Leg Raise",
    category: "core",
    equipment: "bodyweight",
    isBodyweight: true,
    muscles: {
      primary: ["abs", "hip-flexors"],
      secondary: [],
    },
  },
  {
    id: "russian-twist",
    name: "Russian Twist",
    category: "core",
    equipment: "bodyweight",
    isBodyweight: true,
    muscles: {
      primary: ["obliques"],
      secondary: ["abs"],
    },
  },
  {
    id: "side-plank",
    name: "Side Plank",
    category: "core",
    equipment: "bodyweight",
    isBodyweight: true,
    muscles: {
      primary: ["obliques"],
      secondary: ["abs"],
    },
  },
  {
    id: "ab-wheel",
    name: "Ab Wheel",
    category: "core",
    equipment: "other",
    isBodyweight: false,
    muscles: {
      primary: ["abs"],
      secondary: ["obliques"],
    },
  },
  {
    id: "back-extension",
    name: "Back Extension",
    category: "core",
    equipment: "machine",
    isBodyweight: false,
    muscles: {
      primary: ["lower-back"],
      secondary: ["glutes"],
    },
  },
  {
    id: "good-morning",
    name: "Good Morning",
    category: "core",
    equipment: "barbell",
    isBodyweight: false,
    muscles: {
      primary: ["lower-back", "hamstrings"],
      secondary: [],
    },
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

export const getExerciseById = (id: string): Exercise | undefined =>
  EXERCISES.find((e) => e.id === id);

export const getExercisesByCategory = (category: string): Exercise[] =>
  EXERCISES.filter((e) => e.category === category);

export const getExercisesByEquipment = (equipment: string): Exercise[] =>
  EXERCISES.filter((e) => e.equipment === equipment);