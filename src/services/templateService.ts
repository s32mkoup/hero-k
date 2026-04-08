import { db } from "../db/db";
import type { WorkoutTemplate, TemplateExercise } from "../models/types";
import { v4 as uuidv4 } from "uuid";
import { getCurrentDateKey } from "./dateTimeService";

// ─── Get ──────────────────────────────────────────────────────────────────────

export const getAllTemplates = async (): Promise<WorkoutTemplate[]> => {
  return await db.templates.orderBy("createdAt").toArray();
};

export const getTemplateById = async (
  id: string
): Promise<WorkoutTemplate | undefined> => {
  return await db.templates.get(id);
};

// ─── Create ───────────────────────────────────────────────────────────────────

export const createTemplate = async (
  name: string,
  exercises: TemplateExercise[],
  sessionNote?: string
): Promise<WorkoutTemplate> => {
  const now = getCurrentDateKey();
  const template: WorkoutTemplate = {
    id: uuidv4(),
    name,
    exercises,
    sessionNote,
    createdAt: now,
    updatedAt: now,
  };
  await db.templates.add(template);
  return template;
};

// ─── Update ───────────────────────────────────────────────────────────────────

export const updateTemplate = async (
  id: string,
  name: string,
  exercises: TemplateExercise[],
  sessionNote?: string
): Promise<void> => {
  const now = getCurrentDateKey();
  await db.templates.update(id, { name, exercises, sessionNote, updatedAt: now });
};

// ─── Delete ───────────────────────────────────────────────────────────────────

export const deleteTemplate = async (id: string): Promise<void> => {
  await db.templates.delete(id);
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

export const buildTemplateExercise = (
  exerciseId: string,
  order: number,
  defaultSets: number = 3,
  defaultReps: number = 10,
  defaultWeight: number | null = null,
  restSeconds: number = 90
): TemplateExercise => ({
  exerciseId,
  order,
  defaultSets,
  defaultReps,
  defaultWeight,
  restSeconds,
});
