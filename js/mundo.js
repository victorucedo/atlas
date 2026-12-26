/* El mundo vivo: compone el valle, el agua y el árbol según la vitalidad de cada elemento.

   No simula nada: superpone pinturas que comparten geometría y mezcla su opacidad, y hace
   brotar hojas, hierba y flores una a una, cada una en su propio umbral. Por eso cambia de
   forma continua. Solo se dibuja cuando el estado cambia; el resto del tiempo está quieto y
   la vida (vaivén, brillos, partículas) la ponen CSS y ambiente.js.

   Cuerpo: tronco, raíces, ramas, terreno y hierba · Mente: agua, juncos, nenúfares y flores
   Alma: luz, calidez y resplandor · Los tres juntos: la copa y la floración. */
import { $, entre, quieto } from "./util.js";
import { BASE, REFLEJO, SOL, HOJAS, SUELO, HUELLAS } from "./escena.js";

const L = 1200, MAXIMO = 1120, C = 128, DURA = 1700;
const NOMBRES = ["valle-seco-gris", "valle-medio-gris", "valle-pleno-gris", "valle-seco-luz", "valle-medio-luz", "valle-pleno-luz",
  "agua-charcas", "agua-gris", "agua-luz", "arbol-0", "arbol-1", "arbol-2", "arbol-3", "arbol-4", "brotes"];
const FILA = [7, 8, 9, 9], TALLA = [.5, .4, .62, .5];
const img = {};
let fondo, arbol, frente, aux, lado = 0, listo = false, visto = null, meta = null;

const paso = (a, b, x) => { x = entre((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const lienzo = () => { const c = document.createElement("canvas"); c.width = c.height = lado; const x = c.getContext("2d"); x.setTransform(lado / L, 0, 0, lado / L, 0, 0); return x; };

/** De la vitalidad (0–1) a lo que se ve. `t, a, f` son los elementos; `g`, el equilibrio; `r`, el arraigo del Cuerpo. */
export function aspecto({ t, a, f, g, r = 0, huellas = 0 }) {
  return {
    tronco: entre(t * .82 + r * .2, 0, 1),
    hojas: entre((g * .6 + t * .4 - .13) / .74, 0, 1) ** 1.55,
    salud: paso(.06, .62, a * .6 + g * .4),
    flor: .36 * paso(.66, .98, g) * paso(.5, .85, a),
    suelo: entre(t * 1.02, 0, 1), hierba: entre((t - .16) / .72, 0, 1),
    charcas: paso(.03, .24, a), agua: paso(.20, .56, a), orilla: a,
    luz: paso(.16, .88, f), apagado: paso(.30, .04, g), huellas
  };
}

function capa(x, nombre, alfa) { if (alfa > .004) { x.globalAlpha = Math.min(1, alfa); x.drawImage(img[nombre], 0, 0, L, L); } }
function brote(x, fila, col, px, py, talla, crece, ox = .5, oy = .5) {
  const q = C * talla * (.35 + .65 * crece);
  x.globalAlpha = Math.min(1, crece * 1.6);
  x.drawImage(img.brotes, col * C, fila * C, C, C, px - q * ox, py - q * oy, q, q);
}
const crecida = (cuanto, umbral, ancho = .16) => entre((cuanto * (1 + ancho) - umbral) / ancho, 0, 1);

function pintarArbol(x, s) {
  x.clearRect(0, 0, L, L);
  // El tronco engorda añadiendo capas: la anterior nunca se quita, así no hay parpadeo.
  const k = s.tronco * 4, i = Math.min(3, Math.floor(k));
  x.globalAlpha = 1; x.drawImage(img["arbol-" + i], 160, 100, 880, 880);
  x.globalAlpha = k - i; if (k - i > .01) x.drawImage(img["arbol-" + (i + 1)], 160, 100, 880, 880);
  for (const [hx, hy, c, e, u] of HOJAS) {
    const n = crecida(s.hojas, u);
    if (n <= 0) continue;
    const fila = c >> 3, col = c & 7, sano = entre(s.salud * 1.5 - u * .5, 0, 1);
    if (sano < 1) brote(x, 3 + fila, col, hx, hy, e, n);
    if (sano > 0) { const a = x.globalAlpha = Math.min(1, n * 1.6) * sano, q = C * e * (.35 + .65 * n); if (a > .01) x.drawImage(img.brotes, col * C, fila * C, C, C, hx - q / 2, hy - q / 2, q, q); }
  }
  if (s.flor > 0) for (const [hx, hy, c, e, u, f] of HOJAS) if (f) { const n = crecida(s.flor, u); if (n > 0) brote(x, 6, c & 7, hx + 4, hy - 5, e * .8, n); }
  // La luz del Alma entra por la derecha y deja la izquierda en sombra fría.
  x.globalCompositeOperation = "source-atop"; x.globalAlpha = 1;
  const oro = x.createRadialGradient(SOL[0], SOL[1], 40, SOL[0], SOL[1], 760);
  oro.addColorStop(0, `rgba(255,190,96,${.44 * s.luz})`); oro.addColorStop(.55, `rgba(255,150,70,${.13 * s.luz})`); oro.addColorStop(1, "rgba(255,140,60,0)");
  x.fillStyle = oro; x.fillRect(0, 0, L, L);
  const frio = x.createLinearGradient(150, 700, 900, 300);
  frio.addColorStop(0, `rgba(24,30,74,${.40 - .06 * s.luz})`); frio.addColorStop(1, "rgba(24,30,74,0)");
  x.fillStyle = frio; x.fillRect(0, 0, L, L);
  if (s.luz < 1) { x.fillStyle = `rgba(92,104,120,${.20 * (1 - s.luz)})`; x.fillRect(0, 0, L, L); }
  x.globalCompositeOperation = "source-over";
}
function pintarSuelo(x, s, delante) {
  for (const [sx, sy, tipo, c, e, u] of SUELO) {
    if ((sy >= BASE[1] - 4) !== delante) continue;
    const n = tipo === 0 ? crecida(s.hierba, u) : tipo === 1 ? crecida(paso(.42, .96, s.orilla) * paso(.3, .7, s.suelo), u) : tipo === 2 ? crecida(paso(.30, .8, s.orilla), u) : crecida(paso(.55, .98, s.orilla), u);
    if (n > 0) brote(x, FILA[tipo], c + (tipo === 3 ? 4 : 0), sx, sy, e * TALLA[tipo], n, .5, tipo < 3 ? .95 : .55);
  }
  HUELLAS.slice(0, Math.ceil(s.huellas)).forEach(([hx, hy, e], i) => {
    if ((hy >= BASE[1] - 4) === delante) brote(x, 10, (i * 3) % 8, hx, hy, e < .5 ? e * .95 : e * .62, entre(s.huellas - i, 0, 1), .5, .86);
  });
}
function pintarFondo(x, s) {
  const k = entre(s.suelo, 0, 1) * 2, i = k < 1 ? 0 : 1, t = k - i, V = ["seco", "medio", "pleno"];
  x.globalAlpha = 1; x.clearRect(0, 0, L, L);
  capa(x, `valle-${V[i]}-gris`, 1); capa(x, `valle-${V[i + 1]}-gris`, t);
  if (s.luz > .004) {
    // Se mezclan aparte los dos terrenos cálidos para que la luz no se sume dos veces.
    aux.globalAlpha = 1; aux.clearRect(0, 0, L, L); capa(aux, `valle-${V[i]}-luz`, 1); capa(aux, `valle-${V[i + 1]}-luz`, t);
    x.globalAlpha = s.luz; x.drawImage(aux.canvas, 0, 0, L, L);
  }
  capa(x, "agua-charcas", s.charcas * (1 - s.agua)); capa(x, "agua-gris", s.agua); capa(x, "agua-luz", s.agua * s.luz);
  if (s.agua > .1) {
    aux.globalAlpha = 1; aux.clearRect(0, 0, L, L);
    aux.save(); aux.translate(0, REFLEJO * 2 - 60); aux.scale(1, -1); aux.drawImage(arbol.canvas, 0, 0, L, L); aux.restore();
    aux.globalCompositeOperation = "destination-in"; aux.drawImage(img["agua-luz"], 0, 0, L, L); aux.globalCompositeOperation = "source-over";
    x.globalAlpha = .34 * s.agua; x.drawImage(aux.canvas, 0, 0, L, L);
  }
  pintarSuelo(x, s, false);
  x.globalAlpha = 1;
}
function sombraFinal(x, s, atop) {
  if (atop) x.globalCompositeOperation = "source-atop";
  x.globalAlpha = 1;
  if (s.apagado > 0) { x.fillStyle = `rgba(52,56,66,${.24 * s.apagado})`; x.fillRect(0, 0, L, L); }
  const v = x.createRadialGradient(640, 520, 420, 640, 520, 900);
  v.addColorStop(0, "rgba(20,24,58,0)"); v.addColorStop(1, `rgba(20,24,58,${.16 + .24 * s.luz})`);
  x.fillStyle = v; x.fillRect(0, 0, L, L);
  x.globalCompositeOperation = "source-over";
}
function dibujar(e) {
  const s = aspecto(e);
  pintarArbol(arbol, s);
  pintarFondo(fondo, s);
  frente.clearRect(0, 0, L, L); pintarSuelo(frente, s, true);
  // La hierba recién brotada nace apagada y se aviva con el terreno.
  frente.globalCompositeOperation = "source-atop"; frente.globalAlpha = 1; frente.fillStyle = `rgba(104,94,58,${.5 * (1 - paso(.2, .8, s.suelo))})`; frente.fillRect(0, 0, L, L); frente.globalCompositeOperation = "source-over";
  sombraFinal(fondo, s, false); sombraFinal(arbol, s, true); sombraFinal(frente, s, true);
  const v = $("#vivo").style;
  v.setProperty("--luz", s.luz.toFixed(3)); v.setProperty("--agua", s.agua.toFixed(3));
}

const mezcla = (a, b, k) => Object.fromEntries(Object.keys(b).map(c => [c, (a[c] ?? b[c]) + (b[c] - (a[c] ?? b[c])) * k]));
const distinto = (a, b) => !a || Object.keys(b).some(k => Math.abs((a[k] ?? 0) - b[k]) > 5e-4);
const ETAPAS = 6;
let turno = 0;
const espera = ms => new Promise(ok => setTimeout(ok, ms));
/** Copia lo que se ve ahora en los lienzos de encima; al fundirse descubren el estado nuevo. */
function congelar() {
  for (const [id, x] of [["fondo", fondo], ["arbol", arbol], ["frente", frente]]) {
    const c = $("#antes-" + id), y = c.getContext("2d");
    if (c.width !== lado) c.width = c.height = lado;
    y.clearRect(0, 0, lado, lado); y.drawImage(x.canvas, 0, 0);
  }
}
/* Crecer no es redibujar en cada fotograma: son de una a seis pinturas, según lo grande que sea
   el cambio, unidas por fundidos que mueve la tarjeta gráfica. Marcar una tarea cuesta una sola. */
async function crecer(fin, ms) {
  const mio = ++turno, v = $("#vivo"), desde = visto;
  const salto = Math.max(...Object.keys(fin).map(k => k === "huellas" ? Math.abs(fin[k] - desde[k]) / 3 : Math.abs(fin[k] - desde[k])));
  const n = entre(Math.ceil(salto / .13), 1, ETAPAS), tramo = Math.max(420, ms / n);
  for (let i = 1; i <= n; i++) {
    congelar();
    v.classList.remove("fundiendo"); v.classList.add("congelado");
    visto = i === n ? fin : mezcla(desde, fin, i / n);
    dibujar(visto);
    void v.offsetWidth;
    v.style.setProperty("--fundido", tramo + "ms");
    v.classList.replace("congelado", "fundiendo");
    await espera(tramo);
    if (mio !== turno) return;   // ha llegado un cambio nuevo: sigue desde aquí
  }
  v.classList.remove("fundiendo");
}
/** Lleva el mundo a un estado. Con `animado`, crece desde lo último que se vio. */
export function llevarMundo(estado, animado = true, ms = DURA) {
  if (!distinto(meta, estado)) return;
  meta = { ...estado };
  if (!listo) return;
  if (!animado || quieto() || !visto || document.hidden) { turno++; $("#vivo").classList.remove("fundiendo", "congelado"); visto = meta; dibujar(meta); return; }
  crecer(meta, ms);
}
export const mundoVisto = () => visto;

function medir() {
  const v = $("#vivo"), mayor = Math.max(v.clientWidth, v.clientHeight), n = Math.round(Math.min(MAXIMO, Math.max(600, mayor * Math.min(devicePixelRatio || 1, 2.5))) / 40) * 40;
  if (n === lado) return false;
  lado = n;
  [fondo, arbol, frente] = ["fondo", "arbol", "frente"].map(id => { const c = $("#mundo-" + id); c.width = c.height = lado; const x = c.getContext("2d"); x.setTransform(lado / L, 0, 0, lado / L, 0, 0); return x; });
  aux = lienzo();
  return true;
}
/** Carga las pinturas una vez. `inicial` es lo último que se vio en este dispositivo. */
export async function prepararMundo(inicial) {
  const cargas = NOMBRES.map(async n => { const i = new Image(); i.decoding = "async"; i.src = `arte/${n}.webp`; await i.decode(); img[n] = i; });
  try { await Promise.all(cargas); } catch { return false; }
  medir();
  listo = true;
  const fin = meta;
  visto = inicial && fin ? mezcla(inicial, inicial, 1) : fin;
  if (visto) dibujar(visto);
  $("#vivo").classList.add("listo");
  addEventListener("resize", () => { if (medir() && visto) dibujar(visto); });
  if (fin && visto !== fin) { meta = null; setTimeout(() => llevarMundo(fin), 450); }
  return true;
}
