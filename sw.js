/* Galaxy UART hors ligne : la page en ligne d'abord, la dernière copie si le réseau manque ou traîne.
   Rien d'autre que cette page n'est gardé, et rien n'est envoyé. */
const CACHE = "galaxy-uart-1";
const FICHIERS = ["./", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png"];
const RACINE = new URL("./", location.href);
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(L => Promise.all(L.filter(n => n.startsWith("galaxy-uart-") && n !== CACHE).map(n => caches.delete(n))))
  .then(() => self.clients.claim())));
async function page() {
  const c = await caches.open(CACHE), vieille = await c.match("./");
  const neuve = fetch("./", { cache: "no-cache" }).then(async r => { if (r.ok) await c.put("./", r.clone()); return r; });
  if (!vieille) return neuve;
  return Promise.race([neuve.then(r => r.ok ? r : vieille, () => vieille), new Promise(ok => setTimeout(ok, 4000, vieille))]);
}
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== RACINE.origin) return;
  if (e.request.mode === "navigate" && (u.pathname === RACINE.pathname || u.pathname === RACINE.pathname + "index.html")) e.respondWith(page());
  else if (FICHIERS.slice(1).some(f => u.pathname === RACINE.pathname + f)) e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
