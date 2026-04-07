import { useEffect, useRef } from "react";
import type { MuscleId } from "../../models/types";
import { getSvgGroupId } from "../../data/muscles";
import frontSvgRaw from "../../assets/body-front.svg?raw";
import backSvgRaw from "../../assets/body-back.svg?raw";

interface BodyViewerProps {
  primaryMuscles?: MuscleId[];
  secondaryMuscles?: MuscleId[];
  workoutMuscles?: MuscleId[];
  view?: "front" | "back";
  onToggleView?: () => void;
}

export default function BodyViewer({
  primaryMuscles = [],
  secondaryMuscles = [],
  workoutMuscles = [],
  view = "front",
  onToggleView,
}: BodyViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Clear all highlight classes
    container
      .querySelectorAll(".muscle-primary, .muscle-secondary, .muscle-workout")
      .forEach((el) => {
        el.classList.remove("muscle-primary", "muscle-secondary", "muscle-workout");
      });

    const apply = (muscles: MuscleId[], cls: string) => {
      muscles.forEach((id) => {
        const el = container.querySelector(`#${getSvgGroupId(id)}`);
        if (el) el.classList.add(cls);
      });
    };

    // Apply in order: workout → secondary → primary (primary wins)
    apply(workoutMuscles, "muscle-workout");
    apply(secondaryMuscles, "muscle-secondary");
    apply(primaryMuscles, "muscle-primary");
  }, [primaryMuscles, secondaryMuscles, workoutMuscles, view]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        ref={containerRef}
        className="w-44 h-auto"
        dangerouslySetInnerHTML={{
          __html: view === "front" ? frontSvgRaw : backSvgRaw,
        }}
      />
      {onToggleView && (
        <button
          onClick={onToggleView}
          className="px-5 py-2.5 min-h-[44px] rounded-full border-2 border-[#7C3AED] text-[#7C3AED] text-sm font-medium"
        >
          {view === "front" ? "Show Back" : "Show Front"}
        </button>
      )}
    </div>
  );
}
