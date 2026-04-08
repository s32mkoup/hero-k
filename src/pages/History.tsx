import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/db";
import { calculateSessionDuration, formatDate } from "../services/sessionService";
import type { WorkoutSession } from "../models/types";
import {
  addDaysToDateKey,
  dateKeyToUtcDate,
  formatDateKey,
  getCurrentDateKey,
} from "../services/dateTimeService";

function getSessionCategoryColor(session: WorkoutSession): string {
  if (session.isRestDay) return "#D1D5DB";

  const name = (session.templateName ?? "").toLowerCase();
  if (name.includes("push")) return "#EF4444";
  if (name.includes("pull")) return "#3B82F6";
  if (name.includes("leg")) return "#22C55E";
  if (name.includes("core")) return "#F59E0B";
  return "#7C3AED";
}

export default function History() {
  const navigate = useNavigate();
  const todayDate = getCurrentDateKey();
  const [selectedDate, setSelectedDate] = useState(todayDate);
  const sessions = useLiveQuery(() =>
    db.sessions
      .orderBy("date")
      .reverse()
      .filter((session) => session.status === "completed")
      .toArray()
  );

  // Group sessions by date, preserving date order (newest first)
  const groupedByDate: { date: string; sessions: WorkoutSession[] }[] = [];
  if (sessions) {
    const seen = new Map<string, WorkoutSession[]>();
    for (const s of sessions) {
      if (!seen.has(s.date)) {
        seen.set(s.date, []);
        groupedByDate.push({ date: s.date, sessions: seen.get(s.date)! });
      }
      seen.get(s.date)!.push(s);
    }
  }

  const flattenedSessions = groupedByDate.flatMap((group) => group.sessions);
  const weekStartOffset = dateKeyToUtcDate(todayDate).getUTCDay();
  const currentWeekDates = Array.from({ length: 7 }, (_, index) =>
    addDaysToDateKey(todayDate, index - weekStartOffset)
  );
  const sessionsByDate = new Map<string, WorkoutSession[]>();
  (sessions ?? []).forEach((session) => {
    const existing = sessionsByDate.get(session.date) ?? [];
    existing.push(session);
    sessionsByDate.set(session.date, existing);
  });
  const visibleSessions = flattenedSessions.filter(
    (session) => session.date === selectedDate
  );

  return (
    <div className="min-h-screen bg-[#F8F7FF] pb-[90px]">
      {/* Header */}
      <div className="px-4 pt-4 pb-4">
        <h1
          style={{
            fontSize: 24,
            fontWeight: 700,
            color: "#1E1B4B",
          }}
        >
          History
        </h1>
      </div>

      <div
        style={{
          margin: "0 16px 16px",
          background: "white",
          borderRadius: 16,
          padding: "12px 0",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
            alignItems: "start",
          }}
        >
          {currentWeekDates.map((dateKey) => {
            const isToday = dateKey === todayDate;
            const isFuture = dateKey > todayDate;
            const isSelected = dateKey === selectedDate && !isFuture;
            const daySessions = sessionsByDate.get(dateKey) ?? [];
            const hasCompletedWorkout = daySessions.some((session) => !session.isRestDay);
            const hasRestDay = daySessions.some((session) => session.isRestDay);
            const showPurpleDot = !isFuture && hasCompletedWorkout;
            const showGreyDot = !isFuture && !hasCompletedWorkout && hasRestDay;

            return (
              <button
                key={dateKey}
                onClick={() => {
                  if (isFuture) return;
                  setSelectedDate(dateKey);
                }}
                disabled={isFuture}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  gap: 4,
                  padding: 0,
                  background: "transparent",
                  border: "none",
                  opacity: isFuture ? 0.6 : 1,
                }}
                className={isFuture ? "" : "active:opacity-80"}
              >
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: isSelected ? "#7C3AED" : isFuture ? "#C7C7CC" : "#9CA3AF",
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                  }}
                >
                  {formatDateKey(dateKey, { weekday: "short" }).slice(0, 1)}
                </span>

                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 999,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: isSelected ? "#7C3AED" : "transparent",
                  }}
                >
                  <span
                    style={{
                      fontSize: 15,
                      fontWeight: 700,
                      color: isSelected ? "white" : isFuture ? "#C7C7CC" : "#1E1B4B",
                    }}
                  >
                    {formatDateKey(dateKey, { day: "numeric" })}
                  </span>
                </div>

                <div
                  style={{
                    minHeight: 16,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {isToday ? (
                    <span
                      style={{
                        fontSize: 9,
                        fontWeight: 700,
                        color: isSelected ? "#7C3AED" : "#7C3AED",
                        letterSpacing: "0.06em",
                      }}
                    >
                      TODAY
                    </span>
                  ) : showPurpleDot || showGreyDot ? (
                    <span
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: 999,
                        background: showPurpleDot ? "#7C3AED" : "#9CA3AF",
                        display: "block",
                      }}
                      />
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {sessions === undefined && (
        <p className="text-center text-[#6B7280] py-12">Loading…</p>
      )}

      {sessions?.length === 0 && (
        <div
          style={{
            padding: "48px 16px 0",
            textAlign: "center",
            color: "#9CA3AF",
          }}
        >
          <p style={{ fontSize: 28, marginBottom: 8 }}>📅</p>
          <p style={{ fontSize: 15, fontWeight: 600 }}>No sessions yet</p>
        </div>
      )}

      {flattenedSessions.length > 0 && visibleSessions.length === 0 && (
        <div
          style={{
            padding: "48px 16px 0",
            textAlign: "center",
            color: "#9CA3AF",
          }}
        >
          <p style={{ fontSize: 15, fontWeight: 600 }}>No sessions on this day</p>
          <p style={{ fontSize: 12, marginTop: 4 }}>
            {formatDate(selectedDate)}
          </p>
        </div>
      )}

      {visibleSessions.length > 0 && (
        <div
          style={{
            padding: "0 16px",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
          }}
        >
          {visibleSessions.map((session) => {
            const duration = calculateSessionDuration(
              session.startedAt,
              session.completedAt
            );
            const totalSets = session.exercises.reduce(
              (count, exercise) => count + exercise.sets.filter((set) => set.completed).length,
              0
            );
            const isRest = session.isRestDay;
            const cardStyle: React.CSSProperties = {
              backgroundColor: "white",
              borderRadius: 20,
              padding: 16,
              boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
              overflow: "hidden",
              position: "relative",
              minHeight: 148,
            };

            const content = (
              <>
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 3,
                    background: getSessionCategoryColor(session),
                  }}
                />

                {isRest ? (
                  <div
                    style={{
                      display: "flex",
                      height: "100%",
                      flexDirection: "column",
                      justifyContent: "space-between",
                    }}
                  >
                    <div>
                      <p
                        style={{
                          marginTop: 8,
                          fontSize: 14,
                          fontWeight: 700,
                          color: "#1E1B4B",
                          lineHeight: 1.3,
                        }}
                      >
                        Rest Day
                      </p>
                      <p style={{ marginTop: 2, fontSize: 11, color: "#9CA3AF" }}>
                        {formatDate(session.date)}
                      </p>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "flex-end",
                        justifyContent: "space-between",
                        gap: 8,
                        marginTop: 18,
                      }}
                    >
                      <span style={{ fontSize: 28, lineHeight: 1 }}>🌙</span>
                      <span style={{ fontSize: 11, color: "#9CA3AF" }}>Recovery day</span>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p
                      style={{
                        marginTop: 8,
                        fontSize: 14,
                        fontWeight: 700,
                        color: "#1E1B4B",
                        lineHeight: 1.3,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {session.templateName ?? "Ad-hoc workout"}
                    </p>
                    <p style={{ marginTop: 2, fontSize: 11, color: "#9CA3AF" }}>
                      {formatDate(session.date)}
                    </p>

                    {duration && (
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          marginTop: 8,
                          borderRadius: 999,
                          background: "#EDE9FE",
                          color: "#7C3AED",
                          fontSize: 11,
                          fontWeight: 600,
                          padding: "2px 8px",
                        }}
                      >
                        {duration}
                      </div>
                    )}

                    <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 2 }}>
                      <p style={{ fontSize: 11, color: "#9CA3AF" }}>{totalSets} sets</p>
                      <p style={{ fontSize: 11, color: "#9CA3AF" }}>
                        {session.exercises.length} exercises
                      </p>
                    </div>
                  </div>
                )}
              </>
            );

            if (isRest) {
              return (
                <div key={session.id} style={cardStyle}>
                  {content}
                </div>
              );
            }

            return (
              <button
                key={session.id}
                onClick={() => navigate(`/history/session/${session.id}`)}
                className="w-full text-left active:opacity-80"
                style={cardStyle}
              >
                {content}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
