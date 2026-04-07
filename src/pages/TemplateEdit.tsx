import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/db";
import { createTemplate, updateTemplate } from "../services/templateService";
import { EXERCISES } from "../data/exercises";
import type { TemplateExercise } from "../models/types";

interface EditableExercise extends TemplateExercise {
  name: string;
}

const CATEGORIES = ["push", "pull", "legs", "core"] as const;

export default function TemplateEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isNew = !id;

  const existing = useLiveQuery(
    () => (id ? db.templates.get(id) : undefined),
    [id]
  );

  const [name, setName] = useState("");
  const [exercises, setExercises] = useState<EditableExercise[]>([]);
  const [showPicker, setShowPicker] = useState(false);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(isNew);

  // Load existing template
  useEffect(() => {
    if (existing && !loaded) {
      setName(existing.name);
      setExercises(
        existing.exercises.map((te) => {
          const ex = EXERCISES.find((e) => e.id === te.exerciseId);
          return { ...te, name: ex?.name ?? te.exerciseId };
        })
      );
      setLoaded(true);
    }
  }, [existing, loaded]);

  function addExercise(exerciseId: string) {
    const ex = EXERCISES.find((e) => e.id === exerciseId);
    if (!ex) return;
    if (exercises.some((e) => e.exerciseId === exerciseId)) return;
    setExercises((prev) => [
      ...prev,
      {
        exerciseId,
        name: ex.name,
        order: prev.length,
        defaultSets: 3,
        defaultReps: 10,
        defaultWeight: ex.isBodyweight ? null : 20,
        restSeconds: 90,
      },
    ]);
    setShowPicker(false);
    setSearch("");
  }

  function removeExercise(index: number) {
    setExercises((prev) =>
      prev.filter((_, i) => i !== index).map((e, i) => ({ ...e, order: i }))
    );
  }

  function moveUp(index: number) {
    if (index === 0) return;
    setExercises((prev) => {
      const arr = [...prev];
      [arr[index - 1], arr[index]] = [arr[index], arr[index - 1]];
      return arr.map((e, i) => ({ ...e, order: i }));
    });
  }

  function moveDown(index: number) {
    setExercises((prev) => {
      if (index >= prev.length - 1) return prev;
      const arr = [...prev];
      [arr[index], arr[index + 1]] = [arr[index + 1], arr[index]];
      return arr.map((e, i) => ({ ...e, order: i }));
    });
  }

  function updateField<K extends keyof EditableExercise>(
    index: number,
    field: K,
    value: EditableExercise[K]
  ) {
    setExercises((prev) =>
      prev.map((e, i) => (i === index ? { ...e, [field]: value } : e))
    );
  }

  async function handleSave() {
    if (!name.trim()) return;
    setSaving(true);
    try {
      // Strip the `name` field before saving to DB
      const dbExercises: TemplateExercise[] = exercises.map(
        ({ name: _n, ...te }) => te
      );
      if (isNew) {
        await createTemplate(name.trim(), dbExercises);
      } else {
        await updateTemplate(id!, name.trim(), dbExercises);
      }
      navigate("/templates");
    } finally {
      setSaving(false);
    }
  }

  const filteredExercises = EXERCISES.filter((e) => {
    const matchesSearch = e.name.toLowerCase().includes(search.toLowerCase());
    const matchesCat = filterCat ? e.category === filterCat : true;
    const alreadyAdded = exercises.some((ae) => ae.exerciseId === e.id);
    return matchesSearch && matchesCat && !alreadyAdded;
  });

  if (!isNew && !loaded) {
    return (
      <div className="min-h-screen bg-[#F8F7FF] flex items-center justify-center">
        <p className="text-[#6B7280]">Loading…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F7FF] pb-40">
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
        <h1 className="text-xl font-bold text-[#1E1B4B]">{isNew ? "New Template" : "Edit Template"}</h1>
      </div>

      <div className="px-5 flex flex-col gap-4">
        {/* Name input */}
        <div>
          <label className="text-xs text-[#6B7280] font-medium uppercase tracking-wide">Template name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Push A"
            className="w-full mt-1 min-h-[48px] px-4 rounded-xl border border-[#E5E7EB] bg-white text-[#1E1B4B] text-base focus:outline-none focus:border-[#7C3AED]"
          />
        </div>

        {/* Exercise list */}
        <div>
          <p className="text-xs text-[#6B7280] font-medium uppercase tracking-wide mb-2">Exercises</p>
          <div className="flex flex-col gap-3">
            {exercises.map((ex, i) => (
              <div key={ex.exerciseId} className="bg-white rounded-2xl border border-[#E5E7EB] p-4">
                {/* Exercise header */}
                <div className="flex items-center justify-between mb-3">
                  <p className="font-semibold text-[#1E1B4B] flex-1 mr-2">{ex.name}</p>
                  <div className="flex items-center gap-1">
                    <button onClick={() => moveUp(i)} disabled={i === 0} className="w-8 h-8 flex items-center justify-center text-[#6B7280] disabled:opacity-30">
                      ↑
                    </button>
                    <button onClick={() => moveDown(i)} disabled={i === exercises.length - 1} className="w-8 h-8 flex items-center justify-center text-[#6B7280] disabled:opacity-30">
                      ↓
                    </button>
                    <button onClick={() => removeExercise(i)} className="w-8 h-8 flex items-center justify-center text-red-400">
                      ✕
                    </button>
                  </div>
                </div>

                {/* Fields */}
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: "Sets", field: "defaultSets" as const, type: "int", placeholder: "" },
                    { label: "Reps", field: "defaultReps" as const, type: "int", placeholder: "" },
                    { label: "Weight (kg)", field: "defaultWeight" as const, type: "float", skip: EXERCISES.find((e) => e.id === ex.exerciseId)?.isBodyweight, placeholder: "Optional" },
                    { label: "Rest (sec)", field: "restSeconds" as const, type: "int", placeholder: "" },
                  ]
                    .filter((f) => !f.skip)
                    .map(({ label, field, type, placeholder }) => (
                      <div key={field}>
                        <label className="text-xs text-[#6B7280]">{label}</label>
                        <input
                          type="number"
                          value={ex[field] ?? ""}
                          onChange={(e) => {
                            const raw = e.target.value;
                            const val = raw === "" ? null : type === "float" ? parseFloat(raw) : parseInt(raw, 10);
                            updateField(i, field, val as never);
                          }}
                          inputMode={type === "float" ? "decimal" : "numeric"}
                          placeholder={placeholder}
                          className="w-full mt-0.5 min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-[#1E1B4B] text-sm text-center focus:outline-none focus:border-[#7C3AED] placeholder:text-[#9CA3AF]"
                        />
                      </div>
                    ))}
                </div>
              </div>
            ))}

            {/* Add exercise button */}
            <button
              onClick={() => setShowPicker(true)}
              className="w-full min-h-[48px] rounded-2xl border-2 border-dashed border-[#A78BFA] text-[#7C3AED] font-semibold active:opacity-80"
            >
              + Add Exercise
            </button>
          </div>
        </div>
      </div>

      {/* Fixed save button — sits above the 64px bottom nav */}
      <button
        onClick={handleSave}
        disabled={!name.trim() || saving}
        style={{ bottom: "64px", left: "16px", right: "16px", borderRadius: "12px", padding: "16px" }}
        className="fixed bg-[#7C3AED] text-white font-bold text-base disabled:opacity-40 active:opacity-80"
      >
        {saving ? "Saving…" : isNew ? "Create Template" : "Save Changes"}
      </button>

      {/* Exercise picker overlay */}
      {showPicker && (
        <div className="fixed inset-0 bg-black/50 flex items-end z-50">
          <div className="w-full bg-white rounded-t-3xl flex flex-col" style={{ maxHeight: "85vh" }}>
            {/* Picker header */}
            <div className="px-5 pt-5 pb-3 flex items-center justify-between shrink-0">
              <p className="text-base font-bold text-[#1E1B4B]">Add Exercise</p>
              <button onClick={() => { setShowPicker(false); setSearch(""); setFilterCat(""); }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* Search */}
            <div className="px-4 pb-2 shrink-0">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search exercises…"
                className="w-full min-h-[44px] px-4 rounded-xl border border-[#E5E7EB] bg-[#F8F7FF] text-[#1E1B4B] text-base focus:outline-none focus:border-[#7C3AED]"
                autoFocus
              />
            </div>

            {/* Category filter */}
            <div
              className="flex overflow-x-auto"
              style={{
                gap: "8px",
                padding: "0 16px 12px",
                flexShrink: 0,
                scrollbarWidth: "none",
                msOverflowStyle: "none",
                WebkitOverflowScrolling: "touch",
              } as React.CSSProperties}
            >
              {(["", ...CATEGORIES] as const).map((cat) => {
                const label = cat === "" ? "All" : cat.charAt(0).toUpperCase() + cat.slice(1);
                const isSelected = filterCat === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setFilterCat(cat)}
                    style={{
                      height: "32px",
                      padding: "0 16px",
                      borderRadius: "999px",
                      fontSize: "13px",
                      fontWeight: 500,
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      display: "inline-flex",
                      alignItems: "center",
                      background: isSelected ? "#7C3AED" : "#FFFFFF",
                      color: isSelected ? "#FFFFFF" : "#6B7280",
                      border: `1px solid ${isSelected ? "#7C3AED" : "#E5E7EB"}`,
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Exercise list */}
            <div className="overflow-y-auto flex-1 px-5 pb-8">
              {filteredExercises.length === 0 && (
                <p className="text-center text-[#6B7280] py-6 text-sm">No exercises found</p>
              )}
              <div className="flex flex-col gap-2">
                {filteredExercises.map((ex) => (
                  <button
                    key={ex.id}
                    onClick={() => addExercise(ex.id)}
                    className="w-full flex items-center justify-between px-4 py-3 bg-[#F8F7FF] rounded-xl text-left active:opacity-80"
                  >
                    <div>
                      <p className="font-medium text-[#1E1B4B] text-sm">{ex.name}</p>
                      <p className="text-xs text-[#6B7280] capitalize">{ex.category} · {ex.equipment}</p>
                    </div>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="12" y1="5" x2="12" y2="19" />
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
