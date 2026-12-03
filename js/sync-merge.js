// Pure merge logic for cloud sync. No browser APIs here, so it can be tested in Node.
//
// The app stores everything as one JSON blob. Two copies of that blob (this
// device's and the cloud's) are reconciled like this:
//   - Every array whose items carry an `id` is merged record by record, so a
//     record added on any device survives. On an id clash the copy with the
//     newer updatedAt wins, otherwise this device's copy wins.
//   - Deletions are tracked as tombstones in `_deleted` ({ collection: { id: isoTime } }),
//     so a record deleted on one device stays deleted everywhere instead of
//     being resurrected by the other copy.
//   - Everything else (profile, settings, active split, drafts...) is taken
//     whole from whichever blob was modified most recently (`_modifiedAt`),
//     except on a device's first sync, where the cloud copy wins.

export const DELETED_KEY = "_deleted";
export const MODIFIED_KEY = "_modifiedAt";

const isIdArray = arr =>
  Array.isArray(arr) && arr.length > 0 && arr.every(item => item && typeof item === "object" && item.id != null);

function time(value) {
  const t = Date.parse(value || "");
  return Number.isNaN(t) ? 0 : t;
}

function recordTime(item) {
  return Math.max(time(item.updatedAt), time(item.modifiedAt));
}

/** Snapshot of the ids present in every id-keyed collection: { collection: [ids] }. */
export function collectIds(blob) {
  const out = {};
  Object.keys(blob || {}).forEach(key => {
    if (isIdArray(blob[key])) out[key] = blob[key].map(item => String(item.id));
  });
  return out;
}

/**
 * Ids that were present at the last successful sync but are gone from `local`
 * now: this device deleted them, by whatever code path.
 */
export function detectLocalDeletions(local, baseIds, now = new Date().toISOString()) {
  const tombstones = {};
  Object.entries(baseIds || {}).forEach(([key, ids]) => {
    if (!Array.isArray(local?.[key])) return;
    const present = new Set(local[key].filter(i => i && i.id != null).map(i => String(i.id)));
    ids.forEach(id => {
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

function mergeIdArrays(localArr, cloudArr, dead) {
  const order = [];
  const byId = new Map();
  const add = (item, preferIncoming) => {
    const id = String(item.id);
    if (dead[id]) return;
    if (!byId.has(id)) { order.push(id); byId.set(id, item); return; }
    const existing = byId.get(id);
    const incomingNewer = recordTime(item) > recordTime(existing);
    const sameAge = recordTime(item) === recordTime(existing);
    if (incomingNewer || (sameAge && preferIncoming)) byId.set(id, item);
  };
  (cloudArr || []).forEach(item => item && item.id != null && add(item, false));
  (localArr || []).forEach(item => item && item.id != null && add(item, true));
  return order.map(id => byId.get(id));
}

/**
 * Merge the cloud blob into the local blob. `baseIds` is collectIds() of the
 * blob as it stood after the last successful sync on this device (or null on
 * a device that has never synced, in which case no local deletions are inferred).
 */
export function mergeBlobs(local, cloud, baseIds, now = new Date().toISOString()) {
  if (!cloud) {
    const tomb = mergeTombstones(local?.[DELETED_KEY], detectLocalDeletions(local, baseIds, now));
    return { ...local, [DELETED_KEY]: tomb };
  }
  const tombstones = mergeTombstones(
    local[DELETED_KEY],
    cloud[DELETED_KEY],
    detectLocalDeletions(local, baseIds, now)
  );
  // A device that has never synced has only defaults or stale settings, so on its
  // first sync the cloud's settings win even if this device saved more recently.
  const neverSynced = baseIds == null;
  const localNewer = !neverSynced && time(local[MODIFIED_KEY]) >= time(cloud[MODIFIED_KEY]);
  const newer = localNewer ? local : cloud;

  const merged = {};
  const keys = new Set([...Object.keys(local), ...Object.keys(cloud)]);
  keys.forEach(key => {
    if (key === DELETED_KEY || key === MODIFIED_KEY) return;
    const l = local[key];
    const c = cloud[key];
    const bothArrays = Array.isArray(l) || Array.isArray(c);
    if (bothArrays && (isIdArray(l) || isIdArray(c)) &&
        (l == null || Array.isArray(l)) && (c == null || Array.isArray(c))) {
      merged[key] = mergeIdArrays(l, c, tombstones[key] || {});
      return;
    }
    if (!(key in local)) { merged[key] = c; return; }
    if (!(key in cloud)) { merged[key] = l; return; }
    merged[key] = newer[key];
  });
  merged[DELETED_KEY] = tombstones;
  merged[MODIFIED_KEY] = localNewer ? local[MODIFIED_KEY] : cloud[MODIFIED_KEY];
  return merged;
}
