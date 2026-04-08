export interface ExerciseVideoGuide {
  exerciseId: string;
  title: string;
  sourceLabel: string;
  youtubeId: string;
  youtubeUrl: string;
  cues: string[];
}

const VIDEO_GUIDES: Record<string, ExerciseVideoGuide> = {
  "bench-press": {
    exerciseId: "bench-press",
    title: "Bench Press Guide",
    sourceLabel: "Jeff Nippard",
    youtubeId: "hWbUlkb5Ms4",
    youtubeUrl: "https://www.youtube.com/watch?v=hWbUlkb5Ms4",
    cues: ["Eyes under bar", "Shoulders retracted", "Control the bar path"],
  },
  "dumbbell-shoulder-press": {
    exerciseId: "dumbbell-shoulder-press",
    title: "Dumbbell Shoulder Press Guide",
    sourceLabel: "Ariful Fitness",
    youtubeId: "QeUNE_2Hf9I",
    youtubeUrl: "https://www.youtube.com/watch?v=QeUNE_2Hf9I",
    cues: ["Brace your torso", "Press overhead", "Lower with control"],
  },
  squat: {
    exerciseId: "squat",
    title: "Barbell Squat Guide",
    sourceLabel: "The Barbell Path",
    youtubeId: "hyAy9eHJXQI",
    youtubeUrl: "https://www.youtube.com/watch?v=hyAy9eHJXQI",
    cues: ["Chest up", "Knees track over toes", "Drive through the whole foot"],
  },
  "lat-pulldown": {
    exerciseId: "lat-pulldown",
    title: "Lat Pulldown Guide",
    sourceLabel: "Coach Stef",
    youtubeId: "JUruRn5Y6Zc",
    youtubeUrl: "https://www.youtube.com/watch?v=JUruRn5Y6Zc",
    cues: ["Pull to upper chest", "Keep shoulders packed", "Avoid leaning back too far"],
  },
  deadlift: {
    exerciseId: "deadlift",
    title: "Deadlift Guide",
    sourceLabel: "The Barbell Path",
    youtubeId: "YRLtfGumR3Y",
    youtubeUrl: "https://www.youtube.com/shorts/YRLtfGumR3Y",
    cues: ["Bar stays close", "Brace before you pull", "Lock out with hips and glutes"],
  },
};

export function getExerciseVideoGuide(
  exerciseId: string | null | undefined
): ExerciseVideoGuide | null {
  if (!exerciseId) return null;
  return VIDEO_GUIDES[exerciseId] ?? null;
}
