import { useState, useCallback, useEffect } from "react";
import { db } from "../db/db";
import {
  getInProgressSessions,
  createSession,
  updateSessionProgress,
  completeSession,
  getLastSessionForExercise,
  deleteSession,
} from "../services/sessionService";
import { getExerciseById } from "../data/exercises";
import type {
  WorkoutSession,
  WorkoutTemplate,
  LoggedExercise,
  LoggedSet,
} from "../models/types";

export interface SessionHookValue {
  activeSession: WorkoutSession | null;
  inProgressSessions: WorkoutSession[];
  currentExerciseIndex: number;
  currentExercise: LoggedExercise | null;
  isLastExercise: boolean;
  isFirstExercise: boolean;
  isLoading: boolean;
  completedSetsCount: number;
  totalSetsCount: number;
  startSession: (date: string, template: WorkoutTemplate) => Promise<WorkoutSession>;
  goToNextExercise: () => void;
  goToPreviousExercise: () => void;
  goToExercise: (index: number) => void;
  updateSet: (
    exerciseIndex: number,
    setIndex: number,
    updates: Partial<LoggedSet>
  ) => Promise<void>;
  completeSet: (exerciseIndex: number, setIndex: number) => Promise<void>;
  addSet: (exerciseIndex: number) => Promise<void>;
  removeSet: (exerciseIndex: number, setIndex: number) => Promise<void>;
  finishSession: () => Promise<WorkoutSession | null>;
  resumeSession: (sessionId: string) => Promise<void>;
  discardSessionById: (sessionId: string) => Promise<void>;
  discardAllInProgressSessions: () => Promise<void>;
  cancelSession: () => Promise<void>;
  clearSession: () => void;
}

export const useSession = (): SessionHookValue => {
  const [activeSession, setActiveSession] = useState<WorkoutSession | null>(null);
  const [inProgressSessions, setInProgressSessions] = useState<WorkoutSession[]>([]);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const sortInProgress = useCallback((sessions: WorkoutSession[]) => {
    return [...sessions].sort((a, b) =>
      (b.lastActiveAt ?? b.startedAt ?? b.date).localeCompare(
        a.lastActiveAt ?? a.startedAt ?? a.date
      )
    );
  }, []);

  const selectSession = useCallback((session: WorkoutSession | null) => {
    setActiveSession(session);
    setCurrentExerciseIndex(session?.currentExerciseIndex ?? 0);
  }, []);

  const upsertInProgressSession = useCallback(
    (session: WorkoutSession, makeActive: boolean = true) => {
      const sessionWithActivity = {
        ...session,
        lastActiveAt: new Date().toISOString(),
      };
      setInProgressSessions((prev) =>
        sortInProgress([
          sessionWithActivity,
          ...prev.filter((item) => item.id !== session.id),
        ])
      );
      if (makeActive) {
        selectSession(sessionWithActivity);
      }
    },
    [selectSession, sortInProgress]
  );

  const refreshInProgressSessions = useCallback(
    async (preferredSessionId?: string) => {
      const sessions = sortInProgress(await getInProgressSessions());
      setInProgressSessions(sessions);

      const nextActive =
        (preferredSessionId
          ? sessions.find((session) => session.id === preferredSessionId)
          : undefined) ??
        sessions[0] ??
        null;

      selectSession(nextActive);
      return sessions;
    },
    [selectSession, sortInProgress]
  );

  useEffect(() => {
    let cancelled = false;

    const loadActiveSession = async () => {
      try {
        const sessions = await getInProgressSessions();
        if (cancelled) return;
        const sortedSessions = sortInProgress(sessions);
        setInProgressSessions(sortedSessions);
        selectSession(sortedSessions[0] ?? null);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadActiveSession();

    return () => {
      cancelled = true;
    };
  }, [selectSession, sortInProgress]);

  // ─── Start ──────────────────────────────────────────────────────────────────

  const startSession = useCallback(
    async (
      date: string,
      template: WorkoutTemplate
    ): Promise<WorkoutSession> => {
      setIsLoading(true);
      try {
        const session = await createSession(date, template.id, template.name);

        const exercises: LoggedExercise[] = await Promise.all(
          template.exercises
            .sort((a, b) => a.order - b.order)
            .map(async (te) => {
              const exercise = getExerciseById(te.exerciseId);
              const lastSession = await getLastSessionForExercise(
                te.exerciseId,
                date
              );
              const lastExercise = lastSession?.exercises.find(
                (e) => e.exerciseId === te.exerciseId
              );

              const sets: LoggedSet[] = Array.from(
                { length: te.defaultSets },
                (_, i) => {
                  const lastSet = lastExercise?.sets[i];
                  return {
                    setNumber: i + 1,
                    reps: lastSet?.reps ?? te.defaultReps,
                    weight: lastSet?.weight ?? te.defaultWeight,
                    isBodyweight: exercise?.isBodyweight ?? false,
                    completed: false,
                    completedAt: "",
                  };
                }
              );

              return {
                exerciseId: te.exerciseId,
                exerciseName: exercise?.name ?? te.exerciseId,
                muscles: exercise?.muscles ?? {
                  primary: [],
                  secondary: [],
                },
                order: te.order,
                sets,
              };
            })
        );

        const updatedSession = {
          ...session,
          exercises,
          currentExerciseIndex: 0,
        };
        await updateSessionProgress(session.id, {
          exercises,
          currentExerciseIndex: 0,
        });
        upsertInProgressSession(updatedSession);
        return updatedSession;
      } finally {
        setIsLoading(false);
      }
    },
    [upsertInProgressSession]
  );

  // ─── Navigate Exercises ─────────────────────────────────────────────────────

  const goToNextExercise = useCallback(() => {
    if (!activeSession) return;
    const nextIndex = Math.min(
      currentExerciseIndex + 1,
      activeSession.exercises.length - 1
    );
    if (nextIndex === currentExerciseIndex) return;

    const updatedSession = {
      ...activeSession,
      currentExerciseIndex: nextIndex,
    };
    upsertInProgressSession(updatedSession);
    void updateSessionProgress(activeSession.id, {
      currentExerciseIndex: nextIndex,
    });
  }, [activeSession, currentExerciseIndex, upsertInProgressSession]);

  const goToPreviousExercise = useCallback(() => {
    if (!activeSession) return;
    const nextIndex = Math.max(currentExerciseIndex - 1, 0);
    if (nextIndex === currentExerciseIndex) return;

    const updatedSession = {
      ...activeSession,
      currentExerciseIndex: nextIndex,
    };
    upsertInProgressSession(updatedSession);
    void updateSessionProgress(activeSession.id, {
      currentExerciseIndex: nextIndex,
    });
  }, [activeSession, currentExerciseIndex, upsertInProgressSession]);

  const goToExercise = useCallback((index: number) => {
    if (!activeSession) return;
    const nextIndex = Math.max(0, Math.min(index, activeSession.exercises.length - 1));

    const updatedSession = {
      ...activeSession,
      currentExerciseIndex: nextIndex,
    };
    upsertInProgressSession(updatedSession);
    void updateSessionProgress(activeSession.id, {
      currentExerciseIndex: nextIndex,
    });
  }, [activeSession, upsertInProgressSession]);

  // ─── Update Sets ────────────────────────────────────────────────────────────

  const updateSet = useCallback(
    async (
      exerciseIndex: number,
      setIndex: number,
      updates: Partial<LoggedSet>
    ) => {
      if (!activeSession) return;

      const updatedExercises = activeSession.exercises.map((exercise, ei) => {
        if (ei !== exerciseIndex) return exercise;
        const updatedSets = exercise.sets.map((set, si) => {
          if (si !== setIndex) return set;
          return { ...set, ...updates };
        });
        return { ...exercise, sets: updatedSets };
      });

      const updatedSession = {
        ...activeSession,
        exercises: updatedExercises,
      };
      upsertInProgressSession(updatedSession);
      await updateSessionProgress(activeSession.id, {
        exercises: updatedExercises,
      });
    },
    [activeSession, upsertInProgressSession]
  );

  const completeSet = useCallback(
    async (exerciseIndex: number, setIndex: number) => {
      const set = activeSession?.exercises[exerciseIndex]?.sets[setIndex];
      if (!set) return;

      await updateSet(exerciseIndex, setIndex, {
        completed: !set.completed,
        completedAt: set.completed ? "" : new Date().toISOString(),
      });
    },
    [activeSession, updateSet]
  );

  const addSet = useCallback(
    async (exerciseIndex: number) => {
      if (!activeSession) return;

      const exercise = activeSession.exercises[exerciseIndex];
      const lastSet = exercise.sets[exercise.sets.length - 1];

      const newSet: LoggedSet = {
        setNumber: exercise.sets.length + 1,
        reps: lastSet?.reps ?? 10,
        weight: lastSet?.weight ?? null,
        isBodyweight: exercise.sets[0]?.isBodyweight ?? false,
        completed: false,
        completedAt: "",
      };

      const updatedExercises = activeSession.exercises.map((e, ei) => {
        if (ei !== exerciseIndex) return e;
        return { ...e, sets: [...e.sets, newSet] };
      });

      const updatedSession = {
        ...activeSession,
        exercises: updatedExercises,
      };
      upsertInProgressSession(updatedSession);
      await updateSessionProgress(activeSession.id, {
        exercises: updatedExercises,
      });
    },
    [activeSession, upsertInProgressSession]
  );

  const removeSet = useCallback(
    async (exerciseIndex: number, setIndex: number) => {
      if (!activeSession) return;

      const updatedExercises = activeSession.exercises.map((e, ei) => {
        if (ei !== exerciseIndex) return e;
        const updatedSets = e.sets
          .filter((_, si) => si !== setIndex)
          .map((s, i) => ({ ...s, setNumber: i + 1 }));
        return { ...e, sets: updatedSets };
      });

      const updatedSession = {
        ...activeSession,
        exercises: updatedExercises,
      };
      upsertInProgressSession(updatedSession);
      await updateSessionProgress(activeSession.id, {
        exercises: updatedExercises,
      });
    },
    [activeSession, upsertInProgressSession]
  );

  // ─── Finish ─────────────────────────────────────────────────────────────────

  const finishSession = useCallback(async (): Promise<import("../models/types").WorkoutSession | null> => {
    if (!activeSession) return null;
    const completedAt = new Date().toISOString();
    await completeSession(activeSession.id);
    const completed = await db.sessions.get(activeSession.id);
    const finishedSession =
      completed ?? {
        ...activeSession,
        status: "completed",
        completedAt,
      };
    const remainingSessions = sortInProgress(
      inProgressSessions.filter((session) => session.id !== activeSession.id)
    );
    setInProgressSessions(remainingSessions);
    selectSession(remainingSessions[0] ?? null);
    return finishedSession;
  }, [activeSession, inProgressSessions, selectSession, sortInProgress]);

  const resumeSession = useCallback(
    async (sessionId: string) => {
      const existingSession =
        inProgressSessions.find((session) => session.id === sessionId) ??
        (await db.sessions.get(sessionId));

      if (!existingSession || existingSession.status !== "in_progress") {
        await refreshInProgressSessions();
        return;
      }

      const resumedSession = {
        ...existingSession,
        lastActiveAt: new Date().toISOString(),
      };

      upsertInProgressSession(resumedSession);
      await updateSessionProgress(sessionId, {
        currentExerciseIndex: resumedSession.currentExerciseIndex,
      });
    },
    [inProgressSessions, refreshInProgressSessions, upsertInProgressSession]
  );

  const discardSessionById = useCallback(
    async (sessionId: string) => {
      await deleteSession(sessionId);
      const remainingSessions = sortInProgress(
        inProgressSessions.filter((session) => session.id !== sessionId)
      );
      setInProgressSessions(remainingSessions);

      if (activeSession?.id === sessionId) {
        selectSession(remainingSessions[0] ?? null);
        return;
      }

      if (activeSession) {
        const refreshedActiveSession =
          remainingSessions.find((session) => session.id === activeSession.id) ?? null;
        selectSession(refreshedActiveSession ?? remainingSessions[0] ?? null);
      }
    },
    [activeSession, inProgressSessions, selectSession, sortInProgress]
  );

  const discardAllInProgressSessions = useCallback(async () => {
    await Promise.all(inProgressSessions.map((session) => deleteSession(session.id)));
    setInProgressSessions([]);
    selectSession(null);
  }, [inProgressSessions, selectSession]);

  const cancelSession = useCallback(async () => {
    if (!activeSession) return;
    await discardSessionById(activeSession.id);
  }, [activeSession, discardSessionById]);

  const clearSession = useCallback(() => {
    void refreshInProgressSessions(activeSession?.id);
  }, [activeSession?.id, refreshInProgressSessions]);

  // ─── Derived ────────────────────────────────────────────────────────────────

  const currentExercise =
    activeSession?.exercises[currentExerciseIndex] ?? null;

  const isLastExercise =
    activeSession !== null &&
    currentExerciseIndex === activeSession.exercises.length - 1;

  const isFirstExercise = currentExerciseIndex === 0;

  const completedSetsCount =
    currentExercise?.sets.filter((s) => s.completed).length ?? 0;

  const totalSetsCount = currentExercise?.sets.length ?? 0;

  return {
    activeSession,
    inProgressSessions,
    currentExerciseIndex,
    currentExercise,
    isLastExercise,
    isFirstExercise,
    isLoading,
    completedSetsCount,
    totalSetsCount,
    startSession,
    goToNextExercise,
    goToPreviousExercise,
    goToExercise,
    updateSet,
    completeSet,
    addSet,
    removeSet,
    finishSession,
    resumeSession,
    discardSessionById,
    discardAllInProgressSessions,
    cancelSession,
    clearSession,
  };
};
