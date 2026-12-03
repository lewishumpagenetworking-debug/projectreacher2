/**
 * cycle-protocols.js
 * Comprehensive cycle template library for the Reacher app.
 * All protocols, dosage schedules, support compounds, and PCT from The Blueprint.
 */

// ─── GOALS ───────────────────────────────────────────────────────────────────
export const CYCLE_GOALS = [
  { id: "lean_bulk",  label: "Lean Bulk",  icon: "📈", desc: "Modest caloric surplus, maximise lean tissue with minimal fat gain" },
  { id: "recomp",     label: "Recomp",     icon: "⚖️",  desc: "Maintain weight, lose fat and build muscle simultaneously" },
  { id: "cut",        label: "Cut",        icon: "🔪", desc: "Caloric deficit, preserve maximum muscle while reducing body fat" },
  { id: "strength",   label: "Strength",   icon: "💪", desc: "Performance focus — raw strength and power output gains" },
];

// ─── CYCLE TEMPLATES ─────────────────────────────────────────────────────────
export const CYCLE_TEMPLATES = [

  // ════════════════════════════════════════════════════════════════════
  // 1. ANAVAR ONLY
  // ════════════════════════════════════════════════════════════════════
  {
    id: "anavar_only",
    name: "Anavar Only",
    compound: "Oxandrolone (Anavar)",
    type: "oral",
    level: "Beginner",
    levelColor: "good",
    description: "Oral-only DHT-derived compound. No aromatisation. Ideal first cycle for assessing compound response. Strength, hardness, and nitrogen retention — not a mass builder.",
    keyBenefits: ["No aromatisation (no estrogen AI needed)", "Strength & muscle hardness", "No injections required", "Moderate suppression — recovery easier"],
    keyRisks: ["HDL suppression 20–40%", "Liver enzyme stress", "Mild HPTA suppression", "Joint dryness at higher doses"],
    aromatises: false,
    requiresAI: false,
    requiresProlactinControl: false,
    injectable: false,
    pctRequired: true,
    pctType: "light", // Nolvadex alone sufficient

    durations: [
      {
        weeks: 6,
        label: "6 Weeks — Standard",
        recommended: true,
        notes: "Ideal duration. Enough to assess response and see clear results without excessive liver strain.",
        compounds: [
          { name: "Anavar (Oxandrolone)", route: "oral", frequency: "daily" }
        ],
        weeklySchedule: [
          { week: 1, phase: "Foundation",     label: "Week 1",  notes: "Begin 20–30 mg/day split AM/PM. Strength gains begin around day 7–10. Start TUDCA + NAC immediately." },
          { week: 2, phase: "Foundation",     label: "Week 2",  notes: "Strength increases noticeable. Keep calories at modest surplus. Monitor for joint tightness." },
          { week: 3, phase: "Building",       label: "Week 3",  notes: "Full compound saturation. Muscle hardness and vascularity improvements visible. Protein 220g+ daily." },
          { week: 4, phase: "Building",       label: "Week 4",  notes: "Peak strength phase. Train with intensity — the compound is working. Consider mid-cycle bloodwork." },
          { week: 5, phase: "Peak",           label: "Week 5",  notes: "Maximum anabolic effect window. Prioritise sleep and nutrition — this is where gains are locked in." },
          { week: 6, phase: "Peak",           label: "Week 6",  notes: "Final week. Maintain intensity in training. Begin planning PCT — start 3–4 days after last dose." },
        ],
        dailyDoses: {
          lean_bulk:  { dose: "30 mg/day", split: "15mg AM / 15mg PM", calories: "+250–350 kcal surplus", protein: "220g+ per day",   carbs: "400–450g training days" },
          recomp:     { dose: "30 mg/day", split: "15mg AM / 15mg PM", calories: "Maintenance ± 100 kcal",  protein: "230g+ per day",   carbs: "350–400g training days" },
          cut:        { dose: "20–30 mg/day", split: "10–15mg AM / 10–15mg PM", calories: "−300–500 kcal deficit", protein: "240g+ per day", carbs: "250–300g training days" },
          strength:   { dose: "30–40 mg/day", split: "15–20mg AM / 15–20mg PM", calories: "+200–300 kcal surplus", protein: "220g+ per day", carbs: "420–480g training days" },
        },
      },
      {
        weeks: 8,
        label: "8 Weeks — Extended",
        recommended: false,
        notes: "Extended run. Liver strain increases — TUDCA mandatory. Only for those with clean 6-week response.",
        compounds: [
          { name: "Anavar (Oxandrolone)", route: "oral", frequency: "daily" }
        ],
        weeklySchedule: [
          { week: 1, phase: "Foundation", label: "Week 1", notes: "Begin 25–30 mg/day. Full organ support from day 1. TUDCA 500mg, NAC 600mg twice daily." },
          { week: 2, phase: "Foundation", label: "Week 2", notes: "Strength begins. Watch for any signs of liver stress (fatigue, upper right discomfort)." },
          { week: 3, phase: "Building",   label: "Week 3", notes: "Compound fully active. Muscle density and hardness visible in mirror." },
          { week: 4, phase: "Building",   label: "Week 4", notes: "Mid-cycle bloodwork recommended. Adjust support if ALT/AST elevated." },
          { week: 5, phase: "Peak",       label: "Week 5", notes: "Peak strength and performance window. Push training intensity." },
          { week: 6, phase: "Peak",       label: "Week 6", notes: "Maintain peak output. If bloodwork shows liver stress, consider ending here." },
          { week: 7, phase: "Finishing",  label: "Week 7", notes: "Begin tapering back training volume slightly. Liver under extended load." },
          { week: 8, phase: "Finishing",  label: "Week 8", notes: "Final week. Begin PCT 3–4 days after last dose. Continue organ support 4 weeks post-cycle." },
        ],
        dailyDoses: {
          lean_bulk:  { dose: "30–40 mg/day", split: "15–20mg AM / 15–20mg PM", calories: "+250–300 kcal surplus", protein: "225g+ per day", carbs: "420–460g training days" },
          recomp:     { dose: "30 mg/day",    split: "15mg AM / 15mg PM",        calories: "Maintenance ± 100 kcal",  protein: "235g+ per day", carbs: "360–400g training days" },
          cut:        { dose: "25–30 mg/day", split: "12–15mg AM / 12–15mg PM",  calories: "−300–400 kcal deficit",   protein: "245g+ per day", carbs: "260–300g training days" },
          strength:   { dose: "40 mg/day",    split: "20mg AM / 20mg PM",         calories: "+200–300 kcal surplus",   protein: "225g+ per day", carbs: "440–480g training days" },
        },
      },
    ],

    supportProtocol: {
      liver:      ["TUDCA 500mg/day", "NAC 600mg twice daily", "Milk Thistle 500mg/day"],
      cardio:     ["Omega-3 EPA+DHA 4g/day", "Citrus Bergamot 500mg/day (HDL support)"],
      estrogen:   [], // DHT-derived — no AI needed
      prolactin:  [], // Not required
      general:    ["Creatine Monohydrate 5g/day", "Vitamin D3 5,000 IU + K2 100mcg", "Zinc Picolinate 25–50mg/day", "Magnesium Glycinate 400mg at night"],
      monitoring: ["Blood pressure every 2–3 days (target <130/80)", "Mid-cycle bloodwork at week 4 (ALT, AST, HDL, Total Cholesterol)", "Watch for joint dryness — dose around training"],
    },

    pct: {
      startDaysAfterLastDose: 3,
      duration: "4 weeks",
      drugs: [
        { name: "Nolvadex (Tamoxifen)", wk1_2: "20–40 mg/day", wk3_4: "20 mg/day" },
      ],
      supplements: ["Ashwagandha KSM-66 600mg/day", "Zinc Picolinate 50mg/day", "Vitamin D3 5,000 IU", "DIM 200mg/day", "Omega-3 4g/day"],
      notes: "Anavar-only produces mild suppression. Nolvadex alone is sufficient for most. Run 4 weeks minimum. Bloodwork 4–6 weeks post-PCT to confirm LH/FSH recovery.",
    },

    bloodworkSchedule: [
      { label: "Pre-Cycle Baseline", timing: "1–2 weeks before first dose", markers: ["Total & Free Testosterone", "LH", "FSH", "Estradiol", "AST/ALT/GGT", "Full Lipid Panel", "Haematocrit", "Haemoglobin", "Prolactin", "PSA"] },
      { label: "Mid-Cycle Check",    timing: "Week 4",                       markers: ["AST/ALT", "GGT", "HDL/LDL", "Total Cholesterol", "Haematocrit"] },
      { label: "Post-PCT Check",     timing: "4–6 weeks after PCT completes", markers: ["Total & Free Testosterone", "LH", "FSH", "Estradiol", "AST/ALT", "Full Lipid Panel"] },
    ],
  },

  // ════════════════════════════════════════════════════════════════════
  // 2. TESTOSTERONE ENANTHATE + ANAVAR KICKSTART
  // ════════════════════════════════════════════════════════════════════
  {
    id: "test_e_anavar",
    name: "Test E + Anavar Kickstart",
    compound: "Testosterone Enanthate + Oxandrolone",
    type: "injectable + oral",
    level: "Intermediate",
    levelColor: "warn",
    description: "The classic intermediate cycle. Test E forms the anabolic base while Anavar kickstarts strength and lean gains before the testosterone blood levels fully stabilise. High-quality lean mass gains with controlled sides when managed properly.",
    keyBenefits: ["Powerful anabolic base (Test E)", "Faster early results via Anavar kickstart", "Lean, dry gains with proper E2 management", "Foundation for all future cycles"],
    keyRisks: ["Aromatises — E2 management required", "Full HPTA suppression", "Injections required (Mon/Thu minimum)", "Longer cycle = more commitment"],
    aromatises: true,
    requiresAI: true,
    requiresProlactinControl: false,
    injectable: true,
    pctRequired: true,
    pctType: "full",

    durations: [
      {
        weeks: 12,
        label: "12 Weeks — Standard",
        recommended: true,
        notes: "Optimal first injectable cycle. Long enough for full Test E benefits, short enough to manage. Anavar kickstart weeks 1–6.",
        compounds: [
          { name: "Testosterone Enanthate", route: "injection", frequency: "twice weekly (Mon/Thu)" },
          { name: "Anavar (Oxandrolone)",   route: "oral",      frequency: "daily (weeks 1–6 only)" },
          { name: "Anastrozole",            route: "oral",      frequency: "every other day" },
        ],
        weeklySchedule: [
          { week: 1,  phase: "Foundation",    label: "Wk 1",   notes: "Begin Test E 500mg/wk (250mg Mon + 250mg Thu). Start Anastrozole 0.5mg EOD immediately — do not wait for symptoms. Begin Anavar 30mg/day split AM/PM. All organ support from day 1." },
          { week: 2,  phase: "Foundation",    label: "Wk 2",   notes: "Anavar strength gains starting. Test E esters building in blood. Some water retention normal as E2 settles. Continue AI dose unchanged." },
          { week: 3,  phase: "Building",      label: "Wk 3",   notes: "Test E blood levels stabilising around week 3. Strength climbing noticeably. Anavar + Test E synergy hitting. Keep nutrition locked." },
          { week: 4,  phase: "Building",      label: "Wk 4",   notes: "Full anabolic environment building. Mid-cycle bloodwork optional here — check E2, liver, lipids. Adjust AI if needed." },
          { week: 5,  phase: "Peak Kickstart", label: "Wk 5",  notes: "Peak Anavar effect alongside stable Test E. Best strength week of the cycle. Train hard — this is the peak kickstart window." },
          { week: 6,  phase: "Peak Kickstart", label: "Wk 6",  notes: "Final week of Anavar. MANDATORY mid-cycle bloodwork this week — E2, ALT/AST, HDL, haematocrit, prolactin. Adjust AI and organ support based on results." },
          { week: 7,  phase: "Test E Peak",   label: "Wk 7",   notes: "Anavar ends. Test E carries forward. Some strength reduction normal after Anavar stops — not regression, just normalisation. Test E gains are real and sustained." },
          { week: 8,  phase: "Test E Peak",   label: "Wk 8",   notes: "Peak Test E anabolic window. Focus: progressive overload every session. Sleep 8–9 hours. Nutrition dialled in. This is where lean mass is built." },
          { week: 9,  phase: "Test E Peak",   label: "Wk 9",   notes: "Mass and strength continuing to build. Vascularity pronounced if diet clean. Keep AI at same dose unless bloodwork says otherwise." },
          { week: 10, phase: "Transition",    label: "Wk 10",  notes: "Continue Test E 500mg/wk. Begin switching AI from Anastrozole to Exemestane 12.5mg EOD for clean clearance ahead of PCT." },
          { week: 11, phase: "Transition",    label: "Wk 11",  notes: "Exemestane only now (switch complete by end of wk 10). Continue all support. Last injections this week or next depending on exact protocol." },
          { week: 12, phase: "Clearance",     label: "Wk 12",  notes: "Last Test E injections. Ester takes 14–16 days to clear. Continue Exemestane 12.5mg EOD through clearance window. Do not start PCT yet — wait for the ester to clear." },
        ],
        clearanceWeeks: { label: "Wks 13–14", notes: "Ester clearance window. Last injection was wk 12. Continue Exemestane 12.5mg EOD. Prepare PCT compounds. Bloodwork recommended at start of wk 15 before PCT." },
        pctStartNote: "Begin PCT approximately 14–16 days after last injection (end of clearance window).",
        dailyDoses: {
          lean_bulk: {
            testE: "500mg/week (250mg Mon + 250mg Thu)",
            anavar: "30–40mg/day wks 1–6 (15–20mg AM / 15–20mg PM)",
            ai: "Anastrozole 0.5mg EOD → switch to Exemestane 12.5mg EOD at wk 10",
            calories: "+250–350 kcal surplus",
            protein: "220–250g/day",
            carbs: "420–480g training days / 300–360g rest days",
          },
          recomp: {
            testE: "500mg/week (250mg Mon + 250mg Thu)",
            anavar: "30mg/day wks 1–6 (15mg AM / 15mg PM)",
            ai: "Anastrozole 0.5mg EOD → switch to Exemestane 12.5mg EOD at wk 10",
            calories: "Maintenance ± 100 kcal",
            protein: "240g+/day",
            carbs: "380–420g training days / 250–300g rest days",
          },
          cut: {
            testE: "400–500mg/week",
            anavar: "30mg/day wks 1–6 (preserves muscle in deficit)",
            ai: "Anastrozole 0.5mg EOD → Exemestane 12.5mg EOD at wk 10",
            calories: "−300–500 kcal deficit",
            protein: "250g+/day",
            carbs: "280–320g training days / 180–220g rest days",
          },
          strength: {
            testE: "500mg/week",
            anavar: "30–50mg/day wks 1–6 (higher end for strength focus)",
            ai: "Anastrozole 0.5mg EOD → Exemestane 12.5mg EOD at wk 10",
            calories: "+300–400 kcal surplus",
            protein: "225g+/day",
            carbs: "460–520g training days",
          },
        },
      },
      {
        weeks: 16,
        label: "16 Weeks — Extended",
        recommended: false,
        notes: "Extended intermediate cycle. More time at peak blood levels. Only for those who have run a 12-week cycle with clean bloodwork.",
        compounds: [
          { name: "Testosterone Enanthate", route: "injection", frequency: "twice weekly (Mon/Thu) or EOD" },
          { name: "Anavar (Oxandrolone)",   route: "oral",      frequency: "daily (weeks 1–6 only)" },
          { name: "Anastrozole / Exemestane", route: "oral",    frequency: "every other day" },
        ],
        weeklySchedule: [
          { week: 1,  phase: "Foundation",    label: "Wk 1",    notes: "Test E 500mg/wk + Anavar 30mg/day. Full organ support. AI from day 1. Same protocol as 12-week start." },
          { week: 2,  phase: "Foundation",    label: "Wk 2",    notes: "Anavar working. Test E building. Monitor for E2 symptoms — nipple sensitivity, excessive water." },
          { week: 3,  phase: "Building",      label: "Wk 3",    notes: "Blood levels stable. Anavar + Test E synergy." },
          { week: 4,  phase: "Building",      label: "Wk 4",    notes: "Strength peak of kickstart phase. Bloodwork optional." },
          { week: 5,  phase: "Peak Kickstart", label: "Wk 5",   notes: "Peak Anavar. Best performance window of kickstart." },
          { week: 6,  phase: "Peak Kickstart", label: "Wk 6",   notes: "Last Anavar week. Mandatory bloodwork — E2, liver, lipids." },
          { week: 7,  phase: "Test E Peak",   label: "Wk 7",    notes: "Anavar ends. Test E steady state. Gains sustained." },
          { week: 8,  phase: "Test E Peak",   label: "Wk 8",    notes: "Mid-cycle bloodwork recommended (E2, haematocrit, lipids)." },
          { week: 9,  phase: "Test E Peak",   label: "Wk 9",    notes: "Peak accumulation phase. Max training intensity." },
          { week: 10, phase: "Test E Peak",   label: "Wk 10",   notes: "Continued mass building. Keep nutrition tight — this extended window is the entire point." },
          { week: 11, phase: "Test E Peak",   label: "Wk 11",   notes: "Late-cycle strength and mass gains continue." },
          { week: 12, phase: "Test E Peak",   label: "Wk 12",   notes: "Consider optional second Anavar pulse (6-week bridge): 20–30mg if liver enzyme bloodwork is clean. Many choose Test E only." },
          { week: 13, phase: "Transition",    label: "Wk 13",   notes: "Switch AI to Exemestane 12.5mg EOD for clean PCT runway." },
          { week: 14, phase: "Transition",    label: "Wk 14",   notes: "Continue Test E 500mg/wk. Exemestane only." },
          { week: 15, phase: "Clearance",     label: "Wk 15",   notes: "Last Test E injections. Ester clearance begins." },
          { week: 16, phase: "Clearance",     label: "Wk 16",   notes: "Continue Exemestane through clearance. No new injections. PCT begins 14–16 days after last pin." },
        ],
        clearanceWeeks: { label: "Wks 17–18", notes: "16-day ester clearance. Continue Exemestane. Bloodwork at start of PCT." },
        pctStartNote: "Begin PCT approximately 14–16 days after last injection.",
        dailyDoses: {
          lean_bulk: {
            testE: "500mg/week",
            anavar: "30–40mg/day wks 1–6",
            ai: "Anastrozole 0.5mg EOD → Exemestane 12.5mg EOD at wk 13",
            calories: "+250–350 kcal surplus",
            protein: "225–255g/day",
            carbs: "440–500g training days",
          },
          recomp: {
            testE: "500mg/week",
            anavar: "30mg/day wks 1–6",
            ai: "Anastrozole 0.5mg EOD → Exemestane at wk 13",
            calories: "Maintenance ± 100 kcal",
            protein: "245g+/day",
            carbs: "380–420g training days",
          },
          cut: {
            testE: "400–500mg/week",
            anavar: "30mg/day wks 1–6",
            ai: "Anastrozole 0.5mg EOD → Exemestane at wk 13",
            calories: "−300–400 kcal deficit",
            protein: "255g+/day",
            carbs: "280–320g training days",
          },
          strength: {
            testE: "500mg/week",
            anavar: "40–50mg/day wks 1–6",
            ai: "Anastrozole 0.5mg EOD → Exemestane at wk 13",
            calories: "+300–400 kcal",
            protein: "225g+/day",
            carbs: "480–540g training days",
          },
        },
      },
    ],

    supportProtocol: {
      liver:      ["TUDCA 500mg/day (esp. during Anavar weeks)", "NAC 600mg twice daily", "Milk Thistle 500mg/day"],
      cardio:     ["Omega-3 EPA+DHA 4g/day", "CoQ10 200–400mg/day", "Hawthorn Berry 500–1000mg/day", "Citrus Bergamot 500mg/day"],
      estrogen:   ["Anastrozole 0.5mg EOD (switch to Exemestane 12.5mg EOD at wk 10/13 for clean AI clearance)", "DIM 200–400mg/day", "Calcium D-Glucarate 500mg/day"],
      prolactin:  ["P5P 50–100mg/day (preventive on Test-only)", "Zinc Picolinate 25–50mg/day"],
      hcg:        ["Optional: hCG 250 IU twice weekly throughout cycle (prevents testicular atrophy, aids PCT recovery)"],
      general:    ["Creatine Monohydrate 5g/day", "Vitamin D3 5,000 IU + K2 100mcg/day", "Magnesium Glycinate 400mg/night", "Zinc Picolinate 25–50mg/day"],
      monitoring: [
        "Blood pressure every 2–3 days (target <130/80)",
        "Haematocrit monitoring — above 50% → therapeutic blood donation",
        "Mandatory mid-cycle bloodwork wk 6 — E2, AST/ALT, HDL, haematocrit, prolactin",
        "Post-clearance bloodwork before PCT start",
      ],
    },

    estrogenManagement: {
      targetE2: "20–40 pg/mL",
      aiChoice: "Anastrozole 0.5mg EOD (start immediately with first injection)",
      pctTransition: "Switch to Exemestane 12.5mg EOD at wks 10–13 to allow clean AI clearance before PCT",
      highE2Signs: ["Water retention", "Sensitive nipples", "Mood swings", "Soft muscle look"],
      lowE2Signs: ["Dry / painful joints", "Low libido", "Depression / fatigue", "Cognitive fog"],
      gynoProtocol: "If lump under nipple: immediately add Nolvadex 20mg/day + consider Raloxifene 60mg/day for existing tissue",
    },

    injectionProtocol: {
      frequency: "Twice weekly (Monday + Thursday) OR every other day (EOD preferred for E2 stability)",
      preferredFrequency: "EOD",
      preferredFrequencyNote: "EOD injections at same weekly total dose produce smaller peaks, less aromatisation per spike, and more stable E2. Preferred if you are an aromatiser or sensitive to estrogen.",
      sites: ["Glutes (ventrogluteal preferred)", "Vastus lateralis (outer quad)", "Deltoid (small volumes only)"],
      needleSize: "23–25g × 1–1.5 inch for glutes/quads",
      technique: "Draw with 18–21g, inject with 23–25g. Warm vial in hand for 1–2 minutes. Aspirate is optional. Slow injection (30–60 seconds). Rotate sites every injection.",
    },

    pct: {
      startDaysAfterLastDose: 14,
      duration: "4–6 weeks",
      drugs: [
        { name: "Nolvadex (Tamoxifen)", wk1_2: "40 mg/day", wk3_4: "20 mg/day", wk5_6: "10–20 mg/day (optional extension)" },
        { name: "Clomid (Clomiphene)", wk1_2: "50 mg/day", wk3_4: "25 mg/day", wk5_6: "— discontinue" },
      ],
      hcgOption: "Pre-PCT blast: hCG 500–1000 IU daily for 10 days before SERMs begin. Do NOT use hCG during PCT itself.",
      supplements: ["Ashwagandha KSM-66 600mg/day", "Zinc Picolinate 50mg/day", "Vitamin D3 5,000 IU + K2", "Magnesium Glycinate 400mg/night", "DIM 200mg/day", "TUDCA 500mg + NAC 600mg (if Anavar was used)", "Omega-3 4g/day"],
      notes: "Full SERM PCT required after Test E cycle. Clomid for aggressive first 2 weeks (LH/FSH stimulation), then Nolvadex taper. Watch for Clomid side effects: vision disturbances, mood instability. Bloodwork 4–6 weeks post-PCT.",
    },

    bloodworkSchedule: [
      { label: "Pre-Cycle Baseline", timing: "1–2 weeks before first injection", markers: ["Total & Free Testosterone", "LH", "FSH", "Estradiol (E2)", "AST/ALT/GGT", "Full Lipid Panel (HDL, LDL, Triglycerides)", "Haematocrit & Haemoglobin", "PSA", "Prolactin", "SHBG", "Kidney Function (creatinine, eGFR, BUN)"] },
      { label: "Mid-Cycle Check",    timing: "Week 6",                           markers: ["Estradiol (E2)", "AST/ALT", "GGT", "HDL/LDL", "Total Cholesterol", "Haematocrit", "Prolactin"] },
      { label: "Pre-PCT Check",      timing: "Start of PCT (after clearance)",   markers: ["Total Testosterone", "LH", "FSH", "Estradiol"] },
      { label: "Post-PCT Check",     timing: "4–6 weeks after PCT completes",    markers: ["Total & Free Testosterone", "LH", "FSH", "Estradiol", "AST/ALT", "Full Lipid Panel", "Haematocrit"] },
    ],
  },

  // ════════════════════════════════════════════════════════════════════
  // 3. TESTOSTERONE ENANTHATE SOLO
  // ════════════════════════════════════════════════════════════════════
  {
    id: "test_e_solo",
    name: "Test E Solo",
    compound: "Testosterone Enanthate",
    type: "injectable",
    level: "Intermediate",
    levelColor: "warn",
    description: "Clean injectable testosterone cycle with no oral compounds. The community gold standard first injectable run. Establishes your body's response to testosterone before adding complexity. Full HPTA suppression — proper PCT essential.",
    keyBenefits: ["Clean baseline for future cycles", "No additional liver stress (no orals)", "Steady anabolic environment", "Easier to identify side-effect causes"],
    keyRisks: ["Aromatises — E2 management required", "Full HPTA suppression", "Injections required", "Slower initial gains vs kickstart"],
    aromatises: true,
    requiresAI: true,
    requiresProlactinControl: false,
    injectable: true,
    pctRequired: true,
    pctType: "full",

    durations: [
      {
        weeks: 12,
        label: "12 Weeks — Standard",
        recommended: true,
        notes: "Standard first injectable cycle. Enough time for full Test E benefits to manifest. 12 weeks of clean testosterone.",
        compounds: [
          { name: "Testosterone Enanthate", route: "injection", frequency: "twice weekly (Mon/Thu)" },
          { name: "Anastrozole",            route: "oral",      frequency: "every other day" },
        ],
        weeklySchedule: [
          { week: 1,  phase: "Foundation",  label: "Wk 1",  notes: "First injections. 250mg Monday, 250mg Thursday = 500mg/week. Start Anastrozole 0.5mg EOD immediately. Begin all organ support. Blood levels of Test E take 3–4 weeks to fully stabilise." },
          { week: 2,  phase: "Foundation",  label: "Wk 2",  notes: "Some water retention as E2 settles. Keep AI at same dose. Watch for high E2 signs: nipple sensitivity, bloat. Strength not yet significantly elevated — this is normal." },
          { week: 3,  phase: "Building",    label: "Wk 3",  notes: "Blood levels stabilising. Strength begins climbing. Libido improving. The anabolic environment is building — stay consistent with training and food." },
          { week: 4,  phase: "Building",    label: "Wk 4",  notes: "Noticeable strength and muscle fullness. Vascularity improving. Keep nutrition dialled. Optional bloodwork (E2, ALT/AST check)." },
          { week: 5,  phase: "Building",    label: "Wk 5",  notes: "Full anabolic environment. Progressive overload is key — push heavier each week. This phase is where lean mass is built." },
          { week: 6,  phase: "Peak",        label: "Wk 6",  notes: "MANDATORY mid-cycle bloodwork: E2, AST/ALT, HDL, haematocrit, prolactin. Adjust AI if needed. This is the most important intervention point of the cycle." },
          { week: 7,  phase: "Peak",        label: "Wk 7",  notes: "Post-bloodwork: AI dose adjusted if needed. Continue at peak output. Training, sleep, and food are the limiting factors now — not the compound." },
          { week: 8,  phase: "Peak",        label: "Wk 8",  notes: "Maximum accumulation window. Best weeks for lean mass gains. High protein, high carbs around training, adequate sleep." },
          { week: 9,  phase: "Peak",        label: "Wk 9",  notes: "Strength and muscle fullness at peak. Conditioning improving. Keep body fat in check — a clean bulk preserves gains post-cycle." },
          { week: 10, phase: "Transition",  label: "Wk 10", notes: "Begin switching AI: Anastrozole → Exemestane 12.5mg EOD. This allows the AI to clear cleanly before PCT SERMs are introduced." },
          { week: 11, phase: "Transition",  label: "Wk 11", notes: "Exemestane only. Last week or two of injections coming. Continue all support supplementation." },
          { week: 12, phase: "Clearance",   label: "Wk 12", notes: "Last Test E injections. Begin 14–16 day ester clearance. Continue Exemestane 12.5mg EOD through the clearance window." },
        ],
        clearanceWeeks: { label: "Wks 13–14", notes: "Ester clearance. Last injection was wk 12. Continue Exemestane 12.5mg EOD. Bloodwork optional at start of wk 15. Prepare Nolvadex and Clomid." },
        pctStartNote: "Begin PCT approximately 14–16 days after last injection.",
        dailyDoses: {
          lean_bulk: {
            testE: "500mg/week (250mg Mon + 250mg Thu)",
            ai: "Anastrozole 0.5mg EOD → Exemestane 12.5mg EOD at wk 10",
            calories: "+250–350 kcal surplus",
            protein: "220–245g/day",
            carbs: "420–460g training days / 300–340g rest days",
          },
          recomp: {
            testE: "400–500mg/week",
            ai: "Anastrozole 0.5mg EOD → Exemestane 12.5mg EOD at wk 10",
            calories: "Maintenance ± 100 kcal",
            protein: "235–250g/day",
            carbs: "380–420g training days / 240–280g rest days",
          },
          cut: {
            testE: "400–500mg/week (muscle preservation in deficit)",
            ai: "Anastrozole 0.5mg EOD → Exemestane 12.5mg EOD at wk 10",
            calories: "−300–500 kcal deficit",
            protein: "250g+/day",
            carbs: "270–310g training days / 160–200g rest days",
          },
          strength: {
            testE: "500–750mg/week (higher end for experienced users)",
            ai: "Anastrozole 0.5mg EOD (may need increase at higher doses) → Exemestane at wk 10",
            calories: "+300–400 kcal surplus",
            protein: "225g+/day",
            carbs: "460–520g training days",
          },
        },
      },
      {
        weeks: 10,
        label: "10 Weeks — Shorter Run",
        recommended: false,
        notes: "Shorter cycle. Less time at peak but useful when timeline is constrained. Test E needs ~3 weeks to stabilise, so effective window is wks 4–10.",
        compounds: [
          { name: "Testosterone Enanthate", route: "injection", frequency: "twice weekly (Mon/Thu)" },
          { name: "Anastrozole",            route: "oral",      frequency: "every other day" },
        ],
        weeklySchedule: [
          { week: 1,  phase: "Foundation", label: "Wk 1",  notes: "Begin 500mg/wk Test E. AI from day 1. All organ support." },
          { week: 2,  phase: "Foundation", label: "Wk 2",  notes: "Blood levels building. Some initial water retention. AI maintaining E2 control." },
          { week: 3,  phase: "Building",   label: "Wk 3",  notes: "Levels stabilising. Strength gaining. Anabolic environment activating." },
          { week: 4,  phase: "Building",   label: "Wk 4",  notes: "Full effect now. Push training intensity. Bloodwork optional." },
          { week: 5,  phase: "Peak",       label: "Wk 5",  notes: "MANDATORY bloodwork — E2, liver, haematocrit. Adjust AI." },
          { week: 6,  phase: "Peak",       label: "Wk 6",  notes: "Peak anabolic environment. Max training output. High nutrition." },
          { week: 7,  phase: "Peak",       label: "Wk 7",  notes: "Continued lean mass gains. Strength ceiling." },
          { week: 8,  phase: "Transition", label: "Wk 8",  notes: "Switch AI to Exemestane 12.5mg EOD for PCT runway." },
          { week: 9,  phase: "Transition", label: "Wk 9",  notes: "Exemestane only. Last injections coming." },
          { week: 10, phase: "Clearance",  label: "Wk 10", notes: "Last Test E injections. Begin 14–16 day clearance window." },
        ],
        clearanceWeeks: { label: "Wks 11–12", notes: "Ester clearance. Continue Exemestane. PCT begins at end of clearance." },
        pctStartNote: "Begin PCT 14–16 days after last injection.",
        dailyDoses: {
          lean_bulk: { testE: "500mg/week", ai: "Anastrozole 0.5mg EOD → Exemestane wk 8", calories: "+250–300 kcal", protein: "220g+/day", carbs: "400–450g training days" },
          recomp:    { testE: "400–500mg/week", ai: "Anastrozole 0.5mg EOD → Exemestane wk 8", calories: "Maintenance", protein: "235g+/day", carbs: "360–400g training days" },
          cut:       { testE: "400mg/week", ai: "Anastrozole 0.5mg EOD → Exemestane wk 8", calories: "−300–400 kcal", protein: "250g+/day", carbs: "260–300g training days" },
          strength:  { testE: "500mg/week", ai: "Anastrozole 0.5mg EOD → Exemestane wk 8", calories: "+300 kcal", protein: "220g+/day", carbs: "440–480g training days" },
        },
      },
    ],

    supportProtocol: {
      liver:      ["TUDCA 500mg/day (optional — no orals — but good practice)", "NAC 600mg/day (single dose)", "Omega-3 for cardiovascular protection"],
      cardio:     ["Omega-3 EPA+DHA 4g/day", "CoQ10 200–400mg/day", "Hawthorn Berry 500–1000mg/day", "Citrus Bergamot 500mg/day"],
      estrogen:   ["Anastrozole 0.5mg EOD (start with first injection) → switch to Exemestane 12.5mg EOD for PCT runway", "DIM 200mg/day", "Calcium D-Glucarate 500mg/day"],
      prolactin:  ["P5P 50–100mg/day", "Zinc Picolinate 25–50mg/day", "Mucuna Pruriens 400mg/day (optional)"],
      hcg:        ["Recommended: hCG 250 IU twice weekly throughout cycle (maintains testicular size, aids recovery)"],
      general:    ["Creatine Monohydrate 5g/day", "Vitamin D3 5,000 IU + K2 100mcg", "Magnesium Glycinate 400mg/night"],
      monitoring: ["Blood pressure every 2–3 days", "Haematocrit < 50% — donate blood if exceeded", "Mandatory mid-cycle bloodwork wk 5–6", "Home BP cuff essential"],
    },

    estrogenManagement: {
      targetE2: "20–40 pg/mL",
      aiChoice: "Anastrozole 0.5mg EOD (from first injection)",
      pctTransition: "Switch to Exemestane 12.5mg EOD at wk 10 (12-week) or wk 8 (10-week)",
      highE2Signs: ["Water retention", "Sensitive nipples", "Mood swings", "Fat gain around chest/hips"],
      lowE2Signs: ["Dry joints", "Low libido", "Depression", "Cognitive fog"],
      gynoProtocol: "Lump under nipple: add Nolvadex 20mg/day immediately; consider Raloxifene 60mg/day for existing tissue",
    },

    injectionProtocol: {
      frequency: "Twice weekly (Monday + Thursday) OR every other day (EOD — preferred for E2 stability)",
      preferredFrequency: "EOD",
      preferredFrequencyNote: "EOD reduces peak-to-trough variation, reduces per-spike aromatisation, and produces more stable E2 levels. Especially recommended if sensitive to estrogen fluctuations.",
      sites: ["Glutes (ventrogluteal preferred)", "Vastus lateralis (outer quad)", "Deltoid (small volumes)"],
      needleSize: "23–25g × 1–1.5 inch",
      technique: "Warm vial, slow injection (30–60 seconds), aspirate optional, rotate sites every injection.",
    },

    pct: {
      startDaysAfterLastDose: 14,
      duration: "4–6 weeks",
      drugs: [
        { name: "Nolvadex (Tamoxifen)", wk1_2: "40 mg/day", wk3_4: "20 mg/day", wk5_6: "10–20 mg/day (optional extension)" },
        { name: "Clomid (Clomiphene)", wk1_2: "50 mg/day", wk3_4: "25 mg/day", wk5_6: "— discontinue" },
      ],
      hcgOption: "Pre-PCT blast: hCG 500–1000 IU daily for 10 days before SERMs begin.",
      supplements: ["Ashwagandha KSM-66 600mg/day", "Zinc Picolinate 50mg/day", "Vitamin D3 5,000 IU + K2", "Magnesium Glycinate 400mg/night", "DIM 200mg/day", "Omega-3 4g/day"],
      notes: "Full SERM PCT. Clomid wks 1–2 for aggressive LH/FSH stimulation, Nolvadex taper through wks 3–4 (or 3–6). Watch for Clomid side effects: vision floaters, mood swings. Post-PCT bloodwork at wk 4–6 after completion.",
    },

    bloodworkSchedule: [
      { label: "Pre-Cycle Baseline", timing: "1–2 weeks before first injection", markers: ["Total & Free Testosterone", "LH", "FSH", "Estradiol (E2)", "AST/ALT/GGT", "Full Lipid Panel", "Haematocrit & Haemoglobin", "PSA", "Prolactin", "SHBG", "Kidney Function"] },
      { label: "Mid-Cycle Check",    timing: "Week 5–6",                         markers: ["Estradiol (E2)", "AST/ALT", "HDL/LDL", "Haematocrit", "Prolactin", "Total Cholesterol"] },
      { label: "Pre-PCT Check",      timing: "Before PCT start (after clearance)", markers: ["Total Testosterone", "LH", "FSH", "Estradiol"] },
      { label: "Post-PCT Check",     timing: "4–6 weeks after PCT completes",    markers: ["Total & Free Testosterone", "LH", "FSH", "Estradiol", "AST/ALT", "Full Lipid Panel", "Haematocrit"] },
    ],
  },
];

// ─── PEPTIDE STACKS ──────────────────────────────────────────────────────────
export const PEPTIDE_STACKS = [
  {
    id: "wolverine",
    name: "Wolverine Stack",
    subtitle: "Tissue Repair",
    icon: "🔧",
    compounds: [
      {
        name: "BPC-157",
        fullName: "Body Protection Compound 157",
        dose: "250–500 mcg/day",
        timing: "Morning — fasted or fed. Inject near site of injury if any, or systemically in lower abdomen.",
        route: "SubQ injection (insulin syringe 29–31G)",
        effects: "Accelerates tendon, ligament, and muscle tissue repair. Increases angiogenesis to damaged tissue. Reduces inflammation. Protects gut lining. Systemic repair signal.",
        cycleLength: "Full cycle duration. Can extend into rest period.",
        ukCostPerMonth: "£20–35",
      },
      {
        name: "TB-500",
        fullName: "Thymosin Beta-4 fragment",
        dose: "2.0–2.5 mg twice weekly (Mon/Thu)",
        timing: "Any time, independent of meals.",
        route: "SubQ injection",
        effects: "Systemic tissue repair. Promotes actin upregulation for cell migration. Reduces inflammation across the body. Improves flexibility and range of motion. Pairs synergistically with BPC-157 — BPC targets local repair, TB-500 delivers systemic signal.",
        cycleLength: "Full cycle duration.",
        ukCostPerMonth: "£20–30",
      },
    ],
    totalUKCost: "£40–65/month",
    primaryBenefit: "On DHT-derived compounds (Anavar): counteracts joint/connective tissue stress. On Test cycles: accelerates between-session recovery and protects joints from heavy training loads.",
    whyRun: "Anavar (DHT-derived) can stress joints and connective tissue at higher volumes. BPC-157 + TB-500 specifically counteracts this risk and significantly accelerates recovery.",
  },
  {
    id: "gh_secretagogue",
    name: "GH Secretagogue Stack",
    subtitle: "Recovery & Sleep",
    icon: "🌙",
    compounds: [
      {
        name: "CJC-1295 (No DAC)",
        fullName: "GHRH Analogue",
        dose: "100–300 mcg per injection",
        timing: "30–60 min before bed, fasted (last meal 2–3 hrs prior). Fasted state maximises GH pulse.",
        route: "SubQ injection — combine in one syringe with Ipamorelin.",
        effects: "Stimulates pituitary GH release by mimicking GHRH. Short half-life (~30 min) means pulsatile release that mirrors natural GH. Raises IGF-1 — drives muscle protein synthesis, fat metabolism, recovery.",
        cycleLength: "8–12 weeks on, 4-week break.",
        ukCostPerMonth: "£20–35",
      },
      {
        name: "Ipamorelin",
        fullName: "GHRP — selective ghrelin receptor agonist",
        dose: "200–300 mcg per injection",
        timing: "Same injection as CJC-1295 — combine in one syringe. Pre-bed, fasted.",
        route: "SubQ injection — same syringe as CJC-1295.",
        effects: "Amplifies GH pulse triggered by CJC-1295 via different receptor (GHSR). Most selective GHRP — no meaningful cortisol or prolactin elevation (unlike GHRP-2 or GHRP-6). Primary effects: deeper slow-wave sleep, faster recovery, improved body composition over time.",
        cycleLength: "8–12 weeks on, 4-week break.",
        ukCostPerMonth: "£20–35",
      },
    ],
    totalUKCost: "£40–70/month",
    primaryBenefit: "Deeper slow-wave sleep → higher nocturnal GH pulse → greater overnight muscle protein synthesis. Faster between-session recovery. Improved body composition.",
    whyRun: "Muscle is built during sleep, not during training. CJC + Ipamorelin amplifies the natural GH pulse — better slow-wave sleep = greater nocturnal MPS.",
    importantNote: "Last meal must be 2–3 hours before injection. Insulin spike blunts GH pulse. Inject 30 min before sleep.",
  },
];

// ─── ESTROGEN MANAGEMENT REFERENCE ───────────────────────────────────────────
export const ESTROGEN_MANAGEMENT = {
  targetRange: "20–40 pg/mL (pmol/L: 73–147)",
  aiOptions: [
    { name: "Anastrozole (Arimidex)", dose: "0.5 mg every other day", type: "Non-steroidal AI", note: "Most widely available. Can cause rebound if stopped abruptly. Standard starting choice." },
    { name: "Exemestane (Aromasin)", dose: "12.5–25 mg every other day", type: "Steroidal AI", note: "No rebound effect. Preferred for cycling off — use in transition weeks before PCT. Mildly androgenic." },
    { name: "Letrozole", dose: "0.5–1.25 mg EOD", type: "Non-steroidal AI (potent)", note: "Most potent AI. Used for emergency high E2 or existing gyno. Too aggressive for routine use." },
  ],
  naturalSupport: [
    { name: "DIM (Diindolylmethane)", dose: "200–400 mg/day", note: "Shifts E2 metabolism toward less potent metabolites" },
    { name: "Calcium D-Glucarate", dose: "500–1000 mg/day", note: "Supports liver clearance of excess oestrogen" },
    { name: "Resveratrol", dose: "500 mg/day", note: "Mild natural aromatase inhibitor" },
  ],
  scenarios: [
    { scenario: "No symptoms, E2 not yet tested (first weeks)", action: "Begin Anastrozole 0.5mg EOD as preventive measure" },
    { scenario: "E2 confirmed in range (20–40 pg/mL) via bloodwork", action: "Maintain current AI dose; retest every 4–6 weeks" },
    { scenario: "High E2: water retention, sensitive nipples, mood swings", action: "Increase AI dose; retest in 2 weeks" },
    { scenario: "Low E2: dry joints, low libido, depression", action: "Reduce or pause AI; retest" },
    { scenario: "Gynecomastia onset (lump under nipple)", action: "Immediately add Nolvadex 20mg/day; consider Raloxifene 60mg/day for existing tissue" },
  ],
  keyPrinciple: "Never dose an AI based on symptoms alone — bloodwork tells you where E2 actually is. Many symptoms of high E2 and low E2 overlap. Only a blood panel gives you the number. Manage by data.",
};

// ─── BLOODWORK PROVIDERS (UK) ─────────────────────────────────────────────────
export const BLOODWORK_PROVIDERS_UK = [
  { name: "Medichecks", url: "medichecks.com", note: "Comprehensive private panels, home finger-prick or phlebotomist. 'Sports Hormone Check' panel covers most markers." },
  { name: "Blue Horizon Medicals", url: "bluehorizonmedicals.co.uk", note: "Similar range, competitive pricing." },
  { name: "GP (NHS)", url: null, note: "Will test some markers (testosterone, liver enzymes, lipids) but may not test E2 or prolactin without specific referral." },
  { name: "Private endocrinologist", url: null, note: "Most comprehensive option for ongoing management." },
];
