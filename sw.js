/* Guarda ATLAS en el dispositivo para consultarla sin conexión.
   Con conexión pide siempre la versión publicada, así que los cambios en
   datos.js se ven al volver a abrir. Si cambias una imagen, sube el número. */
const CACHE = "atlas-2";
const ARCHIVOS = [
  "./", "css/estilos.css?v=2", "js/datos.js?v=2", "js/figuras.js?v=2", "js/app.js?v=2",
  "manifest.webmanifest", "fuentes/jost.woff2", "iconos/icono-180.png", "iconos/icono-192.png",
  "img/portada.webp", "img/arce.webp", "img/olas.webp", "img/bambu.webp", "img/sendero.webp",
  "img/montana.webp", "img/cascada.webp", "img/lago.webp"
];
self.addEventListener("install", e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("atlas-") && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));

async function redPrimero(req) {
  const cache = await caches.open(CACHE);
  const guardada = await cache.match(req) || (req.mode === "navigate" ? await cache.match("./") : undefined);
  const red = fetch(req, { cache: "no-cache" }).then(r => { if (r.ok) cache.put(req, r.clone()); return r; });
  if (!guardada) return red;
  red.catch(() => {});
  const espera = new Promise(r => setTimeout(r, 2500, guardada));   // cobertura mala: no hacer esperar
  return Promise.race([red.catch(() => guardada), espera]);
}
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (/\.(webp|png|woff2)$/.test(u.pathname)) e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
  else e.respondWith(redPrimero(e.request));
});
