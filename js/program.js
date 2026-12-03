// Exercise database + editable training program template.
// This is the STRUCTURED, EDITABLE DEFAULT used when a user has no saved program yet
// (or as reference metadata for progression/volume logic). Once saved, the user's
// copy lives in localStorage under data.trainingProgram / data.exercises and this
// file is never read again for that user's edits.

let seq = 0;
export const eid = (name) => `ex_${name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")}`;
const evid = (exerciseId, variantName) => `${exerciseId}__var_${variantName.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")}`;

function exercise({
  name, category, primaryMuscle, secondaryMuscles = [], movementPattern, equipment,
  repRangeMin, repRangeMax, targetRIRSet1, targetRIRSet2, failureRule, notes = "",
  active = true, optional = false, volumeGroup = null, distanceBased = false, variants = [],
  muscleHeadContributions = {}
}) {
  const id = eid(name);
  return {
    id, name, category, primaryMuscle, secondaryMuscles, movementPattern, equipment,
    repRangeMin, repRangeMax, targetRIRSet1, targetRIRSet2, failureRule, notes, active, optional, volumeGroup, distanceBased,
    // Hypertrophy Intelligence Engine spec — optional, additive per-head contribution weights
    // (see js/muscle-heads.js for the taxonomy and weight-scale rationale). An exercise with no
    // entries here simply contributes to no muscle head yet, same as before this field existed.
    muscleHeadContributions,
    // Gym App spec Part 2 — closely matched equipment/machine alternatives for this exercise
    // slot. The exercise's OWN canonical form is always the implicit default variant (see
    // canonicalVariant()/allVariantsForExercise() below) — this array holds only ADDITIONAL
    // options, so an exercise with no variants behaves exactly as it always has.
    variants: variants.map(v => ({ id: evid(id, v.name), exerciseSlotId: id, isDefault: false, ...v }))
  };
}

/** Builds one ExerciseVariant entry for an exercise()'s `variants` array. */
function variant({
  name, equipmentType, loadingType = "plate_loaded", unilateral = false, weightUnit = "kg",
  incrementOptions = null, setupInstructions = "", techniqueNotes = "", isActive = true
}) {
  return { name, equipmentType, loadingType, unilateral, weightUnit, incrementOptions, setupInstructions, techniqueNotes, isActive };
}

/** The exercise slot's own canonical implementation, treated as its implicit default
 * variant (id === the exercise's own id) — this is what all pre-existing logged history
 * resolves to when no variant was ever explicitly selected. See resolveVariantId() in
 * calculations.js for the read-side of this same fallback rule. */
export function canonicalVariant(exerciseDef) {
  return {
    id: exerciseDef.id, exerciseSlotId: exerciseDef.id, name: exerciseDef.name,
    equipmentType: exerciseDef.equipment, loadingType: null, unilateral: false,
    weightUnit: "kg", incrementOptions: null, setupInstructions: "", techniqueNotes: "",
    isActive: true, isDefault: true
  };
}

/** All selectable variants for an exercise slot: its own canonical form first, then any
 * additional equipment variants defined on it. */
export function allVariantsForExercise(exerciseDef) {
  if (!exerciseDef) return [];
  return [canonicalVariant(exerciseDef), ...(exerciseDef.variants || [])];
}

export function findVariant(exerciseDef, variantId) {
  return allVariantsForExercise(exerciseDef).find(v => v.id === variantId) || null;
}

export const EXERCISE_DATABASE = [
  exercise({
    name: "Hack Squat", category: "compound", primaryMuscle: "quads", secondaryMuscles: ["glutes"], movementPattern: "squat", equipment: "machine", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 1, targetRIRSet2: 0, failureRule: "Set 1 ~1 RIR, Set 2 technical failure.",
    muscleHeadContributions: { quads: 1.0, glutes: 0.5 },
    variants: [
      variant({ name: "Plate-Loaded Hack Squat", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Pendulum Squat", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Quad-Biased Smith Squat", equipmentType: "smith machine", loadingType: "free_weight" }),
      variant({ name: "Upright Belt Squat", equipmentType: "belt squat machine", loadingType: "plate_loaded" }),
      variant({ name: "Quad-Biased V-Squat", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Lever Squat", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Knee-Dominant Squat Press", equipmentType: "selectorised machine", loadingType: "fixed_stack" })
    ]
  }),
  exercise({
    name: "Romanian Deadlift", category: "compound", primaryMuscle: "hamstrings", secondaryMuscles: ["glutes", "lower back"], movementPattern: "hinge", equipment: "barbell", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 1, targetRIRSet2: 0, failureRule: "Set 1 ~1 RIR, Set 2 technical failure.",
    muscleHeadContributions: { hamstrings: 1.0, glutes: 0.5 },
    variants: [
      variant({ name: "Smith RDL", equipmentType: "smith machine", loadingType: "free_weight" }),
      variant({ name: "Dumbbell RDL", equipmentType: "dumbbell", loadingType: "free_weight" }),
      variant({ name: "Trap-Bar RDL", equipmentType: "trap bar", loadingType: "free_weight" }),
      variant({ name: "Cable RDL", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Plate-Loaded Hinge Machine", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Supported Single-Leg RDL", equipmentType: "dumbbell", loadingType: "free_weight", unilateral: true }),
      variant({ name: "B-Stance RDL", equipmentType: "dumbbell", loadingType: "free_weight" })
    ]
  }),
  exercise({
    name: "Leg Press", category: "compound", primaryMuscle: "quads", secondaryMuscles: ["glutes", "hamstrings"], movementPattern: "squat", equipment: "machine", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 1, targetRIRSet2: 0, failureRule: "Set 1 ~1 RIR, Set 2 technical failure.",
    muscleHeadContributions: { quads: 1.0, glutes: 0.5, hamstrings: 0.25 },
    variants: [
      variant({ name: "45-Degree Leg Press", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Horizontal Leg Press", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Selectorised Seated Leg Press", equipmentType: "selectorised machine", loadingType: "fixed_stack" }),
      variant({ name: "Pendulum Squat", equipmentType: "plate-loaded machine", loadingType: "plate_loaded", techniqueNotes: "Not identical to a leg press — only offered where the programmed slot allows an equivalent knee-dominant compound." }),
      variant({ name: "Plate-Loaded Seated Leg Press", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Iso-Lateral Leg Press", equipmentType: "plate-loaded machine", loadingType: "plate_loaded", unilateral: true }),
      variant({ name: "Vertical Leg Press", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Squat Press", equipmentType: "selectorised machine", loadingType: "fixed_stack" })
    ]
  }),
  exercise({
    name: "Leg Curl", category: "isolation", primaryMuscle: "hamstrings", movementPattern: "knee flexion", equipment: "machine", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 0, targetRIRSet2: 0, failureRule: "Both sets to technical failure.",
    muscleHeadContributions: { hamstrings: 1.0 },
    variants: [
      variant({ name: "Seated Leg Curl", equipmentType: "selectorised machine", loadingType: "fixed_stack" }),
      variant({ name: "Lying Leg Curl", equipmentType: "selectorised machine", loadingType: "fixed_stack", techniqueNotes: "Loads the hamstrings somewhat differently to the seated version — both remain within the knee-flexion slot." }),
      variant({ name: "Standing Single-Leg Curl", equipmentType: "selectorised machine", loadingType: "fixed_stack", unilateral: true }),
      variant({ name: "Cable Ankle-Strap Leg Curl", equipmentType: "cable", loadingType: "cable", unilateral: true }),
      variant({ name: "Prone Leg Curl", equipmentType: "selectorised machine", loadingType: "fixed_stack" }),
      variant({ name: "Kneeling Leg Curl", equipmentType: "selectorised machine", loadingType: "fixed_stack", unilateral: true }),
      variant({ name: "Unilateral Seated Leg Curl", equipmentType: "selectorised machine", loadingType: "fixed_stack", unilateral: true }),
      variant({ name: "Nordic Curl / Nordic Machine", equipmentType: "bodyweight/machine", loadingType: "bodyweight" })
    ]
  }),
  exercise({
    name: "Standing Calf Raise", category: "isolation", primaryMuscle: "calves", movementPattern: "plantarflexion", equipment: "machine", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 0, targetRIRSet2: 0, failureRule: "Both sets to technical failure, controlled stretch and squeeze.",
    muscleHeadContributions: { calves: 1.0 },
    variants: [
      variant({ name: "Smith Standing Calf Raise", equipmentType: "smith machine", loadingType: "free_weight" }),
      variant({ name: "Leg-Press Calf Raise", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Hack-Squat Calf Raise", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Donkey Calf Machine", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Single-Leg Standing Calf Raise", equipmentType: "machine", loadingType: "fixed_stack", unilateral: true }),
      variant({ name: "Belt-Squat Calf Raise", equipmentType: "belt squat machine", loadingType: "plate_loaded" }),
      variant({ name: "Plate-Loaded Standing Calf Raise", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" })
    ]
  }),

  exercise({
    name: "Incline DB Press", category: "compound", primaryMuscle: "upper chest", secondaryMuscles: ["front delts", "triceps"], movementPattern: "horizontal push", equipment: "dumbbell", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 1, targetRIRSet2: 0, failureRule: "Set 1 ~1 RIR, Set 2 technical failure.",
    muscleHeadContributions: { chest_upper: 1.0, chest_mid: 0.25, front_delts: 0.5, triceps_lateral_head: 0.25 },
    // Smith-machine incline pressing already exists as its own separate slot ("Smith Incline
    // Press") — not duplicated here as a variant.
    variants: [
      variant({ name: "Incline Barbell Press", equipmentType: "barbell", loadingType: "free_weight" }),
      variant({ name: "Plate-Loaded Incline Chest Press", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Selectorised Incline Chest Press", equipmentType: "selectorised machine", loadingType: "fixed_stack" }),
      variant({ name: "Low-to-High Cable Press", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Low-Incline Dumbbell Press", equipmentType: "dumbbell", loadingType: "free_weight" }),
      variant({ name: "Converging Incline Press", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Iso-Lateral Incline Press", equipmentType: "plate-loaded machine", loadingType: "plate_loaded", unilateral: true }),
      variant({ name: "Low-Incline Barbell Press", equipmentType: "barbell", loadingType: "free_weight" })
    ]
  }),
  exercise({
    name: "Smith Incline Press", category: "compound", primaryMuscle: "upper chest", secondaryMuscles: ["front delts", "triceps"], movementPattern: "horizontal push", equipment: "smith machine", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 1, targetRIRSet2: 0, failureRule: "Set 1 ~1 RIR, Set 2 technical failure.",
    muscleHeadContributions: { chest_upper: 1.0, chest_mid: 0.25, front_delts: 0.5, triceps_lateral_head: 0.25 },
    // Same upper-chest incline-press family as Incline DB Press, but kept as its own slot with
    // its own independent variant ids/history (spec: "Use the upper-chest incline-press
    // backlog above. Keep exact histories separate.") — never shares a variant id with it.
    variants: [
      variant({ name: "Incline Dumbbell Press", equipmentType: "dumbbell", loadingType: "free_weight" }),
      variant({ name: "Low-Incline Dumbbell Press", equipmentType: "dumbbell", loadingType: "free_weight" }),
      variant({ name: "Incline Barbell Press", equipmentType: "barbell", loadingType: "free_weight" }),
      variant({ name: "Low-Incline Barbell Press", equipmentType: "barbell", loadingType: "free_weight" }),
      variant({ name: "Plate-Loaded Incline Chest Press", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Selectorised Incline Chest Press", equipmentType: "selectorised machine", loadingType: "fixed_stack" }),
      variant({ name: "Converging Incline Press", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Iso-Lateral Incline Press", equipmentType: "plate-loaded machine", loadingType: "plate_loaded", unilateral: true }),
      variant({ name: "Low-to-High Cable Press", equipmentType: "cable", loadingType: "cable" })
    ]
  }),
  exercise({
    name: "Seated DB Shoulder Press", category: "compound", primaryMuscle: "shoulders", secondaryMuscles: ["triceps"], movementPattern: "vertical push", equipment: "dumbbell", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 1, targetRIRSet2: 0, failureRule: "Set 1 ~1 RIR, Set 2 technical failure.",
    muscleHeadContributions: { front_delts: 1.0, lateral_delts: 0.5, triceps_lateral_head: 0.25 },
    variants: [
      variant({ name: "Selectorised Shoulder Press", equipmentType: "selectorised machine", loadingType: "fixed_stack" }),
      variant({ name: "Plate-Loaded Shoulder Press", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Smith Shoulder Press", equipmentType: "smith machine", loadingType: "free_weight" }),
      variant({ name: "Converging Shoulder Press", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Iso-Lateral Shoulder Press", equipmentType: "plate-loaded machine", loadingType: "plate_loaded", unilateral: true }),
      variant({ name: "High-Incline Neutral Dumbbell Press", equipmentType: "dumbbell", loadingType: "free_weight" }),
      variant({ name: "Neutral-Grip Machine Shoulder Press", equipmentType: "selectorised machine", loadingType: "fixed_stack" })
    ]
  }),
  exercise({
    name: "Machine Chest Press", category: "compound", primaryMuscle: "chest", secondaryMuscles: ["front delts", "triceps"], movementPattern: "horizontal push", equipment: "machine", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 1, targetRIRSet2: 0, failureRule: "Set 1 ~1 RIR, Set 2 technical failure. Safe failure pressing.",
    muscleHeadContributions: { chest_mid: 1.0, chest_lower: 0.25, front_delts: 0.25, triceps_lateral_head: 0.25 },
    // Flat/horizontal pressing only — incline-dominant presses are not included here (see spec:
    // "Do not include incline-dominant presses unless the programmed slot allows an upper-chest bias").
    variants: [
      variant({ name: "Selectorised Seated Chest Press", equipmentType: "selectorised machine", loadingType: "fixed_stack" }),
      variant({ name: "Smith-Machine Bench Press", equipmentType: "smith machine", loadingType: "free_weight" }),
      variant({ name: "Dumbbell Bench Press", equipmentType: "dumbbell", loadingType: "free_weight" }),
      variant({ name: "Barbell Bench Press", equipmentType: "barbell", loadingType: "free_weight" }),
      variant({ name: "Cable Chest Press", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Plate-Loaded Chest Press", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Converging Chest Press", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Iso-Lateral Chest Press", equipmentType: "plate-loaded machine", loadingType: "plate_loaded", unilateral: true })
    ]
  }),
  exercise({
    name: "Close Grip Chest Press", category: "compound", primaryMuscle: "chest", secondaryMuscles: ["triceps"], movementPattern: "horizontal push", equipment: "machine", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 1, targetRIRSet2: 0, failureRule: "Set 1 ~1 RIR, Set 2 technical failure.", notes: "Counted as indirect triceps volume.",
    muscleHeadContributions: { chest_mid: 0.75, triceps_lateral_head: 0.5, triceps_medial_head: 0.25 },
    variants: [
      variant({ name: "Close-Grip Smith Bench", equipmentType: "smith machine", loadingType: "free_weight" }),
      variant({ name: "Close-Grip Barbell Bench", equipmentType: "barbell", loadingType: "free_weight" }),
      variant({ name: "Neutral-Grip Plate-Loaded Press", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Neutral-Grip Selectorised Press", equipmentType: "selectorised machine", loadingType: "fixed_stack" }),
      variant({ name: "Neutral-Grip Dumbbell Press", equipmentType: "dumbbell", loadingType: "free_weight" }),
      variant({ name: "Upright Triceps-Biased Dip Machine", equipmentType: "selectorised machine", loadingType: "fixed_stack" }),
      variant({ name: "Parallel-Bar Dip (Assisted or Weighted)", equipmentType: "bodyweight/assisted", loadingType: "bodyweight" })
    ]
  }),

  exercise({
    name: "Cable Lateral Raise", category: "isolation", primaryMuscle: "side delts", movementPattern: "abduction", equipment: "cable", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 0, targetRIRSet2: 0, failureRule: "Both sets to technical failure.",
    muscleHeadContributions: { lateral_delts: 1.0 },
    variants: [
      variant({ name: "Lean-Away Cable Lateral Raise", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Machine Lateral Raise", equipmentType: "selectorised machine", loadingType: "fixed_stack" }),
      variant({ name: "Single-Arm Machine Lateral Raise", equipmentType: "selectorised machine", loadingType: "fixed_stack", unilateral: true }),
      variant({ name: "Single-Arm Cable Lateral Raise", equipmentType: "cable", loadingType: "cable", unilateral: true }),
      variant({ name: "Behind-Body Cable Lateral Raise", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Dual-Cable Lateral Raise", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Plate-Loaded Lateral Raise", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Strict Standing Dumbbell Lateral Raise", equipmentType: "dumbbell", loadingType: "free_weight" })
    ]
  }),
  exercise({
    name: "Face Pull", category: "isolation", primaryMuscle: "rear delts", secondaryMuscles: ["rotator cuff"], movementPattern: "horizontal pull", equipment: "cable", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 0, targetRIRSet2: 0, failureRule: "Both sets to technical failure. Shoulder health.",
    muscleHeadContributions: { rear_delts: 1.0, upper_back: 0.25 },
    variants: [
      variant({ name: "Dual-Handle Face Pull", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Face Pull with External Rotation", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Seated Cable Face Pull", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Supported Face Pull", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "High Cable Rear-Delt Row (External Rotation)", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Cable Rear-Delt Pull-Apart", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Reverse Pec-Deck (Externally Rotated Finish)", equipmentType: "selectorised machine", loadingType: "fixed_stack" })
    ]
  }),
  exercise({
    name: "Rear Delt Fly", category: "isolation", primaryMuscle: "rear delts", movementPattern: "horizontal abduction", equipment: "machine", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 0, targetRIRSet2: 0, failureRule: "Both sets to technical failure.",
    muscleHeadContributions: { rear_delts: 1.0 },
    variants: [
      variant({ name: "Cable Reverse Fly", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Dual-Cable Rear-Delt Fly", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Single-Arm Cable Rear-Delt Fly", equipmentType: "cable", loadingType: "cable", unilateral: true }),
      variant({ name: "Chest-Supported Dumbbell Fly", equipmentType: "dumbbell", loadingType: "free_weight" }),
      variant({ name: "Incline-Bench Rear-Delt Fly", equipmentType: "dumbbell", loadingType: "free_weight" }),
      variant({ name: "Rear-Delt Machine Fly", equipmentType: "selectorised machine", loadingType: "fixed_stack" }),
      variant({ name: "Supported Flared-Elbow Rear-Delt Row", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" })
    ]
  }),

  exercise({
    name: "Neutral Grip Lat Pulldown", category: "compound", primaryMuscle: "lats", secondaryMuscles: ["biceps"], movementPattern: "vertical pull", equipment: "cable", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 1, targetRIRSet2: 0, failureRule: "Set 1 ~1 RIR, Set 2 technical failure.", notes: "Weighted pull-up replacement.",
    muscleHeadContributions: { lat_width: 1.0, biceps_long_head: 0.25, brachialis: 0.25 },
    // Wide-grip and single-arm pulldowns already exist as their own separate slots below —
    // not duplicated here as variants.
    variants: [
      variant({ name: "Supinated Pulldown", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Plate-Loaded Pulldown", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Assisted Pull-Up", equipmentType: "assisted pull-up machine", loadingType: "assisted" }),
      variant({ name: "Close-Neutral Pulldown", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "MAG-Style Neutral Pulldown", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Iso-Lateral Neutral Pulldown", equipmentType: "plate-loaded machine", loadingType: "plate_loaded", unilateral: true }),
      variant({ name: "Weighted Neutral-Grip Pull-Up", equipmentType: "bodyweight", loadingType: "bodyweight" }),
      variant({ name: "Dual-Handle Neutral Pulldown", equipmentType: "cable", loadingType: "cable" })
    ]
  }),
  exercise({
    name: "Wide Grip Lat Pulldown", category: "compound", primaryMuscle: "lats", secondaryMuscles: ["biceps"], movementPattern: "vertical pull", equipment: "cable", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 1, targetRIRSet2: 0, failureRule: "Set 1 ~1 RIR, Set 2 technical failure.", notes: "Lat width.",
    muscleHeadContributions: { lat_width: 1.0, biceps_long_head: 0.25 },
    variants: [
      variant({ name: "Medium-Wide Pulldown", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Plate-Loaded Wide Pulldown", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Iso-Lateral Wide Pulldown", equipmentType: "plate-loaded machine", loadingType: "plate_loaded", unilateral: true }),
      variant({ name: "Assisted Wide-Grip Pull-Up", equipmentType: "assisted pull-up machine", loadingType: "assisted" }),
      variant({ name: "Weighted Wide-Grip Pull-Up", equipmentType: "bodyweight", loadingType: "bodyweight" }),
      variant({ name: "Wide MAG-Style Pulldown", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Dual-Handle Pronated Pulldown", equipmentType: "cable", loadingType: "cable" })
    ]
  }),
  exercise({
    name: "Single Arm Lat Pulldown", category: "isolation", primaryMuscle: "lats", movementPattern: "vertical pull", equipment: "cable", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 0, targetRIRSet2: 0, failureRule: "Both sets to technical failure. Lat isolation.",
    muscleHeadContributions: { lat_width: 1.0 },
    variants: [
      variant({ name: "Kneeling Single-Arm Cable Pulldown", equipmentType: "cable", loadingType: "cable", unilateral: true }),
      variant({ name: "Single-Arm High-Cable Lat Pull-In", equipmentType: "cable", loadingType: "cable", unilateral: true }),
      variant({ name: "Iso-Lateral Plate-Loaded Pulldown", equipmentType: "plate-loaded machine", loadingType: "plate_loaded", unilateral: true }),
      variant({ name: "Unilateral Selectorised Pulldown", equipmentType: "selectorised machine", loadingType: "fixed_stack", unilateral: true }),
      variant({ name: "Single-Arm Neutral Pulldown", equipmentType: "cable", loadingType: "cable", unilateral: true }),
      variant({ name: "Supported Single-Arm Pulldown", equipmentType: "cable", loadingType: "cable", unilateral: true }),
      variant({ name: "Single-Arm Cable Pullover", equipmentType: "cable", loadingType: "cable", unilateral: true, techniqueNotes: "Only offered where the programmed slot allows a straighter-arm isolation variation." })
    ]
  }),
  exercise({
    name: "Chest Supported Row", category: "compound", primaryMuscle: "back thickness", secondaryMuscles: ["lats", "biceps"], movementPattern: "horizontal pull", equipment: "machine", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 1, targetRIRSet2: 0, failureRule: "Set 1 ~1 RIR, Set 2 technical failure.",
    muscleHeadContributions: { back_thickness: 1.0, lat_width: 0.25, biceps_short_head: 0.25 },
    // Seated Cable Row already exists as its own separate slot below — not duplicated here.
    variants: [
      variant({ name: "Plate-Loaded Machine Row", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Selectorised Seated Row", equipmentType: "selectorised machine", loadingType: "fixed_stack" }),
      variant({ name: "Single-Arm Cable Row", equipmentType: "cable", loadingType: "cable", unilateral: true }),
      variant({ name: "Iso-Lateral Plate-Loaded Row", equipmentType: "plate-loaded machine", loadingType: "plate_loaded", unilateral: true }),
      variant({ name: "Chest-Supported T-Bar Row", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Incline-Bench Dumbbell Row", equipmentType: "dumbbell", loadingType: "free_weight" }),
      variant({ name: "Seal Row", equipmentType: "barbell", loadingType: "free_weight" }),
      variant({ name: "Chest-Supported Cable Row", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Supported Machine High Row", equipmentType: "plate-loaded machine", loadingType: "plate_loaded", techniqueNotes: "Only offered where elbow path matches this slot's programmed row." })
    ]
  }),
  exercise({
    name: "Seated Cable Row", category: "compound", primaryMuscle: "back thickness", secondaryMuscles: ["lats", "biceps"], movementPattern: "horizontal pull", equipment: "cable", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 1, targetRIRSet2: 0, failureRule: "Set 1 ~1 RIR, Set 2 technical failure.",
    muscleHeadContributions: { back_thickness: 1.0, lat_width: 0.25, biceps_short_head: 0.25 },
    // Chest Supported Row already exists as its own separate slot above — not duplicated here.
    // Lat-biased/high-elbow row variants are excluded (spec: they require separate specificity tags).
    variants: [
      variant({ name: "Close-Neutral Cable Row", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Medium-Neutral Cable Row", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Wide Cable Row", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Selectorised Seated Row", equipmentType: "selectorised machine", loadingType: "fixed_stack" }),
      variant({ name: "Plate-Loaded Seated Row", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Iso-Lateral Machine Row", equipmentType: "plate-loaded machine", loadingType: "plate_loaded", unilateral: true }),
      variant({ name: "Supported T-Bar Row", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" })
    ]
  }),
  exercise({
    name: "Shrugs", category: "isolation", primaryMuscle: "traps", movementPattern: "elevation", equipment: "dumbbell", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 0, targetRIRSet2: 0, failureRule: "Both sets to technical failure.",
    muscleHeadContributions: { traps: 1.0 },
    variants: [
      variant({ name: "Seated Dumbbell Shrug", equipmentType: "dumbbell", loadingType: "free_weight" }),
      variant({ name: "Cable Bar Shrug", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "EZ-Bar Shrug", equipmentType: "ez bar", loadingType: "free_weight" }),
      variant({ name: "Barbell Shrug", equipmentType: "barbell", loadingType: "free_weight" }),
      variant({ name: "Smith-Machine Shrug", equipmentType: "smith machine", loadingType: "free_weight" }),
      variant({ name: "Plate-Loaded Shrug Machine", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Trap-Bar Shrug", equipmentType: "trap bar", loadingType: "free_weight" }),
      variant({ name: "Selectorised Shrug Machine", equipmentType: "selectorised machine", loadingType: "fixed_stack" }),
      variant({ name: "Chest-Supported Incline Shrug", equipmentType: "dumbbell", loadingType: "free_weight" })
    ]
  }),

  exercise({
    name: "Hammer Curl", category: "isolation", primaryMuscle: "biceps", secondaryMuscles: ["brachialis"], movementPattern: "elbow flexion", equipment: "dumbbell", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 0, targetRIRSet2: 0, failureRule: "Both sets to technical failure. Brachialis / arm thickness.", volumeGroup: "brachialis",
    // Brachioradialis secondary added per the Aesthetic Protocol v2 directive's stated target
    // for this exercise — additive contribution weight only, nothing else about the record changes.
    muscleHeadContributions: { brachialis: 1.0, biceps_short_head: 0.5, biceps_long_head: 0.25, brachioradialis: 0.5 },
    variants: [
      variant({ name: "Simultaneous Dumbbell Hammer Curl", equipmentType: "dumbbell", loadingType: "free_weight" }),
      variant({ name: "Cross-Body Hammer Curl", equipmentType: "dumbbell", loadingType: "free_weight" }),
      variant({ name: "Rope Cable Hammer Curl", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Single-Arm Cable Hammer Curl", equipmentType: "cable", loadingType: "cable", unilateral: true }),
      variant({ name: "Incline Hammer Curl", equipmentType: "dumbbell", loadingType: "free_weight" }),
      variant({ name: "Preacher Hammer Curl", equipmentType: "dumbbell", loadingType: "free_weight" }),
      variant({ name: "Machine Neutral-Grip Curl", equipmentType: "selectorised machine", loadingType: "fixed_stack" })
    ]
  }),
  exercise({
    name: "EZ Curl", category: "isolation", primaryMuscle: "biceps", movementPattern: "elbow flexion", equipment: "ez bar", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 0, targetRIRSet2: 0, failureRule: "Both sets to technical failure.",
    muscleHeadContributions: { biceps_short_head: 1.0, biceps_long_head: 0.5 },
    variants: [
      variant({ name: "Straight-Bar Cable Curl", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "EZ Cable Curl", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Standing Dumbbell Curl", equipmentType: "dumbbell", loadingType: "free_weight" }),
      variant({ name: "Alternating Dumbbell Curl", equipmentType: "dumbbell", loadingType: "free_weight" }),
      variant({ name: "Simultaneous Dumbbell Curl", equipmentType: "dumbbell", loadingType: "free_weight" }),
      variant({ name: "Machine Biceps Curl", equipmentType: "selectorised machine", loadingType: "fixed_stack" }),
      variant({ name: "Spider Curl", equipmentType: "ez bar", loadingType: "free_weight" }),
      variant({ name: "Cable Spider Curl", equipmentType: "cable", loadingType: "cable" })
    ]
  }),
  exercise({
    name: "Incline DB Curl", category: "isolation", primaryMuscle: "biceps", movementPattern: "elbow flexion", equipment: "dumbbell", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 1, targetRIRSet2: 0, failureRule: "Set 1 0-1 RIR, Set 2 technical failure.", notes: "Biceps long head / stretched-position biceps. Sub: Bayesian Cable Curl / Preacher Curl / Cable Curl.",
    muscleHeadContributions: { biceps_long_head: 1.0, biceps_short_head: 0.25 },
    variants: [
      variant({ name: "Bayesian Cable Curl", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Preacher Curl", equipmentType: "ez bar", loadingType: "free_weight" }),
      variant({ name: "Cable Curl", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Behind-Body Cable Curl", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Single-Arm Bayesian Curl", equipmentType: "cable", loadingType: "cable", unilateral: true }),
      variant({ name: "Incline Cable Curl", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Shoulder-Extended Drag Cable Curl", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Lengthened-Biased Machine Curl", equipmentType: "selectorised machine", loadingType: "fixed_stack" })
    ]
  }),
  // The exercise itself is never removed or replaced — its own long-head-builder role is
  // unchanged. The new backlog spec explicitly supersedes the earlier "no variants" caution
  // for equipment options specifically, so equipment variants are now offered.
  exercise({
    name: "Overhead Triceps Extension", category: "isolation", primaryMuscle: "triceps (long head)", movementPattern: "elbow extension", equipment: "cable", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 0, targetRIRSet2: 0, failureRule: "Both sets to technical failure.", notes: "Main long-head triceps builder — excellent stretch reported. The exercise itself must not be removed or replaced; equipment variants below only change today's implementation.",
    muscleHeadContributions: { triceps_long_head: 1.0 },
    variants: [
      variant({ name: "Dual-Rope Overhead Extension", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Single-Arm Overhead Cable Extension", equipmentType: "cable", loadingType: "cable", unilateral: true }),
      variant({ name: "Cross-Body Overhead Extension", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "EZ-Bar Overhead Extension", equipmentType: "ez bar", loadingType: "free_weight" }),
      variant({ name: "Dumbbell Overhead Extension", equipmentType: "dumbbell", loadingType: "free_weight" }),
      variant({ name: "Seated Two-Hand Dumbbell Extension", equipmentType: "dumbbell", loadingType: "free_weight" }),
      variant({ name: "Machine Overhead Extension", equipmentType: "selectorised machine", loadingType: "fixed_stack" }),
      variant({ name: "Behind-Head Cable Skull Crusher", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "PJR Pullover-Extension", equipmentType: "ez bar", loadingType: "free_weight" })
    ]
  }),
  exercise({
    name: "Reverse-Grip Bar Extension", category: "isolation", primaryMuscle: "triceps", movementPattern: "elbow extension", equipment: "cable/bar", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 0, targetRIRSet2: 0, failureRule: "Both sets to technical failure.", notes: "Direct triceps isolation movement, contraction / width support. Sub: Straight-Bar Pushdown / Single-Arm Reverse Pushdown.",
    // Emphasis flipped to medial-head-primary per the Aesthetic Protocol v2 directive's stated
    // target for this exact exercise slot ("Triceps medial-head emphasis, secondary lateral head").
    muscleHeadContributions: { triceps_medial_head: 1.0, triceps_lateral_head: 0.5 },
    variants: [
      variant({ name: "Straight-Bar Pushdown", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Single-Arm Reverse Pushdown", equipmentType: "cable", loadingType: "cable", unilateral: true }),
      variant({ name: "Reverse-Grip EZ Pressdown", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Dual-Handle Underhand Pressdown", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Supinated Cable Extension", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Underhand Machine Pressdown", equipmentType: "selectorised machine", loadingType: "fixed_stack" })
    ]
  }),
  exercise({
    name: "Triceps Pushdown", category: "isolation", primaryMuscle: "triceps", movementPattern: "elbow extension", equipment: "cable", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 1, targetRIRSet2: 0, failureRule: "Set 1 0-1 RIR, Set 2 technical failure.", notes: "Rope or straight bar — triceps width / stable contraction. Sub: Straight-Bar Pushdown / V-Bar Pushdown.",
    muscleHeadContributions: { triceps_lateral_head: 1.0, triceps_medial_head: 0.5 },
    // Overhead extensions are deliberately not included here (spec: a lengthened-position
    // triceps movement is not automatically interchangeable with a pressdown).
    variants: [
      variant({ name: "Rope Pressdown", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Straight-Bar Pressdown", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "V-Bar Pressdown", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "EZ-Bar Cable Pressdown", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Single-Arm Cable Pressdown", equipmentType: "cable", loadingType: "cable", unilateral: true }),
      variant({ name: "Machine Triceps Pressdown", equipmentType: "selectorised machine", loadingType: "fixed_stack" }),
      variant({ name: "Dual-Handle Pressdown", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Cross-Body Pressdown", equipmentType: "cable", loadingType: "cable" })
    ]
  }),

  exercise({
    name: "Seated DB Lateral Raise", category: "isolation", primaryMuscle: "side delts", movementPattern: "abduction", equipment: "dumbbell", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 1, targetRIRSet2: 0, failureRule: "Set 1 0-1 RIR, Set 2 technical failure.", notes: "Strict variation, low momentum, side delt tension over load — improves shoulder-to-waist ratio. Sub: Machine Lateral Raise / Lean-Away Cable Lateral Raise / Strict Cable Lateral Raise.",
    muscleHeadContributions: { lateral_delts: 1.0 },
    // Gym App Exercise Optionality update: the seated single-arm leaning dumbbell variation
    // is explicitly required as a lateral-delt option — added here as this slot's own
    // dumbbell-based variant, listed first.
    variants: [
      variant({ name: "Seated Single-Arm Leaning Dumbbell Lateral Raise", equipmentType: "dumbbell", loadingType: "free_weight", unilateral: true, techniqueNotes: "Lean away from the working arm to bias the lateral head through a longer effective range." }),
      variant({ name: "Standing Single-Arm Leaning Dumbbell Lateral Raise", equipmentType: "dumbbell", loadingType: "free_weight", unilateral: true }),
      variant({ name: "Incline-Bench Lateral Raise", equipmentType: "dumbbell", loadingType: "free_weight" }),
      variant({ name: "Machine Lateral Raise", equipmentType: "selectorised machine", loadingType: "fixed_stack" }),
      variant({ name: "Lean-Away Cable Lateral Raise", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Strict Cable Lateral Raise", equipmentType: "cable", loadingType: "cable" })
    ]
  }),

  exercise({
    name: "Wrist Curl", category: "isolation", primaryMuscle: "forearm flexors", movementPattern: "wrist flexion", equipment: "dumbbell", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 1, targetRIRSet2: 0, failureRule: "Set 1 0-1 RIR, Set 2 technical failure.", notes: "Sub: Cable Wrist Curl / DB Wrist Curl.",
    muscleHeadContributions: { wrist_flexors: 1.0 },
    variants: [
      variant({ name: "Cable Wrist Curl", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Seated Barbell Wrist Curl", equipmentType: "barbell", loadingType: "free_weight" }),
      variant({ name: "EZ Wrist Curl", equipmentType: "ez bar", loadingType: "free_weight" }),
      variant({ name: "Single-Arm Dumbbell Wrist Curl", equipmentType: "dumbbell", loadingType: "free_weight", unilateral: true }),
      variant({ name: "Behind-Back Wrist Curl", equipmentType: "barbell", loadingType: "free_weight" }),
      variant({ name: "Wrist Curl Machine", equipmentType: "selectorised machine", loadingType: "fixed_stack" })
    ]
  }),
  exercise({
    name: "Reverse Wrist Curl", category: "isolation", primaryMuscle: "forearm extensors", movementPattern: "wrist extension", equipment: "dumbbell", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 1, targetRIRSet2: 0, failureRule: "Set 1 0-1 RIR, Set 2 technical failure.", notes: "Forearm balance vs. Wrist Curl. Sub: Cable Reverse Wrist Curl / DB Reverse Wrist Curl.",
    muscleHeadContributions: { wrist_extensors: 1.0 },
    variants: [
      variant({ name: "Cable Reverse Wrist Curl", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Barbell Reverse Wrist Curl", equipmentType: "barbell", loadingType: "free_weight" }),
      variant({ name: "EZ Reverse Wrist Curl", equipmentType: "ez bar", loadingType: "free_weight" }),
      variant({ name: "Single-Arm Reverse Wrist Curl", equipmentType: "dumbbell", loadingType: "free_weight", unilateral: true }),
      variant({ name: "Wrist Extension Machine", equipmentType: "selectorised machine", loadingType: "fixed_stack" })
    ]
  }),

  exercise({
    name: "Manual Neck Isometrics", category: "isolation", primaryMuscle: "neck", movementPattern: "isometric", equipment: "bodyweight", repRangeMin: null, repRangeMax: null, targetRIRSet1: null, targetRIRSet2: null, failureRule: "3 x 20-30 sec holds.", notes: "Home-based alternative. No ballistic neck work. Stop for pain, dizziness, headache, tingling or neurological symptoms.",
    muscleHeadContributions: { neck: 1.0 },
    variants: [
      variant({ name: "Manual Neck Flexion Isometric", equipmentType: "bodyweight", loadingType: "bodyweight", techniqueNotes: "No ballistic neck work. Stop for pain, dizziness, headache, tingling or neurological symptoms." }),
      variant({ name: "Manual Neck Extension Isometric", equipmentType: "bodyweight", loadingType: "bodyweight", techniqueNotes: "No ballistic neck work. Stop for pain, dizziness, headache, tingling or neurological symptoms." }),
      variant({ name: "Manual Lateral-Flexion Isometric", equipmentType: "bodyweight", loadingType: "bodyweight", techniqueNotes: "No ballistic neck work. Stop for pain, dizziness, headache, tingling or neurological symptoms." }),
      variant({ name: "Towel-Resisted Isometric", equipmentType: "bodyweight/towel", loadingType: "bodyweight", techniqueNotes: "No ballistic neck work. Stop for pain, dizziness, headache, tingling or neurological symptoms." }),
      variant({ name: "Band-Resisted Isometric", equipmentType: "resistance band", loadingType: "bodyweight", techniqueNotes: "No ballistic neck work. Stop for pain, dizziness, headache, tingling or neurological symptoms." }),
      variant({ name: "Four-Way Neck-Machine Isometric", equipmentType: "selectorised machine", loadingType: "fixed_stack", techniqueNotes: "No ballistic neck work. Stop for pain, dizziness, headache, tingling or neurological symptoms." })
    ]
  }),

  // Optional future exercises
  exercise({ name: "Straight Arm Pulldown", category: "isolation", primaryMuscle: "lats", movementPattern: "shoulder extension", equipment: "cable", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 0, targetRIRSet2: 0, failureRule: "Both sets to technical failure.", active: false, optional: true, muscleHeadContributions: { lat_width: 1.0 } }),
  exercise({ name: "Cable Fly", category: "isolation", primaryMuscle: "chest", movementPattern: "horizontal adduction", equipment: "cable", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 0, targetRIRSet2: 0, failureRule: "Both sets to technical failure.", active: false, optional: true, muscleHeadContributions: { chest_mid: 1.0, chest_lower: 0.25 } }),
  exercise({
    name: "Farmer's Carry", category: "compound", primaryMuscle: "traps", secondaryMuscles: ["forearms", "grip", "upper back", "core", "obliques", "glutes"], movementPattern: "carry", equipment: "dumbbell", repRangeMin: 4, repRangeMax: 6, targetRIRSet1: null, targetRIRSet2: null, failureRule: "2 sets, 4-6 lengths of the functional track per set.", notes: "Optional loaded hold finisher — grip / full forearm density / support strength. Distance-based: tracked in lengths of your configured Functional Track Length, not reps. Sub: Trap Bar Hold / Heavy Dumbbell Static Hold.", optional: true, volumeGroup: "grip", distanceBased: true,
    muscleHeadContributions: { traps: 0.5, brachioradialis: 0.5, wrist_flexors: 0.25, upper_back: 0.25 },
    // Only distance-compatible carry variants are added here — the current UI tracks this
    // slot in lengths/distance. The spec's static-hold options (Heavy Dumbbell Static Hold,
    // Trap-Bar Static Hold, Plate-Pinch Hold) are time-based and are deliberately deferred:
    // "Carries and holds must retain separate time, distance and load fields," and this slot
    // has no time-based tracking mode yet. Not silently dropped — Trap Bar Hold already exists
    // as its own separate time-based exercise entry below for the hold-style alternative.
    variants: [
      variant({ name: "Trap-Bar Farmer's Carry", equipmentType: "trap bar", loadingType: "free_weight" }),
      variant({ name: "Farmer's Handles", equipmentType: "farmer's handles", loadingType: "free_weight" }),
      variant({ name: "Suitcase Carry", equipmentType: "dumbbell", loadingType: "free_weight", unilateral: true }),
      variant({ name: "Plate-Pinch Carry", equipmentType: "plates", loadingType: "free_weight" })
    ]
  }),
  exercise({ name: "Trap Bar Hold", category: "isolation", primaryMuscle: "traps", secondaryMuscles: ["forearms"], movementPattern: "isometric carry", equipment: "trap bar", repRangeMin: null, repRangeMax: null, targetRIRSet1: null, targetRIRSet2: null, failureRule: "2 sets, 20-45 sec.", notes: "Loaded hold finisher alternative to Farmer's Carry.", active: false, optional: true, volumeGroup: "grip", muscleHeadContributions: { traps: 0.5, brachioradialis: 0.5 } }),
  exercise({ name: "Incline Curl", category: "isolation", primaryMuscle: "biceps", movementPattern: "elbow flexion", equipment: "dumbbell", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 0, targetRIRSet2: 0, failureRule: "Both sets to technical failure.", active: false, optional: true, muscleHeadContributions: { biceps_long_head: 1.0, biceps_short_head: 0.25 } }),
  exercise({ name: "Spider Curl", category: "isolation", primaryMuscle: "biceps", movementPattern: "elbow flexion", equipment: "ez bar", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 0, targetRIRSet2: 0, failureRule: "Both sets to technical failure.", active: false, optional: true, muscleHeadContributions: { biceps_short_head: 1.0, biceps_long_head: 0.25 } }),
  exercise({
    name: "Reverse Curl", category: "isolation", primaryMuscle: "forearms", secondaryMuscles: ["biceps"], movementPattern: "elbow flexion", equipment: "ez bar", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 1, targetRIRSet2: 0, failureRule: "Set 1 0-1 RIR, Set 2 technical failure.", notes: "Brachioradialis / upper forearm / forearm thickness. Sub: EZ Reverse Curl / Cable Reverse Curl.", volumeGroup: "brachialis",
    // Brachialis + wrist-extensor secondary contributions added per the Aesthetic Protocol v2
    // directive's stated target for this exercise — additive weights only.
    muscleHeadContributions: { brachioradialis: 1.0, biceps_short_head: 0.25, brachialis: 0.5, wrist_extensors: 0.25 },
    variants: [
      variant({ name: "Cable Reverse Curl", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Straight-Bar Reverse Curl", equipmentType: "barbell", loadingType: "free_weight" }),
      variant({ name: "EZ Cable Reverse Curl", equipmentType: "cable", loadingType: "cable" }),
      variant({ name: "Dumbbell Reverse Curl", equipmentType: "dumbbell", loadingType: "free_weight" }),
      variant({ name: "Preacher Reverse Curl", equipmentType: "ez bar", loadingType: "free_weight" }),
      variant({ name: "Single-Arm Cable Reverse Curl", equipmentType: "cable", loadingType: "cable", unilateral: true }),
      variant({ name: "Machine Reverse Curl", equipmentType: "selectorised machine", loadingType: "fixed_stack" })
    ]
  }),
  exercise({ name: "Seated Calf Raise", category: "isolation", primaryMuscle: "calves", movementPattern: "plantarflexion", equipment: "machine", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 0, targetRIRSet2: 0, failureRule: "Both sets to technical failure.", active: false, optional: true, muscleHeadContributions: { calves: 1.0 } }),

  // Aesthetic Protocol v2 Deterministic Training Rulebook directive — genuinely new exercise
  // slots with no existing matching database record (checked against every current name,
  // including existing variants: "Seated Leg Curl" and "Reverse Pec Deck" are already covered
  // as an existing exercise/variant of Leg Curl and Rear Delt Fly respectively, so those are
  // reused rather than duplicated here).
  exercise({
    name: "Leg Extension", category: "isolation", primaryMuscle: "quads", movementPattern: "knee extension", equipment: "machine", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 0, targetRIRSet2: 0, failureRule: "Both sets to technical failure.", notes: "Stable shortened-position quad work, including rectus femoris and vasti.",
    muscleHeadContributions: { quads: 1.0 },
    variants: [
      variant({ name: "Selectorised Leg Extension", equipmentType: "selectorised machine", loadingType: "fixed_stack" }),
      variant({ name: "Plate-Loaded Leg Extension", equipmentType: "plate-loaded machine", loadingType: "plate_loaded" }),
      variant({ name: "Single-Leg Extension", equipmentType: "selectorised machine", loadingType: "fixed_stack", unilateral: true })
    ]
  }),
  exercise({
    name: "Hanging Leg Raise", category: "isolation", primaryMuscle: "core", secondaryMuscles: ["hip flexors"], movementPattern: "hip flexion", equipment: "bodyweight", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 1, targetRIRSet2: 0, failureRule: "Controlled repetitions, avoid swinging.", notes: "Direct core training without excessive spinal loading.",
    muscleHeadContributions: { core: 1.0 },
    variants: [
      variant({ name: "Captain's Chair Leg Raise", equipmentType: "captain's chair", loadingType: "bodyweight" }),
      variant({ name: "Hanging Knee Raise", equipmentType: "pull-up bar", loadingType: "bodyweight", techniqueNotes: "Reduced lever length — only offered where straight-leg raises aren't achievable with good control." }),
      variant({ name: "Ab Straps Leg Raise", equipmentType: "ab straps", loadingType: "bodyweight" })
    ]
  }),
  // December 2026 programme swaps: replaces Face Pull on Day 1 (skipped 18 of 19 times, unstable
  // footing). Its own exercise rather than a Rear Delt Fly variant, so the Day 2 / Day 6 reverse
  // pec deck keeps its own history and equipment choice.
  exercise({
    name: "Single-Arm Cable Rear Delt Fly", category: "isolation", primaryMuscle: "rear delts", movementPattern: "horizontal abduction", equipment: "cable", repRangeMin: 6, repRangeMax: 10, targetRIRSet1: 0, targetRIRSet2: 0, failureRule: "Both sets to technical failure, per side.", notes: "Stable, braced rear-delt isolation one arm at a time.",
    muscleHeadContributions: { rear_delts: 1.0 },
    variants: [
      variant({ name: "Seated Dumbbell Rear Delt Fly", equipmentType: "dumbbell", loadingType: "free_weight" })
    ]
  })
];

// Form guidance content, keyed by exercise id. Merged onto EXERCISE_DATABASE entries
// below — additive only, never replaces an existing field on an exercise object.
const EXERCISE_GUIDES = {
  hack_squat: {
    targetMuscleCue: "Quads, glutes secondary",
    setupCues: ["Back fixed against the pad", "Feet in the same position every session"],
    executionCues: ["Descend to the deepest safe range without hips lifting off the pad", "Drive through the midfoot"],
    tempoDescription: "3 second descent, controlled drive up",
    eccentricSeconds: 3, pauseBottomSeconds: 0, concentricSeconds: null, pauseTopSeconds: 0,
    rangeOfMotionStandard: "Deepest safe range without hips lifting off the pad",
    validRepCriteria: ["Depth matches previous sessions", "No bounce out of the bottom", "No aggressive lockout"],
    commonMistakes: ["Cutting depth", "Bouncing out of the bottom", "Knees collapsing inward", "Changing foot position to fake progression"],
    safetyNotes: ["Keep knees tracking with toes", "Stop if depth causes lower-back rounding"],
    progressionCriteria: ["Both sets hit top of rep range", "Same depth as last session", "Form quality 4+"],
    todayFocusCue: "Same depth as last session"
  },
  romanian_deadlift: {
    targetMuscleCue: "Hamstrings and glutes",
    setupCues: ["Soft knees", "Lats tight", "Bar/weights close to the body"],
    executionCues: ["Hinge hips back until hamstrings are fully stretched", "Keep spine neutral, no rounding"],
    tempoDescription: "3-4 second lowering, controlled hip drive up",
    eccentricSeconds: 4, pauseBottomSeconds: 0, concentricSeconds: null, pauseTopSeconds: 0,
    rangeOfMotionStandard: "Hamstrings fully stretched without spinal rounding",
    validRepCriteria: ["Neutral spine throughout", "Hamstrings loaded, not a squat pattern"],
    commonMistakes: ["Bending the knees too much", "Rounding the back", "Letting the weight drift forward"],
    safetyNotes: ["Stop the descent the moment the lower back wants to round"],
    progressionCriteria: ["Both sets hit top of rep range", "Neutral spine maintained", "Form quality 4+"],
    todayFocusCue: "Hamstring stretch, not lower-back fatigue"
  },
  incline_db_press: {
    targetMuscleCue: "Upper chest",
    setupCues: ["Shoulder blades retracted", "Slight arch", "Consistent bench angle"],
    executionCues: ["Lower dumbbells under control", "Elbows 30-60 degrees from torso", "Press up and slightly in"],
    tempoDescription: "2-3 second descent, controlled press",
    eccentricSeconds: 3, pauseBottomSeconds: 0, concentricSeconds: null, pauseTopSeconds: 0,
    rangeOfMotionStandard: "Same depth every rep, no shoulder takeover",
    validRepCriteria: ["Same depth as previous reps", "Stable scapula throughout"],
    commonMistakes: ["Turning it into a shoulder press", "Cutting the depth short", "Bouncing at the bottom"],
    safetyNotes: ["Stop if front-of-shoulder pain appears at the bottom position"],
    progressionCriteria: ["Both sets hit top of rep range", "Stable scapula", "Form quality 4+"],
    todayFocusCue: "Upper chest stretch and press path"
  },
  smith_incline_press: {
    targetMuscleCue: "Upper chest",
    setupCues: ["Consistent bench angle", "Bar path to the upper chest"],
    executionCues: ["Lower under control", "Press without shrugging"],
    tempoDescription: "Controlled 2-3 second descent",
    eccentricSeconds: 3, pauseBottomSeconds: 0, concentricSeconds: null, pauseTopSeconds: 0,
    rangeOfMotionStandard: "Consistent depth, chest stays the prime mover",
    validRepCriteria: ["Chest remains the prime mover", "No shoulder pain", "Consistent depth"],
    commonMistakes: ["Bench angle too steep", "Shoulders dominating the press", "Unstable setup"],
    safetyNotes: ["Reset the bench angle if it drifted from last session"],
    progressionCriteria: ["Both sets hit top of rep range", "Consistent depth", "Form quality 4+"],
    todayFocusCue: "Same bench angle and bar path"
  },
  seated_db_shoulder_press: {
    targetMuscleCue: "Front/side delts",
    setupCues: ["Torso stable", "Elbows slightly forward"],
    executionCues: ["Controlled lower", "Strong press overhead without excessive back arch"],
    tempoDescription: "Controlled lower, strong press",
    eccentricSeconds: null, pauseBottomSeconds: 0, concentricSeconds: null, pauseTopSeconds: 0,
    rangeOfMotionStandard: "Consistent bottom position, no excessive lumbar extension",
    validRepCriteria: ["No bouncing", "No excessive lumbar extension"],
    commonMistakes: ["Flaring too wide", "Arching hard through the lower back", "Inconsistent lowering depth"],
    safetyNotes: ["Stop if lower-back discomfort appears from arching"],
    progressionCriteria: ["Both sets hit top of rep range", "Controlled bottom position", "Form quality 4+"],
    todayFocusCue: "Controlled bottom position"
  },
  machine_chest_press: {
    targetMuscleCue: "Chest, triceps",
    setupCues: ["Seat height consistent", "Scapula stable"],
    executionCues: ["Press through the chest without shoulders rolling forward"],
    tempoDescription: "Controlled eccentric, strong press",
    eccentricSeconds: null, pauseBottomSeconds: 0, concentricSeconds: null, pauseTopSeconds: 0,
    rangeOfMotionStandard: "Controlled bottom position, no partial reps",
    validRepCriteria: ["Controlled bottom", "No shoulder roll"],
    commonMistakes: ["Seat too high or too low", "Shoulders rolling forward", "Partial reps"],
    safetyNotes: ["Recheck seat height matches last session before loading up"],
    progressionCriteria: ["Both sets hit top of rep range", "Stable chest pressure", "Form quality 4+"],
    todayFocusCue: "Stable chest pressure"
  },
  cable_lateral_raise: {
    targetMuscleCue: "Lateral delts",
    setupCues: ["Slight lean if needed", "Cable positioned behind or beside the body"],
    executionCues: ["Lead with the elbow", "Raise in the scapular plane"],
    tempoDescription: "Controlled raise, 2-3 second lowering",
    eccentricSeconds: 3, pauseBottomSeconds: 0, concentricSeconds: null, pauseTopSeconds: 0,
    rangeOfMotionStandard: "Raise in the scapular plane, delt drives the movement",
    validRepCriteria: ["Delt drives the movement", "No swinging", "Traps controlled"],
    commonMistakes: ["Using traps to muscle the weight up", "Swinging the torso", "Going too heavy to keep form"],
    safetyNotes: [],
    progressionCriteria: ["Both sets to technical failure with control", "Form quality 4+"],
    todayFocusCue: "Delt tension over load"
  },
  neutral_grip_lat_pulldown: {
    targetMuscleCue: "Lats",
    setupCues: ["Chest up", "Stable torso"],
    executionCues: ["Pull elbows down toward the ribs"],
    tempoDescription: "Controlled pull, slow return",
    eccentricSeconds: null, pauseBottomSeconds: 0, concentricSeconds: null, pauseTopSeconds: 0,
    rangeOfMotionStandard: "Full stretch at the top, no row-like swing",
    validRepCriteria: ["Lats initiate the pull", "Full stretch at the top", "No row-like swing"],
    commonMistakes: ["Leaning too far back", "Pulling with the biceps", "Cutting the stretch short"],
    safetyNotes: [],
    progressionCriteria: ["Both sets hit top of rep range", "Full stretch maintained", "Form quality 4+"],
    todayFocusCue: "Elbows to ribs"
  },
  wide_grip_lat_pulldown: {
    targetMuscleCue: "Upper lats, back width",
    setupCues: ["Wide but comfortable grip", "Chest tall"],
    executionCues: ["Depress the scapula first", "Pull to the upper chest"],
    tempoDescription: "Controlled pull and return",
    eccentricSeconds: null, pauseBottomSeconds: 0, concentricSeconds: null, pauseTopSeconds: 0,
    rangeOfMotionStandard: "Controlled, no excessive torso swing",
    validRepCriteria: ["Controlled throughout", "No excessive torso swing"],
    commonMistakes: ["Pulling behind the neck", "Jerking the weight down", "Using momentum"],
    safetyNotes: ["Never pull the bar behind the neck"],
    progressionCriteria: ["Both sets hit top of rep range", "Form quality 4+"],
    todayFocusCue: "Stretch at the top"
  },
  single_arm_lat_pulldown: {
    targetMuscleCue: "Lats",
    setupCues: ["Reach high for a full lat stretch"],
    executionCues: ["Pull the elbow toward the hip", "Slight controlled torso rotation is fine"],
    tempoDescription: "Controlled stretch and pull",
    eccentricSeconds: null, pauseBottomSeconds: 0, concentricSeconds: null, pauseTopSeconds: 0,
    rangeOfMotionStandard: "Clear lat stretch and contraction",
    validRepCriteria: ["Lat stretch and contraction both clear"],
    commonMistakes: ["Turning it into a bicep curl", "Rushing the return"],
    safetyNotes: [],
    progressionCriteria: ["Both sets to technical failure", "Form quality 4+"],
    todayFocusCue: "Elbow to hip"
  },
  chest_supported_row: {
    targetMuscleCue: "Mid-back, lats secondary",
    setupCues: ["Chest fixed on the pad"],
    executionCues: ["Pull elbows back", "Squeeze the mid-back"],
    tempoDescription: "Controlled pull, controlled eccentric",
    eccentricSeconds: null, pauseBottomSeconds: 0, concentricSeconds: null, pauseTopSeconds: 0,
    rangeOfMotionStandard: "Chest stays on the pad the entire set",
    validRepCriteria: ["Chest stays on the pad", "No bouncing"],
    commonMistakes: ["Shrugging", "Lifting the chest off the pad", "Using momentum"],
    safetyNotes: [],
    progressionCriteria: ["Both sets hit top of rep range", "Chest stayed on pad", "Form quality 4+"],
    todayFocusCue: "Chest glued to the pad"
  },
  seated_cable_row: {
    targetMuscleCue: "Back thickness",
    setupCues: ["Neutral spine", "Chest tall"],
    executionCues: ["Pull elbows back without excessive torso rocking"],
    tempoDescription: "Controlled row and stretch",
    eccentricSeconds: null, pauseBottomSeconds: 0, concentricSeconds: null, pauseTopSeconds: 0,
    rangeOfMotionStandard: "Full controlled stretch forward, minimal torso movement",
    validRepCriteria: ["Minimal torso movement", "Full controlled stretch"],
    commonMistakes: ["Rocking back heavily", "Shrugging", "Short reps"],
    safetyNotes: [],
    progressionCriteria: ["Both sets hit top of rep range", "Form quality 4+"],
    todayFocusCue: "Controlled stretch forward"
  },
  face_pull: {
    targetMuscleCue: "Rear delts, upper back",
    setupCues: ["Cable set around face height"],
    executionCues: ["Pull toward the upper face", "Elbows high", "Rotate slightly outward"],
    tempoDescription: "Controlled pull and return",
    eccentricSeconds: null, pauseBottomSeconds: 0, concentricSeconds: null, pauseTopSeconds: 0,
    rangeOfMotionStandard: "Rear delts/upper back doing the work, no lower-back lean",
    validRepCriteria: ["Rear delts/upper back working", "No lower-back lean"],
    commonMistakes: ["Pulling too low", "Leaning back", "Turning it into a row"],
    safetyNotes: [],
    progressionCriteria: ["Both sets to technical failure", "Form quality 4+"],
    todayFocusCue: "Elbows high"
  },
  single_arm_cable_rear_delt_fly: {
    targetMuscleCue: "Rear delts",
    setupCues: ["Cable at shoulder height, stand side-on", "Brace with the free hand on the stack"],
    executionCues: ["Sweep the arm out and back in a wide arc", "Lead with the elbow, not the hand"],
    tempoDescription: "Controlled out, 2 seconds back",
    eccentricSeconds: 2, pauseBottomSeconds: 0, concentricSeconds: null, pauseTopSeconds: 0,
    rangeOfMotionStandard: "Arm reaches in line with the body, no torso twist",
    validRepCriteria: ["No torso rotation", "Rear delt doing the work"],
    commonMistakes: ["Twisting the torso", "Shrugging", "Pulling it into a row"],
    safetyNotes: [],
    progressionCriteria: ["Both sets to technical failure", "Form quality 4+"],
    todayFocusCue: "Stay square, rear delt only"
  },
  rear_delt_fly: {
    targetMuscleCue: "Rear delts",
    setupCues: ["Slight elbow bend"],
    executionCues: ["Move from the rear delts, not the traps"],
    tempoDescription: "Controlled both ways",
    eccentricSeconds: null, pauseBottomSeconds: 0, concentricSeconds: null, pauseTopSeconds: 0,
    rangeOfMotionStandard: "Rear delt tension throughout, no swinging",
    validRepCriteria: ["No swinging", "Rear delt tension"],
    commonMistakes: ["Too much weight", "Shrugging", "Using momentum"],
    safetyNotes: [],
    progressionCriteria: ["Both sets to technical failure", "Form quality 4+"],
    todayFocusCue: "Rear delt isolation"
  },
  shrugs: {
    targetMuscleCue: "Traps",
    setupCues: ["Weights stable", "Torso upright"],
    executionCues: ["Elevate shoulders straight up", "Pause", "Lower under control"],
    tempoDescription: "Raise, pause, slow lower",
    eccentricSeconds: null, pauseBottomSeconds: 0, concentricSeconds: null, pauseTopSeconds: 1,
    rangeOfMotionStandard: "Straight up elevation, pause at the top",
    validRepCriteria: ["No leg drive", "No shoulder rolling"],
    commonMistakes: ["Rolling the shoulders", "Bouncing", "Using the legs to help"],
    safetyNotes: [],
    progressionCriteria: ["Both sets to technical failure", "Form quality 4+"],
    todayFocusCue: "Pause at the top"
  },
  hammer_curl: {
    targetMuscleCue: "Brachialis, biceps",
    setupCues: ["Elbows tucked", "Wrists neutral", "Chest tall"],
    executionCues: ["Curl without swinging", "Lower slowly"],
    tempoDescription: "2 second curl, brief squeeze, 4 second lowering",
    eccentricSeconds: 4, pauseBottomSeconds: 0, concentricSeconds: 2, pauseTopSeconds: 1,
    rangeOfMotionStandard: "Full controlled lowering every rep",
    validRepCriteria: ["No hip swing", "No torso lean-back", "Full controlled lowering"],
    commonMistakes: ["Swinging", "Elbows drifting forward", "Dropping the eccentric"],
    safetyNotes: [],
    progressionCriteria: ["Both sets to technical failure", "Form quality 4+"],
    todayFocusCue: "Slow 4 second lowering"
  },
  ez_curl: {
    targetMuscleCue: "Biceps",
    setupCues: ["Elbows tucked", "Shoulders down", "Wrists comfortable on the bar"],
    executionCues: ["Curl by bending the elbows", "Squeeze at the top", "Lower slowly"],
    tempoDescription: "2 second curl, brief squeeze, 4 second lowering",
    eccentricSeconds: 4, pauseBottomSeconds: 0, concentricSeconds: 2, pauseTopSeconds: 1,
    rangeOfMotionStandard: "Full lowering every rep",
    validRepCriteria: ["No torso swing", "Elbows controlled", "Full lowering"],
    commonMistakes: ["Ego loading", "Leaning back", "Cutting the eccentric short"],
    safetyNotes: [],
    progressionCriteria: ["Both sets to technical failure", "Form quality 4+"],
    todayFocusCue: "Biceps squeeze and slow negative"
  },
  overhead_triceps_extension: {
    targetMuscleCue: "Triceps, long head",
    setupCues: ["Elbows forward/up", "Upper arms stable"],
    executionCues: ["Lower behind the head for a deep stretch", "Extend without flaring wildly"],
    tempoDescription: "Controlled lowering into a deep stretch, strong extension",
    eccentricSeconds: null, pauseBottomSeconds: 0, concentricSeconds: null, pauseTopSeconds: 0,
    rangeOfMotionStandard: "Deep stretch behind the head every rep",
    validRepCriteria: ["Stretch achieved", "Upper arms stable", "No press-like movement"],
    commonMistakes: ["Elbows flaring out", "Cutting the stretch short", "Turning it into a press"],
    safetyNotes: [],
    progressionCriteria: ["Both sets to technical failure", "Deep stretch maintained", "Form quality 4+"],
    todayFocusCue: "Deep long-head stretch"
  },
  reverse_grip_bar_extension: {
    targetMuscleCue: "Triceps",
    setupCues: ["Elbows pinned", "Wrists controlled"],
    executionCues: ["Extend down smoothly", "Squeeze triceps at the bottom"],
    tempoDescription: "Controlled extension, slow return",
    eccentricSeconds: null, pauseBottomSeconds: 1, concentricSeconds: null, pauseTopSeconds: 0,
    rangeOfMotionStandard: "Full contraction at the bottom",
    validRepCriteria: ["Full contraction", "No shoulder movement"],
    commonMistakes: ["Elbows drifting", "Shoulders moving", "Wrists collapsing"],
    safetyNotes: [],
    progressionCriteria: ["Both sets to technical failure", "Form quality 4+"],
    todayFocusCue: "Elbow pin and contraction"
  },
  close_grip_chest_press: {
    targetMuscleCue: "Chest, triceps",
    setupCues: ["Grip/seat consistent with last session"],
    executionCues: ["Press with elbows controlled", "Avoid shoulder roll"],
    tempoDescription: "Controlled descent and press",
    eccentricSeconds: null, pauseBottomSeconds: 0, concentricSeconds: null, pauseTopSeconds: 0,
    rangeOfMotionStandard: "Controlled full range, no partial reps",
    validRepCriteria: ["Controlled full range", "No shoulder discomfort"],
    commonMistakes: ["Grip too narrow", "Shoulder dominance", "Partial reps"],
    safetyNotes: ["Stop if shoulder discomfort appears"],
    progressionCriteria: ["Both sets hit top of rep range", "Form quality 4+"],
    todayFocusCue: "Triceps/chest lockout control"
  },
  leg_press: {
    targetMuscleCue: "Quads, glutes",
    setupCues: ["Feet in the same position every session"],
    executionCues: ["Knees track with the toes", "Lower under control"],
    tempoDescription: "Controlled descent, strong press",
    eccentricSeconds: null, pauseBottomSeconds: 0, concentricSeconds: null, pauseTopSeconds: 0,
    rangeOfMotionStandard: "Consistent depth, no hard knee lockout",
    validRepCriteria: ["No hip tuck", "No bouncing", "No hard knee lockout"],
    commonMistakes: ["Shallow reps", "Bouncing out of the bottom", "Knees caving in"],
    safetyNotes: ["Never fully lock out and relax the knees under load"],
    progressionCriteria: ["Both sets hit top of rep range", "Consistent depth", "Form quality 4+"],
    todayFocusCue: "Consistent depth"
  },
  leg_curl: {
    targetMuscleCue: "Hamstrings",
    setupCues: ["Hips pinned to the pad"],
    executionCues: ["Curl fully", "Squeeze the hamstrings"],
    tempoDescription: "Curl smoothly, slow eccentric",
    eccentricSeconds: null, pauseBottomSeconds: 0, concentricSeconds: null, pauseTopSeconds: 0,
    rangeOfMotionStandard: "Hips stay down, controlled return",
    validRepCriteria: ["Hips stay down", "Controlled return"],
    commonMistakes: ["Hips lifting off the pad", "Jerking the weight", "Short range of motion"],
    safetyNotes: [],
    progressionCriteria: ["Both sets to technical failure", "Form quality 4+"],
    todayFocusCue: "Hamstring squeeze"
  },
  standing_calf_raise: {
    targetMuscleCue: "Calves",
    setupCues: ["Feet stable"],
    executionCues: ["Full stretch at the bottom", "Full raise at the top"],
    tempoDescription: "Pause stretched at the bottom, raise, pause at the top, controlled lower",
    eccentricSeconds: null, pauseBottomSeconds: 1, concentricSeconds: null, pauseTopSeconds: 1,
    rangeOfMotionStandard: "Full stretch and full raise every rep",
    validRepCriteria: ["No bouncing", "Full range of motion"],
    commonMistakes: ["Partial reps", "Bouncing", "Rushing the tempo"],
    safetyNotes: [],
    progressionCriteria: ["Both sets to technical failure", "Full range maintained", "Form quality 4+"],
    todayFocusCue: "Pause at the stretch and the top"
  },
  incline_db_curl: {
    targetMuscleCue: "Biceps long head / stretched-position biceps",
    setupCues: ["Shoulder slightly extended behind the torso", "Chest tall"],
    executionCues: ["Curl without shoulder swing", "Control the full stretch"],
    tempoDescription: "2 second curl, brief squeeze, 4 second lowering",
    eccentricSeconds: 4, pauseBottomSeconds: 0, concentricSeconds: 2, pauseTopSeconds: 1,
    rangeOfMotionStandard: "Full controlled eccentric and no torso momentum",
    validRepCriteria: ["Full controlled eccentric", "No torso momentum", "Full stretch at the bottom"],
    commonMistakes: ["Swinging", "Cutting the stretch short", "Shoulders rolling forward"],
    safetyNotes: [],
    progressionCriteria: ["Both sets hit top of rep range or technical failure", "Form quality 4+"],
    todayFocusCue: "Full stretch at the bottom"
  },
  reverse_curl: {
    targetMuscleCue: "Brachioradialis / upper forearm",
    setupCues: ["Shoulders down", "Elbows controlled", "Pronated grip"],
    executionCues: ["Curl without torso swing", "Control the lowering"],
    tempoDescription: "2 second curl, brief squeeze, 4 second lowering",
    eccentricSeconds: 4, pauseBottomSeconds: 0, concentricSeconds: 2, pauseTopSeconds: 1,
    rangeOfMotionStandard: "Full controlled lowering every rep",
    validRepCriteria: ["No swinging", "No partial reps", "Wrist stays controlled, not collapsing"],
    commonMistakes: ["Swinging", "Partial reps", "Wrist collapse"],
    safetyNotes: [],
    progressionCriteria: ["Both sets to technical failure", "Form quality 4+"],
    todayFocusCue: "Controlled full lowering"
  },
  triceps_pushdown: {
    targetMuscleCue: "Lateral/medial triceps, triceps width",
    setupCues: ["Elbows pinned to sides"],
    executionCues: ["Push down", "Fully contract", "Control the return"],
    tempoDescription: "Controlled down, brief squeeze, controlled up",
    eccentricSeconds: null, pauseBottomSeconds: 0, concentricSeconds: null, pauseTopSeconds: 1,
    rangeOfMotionStandard: "Elbow stays fixed and full contraction is achieved",
    validRepCriteria: ["Elbow stays fixed", "Full contraction achieved"],
    commonMistakes: ["Leaning over", "Shoulders moving", "Partial reps"],
    safetyNotes: [],
    progressionCriteria: ["Both sets to technical failure", "Form quality 4+"],
    todayFocusCue: "Elbows pinned, full contraction"
  },
  seated_db_lateral_raise: {
    targetMuscleCue: "Side delts / shoulder width",
    setupCues: ["Seated, shoulders down", "Elbows slightly bent"],
    executionCues: ["Lead with elbows, raise in the scapular plane", "Lower slowly"],
    tempoDescription: "Controlled raise, 3-4 second lowering",
    eccentricSeconds: 4, pauseBottomSeconds: 0, concentricSeconds: null, pauseTopSeconds: 0,
    rangeOfMotionStandard: "Side delts drive the movement, no torso swing",
    validRepCriteria: ["Side delts drive the movement", "No torso swing", "Controlled lowering"],
    commonMistakes: ["Swinging", "Shrugging", "Going too heavy", "Turning it into a front raise"],
    safetyNotes: [],
    progressionCriteria: ["Both sets to technical failure with control", "Form quality 4+"],
    todayFocusCue: "Side delt tension over load"
  },
  wrist_curl: {
    targetMuscleCue: "Forearm flexors",
    setupCues: ["Forearms supported", "Wrists free to move"],
    executionCues: ["Curl through the wrist", "Squeeze at the top", "Lower under control"],
    tempoDescription: "Controlled up and down",
    eccentricSeconds: 2, pauseBottomSeconds: 0, concentricSeconds: 1, pauseTopSeconds: 1,
    rangeOfMotionStandard: "Full controlled wrist range every rep",
    validRepCriteria: ["Wrist doing the work", "Full controlled range"],
    commonMistakes: ["Rushing reps", "Using shoulder movement"],
    safetyNotes: [],
    progressionCriteria: ["Both sets to technical failure", "Form quality 4+"],
    todayFocusCue: "Wrist isolation, no forearm/shoulder swing"
  },
  reverse_wrist_curl: {
    targetMuscleCue: "Forearm extensors",
    setupCues: ["Forearms supported", "Pronated grip"],
    executionCues: ["Extend through the wrist", "Control the lowering"],
    tempoDescription: "Controlled up and down",
    eccentricSeconds: 2, pauseBottomSeconds: 0, concentricSeconds: 1, pauseTopSeconds: 1,
    rangeOfMotionStandard: "Smooth wrist extension, controlled lower",
    validRepCriteria: ["Smooth wrist extension", "Controlled lower"],
    commonMistakes: ["Too much weight", "Tiny range of motion"],
    safetyNotes: [],
    progressionCriteria: ["Both sets to technical failure", "Form quality 4+"],
    todayFocusCue: "Full controlled extension"
  },
  farmer_s_carry: {
    targetMuscleCue: "Forearms, grip, traps, upper back, core, obliques and glutes",
    setupCues: ["Chest up", "Brace core", "Grip hard", "Shoulders down and back"],
    executionCues: ["Walk naturally with controlled steps", "Eyes forward", "No swinging the weights"],
    tempoDescription: "Controlled walking pace for the full distance of each set",
    eccentricSeconds: null, pauseBottomSeconds: null, concentricSeconds: null, pauseTopSeconds: null,
    rangeOfMotionStandard: "Distance-based — tracked in lengths of your Functional Track Length, not reps",
    validRepCriteria: ["Chest up and shoulders back for the full distance", "Grip held without setting down early", "No swinging or momentum"],
    commonMistakes: ["Posture collapse", "Swinging the weights", "Short, rushed steps", "Setting the load down before the length is complete"],
    safetyNotes: [],
    progressionCriteria: ["Increase lengths first within the target range", "Once the top of the lengths range is hit with good form, increase kettlebell/dumbbell weight and reset lengths to the bottom of the range"],
    todayFocusCue: "Controlled steps, tall posture, hard grip — no swinging"
  },
  manual_neck_isometrics: {
    targetMuscleCue: "Neck",
    setupCues: ["Neutral spine", "Apply gentle, even pressure"],
    executionCues: ["Resist the pressure without jerking"],
    tempoDescription: "20-30 second controlled holds",
    eccentricSeconds: null, pauseBottomSeconds: null, concentricSeconds: null, pauseTopSeconds: null,
    rangeOfMotionStandard: "Isometric — no movement, just controlled resistance",
    validRepCriteria: ["No pain, dizziness, nerve symptoms, or headache during or after"],
    commonMistakes: ["Applying too much pressure", "Jerking into position", "Poor neck alignment"],
    safetyNotes: ["Stop immediately if pain, dizziness, nerve symptoms, or headache occur"],
    progressionCriteria: ["Hold duration maintained with no symptoms"],
    todayFocusCue: "Controlled tension only"
  }
};

// Merge guidance onto the matching database entries — additive only, never overwrites
// a field the exercise() factory already set (e.g. name, category, repRangeMin).
EXERCISE_DATABASE.forEach(ex => {
  const guide = EXERCISE_GUIDES[ex.id.replace(/^ex_/, "")];
  if (guide) Object.assign(ex, guide);
});

function progExercise(name, reps, note, sets = null) {
  // `sets` is additive and optional (defaults to null, exactly like every existing call site
  // that omits it) — it is a PROGRAMME-LEVEL prescribed set count used for the deterministic
  // weekly volume/recovery audit and the Split/Day Detail UI (Aesthetic Protocol v2
  // Deterministic Training Rulebook directive, Sections 7/10/15/18). It does not change how a
  // session is logged: js/render-train.js has always recorded exactly two logged sets per
  // exercise per session (set1/set2 weight+reps) — that is the app's existing tracking system
  // (unchanged since before this directive) and replacing it is explicitly out of scope
  // (Section 20). "Sets: 4" is the prescribed weekly target this audit checks against, the
  // same way the directive's own hard-coded weekly targets work.
  return { id: eid(name), name, repRange: reps, note, sets };
}

// The live 6-day program. Day 3 keeps Overhead Triceps Extension (long-head builder,
// kept for the stretch it gives). Day 5 stays upper-chest/back/delt/neck specialisation;
// direct arm, forearm and side-delt isolation is now centralised on Day 6 so Saturday
// carries a dedicated Arm + Forearm + Delt Specialisation session (biceps, brachialis/
// brachioradialis, triceps, forearm flexors/extensors, grip, and side delts for
// shoulder-to-waist ratio). This only changes the TEMPLATE for future sessions — it
// never touches exercises already recorded in past workout logs.
export const DEFAULT_TRAINING_PROGRAM = {
  "Day 1 - Upper Width": [
    progExercise("Incline DB Press", "6-10", "Set 1: 1 RIR | Set 2: technical failure"),
    progExercise("Neutral Grip Lat Pulldown", "6-10", "Weighted pull-up replacement"),
    progExercise("Chest Supported Row", "6-10", "Upper back thickness"),
    progExercise("Cable Lateral Raise", "6-10", "Both sets to technical failure"),
    progExercise("Face Pull", "6-10", "Rear delts / shoulder health"),
    progExercise("Hammer Curl", "6-10", "Brachialis / arm thickness")
  ],
  "Day 2 - Lower Mass": [
    progExercise("Hack Squat", "6-10", "Quads / total leg size"),
    progExercise("Romanian Deadlift", "6-10", "Hamstrings / glutes"),
    progExercise("Leg Press", "6-10", "High-output leg mass"),
    progExercise("Leg Curl", "6-10", "Both sets to technical failure"),
    progExercise("Standing Calf Raise", "6-10", "Controlled stretch and squeeze")
  ],
  "Day 3 - Push": [
    progExercise("Smith Incline Press", "6-10", "Upper chest priority"),
    progExercise("Seated DB Shoulder Press", "6-10", "Shoulder mass"),
    progExercise("Machine Chest Press", "6-10", "Safe failure pressing"),
    progExercise("Cable Lateral Raise", "6-10", "Width builder"),
    progExercise("Overhead Triceps Extension", "6-10", "Long-head triceps — main long-head builder, excellent stretch")
  ],
  "Day 4 - Pull": [
    progExercise("Wide Grip Lat Pulldown", "6-10", "Lat width"),
    progExercise("Seated Cable Row", "6-10", "Mid-back thickness"),
    progExercise("Shrugs", "6-10", "Traps"),
    progExercise("Rear Delt Fly", "6-10", "Rear delts"),
    progExercise("EZ Curl", "6-10", "Biceps")
  ],
  "Day 5 - Specialisation": [
    progExercise("Incline DB Press", "6-10", "Upper chest frequency"),
    progExercise("Single Arm Lat Pulldown", "6-10", "Lat isolation"),
    progExercise("Cable Lateral Raise", "6-10", "Side delt priority"),
    progExercise("Close Grip Chest Press", "6-10", "Triceps / pressing power (indirect triceps)"),
    progExercise("Manual Neck Isometrics", "3 x 20-30 sec", "Home-based alternative")
  ],
  "Day 6 - Arm + Forearm + Delt Specialisation": [
    progExercise("Incline DB Curl", "6-10", "Biceps long head / stretched biceps. Set 1: 0-1 RIR | Set 2: technical failure. Sub: Bayesian Cable Curl / Preacher Curl / Cable Curl"),
    progExercise("Hammer Curl", "6-10", "Brachialis / brachioradialis / arm width. Set 1: 0-1 RIR | Set 2: technical failure. Sub: Rope Hammer Curl / Cross-Body Hammer Curl"),
    progExercise("Reverse Curl", "6-10", "Brachioradialis / upper forearm / forearm thickness. Set 1: 0-1 RIR | Set 2: technical failure. Sub: EZ Reverse Curl / Cable Reverse Curl"),
    progExercise("Overhead Triceps Extension", "6-10", "Triceps long head in stretched position. Set 1: 0-1 RIR | Set 2: technical failure. Sub: Rope Overhead Extension / DB Overhead Extension"),
    progExercise("Reverse-Grip Bar Extension", "6-10", "Triceps contraction / width support. Set 1: 0-1 RIR | Set 2: technical failure. Sub: Straight-Bar Pushdown / Single-Arm Reverse Pushdown"),
    progExercise("Triceps Pushdown", "6-10", "Rope or cable pushdown — triceps width / stable contraction. Set 1: 0-1 RIR | Set 2: technical failure. Sub: Straight-Bar Pushdown / V-Bar Pushdown"),
    progExercise("Seated DB Lateral Raise", "6-10", "Side delts / shoulder width for shoulder-to-waist ratio. Set 1: 0-1 RIR | Set 2: technical failure. Strict, low momentum. Sub: Machine Lateral Raise / Lean-Away Cable Lateral Raise / Strict Cable Lateral Raise"),
    progExercise("Wrist Curl", "6-10", "Forearm flexors. Set 1: 0-1 RIR | Set 2: technical failure. Sub: Cable Wrist Curl / DB Wrist Curl"),
    progExercise("Reverse Wrist Curl", "6-10", "Forearm extensors / forearm balance. Set 1: 0-1 RIR | Set 2: technical failure. Sub: Cable Reverse Wrist Curl / DB Reverse Wrist Curl"),
    progExercise("Farmer's Carry", "2 x 4-6 lengths", "Optional loaded hold finisher — grip / full forearm density / support strength. Distance-based (lengths of your Functional Track Length, set in More > Gym Profile), not reps. Remove this row in the Program Editor if the session runs long. Sub: Trap Bar Hold / Heavy Dumbbell Static Hold")
  ]
};

// Aesthetic Protocol v2 -- Superhero Hypertrophy, per the "Aesthetic Protocol v2 Deterministic
// Training Rulebook and Implementation Directive." This is the CORRECTED v2 content — it
// replaces an earlier hand-redesigned attempt that the directive itself identifies as
// incorrect (that version reused the legacy program's exact exercise set with a different day
// grouping; this one is the directive's own exact, exercise-by-exercise prescription, Section 9).
//
// Every exercise name below is the app's own existing EXERCISE_DATABASE name so exercise ids,
// history, PRs and progression all resolve to the SAME records as before — the directive's
// display names differ slightly in a few spots, mapped here to the matching existing record:
//   "Incline Dumbbell Press"              -> "Incline DB Press"
//   "Incline Dumbbell Curl"               -> "Incline DB Curl"
//   "Chest-Supported Row"                 -> "Chest Supported Row"
//   "Single-Arm Lat Pulldown"             -> "Single Arm Lat Pulldown"
//   "Wide-Grip Lat Pulldown"              -> "Wide Grip Lat Pulldown"
//   "Dumbbell Shrug"                      -> "Shrugs"
//   "EZ-Bar Curl"                         -> "EZ Curl"
//   "Reverse-Grip Cable Triceps Extension"-> "Reverse-Grip Bar Extension"
//   "Overhead Cable Triceps Extension"    -> "Overhead Triceps Extension"
//   "Rope Triceps Pushdown"               -> "Triceps Pushdown"
//   "Seated Leg Curl"                     -> "Leg Curl" (an existing variant of this exact
//        slot is already literally named "Seated Leg Curl" — reusing the parent exercise keeps
//        that variant selectable rather than creating a colliding duplicate)
//   "Reverse Pec Deck"                    -> "Rear Delt Fly" (same machine-based rear-delt
//        horizontal-abduction movement already in the database under this name)
//
// Two exercises had no existing match at all and were added as new EXERCISE_DATABASE entries
// (never renaming/removing anything existing): "Leg Extension" and "Hanging Leg Raise."
export const AESTHETIC_PROTOCOL_V2_PROGRAM = {
  "Day 1 - Upper A": [
    progExercise("Incline DB Press", "6-10", "Upper chest / clavicular fibres. Secondary: front delts, triceps. Upper-chest hypertrophy with free-weight stability demand and deep loaded stretch.", 4),
    progExercise("Neutral Grip Lat Pulldown", "6-10", "Lats / width. Secondary: biceps, brachialis. Heavy bilateral vertical pulling with a lat-biased elbow path.", 4),
    progExercise("Chest Supported Row", "6-10", "Mid-back / rhomboids. Secondary: lats, rear delts, biceps. Mid-back thickness with reduced lower-back fatigue.", 2),
    progExercise("Cable Lateral Raise", "6-10", "Lateral delts. Shoulder-width development with consistent cable tension.", 4),
    progExercise("Single-Arm Cable Rear Delt Fly", "6-10", "Rear delts, one arm at a time with the free hand braced. Swap to Seated Dumbbell Rear Delt Fly under Change if the cable is busy.", 2)
  ],
  "Day 2 - Lower A": [
    progExercise("Hack Squat", "6-10", "Quads. Secondary: glutes. Main heavy knee-dominant hypertrophy movement.", 4),
    progExercise("Leg Curl", "6-10", "Seated Leg Curl — hamstrings through knee flexion. Direct hamstring work without adding another hip-dominant compound.", 2),
    progExercise("Leg Extension", "6-10", "Quads, including rectus femoris and vasti. Stable shortened-position quad work after the main compound.", 2),
    progExercise("Standing Calf Raise", "6-10", "Gastrocnemius. Secondary: soleus. First weekly direct calf exposure.", 3),
    progExercise("Rear Delt Fly", "6-10", "Reverse Pec Deck — rear delts. Direct rear-delt horizontal abduction with minimal systemic fatigue. Intentionally low-fatigue, distinct from Day 1 face pulls.", 2)
  ],
  "Day 3 - Upper B": [
    progExercise("Machine Chest Press", "6-10", "Mid chest. Secondary: front delts, triceps. Stable chest-thickness work without repeating incline pressing.", 4),
    progExercise("Seated Cable Row", "6-10", "Mid-back. Secondary: lats, biceps. Second weekly mid-back exposure using a different resistance profile.", 2),
    // Rear-delt relocation (Gym App Exercise Optionality update, Section 5): the direct
    // rear-delt slot moved to Day 6 - Arms and Forearms. Reverse Curl (2-set brachioradialis
    // isolation, matching set-count/duration and non-duplicative of this day's existing
    // biceps/triceps work) fills the vacated slot as the one-for-one exchange.
    progExercise("Reverse Curl", "6-10", "Brachioradialis. Secondary: brachialis, forearm extensors. Relocated from Day 6 to fill the slot vacated by the rear-delt exercise.", 2),
    progExercise("EZ Curl", "6-10", "EZ-Bar Curl — biceps. First direct biceps exposure.", 4),
    progExercise("Reverse-Grip Bar Extension", "6-10", "Reverse-Grip Cable Triceps Extension — triceps medial-head emphasis. Secondary: lateral head. First direct triceps exposure with lower joint stress.", 4)
  ],
  "Day 4 - Lower B": [
    progExercise("Romanian Deadlift", "6-10", "Hamstrings in the lengthened position. Secondary: glutes, spinal erectors. Main hip-hinge hypertrophy movement.", 4),
    progExercise("Leg Press", "6-10", "Quads. Secondary: glutes. Second weekly quad exposure with a different resistance profile from hack squats.", 2),
    progExercise("Standing Calf Raise", "6-10", "Gastrocnemius. Secondary: soleus. Second weekly calf exposure.", 3)
  ],
  "Day 5 - Upper C": [
    progExercise("Smith Incline Press", "6-10", "Upper chest / clavicular fibres. Secondary: front delts, triceps. Stable high-tension upper-chest overload.", 4),
    progExercise("Single Arm Lat Pulldown", "6-10", "Single-Arm Lat Pulldown, per side. Lats. Unilateral lat work with controlled elbow-to-hip path.", 2),
    progExercise("Seated DB Shoulder Press", "6-10", "Front and side delts. Secondary: triceps. The only overhead press in the week, for overall shoulder mass and the capped-shoulder look.", 2),
    progExercise("Cable Lateral Raise", "6-10", "Lateral delts. Second weekly shoulder-width exposure.", 4),
    progExercise("Shrugs", "6-10", "Smith-Machine Shrug — upper traps. Maintain balanced trap development without making traps a visual priority.", 2),
    progExercise("Leg Curl", "6-10", "Seated Leg Curl — second weekly hamstring exposure, so hamstrings still get trained when Lower B is missed.", 2)
  ],
  "Day 6 - Arms and Forearms": [
    progExercise("Incline DB Curl", "6-10", "Incline Dumbbell Curl — biceps long head. Lengthened-position long-head hypertrophy.", 4),
    progExercise("Hammer Curl", "6-10", "Brachialis. Secondary: brachioradialis. Increase upper-arm thickness beneath the biceps.", 2),
    // Rear-delt relocation (Gym App Exercise Optionality update, Section 5): receives the
    // direct rear-delt slot vacated on Day 3 - Upper B, in exchange for Reverse Curl moving
    // there. Same 2-set count and low-fatigue isolation profile, so this day's exercise count
    // and approximate duration stay balanced.
    progExercise("Rear Delt Fly", "6-10", "Reverse Pec Deck — rear delts. Relocated from Day 3 - Upper B; no longer duplicated there.", 2),
    progExercise("Overhead Triceps Extension", "6-10", "Overhead Cable Triceps Extension — triceps long head. Lengthened-position long-head hypertrophy.", 4),
    progExercise("Triceps Pushdown", "6-10", "Rope Triceps Pushdown — triceps lateral head. Secondary: medial head. Shortened-position triceps work and visible outer-arm thickness.", 4),
    progExercise("Wrist Curl", "6-10", "Wrist flexors. Increase flexor mass on the underside of the forearm.", 4),
    progExercise("Reverse Wrist Curl", "6-10", "Wrist extensors. Increase extensor thickness and balance forearm development.", 4)
  ]
};

export const DEFAULT_SUPPLEMENTS = [
  { id: uidLike("creatine"), supplementName: "Creatine monohydrate", targetDose: "3-5 g/day", timing: "Any time, daily", active: true },
  { id: uidLike("protein"), supplementName: "Whey/casein", targetDose: "As needed to hit protein target", timing: "Any time", active: true },
  { id: uidLike("citrulline"), supplementName: "Citrulline malate", targetDose: "6-8 g", timing: "Pre-workout", active: true },
  { id: uidLike("beta-alanine"), supplementName: "Beta-alanine", targetDose: "3-5 g/day", timing: "Any time, daily", active: true },
  { id: uidLike("magnesium"), supplementName: "Magnesium glycinate", targetDose: "200-350 mg", timing: "Pre-bed", active: true },
  { id: uidLike("glycine"), supplementName: "Glycine", targetDose: "3 g", timing: "Pre-bed", active: true },
  { id: uidLike("vitamin-d"), supplementName: "Vitamin D", targetDose: "As needed", timing: "With a meal", active: false },
  { id: uidLike("omega-3"), supplementName: "Omega-3", targetDose: "Optional", timing: "With a meal", active: false }
];

export const DEFAULT_PRS = [
  { exercise: "Incline DB Press", goal: "40 kg x 8" },
  { exercise: "Seated DB Shoulder Press", goal: "35 kg x 8" },
  { exercise: "Hack Squat", goal: "180 kg x 8-10" },
  { exercise: "Romanian Deadlift", goal: "140-160 kg x 6-8" },
  { exercise: "Wide Grip Lat Pulldown", goal: "Progressive overload target" },
  { exercise: "Chest Supported Row", goal: "Progressive overload target" },
  { exercise: "Cable Lateral Raise", goal: "Progressive overload target" },
  { exercise: "Overhead Triceps Extension", goal: "Progressive overload target" },
  { exercise: "Reverse-Grip Bar Extension", goal: "Progressive overload target" },
  { exercise: "Incline DB Curl", goal: "Progressive overload target" },
  { exercise: "Seated DB Lateral Raise", goal: "Progressive overload target" }
].map(p => ({
  id: eid(p.exercise) + "_pr",
  exerciseId: eid(p.exercise),
  exerciseName: p.exercise,
  currentBest: "",
  goal: p.goal,
  dateAchieved: null,
  notes: ""
}));

function uidLike(s) { return `supp_${s}_${(seq++)}`; }

// Muscle-group volume mapping, used by the weekly volume tracker.
// Side delts, rear delts, brachialis and the forearm buckets were split out from the
// previously-collapsed "shoulders"/"biceps"/"core" buckets for the arm+forearm+delt
// specialisation update — this only changes how future volume is CATEGORISED for
// display, it does not alter any stored workout record.
export const MUSCLE_GROUPS = [
  "shoulders", "side delts", "rear delts", "upper chest", "chest general", "lats/back width", "back thickness",
  "biceps", "brachialis", "triceps", "forearms", "forearm-flexors", "forearm-extensors", "grip",
  "traps", "neck", "quads", "hamstrings/glutes", "calves", "core"
];

export const PRIORITY_MUSCLES = ["shoulders", "side delts", "upper chest", "lats/back width", "biceps", "triceps", "traps", "neck"];

// Maps EXERCISE_DATABASE primaryMuscle -> volume tracker muscle group bucket.
// An exercise's optional `volumeGroup` field (see exercise()) overrides this lookup
// when present, for exercises whose primaryMuscle is too broad for accurate tracking
// (e.g. Hammer Curl's primaryMuscle stays "biceps" but its volumeGroup is "brachialis").
export const MUSCLE_GROUP_MAP = {
  "quads": "quads",
  "hamstrings": "hamstrings/glutes",
  "glutes": "hamstrings/glutes",
  "calves": "calves",
  "upper chest": "upper chest",
  "chest": "chest general",
  "shoulders": "shoulders",
  "side delts": "side delts",
  "rear delts": "rear delts",
  "lats": "lats/back width",
  "back thickness": "back thickness",
  "traps": "traps",
  "biceps": "biceps",
  "brachialis": "brachialis",
  "triceps": "triceps",
  "triceps (long head)": "triceps",
  "neck": "neck",
  "forearms": "forearms",
  "forearm flexors": "forearm-flexors",
  "forearm extensors": "forearm-extensors",
  "core": "core"
};
