import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/db";
import { EXERCISES } from "../data/exercises";
import BodyViewer from "../components/BodyViewer";
import type { MuscleId, WorkoutTemplate } from "../models/types";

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
  const templates = useLiveQuery(() => db.templates.orderBy("createdAt").toArray());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [bodyView, setBodyView] = useState<"front" | "back">("front");

  function handleStart(template: WorkoutTemplate) {
    navigate("/workout/active", { state: { template } });
  }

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
                    Start {template.name}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
