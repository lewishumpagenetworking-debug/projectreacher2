// skin-data.js — Skin Optimization protocol data from Looks Science course

export const CORE_ROUTINE = {
  morning: [
    { step: 1, name: "Cleanse", detail: "Gentle, non-stripping cleanser" },
    { step: 2, name: "Targeted Treatment", detail: "One active: benzoyl peroxide 2.5–5% OR azelaic acid (not both)" },
    { step: 3, name: "Moisturize", detail: "Non-comedogenic: ceramides, glycerin, petrolatum, dimethicone, or HA" },
    { step: 4, name: "SPF", detail: "Broad-spectrum SPF 30+ — daily, non-negotiable" }
  ],
  evening: [
    { step: 1, name: "Cleanse", detail: "Remove sunscreen and debris" },
    { step: 2, name: "Primary Active", detail: "Topical retinoid preferred (adapalene or tretinoin) — one active only" },
    { step: 3, name: "Moisturize", detail: "Sandwich method: thin layer before retinoid, then again after" }
  ],
  rules: [
    "Introduce one new active every 2–3 weeks — never layer multiple new actives",
    "Start irritating actives (retinoids, BP) 2–3 nights per week before building to nightly",
    "Track with photos every 4 weeks; judge acne routines at 8–12 weeks minimum",
    "Do NOT use: abrasive scrubs, essential oils, frequent high-strength peels, acids + retinoid same night"
  ],
  fundamentals: [
    { title: "Intact Barrier", desc: "Avoid over-stripping; support with ceramides and occlusives" },
    { title: "Controlled Inflammation", desc: "Targeted actives — not broad, aggressive routines" },
    { title: "Appropriate Hydration", desc: "Humectants + occlusives matched to skin type" },
    { title: "UV Protection", desc: "SPF 30+ daily — the highest-evidence anti-aging intervention" }
  ]
};

export const ACNE_FRAMEWORK = {
  processes: [
    { name: "Excess sebum", icon: "💧" },
    { name: "Abnormal follicular plugging", icon: "🔒" },
    { name: "C. acnes activity", icon: "🦠" },
    { name: "Inflammation", icon: "🔥" }
  ],
  patterns: [
    { type: "Comedonal", desc: "Blackheads, whiteheads — blocked follicles" },
    { type: "Inflammatory", desc: "Red papules, pustules — active C. acnes response" },
    { type: "Nodular / Cystic", desc: "Deep, painful — risk of scarring" },
    { type: "Hormonal", desc: "Jawline / lower face, cycle-related, persistent in adult women" },
    { type: "Folliculitis (look-alike)", desc: "Uniform pustules, often on forehead or body — not standard acne" }
  ],
  treatments: [
    {
      type: "Comedonal baseline",
      rx: "Adapalene 0.1% — pea-sized for entire zone, 2–3×/week building to nightly"
    },
    {
      type: "Inflammatory baseline",
      rx: "Benzoyl peroxide 2.5–5% AM + adapalene PM"
    },
    {
      type: "Sensitive / pigment-prone",
      rx: "Azelaic acid 10% OTC or 15–20% Rx — once daily building to twice daily"
    }
  ],
  escalationLadder: [
    { weeks: "0–4", action: "Establish routine — cleanse, one active, moisturize, SPF" },
    { weeks: "4–12", action: "Improve adherence; troubleshoot tolerability; don't add more actives prematurely" },
    { weeks: "12", action: "Reassess — if limited improvement, consider escalation or Rx referral" }
  ],
  failureModes: [
    "Starting too many actives at once",
    "Using antibiotics without pairing benzoyl peroxide (resistance risk)",
    "Spot-treating only — treat the full acne-prone zone"
  ]
};

export const RETINOID_LADDER = [
  {
    tier: 1,
    name: "Adapalene 0.1%",
    rx: false,
    notes: "OTC, photostable, lowest irritation. Best first retinoid.",
    evidence: "Comedonal and inflammatory acne"
  },
  {
    tier: 2,
    name: "Tretinoin 0.025–0.05%",
    rx: true,
    notes: "Gold standard for photoaging. 48-week RCT: 0.025% and 0.1% similar photoaging improvement; 0.1% more irritating.",
    evidence: "Photoaging + acne; strongest anti-aging evidence of all retinoids"
  },
  {
    tier: 3,
    name: "Tazarotene / Trifarotene",
    rx: true,
    notes: "More potent; often reserved for specific indications",
    evidence: "Acne, psoriasis, photoaging"
  },
  {
    tier: 4,
    name: "Retinol / Retinaldehyde",
    rx: false,
    notes: "Cosmetic grade — less predictable, weaker effect than prescription retinoids",
    evidence: "Mild photoaging; OTC anti-aging"
  }
];

export const RETINOID_APPLICATION = {
  timing: "Night only — completely dry skin before applying",
  amount: "Pea-sized amount for entire face",
  startSchedule: "2×/week for 2–4 weeks, then build toward nightly",
  combos: [
    "Retinoid PM + SPF AM — the core photoaging duo",
    "Benzoyl peroxide AM + adapalene PM — standard acne combo",
    "Azelaic acid AM + retinoid PM — pigment + acne/aging"
  ],
  avoid: [
    "Pregnancy — retinoids are contraindicated",
    "Waxing over retinoid-treated skin — removes superficial skin"
  ]
};

export const PIGMENTATION = {
  types: [
    { name: "PIH", full: "Post-Inflammatory Hyperpigmentation", color: "Brown or gray", cause: "Melanin deposit after acne or injury" },
    { name: "PIE", full: "Post-Inflammatory Erythema", color: "Red or purple", cause: "Persistent vascular changes after inflammation" },
    { name: "Melasma", full: "Melasma", color: "Brown, often bilateral", cause: "UV + hormonal influence; broader patches" }
  ],
  treatments: [
    { agent: "SPF 30+ daily", evidence: "Foundational — prevents worsening of all pigment types" },
    { agent: "Tinted sunscreen (iron oxides)", evidence: "Best for melasma and PIH — blocks visible light contribution" },
    { agent: "Azelaic acid 15% gel", evidence: "12-week RCT benefit for both PIE + PIH" },
    { agent: "Retinoid", evidence: "Gradual pigment dispersion via cell turnover" },
    { agent: "Niacinamide 2–5%", evidence: "Melanin transfer inhibition; well-tolerated" },
    { agent: "Vitamin C (stable form)", evidence: "Antioxidant + brightening; formulation quality matters" },
    { agent: "Hydroquinone", evidence: "Effective but use in clinician-directed cycles; not indefinite" },
    { agent: "Tranexamic acid", evidence: "Emerging evidence; oral and topical studied" }
  ],
  routine: {
    am: ["Cleanse", "Azelaic acid or Vitamin C", "Moisturizer", "Tinted SPF 30+"],
    pm: ["Cleanse", "Retinoid (selected nights)", "Moisturizer"]
  },
  redFlags: [
    "Changing lesion shape or color",
    "Asymmetric border",
    "Bleeding or crusting",
    "Rapid growth → medical assessment"
  ]
};

export const GHK_CU = {
  mechanism: "Naturally occurring copper-binding tripeptide. Affects fibroblast activity, collagen synthesis, antioxidant enzyme expression, and wound repair signaling.",
  evidence: {
    preclinical: "Meaningful — multiple cell and animal studies",
    humanTopical: "Limited human data; promising but not conclusive",
    humanInjectable: "Insufficient; no FDA-approved injectable product"
  },
  topicalProtocol: {
    frequency: "Once daily or every other day",
    note: "Patch test first. Also used post-microneedling (0.5mm). Sometimes combined with DMSO — caution: DMSO drives penetration of everything applied near it.",
  },
  injectableProtocol: {
    dose: "3–4 mg SC daily",
    maxDose: "Up to 5 mg as tolerated",
    cycle: "10 weeks on / 4 weeks off",
    note: "Community-reported — not evidence-based medicine. No FDA-approved product."
  },
  priorityOrder: [
    "1. Sunscreen (SPF 30+ daily)",
    "2. Topical retinoid",
    "3. Moisturizer + acne/pigment control",
    "4. GHK-Cu as optional add-on experiment"
  ]
};

export const ISOTRETINOIN = {
  mechanism: "Oral retinoid — reduces sebaceous-gland size and sebum output, normalizes follicular keratinization, indirectly suppresses C. acnes, reduces inflammation.",
  indication: "Severe, scarring, treatment-resistant, or highly burdensome acne. Requires Rx and monitoring.",
  communityProtocol: "5–10 mg taken 2–3×/week with food (off-label low-dose microdosing). Anecdotal — not an FDA-approved schedule.",
  clinicalDosing: "Conventionally 0.5 mg/kg/day, adjusting toward ~1 mg/kg/day. Modern practice individualizes cumulative exposure.",
  safety: [
    "Highly teratogenic — required risk-management program for anyone who can become pregnant",
    "Do NOT combine with vitamin A supplements",
    "Avoid tetracycline antibiotics (intracranial hypertension risk)",
    "Monitor: lipids, liver enzymes per prescriber plan",
    "Flag: dry lips, dry eyes, visual changes, mood changes, severe abdominal pain, significant muscle/joint symptoms"
  ],
  supportiveCare: [
    "Bland cleanser + fragrance-free moisturizer",
    "Petrolatum-based lip protection",
    "Lubricating eye drops if needed",
    "Broad-spectrum sunscreen"
  ],
  decisionRule: "For anti-aging: start sunscreen + topical retinoid first. For severe/scarring acne: discuss isotretinoin early to prevent permanent damage. Low-dose maintenance = individualized medical decision, not a lifestyle stack."
};

export const HORMONAL_ACNE = {
  pattern: "Jawline/lower face, cycle-related, persistent in adult women, inadequate response to standard topicals",
  treatments: [
    {
      name: "Clascoterone 1% cream",
      type: "Topical antiandrogen",
      protocol: "Thin layer to full face twice daily (~1g per application)",
      evidence: "Two phase III RCTs (1,440 patients, 12 weeks) — treatment success and lesion reduction vs vehicle",
      note: "Only FDA-approved topical antiandrogen for acne"
    },
    {
      name: "Oral spironolactone",
      type: "Systemic antiandrogen",
      protocol: "50 mg/day, increase to 100 mg/day at 6 weeks (SAFA trial protocol)",
      evidence: "SAFA trial: 410 participants, 24 weeks — benefits clearer at 24 weeks than 12",
      note: "Women only — systemic antiandrogenic effects are undesirable in men. Requires Rx and monitoring (BP, potassium, kidney)."
    },
    {
      name: "Topical spironolactone",
      type: "Compounded topical",
      protocol: "2–5% cream/gel, pea-size nightly — community use, clinician-directed",
      evidence: "Thin evidence: 2021 pilot, 15 patients, 5% cream twice daily 8 weeks",
      note: "Off-label; compounding quality variable. Reserve for specific clinical rationale."
    }
  ],
  decisionTree: [
    "Mild acne → retinoid, benzoyl peroxide, and/or azelaic acid first",
    "Persistent hormonal-pattern in women → discuss oral spironolactone or combined OCP with clinician",
    "Local antiandrogen in either sex → discuss clascoterone",
    "Topical spironolactone → only with prescriber's specific rationale and reputable compounder"
  ],
  avoid: "Finasteride / dutasteride — not standard acne treatments; exposes whole body to androgen suppression without strong acne-specific evidence"
};

export const ACNE_SCARS = {
  types: [
    { name: "Ice-pick", desc: "Narrow, deep — requires TCA CROSS or punch excision" },
    { name: "Boxcar", desc: "Wide depression with defined edges — fractional laser, RF microneedling, punch elevation" },
    { name: "Rolling", desc: "Broad waves from fibrous tethering — subcision first, then filler selectively" },
    { name: "Hypertrophic / Keloid", desc: "Raised above skin — corticosteroid injections, silicone, vascular laser (do NOT home microneedle)" },
    { name: "PIH / PIE", desc: "Flat color changes — not true scars; treat with pigmentation protocol" }
  ],
  procedureMatching: [
    { scar: "Rolling scars", procedure: "Subcision → releases tethering; filler selectively after" },
    { scar: "Boxcar scars", procedure: "Fractional laser, RF microneedling, punch elevation, or resurfacing" },
    { scar: "Ice-pick scars", procedure: "TCA CROSS or punch excision — shallow whole-face needling is not ideal" },
    { scar: "Hypertrophic / Keloid", procedure: "Clinician: corticosteroid injections, silicone, vascular laser" },
    { scar: "Mixed atrophic / Texture", procedure: "Microneedling, RF microneedling, non-ablative fractional, or fractional CO2" }
  ],
  homeMicroneedlingLimits: [
    "Do NOT needle active acne, infection, eczema, or rosacea flares",
    "Do NOT needle keloid-prone skin",
    "Do NOT apply unsterile serums, acids, peptides, or DMSO through freshly needled skin",
    "Home rollers create variable depth and contamination risk"
  ],
  hiRoiOrder: [
    "1. Stop active acne first",
    "2. Treat persistent PIH or PIE",
    "3. Classify remaining scars by type",
    "4. Select procedure matched to that scar morphology",
    "5. Wait adequate remodeling time (8–12 weeks min) before stacking procedures"
  ],
  trackingNote: "Standardized photos before and ≥8 weeks after. Record: scar type, device, depth/energy, passes, clinician, downtime, pigment change, complications."
};
