/* ATLAS sin conexión.
   Cada versión se guarda completa y se sustituye de una vez: nunca se mezclan
   archivos de dos versiones. AL CAMBIAR CUALQUIER ARCHIVO, SUBE ESTE NÚMERO.
   La excepción es js/datos.js, que se consulta siempre primero en la red. */
const VERSION = 6;
const CACHE = "atlas-" + VERSION;
const ARCHIVOS = [
  "./", "manifest.webmanifest", "css/atlas.css", "fuentes/jost.woff2", "iconos/atlas-180.png",
  "iconos/atlas-192.png", "js/agua.js", "js/ajuste.js", "js/ajustes.js", "js/almacen.js",
  "js/ambiente.js", "js/datos.js", "js/diario.js", "js/equilibrio.js", "js/escena.js",
  "js/fechas.js", "js/ficha.js", "js/figuras.js", "js/fuego.js", "js/habito.js",
  "js/habitos.js", "js/inicio-vivo.js", "js/inicio.js", "js/motor.js", "js/mundo.js",
  "js/navegacion.js", "js/peso.js", "js/recoleccion.js", "js/semana.js", "js/sesion.js",
  "js/tierra.js", "js/util.js", "img/marca.webp", "img/visto.svg", "arte/agua-charcas.webp",
  "arte/agua-gris.webp", "arte/agua-luz.webp", "arte/amanecer.webp", "arte/arbol-0.webp", "arte/arbol-1.webp",
  "arte/arbol-2.webp", "arte/arbol-3.webp", "arte/arbol-4.webp", "arte/arce.webp", "arte/bambu.webp",
  "arte/brotes.webp", "arte/cascada.webp", "arte/filo-lado.webp", "arte/filo-pie.webp", "arte/lago.webp",
  "arte/lluvia.webp", "arte/luna.webp", "arte/montana.webp", "arte/olas.webp", "arte/panorama.webp",
  "arte/papel.webp", "arte/sendero.webp", "arte/valle-medio-gris.webp", "arte/valle-medio-luz.webp", "arte/valle-pleno-gris.webp",
  "arte/valle-pleno-luz.webp", "arte/valle-seco-gris.webp", "arte/valle-seco-luz.webp"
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
