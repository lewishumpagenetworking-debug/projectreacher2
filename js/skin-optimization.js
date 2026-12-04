// Skin Optimization reference (Appearance tab): 8 read-only cards from Lewis's
// "Skin Optimization — Content Plan" doc (Dec 2026). Content only, no saved state.
// Blocks: h (sub-heading), p, note (call-out), ul, ol (an item may be { text, sub: [] }),
// table ({ head, rows }). **double asterisks** mark bold text.

export const SKIN_OPT_INTRO = "Reference for the skin side of the protocol. Educational only: anything prescription goes through a doctor or dermatologist.";

export const SKIN_OPT_CARDS = [
  {
    "title": "Core Routine",
    "blocks": [
      {
        "type": "h",
        "text": "The 4 Fundamentals"
      },
      {
        "type": "ol",
        "items": [
          "**Cleanser** — Gentle, non-stripping. Foaming for oily; cream/gel for dry or sensitive.",
          "**Moisturiser** — Non-comedogenic. Ceramides + hyaluronic acid. Apply to damp skin.",
          "**Sunscreen (AM)** — SPF 30+ minimum, SPF 50 preferred. Broad-spectrum (UVA + UVB). Highest-ROI skin intervention.",
          "**Targeted Treatment** — Active ingredient chosen for primary concern. After cleanse, before moisturiser."
        ]
      },
      {
        "type": "h",
        "text": "AM Routine (Order)"
      },
      {
        "type": "ol",
        "items": [
          "Gentle cleanser",
          "Vitamin C serum (optional — antioxidant, brightening)",
          "Moisturiser",
          "Sunscreen — ALWAYS last"
        ]
      },
      {
        "type": "h",
        "text": "PM Routine (Order)"
      },
      {
        "type": "ol",
        "items": [
          "Double cleanse if wearing SPF/makeup (oil cleanser → water cleanser)",
          "Targeted treatment (retinoid, azelaic acid, etc.)",
          "Moisturiser",
          "Optional: occlusive (Vaseline, squalane) for barrier repair"
        ]
      },
      {
        "type": "h",
        "text": "Introduction Rules"
      },
      {
        "type": "ul",
        "items": [
          "Introduce **one new active at a time**",
          "Wait **2–4 weeks** before adding another",
          "Start with **lowest concentration** available",
          "Use on **alternating nights** initially, then build up",
          "Stinging/peeling/redness > 3 days: back off frequency"
        ]
      },
      {
        "type": "h",
        "text": "What NOT To Do"
      },
      {
        "type": "ul",
        "items": [
          "**Don't skip SPF** — negates most topical treatments",
          "**Don't layer multiple actives** without understanding interactions",
          "**Don't use physical scrubs** — micro-tears cause inflammation",
          "**Don't over-cleanse** — strips the acid mantle",
          "**Don't pop pimples** — spreads bacteria, risks PIH"
        ]
      }
    ],
    "hint": "Cleanser, moisturiser, SPF, one active"
  },
  {
    "title": "Acne Treatment Framework",
    "blocks": [
      {
        "type": "h",
        "text": "The 4 Acne Processes"
      },
      {
        "type": "ol",
        "items": [
          "**Excess sebum production** — Hormonal influence; diet (high GI, dairy) can amplify",
          "**Hyperkeratinisation** — Dead skin cells block follicle; addressed by exfoliants (AHA/BHA)",
          "**C. acnes proliferation** — Bacteria multiply in blocked follicles; targeted by benzoyl peroxide, antibiotics",
          "**Inflammation** — Immune response creates papules, pustules, cysts"
        ]
      },
      {
        "type": "h",
        "text": "The 5 Acne Patterns"
      },
      {
        "type": "table",
        "head": [
          "Pattern",
          "Presentation",
          "Likely Driver"
        ],
        "rows": [
          [
            "Comedonal",
            "Blackheads, whiteheads, no inflammation",
            "Hyperkeratinisation + sebum"
          ],
          [
            "Inflammatory",
            "Red papules, pustules",
            "C. acnes + inflammation"
          ],
          [
            "Nodulocystic",
            "Deep, painful, scarring nodules",
            "Severe inflammation"
          ],
          [
            "Hormonal",
            "Jawline, chin, neck — cyclical in females",
            "Androgens"
          ],
          [
            "Fungal (Pityrosporum)",
            "Itchy, uniform follicular bumps on forehead/chest",
            "Malassezia yeast — NOT bacterial"
          ]
        ]
      },
      {
        "type": "h",
        "text": "First-Line Treatments by Type"
      },
      {
        "type": "table",
        "head": [
          "Type",
          "First-Line Treatment"
        ],
        "rows": [
          [
            "Comedonal",
            "Retinoid (adapalene) + BHA (salicylic acid)"
          ],
          [
            "Mild–Moderate Inflammatory",
            "Benzoyl peroxide + retinoid"
          ],
          [
            "Moderate–Severe Inflammatory",
            "Retinoid + topical antibiotic (short-term) or oral antibiotic"
          ],
          [
            "Nodulocystic",
            "Isotretinoin (refer to Card 6)"
          ],
          [
            "Hormonal",
            "Antiandrogens — spironolactone, flutamide (refer to Card 7)"
          ],
          [
            "Fungal",
            "Antifungals (ketoconazole shampoo/cream, fluconazole orally) — not improved by antibacterials"
          ]
        ]
      },
      {
        "type": "h",
        "text": "Escalation Timeline"
      },
      {
        "type": "ol",
        "items": [
          "**Weeks 1–4:** Introduce retinoid + benzoyl peroxide",
          "**Weeks 4–8:** Assess; if no improvement, add topical antibiotic (short-term only)",
          "**Months 2–3:** If inadequate, consider oral antibiotic + hormonal workup in females",
          "**Month 3+:** Persistent moderate-severe → refer for isotretinoin",
          "**Any stage:** Rule out fungal acne if atypical distribution or antibiotic-resistant"
        ]
      },
      {
        "type": "h",
        "text": "Failure Modes (Why Treatment Fails)"
      },
      {
        "type": "ul",
        "items": [
          "Using antibiotics alone without a retinoid (resistance develops)",
          "Not using SPF (retinoids are photosensitising, inflammation worsens with UV)",
          "Skipping benzoyl peroxide (key resistance-prevention agent)",
          "Treating bacterial acne when it is actually fungal",
          "Inadequate duration — retinoids need **12–16 weeks** for full effect"
        ]
      }
    ],
    "hint": "Read the pattern, then escalate"
  },
  {
    "title": "Retinoids & Photoaging",
    "blocks": [
      {
        "type": "h",
        "text": "The 4-Tier Retinoid Ladder"
      },
      {
        "type": "table",
        "head": [
          "Tier",
          "Name",
          "Rx?",
          "Strength",
          "Key Notes"
        ],
        "rows": [
          [
            "1",
            "Adapalene 0.1%",
            "No (OTC)",
            "Low",
            "Photostable, lowest irritation. Best first retinoid. Evidence: comedonal + inflammatory acne"
          ],
          [
            "2",
            "Tretinoin 0.025–0.05%",
            "Yes",
            "Medium",
            "Gold standard for photoaging. 48-week RCT evidence. Best anti-aging retinoid evidence"
          ],
          [
            "3",
            "Tretinoin 0.1%",
            "Yes",
            "High",
            "Same mechanism, higher irritation. Reserve for tolerance established"
          ],
          [
            "4",
            "Isotretinoin (oral)",
            "Yes",
            "Systemic",
            "Reserved for severe/nodulocystic acne — see Card 6"
          ]
        ]
      },
      {
        "type": "note",
        "text": "Note: Retinol (OTC) converts to retinoic acid in skin — ~10× weaker than tretinoin, more irritating per effective dose."
      },
      {
        "type": "h",
        "text": "Application Protocol"
      },
      {
        "type": "ul",
        "items": [
          "Apply to **dry skin** (wait 20–30 min after washing) to reduce irritation",
          "**Pea-sized amount** for entire face",
          "**PM only** — retinoids degrade in UV (exception: adapalene is photostable)",
          "Always follow with moisturiser",
          "**Buffer method** for high sensitivity: apply moisturiser first, then retinoid on top",
          "Week 1–2: every 3rd night → every other night → nightly as tolerated"
        ]
      },
      {
        "type": "h",
        "text": "Combinations That Work"
      },
      {
        "type": "table",
        "head": [
          "Retinoid +",
          "Effect"
        ],
        "rows": [
          [
            "Niacinamide",
            "Reduces retinoid irritation, adds barrier support"
          ],
          [
            "Azelaic acid",
            "Synergistic for pigmentation + acne (separate AM/PM)"
          ],
          [
            "Benzoyl peroxide",
            "Acne clearance (use separately — some formulas are incompatible)"
          ],
          [
            "Hyaluronic acid",
            "Hydration buffer during purge phase"
          ]
        ]
      },
      {
        "type": "h",
        "text": "What To Avoid With Retinoids"
      },
      {
        "type": "ul",
        "items": [
          "**AHAs/BHAs on the same night** — over-exfoliation, barrier damage",
          "**Vitamin C on the same night** — pH conflict (use vitamin C AM, retinoid PM)",
          "**Waxing treated skin** — skin is fragile, risk of tearing",
          "**During pregnancy** — all topical retinoids (category C/X); use azelaic acid instead",
          "**Prolonged sun exposure without SPF** — increases photosensitivity risk"
        ]
      }
    ],
    "hint": "Adapalene to tretinoin, and how to apply"
  },
  {
    "title": "Pigmentation, Redness & Texture",
    "blocks": [
      {
        "type": "h",
        "text": "Three Pigmentation Types"
      },
      {
        "type": "table",
        "head": [
          "Type",
          "Appearance",
          "Driver",
          "Typical Resolution"
        ],
        "rows": [
          [
            "PIH (Post-Inflammatory Hyperpigmentation)",
            "Brown/dark flat macule",
            "Melanin overproduction post-inflammation",
            "Months (faster with treatment)"
          ],
          [
            "PIE (Post-Inflammatory Erythema)",
            "Pink/red flat macule",
            "Dilated capillaries post-inflammation",
            "3–6 months (vessel-targeting treatment)"
          ],
          [
            "Melasma",
            "Symmetric brown patches, sun-exposed areas",
            "Hormonal + UV (oestrogen + progesterone)",
            "Requires maintenance; recurs"
          ]
        ]
      },
      {
        "type": "h",
        "text": "8 Treatments (Evidence-Ranked)"
      },
      {
        "type": "ol",
        "items": [
          "**SPF 50+ daily** — Non-negotiable; UV is the primary driver of all three types",
          "**Azelaic acid 15–20%** — Rx strength; anti-inflammatory + tyrosinase inhibition; evidence for PIH + melasma",
          "**Topical retinoid** — Accelerates cell turnover; reduces PIH; use with SPF",
          "**Niacinamide 4–10%** — Reduces melanin transfer; anti-inflammatory; well-tolerated",
          "**Vitamin C (L-ascorbic acid 10–20%)** — Antioxidant + tyrosinase inhibitor; brightening; AM use",
          "**Alpha arbutin** — Tyrosinase inhibitor; gentler than hydroquinone; OTC",
          "**Kojic acid** — Tyrosinase inhibitor; can irritate; often in combination products",
          "**Tranexamic acid** — Anti-melanogenic; emerging evidence for melasma specifically"
        ]
      },
      {
        "type": "note",
        "text": "For PIE specifically: niacinamide and green tea extract; laser (pulsed dye) for persistent cases"
      },
      {
        "type": "h",
        "text": "Simple Daily Routine for Pigmentation"
      },
      {
        "type": "ul",
        "items": [
          "AM: Vitamin C → moisturiser → SPF 50+",
          "PM: Cleanse → azelaic acid or retinoid → niacinamide → moisturiser",
          "Avoid picking/squeezing (creates PIH and PIE)"
        ]
      },
      {
        "type": "h",
        "text": "Red Flags (Refer/Investigate)"
      },
      {
        "type": "ul",
        "items": [
          "Asymmetric or rapidly changing pigmentation — rule out melanoma",
          "Pigmentation that does not respond after 6+ months of treatment",
          "Melasma worsening on contraceptive pill — consider alternative hormonal method",
          "Persistent facial redness with flushing + pustules — consider rosacea (different treatment pathway)"
        ]
      }
    ],
    "hint": "PIH, PIE and melasma"
  },
  {
    "title": "GHK-Cu & Regenerative Peptides",
    "blocks": [
      {
        "type": "h",
        "text": "Mechanism"
      },
      {
        "type": "p",
        "text": "GHK-Cu (glycyl-L-histidyl-L-lysine copper complex) is a naturally occurring human peptide. It binds copper ions and acts as a wound-healing, anti-inflammatory, and collagen-stimulating signal. Concentration in skin declines with age."
      },
      {
        "type": "p",
        "text": "Proposed mechanisms:"
      },
      {
        "type": "ul",
        "items": [
          "Promotes collagen and elastin synthesis",
          "Antioxidant and anti-inflammatory activity",
          "Modulates metalloproteinases (wound remodelling)",
          "Potential gene expression effects (in vitro only for most claims)"
        ]
      },
      {
        "type": "h",
        "text": "3 Evidence Tiers"
      },
      {
        "type": "table",
        "head": [
          "Tier",
          "Evidence",
          "What It Shows"
        ],
        "rows": [
          [
            "Strong",
            "In vitro (cell studies)",
            "Collagen synthesis, wound healing signals"
          ],
          [
            "Moderate",
            "Small human trials (topical)",
            "Improvement in fine lines, skin density — methodological limitations"
          ],
          [
            "Weak/None",
            "Injectable protocols",
            "Community-reported only; no RCTs, no FDA-approved formulation"
          ]
        ]
      },
      {
        "type": "h",
        "text": "Topical Protocol (Community Standard)"
      },
      {
        "type": "ul",
        "items": [
          "Concentration: 0.5–1% GHK-Cu in serum or cream",
          "Apply AM or PM after cleanse, before moisturiser",
          "Compatible with niacinamide, peptides, hyaluronic acid",
          "**Avoid combining with vitamin C or AHAs** (copper can be destabilised/pro-oxidant at low pH)",
          "Timeline: 8–12 weeks minimum to assess"
        ]
      },
      {
        "type": "h",
        "text": "Injectable Protocol (Community-Reported — NOT Evidence-Based Medicine)"
      },
      {
        "type": "ul",
        "items": [
          "Dose: 3–4 mg SC daily",
          "Max dose: Up to 5 mg as tolerated",
          "Cycle: 10 weeks on / 4 weeks off",
          "Injection site: Abdomen or lateral thigh (SC fat layer)",
          "**No FDA-approved GHK-Cu injectable product exists**",
          "Risk profile: Unknown long-term systemic effects; copper toxicity at high doses"
        ]
      },
      {
        "type": "h",
        "text": "Priority Order (Where GHK-Cu Fits)"
      },
      {
        "type": "ol",
        "items": [
          "Sunscreen (SPF 30+ daily) — non-negotiable",
          "Topical retinoid — strongest anti-aging evidence",
          "Moisturiser + acne/pigment control actives",
          "GHK-Cu as optional add-on experiment"
        ]
      },
      {
        "type": "note",
        "text": "GHK-Cu is an adjunct to evidence-based skincare, not a replacement for it."
      }
    ],
    "hint": "Copper peptide: evidence and protocols"
  },
  {
    "title": "Isotretinoin & Low-Dose Protocols",
    "blocks": [
      {
        "type": "h",
        "text": "Clinical vs Community Dosing"
      },
      {
        "type": "table",
        "head": [
          "Protocol",
          "Dose",
          "Duration",
          "Monitoring"
        ],
        "rows": [
          [
            "Clinical standard",
            "0.5–1 mg/kg/day",
            "4–6 months (cumulative ~120–150 mg/kg)",
            "Monthly bloods, pregnancy tests (females), iPLEDGE"
          ],
          [
            "Low-dose clinical",
            "0.1–0.3 mg/kg/day",
            "6–12+ months",
            "Same monitoring; slower clearance but fewer side effects"
          ],
          [
            "Community protocol",
            "10–20 mg/day fixed",
            "Ongoing or cycles",
            "Usually self-sourced; no mandated monitoring"
          ],
          [
            "Microdosing community",
            "2.5–5 mg/day",
            "Long-term maintenance",
            "Community-reported; no trial evidence"
          ]
        ]
      },
      {
        "type": "note",
        "text": "Low-dose and microdosing are not FDA-approved protocols but are used off-label by some dermatologists."
      },
      {
        "type": "h",
        "text": "5 Key Safety Flags"
      },
      {
        "type": "ol",
        "items": [
          "**Teratogenicity** — Category X; causes severe birth defects. Females must use two forms of contraception and enrol in iPLEDGE (US) or equivalent programme",
          "**Liver function** — Elevated ALT/AST possible; baseline + monthly LFTs",
          "**Lipids** — Triglycerides and LDL often rise; baseline + monthly lipid panel",
          "**Mental health** — Controversial association with depression; monitor mood; discontinue if significant change",
          "**Night blindness / dry eyes** — Reduced vitamin A in retina; caution if driving at night; lubricating eye drops"
        ]
      },
      {
        "type": "h",
        "text": "Supportive Care"
      },
      {
        "type": "ul",
        "items": [
          "**Moisturiser** — Multiple daily applications; Vaseline for lip chapping (cheilitis is universal)",
          "**SPF 50+ daily** — Increased photosensitivity",
          "**Avoid waxing** — Skin fragile; scar risk persists 6 months after course completion",
          "**No blood donation** — During and 1 month after (US guidelines)",
          "**Alcohol** — Increases hepatotoxicity risk; limit or avoid",
          "**Vitamin A supplements** — Avoid; additive toxicity"
        ]
      },
      {
        "type": "h",
        "text": "Decision Rule (When to Consider Isotretinoin)"
      },
      {
        "type": "ul",
        "items": [
          "Nodulocystic or severe inflammatory acne that failed 2+ topical treatments",
          "Moderate acne that failed 3-month oral antibiotic + retinoid course",
          "Acne causing significant scarring (proceed sooner to prevent irreversible damage)",
          "Recurrent acne post-antibiotic course"
        ]
      },
      {
        "type": "note",
        "text": "Isotretinoin requires a prescription and dermatologist supervision. Never self-source without medical oversight."
      }
    ],
    "hint": "Dosing, safety flags and when to consider"
  },
  {
    "title": "Hormonal Acne & Antiandrogens",
    "blocks": [
      {
        "type": "h",
        "text": "Recognising Hormonal Acne"
      },
      {
        "type": "ul",
        "items": [
          "Predominantly jawline, chin, neck",
          "Cyclical pattern in females (premenstrual flares)",
          "Painful, deep cysts — not surface comedones",
          "Adult-onset or persistent past mid-20s",
          "Often resistant to topical treatment alone"
        ]
      },
      {
        "type": "h",
        "text": "3 Treatment Options"
      },
      {
        "type": "table",
        "head": [
          "Treatment",
          "Evidence",
          "Mechanism",
          "Key Considerations"
        ],
        "rows": [
          [
            "Spironolactone (100–200 mg/day)",
            "Strong — multiple RCTs in females",
            "Aldosterone antagonist + androgen receptor blocker",
            "Females only. Monitor potassium + BP. Teratogenic — contraception required. Breast tenderness, menstrual irregularity common"
          ],
          [
            "Combined oral contraceptive pill (COCP)",
            "Strong — FDA-approved for acne",
            "Suppresses ovarian androgens; some progestins anti-androgenic (drospirenone, cyproterone)",
            "Females only. VTE risk. Choose low-androgenic progestin formulation"
          ],
          [
            "Flutamide (low-dose 62.5–250 mg/day)",
            "Moderate — trials support low-dose",
            "Androgen receptor blocker (more potent than spironolactone)",
            "Monitor LFTs (hepatotoxicity risk). Teratogenic. Used where spironolactone failed"
          ]
        ]
      },
      {
        "type": "h",
        "text": "Decision Tree"
      },
      {
        "type": "ol",
        "items": [
          "Confirm hormonal pattern (jawline distribution, cyclical flares)",
          "Rule out PCOS or other androgen excess (bloods: free testosterone, DHEAS, LH:FSH)",
          "If PCOS confirmed → treat underlying condition first",
          {
            "text": "Otherwise:",
            "sub": [
              "Female + not on contraception → COCP (dual benefit: contraception + acne)",
              "Female + on contraception or prefers non-hormonal → spironolactone",
              "Spironolactone failed or not tolerated → low-dose flutamide (specialist)"
            ]
          },
          "Continue topical retinoid throughout — antiandrogens are adjunct, not replacement"
        ]
      },
      {
        "type": "h",
        "text": "Finasteride Warning (Males)"
      },
      {
        "type": "p",
        "text": "Finasteride is a 5-alpha reductase inhibitor used off-label for acne in males. It reduces DHT conversion."
      },
      {
        "type": "ul",
        "items": [
          "**Post-finasteride syndrome (PFS):** Persistent sexual dysfunction (libido loss, erectile dysfunction, ejaculatory dysfunction) reported in a subset of users, persisting after cessation",
          "**Mental health:** Depression, anxiety, cognitive symptoms reported",
          "PFS is contested in mechanism but documented in case series and surveys",
          "**Risk-benefit**: Not first-line for acne; spironolactone is preferred off-label antiandrogen in both sexes where appropriate",
          "**Informed consent is essential before prescribing**"
        ]
      }
    ],
    "hint": "Spotting it and antiandrogen options"
  },
  {
    "title": "Acne Scars & Procedures",
    "blocks": [
      {
        "type": "h",
        "text": "5 Scar Types"
      },
      {
        "type": "table",
        "head": [
          "Type",
          "Appearance",
          "Best Procedure Match"
        ],
        "rows": [
          [
            "Ice pick",
            "Deep, narrow, pitted (like a pinhole)",
            "TCA CROSS, subscision"
          ],
          [
            "Boxcar",
            "Wide, defined edges, flat base",
            "Fractional laser, RF microneedling, filler"
          ],
          [
            "Rolling",
            "Undulating, tethered to dermis",
            "Subcision, filler, fractional laser"
          ],
          [
            "Hypertrophic",
            "Raised, red, within wound boundary",
            "Intralesional corticosteroid, silicone, pulsed dye laser"
          ],
          [
            "Keloid",
            "Raised, extends beyond wound boundary",
            "Corticosteroid + 5-FU injection, cryotherapy; surgical last resort"
          ]
        ]
      },
      {
        "type": "h",
        "text": "Procedure Matching Table"
      },
      {
        "type": "table",
        "head": [
          "Procedure",
          "Best For",
          "Sessions",
          "Notes"
        ],
        "rows": [
          [
            "Fractional CO2 laser",
            "Boxcar, rolling, texture",
            "1–3",
            "Downtime 7–14 days. Gold standard for atrophic scars"
          ],
          [
            "Fractional RF microneedling",
            "Boxcar, rolling",
            "3–6",
            "Less downtime than laser; safe for darker skin tones"
          ],
          [
            "Subcision",
            "Rolling (tethered)",
            "1–3",
            "Breaks fibrous bands under scar; often combined with filler"
          ],
          [
            "TCA CROSS",
            "Ice pick",
            "2–6",
            "High-concentration TCA applied into the scar base only"
          ],
          [
            "HA filler",
            "Rolling, boxcar (volume loss)",
            "1–2",
            "Temporary; 12–18 months. Excellent for immediate improvement"
          ],
          [
            "Microneedling (at-home)",
            "Mild texture",
            "Ongoing",
            "0.25–0.5 mm — collagen stimulation only; does NOT remodel scars"
          ],
          [
            "Chemical peel (medium)",
            "Superficial texture, PIH",
            "3–6",
            "TCA 15–25%; limited on atrophic scars"
          ]
        ]
      },
      {
        "type": "h",
        "text": "Home Microneedling Limits"
      },
      {
        "type": "ul",
        "items": [
          "Needle depth 0.25–0.5 mm = safe for home use (collagen induction, product absorption)",
          "**Does NOT** remodel established atrophic scars (rolling, boxcar, ice pick)",
          "Clinical microneedling: 1.5–2.5 mm — professional setting only",
          "**Never use with active acne or broken skin**",
          "Sterilise between uses; replace needles regularly (blunt needles = micro-tears)"
        ]
      },
      {
        "type": "h",
        "text": "5-Step ROI Order (Highest Impact First)"
      },
      {
        "type": "ol",
        "items": [
          "**Clear active acne first** — no procedure on inflamed skin; prevents new scarring",
          "**SPF + retinoid** — improves texture and PIH while awaiting procedures",
          "**Subcision** — addresses tethering (rolling scars); low downtime, high impact",
          "**Fractional laser or RF microneedling** — addresses atrophic volume loss and texture",
          "**TCA CROSS** for ice pick; filler for persistent volume defects"
        ]
      },
      {
        "type": "note",
        "text": "Realistic expectation: procedures achieve 50–70% improvement in most scar types. Complete resolution is rare."
      }
    ],
    "hint": "Scar types and procedure order"
  }
];
