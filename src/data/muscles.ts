import type { MuscleId } from "../models/types";

export interface MuscleMetadata {
  id: MuscleId;
  label: string;
  side: "front" | "back" | "both";
  svgGroupId: string;
}

export const MUSCLES: MuscleMetadata[] = [
  // ─── Front ───────────────────────────────────────────────────
  {
    id: "chest",
    label: "Chest",
    side: "front",
    svgGroupId: "svg-chest",
  },
  {
    id: "anterior-deltoid",
    label: "Front Delt",
    side: "front",
    svgGroupId: "svg-anterior-deltoid",
  },
  {
    id: "lateral-deltoid",
    label: "Side Delt",
    side: "both",
    svgGroupId: "svg-lateral-deltoid",
  },
  {
    id: "biceps",
    label: "Biceps",
    side: "front",
    svgGroupId: "svg-biceps",
  },
  {
    id: "forearms",
    label: "Forearms",
    side: "front",
    svgGroupId: "svg-forearms",
  },
  {
    id: "abs",
    label: "Abs",
    side: "front",
    svgGroupId: "svg-abs",
  },
  {
    id: "obliques",
    label: "Obliques",
    side: "front",
    svgGroupId: "svg-obliques",
  },
  {
    id: "quads",
    label: "Quads",
    side: "front",
    svgGroupId: "svg-quads",
  },
  {
    id: "hip-flexors",
    label: "Hip Flexors",
    side: "front",
    svgGroupId: "svg-hip-flexors",
  },
  {
    id: "adductors",
    label: "Adductors",
    side: "front",
    svgGroupId: "svg-adductors",
  },
  // ─── Back ────────────────────────────────────────────────────
  {
    id: "upper-traps",
    label: "Upper Traps",
    side: "back",
    svgGroupId: "svg-upper-traps",
  },
  {
    id: "posterior-deltoid",
    label: "Rear Delt",
    side: "back",
    svgGroupId: "svg-posterior-deltoid",
  },
  {
    id: "triceps",
    label: "Triceps",
    side: "back",
    svgGroupId: "svg-triceps",
  },
  {
    id: "lats",
    label: "Lats",
    side: "back",
    svgGroupId: "svg-lats",
  },
  {
    id: "rhomboids",
    label: "Rhomboids",
    side: "back",
    svgGroupId: "svg-rhomboids",
  },
  {
    id: "lower-back",
    label: "Lower Back",
    side: "back",
    svgGroupId: "svg-lower-back",
  },
  {
    id: "glutes",
    label: "Glutes",
    side: "back",
    svgGroupId: "svg-glutes",
  },
  {
    id: "hamstrings",
    label: "Hamstrings",
    side: "back",
    svgGroupId: "svg-hamstrings",
  },
  {
    id: "calves",
    label: "Calves",
    side: "back",
    svgGroupId: "svg-calves",
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

export const getMuscleById = (id: MuscleId): MuscleMetadata | undefined =>
  MUSCLES.find((m) => m.id === id);

export const getMusclesBySide = (side: "front" | "back"): MuscleMetadata[] =>
  MUSCLES.filter((m) => m.side === side || m.side === "both");

export const getMuscleLabel = (id: MuscleId): string =>
  MUSCLES.find((m) => m.id === id)?.label ?? id;

export const getSvgGroupId = (id: MuscleId): string =>
  MUSCLES.find((m) => m.id === id)?.svgGroupId ?? `svg-${id}`;