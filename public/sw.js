/**
 * Service Worker offline-first (estrategia App Shell).
 * Precarga recursos estáticos estampados durante el build, excluye llamadas
 * a la API de datos personales y limita el caché local de fotografías a 300 entradas.
 */
const BUILD_ID = "__ALEYA_BUILD_ID__";
const PRECACHE = "__ALEYA_PRECACHE_MANIFEST__";

const SHELL_CACHE = "aleya-shell-" + BUILD_ID;
const IMAGE_CACHE = "aleya-fotos-v1";
const IMAGE_CACHE_MAX = 300;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE);
      const files = Array.isArray(PRECACHE) ? PRECACHE : [];
      // "/index.html" se guarda como "/" (Cloudflare Pages redirige /index.html -> /).
      const urls = ["/"].concat(files.filter((f) => f !== "/index.html"));
      await cache.addAll(urls.map((u) => new Request(u, { cache: "reload" })));
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith("aleya-shell-") && k !== SHELL_CACHE).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

async function trimImageCache() {
  const cache = await caches.open(IMAGE_CACHE);
  const keys = await cache.keys();
  const excess = keys.length - IMAGE_CACHE_MAX;
  for (let i = 0; i < excess; i++) await cache.delete(keys[i]);
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  // Las respuestas "opaque" (sin CORS) ocupan ~7 MB de cuota cada una en Chrome: no se guardan.
  if (response && response.ok && response.type !== "opaque") {
    await cache.put(request, response.clone());
    if (cacheName === IMAGE_CACHE) trimImageCache();
  }
  return response;
}

async function appShell(request) {
  const cache = await caches.open(SHELL_CACHE);
  const shell = await cache.match("/");
  if (shell) return shell;
  try {
    return await fetch(request);
  } catch {
    return new Response(
      "<!doctype html><meta charset=utf-8><title>Sin conexión</title><body style='font-family:system-ui;padding:2rem'>Sin conexión y la app aún no se había guardado en este celular. Abre la app una vez con señal.</body>",
      { headers: { "Content-Type": "text/html; charset=utf-8" } },
    );
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  // Fotos públicas de Supabase Storage: rutas inmutables -> cache-first (ahorra datos prepago).
  if (url.origin !== self.location.origin) {
    if (url.pathname.includes("/storage/v1/object/public/")) {
      event.respondWith(cacheFirst(request, IMAGE_CACHE).catch(() => Response.error()));
    }
    // API de Supabase (datos y PII): nunca se cachea aquí.
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(appShell(request));
    return;
  }

  if (url.pathname.startsWith("/assets/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(cacheFirst(request, SHELL_CACHE));
    return;
  }

  if (url.pathname === "/manifest.json") {
    event.respondWith(
      caches.open(SHELL_CACHE).then(async (cache) => {
        const hit = await cache.match(request);
        const network = fetch(request)
          .then((res) => {
            if (res.ok) cache.put(request, res.clone());
            return res;
          })
          .catch(() => hit);
        return hit || network;
      }),
    );
  }
});
