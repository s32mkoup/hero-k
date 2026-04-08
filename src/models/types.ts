// ─── Muscle System ───────────────────────────────────────────────────────────

export type MuscleId =
  | "chest"
  | "anterior-deltoid"
  | "lateral-deltoid"
  | "posterior-deltoid"
  | "biceps"
  | "triceps"
  | "forearms"
  | "upper-traps"
  | "lats"
  | "rhomboids"
  | "lower-back"
  | "abs"
  | "obliques"
  | "glutes"
  | "quads"
  | "hamstrings"
  | "calves"
  | "hip-flexors"
  | "adductors";

export type MuscleGroup = "push" | "pull" | "legs" | "core";

export type EquipmentType =
  | "barbell"
  | "dumbbell"
  | "cable"
  | "machine"
  | "bodyweight"
  | "kettlebell"
  | "band"
  | "other";

// ─── Exercise Library (static) ───────────────────────────────────────────────

export interface Exercise {
  id: string;
  name: string;
  category: MuscleGroup;
  equipment: EquipmentType;
  isBodyweight: boolean;
  muscles: {
    primary: MuscleId[];
    secondary: MuscleId[];
  };
}

// ─── Templates ───────────────────────────────────────────────────────────────

export interface TemplateExercise {
  exerciseId: string;
  order: number;
  defaultSets: number;
  defaultReps: number;
  defaultWeight: number | null;
  restSeconds: number;
  coachingNote?: string;
}

export interface WorkoutTemplate {
  id: string;
  name: string;
  exercises: TemplateExercise[];
  sessionNote?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Sessions ────────────────────────────────────────────────────────────────

export type WorkoutSessionStatus = "in_progress" | "completed";

export interface LoggedSet {
  setNumber: number;
  reps: number | null;
  weight: number | null;
  isBodyweight: boolean;
  completed: boolean;
  completedAt: string;
}

export interface LoggedExercise {
  exerciseId: string;
  exerciseName: string;
  muscles: {
    primary: MuscleId[];
    secondary: MuscleId[];
  };
  order: number;
  sets: LoggedSet[];
}

export interface WorkoutSession {
  id: string;
  date: string;
  templateId: string | null;
  templateName: string | null;
  status: WorkoutSessionStatus;
  isRestDay: boolean;
  startedAt: string | null;
  completedAt: string | null;
  lastActiveAt: string | null;
  currentExerciseIndex: number;
  notes: string;
  exercises: LoggedExercise[];
}

// ─── Body Weight ─────────────────────────────────────────────────────────────

export interface BodyWeightEntry {
  id: string;
  date: string;
  weight: number;
  unit: "kg" | "lbs";
}

// ─── Settings ────────────────────────────────────────────────────────────────

export interface UserSettings {
  id: 1;
  unit: "kg" | "lbs";
  defaultRestSeconds: number;
  reminderEnabled: boolean;
  reminderTime: string;
  currentBodyWeight: number | null;
}

// ─── Progress / Charts ───────────────────────────────────────────────────────

export interface ProgressDataPoint {
  date: string;
  value: number;
}

export interface ComparisonCard {
  label: string;
  current: number;
  previous: number;
  unit: string;
}
