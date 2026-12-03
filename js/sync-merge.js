// Pure merge logic for cloud sync. No browser APIs here, so it can be tested in Node.
//
// The app stores everything as one JSON blob. Two copies of that blob (this
// device's and the cloud's) are reconciled against a "base": a fingerprint of
// every record and setting as it stood after this device's last successful sync.
// Comparing each side to the base tells us who actually changed what, so no
// record needs its own timestamp:
//   - Records (items with an `id` in any array) are merged one by one. A record
//     only one side changed since the base takes that side's version. If both
//     changed it, the newer updatedAt wins, otherwise this device's copy.
//   - A record present at the base but now missing on one side was deleted
//     there. Deletions are kept as tombstones in `_deleted`
//     ({ collection: { id: isoTime } }) so they stick on every device.
//   - Every other top-level value (profile, settings, active split, drafts)
//     follows the same rule as a whole: whichever side changed it since the base.
//   - With no base (a device's first sync), the cloud copy wins every clash,
//     so a fresh or stale device can't overwrite real data with its defaults.

export const DELETED_KEY = "_deleted";
export const MODIFIED_KEY = "_modifiedAt";
const BASE_VERSION = 2;

const isIdArray = arr =>
  Array.isArray(arr) && arr.length > 0 && arr.every(item => item && typeof item === "object" && item.id != null);

function time(value) {
  const t = Date.parse(value || "");
  return Number.isNaN(t) ? 0 : t;
}

function recordTime(item) {
  return Math.max(time(item?.updatedAt), time(item?.modifiedAt));
}

/** Stable fingerprint of any JSON value (key order independent). */
export function fingerprint(value) {
  const stable = v => {
    if (Array.isArray(v)) return `[${v.map(stable).join(",")}]`;
    if (v && typeof v === "object") return `{${Object.keys(v).sort().map(k => `${JSON.stringify(k)}:${stable(v[k])}`).join(",")}}`;
    return JSON.stringify(v ?? null);
  };
  const s = stable(value);
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619);
    h2 = Math.imul(h2 + c, 2246822519);
  }
  return (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36) + s.length.toString(36);
}

/** The base snapshot for a blob: fingerprints of every record and every other top-level value. */
export function buildBase(blob) {
  const records = {};
  const values = {};
  Object.keys(blob || {}).forEach(key => {
    if (key === DELETED_KEY || key === MODIFIED_KEY) return;
    if (isIdArray(blob[key])) {
      records[key] = {};
      blob[key].forEach(item => { records[key][String(item.id)] = fingerprint(item); });
    } else {
      values[key] = fingerprint(blob[key]);
    }
  });
  return { v: BASE_VERSION, records, values };
}

/** Older builds stored only id lists; treat those as "ids known, contents unknown". */
function normaliseBase(base) {
  if (!base) return null;
  if (base.v === BASE_VERSION) return base;
  const records = {};
  Object.entries(base).forEach(([key, ids]) => {
    if (Array.isArray(ids)) records[key] = Object.fromEntries(ids.map(id => [String(id), null]));
  });
  return { v: BASE_VERSION, records, values: {} };
}

/** Ids present at the base but gone from `local` now: this device deleted them. */
export function detectLocalDeletions(local, base, now = new Date().toISOString()) {
  const b = normaliseBase(base);
  const tombstones = {};
  if (!b) return tombstones;
  Object.entries(b.records).forEach(([key, ids]) => {
    if (local?.[key] != null && !Array.isArray(local[key])) return;
    const present = new Set((local?.[key] || []).filter(i => i && i.id != null).map(i => String(i.id)));
    Object.keys(ids).forEach(id => {
      if (!present.has(id)) (tombstones[key] ||= {})[id] = now;
    });
  });
  return tombstones;
}

function mergeTombstones(...sources) {
  const out = {};
  sources.forEach(src => {
    Object.entries(src || {}).forEach(([key, ids]) => {
      Object.entries(ids || {}).forEach(([id, at]) => {
        const bucket = (out[key] ||= {});
        if (!bucket[id] || time(at) > time(bucket[id])) bucket[id] = at;
      });
    });
  });
  return out;
}

/** Pick between two versions of one value given its fingerprint at the base (undefined = unknown). */
function choose(l, c, baseFp, hasBase, tieBreak) {
  if (!hasBase) return c;                       // first sync: cloud wins
  const lfp = fingerprint(l), cfp = fingerprint(c);
  if (lfp === cfp) return l;
  if (baseFp != null) {
    if (lfp === baseFp) return c;               // only the cloud changed it
    if (cfp === baseFp) return l;               // only this device changed it
  }
  return tieBreak(l, c);                        // both changed (or unknown)
}

const preferNewerRecord = (l, c) => (recordTime(c) > recordTime(l) ? c : l);

/**
 * Records that carry `_fieldTimes` (field -> ISO time it last changed, e.g. a day's skincare
 * log) merge field by field: each field comes from whichever side changed it last, so a
 * morning tick on the phone and a night tick on the laptop both survive.
 */
function mergeFieldwise(l, c) {
  const lt = l._fieldTimes || {}, ct = c._fieldTimes || {};
  const out = { ...preferNewerRecord(l, c) };
  const fields = new Set([...Object.keys(l), ...Object.keys(c)].filter(k => !k.startsWith("_") && k !== "updatedAt" && k !== "createdAt"));
  const times = {};
  fields.forEach(k => {
    const fromCloud = time(ct[k]) > time(lt[k]) || (!(k in l) && k in c);
    const src = fromCloud ? c : l;
    if (k in src) out[k] = src[k]; else delete out[k];
    const t = fromCloud ? ct[k] : lt[k];
    if (t) times[k] = t;
  });
  out._fieldTimes = times;
  out.updatedAt = recordTime(c) > recordTime(l) ? c.updatedAt : l.updatedAt;
  return out;
}

function mergeIdArrays(localArr, cloudArr, dead, baseRecords, hasBase) {
  const order = [];
  const byId = new Map();
  const put = (side, item) => {
    const id = String(item.id);
    if (dead[id]) return;
    if (!byId.has(id)) { order.push(id); byId.set(id, {}); }
    byId.get(id)[side] = item;
  };
  (cloudArr || []).forEach(item => item && item.id != null && put("c", item));
  (localArr || []).forEach(item => item && item.id != null && put("l", item));
  return order.map(id => {
    const { l, c } = byId.get(id);
    if (!l) return c;
    if (!c) return l;
    if (l._fieldTimes && c._fieldTimes && fingerprint(l) !== fingerprint(c)) return mergeFieldwise(l, c);
    return choose(l, c, baseRecords?.[id], hasBase, preferNewerRecord);
  });
}

/**
 * Merge the cloud blob into the local blob. `base` is buildBase() of the blob
 * as it stood after this device's last successful sync, or null if it has
 * never synced.
 */
export function mergeBlobs(local, cloud, base, now = new Date().toISOString()) {
  const b = normaliseBase(base);
  const hasBase = b != null;
  if (!cloud) {
    const tomb = mergeTombstones(local?.[DELETED_KEY], detectLocalDeletions(local, b, now));
    return { ...local, [DELETED_KEY]: tomb };
  }
  const tombstones = mergeTombstones(local[DELETED_KEY], cloud[DELETED_KEY], detectLocalDeletions(local, b, now));

  const merged = {};
  const keys = new Set([...Object.keys(local), ...Object.keys(cloud)]);
  keys.forEach(key => {
    if (key === DELETED_KEY || key === MODIFIED_KEY) return;
    const l = local[key];
    const c = cloud[key];
    const arraysOrMissing = (l == null || Array.isArray(l)) && (c == null || Array.isArray(c));
    if (arraysOrMissing && (isIdArray(l) || isIdArray(c))) {
      merged[key] = mergeIdArrays(l, c, tombstones[key] || {}, b?.records?.[key], hasBase);
      return;
    }
    if (!(key in local)) { merged[key] = c; return; }
    if (!(key in cloud)) { merged[key] = l; return; }
    merged[key] = choose(l, c, b?.values?.[key], hasBase, (lv) => lv);
  });
  merged[DELETED_KEY] = tombstones;
  merged[MODIFIED_KEY] = time(local[MODIFIED_KEY]) >= time(cloud[MODIFIED_KEY]) ? local[MODIFIED_KEY] : cloud[MODIFIED_KEY];
  return merged;
}
