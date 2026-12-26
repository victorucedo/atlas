/* ATLAS sin conexión.
   Cada versión se guarda completa y se sustituye de una vez: nunca se mezclan
   archivos de dos versiones. AL CAMBIAR CUALQUIER ARCHIVO, SUBE ESTE NÚMERO.
   La excepción es js/datos.js, que se consulta siempre primero en la red. */
const VERSION = 5;
const CACHE = "atlas-" + VERSION;
const ARCHIVOS = [
  "./", "manifest.webmanifest", "css/atlas.css", "fuentes/jost.woff2", "iconos/atlas-180.png", "iconos/atlas-192.png",
  "js/util.js", "js/fechas.js", "js/datos.js", "js/almacen.js", "js/motor.js", "js/equilibrio.js",
  "js/habitos.js", "js/semana.js", "js/ajustes.js", "js/ficha.js", "js/figuras.js", "js/ajuste.js",
  "js/tierra.js", "js/peso.js", "js/agua.js", "js/fuego.js", "js/habito.js", "js/diario.js",
  "js/sesion.js", "js/ambiente.js", "js/inicio-vivo.js", "js/navegacion.js", "js/inicio.js",
  "img/marca.webp", "img/borde.webp", "img/mundo.webp", "img/mundo-frente.webp", "img/vivo-fondo.webp", "img/vivo-halo.webp",
  "img/vivo-sol.webp", "img/vivo-agua1.webp", "img/vivo-agua2.webp", "img/arbol-tronco.webp", "img/arbol-copa1.webp", "img/arbol-copa2.webp",
  "img/arbol-copa3.webp", "img/arce.webp", "img/olas.webp", "img/bambu.webp", "img/sendero.webp", "img/montana.webp",
  "img/cascada.webp", "img/lago.webp", "img/luna.webp", "img/lluvia.webp", "img/amanecer.webp", "img/visto.svg"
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
