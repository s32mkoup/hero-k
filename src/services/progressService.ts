import { db } from "../db/db";
import type { ProgressDataPoint, ComparisonCard } from "../models/types";

// ─── Exercise Progress ────────────────────────────────────────────────────────

export const getWeightProgressForExercise = async (
  exerciseId: string
): Promise<ProgressDataPoint[]> => {
  const sessions = await db.sessions
    .orderBy("date")
    .filter((s) => !s.isRestDay)
    .toArray();

  const points: ProgressDataPoint[] = [];

  for (const session of sessions) {
    const exercise = session.exercises.find(
      (e) => e.exerciseId === exerciseId
    );
    if (!exercise) continue;

    const maxWeight = Math.max(
      ...exercise.sets
        .filter((s) => s.completed && s.weight !== null)
        .map((s) => s.weight ?? 0)
    );

    if (maxWeight > 0) {
      points.push({ date: session.date, value: maxWeight });
    }
  }

  return points;
};

export const getRepsProgressForExercise = async (
  exerciseId: string
): Promise<ProgressDataPoint[]> => {
  const sessions = await db.sessions
    .orderBy("date")
    .filter((s) => !s.isRestDay)
    .toArray();

  const points: ProgressDataPoint[] = [];

  for (const session of sessions) {
    const exercise = session.exercises.find(
      (e) => e.exerciseId === exerciseId
    );
    if (!exercise) continue;

    const maxReps = Math.max(
      ...exercise.sets
        .filter((s) => s.completed && s.reps !== null)
        .map((s) => s.reps ?? 0)
    );

    if (maxReps > 0) {
      points.push({ date: session.date, value: maxReps });
    }
  }

  return points;
};

// ─── Workouts Per Week ────────────────────────────────────────────────────────

export const getWorkoutsPerWeek = async (
  weeksBack: number = 8
): Promise<ProgressDataPoint[]> => {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - weeksBack * 7);
  const cutoffDate = cutoff.toISOString().split("T")[0];

  const sessions = await db.sessions
    .where("date")
    .aboveOrEqual(cutoffDate)
    .filter((s) => !s.isRestDay && s.completedAt !== null)
    .toArray();

  const weekMap = new Map<string, number>();

  for (const session of sessions) {
    const weekKey = getWeekKey(session.date);
    weekMap.set(weekKey, (weekMap.get(weekKey) ?? 0) + 1);
  }

  return Array.from(weekMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, value]) => ({ date, value }));
};

// ─── Volume Progress ──────────────────────────────────────────────────────────

export const getVolumeProgress = async (
  daysBack: number = 60
): Promise<ProgressDataPoint[]> => {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - daysBack);
  const cutoffDate = cutoff.toISOString().split("T")[0];

  const sessions = await db.sessions
    .where("date")
    .aboveOrEqual(cutoffDate)
    .filter((s) => !s.isRestDay)
    .toArray();

  return sessions.map((session) => {
    const volume = session.exercises.reduce((total, exercise) => {
      return (
        total +
        exercise.sets
          .filter((s) => s.completed && !s.isBodyweight && s.weight && s.reps)
          .reduce(
            (setTotal, s) => setTotal + (s.weight ?? 0) * (s.reps ?? 0),
            0
          )
      );
    }, 0);
    return { date: session.date, value: volume };
  });
};

// ─── Comparison Cards ─────────────────────────────────────────────────────────

export const getWeekComparison = async (): Promise<ComparisonCard> => {
  const now = new Date();
  const thisWeekStart = getWeekStart(now);
  const lastWeekStart = new Date(thisWeekStart);
  lastWeekStart.setDate(lastWeekStart.getDate() - 7);

  const thisWeekKey = thisWeekStart.toISOString().split("T")[0];
  const lastWeekKey = lastWeekStart.toISOString().split("T")[0];

  const allSessions = await db.sessions
    .filter((s) => !s.isRestDay && s.completedAt !== null)
    .toArray();

  const thisWeekCount = allSessions.filter(
    (s) => s.date >= thisWeekKey
  ).length;

  const lastWeekCount = allSessions.filter(
    (s) => s.date >= lastWeekKey && s.date < thisWeekKey
  ).length;

  return {
    label: "This week vs last week",
    current: thisWeekCount,
    previous: lastWeekCount,
    unit: "workouts",
  };
};

export const getMonthComparison = async (): Promise<ComparisonCard> => {
  const now = new Date();
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .split("T")[0];
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    .toISOString()
    .split("T")[0];

  const allSessions = await db.sessions
    .filter((s) => !s.isRestDay && s.completedAt !== null)
    .toArray();

  const thisMonthCount = allSessions.filter(
    (s) => s.date >= thisMonthStart
  ).length;

  const lastMonthCount = allSessions.filter(
    (s) => s.date >= lastMonthStart && s.date < thisMonthStart
  ).length;

  return {
    label: "This month vs last month",
    current: thisMonthCount,
    previous: lastMonthCount,
    unit: "workouts",
  };
};

export const getBodyWeightComparison = async (): Promise<ComparisonCard> => {
  const entries = await db.bodyWeight.orderBy("date").toArray();

  if (entries.length === 0) {
    return { label: "Body weight", current: 0, previous: 0, unit: "kg" };
  }

  const latest = entries[entries.length - 1];

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const sevenDaysAgoKey = sevenDaysAgo.toISOString().split("T")[0];

  const previous = entries
    .filter((e) => e.date <= sevenDaysAgoKey)
    .pop();

  return {
    label: "Body weight vs 7 days ago",
    current: latest.weight,
    previous: previous?.weight ?? latest.weight,
    unit: latest.unit,
  };
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getWeekStart = (date: Date): Date => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return d;
};

const getWeekKey = (dateStr: string): string => {
  const date = new Date(dateStr);
  const weekStart = getWeekStart(date);
  return weekStart.toISOString().split("T")[0];
};