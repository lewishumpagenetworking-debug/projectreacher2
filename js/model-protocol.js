// Model protocol (Appearance): strict food rules plus the daily habits with the best
// evidence for clear, healthy-looking skin. Pure logic only; the card is in
// render-model-protocol.js and the ntfy nudges in ntfy.js.
//
// The food rules start from Lewis's own clean-bulk list (cycle-nutrition.js) and his July
// 2026 skin-log notes: pre-made, many-ingredient food lined up with breakouts and whole
// food with clear skin, with legumes a suspect. A2 dairy (raw A2 milk, kefir) is allowed:
// Lewis's clearest skin (summer 2025) came on it; A1 dairy, whey and casein stay banned.
// Dairy and high-glycaemic/sugary food have
// the most consistent evidence for an acne link; sunscreen has the strongest evidence of
// any habit for skin quality over time. Daily ticks live on the same per-day record as the
// skincare log (data.skincareLogs, id "skin-YYYY-MM-DD") so one day is one record.

import { findSkincareLog, isDermaPenDay } from "./skincare.js";

export const PROTOCOL_DEFAULTS = {
  enabled: true,
  amTime: "07:45",
  pmTime: "21:30",
  lightsOut: "23:30",
  waterTargetL: 3,
  bannedGroups: { dairy: true, sugar: true, alcohol: true, seedOils: true, nuts: true, processed: true },
  watchFoods: ["Legumes (lentils, chickpeas, beans)"]
};

// Each group: a regex over the meal's name, description and detected foods. Lookbehinds
// keep plant milks and nut butters out of the dairy group. A group's `allow` regex is
// stripped from the text first, so A2 milk and kefir never count as dairy slips.
export const A2_DAIRY_RE = /\b(?:raw\s+)?a2\b(?:[\s-]+(?:raw|whole|full[\s-]fat|organic|beta[\s-]casein|cows?'?))*[\s-]+(?:milks?|kefir|yog(?:h)?urts?|cheeses?|butter|cream)\b|\bkefir\b/gi;
export const BANNED_GROUPS = [
  { key: "dairy", label: "A1 dairy (incl. whey and casein)", allow: A2_DAIRY_RE,
    re: /\b(?<!(?:almond|oat|coconut|soy|soya|rice|cashew) )milks?\b|\bcheeses?\b|\byog(?:h)?urts?\b|\bwhey\b|\bcasein\b|\b(?<!(?:peanut|nut|almond|cashew|seed|cocoa|shea) )butter\b|\b(?<!(?:coconut|oat|soy|soya|almond|cashew|rice) )cream\b(?! of rice)|\bkefir\b|\bskyr\b|\bquark\b|\blattes?\b|\bmilkshakes?\b|\bparmesan\b|\bmozzarella\b|\bcheddar\b/i },
  { key: "sugar", label: "Processed sugar",
    re: /\bsugar(?!.free)\b|\bsweets\b|\bchocolates?\b|\bcandy\b|\bfizzy\b|\bcoke\b|\bcola\b|\bsoda\b|\b(?<!(?:rice|fish|oat|potato) )cakes?\b|\bbiscuits?\b|\bcookies?\b|\bdoughnuts?\b|\bdonuts?\b|\bsyrup\b|\bice cream\b|\bpastr(?:y|ies)\b|\bcroissants?\b/i },
  { key: "alcohol", label: "Alcohol",
    re: /\bbeers?\b|\bwines?\b|\bvodka\b|\bgin\b|\brum\b|\bwhisk(?:e)?y\b|\bciders?\b|\blagers?\b|\bpints?\b|\bcocktails?\b|\bprosecco\b|\bchampagne\b|\btequila\b/i },
  { key: "seedOils", label: "Seed and vegetable oils",
    re: /\bsunflower oil\b|\brapeseed\b|\bcanola\b|\bvegetable oil\b|\bmargarine\b|\bspread\b|\bdeep.fried\b/i },
  { key: "nuts", label: "Nuts and nut butters",
    re: /\bpeanuts?\b|\balmonds?\b|\bcashews?\b|\bwalnuts?\b|\bpecans?\b|\bpistachios?\b|\bhazelnuts?\b|\bnut butter\b|\bnuts\b|\bnutella\b/i },
  { key: "processed", label: "Pre-made and ultra-processed food",
    re: /\bbattered\b|\btakeaway\b|\btake.away\b|\bfast food\b|\bmcdonald'?s?\b|\bkfc\b|\bburger king\b|\bpizza\b|\bcrisps\b|\bready meal\b|\bprotein bars?\b|\bwarrior bar\b|\bnuggets?\b|\bpot noodle\b|\bkebab\b|\bsausage rolls?\b|\bmeal deal\b/i }
];

export function protocolSettings(data) {
  const s = { ...PROTOCOL_DEFAULTS, ...(data?.modelProtocol || {}) };
  s.bannedGroups = { ...PROTOCOL_DEFAULTS.bannedGroups, ...(data?.modelProtocol?.bannedGroups || {}) };
  if (!Array.isArray(s.watchFoods)) s.watchFoods = [...PROTOCOL_DEFAULTS.watchFoods];
  return s;
}

const mealText = (m) => [m.mealName, m.rawDescription, ...(m.foodsDetected || [])].filter(Boolean).join(" · ");

/** Logged meals on `date` that break an active food rule: [{ meal, time, text, groups: [label] }]. */
export function foodSlips(data, date) {
  const s = protocolSettings(data);
  const groups = BANNED_GROUPS.filter(g => s.bannedGroups[g.key]);
  const slips = [];
  (data.mealLogs || []).forEach(m => {
    if (m.date !== date || m.isDraft) return;
    const text = mealText(m);
    const hit = groups.filter(g => g.re.test(g.allow ? text.replace(g.allow, " ") : text)).map(g => g.label);
    if (hit.length) slips.push({ id: m.id, time: m.time || "", text, groups: hit });
  });
  return slips;
}

/** Whey/casein still listed as an active supplement while A1 dairy is banned (A2 doesn't cover them). */
export function supplementConflicts(data) {
  const s = protocolSettings(data);
  if (!s.bannedGroups.dairy) return [];
  return (data.supplements || []).filter(x => x.active && /\b(whey|casein)\b/i.test(x.supplementName || x.name || "")).map(x => x.supplementName || x.name);
}

export const DAILY_ITEMS = [
  { key: "spf", label: "SPF 30+ this morning" },
  { key: "amDone", label: "Morning routine", fromSkincare: true },
  { key: "pmDone", label: "Night routine", fromSkincare: true },
  { key: "water", label: "Water target" },
  { key: "lightsOut", label: "Lights out on time" },
  { key: "cleanFood", label: "No food-rule slips", computed: true },
  { key: "dermaPen", label: "Derma pen (Thursday)", fromSkincare: true, thursdayOnly: true }
];

export const WEEKLY_ITEMS = [
  { key: "oilyFish", label: "Oily fish", target: 2, hint: "salmon, mackerel, sardines" },
  { key: "pillowcase", label: "Fresh pillowcase", target: 2 }
];

/** Daily score: the share of today's applicable items done. Pass `today` so an unfinished
 *  day isn't scored against a night routine that hasn't happened yet unless you want it. */
export function dailyProtocolScore(data, date) {
  const log = findSkincareLog(data, date) || {};
  const items = DAILY_ITEMS.filter(i => !i.thursdayOnly || isDermaPenDay(date));
  const done = items.map(i => ({ ...i, done: i.computed ? foodSlips(data, date).length === 0 : !!log[i.key] }));
  const count = done.filter(i => i.done).length;
  return { items: done, done: count, total: items.length, pct: Math.round((count / items.length) * 100) };
}

const mondayOf = (date) => {
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.toLocaleDateString("en-CA");
};

/** Weekly counts (Monday to Sunday) for the twice-a-week items. */
export function weeklyProgress(data, date) {
  const start = mondayOf(date);
  const end = new Date(`${start}T12:00:00`); end.setDate(end.getDate() + 6);
  const endIso = end.toLocaleDateString("en-CA");
  const week = (data.skincareLogs || []).filter(l => l.date >= start && l.date <= endIso);
  return WEEKLY_ITEMS.map(i => ({ ...i, count: week.filter(l => l[i.key]).length }));
}

/** Score history for the graph: every day that has a record, oldest first. */
export function protocolScoreHistory(data, limit = 60) {
  return [...(data.skincareLogs || [])].sort((a, b) => a.date.localeCompare(b.date)).slice(-limit).map(l => ({ date: l.date, pct: dailyProtocolScore(data, l.date).pct, rating: l.rating ?? null }));
}
