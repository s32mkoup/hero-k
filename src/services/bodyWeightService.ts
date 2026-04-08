import { db } from "../db/db";
import type { BodyWeightEntry } from "../models/types";
import { v4 as uuidv4 } from "uuid";
import { addDaysToDateKey, getCurrentDateKey } from "./dateTimeService";

// ─── Get ──────────────────────────────────────────────────────────────────────

export const getAllBodyWeightEntries = async (): Promise<BodyWeightEntry[]> => {
  return await db.bodyWeight.orderBy("date").toArray();
};

export const getBodyWeightByDate = async (
  date: string
): Promise<BodyWeightEntry | undefined> => {
  return await db.bodyWeight.where("date").equals(date).first();
};

export const getRecentBodyWeight = async (
  days: number = 30
): Promise<BodyWeightEntry[]> => {
  const cutoffDate = addDaysToDateKey(getCurrentDateKey(), -days);
  return await db.bodyWeight
    .where("date")
    .aboveOrEqual(cutoffDate)
    .sortBy("date");
};

export const getLatestBodyWeight = async (): Promise<BodyWeightEntry | undefined> => {
  return await db.bodyWeight.orderBy("date").last();
};

// ─── Create / Update ──────────────────────────────────────────────────────────

export const logBodyWeight = async (
  date: string,
  weight: number,
  unit: "kg" | "lbs"
): Promise<BodyWeightEntry> => {
  const existing = await getBodyWeightByDate(date);
  if (existing) {
    await db.bodyWeight.update(existing.id, { weight, unit });
    return { ...existing, weight, unit };
  }
  const entry: BodyWeightEntry = {
    id: uuidv4(),
    date,
    weight,
    unit,
  };
  await db.bodyWeight.add(entry);
  return entry;
};

// ─── Delete ───────────────────────────────────────────────────────────────────

export const deleteBodyWeightEntry = async (id: string): Promise<void> => {
  await db.bodyWeight.delete(id);
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

export const convertWeight = (
  weight: number,
  from: "kg" | "lbs",
  to: "kg" | "lbs"
): number => {
  if (from === to) return weight;
  if (from === "kg" && to === "lbs") return Math.round(weight * 2.2046 * 10) / 10;
  return Math.round((weight / 2.2046) * 10) / 10;
};
