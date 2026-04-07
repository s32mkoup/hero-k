import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/db";
import { useToday } from "../hooks/useToday";
import {
  createRestDay,
  formatDate,
  calculateSessionDuration,
  getStreak,
} from "../services/sessionService";
import type { WorkoutSession } from "../models/types";
import erfanAvatar from "../assets/erfan-avatar.png";
import bodyFrontPng from "../assets/body-front.png";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning,";
  if (h < 17) return "Good afternoon,";
  return "Good evening,";
}

function getDayName(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "long" });
}

function getShortDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
  });
}

function getWeekStart(): string {
  const d = new Date();
  const daysToMon = d.getDay() === 0 ? 6 : d.getDay() - 1;
  d.setDate(d.getDate() - daysToMon);
  return d.toISOString().split("T")[0];
}

function sessionDotColor(session: WorkoutSession): string {
  const name = (session.templateName ?? "").toLowerCase();
  if (name.includes("push")) return "#EF4444";
  if (name.includes("pull")) return "#3B82F6";
  if (name.includes("leg")) return "#22C55E";
  if (name.includes("core")) return "#EAB308";
  return "#7C3AED";
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function Today() {
  const navigate = useNavigate();
  const {
    todayDate,
    recentSessions,
    hasWorkedOutToday,
    isRestDayToday,
    getLastWorkoutSummary,
  } = useToday();

  const [streak, setStreak] = useState(0);
  const [loggingRest, setLoggingRest] = useState(false);

  useEffect(() => {
    getStreak().then(setStreak);
  }, [todayDate]);

  const weekStart = getWeekStart();
  const thisWeekCount = useLiveQuery(
    () =>
      db.sessions
        .filter((s) => !s.isRestDay && s.completedAt !== null && s.date >= weekStart)
        .count(),
    [weekStart]
  );
  const totalCount = useLiveQuery(() =>
    db.sessions.filter((s) => !s.isRestDay && s.completedAt !== null).count()
  );

  // Last completed non-rest session (excluding today)
  const lastSession = (recentSessions ?? []).find(
    (s) => !s.isRestDay && s.completedAt !== null
  );

  // Most recent 3 named (non-ad-hoc) sessions excluding today
  const recentWorkouts = (recentSessions ?? [])
    .filter(
      (s) =>
        !s.isRestDay &&
        s.completedAt !== null &&
        s.templateName !== null &&
        s.templateName !== "Ad-hoc Workout"
    )
    .slice(0, 3);

  async function handleLogRestDay() {
    setLoggingRest(true);
    try {
      await createRestDay(todayDate);
    } finally {
      setLoggingRest(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F7FF] pb-20">

      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 pt-14 pb-4">
        {/* Avatar + greeting */}
        <div className="flex items-center gap-3">
          <img
            src={erfanAvatar}
            alt="Erfan"
            style={{
              width: 44,
              height: 44,
              borderRadius: "50%",
              objectFit: "cover",
              border: "2.5px solid #7C3AED",
              flexShrink: 0,
            }}
          />
          <div>
            <p style={{ fontSize: 12, color: "#8E8E93", fontWeight: 400, lineHeight: 1.3 }}>
              {getGreeting()}
            </p>
            <p style={{ fontSize: 17, color: "#1C1C1E", fontWeight: 700, lineHeight: 1.3 }}>
              Erfan
            </p>
          </div>
        </div>

        {/* Icons */}
        <div className="flex items-center gap-1">
          <button
            className="flex items-center justify-center"
            style={{ width: 40, height: 40 }}
            aria-label="Notifications"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8E8E93" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 01-3.46 0" />
            </svg>
          </button>
          <button
            onClick={() => navigate("/settings")}
            className="flex items-center justify-center"
            style={{ width: 40, height: 40 }}
            aria-label="Settings"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8E8E93" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
            </svg>
          </button>
        </div>
      </div>

      {/* ── Hero card ──────────────────────────────────────────── */}
      <div
        className="mx-4 relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%)",
          borderRadius: 24,
          minHeight: 280,
        }}
      >
        {/* Left content */}
        <div
          style={{
            padding: "20px 0 20px 20px",
            paddingRight: 130,
            position: "relative",
            zIndex: 1,
          }}
        >
          <p
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "rgba(255,255,255,0.65)",
              textTransform: "uppercase",
            }}
          >
            Today
          </p>
          <p
            style={{
              fontSize: 32,
              fontWeight: 800,
              color: "white",
              lineHeight: 1.15,
              marginTop: 2,
            }}
          >
            {getDayName(todayDate)}
          </p>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.75)", marginTop: 2 }}>
            {getShortDate(todayDate)}
          </p>

          {/* Streak badge */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              background: "rgba(255,255,255,0.18)",
              borderRadius: 999,
              padding: "4px 12px",
              marginTop: 10,
            }}
          >
            <span style={{ fontSize: 13 }}>🔥</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: "white" }}>
              {streak} day{streak === 1 ? "" : "s"} streak
            </span>
          </div>

          {/* Start Workout button */}
          <button
            onClick={() => navigate("/workout/start")}
            className="active:opacity-80"
            style={{
              display: "block",
              marginTop: 16,
              background: "white",
              color: "#7C3AED",
              fontWeight: 700,
              fontSize: 14,
              borderRadius: 12,
              padding: "10px 20px",
              border: "none",
            }}
          >
            {hasWorkedOutToday ? "Add Workout" : "Start Workout"}
          </button>
        </div>

        {/* Body figure — right side */}
        <img
          src={bodyFrontPng}
          alt=""
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            height: "100%",
            width: "auto",
            objectFit: "contain",
            objectPosition: "right center",
            pointerEvents: "none",
            mixBlendMode: "screen",
          }}
        />
      </div>

      {/* ── Last Session card ──────────────────────────────────── */}
      <div
        className="mx-4"
        style={{
          marginTop: 16,
          background: "white",
          borderRadius: 16,
          padding: 16,
        }}
      >
        <p
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.08em",
            color: "#8E8E93",
            textTransform: "uppercase",
            marginBottom: 10,
          }}
        >
          Last Session
        </p>

        {lastSession ? (
          <div>
            <div className="flex items-start justify-between">
              <div>
                <p style={{ fontSize: 16, fontWeight: 700, color: "#1C1C1E" }}>
                  {lastSession.templateName ?? "Ad-hoc workout"}
                </p>
                <p style={{ fontSize: 13, color: "#8E8E93", marginTop: 2 }}>
                  {formatDate(lastSession.date)}
                </p>
              </div>
              {calculateSessionDuration(lastSession.startedAt, lastSession.completedAt) && (
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#7C3AED",
                    background: "#F3F0FF",
                    borderRadius: 8,
                    padding: "3px 8px",
                  }}
                >
                  {calculateSessionDuration(lastSession.startedAt, lastSession.completedAt)}
                </span>
              )}
            </div>
            <p style={{ fontSize: 13, color: "#8E8E93", marginTop: 6 }}>
              {getLastWorkoutSummary(lastSession)}
            </p>
          </div>
        ) : (
          <p style={{ fontSize: 14, color: "#8E8E93", textAlign: "center", padding: "8px 0" }}>
            No workouts yet
          </p>
        )}
      </div>

      {/* ── Quick stats row ────────────────────────────────────── */}
      <div
        className="mx-4 flex gap-3"
        style={{ marginTop: 12 }}
      >
        {[
          { label: "This Week", value: thisWeekCount ?? 0, unit: "workouts" },
          { label: "Streak", value: streak, unit: "days" },
          { label: "Total", value: totalCount ?? 0, unit: "sessions" },
        ].map(({ label, value, unit }) => (
          <div
            key={label}
            style={{
              flex: 1,
              background: "white",
              borderRadius: 12,
              padding: "12px 10px",
              textAlign: "center",
              boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
            }}
          >
            <p style={{ fontSize: 24, fontWeight: 800, color: "#7C3AED", lineHeight: 1 }}>
              {value}
            </p>
            <p style={{ fontSize: 11, color: "#8E8E93", marginTop: 3, fontWeight: 500 }}>
              {label}
            </p>
            <p style={{ fontSize: 10, color: "#C7C7CC", marginTop: 1 }}>{unit}</p>
          </div>
        ))}
      </div>

      {/* ── Recent sessions ────────────────────────────────────── */}
      {recentWorkouts.length > 0 && (
        <div className="mx-4" style={{ marginTop: 12 }}>
          <p
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "#8E8E93",
              textTransform: "uppercase",
              marginBottom: 10,
            }}
          >
            Recent
          </p>
          <div
            style={{
              background: "white",
              borderRadius: 16,
              overflow: "hidden",
            }}
          >
            {recentWorkouts.map((session, idx) => {
              const duration = calculateSessionDuration(
                session.startedAt,
                session.completedAt
              );
              const dotColor = sessionDotColor(session);
              const isLast = idx === recentWorkouts.length - 1;
              return (
                <button
                  key={session.id}
                  onClick={() => navigate(`/history/${session.date}`)}
                  className="w-full text-left active:opacity-70"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "12px 16px",
                    borderBottom: isLast ? "none" : "1px solid #F2F2F7",
                  }}
                >
                  {/* Category dot */}
                  <div
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      background: dotColor,
                      flexShrink: 0,
                    }}
                  />
                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: "#1C1C1E",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {session.templateName ?? "Ad-hoc workout"}
                    </p>
                    <p style={{ fontSize: 12, color: "#8E8E93", marginTop: 1 }}>
                      {formatDate(session.date)}
                      {duration ? ` · ${duration}` : ""}
                    </p>
                  </div>
                  {/* Arrow */}
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C7C7CC" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Log rest day ───────────────────────────────────────── */}
      {!isRestDayToday && !hasWorkedOutToday && (
        <div className="text-center" style={{ marginTop: 8, paddingBottom: 8 }}>
          <button
            onClick={handleLogRestDay}
            disabled={loggingRest}
            style={{
              fontSize: 13,
              color: "#8E8E93",
              fontWeight: 500,
              padding: "10px 20px",
            }}
            className="active:opacity-60"
          >
            {loggingRest ? "Logging…" : "Log Rest Day"}
          </button>
        </div>
      )}

      {/* Rest day banner */}
      {isRestDayToday && (
        <div
          className="mx-4 text-center"
          style={{ marginTop: 8, padding: "10px 16px" }}
        >
          <p style={{ fontSize: 13, color: "#8E8E93" }}>Rest day logged 😴</p>
        </div>
      )}
    </div>
  );
}
