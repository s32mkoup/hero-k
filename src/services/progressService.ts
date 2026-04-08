import { db } from "../db/db";
import type { ProgressDataPoint, ComparisonCard } from "../models/types";
import {
  addDaysToDateKey,
  dateKeyToUtcDate,
  getCurrentDateKey,
  getMonthStartDateKey,
  getWeekStartDateKey,
  toDateKey,
} from "./dateTimeService";

// ─── Exercise Progress ────────────────────────────────────────────────────────

export const getWeightProgressForExercise = async (
  exerciseId: string
): Promise<ProgressDataPoint[]> => {
  const sessions = await db.sessions
    .orderBy("date")
    .filter((s) => !s.isRestDay && s.status === "completed")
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
    .filter((s) => !s.isRestDay && s.status === "completed")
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
  const cutoffDate = addDaysToDateKey(getCurrentDateKey(), -(weeksBack * 7));

  const sessions = await db.sessions
    .where("date")
    .aboveOrEqual(cutoffDate)
    .filter((s) => !s.isRestDay && s.status === "completed")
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
  const cutoffDate = addDaysToDateKey(getCurrentDateKey(), -daysBack);

  const sessions = await db.sessions
    .where("date")
    .aboveOrEqual(cutoffDate)
    .filter((s) => !s.isRestDay && s.status === "completed")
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
  const thisWeekKey = getWeekStartDateKey();
  const lastWeekKey = addDaysToDateKey(thisWeekKey, -7);

  const allSessions = await db.sessions
    .filter((s) => !s.isRestDay && s.status === "completed")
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
  const thisMonthStart = getMonthStartDateKey();
  const lastMonthDate = dateKeyToUtcDate(thisMonthStart);
  lastMonthDate.setUTCMonth(lastMonthDate.getUTCMonth() - 1);
  const lastMonthStart = toDateKey({
    year: lastMonthDate.getUTCFullYear(),
    month: lastMonthDate.getUTCMonth() + 1,
    day: 1,
  });

  const allSessions = await db.sessions
    .filter((s) => !s.isRestDay && s.status === "completed")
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

  const sevenDaysAgoKey = addDaysToDateKey(getCurrentDateKey(), -7);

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

const getWeekKey = (dateStr: string): string => {
  const date = dateKeyToUtcDate(dateStr);
  const day = date.getUTCDay();
  const daysToMonday = day === 0 ? 6 : day - 1;
  date.setUTCDate(date.getUTCDate() - daysToMonday);
  return toDateKey({
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  });
};
