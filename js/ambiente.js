/* Partículas ambientales: hojas, ondas en el agua y brasas. Un solo lienzo activo
   cada vez, a 30 imágenes por segundo, y nada si se pide reducir movimiento. */
import { $, $$, quieto } from "./util.js";

const HOJAS = ["#5f8a55", "#86a552", "#a9b45c", "#b8452c"], azar = (a, b) => a + Math.random() * (b - a);
const nivel = { hojas: .5, agua: .5, brasas: .5 };
let lienzo = null, ctx, W, H, xs = [], cuadro = 0, ultimo = 0;

/** Cuánto hay de cada cosa en Equilibrio, según la presencia de cada elemento. */
export const intensidad = v => Object.assign(nivel, v);

const NACER = {
  hojas: () => ({ t: "hojas", x: azar(-20, W), y: azar(-30, H * .4), v: azar(10, 24), g: azar(0, 6), r: azar(3, 5.5), c: HOJAS[Math.random() * HOJAS.length | 0], vida: 1 }),
  agua: () => ({ t: "agua", x: azar(0, W), y: H * azar(.74, .97), r: 1, max: azar(14, 34), vida: 1 }),
  lluvia: () => ({ t: "agua", x: azar(0, W), y: H * azar(.62, .92), r: 1, max: azar(10, 26), vida: 1 }),
  brasas: () => ({ t: "brasas", x: azar(W * .25, W), y: H * azar(.6, 1), v: azar(8, 22), g: azar(0, 6), r: azar(1, 2.4), vida: 1 })
};
const MEZCLA = { equilibrio: () => ({ hojas: 7 * nivel.hojas, agua: 6 * nivel.agua, brasas: 9 * nivel.brasas }), tierra: () => ({ hojas: 9 }), agua: () => ({ lluvia: 8 }), fuego: () => ({ brasas: 18 }) };

function mover(p, s) {
  if (p.t === "hojas") { p.g += s * 1.6; p.y += p.v * s; p.x += (12 + Math.sin(p.g) * 16) * s; if (p.y > H * .86) p.vida -= s; }
  else if (p.t === "agua") { p.r += (p.max - p.r) * s * .9; p.vida -= s * .5; }
  else { p.g += s * 2; p.y -= p.v * s; p.x += Math.sin(p.g) * 9 * s; p.vida -= s * .16; }
}
function pintar(p) {
  ctx.globalAlpha = Math.max(0, Math.min(1, p.vida)) * (p.t === "agua" ? .5 : .85);
  if (p.t === "hojas") { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.g); ctx.fillStyle = p.c; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * .42 * (.5 + .5 * Math.abs(Math.cos(p.g * .7))), 0, 0, 7); ctx.fill(); ctx.restore(); }
  else if (p.t === "agua") { ctx.strokeStyle = "#f4fafb"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * .26, 0, 0, 7); ctx.stroke(); }
  else { ctx.fillStyle = "#ef7a34"; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha *= .22; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.2, 0, 7); ctx.fill(); }
}
function paso(ahora) {
  cuadro = requestAnimationFrame(paso);
  if (ahora - ultimo < 32) return;
  const s = Math.min(.1, (ahora - ultimo) / 1000);
  ultimo = ahora;
  ctx.clearRect(0, 0, W, H);
  xs = xs.filter(p => p.vida > 0 && p.x < W + 30);
  for (const [t, n] of Object.entries(MEZCLA[lienzo.dataset.ambiente]())) {
    const suyo = t === "lluvia" ? "agua" : t;
    if (xs.filter(p => p.t === suyo).length < n && Math.random() < .07) xs.push(NACER[t]());
  }
  for (const p of xs) { mover(p, s); pintar(p); }
}
function medir() {
  const e = Math.min(2, devicePixelRatio || 1);
  W = lienzo.clientWidth; H = lienzo.clientHeight;
  lienzo.width = W * e; lienzo.height = H * e;
  ctx = lienzo.getContext("2d");
  ctx.setTransform(e, 0, 0, e, 0, 0);
}
/** Pone en marcha el lienzo de una pantalla y detiene el anterior. null los para todos. */
export function activarAmbiente(nombre) {
  cancelAnimationFrame(cuadro);
  if (ctx) ctx.clearRect(0, 0, W, H);
  if (nombre) lienzo = $(`[data-ambiente=${nombre}]`);
  xs = [];
  if (!nombre || !lienzo || quieto() || document.hidden) return;
  medir();
  ultimo = performance.now();
  cuadro = requestAnimationFrame(paso);
}
