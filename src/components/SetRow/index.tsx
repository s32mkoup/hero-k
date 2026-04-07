import type { LoggedSet } from "../../models/types";

interface SetRowProps {
  set: LoggedSet;
  setIndex: number;
  exerciseIndex: number;
  onUpdate: (
    exerciseIndex: number,
    setIndex: number,
    updates: Partial<LoggedSet>
  ) => void;
  onComplete: (exerciseIndex: number, setIndex: number) => void;
}

export default function SetRow({
  set,
  setIndex,
  exerciseIndex,
  onUpdate,
  onComplete,
}: SetRowProps) {
  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
        set.completed ? "bg-[#F3F0FF]" : "bg-white border border-[#E5E7EB]"
      }`}
    >
      {/* Set number */}
      <span className="w-6 text-center text-sm font-semibold text-[#6B7280]">
        {set.setNumber}
      </span>

      {/* Weight input — hidden for bodyweight exercises */}
      {!set.isBodyweight && (
        <input
          type="number"
          value={set.weight ?? ""}
          onChange={(e) =>
            onUpdate(exerciseIndex, setIndex, {
              weight: e.target.value !== "" ? Number(e.target.value) : null,
            })
          }
          placeholder="kg"
          inputMode="decimal"
          disabled={set.completed}
          className="w-20 min-h-[44px] text-center rounded-lg border border-[#E5E7EB] text-[#1E1B4B] text-base disabled:bg-transparent disabled:border-transparent focus:outline-none focus:border-[#7C3AED]"
        />
      )}

      {/* Reps input */}
      <input
        type="number"
        value={set.reps ?? ""}
        onChange={(e) =>
          onUpdate(exerciseIndex, setIndex, {
            reps: e.target.value !== "" ? Number(e.target.value) : null,
          })
        }
        placeholder="reps"
        inputMode="numeric"
        disabled={set.completed}
        className="w-20 min-h-[44px] text-center rounded-lg border border-[#E5E7EB] text-[#1E1B4B] text-base disabled:bg-transparent disabled:border-transparent focus:outline-none focus:border-[#7C3AED]"
      />

      {/* Complete button */}
      <button
        onClick={() => {
          if (!set.completed) onComplete(exerciseIndex, setIndex);
        }}
        className={`ml-auto min-w-[64px] min-h-[44px] rounded-xl font-semibold text-sm transition-colors active:opacity-80 ${
          set.completed
            ? "bg-[#7C3AED] text-white"
            : "border-2 border-[#7C3AED] text-[#7C3AED]"
        }`}
      >
        {set.completed ? "✓" : "Done"}
      </button>
    </div>
  );
}
