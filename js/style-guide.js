// Style guide (Appearance): casual old-money capsule wardrobe, outfit formulas and the
// haircut plan agreed with Lewis on 2026-12-04. Content is fixed here; the only saved state
// is data.styleGuide = { owned: { [itemKey]: true }, haircuts: ["YYYY-MM-DD", ...] },
// a plain top-level value so it syncs to the cloud like modelProtocol.

export const STYLE_RULES = [
  "Fit over brand: fitted at the shoulders, never tight or baggy.",
  "No logos. Plain, good fabrics.",
  "Three colours max per outfit: navy, cream, white, stone, camel, charcoal, olive, bottle green.",
  "Avoid washed-out beige and pastels. Your dark hair and light olive skin suit contrast.",
  "Belt matches shoes. Simple watch. No dog tag, no joggers or Crocs out of the house."
];

export const CAPSULE = [
  { key: "tees", label: "3 heavyweight plain tees", detail: "White, navy, cream. Uniqlo U", price: 45, phase: 1 },
  { key: "oxford", label: "White Oxford button-down", detail: "Uniqlo", price: 30, phase: 1 },
  { key: "merino", label: "Navy merino crew-neck", detail: "Uniqlo", price: 40, phase: 1 },
  { key: "chinos", label: "Stone chinos, straight leg", detail: "Uniqlo", price: 35, phase: 1 },
  { key: "jeans", label: "Dark indigo straight jeans", detail: "Uniqlo or Levi's", price: 40, phase: 1 },
  { key: "trainers", label: "White leather trainers", detail: "Minimal, M&S or Next", price: 45, phase: 1 },
  { key: "loafers", label: "Brown suede loafers", detail: "M&S or Next", price: 50, phase: 1 },
  { key: "knitPolo", label: "Knitted polo", detail: "Cream or bottle green", price: null, phase: 2 },
  { key: "overshirt", label: "Navy overshirt or Harrington", detail: "Light layer", price: null, phase: 2 },
  { key: "overcoat", label: "Wool overcoat", detail: "Charcoal or camel, for winter", price: null, phase: 2 }
];

export const OUTFITS = [
  { name: "Work / daily", formula: "Oxford + stone chinos + white trainers" },
  { name: "Weekend", formula: "Cream tee + dark jeans + white trainers (overshirt if cool)" },
  { name: "Night out", formula: "Navy merino + dark jeans + suede loafers (knit polo to dress up)" },
  { name: "Cold", formula: "Any of the above + the overcoat" }
];

export const HAIRCUTS = [
  { name: "Curly top, low taper", pick: true, why: "3-4 inches of curl on top, low natural taper at the sides and neck. Frames your jaw, controls height and still looks good at week 5." },
  { name: "Longer curls, scissor sides", pick: false, why: "Softer and more editorial. Needs more styling and a tidy-up around week 4." },
  { name: "Short crop, mid fade", pick: false, why: "Easy, but the fade looks scruffy in 2-3 weeks and reads sporty, not old money. Skip." }
];

export const BARBER_ASK = "Low taper, keep the length on top, shape it dry, and don't thin out the curls.";

export const CURL_CARE = [
  "Wash 2-3 times a week, condition every time.",
  "Leave-in plus curl cream on soaking wet hair.",
  "Air dry or diffuse. Scrunch with a T-shirt, never rub with a towel."
];

export const HAIRCUT_EVERY_DAYS = { min: 28, max: 42 };

export function styleState(data) {
  const s = data?.styleGuide || {};
  return { owned: { ...(s.owned || {}) }, haircuts: [...(s.haircuts || [])].sort() };
}

export function capsuleProgress(data) {
  const { owned } = styleState(data);
  const core = CAPSULE.filter(i => i.phase === 1);
  const got = core.filter(i => owned[i.key]);
  const left = core.filter(i => !owned[i.key]);
  return {
    owned: got.length, total: core.length,
    spent: got.reduce((n, i) => n + (i.price || 0), 0),
    remaining: left.reduce((n, i) => n + (i.price || 0), 0)
  };
}

const dayMs = 86400000;
const parse = iso => { const [y, m, d] = iso.split("-").map(Number); return Date.UTC(y, m - 1, d); };
const fmt = ms => new Date(ms).toISOString().slice(0, 10);

/** Days since the last logged cut and when the next is due (4-6 week window). */
export function haircutStatus(data, todayIso) {
  const { haircuts } = styleState(data);
  const last = haircuts[haircuts.length - 1];
  if (!last) return { last: null };
  const days = Math.round((parse(todayIso) - parse(last)) / dayMs);
  const dueFrom = fmt(parse(last) + HAIRCUT_EVERY_DAYS.min * dayMs);
  const dueBy = fmt(parse(last) + HAIRCUT_EVERY_DAYS.max * dayMs);
  const state = days < HAIRCUT_EVERY_DAYS.min ? "fresh" : days <= HAIRCUT_EVERY_DAYS.max ? "due" : "overdue";
  return { last, days, dueFrom, dueBy, state };
}
