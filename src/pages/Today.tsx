import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/db";
import { useSessionContext } from "../context/SessionContext";
import { useToday } from "../hooks/useToday";
import {
  createRestDay,
  formatDate,
  calculateSessionDuration,
  getStreak,
} from "../services/sessionService";
import {
  formatDateKey,
  getCurrentHour,
  getWeekStartDateKey,
} from "../services/dateTimeService";
import type { WorkoutSession } from "../models/types";
import erfanAvatar from "../assets/erfan-avatar.png";
import bodyFrontPng from "../assets/body-front.png";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getGreeting(): string {
  const h = getCurrentHour();
  if (h < 12) return "Good morning,";
  if (h < 17) return "Good afternoon,";
  return "Good evening,";
}

function getDayName(dateStr: string): string {
  return formatDateKey(dateStr, { weekday: "long" });
}

function getShortDate(dateStr: string): string {
  return formatDateKey(dateStr, {
    month: "long",
    day: "numeric",
  });
}

function sessionDotColor(session: WorkoutSession): string {
  const name = session.templateName ?? "";
  if (name.includes("Push")) return "#EF4444";
  if (name.includes("Pull")) return "#3B82F6";
  if (name.includes("Legs")) return "#22C55E";
  if (name.includes("Core")) return "#F59E0B";
  return "#7C3AED";
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function Today() {
  const navigate = useNavigate();
  const {
    activeSession,
    inProgressSessions,
    currentExerciseIndex,
    resumeSession,
    discardSessionById,
  } = useSessionContext();
  const {
    todayDate,
    recentSessions,
    hasWorkedOutToday,
    isRestDayToday,
    getLastWorkoutSummary,
  } = useToday();

  const [streak, setStreak] = useState(0);
  const [loggingRest, setLoggingRest] = useState(false);
  const [restDayMessage, setRestDayMessage] = useState<string | null>(null);

  useEffect(() => {
    getStreak().then(setStreak);
  }, [todayDate]);

  const weekStart = getWeekStartDateKey();
  const thisWeekCount = useLiveQuery(
    () =>
      db.sessions
        .filter((s) => !s.isRestDay && s.status === "completed" && s.date >= weekStart)
        .count(),
    [weekStart]
  );
  const totalCount = useLiveQuery(() =>
    db.sessions.filter((s) => !s.isRestDay && s.status === "completed").count()
  );

  const activeExercise = activeSession?.exercises[currentExerciseIndex] ?? null;
  const recoverySessions = inProgressSessions.filter(
    (session) => session.id !== activeSession?.id
  );

  // Last completed non-rest session (excluding today)
  const lastSession = (recentSessions ?? []).find(
    (s) => !s.isRestDay && s.status === "completed"
  );

  // Most recent 3 named (non-ad-hoc) sessions excluding today
  const recentWorkouts = (recentSessions ?? [])
    .filter(
      (s) =>
        !s.isRestDay &&
        s.status === "completed" &&
        s.templateName !== null &&
        s.templateName !== "Ad-hoc Workout"
    )
    .slice(0, 3);

  async function handleLogRestDay() {
    setLoggingRest(true);
    setRestDayMessage(null);
    try {
      await createRestDay(todayDate);
    } catch (error) {
      setRestDayMessage(
        error instanceof Error ? error.message : "Could not log a rest day."
      );
    } finally {
      setLoggingRest(false);
    }
  }

  async function handleResumeSession(sessionId: string) {
    await resumeSession(sessionId);
    navigate("/workout/active");
  }

  const lastSessionDuration = lastSession
    ? calculateSessionDuration(lastSession.startedAt, lastSession.completedAt)
    : null;

  return (
    <div className="min-h-screen bg-[#F8F7FF]" style={{ paddingBottom: 90, paddingTop: "env(safe-area-inset-top, 0px)" }}>

      {/* ── Hero Card ──────────────────────────────────────────────── */}
      <div
        style={{
          margin: "16px",
          background: "linear-gradient(135deg, #7C3AED 0%, #4F46E5 60%, #312E81 100%)",
          borderRadius: "24px",
          minHeight: 260,
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Left content */}
        <div
          style={{
            padding: "20px 172px 24px 20px",
            position: "relative",
            zIndex: 1,
          }}
        >
          {/* Avatar + greeting */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <img
              src={erfanAvatar}
              alt="Erfan"
              style={{
                width: 40,
                height: 40,
                borderRadius: "50%",
                objectFit: "cover",
                border: "2px solid white",
                flexShrink: 0,
              }}
            />
            <div>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.7)", lineHeight: 1.3 }}>
                {getGreeting()}
              </p>
              <p style={{ fontSize: 20, fontWeight: 700, color: "white", lineHeight: 1.3 }}>
                Erfan
              </p>
            </div>
          </div>

          {/* Day name */}
          <p
            style={{
              fontSize: 36,
              fontWeight: 800,
              color: "white",
              letterSpacing: -0.5,
              lineHeight: 1.1,
            }}
          >
            {getDayName(todayDate)}
          </p>

          {/* Date */}
          <p style={{ fontSize: 14, color: "rgba(255,255,255,0.7)", marginTop: 3 }}>
            {getShortDate(todayDate)}
          </p>

          {/* Streak badge */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              background: "white",
              borderRadius: 999,
              padding: "4px 12px",
              marginTop: 10,
            }}
          >
            <span style={{ fontSize: 13 }}>🔥</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: "#7C3AED" }}>
              {streak} day{streak === 1 ? "" : "s"} streak
            </span>
          </div>

          {/* Start Workout button */}
          <button
            onClick={() => navigate(activeSession ? "/workout/active" : "/workout/start")}
            className="active:opacity-80"
            style={{
              display: "block",
              marginTop: 20,
              background: "white",
              color: "#7C3AED",
              fontWeight: 700,
              fontSize: 15,
              borderRadius: 12,
              padding: "12px 24px",
              border: "none",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              width: "fit-content",
            }}
          >
            {activeSession
              ? "Resume Workout"
              : hasWorkedOutToday
                ? "Add Workout"
                : "Start Workout"}
          </button>
        </div>

        {/* Settings gear — top right */}
        <button
          onClick={() => navigate("/settings")}
          aria-label="Settings"
          className="active:opacity-70"
          style={{
            position: "absolute",
            top: 16,
            right: 16,
            zIndex: 2,
            width: 36,
            height: 36,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "none",
            background: "transparent",
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
          </svg>
        </button>

        {/* Body figure — right side */}
        <img
          src={bodyFrontPng}
          alt=""
          style={{
            position: "absolute",
            right: 0,
            top: "-5%",
            height: "110%",
            width: "auto",
            objectFit: "contain",
            objectPosition: "top center",
            pointerEvents: "none",
            mixBlendMode: "screen",
          }}
        />
      </div>

      {/* ── Active Workout card ─────────────────────────────────────── */}
      {activeSession && (
        <div
          className="mx-4 rounded-2xl bg-[#1E1B4B] px-4 py-4"
          style={{ marginTop: 16 }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-white/60">
                Active Workout
              </p>
              <p className="truncate text-lg font-bold text-white">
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

      {/* ── Recovery sessions ──────────────────────────────────────── */}
      {recoverySessions.length > 0 && (
        <div className="mx-4 rounded-2xl bg-white px-4 py-4" style={{ marginTop: 12 }}>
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
              {recoverySessions.length} saved
            </p>
          </div>

          <div className="mt-3 flex flex-col gap-3">
            {recoverySessions.map((session) => {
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

      {/* ── Last Session card ──────────────────────────────────────── */}
      <div
        style={{
          margin: "12px 16px",
          background: "white",
          borderRadius: 20,
          padding: "16px 20px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
        }}
      >
        {/* Header row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <p
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "#8E8E93",
              textTransform: "uppercase",
            }}
          >
            Last Session
          </p>
          {lastSessionDuration && (
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: "#7C3AED",
                background: "#F3F0FF",
                borderRadius: 999,
                padding: "3px 10px",
              }}
            >
              {lastSessionDuration}
            </span>
          )}
        </div>

        {lastSession ? (
          <>
            <p style={{ fontSize: 17, fontWeight: 700, color: "#1E1B4B" }}>
              {lastSession.templateName ?? "Ad-hoc workout"}
            </p>
            <p style={{ fontSize: 13, color: "#8E8E93", marginTop: 2 }}>
              {formatDate(lastSession.date)}
            </p>
            {/* Tags row */}
            <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 500,
                  color: "#6B7280",
                  background: "#F5F5F5",
                  borderRadius: 6,
                  padding: "3px 9px",
                }}
              >
                {lastSession.exercises.length}{" "}
                {lastSession.exercises.length === 1 ? "exercise" : "exercises"}
              </span>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 500,
                  color: "#6B7280",
                  background: "#F5F5F5",
                  borderRadius: 6,
                  padding: "3px 9px",
                }}
              >
                {lastSession.exercises.reduce((acc, ex) => acc + ex.sets.filter((s) => s.completed).length, 0)} sets
              </span>
            </div>
            <p style={{ fontSize: 12, color: "#8E8E93", marginTop: 6 }}>
              {getLastWorkoutSummary(lastSession)}
            </p>
          </>
        ) : (
          <p style={{ fontSize: 14, color: "#8E8E93", textAlign: "center", padding: "8px 0" }}>
            No workouts yet
          </p>
        )}
      </div>

      {/* ── Quick stats row ────────────────────────────────────────── */}
      <div style={{ display: "flex", gap: 10, margin: "12px 16px" }}>
        {[
          { label: "This Week", value: thisWeekCount ?? 0, unit: "workouts" },
          { label: "Streak", value: streak, unit: "days" },
          { label: "Total", value: totalCount ?? 0, unit: "sessions" },
        ].map(({ label, value, unit }) => (
          <div
            key={label}
            style={{
              flex: 1,
              backgroundColor: "#FFFFFF",
              borderRadius: 16,
              padding: 16,
              textAlign: "center",
              boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
            }}
          >
            <p style={{ fontSize: 28, fontWeight: 800, color: "#7C3AED", lineHeight: 1 }}>
              {value}
            </p>
            <p
              style={{
                fontSize: 11,
                color: "#8E8E93",
                marginTop: 4,
                fontWeight: 600,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              {label}
            </p>
            <p style={{ fontSize: 10, color: "#C7C7CC", marginTop: 1 }}>{unit}</p>
          </div>
        ))}
      </div>

      {/* ── Recent sessions ────────────────────────────────────────── */}
      {recentWorkouts.length > 0 && (
        <div style={{ margin: "12px 16px 0" }}>
          <p
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "#8E8E93",
              textTransform: "uppercase",
              marginBottom: 8,
            }}
          >
            Recent
          </p>
          <div
            style={{
              background: "white",
              borderRadius: 20,
              overflow: "hidden",
              boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
            }}
          >
            {recentWorkouts.map((session, idx) => {
              const duration = calculateSessionDuration(
                session.startedAt,
                session.completedAt
              );
              const isLast = idx === recentWorkouts.length - 1;

              return (
                <button
                  key={session.id}
                  onClick={() => navigate(`/history/session/${session.id}`)}
                  className="w-full text-left active:opacity-70"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: 16,
                    borderBottom: isLast ? "none" : "1px solid #F2F2F7",
                    width: "100%",
                  }}
                >
                  {/* Category dot or moon */}
                  {session.isRestDay ? (
                    <span style={{ fontSize: 16, flexShrink: 0 }}>🌙</span>
                  ) : (
                    <div
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        background: sessionDotColor(session),
                        flexShrink: 0,
                      }}
                    />
                  )}

                  {/* Name */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: "#1E1B4B",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {session.templateName ?? "Workout"}
                    </p>
                  </div>

                  {/* Date + duration */}
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <p style={{ fontSize: 12, color: "#8E8E93" }}>
                      {formatDate(session.date)}
                    </p>
                    {duration && (
                      <p style={{ fontSize: 11, color: "#C7C7CC", marginTop: 1 }}>{duration}</p>
                    )}
                  </div>

                  {/* Chevron */}
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#C7C7CC"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ flexShrink: 0 }}
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Log rest day ───────────────────────────────────────────── */}
      {!activeSession && !isRestDayToday && !hasWorkedOutToday && (
        <div style={{ textAlign: "center", marginTop: 8, marginBottom: 24 }}>
          <button
            onClick={handleLogRestDay}
            disabled={loggingRest}
            className="active:opacity-60"
            style={{
              fontSize: 14,
              color: "#8E8E93",
              fontWeight: 500,
              padding: "10px 20px",
            }}
          >
            {loggingRest ? "Logging…" : "Log Rest Day"}
          </button>
        </div>
      )}

      {restDayMessage && (
        <div className="mx-4 text-center" style={{ marginTop: 4, paddingBottom: 8 }}>
          <p style={{ fontSize: 12, color: "#DC2626" }}>{restDayMessage}</p>
        </div>
      )}

      {/* Rest day banner */}
      {!activeSession && isRestDayToday && (
        <div
          className="mx-4 text-center"
          style={{ marginTop: 8, padding: "10px 16px", marginBottom: 16 }}
        >
          <p style={{ fontSize: 13, color: "#8E8E93" }}>Rest day logged 😴</p>
        </div>
      )}
    </div>
  );
}
