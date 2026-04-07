import { useState, useEffect } from "react";
import {
  getWeightProgressForExercise,
  getRepsProgressForExercise,
  getWorkoutsPerWeek,
  getVolumeProgress,
  getWeekComparison,
  getMonthComparison,
  getBodyWeightComparison,
} from "../services/progressService";
import { getAllBodyWeightEntries } from "../services/bodyWeightService";
import type { ProgressDataPoint, ComparisonCard } from "../models/types";

export const useProgress = (selectedExerciseId?: string) => {
  const [weightProgress, setWeightProgress] = useState<ProgressDataPoint[]>([]);
  const [repsProgress, setRepsProgress] = useState<ProgressDataPoint[]>([]);
  const [workoutsPerWeek, setWorkoutsPerWeek] = useState<ProgressDataPoint[]>([]);
  const [volumeProgress, setVolumeProgress] = useState<ProgressDataPoint[]>([]);
  const [bodyWeightHistory, setBodyWeightHistory] = useState<ProgressDataPoint[]>([]);
  const [weekComparison, setWeekComparison] = useState<ComparisonCard | null>(null);
  const [monthComparison, setMonthComparison] = useState<ComparisonCard | null>(null);
  const [bodyWeightComparison, setBodyWeightComparison] = useState<ComparisonCard | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // ─── Load exercise-specific progress ────────────────────────────────────────

  useEffect(() => {
    if (!selectedExerciseId) {
      setWeightProgress([]);
      setRepsProgress([]);
      return;
    }

    const load = async () => {
      const [weight, reps] = await Promise.all([
        getWeightProgressForExercise(selectedExerciseId),
        getRepsProgressForExercise(selectedExerciseId),
      ]);
      setWeightProgress(weight);
      setRepsProgress(reps);
    };

    load();
  }, [selectedExerciseId]);

  // ─── Load general progress ───────────────────────────────────────────────────

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const [
          perWeek,
          volume,
          bodyWeight,
          weekComp,
          monthComp,
          bodyWeightComp,
        ] = await Promise.all([
          getWorkoutsPerWeek(8),
          getVolumeProgress(60),
          getAllBodyWeightEntries(),
          getWeekComparison(),
          getMonthComparison(),
          getBodyWeightComparison(),
        ]);

        setWorkoutsPerWeek(perWeek);
        setVolumeProgress(volume);
        setBodyWeightHistory(
          bodyWeight.map((e) => ({ date: e.date, value: e.weight }))
        );
        setWeekComparison(weekComp);
        setMonthComparison(monthComp);
        setBodyWeightComparison(bodyWeightComp);
      } finally {
        setIsLoading(false);
      }
    };

    load();
  }, []);

  // ─── Helpers ─────────────────────────────────────────────────────────────────

  const getComparisonDelta = (card: ComparisonCard): number => {
    return card.current - card.previous;
  };

  const getComparisonPercent = (card: ComparisonCard): number => {
    if (card.previous === 0) return 0;
    return Math.round(((card.current - card.previous) / card.previous) * 100);
  };

  return {
    weightProgress,
    repsProgress,
    workoutsPerWeek,
    volumeProgress,
    bodyWeightHistory,
    weekComparison,
    monthComparison,
    bodyWeightComparison,
    isLoading,
    getComparisonDelta,
    getComparisonPercent,
  };
};