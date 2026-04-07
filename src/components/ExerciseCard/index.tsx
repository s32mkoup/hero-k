import type { LoggedExercise } from "../../models/types";
import { getMuscleLabel } from "../../data/muscles";

interface ExerciseCardProps {
  exercise: LoggedExercise;
  isActive?: boolean;
  onPress?: () => void;
}

export default function ExerciseCard({
  exercise,
  isActive = false,
  onPress,
}: ExerciseCardProps) {
  const completedSets = exercise.sets.filter((s) => s.completed).length;
  const totalSets = exercise.sets.length;
  const allDone = totalSets > 0 && completedSets === totalSets;

  return (
    <button
      onClick={onPress}
      className={`w-full text-left px-4 py-4 rounded-2xl border-2 min-h-[72px] transition-colors active:opacity-80 ${
        isActive
          ? "border-[#7C3AED] bg-[#F3F0FF]"
          : allDone
          ? "border-[#A78BFA] bg-white"
          : "border-[#E5E7EB] bg-white"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`font-semibold text-base leading-tight ${
            isActive ? "text-[#7C3AED]" : "text-[#1E1B4B]"
          }`}
        >
          {exercise.exerciseName}
        </span>
        <span
          className={`text-sm shrink-0 font-medium ${
            allDone ? "text-[#7C3AED]" : "text-[#6B7280]"
          }`}
        >
          {completedSets}/{totalSets}
        </span>
      </div>

      {(exercise.muscles.primary.length > 0 ||
        exercise.muscles.secondary.length > 0) && (
        <div className="mt-2 flex flex-wrap gap-1">
          {exercise.muscles.primary.map((m) => (
            <span
              key={m}
              className="px-2 py-0.5 rounded-full bg-[#7C3AED] text-white text-xs font-medium"
            >
              {getMuscleLabel(m)}
            </span>
          ))}
          {exercise.muscles.secondary.map((m) => (
            <span
              key={m}
              className="px-2 py-0.5 rounded-full bg-[#E5E7EB] text-[#6B7280] text-xs"
            >
              {getMuscleLabel(m)}
            </span>
          ))}
        </div>
      )}
    </button>
  );
}
