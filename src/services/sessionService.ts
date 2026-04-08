import { db } from "../db/db";
import type { WorkoutSession, LoggedExercise } from "../models/types";
import { v4 as uuidv4 } from "uuid";
import {
  addDaysToDateKey,
  formatDateKey,
  getCurrentDateKey,
} from "./dateTimeService";

const getNowIso = (): string => new Date().toISOString();

// ─── Get ──────────────────────────────────────────────────────────────────────

export const getSessionsByDate = async (
  date: string
): Promise<WorkoutSession[]> => {
  return await db.sessions.where("date").equals(date).toArray();
};

export const getLatestSessionByDate = async (
  date: string
): Promise<WorkoutSession | undefined> => {
  const sessions = await db.sessions.where("date").equals(date).toArray();
  if (sessions.length === 0) return undefined;
  return sessions.reduce((latest, s) =>
    (s.startedAt ?? "") > (latest.startedAt ?? "") ? s : latest
  );
};

export const getRecentSessions = async (
  limit: number = 10
): Promise<WorkoutSession[]> => {
  return await db.sessions
    .orderBy("date")
    .reverse()
    .filter((s) => !s.isRestDay && s.status === "completed")
    .limit(limit)
    .toArray();
};

export const getAllSessions = async (): Promise<WorkoutSession[]> => {
  return await db.sessions.orderBy("date").reverse().toArray();
};

export const getSessionById = async (
  sessionId: string
): Promise<WorkoutSession | undefined> => {
  return await db.sessions.get(sessionId);
};

export const getSessionsByTemplateId = async (
  templateId: string
): Promise<WorkoutSession[]> => {
  return await db.sessions
    .where("templateId")
    .equals(templateId)
    .sortBy("date");
};

export const getLastSessionForExercise = async (
  exerciseId: string,
  beforeDate?: string
): Promise<WorkoutSession | undefined> => {
  const sessions = await db.sessions
    .orderBy("date")
    .reverse()
    .filter((s) => {
      if (s.isRestDay) return false;
      if (s.status !== "completed") return false;
      if (beforeDate && s.date >= beforeDate) return false;
      return s.exercises.some((e) => e.exerciseId === exerciseId);
    })
    .first();
  return sessions;
};

export const getActiveSession = async (): Promise<WorkoutSession | undefined> => {
  const sessions = await getInProgressSessions();
  return sessions[0];
};

export const getInProgressSessions = async (): Promise<WorkoutSession[]> => {
  const sessions = await db.sessions
    .where("status")
    .equals("in_progress")
    .toArray();

  return sessions.sort((a, b) =>
    (b.lastActiveAt ?? b.startedAt ?? b.date).localeCompare(
      a.lastActiveAt ?? a.startedAt ?? a.date
    )
  );
};

// ─── Create ───────────────────────────────────────────────────────────────────

export const createSession = async (
  date: string,
  templateId: string | null,
  templateName: string | null
): Promise<WorkoutSession> => {
  const existingInProgress = await getInProgressSessions();
  if (existingInProgress.length > 0) {
    throw new Error(
      "Finish, resume, or discard your unfinished workout before starting a new one."
    );
  }

  const now = getNowIso();
  const session: WorkoutSession = {
    id: uuidv4(),
    date,
    templateId,
    templateName,
    status: "in_progress",
    isRestDay: false,
    startedAt: now,
    completedAt: null,
    lastActiveAt: now,
    currentExerciseIndex: 0,
    notes: "",
    exercises: [],
  };
  await db.sessions.add(session);
  return session;
};

export const createRestDay = async (date: string): Promise<WorkoutSession> => {
  const existing = await db.sessions.where("date").equals(date).toArray();
  const existingWorkout = existing.find((session) => !session.isRestDay);
  if (existingWorkout) {
    throw new Error(
      "A workout is already logged for this date. Rest days can only be added to empty days."
    );
  }

  const existingRestDay = existing.find((session) => session.isRestDay);
  if (existingRestDay) {
    return existingRestDay;
  }

  const now = getNowIso();
  const session: WorkoutSession = {
    id: uuidv4(),
    date,
    templateId: null,
    templateName: null,
    status: "completed",
    isRestDay: true,
    startedAt: null,
    completedAt: null,
    lastActiveAt: now,
    currentExerciseIndex: 0,
    notes: "",
    exercises: [],
  };
  await db.sessions.add(session);
  return session;
};

// ─── Update ───────────────────────────────────────────────────────────────────

export const updateSessionExercises = async (
  sessionId: string,
  exercises: LoggedExercise[]
): Promise<void> => {
  await db.sessions.update(sessionId, { exercises, lastActiveAt: getNowIso() });
};

export const updateSessionCurrentExerciseIndex = async (
  sessionId: string,
  currentExerciseIndex: number
): Promise<void> => {
  await db.sessions.update(sessionId, {
    currentExerciseIndex,
    lastActiveAt: getNowIso(),
  });
};

export const updateSessionProgress = async (
  sessionId: string,
  updates: Partial<Pick<WorkoutSession, "exercises" | "currentExerciseIndex">>
): Promise<void> => {
  await db.sessions.update(sessionId, {
    ...updates,
    lastActiveAt: getNowIso(),
  });
};

export const completeSession = async (sessionId: string): Promise<void> => {
  const now = getNowIso();
  await db.sessions.update(sessionId, {
    status: "completed",
    completedAt: now,
    lastActiveAt: now,
  });
};

export const updateSessionNotes = async (
  sessionId: string,
  notes: string
): Promise<void> => {
  await db.sessions.update(sessionId, { notes });
};

// ─── Delete ───────────────────────────────────────────────────────────────────

export const deleteSession = async (sessionId: string): Promise<void> => {
  await db.sessions.delete(sessionId);
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

export const getTodayDate = (): string => {
  return getCurrentDateKey();
};

export const formatDate = (date: string): string => {
  return formatDateKey(date, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
};

export const calculateSessionDuration = (
  startedAt: string | null,
  completedAt: string | null
): string | null => {
  if (!startedAt || !completedAt) return null;
  const start = new Date(startedAt).getTime();
  const end = new Date(completedAt).getTime();
  const minutes = Math.round((end - start) / 60000);
  if (minutes < 1) return "< 1 min";
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
};

export const getStreak = async (): Promise<number> => {
  const sessions = await db.sessions.orderBy("date").reverse().toArray();

  const completedDates = new Set(
    sessions
      .filter((s) => !s.isRestDay && s.status === "completed")
      .map((s) => s.date)
  );

  let streak = 0;
  const todayDateKey = getCurrentDateKey();

  for (let i = 0; i < 365; i++) {
    const dateStr = addDaysToDateKey(todayDateKey, -i);
    if (completedDates.has(dateStr)) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
};

export const calculateSessionVolume = (session: WorkoutSession): number => {
  return session.exercises.reduce((total, exercise) => {
    return (
      total +
      exercise.sets
        .filter((s) => s.completed && !s.isBodyweight && s.weight && s.reps)
        .reduce((setTotal, s) => setTotal + (s.weight ?? 0) * (s.reps ?? 0), 0)
    );
  }, 0);
};
