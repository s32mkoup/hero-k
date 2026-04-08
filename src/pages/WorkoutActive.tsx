import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { useSessionContext } from "../context/SessionContext";
import { useSettings } from "../hooks/useSettings";
import { getTodayDate, getLastSessionForExercise, formatDate } from "../services/sessionService";
import { db } from "../db/db";
import bodyFrontPng from "../assets/body-front.png";
import bodyBackPng from "../assets/body-back.png";
import type { LoggedSet, WorkoutTemplate } from "../models/types";
import { getExerciseVideoGuide } from "../data/videoGuides";

// ─── Set Row ─────────────────────────────────────────────────────────────────

function ActiveSetRow({
  set,
  setIndex,
  exerciseIndex,
  showLabels,
  onUpdate,
  onComplete,
}: {
  set: LoggedSet;
  setIndex: number;
  exerciseIndex: number;
  showLabels: boolean;
  onUpdate: (ei: number, si: number, updates: Partial<LoggedSet>) => void;
  onComplete: (ei: number, si: number) => void;
}) {
  function changeReps(delta: number) {
    onUpdate(exerciseIndex, setIndex, { reps: Math.max(1, (set.reps ?? 0) + delta) });
  }

  function changeWeight(delta: number) {
    const next = Math.max(0, +((set.weight ?? 0) + delta).toFixed(1));
    onUpdate(exerciseIndex, setIndex, { weight: next });
  }

  const stepBtn: React.CSSProperties = {
    width: 32,
    height: 32,
    borderRadius: 8,
    fontSize: 18,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    background: "white",
    border: "1px solid #E5E7EB",
    color: "#1E1B4B",
  };

  const labelStyle: React.CSSProperties = {
    fontSize: 10,
    fontWeight: 600,
    color: "#9CA3AF",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    textAlign: "center",
  };

  return (
    <>
      {showLabels && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            padding: "0 12px",
            marginBottom: 2,
          }}
        >
          {/* Spacer for set number */}
          <div style={{ width: 18, flexShrink: 0 }} />
          {/* Reps label — spans − value + */}
          <div style={{ ...labelStyle, width: 32 + 5 + 26 + 5 + 32 }}>REPS</div>
          {/* Weight label — only if not bodyweight */}
          {!set.isBodyweight && (
            <>
              {/* spacer for divider */}
              <div style={{ width: 1 + 4, flexShrink: 0 }} />
              <div style={{ ...labelStyle, width: 32 + 5 + 48 + 5 + 32 }}>WEIGHT</div>
            </>
          )}
        </div>
      )}
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 5,
        padding: "10px 12px",
        borderRadius: 14,
        background: set.completed ? "#F3F0FF" : "white",
        border: set.completed ? "none" : "1px solid #E5E7EB",
      }}
    >
      {/* Set number */}
      <span
        style={{
          width: 18,
          fontSize: 12,
          fontWeight: 600,
          color: "#9CA3AF",
          flexShrink: 0,
          textAlign: "center",
        }}
      >
        {set.setNumber}
      </span>

      {/* Reps: − value + */}
      <button onClick={() => changeReps(-1)} style={stepBtn}>
        −
      </button>
      <span
        style={{
          width: 26,
          textAlign: "center",
          fontSize: 15,
          fontWeight: 700,
          color: "#1E1B4B",
          flexShrink: 0,
        }}
      >
        {set.reps ?? "—"}
      </span>
      <button onClick={() => changeReps(1)} style={stepBtn}>
        +
      </button>

      {/* Weight: − value + (hidden for bodyweight) */}
      {!set.isBodyweight && (
        <>
          <div
            style={{
              width: 1,
              height: 20,
              background: "#E5E7EB",
              flexShrink: 0,
              margin: "0 2px",
            }}
          />
          <button onClick={() => changeWeight(-2.5)} style={stepBtn}>
            −
          </button>
          <span
            style={{
              width: 48,
              textAlign: "center",
              fontSize: 13,
              fontWeight: 600,
              color: "#1E1B4B",
              flexShrink: 0,
            }}
          >
            {set.weight != null ? `${set.weight}kg` : "—"}
          </span>
          <button onClick={() => changeWeight(2.5)} style={stepBtn}>
            +
          </button>
        </>
      )}

      {/* Done */}
      <button
        onClick={() => onComplete(exerciseIndex, setIndex)}
        style={{
          marginLeft: "auto",
          minWidth: 56,
          height: 40,
          borderRadius: 12,
          fontSize: 13,
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          background: set.completed ? "#7C3AED" : "white",
          color: set.completed ? "white" : "#7C3AED",
          border: set.completed ? "none" : "2px solid #7C3AED",
        }}
      >
        {set.completed ? "Undo" : "Done"}
      </button>
    </div>
    </>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

const FOOTER_H = 140;

export default function WorkoutActive() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state ?? {}) as { template?: WorkoutTemplate | null };

  const {
    activeSession,
    currentExercise,
    currentExerciseIndex,
    isFirstExercise,
    isLastExercise,
    isLoading,
    completedSetsCount,
    totalSetsCount,
    startSession,
    goToNextExercise,
    goToPreviousExercise,
    updateSet,
    completeSet,
    addSet,
    finishSession,
    cancelSession,
  } = useSessionContext();

  const { settings } = useSettings();
  const restSeconds = settings?.defaultRestSeconds ?? 90;

  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [bodyView, setBodyView] = useState<"front" | "back">("front");
  const [restCountdown, setRestCountdown] = useState<number | null>(null);
  const [lastSetInfo, setLastSetInfo] = useState<string | null>(null);
  const [showCoachingTip, setShowCoachingTip] = useState(false);
  const [showGuideVideo, setShowGuideVideo] = useState(false);

  const savedTemplate = useLiveQuery(
    () => {
      if (!activeSession?.templateId) return undefined;
      return db.templates.get(activeSession.templateId);
    },
    [activeSession?.templateId]
  );

  const activeTemplate = state.template ?? savedTemplate ?? null;
  const currentTemplateExercise =
    activeTemplate?.exercises.find(
      (exercise) => exercise.order === currentExercise?.order
    ) ?? null;
  const currentCoachingNote = currentTemplateExercise?.coachingNote?.trim() ?? "";
  const currentVideoGuide = getExerciseVideoGuide(currentExercise?.exerciseId);

  useEffect(() => {
    if (isLoading || activeSession) return;
    const template = state.template;
    if (!template) {
      navigate("/workout/start", { replace: true });
      return;
    }
    void startSession(getTodayDate(), template);
  }, [activeSession, isLoading, navigate, startSession, state.template]);

  // Rest countdown ticker
  useEffect(() => {
    if (restCountdown === null || restCountdown <= 0) {
      if (restCountdown === 0) setRestCountdown(null);
      return;
    }
    const id = setTimeout(() => setRestCountdown((c) => (c ?? 1) - 1), 1000);
    return () => clearTimeout(id);
  }, [restCountdown]);

  // Fetch last session data when exercise changes
  useEffect(() => {
    if (!currentExercise) {
      setLastSetInfo(null);
      return;
    }
    getLastSessionForExercise(currentExercise.exerciseId, getTodayDate()).then((session) => {
      const ex = session?.exercises.find((e) => e.exerciseId === currentExercise.exerciseId);
      const completed = ex?.sets.filter((s) => s.completed) ?? [];
      if (completed.length === 0) {
        setLastSetInfo(null);
        return;
      }
      const last = completed[completed.length - 1];
      setLastSetInfo(
        last.isBodyweight
          ? `${last.reps ?? "—"} reps`
          : `${last.weight ?? "—"}kg × ${last.reps ?? "—"}`
      );
    });
  }, [currentExercise?.exerciseId]);

  useEffect(() => {
    setShowCoachingTip(false);
    setShowGuideVideo(false);
  }, [currentExercise?.exerciseId]);

  async function handleCompleteSet(ei: number, si: number) {
    const wasCompleted =
      activeSession?.exercises[ei]?.sets[si]?.completed ?? false;
    await completeSet(ei, si);
    setRestCountdown(wasCompleted ? null : restSeconds);
  }

  async function handleFinish() {
    const completed = await finishSession();
    navigate("/workout/summary", { state: { session: completed } });
  }

  async function handleCancel() {
    await cancelSession();
    navigate("/");
  }

  if (isLoading || !activeSession) {
    return (
      <div className="min-h-screen bg-[#F8F7FF] flex items-center justify-center">
        <p className="text-[#6B7280]">Starting workout…</p>
      </div>
    );
  }

  const exerciseCount = activeSession.exercises.length;

  return (
    <div className="min-h-screen bg-[#F8F7FF]">

      {/* ── Top bar ─────────────────────────────────────────────── */}
      <div
        className="fixed top-0 left-0 right-0 z-20 bg-[#F8F7FF] flex items-center justify-between px-4"
        style={{ height: 56 }}
      >
        <button
          onClick={() => setShowCancelConfirm(true)}
          style={{ minWidth: 64, fontSize: 14, color: "#6B7280", fontWeight: 500 }}
        >
          Cancel
        </button>

        <div className="text-center flex-1">
          <p className="text-sm font-bold text-[#1E1B4B] leading-tight">
            {activeSession.templateName ?? "Workout"}
          </p>
          <p className="text-xs text-[#6B7280]">
            In progress · {currentExerciseIndex + 1} / {exerciseCount > 0 ? exerciseCount : "–"}
          </p>
        </div>

        <button
          onClick={handleFinish}
          style={{ minWidth: 64, textAlign: "right", fontSize: 14, fontWeight: 700, color: "#7C3AED" }}
        >
          Finish
        </button>
      </div>

      {/* ── Scrollable content ──────────────────────────────────── */}
      <div
        className="overflow-y-auto px-4"
        style={{ paddingTop: 64, paddingBottom: FOOTER_H }}
      >
        {exerciseCount === 0 ? (
          <div className="py-16 text-center">
            <p className="text-[#6B7280]">No exercises in this template.</p>
            <p className="text-sm text-[#6B7280] mt-1">Tap Finish to save.</p>
          </div>
        ) : (
          <>
            {/* Body figure card */}
            <div
              className="mb-4 bg-white"
              style={{ borderRadius: 16, border: "1px solid #E5E7EB", padding: "12px 14px" }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                {/* PNG figure */}
                <img
                  src={bodyView === "front" ? bodyFrontPng : bodyBackPng}
                  alt=""
                  style={{ height: 140, width: "auto", objectFit: "contain", flexShrink: 0 }}
                />
                {/* Right: toggle + sets done */}
                <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
                  <p style={{ fontSize: 12, color: "#6B7280", fontWeight: 500 }}>
                    {completedSetsCount}/{totalSetsCount} sets done
                  </p>
                  <div style={{ display: "flex", gap: 6 }}>
                    {(["front", "back"] as const).map((v) => (
                      <button
                        key={v}
                        onClick={() => setBodyView(v)}
                        style={{
                          height: 28,
                          padding: "0 12px",
                          borderRadius: 999,
                          fontSize: 11,
                          fontWeight: 600,
                          background: bodyView === v ? "#7C3AED" : "white",
                          color: bodyView === v ? "white" : "#6B7280",
                          border: `1px solid ${bodyView === v ? "#7C3AED" : "#E5E7EB"}`,
                        }}
                      >
                        {v === "front" ? "Front" : "Back"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Exercise name + last session */}
            <div className="mb-4">
              <h2 className="text-xl font-bold text-[#1E1B4B]">
                {currentExercise?.exerciseName}
              </h2>
              <p
                className="text-sm mt-0.5"
                style={{ color: lastSetInfo ? "#6B7280" : "#A78BFA" }}
              >
                {lastSetInfo
                  ? `Last session: ${lastSetInfo}`
                  : "First time — set your baseline"}
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-[0.08em] text-[#9CA3AF]">
                Active workout · started {formatDate(activeSession.date)}
              </p>
            </div>

            {currentCoachingNote && (
              <button
                onClick={() => setShowCoachingTip((value) => !value)}
                className="w-full text-left active:opacity-80"
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  background: "#F3E8FF",
                  borderRadius: 14,
                  padding: "12px 14px",
                  marginBottom: 14,
                }}
              >
                <div style={{ flexShrink: 0, marginTop: 1, color: "#7C3AED" }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 16v-4" />
                    <path d="M12 8h.01" />
                  </svg>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p
                    style={{
                      fontSize: 13,
                      color: "#7C3AED",
                      fontStyle: "italic",
                      fontWeight: 600,
                      lineHeight: 1.4,
                    }}
                  >
                    Tap for coaching tip
                  </p>
                  {showCoachingTip && (
                    <p
                      style={{
                        fontSize: 13,
                        color: "#7C3AED",
                        fontStyle: "italic",
                        lineHeight: 1.5,
                        marginTop: 6,
                      }}
                    >
                      {currentCoachingNote}
                    </p>
                  )}
                </div>
              </button>
            )}

            {currentTemplateExercise && currentVideoGuide && (
              <button
                onClick={() => setShowGuideVideo(true)}
                className="w-full text-left active:opacity-80"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  background: "white",
                  borderRadius: 14,
                  padding: "14px 16px",
                  marginBottom: 14,
                  border: "1px solid #E9D5FF",
                  boxShadow: "0 10px 24px rgba(124, 58, 237, 0.08)",
                }}
              >
                <div className="min-w-0">
                  <p
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: "#7C3AED",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                    }}
                  >
                    Guide Video
                  </p>
                  <p
                    style={{
                      marginTop: 4,
                      fontSize: 15,
                      fontWeight: 700,
                      color: "#1E1B4B",
                    }}
                  >
                    View guide video
                  </p>
                  <p
                    style={{
                      marginTop: 3,
                      fontSize: 12,
                      color: "#6B7280",
                      lineHeight: 1.45,
                    }}
                  >
                    Watch a curated YouTube guide for {currentExercise?.exerciseName}.
                  </p>
                </div>

                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 999,
                    background: "#F3E8FF",
                    color: "#7C3AED",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M8 5v14l11-7-11-7z" />
                  </svg>
                </div>
              </button>
            )}

            {/* Set rows */}
            <div className="flex flex-col gap-2 mb-2">
              {(currentExercise?.sets ?? []).map((set, si) => (
                <ActiveSetRow
                  key={si}
                  set={set}
                  setIndex={si}
                  exerciseIndex={currentExerciseIndex}
                  showLabels={si === 0}
                  onUpdate={updateSet}
                  onComplete={handleCompleteSet}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* ── Rest timer banner ───────────────────────────────────── */}
      {restCountdown !== null && (
        <div
          className="fixed left-4 right-4 z-20 flex items-center justify-between px-4"
          style={{
            bottom: FOOTER_H + 8,
            height: 44,
            background: "#1E1B4B",
            borderRadius: 12,
          }}
        >
          <p style={{ color: "white", fontSize: 14, fontWeight: 600 }}>
            Resting — {restCountdown}s
          </p>
          <button
            onClick={() => setRestCountdown(null)}
            style={{ color: "rgba(255,255,255,0.6)", fontSize: 13, fontWeight: 500 }}
          >
            Skip
          </button>
        </div>
      )}

      {showGuideVideo && currentVideoGuide && (
        <div
          className="fixed inset-0 z-40"
          style={{ background: "rgba(15, 23, 42, 0.52)" }}
          onClick={() => setShowGuideVideo(false)}
        >
          <div
            className="fixed left-0 right-0 bottom-0 max-h-[88vh] overflow-y-auto"
            style={{
              background: "#F8F7FF",
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              padding: "14px 16px 24px",
              boxShadow: "0 -24px 60px rgba(30, 27, 75, 0.22)",
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div
              style={{
                width: 48,
                height: 5,
                borderRadius: 999,
                background: "#D8B4FE",
                margin: "0 auto 14px",
              }}
            />

            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: "#7C3AED",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                  }}
                >
                  Guide Video
                </p>
                <h3
                  style={{
                    marginTop: 4,
                    fontSize: 22,
                    lineHeight: 1.2,
                    fontWeight: 800,
                    color: "#1E1B4B",
                  }}
                >
                  {currentExercise?.exerciseName}
                </h3>
                <p style={{ marginTop: 6, fontSize: 14, lineHeight: 1.45, color: "#6B7280" }}>
                  Curated from {currentVideoGuide.sourceLabel}
                </p>
              </div>

              <button
                onClick={() => setShowGuideVideo(false)}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 999,
                  background: "white",
                  border: "1px solid #E5E7EB",
                  color: "#6B7280",
                  fontSize: 18,
                  fontWeight: 600,
                  flexShrink: 0,
                }}
                aria-label="Close guide video"
              >
                ×
              </button>
            </div>

            <div
              style={{
                marginTop: 16,
                overflow: "hidden",
                borderRadius: 20,
                background: "#000000",
                boxShadow: "0 14px 32px rgba(15, 23, 42, 0.18)",
              }}
            >
              <div style={{ position: "relative", paddingTop: "56.25%" }}>
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${currentVideoGuide.youtubeId}?rel=0`}
                  title={`${currentExercise?.exerciseName} guide video`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    border: 0,
                  }}
                />
              </div>
            </div>

            <div
              style={{
                marginTop: 14,
                background: "white",
                borderRadius: 18,
                padding: 16,
                border: "1px solid #E5E7EB",
              }}
            >
              <p
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: "#7C3AED",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                }}
              >
                Quick Focus
              </p>

              <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
                {currentVideoGuide.cues.map((cue) => (
                  <div key={cue} style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                    <span
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: 999,
                        background: "#EDE9FE",
                        color: "#7C3AED",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 11,
                        fontWeight: 700,
                        flexShrink: 0,
                        marginTop: 1,
                      }}
                    >
                      •
                    </span>
                    <p style={{ fontSize: 13, lineHeight: 1.5, color: "#4B5563" }}>{cue}</p>
                  </div>
                ))}
              </div>
            </div>

            <a
              href={currentVideoGuide.youtubeUrl}
              target="_blank"
              rel="noreferrer"
              className="block w-full text-center active:opacity-80"
              style={{
                marginTop: 16,
                minHeight: 50,
                borderRadius: 16,
                background: "#7C3AED",
                color: "white",
                fontSize: 15,
                fontWeight: 700,
                lineHeight: "50px",
              }}
            >
              Open In YouTube
            </a>
          </div>
        </div>
      )}

      {/* ── Bottom actions ──────────────────────────────────────── */}
      <div
        className="fixed bottom-0 left-0 right-0 z-10 bg-[#F8F7FF]"
        style={{ borderTop: "1px solid #E5E7EB", padding: "12px 16px 28px" }}
      >
        {/* Add Set */}
        <button
          onClick={() => addSet(currentExerciseIndex)}
          className="w-full active:opacity-70"
          style={{
            height: 44,
            borderRadius: 12,
            border: "1.5px dashed #A78BFA",
            fontSize: 14,
            fontWeight: 600,
            color: "#7C3AED",
            marginBottom: 8,
          }}
        >
          + Add Set
        </button>

        {/* Prev / Next */}
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={goToPreviousExercise}
            disabled={isFirstExercise}
            style={{
              flex: 1,
              height: 48,
              borderRadius: 12,
              border: "1.5px solid #E5E7EB",
              fontSize: 14,
              fontWeight: 600,
              color: "#6B7280",
              background: "white",
              opacity: isFirstExercise ? 0.3 : 1,
            }}
          >
            ← Prev
          </button>
          <button
            onClick={isLastExercise ? handleFinish : goToNextExercise}
            className="active:opacity-80"
            style={{
              flex: 1,
              height: 48,
              borderRadius: 12,
              background: "#7C3AED",
              fontSize: 14,
              fontWeight: 700,
              color: "white",
            }}
          >
            {isLastExercise ? "Finish ✓" : "Next →"}
          </button>
        </div>
      </div>

      {/* ── Cancel confirm ──────────────────────────────────────── */}
      {showCancelConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-40 px-5">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold text-[#1E1B4B] mb-2">Cancel workout?</h3>
            <p className="text-sm text-[#6B7280] mb-5">Your progress will be lost.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowCancelConfirm(false)}
                className="flex-1 min-h-[48px] rounded-xl border-2 border-[#E5E7EB] text-[#6B7280] font-semibold"
              >
                Keep going
              </button>
              <button
                onClick={handleCancel}
                className="flex-1 min-h-[48px] rounded-xl bg-red-500 text-white font-bold"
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
