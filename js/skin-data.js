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

// ─── SKINCARE PURCHASES ─────────────────────────────────────────────────────
// Specific products to buy, aligned with the protocol and adjusted for
// someone on androgens (Test E / Anavar) — higher sebum, elevated acne risk.
// GHK-Cu is surfaced here as a topical add-on (priority 4 per protocol).

export const SKINCARE_PURCHASES = {
  context: "Tailored for someone on androgens (Test E/Anavar). Higher sebum production means oil-control variants of cleansers and moisturisers, non-comedogenic SPF, and an acne-focused active (benzoyl peroxide or azelaic acid). GHK-Cu enters as a weekly add-on once the foundation is stable.",

  priority: [
    "1. SPF 50 every morning — the highest-ROI single step",
    "2. Gentle cleanser AM + PM",
    "3. Non-comedogenic moisturiser",
    "4. Nightly retinoid (start adapalene OTC, upgrade to tretinoin via GP)",
    "5. Acne active AM (benzoyl peroxide 2.5–5% or azelaic acid 10–15%)",
    "6. GHK-Cu serum post-microneedling / nightly once foundation solid"
  ],

  amRoutine: [
    {
      step: 1,
      name: "Cleanser",
      product: "CeraVe Foaming Cleanser",
      why: "Removes overnight sebum without stripping. Contains ceramides and niacinamide. Foaming formula suits oily/combination skin typical on androgens.",
      tier: "foundation",
      price: "~£9 / 236 ml",
      link: "https://www.lookfantastic.com/cerave-foaming-facial-cleanser-236ml/11204162.html"
    },
    {
      step: 2,
      name: "Vitamin C Serum (optional)",
      product: "The Ordinary Ascorbyl Glucoside Solution 12%",
      why: "Stable form of Vit C. Brightening, antioxidant protection, collagen co-factor. Apply after cleanser, before moisturiser. Skip if budget is tight — SPF and retinoid outrank this.",
      tier: "upgrade",
      price: "~£9 / 30 ml",
      link: "https://theordinary.com/en-gb/ascorbyl-glucoside-solution-12-100385.html"
    },
    {
      step: 3,
      name: "Acne Active (AM)",
      product: "La Roche-Posay Effaclar Duo (+) SPF30",
      why: "Combines niacinamide + LHA (gentle BHA) for pore refinement and mild anti-acne action with daytime SPF. Good for mild-moderate acne. If acne is more active, use standalone BP 2.5% (Panoxyl or Differin Gel) + separate SPF instead.",
      tier: "foundation",
      price: "~£18 / 40 ml",
      link: "https://www.boots.com/la-roche-posay-effaclar-duo-plus-spf30-40ml-10244716"
    },
    {
      step: 4,
      name: "Moisturiser",
      product: "CeraVe AM Facial Moisturising Lotion SPF 50",
      why: "Light, non-comedogenic. Ceramides + HA. SPF 50 built in — covers the moisturiser and SPF step in one. Ideal if not using Effaclar Duo. If using Effaclar Duo in step 3, skip this or layer on top.",
      tier: "foundation",
      price: "~£18 / 52 ml",
      link: "https://www.lookfantastic.com/cerave-am-facial-moisturising-lotion-spf50-52ml/15408085.html"
    },
    {
      step: 5,
      name: "SPF (standalone)",
      product: "EltaMD UV Clear Broad-Spectrum SPF 46",
      why: "Dermatologist favourite. Contains niacinamide. Lightweight, no white cast. Best-in-class for acne-prone skin. Use as final step if your moisturiser has no SPF.",
      tier: "upgrade",
      price: "~£35 / 48 ml",
      link: "https://www.eltamd.co.uk/product/uv-clear-broad-spectrum-spf-46/"
    }
  ],

  pmRoutine: [
    {
      step: 1,
      name: "Oil Cleanser (double cleanse)",
      product: "DHC Deep Cleansing Oil",
      why: "Removes SPF and sebum build-up completely before the actives. Skip if no SPF/makeup worn that day.",
      tier: "upgrade",
      price: "~£13 / 70 ml",
      link: "https://www.dhcuk.co.uk/product/deep-cleansing-oil/"
    },
    {
      step: 2,
      name: "Water Cleanser",
      product: "CeraVe Foaming Cleanser (same as AM)",
      why: "Second cleanse removes oil cleanser residue.",
      tier: "foundation",
      price: "Same purchase as AM"
    },
    {
      step: 3,
      name: "Retinoid — Start Here",
      product: "La Roche-Posay Adapalene 0.1% Gel (Effaclar A.D.A.P.T.)",
      why: "OTC adapalene — the safest first retinoid. Comedolytic (unblocks pores), anti-inflammatory, stimulates cell turnover. Start 2–3 nights/week for 4 weeks, then nightly. Pea-sized amount on dry skin.",
      tier: "foundation",
      price: "~£15 / 30 g",
      link: "https://www.boots.com/la-roche-posay-effaclar-adapalene-0-1-gel-10257085"
    },
    {
      step: 4,
      name: "Retinoid — Upgrade (via GP)",
      product: "Tretinoin 0.025–0.05% (Retin-A, Retrieve, or generic)",
      why: "Prescription-only. Gold standard for photoaging AND acne. Stronger than adapalene. Worth getting once adapalene is well-tolerated (3–6 months). Ask GP or use online dermatology service (Skin + Me, Dermatica, GetHarley).",
      tier: "upgrade",
      price: "~£20–40/month via subscription service",
      link: "https://skinandme.com/products/tretinoin"
    },
    {
      step: 5,
      name: "Moisturiser PM",
      product: "CeraVe Moisturising Cream",
      why: "Richer than the AM lotion. Ceramides + HA + glycerin. Apply before retinoid (sandwich method) to cut irritation and again after. Non-comedogenic despite cream texture.",
      tier: "foundation",
      price: "~£13 / 177 ml",
      link: "https://www.boots.com/cerave-moisturising-cream-177ml-10292226"
    },
    {
      step: 6,
      name: "GHK-Cu Serum (add-on)",
      product: "The Ordinary Multi-Peptide + HA Serum",
      why: "Contains GHK-Cu (copper tripeptide-1) among a cocktail of peptides. Best applied after moisturiser on non-retinoid nights, or post-microneedling (wait 24 h after needling). Upgrade to standalone BIOMICELL Blue Peptide Ultra or Allies of Skin 1A Retinal for a dedicated copper peptide.",
      tier: "upgrade",
      price: "~£13 / 30 ml",
      link: "https://theordinary.com/en-gb/multi-peptide-ha-serum-100417.html"
    }
  ],

  weekly: [
    {
      name: "Derma Pen (Thursdays)",
      detail: "0.5 mm depth — collagen induction, allows GHK-Cu serum penetration post-treatment. Wait 24 h before applying actives to freshly needled skin. Keep needled areas off direct sun for 48 h.",
      frequency: "1×/week (Thursday — already in app)"
    },
    {
      name: "Exfoliation (optional)",
      product: "Paula's Choice 2% BHA Liquid Exfoliant",
      detail: "Chemical exfoliant (salicylic acid). Unblocks pores, smooths texture. Use 1–2×/week max on nights without retinoid. Skip if retinoid is already doing the work — don't stack.",
      frequency: "1–2×/week max",
      price: "~£32 / 118 ml",
      link: "https://www.paulaschoice.co.uk/skin-perfecting-2-bha-liquid-exfoliant/201.html"
    }
  ],

  dietSkinLinks: [
    {
      factor: "High glycaemic foods (sugar, white bread, white rice)",
      effect: "Spikes insulin → stimulates IGF-1 → increases sebum production. The most evidence-backed dietary acne trigger, especially relevant on androgens which already push IGF-1.",
      action: "Keep GI low. Oats, sweet potato, legumes over white rice and white bread."
    },
    {
      factor: "Dairy (especially skimmed milk)",
      effect: "Associated with acne in multiple observational studies. Mechanism: insulin/IGF-1 + androgenic precursors in milk.",
      action: "Consider cutting dairy for 8 weeks to test impact. Protein from Greek yoghurt or cottage cheese is lower risk than skimmed milk."
    },
    {
      factor: "Omega-3 fatty acids (oily fish, walnuts, flaxseed)",
      effect: "Anti-inflammatory. Counteracts arachidonic acid pathway that drives red, inflamed acne lesions. Also supports skin barrier hydration.",
      action: "2–3 servings oily fish/week (salmon, mackerel, sardines) or supplement: fish oil 2–3 g EPA+DHA/day."
    },
    {
      factor: "Zinc (pumpkin seeds, meat, shellfish)",
      effect: "Co-factor for collagen synthesis and wound healing. Zinc deficiency associated with acne. Also co-factor for 5-AR enzyme — worth monitoring on androgen cycle.",
      action: "Get from diet: meat, shellfish, pumpkin seeds. Supplement only if confirmed low (blood panel)."
    },
    {
      factor: "Vitamin C (bell peppers, kiwi, citrus)",
      effect: "Required cofactor for collagen biosynthesis. Antioxidant. 250 mg/day shown to increase skin thickness (collagen production) in RCT.",
      action: "2 kiwis daily or equivalent. Vitamin C serum topically adds an extra layer."
    },
    {
      factor: "Hydration (water intake)",
      effect: "Dehydration reduces skin turgor and accentuates fine lines. High protein intake (common on cycle) increases water demand.",
      action: "3–4 L/day minimum, more on training days. Track in Recovery tab."
    },
    {
      factor: "Alcohol",
      effect: "Dehydrates skin, increases cortisol, disrupts sleep (the main skin recovery window). Vasodilatory — worsens redness and PIE.",
      action: "Minimise. Even 1–2 drinks 2–3×/week makes a visible difference in skin quality over weeks."
    }
  ],

  startingStack: {
    label: "Start with these (in this order)",
    items: [
      "CeraVe Foaming Cleanser — AM + PM",
      "CeraVe AM Facial Moisturising Lotion SPF 50 — AM",
      "La Roche-Posay Adapalene 0.1% Gel — PM (2–3 nights/week to start)",
      "CeraVe Moisturising Cream — PM (sandwich with adapalene)",
      "GHK-Cu serum — PM on non-retinoid nights after stable (The Ordinary Multi-Peptide + HA)"
    ],
    estCost: "~£55 initial buy"
  }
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
