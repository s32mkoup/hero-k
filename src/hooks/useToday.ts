import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/db";
import { getTodayDate } from "../services/sessionService";
import type { MuscleId, WorkoutSession } from "../models/types";
import { getYesterdayDateKey } from "../services/dateTimeService";

export const useToday = () => {
  const todayDate = getTodayDate();

  const todaySessions = useLiveQuery(
    () => db.sessions.where("date").equals(todayDate).toArray(),
    [todayDate]
  );

  const recentSessions = useLiveQuery(
    () =>
      db.sessions
        .orderBy("date")
        .reverse()
        .filter(
          (s) =>
            !s.isRestDay &&
            s.status === "completed"
        )
        .toArray(),
    [todayDate]
  );

  const yesterdaySessions = useLiveQuery(() => {
    const yesterdayDate = getYesterdayDateKey();
    return db.sessions.where("date").equals(yesterdayDate).toArray();
  }, []);

  // True if any session today is a completed workout (not a rest day)
  const hasWorkedOutToday =
    (todaySessions ?? []).some((s) => !s.isRestDay && s.status === "completed");

  // True only if sessions exist and ALL are rest days
  const isRestDayToday =
    (todaySessions ?? []).length > 0 &&
    (todaySessions ?? []).every((s) => s.isRestDay);

  const getMusclesTrainedToday = (): MuscleId[] => {
    const muscleSet = new Set<MuscleId>();
    (todaySessions ?? [])
      .filter((s) => !s.isRestDay)
      .forEach((s) => {
        s.exercises.forEach((e) => {
          e.muscles.primary.forEach((m) => muscleSet.add(m));
          e.muscles.secondary.forEach((m) => muscleSet.add(m));
        });
      });
    return Array.from(muscleSet);
  };

  const getLastWorkoutSummary = (session: WorkoutSession | undefined): string => {
    if (!session || session.isRestDay) return "Rest day";
    if (session.exercises.length === 0) return "No exercises logged";
    const count = session.exercises.length;
    const totalSets = session.exercises.reduce(
      (acc, e) => acc + e.sets.filter((s) => s.completed).length,
      0
    );
    return `${count} exercises · ${totalSets} sets`;
  };

  return {
    todayDate,
    todaySessions,
    recentSessions,
    yesterdaySessions,
    hasWorkedOutToday,
    isRestDayToday,
    getMusclesTrainedToday,
    getLastWorkoutSummary,
  };
};
