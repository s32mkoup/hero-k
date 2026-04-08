import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/db";
import { calculateSessionDuration, calculateSessionVolume, formatDate } from "../services/sessionService";
import BodyViewer from "../components/BodyViewer";
import type { MuscleId } from "../models/types";

export default function HistoryDetail() {
  const navigate = useNavigate();
  const { sessionId, date } = useParams<{ sessionId?: string; date?: string }>();
  const [bodyView, setBodyView] = useState<"front" | "back">("front");

  const session = useLiveQuery(
    async () => {
      if (sessionId) {
        const exactSession = await db.sessions.get(sessionId);
        if (!exactSession || exactSession.status !== "completed") {
          return null;
        }
        return exactSession;
      }

      if (!date) return null;
      const sessions = await db.sessions.where("date").equals(date).toArray();
      return (
        sessions
          .filter((session) => session.status === "completed")
          .sort((a, b) => (b.startedAt ?? "").localeCompare(a.startedAt ?? ""))[0] ?? null
      );
    },
    [date, sessionId]
  );

  if (session === undefined) {
    return (
      <div className="min-h-screen bg-[#F8F7FF] flex items-center justify-center">
        <p className="text-[#6B7280]">Loading…</p>
      </div>
    );
  }

  if (session === null) {
    return (
      <div className="min-h-screen bg-[#F8F7FF] flex flex-col items-center justify-center gap-4">
        <p className="text-[#6B7280]">Session not found.</p>
        <button onClick={() => navigate("/history")} className="px-6 py-3 bg-[#7C3AED] text-white rounded-xl font-bold">
          Back
        </button>
      </div>
    );
  }

  const duration = calculateSessionDuration(session.startedAt, session.completedAt);
  const volume = calculateSessionVolume(session);

  const muscles = new Set<MuscleId>();
  session.exercises.forEach((e) => {
    e.muscles.primary.forEach((m) => muscles.add(m));
    e.muscles.secondary.forEach((m) => muscles.add(m));
  });
  const workoutMuscles = Array.from(muscles);

  return (
    <div className="min-h-screen bg-[#F8F7FF] pb-20">
      {/* Header */}
      <div className="px-5 pt-12 pb-4 flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-white border border-[#E5E7EB]"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1E1B4B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <div>
          <h1 className="text-xl font-bold text-[#1E1B4B]">
            {session.isRestDay ? "Rest Day" : (session.templateName ?? "Workout")}
          </h1>
          <p className="text-sm text-[#6B7280]">{formatDate(session.date)}</p>
        </div>
      </div>

      {session.isRestDay ? (
        <div className="mx-5 p-6 bg-white rounded-2xl border border-[#E5E7EB] text-center">
          <span className="text-4xl">😴</span>
          <p className="mt-2 text-[#6B7280] font-medium">Rest day</p>
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="mx-5 mb-4 grid grid-cols-3 gap-3">
            {[
              { label: "Duration", value: duration ?? "—" },
              { label: "Exercises", value: String(session.exercises.length) },
              { label: "Volume", value: volume > 0 ? `${volume.toLocaleString()}kg` : "—" },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white rounded-2xl p-3 text-center border border-[#E5E7EB]">
                <p className="text-base font-bold text-[#7C3AED]">{value}</p>
                <p className="text-xs text-[#6B7280] mt-0.5">{label}</p>
              </div>
            ))}
          </div>

          {/* Body viewer */}
          {workoutMuscles.length > 0 && (
            <div className="mx-5 mb-4 p-4 bg-white rounded-2xl border border-[#E5E7EB]">
              <p className="text-xs text-[#6B7280] font-medium uppercase tracking-wide mb-3">Muscles trained</p>
              <div className="flex justify-center">
                <BodyViewer
                  workoutMuscles={workoutMuscles}
                  view={bodyView}
                  onToggleView={() => setBodyView((v) => (v === "front" ? "back" : "front"))}
                />
              </div>
            </div>
          )}

          {/* Exercises */}
          <div className="mx-5">
            <p className="text-xs text-[#6B7280] font-medium uppercase tracking-wide mb-2">Exercises</p>
            <div className="flex flex-col gap-3">
              {session.exercises.map((exercise) => (
                <div key={exercise.exerciseId} className="bg-white rounded-2xl p-4 border border-[#E5E7EB]">
                  <p className="font-semibold text-[#1E1B4B] mb-2">{exercise.exerciseName}</p>
                  <div className="flex flex-col gap-1">
                    {exercise.sets
                      .filter((s) => s.completed)
                      .map((set) => (
                        <div key={set.setNumber} className="flex items-center gap-3 text-sm">
                          <span className="w-6 text-center text-[#6B7280] text-xs">{set.setNumber}</span>
                          {!set.isBodyweight && (
                            <span className="font-medium text-[#1E1B4B]">{set.weight ?? "—"} kg</span>
                          )}
                          <span className="text-[#6B7280]">{set.reps ?? "—"} reps</span>
                          {set.isBodyweight && (
                            <span className="text-xs text-[#A78BFA]">bodyweight</span>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
