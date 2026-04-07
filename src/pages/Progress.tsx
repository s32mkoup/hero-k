import { useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { useProgress } from "../hooks/useProgress";
import { EXERCISES } from "../data/exercises";
import type { ComparisonCard } from "../models/types";

function formatAxisDate(dateStr: string): string {
  const [, month, day] = dateStr.split("-");
  return `${parseInt(month)}/${parseInt(day)}`;
}

function ComparisonCardView({ card }: { card: ComparisonCard }) {
  const delta = card.current - card.previous;
  const isPositive = delta >= 0;
  return (
    <div className="bg-white rounded-2xl p-4 border border-[#E5E7EB]">
      <p className="text-xs text-[#6B7280] font-medium uppercase tracking-wide mb-2">{card.label}</p>
      <div className="flex items-end justify-between">
        <div>
          <p className="text-2xl font-bold text-[#1E1B4B]">
            {card.current} <span className="text-sm font-normal text-[#6B7280]">{card.unit}</span>
          </p>
          <p className="text-xs text-[#6B7280] mt-0.5">prev: {card.previous} {card.unit}</p>
        </div>
        {delta !== 0 && (
          <span className={`text-sm font-bold ${isPositive ? "text-green-500" : "text-red-400"}`}>
            {isPositive ? "+" : ""}{delta.toFixed(1)}
          </span>
        )}
      </div>
    </div>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="h-32 flex items-center justify-center bg-[#F8F7FF] rounded-xl border border-dashed border-[#E5E7EB]">
      <p className="text-sm text-[#6B7280]">{message}</p>
    </div>
  );
}

export default function Progress() {
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>("");
  const {
    weightProgress,
    repsProgress,
    workoutsPerWeek,
    bodyWeightHistory,
    weekComparison,
    monthComparison,
    bodyWeightComparison,
    isLoading,
    getComparisonDelta,
  } = useProgress(selectedExerciseId || undefined);

  // Only show exercises that have been logged (we can't know from static data, so show all)
  const exerciseOptions = EXERCISES.filter((e) => !e.isBodyweight);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8F7FF] flex items-center justify-center">
        <p className="text-[#6B7280]">Loading…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F7FF] pb-20">
      {/* Header */}
      <div className="px-5 pt-12 pb-4">
        <h1 className="text-2xl font-bold text-[#1E1B4B]">Progress</h1>
      </div>

      <div className="px-5 flex flex-col gap-5">
        {/* Comparison cards */}
        {(weekComparison || monthComparison || bodyWeightComparison) && (
          <section>
            <p className="text-xs text-[#6B7280] font-medium uppercase tracking-wide mb-2">Comparisons</p>
            <div className="flex flex-col gap-3">
              {weekComparison && <ComparisonCardView card={weekComparison} />}
              {monthComparison && <ComparisonCardView card={monthComparison} />}
              {bodyWeightComparison && getComparisonDelta(bodyWeightComparison) !== 0 && (
                <ComparisonCardView card={bodyWeightComparison} />
              )}
            </div>
          </section>
        )}

        {/* Workouts per week */}
        <section>
          <p className="text-xs text-[#6B7280] font-medium uppercase tracking-wide mb-2">Workouts per week</p>
          <div className="bg-white rounded-2xl p-4 border border-[#E5E7EB]">
            {workoutsPerWeek.length === 0 ? (
              <EmptyChart message="No workout data yet" />
            ) : (
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={workoutsPerWeek} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" tickFormatter={formatAxisDate} tick={{ fontSize: 10, fill: "#6B7280" }} />
                  <YAxis tick={{ fontSize: 10, fill: "#6B7280" }} allowDecimals={false} />
                  <Tooltip
                    labelFormatter={formatAxisDate}
                    formatter={(v: number) => [`${v} workouts`, ""]}
                    contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #E5E7EB" }}
                  />
                  <Bar dataKey="value" fill="#7C3AED" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        {/* Bodyweight chart */}
        <section>
          <p className="text-xs text-[#6B7280] font-medium uppercase tracking-wide mb-2">Body weight</p>
          <div className="bg-white rounded-2xl p-4 border border-[#E5E7EB]">
            {bodyWeightHistory.length === 0 ? (
              <EmptyChart message="Log your weight in Settings" />
            ) : (
              <ResponsiveContainer width="100%" height={160}>
                <LineChart data={bodyWeightHistory} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" tickFormatter={formatAxisDate} tick={{ fontSize: 10, fill: "#6B7280" }} />
                  <YAxis tick={{ fontSize: 10, fill: "#6B7280" }} domain={["auto", "auto"]} />
                  <Tooltip
                    labelFormatter={formatAxisDate}
                    formatter={(v: number) => [`${v} kg`, "Weight"]}
                    contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #E5E7EB" }}
                  />
                  <Line type="monotone" dataKey="value" stroke="#7C3AED" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        {/* Exercise selector */}
        <section>
          <p className="text-xs text-[#6B7280] font-medium uppercase tracking-wide mb-2">Exercise progress</p>
          <select
            value={selectedExerciseId}
            onChange={(e) => setSelectedExerciseId(e.target.value)}
            className="w-full min-h-[48px] px-4 rounded-xl border border-[#E5E7EB] bg-white text-[#1E1B4B] text-base mb-3 appearance-none"
          >
            <option value="">Select an exercise…</option>
            {exerciseOptions.map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>

          {selectedExerciseId && (
            <>
              {/* Weight progression */}
              <div className="bg-white rounded-2xl p-4 border border-[#E5E7EB] mb-3">
                <p className="text-xs text-[#6B7280] mb-2">Weight (kg)</p>
                {weightProgress.length === 0 ? (
                  <EmptyChart message="No data for this exercise" />
                ) : (
                  <ResponsiveContainer width="100%" height={160}>
                    <LineChart data={weightProgress} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                      <XAxis dataKey="date" tickFormatter={formatAxisDate} tick={{ fontSize: 10, fill: "#6B7280" }} />
                      <YAxis tick={{ fontSize: 10, fill: "#6B7280" }} domain={["auto", "auto"]} />
                      <Tooltip
                        labelFormatter={formatAxisDate}
                        formatter={(v: number) => [`${v} kg`, "Max weight"]}
                        contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #E5E7EB" }}
                      />
                      <Line type="monotone" dataKey="value" stroke="#7C3AED" strokeWidth={2} dot={{ r: 3, fill: "#7C3AED" }} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* Reps progression */}
              <div className="bg-white rounded-2xl p-4 border border-[#E5E7EB]">
                <p className="text-xs text-[#6B7280] mb-2">Reps</p>
                {repsProgress.length === 0 ? (
                  <EmptyChart message="No data for this exercise" />
                ) : (
                  <ResponsiveContainer width="100%" height={160}>
                    <LineChart data={repsProgress} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                      <XAxis dataKey="date" tickFormatter={formatAxisDate} tick={{ fontSize: 10, fill: "#6B7280" }} />
                      <YAxis tick={{ fontSize: 10, fill: "#6B7280" }} allowDecimals={false} />
                      <Tooltip
                        labelFormatter={formatAxisDate}
                        formatter={(v: number) => [`${v} reps`, "Max reps"]}
                        contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #E5E7EB" }}
                      />
                      <Line type="monotone" dataKey="value" stroke="#A78BFA" strokeWidth={2} dot={{ r: 3, fill: "#A78BFA" }} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
