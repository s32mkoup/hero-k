import { useNavigate } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/db";
import { calculateSessionDuration, formatDate } from "../services/sessionService";
import type { WorkoutSession } from "../models/types";

export default function History() {
  const navigate = useNavigate();
  const sessions = useLiveQuery(() =>
    db.sessions.orderBy("date").reverse().toArray()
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

  return (
    <div className="min-h-screen bg-[#F8F7FF] pb-20">
      {/* Header */}
      <div className="px-5 pt-12 pb-4">
        <h1 className="text-2xl font-bold text-[#1E1B4B]">History</h1>
      </div>

      {sessions === undefined && (
        <p className="text-center text-[#6B7280] py-12">Loading…</p>
      )}

      {sessions?.length === 0 && (
        <div className="mx-5 p-6 bg-white rounded-2xl border border-[#E5E7EB] text-center">
          <p className="text-2xl mb-2">📅</p>
          <p className="font-semibold text-[#1E1B4B]">No sessions yet</p>
          <p className="text-sm text-[#6B7280] mt-1">Complete a workout to see your history</p>
        </div>
      )}

      <div className="mx-5 flex flex-col gap-4">
        {groupedByDate.map(({ date, sessions: daySessions }) => {
          const hasMultiple = daySessions.length > 1;

          return (
            <div key={date}>
              {/* Date header — only shown when there are multiple sessions */}
              {hasMultiple && (
                <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-widest mb-2">
                  {formatDate(date)}
                </p>
              )}

              <div className="flex flex-col gap-2">
                {daySessions.map((session) => {
                  const duration = calculateSessionDuration(session.startedAt, session.completedAt);
                  const isRest = session.isRestDay;

                  if (isRest) {
                    return (
                      <div
                        key={session.id}
                        className="flex items-center justify-between p-4 bg-white rounded-2xl border border-[#E5E7EB] opacity-60"
                      >
                        <div>
                          <p className="text-sm text-[#6B7280] font-medium">Rest day</p>
                          <p className="text-xs text-[#6B7280] mt-0.5">{formatDate(session.date)}</p>
                        </div>
                        <span className="text-lg">😴</span>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={session.id}
                      onClick={() => navigate(`/history/${session.date}`)}
                      className="w-full flex items-center justify-between p-4 bg-white rounded-2xl border border-[#E5E7EB] text-left active:opacity-80"
                    >
                      <div>
                        <p className="font-semibold text-[#1E1B4B]">
                          {session.templateName ?? "Ad-hoc workout"}
                        </p>
                        <p className="text-sm text-[#6B7280] mt-0.5">{formatDate(session.date)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-[#7C3AED]">
                          {session.exercises.length} exercises
                        </p>
                        {duration && (
                          <p className="text-xs text-[#6B7280] mt-0.5">{duration}</p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
