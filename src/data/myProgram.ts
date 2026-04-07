import type { WorkoutTemplate } from "../models/types";

const CREATED_AT = "2026-04-07";

const makeTemplate = (
  id: string,
  name: string,
  sessionNote: string,
  exercises: WorkoutTemplate["exercises"]
): WorkoutTemplate => ({
  id,
  name,
  sessionNote,
  exercises,
  createdAt: CREATED_AT,
  updatedAt: CREATED_AT,
});

export const MY_PROGRAM_TEMPLATES: WorkoutTemplate[] = [
  makeTemplate(
    "program-push-a-heavy",
    "Push A — Heavy",
    "The heavy push day. Maximum effort on compounds. Sets your strength benchmark for the week. Rest 2-3 min between main lifts, 90 sec between accessories.",
    [
      {
        exerciseId: "bench-press",
        order: 0,
        defaultSets: 4,
        defaultReps: 8,
        defaultWeight: null,
        restSeconds: 150,
        coachingNote:
          "Control the descent — 2 sec down, explosive up. Grip slightly wider than shoulder width. Retract scapula, keep back arched.",
      },
      {
        exerciseId: "incline-dumbbell-press",
        order: 1,
        defaultSets: 3,
        defaultReps: 10,
        defaultWeight: null,
        restSeconds: 150,
        coachingNote:
          "Set bench to 30-45 degrees. Full stretch at the bottom, squeeze at top. Do NOT let shoulders round forward.",
      },
      {
        exerciseId: "dumbbell-shoulder-press",
        order: 2,
        defaultSets: 4,
        defaultReps: 10,
        defaultWeight: null,
        restSeconds: 150,
        coachingNote:
          "Press directly overhead. Control descent back to ear height. Do not let elbows flare too far forward.",
      },
      {
        exerciseId: "cable-lateral-raise",
        order: 3,
        defaultSets: 3,
        defaultReps: 15,
        defaultWeight: null,
        restSeconds: 90,
        coachingNote:
          "Slow and controlled — no swinging the torso. Lead with the elbow, not the wrist. Stop at shoulder height.",
      },
      {
        exerciseId: "cable-fly",
        order: 4,
        defaultSets: 3,
        defaultReps: 12,
        defaultWeight: null,
        restSeconds: 90,
        coachingNote:
          "Anchor cable at bottom. Keep a slight bend in the elbow. Feel a full stretch across the chest at the bottom.",
      },
      {
        exerciseId: "tricep-pushdown",
        order: 5,
        defaultSets: 3,
        defaultReps: 15,
        defaultWeight: null,
        restSeconds: 90,
        coachingNote:
          "Flare the hands apart at the bottom for full contraction. Keep elbows pinned to sides — do not let them drift forward.",
      },
      {
        exerciseId: "overhead-tricep-extension",
        order: 6,
        defaultSets: 3,
        defaultReps: 12,
        defaultWeight: null,
        restSeconds: 90,
        coachingNote:
          "Long head emphasis. Elbows locked beside your head — only the forearms move.",
      },
    ]
  ),
  makeTemplate(
    "program-pull-a-heavy",
    "Pull A — Heavy",
    "Your anchor day. Deadlift comes first while fresh. Most metabolically demanding session — heavy pulls burn enormous calories. Never sacrifice form on the deadlift.",
    [
      {
        exerciseId: "deadlift",
        order: 0,
        defaultSets: 4,
        defaultReps: 6,
        defaultWeight: null,
        restSeconds: 180,
        coachingNote:
          "Hips hinge, chest up, bar stays close to body. Drive through the floor, lock out completely at top. Do not round the lower back.",
      },
      {
        exerciseId: "barbell-row",
        order: 1,
        defaultSets: 4,
        defaultReps: 8,
        defaultWeight: null,
        restSeconds: 150,
        coachingNote:
          "Pull to lower chest or upper abdomen — not the collarbone. Keep back at 45 degrees. Do not use momentum.",
      },
      {
        exerciseId: "lat-pulldown",
        order: 2,
        defaultSets: 4,
        defaultReps: 10,
        defaultWeight: null,
        restSeconds: 150,
        coachingNote:
          "Pull to the upper chest. Let the lats stretch fully at the top on each rep.",
      },
      {
        exerciseId: "seated-cable-row",
        order: 3,
        defaultSets: 3,
        defaultReps: 12,
        defaultWeight: null,
        restSeconds: 90,
        coachingNote:
          "Drive elbows behind the body. Squeeze upper back hard at peak. Keep torso stable — no rocking.",
      },
      {
        exerciseId: "dumbbell-row",
        order: 4,
        defaultSets: 3,
        defaultReps: 10,
        defaultWeight: null,
        restSeconds: 90,
        coachingNote:
          "Full range — let shoulder blade protract at bottom, retract at top. Pull to the hip, not the armpit.",
      },
      {
        exerciseId: "barbell-curl",
        order: 5,
        defaultSets: 3,
        defaultReps: 12,
        defaultWeight: null,
        restSeconds: 90,
        coachingNote:
          "Strict form — no body swing. Elbows pinned to sides. Squeeze bicep hard at top.",
      },
      {
        exerciseId: "hammer-curl",
        order: 6,
        defaultSets: 3,
        defaultReps: 12,
        defaultWeight: null,
        restSeconds: 90,
        coachingNote:
          "Neutral grip throughout. Targets the brachialis. Alternate each arm.",
      },
    ]
  ),
  makeTemplate(
    "program-legs-a-heavy",
    "Legs A — Heavy",
    "Biggest muscle group — burns most calories of any session. Directly attacks visceral fat. Do not skip. Your leg base is already strong — maintain and improve it.",
    [
      {
        exerciseId: "squat",
        order: 0,
        defaultSets: 4,
        defaultReps: 8,
        defaultWeight: null,
        restSeconds: 180,
        coachingNote:
          "Descend to at least parallel. Knees track in line with toes. Chest up, do not let heels rise. Drive through entire foot on the way up.",
      },
      {
        exerciseId: "romanian-deadlift",
        order: 1,
        defaultSets: 4,
        defaultReps: 10,
        defaultWeight: null,
        restSeconds: 150,
        coachingNote:
          "Hip hinge — not a squat. Push hips back, feel hamstrings stretch, keep proud chest. Stop when you feel strong hamstring stretch — do not round the back.",
      },
      {
        exerciseId: "leg-press",
        order: 2,
        defaultSets: 3,
        defaultReps: 12,
        defaultWeight: null,
        restSeconds: 150,
        coachingNote:
          "High foot placement for more glute and hamstring. Do not lock knees at top. Full range of motion.",
      },
      {
        exerciseId: "leg-curl",
        order: 3,
        defaultSets: 3,
        defaultReps: 12,
        defaultWeight: null,
        restSeconds: 90,
        coachingNote:
          "Slow eccentric — 3 full seconds on the way down. This is where growth happens. Do not let hips rise off pad.",
      },
      {
        exerciseId: "lunge",
        order: 4,
        defaultSets: 3,
        defaultReps: 12,
        defaultWeight: null,
        restSeconds: 90,
        coachingNote:
          "Long stride — feel deep hip flexor stretch in rear leg. Keep front knee tracking over toes. Do not let knee cave inward.",
      },
      {
        exerciseId: "standing-calf-raise",
        order: 5,
        defaultSets: 4,
        defaultReps: 20,
        defaultWeight: null,
        restSeconds: 60,
        coachingNote:
          "Full range — pause at top 1 second, lower fully to feel the stretch. Do not bounce. High rep, full range.",
      },
    ]
  ),
  makeTemplate(
    "program-push-b-volume",
    "Push B — Volume",
    "Second push session — different angles, different stimulus. NOT a repeat of Monday. Volume work — do not try to match Monday weights. Rear delts non-negotiable.",
    [
      {
        exerciseId: "dumbbell-shoulder-press",
        order: 0,
        defaultSets: 4,
        defaultReps: 10,
        defaultWeight: null,
        restSeconds: 120,
        coachingNote:
          "Standing version — engages more stabilizers. Brace core hard. Press directly overhead. Control descent to ear height.",
      },
      {
        exerciseId: "dumbbell-press",
        order: 1,
        defaultSets: 4,
        defaultReps: 10,
        defaultWeight: null,
        restSeconds: 120,
        coachingNote:
          "Greater range than barbell — dumbbells go lower for better chest stretch. Squeeze hard at top. Arms form slight arc — not straight out from shoulders.",
      },
      {
        exerciseId: "decline-bench-press",
        order: 2,
        defaultSets: 3,
        defaultReps: 10,
        defaultWeight: null,
        restSeconds: 120,
        coachingNote:
          "Targets lower chest — frequently neglected. Set bench to 15-30 degree decline. Lower to lower pec line. Keep shoulder blades retracted.",
      },
      {
        exerciseId: "face-pull",
        order: 3,
        defaultSets: 3,
        defaultReps: 15,
        defaultWeight: null,
        restSeconds: 90,
        coachingNote:
          "Critical for shoulder balance and joint health. Set cable at face height. Pull to your face with external rotation — hands end up by your ears. Squeeze at peak.",
      },
      {
        exerciseId: "skull-crusher",
        order: 4,
        defaultSets: 3,
        defaultReps: 12,
        defaultWeight: null,
        restSeconds: 90,
        coachingNote:
          "Lower bar toward forehead or just behind head. Keep elbows locked in — do not let them flare out. Lower under control, press back explosively.",
      },
      {
        exerciseId: "dips",
        order: 5,
        defaultSets: 3,
        defaultReps: 12,
        defaultWeight: null,
        restSeconds: 90,
        coachingNote:
          "Same movement as dips — fully controllable load. Set assistance so you complete 10-12 clean reps. Reduce assistance as you get stronger.",
      },
    ]
  ),
  makeTemplate(
    "program-pull-b-volume-core",
    "Pull B — Volume + Core",
    "Second pull session — fresh angles on same muscles. Core work at end targets waist-hip ratio and visceral fat directly. Face pulls are the single best exercise for shoulder health.",
    [
      {
        exerciseId: "t-bar-row",
        order: 0,
        defaultSets: 4,
        defaultReps: 8,
        defaultWeight: null,
        restSeconds: 150,
        coachingNote:
          "Best exercise for thick, dense back. Chest on pad throughout. Pull with elbows — not hands. Hold peak contraction 1 second each rep.",
      },
      {
        exerciseId: "dumbbell-row",
        order: 1,
        defaultSets: 4,
        defaultReps: 12,
        defaultWeight: null,
        restSeconds: 120,
        coachingNote:
          "Lie face down on incline bench. Chest support removes lower back — pure back work. Full range, retract shoulder blades fully at top.",
      },
      {
        exerciseId: "lat-pulldown",
        order: 2,
        defaultSets: 3,
        defaultReps: 12,
        defaultWeight: null,
        restSeconds: 90,
        coachingNote:
          "Use parallel/neutral grip attachment. Shifts lat engagement slightly — complementary to Monday. Pull to upper chest.",
      },
      {
        exerciseId: "face-pull",
        order: 3,
        defaultSets: 3,
        defaultReps: 15,
        defaultWeight: null,
        restSeconds: 90,
        coachingNote:
          "Set cable at face height. Pull to face with external rotation — hands end by ears. Squeeze at peak. Directly counteracts forward shoulder posture from pressing.",
      },
      {
        exerciseId: "incline-dumbbell-curl",
        order: 4,
        defaultSets: 3,
        defaultReps: 12,
        defaultWeight: null,
        restSeconds: 90,
        coachingNote:
          "Set bench to 45-60 degrees, sit back against it. Creates stretch on bicep at bottom not possible standing. Lower dumbbells fully at the bottom.",
      },
      {
        exerciseId: "cable-crunch",
        order: 5,
        defaultSets: 3,
        defaultReps: 12,
        defaultWeight: null,
        restSeconds: 60,
        coachingNote:
          "Cable woodchop — set cable high, pull diagonally across body downward. Rotational movement targeting obliques. Your WHR of 0.93 makes oblique work a health priority.",
      },
      {
        exerciseId: "ab-wheel",
        order: 6,
        defaultSets: 3,
        defaultReps: 12,
        defaultWeight: null,
        restSeconds: 60,
        coachingNote:
          "Start from knees. Roll out until nearly parallel to floor — stop before lower back arches. Roll back by engaging abs. Spine neutral throughout.",
      },
      {
        exerciseId: "plank",
        order: 7,
        defaultSets: 3,
        defaultReps: 45,
        defaultWeight: null,
        restSeconds: 60,
        coachingNote:
          "Forearms and toes. Spine neutral — do not let hips sag or pike. Focus on breathing — slow exhale increases intra-abdominal pressure. About bracing quality, not just endurance.",
      },
    ]
  ),
  makeTemplate(
    "program-legs-b-posterior-cardio",
    "Legs B — Posterior + Cardio",
    "Posterior chain focus — hamstrings and glutes. Wednesday was quad-dominant. The 15-min cardio finisher at the end is NON-OPTIONAL. This is how you target visceral fat. Glycogen depleted after legs — body burns fat directly.",
    [
      {
        exerciseId: "sumo-deadlift",
        order: 0,
        defaultSets: 4,
        defaultReps: 8,
        defaultWeight: null,
        restSeconds: 180,
        coachingNote:
          "Wide stance, toes pointed out, grip inside legs. Greater glute and inner thigh vs conventional. Keep chest up, drive knees out. Complements Tuesday's conventional.",
      },
      {
        exerciseId: "bulgarian-split-squat",
        order: 1,
        defaultSets: 3,
        defaultReps: 10,
        defaultWeight: null,
        restSeconds: 120,
        coachingNote:
          "Rear foot elevated on bench. Long stride for more glute, shorter for more quad. Start light to learn the movement. Keep front knee tracking over toes.",
      },
      {
        exerciseId: "hip-thrust",
        order: 2,
        defaultSets: 4,
        defaultReps: 12,
        defaultWeight: null,
        restSeconds: 120,
        coachingNote:
          "Upper back on bench, barbell over hips. Drive through heels, squeeze glutes hard at top, fully extend hips. Best glute isolation exercise. Use barbell pad. Go heavy — your glutes are strong.",
      },
      {
        exerciseId: "leg-curl",
        order: 3,
        defaultSets: 3,
        defaultReps: 12,
        defaultWeight: null,
        restSeconds: 90,
        coachingNote:
          "Seated version creates greater hamstring stretch. Slow eccentric — 3 seconds down. This is where hamstring gains are made.",
      },
      {
        exerciseId: "seated-calf-raise",
        order: 4,
        defaultSets: 4,
        defaultReps: 15,
        defaultWeight: null,
        restSeconds: 60,
        coachingNote:
          "Bent knee targets soleus more than gastrocnemius. Full range — pause at stretched position at bottom. Complements Monday's standing calf raises.",
      },
      {
        exerciseId: "plank",
        order: 5,
        defaultSets: 1,
        defaultReps: 15,
        defaultWeight: null,
        restSeconds: 0,
        coachingNote:
          "CARDIO FINISHER — 15 minutes incline treadmill walk or rowing machine. Zone 2 pace — speak in short sentences. Not sprinting, not strolling. Fat oxidation window after glycogen depletion. Non-optional.",
      },
    ]
  ),
];
