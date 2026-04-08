import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/db";
import { useSessionContext } from "../context/SessionContext";
import { EXERCISES } from "../data/exercises";
import BodyViewer from "../components/BodyViewer";
import type { MuscleId, WorkoutSession, WorkoutTemplate } from "../models/types";
import { formatDate } from "../services/sessionService";

const CAT_COLORS: Record<string, string> = {
  push: "#EF4444",
  pull: "#3B82F6",
  legs: "#22C55E",
  core: "#EAB308",
};

function getMusclesForTemplate(template: WorkoutTemplate): MuscleId[] {
  const muscles = new Set<MuscleId>();
  template.exercises.forEach((te) => {
    const ex = EXERCISES.find((e) => e.id === te.exerciseId);
    if (ex) {
      ex.muscles.primary.forEach((m) => muscles.add(m));
      ex.muscles.secondary.forEach((m) => muscles.add(m));
    }
  });
  return Array.from(muscles);
}

function getTemplateCategories(template: WorkoutTemplate): string[] {
  const cats = new Set<string>();
  template.exercises.forEach((te) => {
    const ex = EXERCISES.find((e) => e.id === te.exerciseId);
    if (ex) cats.add(ex.category);
  });
  // preferred display order
  return ["push", "pull", "legs", "core"].filter((c) => cats.has(c));
}

export default function WorkoutStart() {
  const navigate = useNavigate();
  const {
    activeSession,
    inProgressSessions,
    currentExerciseIndex,
    isLoading: sessionLoading,
    resumeSession,
    discardSessionById,
    discardAllInProgressSessions,
  } = useSessionContext();
  const templates = useLiveQuery(() => db.templates.orderBy("createdAt").toArray());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [bodyView, setBodyView] = useState<"front" | "back">("front");
  const [pendingTemplate, setPendingTemplate] = useState<WorkoutTemplate | null>(null);
  const staleSessions = inProgressSessions.filter(
    (session: WorkoutSession) => session.id !== activeSession?.id
  );

  function handleStart(template: WorkoutTemplate) {
    if (sessionLoading) return;
    if (!activeSession) {
      navigate("/workout/active", { state: { template } });
      return;
    }

    if (activeSession.templateId === template.id) {
      navigate("/workout/active");
      return;
    }

    setPendingTemplate(template);
  }

  async function handleReplaceActiveWorkout() {
    if (!pendingTemplate) return;
    await discardAllInProgressSessions();
    navigate("/workout/active", { state: { template: pendingTemplate } });
    setPendingTemplate(null);
  }

  async function handleResumeSession(sessionId: string) {
    await resumeSession(sessionId);
    navigate("/workout/active");
  }

  const activeExercise = activeSession?.exercises[currentExerciseIndex] ?? null;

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
        <h1 className="text-2xl font-bold text-[#1E1B4B]">Choose Workout</h1>
      </div>

      {activeSession && (
        <div className="mx-5 mb-4 rounded-2xl bg-[#1E1B4B] px-4 py-4 text-white">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-white/60">
                Active Workout
              </p>
              <p className="truncate text-lg font-bold">
                {activeSession.templateName ?? "Workout"}
              </p>
              <p className="mt-1 text-sm text-white/70">
                Started {formatDate(activeSession.date)} · Exercise {currentExerciseIndex + 1} of{" "}
                {activeSession.exercises.length}
              </p>
              {activeExercise && (
                <p className="mt-1 text-sm font-medium text-[#C4B5FD]">
                  Current: {activeExercise.exerciseName}
                </p>
              )}
            </div>
            <button
              onClick={() => navigate("/workout/active")}
              className="shrink-0 rounded-xl bg-white px-4 py-2 text-sm font-bold text-[#1E1B4B] active:opacity-80"
            >
              Resume
            </button>
          </div>
        </div>
      )}

      {staleSessions.length > 0 && (
        <div className="mx-5 mb-4 rounded-2xl border border-[#E5E7EB] bg-white px-4 py-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#7C3AED]">
                Recovery
              </p>
              <p className="mt-1 text-base font-bold text-[#1E1B4B]">
                Other unfinished workouts
              </p>
            </div>
            <p className="text-xs font-medium text-[#6B7280]">
              {staleSessions.length} saved
            </p>
          </div>

          <div className="mt-3 flex flex-col gap-3">
            {staleSessions.map((session: WorkoutSession) => {
              const recoveryExercise = session.exercises[session.currentExerciseIndex];
              const totalExercises = session.exercises.length;
              const progressLabel =
                totalExercises > 0
                  ? `Exercise ${Math.min(
                      session.currentExerciseIndex + 1,
                      totalExercises
                    )} of ${totalExercises}`
                  : "Setup pending";

              return (
                <div
                  key={session.id}
                  className="rounded-2xl border border-[#E5E7EB] px-4 py-3"
                >
                  <p className="text-sm font-bold text-[#1E1B4B]">
                    {session.templateName ?? "Workout"}
                  </p>
                  <p className="mt-1 text-xs text-[#6B7280]">
                    Started {formatDate(session.date)} · {progressLabel}
                  </p>
                  {recoveryExercise && (
                    <p className="mt-1 text-xs font-medium text-[#7C3AED]">
                      Current: {recoveryExercise.exerciseName}
                    </p>
                  )}

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      onClick={() => void handleResumeSession(session.id)}
                      className="rounded-xl bg-[#7C3AED] px-4 py-2 text-sm font-bold text-white active:opacity-80"
                    >
                      Resume
                    </button>
                    <button
                      onClick={() => void discardSessionById(session.id)}
                      className="rounded-xl border border-[#E5E7EB] px-4 py-2 text-sm font-semibold text-[#6B7280] active:opacity-80"
                    >
                      Discard
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Templates list */}
      <div className="mx-5 flex flex-col gap-3">
        {templates === undefined && (
          <p className="text-center text-[#6B7280] py-8">Loading…</p>
        )}

        {templates?.length === 0 && (
          <div className="p-6 bg-white rounded-2xl border border-[#E5E7EB] text-center">
            <p className="font-semibold text-[#1E1B4B]">No templates yet</p>
            <p className="text-sm text-[#6B7280] mt-1 mb-4">Create a template to start a workout</p>
            <button
              onClick={() => navigate("/templates/new")}
              className="px-6 py-2.5 bg-[#7C3AED] text-white font-semibold rounded-xl text-sm active:opacity-80"
            >
              Create Template
            </button>
          </div>
        )}

        {templates?.map((template) => {
          const isSelected = selectedId === template.id;
          const categories = getTemplateCategories(template);
          const previewMuscles = isSelected ? getMusclesForTemplate(template) : [];

          return (
            <div
              key={template.id}
              style={{
                background: "white",
                borderRadius: 18,
                border: `2px solid ${isSelected ? "#7C3AED" : "#E5E7EB"}`,
                overflow: "hidden",
              }}
            >
              {/* Card header — always visible */}
              <button
                onClick={() => setSelectedId(isSelected ? null : template.id)}
                className="w-full text-left active:opacity-80"
                style={{ padding: "16px 16px", display: "flex", alignItems: "center", gap: 12 }}
              >
                {/* Left: name + count */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p
                    style={{
                      fontSize: 17,
                      fontWeight: 700,
                      color: "#1C1C1E",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {template.name}
                  </p>
                  <p style={{ fontSize: 13, color: "#8E8E93", marginTop: 2 }}>
                    {template.exercises.length}{" "}
                    {template.exercises.length === 1 ? "exercise" : "exercises"}
                  </p>
                </div>

                {/* Right: category dots */}
                <div style={{ display: "flex", alignItems: "center", gap: 5, flexShrink: 0 }}>
                  {categories.map((cat) => (
                    <div
                      key={cat}
                      title={cat}
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        background: CAT_COLORS[cat] ?? "#7C3AED",
                      }}
                    />
                  ))}
                  <svg
                    width="18" height="18" viewBox="0 0 24 24" fill="none"
                    stroke={isSelected ? "#7C3AED" : "#C7C7CC"}
                    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                    style={{
                      marginLeft: 4,
                      transform: isSelected ? "rotate(90deg)" : "none",
                      transition: "transform 0.2s",
                    }}
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </div>
              </button>

              {/* Expanded: body preview + start */}
              {isSelected && (
                <div style={{ padding: "0 16px 16px" }}>
                  {template.sessionNote && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 10,
                        background: "#1E1B4B",
                        color: "white",
                        borderRadius: 16,
                        padding: "12px 14px",
                        marginBottom: 12,
                      }}
                    >
                      <div style={{ flexShrink: 0, marginTop: 1 }}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7z" />
                        </svg>
                      </div>
                      <p
                        style={{
                          fontSize: 13,
                          fontStyle: "italic",
                          lineHeight: 1.5,
                          color: "rgba(255,255,255,0.92)",
                        }}
                      >
                        {template.sessionNote}
                      </p>
                    </div>
                  )}

                  {/* SVG body preview */}
                  <div
                    style={{
                      background: "white",
                      borderRadius: 16,
                      padding: 16,
                      marginBottom: 12,
                      border: "1px solid #F0EDFF",
                    }}
                  >
                    <p
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        color: "#9CA3AF",
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                        textAlign: "center",
                        marginBottom: 10,
                      }}
                    >
                      Muscles trained
                    </p>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        height: 180,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          transform: "scale(0.72)",
                          transformOrigin: "top center",
                          marginBottom: -60,
                        }}
                      >
                        <BodyViewer
                          workoutMuscles={previewMuscles}
                          view={bodyView}
                          onToggleView={() =>
                            setBodyView((v) => (v === "front" ? "back" : "front"))
                          }
                        />
                      </div>
                    </div>
                  </div>

                  {/* Start button */}
                  <button
                    onClick={() => handleStart(template)}
                    className="w-full font-bold text-white active:opacity-80"
                    style={{
                      height: 50,
                      borderRadius: 14,
                      background: "#7C3AED",
                      fontSize: 15,
                    }}
                  >
                    {activeSession?.templateId === template.id
                      ? `Resume ${template.name}`
                      : `Start ${template.name}`}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {pendingTemplate && activeSession && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 px-5">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6">
            <h3 className="text-lg font-bold text-[#1E1B4B]">Active workout already in progress</h3>
            <p className="mt-2 text-sm text-[#6B7280]">
              {inProgressSessions.length > 1
                ? `You have ${inProgressSessions.length} unfinished workouts. Resume one, or discard all unfinished workouts and start ${pendingTemplate.name}.`
                : `${activeSession.templateName ?? "Workout"} is still active. Resume it, or discard it and start ${pendingTemplate.name}.`}
            </p>
            <div className="mt-5 flex flex-col gap-3">
              <button
                onClick={() => navigate("/workout/active")}
                className="min-h-[48px] rounded-xl bg-[#1E1B4B] text-sm font-bold text-white active:opacity-80"
              >
                Resume Current Workout
              </button>
              <button
                onClick={handleReplaceActiveWorkout}
                className="min-h-[48px] rounded-xl bg-[#7C3AED] text-sm font-bold text-white active:opacity-80"
              >
                {inProgressSessions.length > 1
                  ? `Discard All And Start ${pendingTemplate.name}`
                  : `Discard And Start ${pendingTemplate.name}`}
              </button>
              <button
                onClick={() => setPendingTemplate(null)}
                className="min-h-[44px] text-sm font-semibold text-[#6B7280] active:opacity-80"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
