import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import BodyViewer from "../components/BodyViewer";
import { calculateSessionDuration } from "../services/sessionService";
import type { MuscleId, WorkoutSession } from "../models/types";

function getMusclesForSession(session: WorkoutSession): MuscleId[] {
  const muscles = new Set<MuscleId>();
  session.exercises.forEach((e) => {
    e.muscles.primary.forEach((m) => muscles.add(m));
    e.muscles.secondary.forEach((m) => muscles.add(m));
  });
  return Array.from(muscles);
}

export default function WorkoutSummary() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state ?? {}) as { session?: WorkoutSession };
  const session = state.session;

  const [bodyView, setBodyView] = useState<"front" | "back">("front");

  if (!session) {
    return (
      <div className="min-h-screen bg-[#F8F7FF] flex flex-col items-center justify-center gap-4">
        <p className="text-[#6B7280]">No workout data found.</p>
        <button
          onClick={() => navigate("/")}
          className="px-6 py-3 bg-[#7C3AED] text-white rounded-xl font-bold"
        >
          Go Home
        </button>
      </div>
    );
  }

  const duration = calculateSessionDuration(session.startedAt, session.completedAt);
  const totalSets = session.exercises.reduce(
    (acc, e) => acc + e.sets.filter((s) => s.completed).length,
    0
  );
  const muscles = getMusclesForSession(session);

  return (
    <div className="min-h-screen bg-[#F8F7FF] pb-36">
      {/* Header */}
      <div className="px-5 pt-12 pb-6 text-center">
        <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-[#7C3AED] flex items-center justify-center">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-[#1E1B4B]">Workout Complete!</h1>
        <p className="text-sm text-[#6B7280] mt-1">{session.templateName ?? "Ad-hoc workout"}</p>
      </div>

      {/* Stats */}
      <div className="mx-5 mb-4 grid grid-cols-3 gap-3">
        {[
          { label: "Duration", value: duration ?? "—" },
          { label: "Exercises", value: String(session.exercises.length) },
          { label: "Sets", value: String(totalSets) },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-2xl p-3 text-center border border-[#E5E7EB]">
            <p className="text-xl font-bold text-[#7C3AED]">{value}</p>
            <p className="text-xs text-[#6B7280] mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Body viewer */}
      {muscles.length > 0 && (
        <div className="mx-5 mb-4 p-4 bg-white rounded-2xl border border-[#E5E7EB]">
          <p className="text-xs text-[#6B7280] font-medium uppercase tracking-wide mb-3">Muscles trained</p>
          <div className="flex justify-center">
            <BodyViewer
              workoutMuscles={muscles}
              view={bodyView}
              onToggleView={() => setBodyView((v) => (v === "front" ? "back" : "front"))}
            />
          </div>
        </div>
      )}

      {/* Exercises summary */}
      <div className="mx-5 mb-6">
        <p className="text-xs text-[#6B7280] font-medium uppercase tracking-wide mb-2">Exercises</p>
        <div className="flex flex-col gap-2">
          {session.exercises.map((exercise) => {
            const completed = exercise.sets.filter((s) => s.completed);
            return (
              <div key={exercise.exerciseId} className="bg-white rounded-2xl p-4 border border-[#E5E7EB]">
                <p className="font-semibold text-[#1E1B4B]">{exercise.exerciseName}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {completed.map((set) => (
                    <span
                      key={set.setNumber}
                      className="px-2 py-0.5 bg-[#F3F0FF] text-[#7C3AED] rounded-full text-xs font-medium"
                    >
                      {set.isBodyweight
                        ? `${set.reps ?? "—"} reps`
                        : `${set.weight ?? "—"}kg × ${set.reps ?? "—"}`}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Done button — fixed above bottom nav */}
      <button
        onClick={() => navigate("/")}
        className="fixed left-0 right-0 mx-4 font-bold text-base text-white bg-[#7C3AED] active:opacity-80"
        style={{ bottom: "80px", borderRadius: "14px", padding: "16px" }}
      >
        Done
      </button>
    </div>
  );
}
