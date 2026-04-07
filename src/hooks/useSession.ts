import { useState, useCallback } from "react";
import { db } from "../db/db";
import {
  createSession,
  updateSessionExercises,
  completeSession,
  getLastSessionForExercise,
} from "../services/sessionService";
import { getExerciseById } from "../data/exercises";
import type {
  WorkoutSession,
  WorkoutTemplate,
  LoggedExercise,
  LoggedSet,
} from "../models/types";

export const useSession = () => {
  const [activeSession, setActiveSession] = useState<WorkoutSession | null>(
    null
  );
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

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

        const updatedSession = { ...session, exercises };
        await updateSessionExercises(session.id, exercises);
        setActiveSession(updatedSession);
        setCurrentExerciseIndex(0);
        return updatedSession;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // ─── Navigate Exercises ─────────────────────────────────────────────────────

  const goToNextExercise = useCallback(() => {
    if (!activeSession) return;
    setCurrentExerciseIndex((prev) =>
      Math.min(prev + 1, activeSession.exercises.length - 1)
    );
  }, [activeSession]);

  const goToPreviousExercise = useCallback(() => {
    setCurrentExerciseIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  const goToExercise = useCallback((index: number) => {
    setCurrentExerciseIndex(index);
  }, []);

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
      setActiveSession(updatedSession);
      await updateSessionExercises(activeSession.id, updatedExercises);
    },
    [activeSession]
  );

  const completeSet = useCallback(
    async (exerciseIndex: number, setIndex: number) => {
      await updateSet(exerciseIndex, setIndex, {
        completed: true,
        completedAt: new Date().toISOString(),
      });
    },
    [updateSet]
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
      setActiveSession(updatedSession);
      await updateSessionExercises(activeSession.id, updatedExercises);
    },
    [activeSession]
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
      setActiveSession(updatedSession);
      await updateSessionExercises(activeSession.id, updatedExercises);
    },
    [activeSession]
  );

  // ─── Finish ─────────────────────────────────────────────────────────────────

  const finishSession = useCallback(async (): Promise<import("../models/types").WorkoutSession | null> => {
    if (!activeSession) return null;
    await completeSession(activeSession.id);
    const completed = await db.sessions.get(activeSession.id);
    setActiveSession(completed ?? null);
    return completed ?? null;
  }, [activeSession]);

  const cancelSession = useCallback(async () => {
    if (!activeSession) return;
    await db.sessions.delete(activeSession.id);
    setActiveSession(null);
    setCurrentExerciseIndex(0);
  }, [activeSession]);

  const clearSession = useCallback(() => {
    setActiveSession(null);
    setCurrentExerciseIndex(0);
  }, []);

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
    cancelSession,
    clearSession,
  };
};