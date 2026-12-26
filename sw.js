/* ATLAS sin conexión.
   Cada versión se guarda completa y se sustituye de una vez: nunca se mezclan
   archivos de dos versiones. AL CAMBIAR CUALQUIER ARCHIVO, SUBE ESTE NÚMERO.
   La excepción es js/datos.js, que se consulta siempre primero en la red. */
const VERSION = 4;
const CACHE = "atlas-" + VERSION;
const ARCHIVOS = [
  "./", "manifest.webmanifest", "css/atlas.css", "fuentes/jost.woff2",
  "js/inicio.js", "js/util.js", "js/datos.js", "js/figuras.js", "js/vistas.js", "js/ficha.js", "js/navegacion.js", "js/peso.js",
  "js/motor.js", "js/semana.js", "js/ajuste.js",
  "iconos/atlas-180.png", "iconos/atlas-192.png",
  "img/marca.webp", "img/panorama.webp", "img/primer-plano.webp", "img/borde.webp", "img/visto.svg",
  "img/arce.webp", "img/olas.webp", "img/bambu.webp", "img/sendero.webp", "img/montana.webp", "img/cascada.webp", "img/lago.webp"
];
const ESPERA = 2500;   // con mala cobertura no se hace esperar más

self.addEventListener("install", e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(ARCHIVOS.map(a => new Request(a, { cache: "reload" })));
  await self.skipWaiting();
})()));

self.addEventListener("activate", e => e.waitUntil((async () => {
  const claves = await caches.keys();
  await Promise.all(claves.filter(c => c.startsWith("atlas-") && c !== CACHE).map(c => caches.delete(c)));
  await self.clients.claim();
})()));

async function redPrimero(peticion) {
  const cache = await caches.open(CACHE), guardada = await cache.match(peticion);
  const red = fetch(peticion, { cache: "no-cache" }).then(r => { if (r.ok) cache.put(peticion, r.clone()); return r.ok || !guardada ? r : guardada; });
  if (!guardada) return red;
  return Promise.race([red.catch(() => guardada), new Promise(ok => setTimeout(ok, ESPERA, guardada))]);
}
async function guardadaPrimero(peticion) {
  const cache = await caches.open(CACHE);
  const guardada = await cache.match(peticion.mode === "navigate" ? "./" : peticion);
  return guardada || fetch(peticion);
}

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(url.pathname.endsWith("/js/datos.js") ? redPrimero(e.request) : guardadaPrimero(e.request));
});
