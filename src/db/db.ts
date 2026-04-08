import Dexie, { Table } from "dexie";
import type {
  WorkoutTemplate,
  WorkoutSession,
  BodyWeightEntry,
  UserSettings,
} from "../models/types";
import { MY_PROGRAM_TEMPLATES } from "../data/myProgram";

export class GymDB extends Dexie {
  templates!: Table<WorkoutTemplate, string>;
  sessions!: Table<WorkoutSession, string>;
  bodyWeight!: Table<BodyWeightEntry, string>;
  settings!: Table<UserSettings, number>;

  constructor() {
    super("HeroKoupaeiDB");

    this.version(1).stores({
      templates: "id, name, createdAt",
      sessions: "id, date, templateId, isRestDay, completedAt",
      bodyWeight: "id, date",
      settings: "id",
    });

    // v2: no schema change — date index already allows multiple sessions per date.
    // Bumping version ensures existing DBs are opened cleanly after removing
    // any application-level "one session per date" guard.
    this.version(2).stores({
      templates: "id, name, createdAt",
      sessions: "id, date, templateId, isRestDay, completedAt",
      bodyWeight: "id, date",
      settings: "id",
    });

    this.version(3)
      .stores({
        templates: "id, name, createdAt",
        sessions: "id, date, templateId, status, isRestDay, completedAt, lastActiveAt",
        bodyWeight: "id, date",
        settings: "id",
      })
      .upgrade(async (tx) => {
        await tx
          .table("sessions")
          .toCollection()
          .modify((session: WorkoutSession) => {
            session.status = session.completedAt !== null || session.isRestDay
              ? "completed"
              : "in_progress";
            session.lastActiveAt =
              session.completedAt ?? session.startedAt ?? session.lastActiveAt ?? null;
            session.currentExerciseIndex = session.currentExerciseIndex ?? 0;
          });
      });

    // Initialize default settings on first run
    this.on("ready", async () => {
      const count = await this.settings.count();
      if (count === 0) {
        await this.settings.add({
          id: 1,
          unit: "kg",
          defaultRestSeconds: 90,
          reminderEnabled: false,
          reminderTime: "08:00",
          currentBodyWeight: null,
        });
      }

      const templateCount = await this.templates.count();
      if (templateCount === 0) {
        await this.templates.bulkAdd(MY_PROGRAM_TEMPLATES);
      }
    });
  }
}

export const db = new GymDB(); 
