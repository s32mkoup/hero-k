import { db } from "../db/db";
import type { WorkoutSession, LoggedExercise } from "../models/types";
import { v4 as uuidv4 } from "uuid";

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
    .filter((s) => !s.isRestDay)
    .limit(limit)
    .toArray();
};

export const getAllSessions = async (): Promise<WorkoutSession[]> => {
  return await db.sessions.orderBy("date").reverse().toArray();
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
      if (beforeDate && s.date >= beforeDate) return false;
      return s.exercises.some((e) => e.exerciseId === exerciseId);
    })
    .first();
  return sessions;
};

// ─── Create ───────────────────────────────────────────────────────────────────

export const createSession = async (
  date: string,
  templateId: string | null,
  templateName: string | null
): Promise<WorkoutSession> => {
  const session: WorkoutSession = {
    id: uuidv4(),
    date,
    templateId,
    templateName,
    isRestDay: false,
    startedAt: new Date().toISOString(),
    completedAt: null,
    notes: "",
    exercises: [],
  };
  await db.sessions.add(session);
  return session;
};

export const createRestDay = async (date: string): Promise<WorkoutSession> => {
  const existing = await db.sessions.where("date").equals(date).toArray();
  // If all sessions for today are already rest days, return the first one
  if (existing.length > 0 && existing.every((s) => s.isRestDay)) {
    return existing[0];
  }
  // If there are workout sessions, mark them all as rest days
  if (existing.length > 0) {
    await Promise.all(
      existing.map((s) => db.sessions.update(s.id, { isRestDay: true, exercises: [] }))
    );
    return { ...existing[0], isRestDay: true, exercises: [] };
  }
  const session: WorkoutSession = {
    id: uuidv4(),
    date,
    templateId: null,
    templateName: null,
    isRestDay: true,
    startedAt: null,
    completedAt: null,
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
  await db.sessions.update(sessionId, { exercises });
};

export const completeSession = async (sessionId: string): Promise<void> => {
  await db.sessions.update(sessionId, {
    completedAt: new Date().toISOString(),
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
  return new Date().toISOString().split("T")[0];
};

export const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString("en-US", {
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
      .filter((s) => !s.isRestDay && s.completedAt !== null)
      .map((s) => s.date)
  );

  let streak = 0;
  const today = new Date();

  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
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