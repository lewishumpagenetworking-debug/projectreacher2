// Cycle-specific nutrition data for the Anavar (Oxandrolone) cycle phase.
// Started: 1 December 2026 · 30mg/day · 6 weeks
//
// Hard rule: nothing here prescribes a compound, dose, or cycle to any user.
// All values are reference targets the user has already decided and entered;
// the app surfaces them as a daily-use guide, not as recommendations.

// ==================== FOOD RULES ====================

/** Foods approved for the current clean-bulk protocol. No A1 dairy (A2 milk and kefir are fine), no processed sugar,
 *  no seed/vegetable oils, no nuts. These are the user's own stated choices. */
export const APPROVED_PROTEINS = [
  "Chicken breast", "Turkey mince", "Lean beef mince (5% fat)", "Sirloin steak",
  "Salmon fillet", "Tinned tuna (water, not oil)", "Cod", "Haddock",
  "Whole eggs", "Egg whites", "Raw A2 milk", "Kefir (A2)"
];

export const APPROVED_CARBS = [
  "White rice", "Oats (rolled, plain)", "Sweet potato", "White potato",
  "Rice cakes (plain)", "Sourdough bread", "Wholegrain bread",
  "Banana", "Berries (blueberry, strawberry)", "Apple", "Mango",
  "Lentils", "Chickpeas", "Black beans"
];

/** Only whole-food fat sources — no oils added in cooking except tiny coconut oil. */
export const APPROVED_FATS = [
  "Egg yolks (from whole eggs)", "Salmon / mackerel (omega-3 source)", "Avocado",
  "Coconut oil (cooking only, max 5ml)"
];

export const ELIMINATED_FOODS = [
  "A1 dairy (regular milk, yoghurt, cheese, whey, casein). A2 milk and kefir are allowed",
  "Processed / refined sugar (sweets, chocolate, fizzy drinks)",
  "Seed & vegetable oils (sunflower, rapeseed, canola, margarine, vegetable spread)",
  "Nuts & nut butters (almonds, peanut butter, cashews)",
  "Alcohol",
  "Ultra-processed food (protein bars with long ingredient lists, fast food)"
];

// ==================== MACRO TARGETS ====================

/** Cycle-phase macro targets — user bodyweight 107kg (235 lbs) at start of cycle.
 *  Lean bulk: 200–350 kcal surplus above TDEE. */
export const CYCLE_MACRO_TARGETS = {
  trainingDay: {
    label: "Training Day",
    calories: 3550,
    protein: 323,   // ~3.0 g/kg
    carbs: 412,     // ~3.85 g/kg — higher on training days
    fat: 66,        // ~0.62 g/kg from whole-food sources
    rationale: "Higher carbs fuelling training session and glycogen reload post-workout."
  },
  restDay: {
    label: "Rest Day",
    calories: 2870,
    protein: 314,   // maintain muscle-protein synthesis
    carbs: 283,     // reduced — no training demand
    fat: 53,
    rationale: "Lower carbs on rest days; protein held high to maintain MPS."
  }
};

/** Mandatory micronutrient targets specific to the Anavar cycle phase.
 *  Anavar suppresses HDL cholesterol; omega-3 and beta-glucan are the dietary countermeasures. */
export const CYCLE_MICRONUTRIENT_MANDATORIES = [
  { name: "Omega-3 (EPA+DHA)", target: "4g/day", source: "2× salmon fillets or fish-oil supplement", reason: "HDL protection — Anavar suppresses HDL; omega-3 at 4g/day partially offsets this." },
  { name: "Oat beta-glucan", target: "3–5g/day (via 100g oats)", source: "Morning oats", reason: "Soluble fibre for LDL/HDL management." },
  { name: "Hydration", target: "4–5 litres/day", source: "Water — no juices or sugary drinks", reason: "Oxandrolone increases renal load; stay ahead of dehydration." }
];

// ==================== MEAL PLANS ====================

/** Standard Training Day — 6 meals, ~3,550 kcal, 323P / 412C / 66F.
 *  No A1 dairy, no processed sugar, no seed oils, no nuts. */
export const TRAINING_DAY_MEALS = [
  {
    slot: 1,
    time: "06:30",
    label: "Meal 1 — Breakfast",
    items: [
      { food: "Whole eggs", qty: "5", notes: "Scrambled in dry non-stick pan — no butter, no oil" },
      { food: "Rolled oats", qty: "100g dry", notes: "Cooked with water; no milk, no honey, no sugar" },
      { food: "Banana", qty: "1 medium", notes: "" }
    ],
    protein: 62, carbs: 95, fat: 22, calories: 830,
    rationale: "High-calorie, high-carb breakfast to fuel the day ahead and load glycogen."
  },
  {
    slot: 2,
    time: "09:30",
    label: "Meal 2 — Mid-Morning",
    items: [
      { food: "Tinned tuna (in water)", qty: "200g drained", notes: "Not in brine or oil" },
      { food: "Rice cakes (plain)", qty: "4", notes: "" },
      { food: "Apple", qty: "1 medium", notes: "" }
    ],
    protein: 46, carbs: 40, fat: 2, calories: 360,
    rationale: "Light, fast-digesting protein hit to maintain positive nitrogen balance between main meals."
  },
  {
    slot: 3,
    time: "12:30",
    label: "Meal 3 — Lunch",
    items: [
      { food: "Chicken breast", qty: "300g cooked", notes: "Grilled or oven-baked; seasoned with salt, pepper, paprika, garlic — no sauce" },
      { food: "White rice", qty: "250g cooked", notes: "Rinsed and cooked in water; no added oil" },
      { food: "Mixed salad", qty: "Large bowl", notes: "Rocket, cucumber, tomato, red onion" },
      { food: "Dressing", qty: "Lemon juice + apple cider vinegar", notes: "No olive oil, no shop-bought dressing" }
    ],
    protein: 75, carbs: 85, fat: 6, calories: 700,
    rationale: "Main protein anchor of the day; white rice is fast-digesting to top up glycogen pre-training."
  },
  {
    slot: 4,
    time: "15:30",
    label: "Meal 4 — Pre-Workout",
    items: [
      { food: "Sweet potato", qty: "200g baked", notes: "Microwave or oven — no butter, no oil" },
      { food: "Lean beef mince (5%)", qty: "150g cooked", notes: "Dry-fry in non-stick pan; drain any fat" },
      { food: "Banana", qty: "1 medium", notes: "Eat immediately pre-session for fast glucose" }
    ],
    protein: 38, carbs: 70, fat: 10, calories: 530,
    rationale: "Pre-workout carb load. Sweet potato is slow-release, banana is fast-release — covers both the warm-up and working sets."
  },
  {
    slot: 5,
    time: "18:45",
    label: "Meal 5 — Post-Workout",
    items: [
      { food: "Salmon fillet", qty: "200g", notes: "Grilled or oven-baked — provides ~4g omega-3 for HDL protection" },
      { food: "White rice", qty: "300g cooked", notes: "Rinsed; no oil" },
      { food: "Broccoli", qty: "1 large head (steamed)", notes: "" },
      { food: "Asparagus", qty: "6–8 spears (steamed)", notes: "" }
    ],
    protein: 62, carbs: 90, fat: 18, calories: 770,
    rationale: "Largest post-workout meal. White rice floods glycogen; salmon covers omega-3 target and provides anti-inflammatory EPA/DHA during the recovery window."
  },
  {
    slot: 6,
    time: "21:00",
    label: "Meal 6 — Evening (Pre-Peptide Window)",
    items: [
      { food: "Egg whites", qty: "5 (liquid or fresh)", notes: "Scrambled or omelette in dry pan" },
      { food: "Whole eggs", qty: "2", notes: "Combined with whites in same pan" },
      { food: "Sweet potato", qty: "150g mashed", notes: "No butter, no milk — mash with a little water" },
      { food: "Spinach", qty: "Large handful (wilted)", notes: "" }
    ],
    protein: 40, carbs: 32, fat: 8, calories: 360,
    timing_note: "FINISH BY 21:00 — CJC-1295 + Ipamorelin injection goes in 2–3 hours after this meal (fasted window required for GH pulse).",
    rationale: "Slow-digesting protein from eggs sustains overnight MPS. Meal is deliberately light on carbs so the pre-bed peptide injection falls in a fasted-enough window."
  }
];

/** Rest Day — 6 meals, ~2,870 kcal, 314P / 283C / 53F.
 *  Same food rules; reduced carbs because no training demand. */
export const REST_DAY_MEALS = [
  {
    slot: 1,
    time: "07:30",
    label: "Meal 1 — Breakfast",
    items: [
      { food: "Whole eggs", qty: "4", notes: "Scrambled or poached — dry pan" },
      { food: "Rolled oats", qty: "80g dry", notes: "Water-cooked; no honey/sugar" },
      { food: "Banana", qty: "1 medium", notes: "" }
    ],
    protein: 46, carbs: 72, fat: 17, calories: 635,
    rationale: "Slightly reduced vs training day but still a substantial breakfast to maintain MPS through the morning."
  },
  {
    slot: 2,
    time: "10:30",
    label: "Meal 2 — Mid-Morning",
    items: [
      { food: "Tinned tuna (in water)", qty: "200g drained", notes: "" },
      { food: "Rice cakes (plain)", qty: "3", notes: "" },
      { food: "Apple", qty: "1 medium", notes: "" }
    ],
    protein: 46, carbs: 32, fat: 2, calories: 330,
    rationale: "Light protein + carb hit; fewer rice cakes than training day."
  },
  {
    slot: 3,
    time: "13:30",
    label: "Meal 3 — Lunch",
    items: [
      { food: "Chicken breast", qty: "300g cooked", notes: "Grilled or baked" },
      { food: "White rice", qty: "200g cooked", notes: "Reduced portion vs training day" },
      { food: "Mixed salad", qty: "Large bowl", notes: "Rocket, cucumber, tomato" },
      { food: "Dressing", qty: "Lemon juice + ACV", notes: "" }
    ],
    protein: 75, carbs: 70, fat: 6, calories: 630,
    rationale: "Slightly smaller carb portion; protein stays the same."
  },
  {
    slot: 4,
    time: "16:00",
    label: "Meal 4 — Afternoon",
    items: [
      { food: "Lean beef mince (5%)", qty: "150g cooked", notes: "Dry-fried" },
      { food: "Sweet potato", qty: "150g baked", notes: "Smaller rest-day portion" }
    ],
    protein: 38, carbs: 30, fat: 8, calories: 350,
    rationale: "Smaller carb portion — no training demand so full pre-workout load is unnecessary."
  },
  {
    slot: 5,
    time: "19:00",
    label: "Meal 5 — Dinner",
    items: [
      { food: "Salmon fillet", qty: "200g", notes: "Omega-3 target — mandatory daily" },
      { food: "White rice", qty: "200g cooked", notes: "Reduced vs training day" },
      { food: "Broccoli", qty: "1 large head", notes: "" },
      { food: "Asparagus", qty: "6 spears", notes: "" }
    ],
    protein: 62, carbs: 50, fat: 16, calories: 590,
    rationale: "Salmon locks in omega-3 for the day; reduced rice reflects lower glycogen demand on a rest day."
  },
  {
    slot: 6,
    time: "21:00",
    label: "Meal 6 — Evening (Pre-Peptide Window)",
    items: [
      { food: "Egg whites", qty: "6 (liquid or fresh)", notes: "" },
      { food: "Whole eggs", qty: "2", notes: "" },
      { food: "Sweet potato", qty: "100g mashed", notes: "Light carb — smaller on rest day" },
      { food: "Spinach", qty: "Large handful (wilted)", notes: "" }
    ],
    protein: 47, carbs: 29, fat: 4, calories: 335,
    timing_note: "FINISH BY 21:00 — CJC-1295 + Ipamorelin injection 2–3 hrs after last meal.",
    rationale: "Same pre-bed structure as training day; protein maintained for overnight recovery."
  }
];

// ==================== MEAL ROTATION BANK ====================

/** Swap alternatives — allows variety while staying within the food rules. */
export const MEAL_ROTATION_BANK = {
  breakfast: [
    { name: "Oats + 5 Eggs", items: "100g oats (water), 5 whole eggs scrambled, 1 banana", macros: "62P/95C/22F" },
    { name: "Oats + Tuna Rice Cake Stack", items: "80g oats (water), 200g tuna, 2 rice cakes, 1 apple", macros: "60P/80C/8F" },
    { name: "Sweet Potato Hash", items: "250g sweet potato cubes (dry-fried), 5 eggs, spinach", macros: "45P/60C/22F" },
    { name: "Oats + Egg Whites + Banana", items: "100g oats (water), 6 egg whites + 2 whole eggs, 1 banana", macros: "55P/95C/14F" },
    { name: "Rice + Eggs (Prep Day Leftover)", items: "200g cooked white rice, 4 whole eggs scrambled, broccoli", macros: "40P/90C/20F" }
  ],
  lunch: [
    { name: "Chicken + Rice + Salad", items: "300g chicken breast, 250g rice, large salad, lemon ACV dressing", macros: "75P/85C/6F" },
    { name: "Beef Mince + Rice + Broccoli", items: "200g lean beef mince, 250g rice, broccoli", macros: "58P/90C/14F" },
    { name: "Turkey Mince Bowl", items: "250g turkey mince, 200g rice, sweet potato cubes, mixed veg", macros: "65P/80C/5F" },
    { name: "Tuna + Potato", items: "200g tuna, 300g baked potato, rocket + tomato", macros: "52P/65C/3F" },
    { name: "Sirloin + Sweet Potato", items: "200g sirloin steak, 200g sweet potato, asparagus", macros: "60P/50C/14F" }
  ],
  dinner: [
    { name: "Salmon + Rice + Veg", items: "200g salmon, 300g rice, broccoli, asparagus", macros: "62P/90C/18F" },
    { name: "Chicken + Sweet Potato + Greens", items: "300g chicken, 200g sweet potato, spinach, broccoli", macros: "72P/55C/8F" },
    { name: "Cod + Rice + Asparagus", items: "250g cod fillet, 250g rice, asparagus, lemon", macros: "58P/85C/4F" },
    { name: "Beef Mince + Lentils", items: "150g beef mince, 150g cooked lentils, tomato base (whole tomatoes), spinach", macros: "55P/40C/12F" },
    { name: "Turkey Mince + Rice + Broccoli", items: "250g turkey mince, 250g rice, large broccoli head", macros: "68P/88C/5F" }
  ],
  snacks: [
    { name: "Tuna + Rice Cakes", items: "150g tuna, 3 rice cakes", macros: "35P/22C/1F" },
    { name: "Eggs (Hard-Boiled)", items: "3 whole hard-boiled eggs", macros: "19P/2C/16F" },
    { name: "Banana + Egg Whites", items: "1 banana, 4 egg whites scrambled", macros: "20P/27C/1F" },
    { name: "Rice Cakes + Avocado", items: "4 rice cakes, ½ avocado, lemon juice", macros: "4P/30C/12F" },
    { name: "Berries + Egg Whites", items: "150g mixed berries, 5 egg whites", macros: "19P/18C/1F" }
  ]
};

// ==================== SUNDAY PREP PROTOCOL ====================

export const SUNDAY_PREP_PROTOCOL = {
  batchCook: [
    { item: "Chicken breast", qty: "1–1.2kg", method: "Oven-bake at 200°C for 25–30 min; season with salt, pepper, paprika, garlic powder. Slice and store in 300g portions.", daysLasts: 4 },
    { item: "White rice", qty: "1kg dry (makes ~3kg cooked)", method: "Rinse, boil 1:1.5 water ratio, lid on 12 min then steam 10 min off heat. Portion into 250g containers.", daysLasts: 5 },
    { item: "Sweet potatoes", qty: "6–8 medium", method: "Pierce skin, microwave 8–10 min each or oven-bake at 200°C for 45 min. Store whole in fridge.", daysLasts: 5 },
    { item: "Lean beef mince (5%)", qty: "1kg", method: "Dry-fry in batches in non-stick pan; drain any fat. Season with salt, pepper, cumin. Portion into 150g containers.", daysLasts: 4 },
    { item: "Eggs (hard-boiled)", qty: "12", method: "Boil 10 min, ice-bath 5 min. Store unpeeled in fridge.", daysLasts: 7 }
  ],
  fridgeStock: [
    "Tinned tuna (water) — keep 10+ tins",
    "Frozen salmon fillets (defrost night before as needed)",
    "Frozen broccoli florets",
    "Frozen spinach",
    "Eggs (1.5–2 dozen per week)",
    "Pre-washed salad leaves (rocket, mixed leaves)",
    "Tomatoes, cucumber, red onion",
    "Lemons (for dressing — no bottled lemon juice)",
    "Apple cider vinegar"
  ],
  dryPantryStock: [
    "Rolled oats (plain — not instant, not flavoured)",
    "Plain rice cakes",
    "Bananas (keep a bunch on the counter)",
    "Apples"
  ],
  weeklyShoppingEstimate: "~£80–110/week for all proteins and produce at current UK prices.",
  prepTime: "90–120 minutes total; can be done while watching something."
};

// ==================== CYCLE CONTEXT ====================

/** Metadata for the current cycle — entered by the user. The app never edits this
 *  without the user's action; it is a snapshot of their own stated cycle details. */
export const CURRENT_CYCLE_CONTEXT = {
  compound: "Anavar (Oxandrolone)",
  dose: "30mg/day",
  cycleStartDate: "2026-12-01",
  cycleLengthWeeks: 6,
  cyclePlannedEndDate: "2026-01-12",   // 6 weeks from start
  goal: "Lean bulk — Jack Reacher physique (Alan Ritchson: 6'3\", 235–240 lbs, ~10% body fat)",
  keyDietaryConcern: "Anavar suppresses HDL cholesterol. Mandatory omega-3 (4g/day), oat beta-glucan, and zero seed oils are dietary countermeasures.",
  hydrationTarget: "4–5 litres/day",
  pctRequired: true,
  pctNote: "Post-cycle therapy required after completing the cycle. User to plan separately."
};

// ==================== CARB TIMING TABLE ====================

/** When carbohydrates should be concentrated during a training day — Anavar increases
 *  nutrient partitioning so carb timing matters more than on a natural bulk. */
export const CARB_TIMING = [
  { window: "Morning (Meal 1)", timing: "On waking", notes: "Break overnight fast with oats + banana for glycogen top-up before the day's work." },
  { window: "Pre-Workout (Meal 4)", timing: "60–90 min before training", notes: "Sweet potato (slow) + banana (fast) — dual-release carb hit." },
  { window: "Post-Workout (Meal 5)", timing: "Within 45 min of finishing", notes: "Largest rice portion of the day — glycogen reload window; insulin sensitivity highest here." },
  { window: "Lunch (Meal 3)", timing: "Midday", notes: "Moderate rice portion to sustain energy through the afternoon." },
  { window: "Evening (Meal 6)", timing: "By 21:00", notes: "Small carb portion only — leaves the fasted window for pre-bed GH peptide injection." },
  { window: "Rest Day", timing: "All meals", notes: "Carbs reduced across all meals; protein stays constant. No specific timing constraint without training." }
];
