// Service worker: makes the app installable, keeps it working offline, and stops it
// from ever running a stale copy.
//
// App files (this site): network first, revalidated with the server every time
// (cache: "no-cache"), so a new deploy shows up on the next open. The saved copy is only
// used when there's no connection.
// Libraries and fonts from CDNs (Supabase client, Google Fonts): versioned URLs, so they
// are served from the saved copy first, which also lets sign-in work offline.
// Supabase API calls are never cached.

const CACHE = "reacher-v2";
const NETWORK_TIMEOUT_MS = 4000;
const CDN_HOSTS = ["esm.sh", "fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(["./", "index.html", "style.css", "blueprint.css", "js/main.js", "js/cloud.js", "vendor/supabase-js-2.49.4.js", "manifest.webmanifest"]))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

// The page sends every file it loaded (the whole ES module graph, icons, fonts) right after
// registering, so the first online visit, which this worker didn't control yet, still
// leaves a complete copy for an offline launch.
self.addEventListener("message", event => {
  const msg = event.data;
  if (!msg || msg.type !== "cache-urls" || !Array.isArray(msg.urls)) return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(msg.urls.map(async u => {
      try {
        const url = new URL(u, self.location.href);
        const same = url.origin === self.location.origin;
        if (!same && !CDN_HOSTS.includes(url.hostname)) return;
        if (await cache.match(url.href, { ignoreSearch: same })) return;
        const res = await fetch(url.href, same ? { cache: "no-cache" } : { mode: "no-cors" });
        if (res.ok || res.type === "opaque") await cache.put(url.href, res);
      } catch { /* best effort */ }
    }));
  })());
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    event.respondWith(networkFirst(req));
  } else if (CDN_HOSTS.includes(url.hostname)) {
    event.respondWith(cacheFirst(req));
  }
  // Everything else (Supabase API/storage, ntfy) goes straight to the network.
});

async function networkFirst(req) {
  const cache = await caches.open(CACHE);
  try {
    // A weak gym signal shouldn't leave the app hanging: after a few seconds with no answer,
    // fall back to the saved copy (the fresh one still lands in the cache for next time).
    const network = fetch(req, { cache: "no-cache" }).then(res => {
      if (res.ok) cache.put(req, res.clone());
      return res;
    });
    const saved = cache.match(req, { ignoreSearch: true });
    const timeout = new Promise(resolve => setTimeout(resolve, NETWORK_TIMEOUT_MS));
    const first = await Promise.race([network, timeout.then(() => saved)]);
    if (first) return first;
    return await network;
  } catch (err) {
    const saved = await cache.match(req, { ignoreSearch: true });
    if (saved) return saved;
    if (req.mode === "navigate") {
      const shell = await cache.match("index.html");
      if (shell) return shell;
    }
    throw err;
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(req);
  if (saved) return saved;
  const fresh = await fetch(req);
  if (fresh.ok || fresh.type === "opaque") cache.put(req, fresh.clone());
  return fresh;
}
