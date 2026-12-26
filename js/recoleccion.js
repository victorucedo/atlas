/* Recolección: al completar algo se desprende un fragmento de tierra, una gota o una llama
   del punto que se ha tocado, sube y se deshace en luz. Es solo la parte visible: lo que
   cuenta ya está guardado en el registro antes de que esto empiece.

   Un único lienzo a pantalla completa que solo trabaja mientras hay algo en el aire. */
import { $, quieto } from "./util.js";

const MAX_VUELOS = 10, MAX_CHISPAS = 240;
const COLOR = {
  tierra: { luz: "255,214,120", alma: "150,190,84", chispa: ["#ffe2a0", "#b9d46a", "#c98f4e"] },
  agua: { luz: "190,240,255", alma: "64,170,205", chispa: ["#ecfcff", "#8fdcf2", "#3fa9cf"] },
  fuego: { luz: "255,226,150", alma: "255,120,44", chispa: ["#fff0b8", "#ffb04d", "#ff6a2b"] }
};
let lienzo, x, W = 0, H = 0, vuelos = [], chispas = [], choques = [], cuadro = 0, antes = 0, punto = null, alLlegar = () => {};
const sellos = {};
const azar = (a, b) => a + Math.random() * (b - a);

/* ---------- Dibujos, hechos una sola vez ---------- */

function sello(n, pinta) {
  const c = document.createElement("canvas"); c.width = c.height = n;
  const p = c.getContext("2d"); p.translate(n / 2, n / 2); pinta(p, n / 2);
  return c;
}
const halo = rgb => sello(128, (p, r) => { const g = p.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(${rgb},.95)`); g.addColorStop(.22, `rgba(${rgb},.42)`); g.addColorStop(.6, `rgba(${rgb},.10)`); g.addColorStop(1, `rgba(${rgb},0)`); p.fillStyle = g; p.fillRect(-r, -r, r * 2, r * 2); });
const FORMAS = {
  // Fragmento de roca con musgo y vetas encendidas
  tierra: p => {
    const caras = [[[-4, -34], [20, -22], [6, -4], [-14, -10]], [[20, -22], [30, 4], [8, 10], [6, -4]], [[-14, -10], [6, -4], [8, 10], [-8, 16], [-28, 4]], [[8, 10], [30, 4], [16, 28], [-2, 32], [-8, 16]], [[-28, 4], [-8, 16], [-2, 32], [-18, 24]]];
    ["#c5cf74", "#f0c678", "#7c8f4a", "#9c6b44", "#4d4a3c"].forEach((c, i) => { p.fillStyle = c; p.beginPath(); caras[i].forEach(([a, b], k) => k ? p.lineTo(a, b) : p.moveTo(a, b)); p.closePath(); p.fill(); });
    p.strokeStyle = "#ffe9a8"; p.lineWidth = 2.4; p.lineJoin = "round"; p.beginPath(); p.moveTo(-14, -10); p.lineTo(6, -4); p.lineTo(8, 10); p.lineTo(-2, 32); p.moveTo(8, 10); p.lineTo(30, 4); p.stroke();
  },
  agua: p => {
    const g = p.createLinearGradient(-14, -36, 14, 30); g.addColorStop(0, "#d9f7ff"); g.addColorStop(.45, "#6fcbe6"); g.addColorStop(1, "#1f7fa8");
    p.fillStyle = g; p.beginPath(); p.moveTo(0, -38); p.bezierCurveTo(8, -18, 24, -4, 24, 12); p.bezierCurveTo(24, 26, 13, 34, 0, 34); p.bezierCurveTo(-13, 34, -24, 26, -24, 12); p.bezierCurveTo(-24, -4, -8, -18, 0, -38); p.fill();
    p.fillStyle = "rgba(255,255,255,.85)"; p.beginPath(); p.ellipse(-9, 8, 4.5, 10, .35, 0, 7); p.fill();
    p.strokeStyle = "rgba(214,248,255,.8)"; p.lineWidth = 2.5; p.beginPath(); p.arc(0, 11, 17, .3, 1.5); p.stroke();
  },
  fuego: p => {
    const llama = (e, c, dy) => { p.save(); p.translate(0, dy); p.scale(e, e); p.fillStyle = c; p.beginPath(); p.moveTo(3, -42); p.bezierCurveTo(8, -22, 27, -10, 25, 12); p.bezierCurveTo(24, 28, 12, 36, 0, 36); p.bezierCurveTo(-14, 36, -25, 27, -25, 11); p.bezierCurveTo(-25, 0, -17, -7, -13, -17); p.bezierCurveTo(-9, -8, -5, -6, -2, -8); p.bezierCurveTo(-7, -22, -2, -32, 3, -42); p.fill(); p.restore(); };
    llama(1, "#e8481c", 0); llama(.74, "#ff8f2e", 8); llama(.46, "#ffd766", 16); llama(.24, "#fffbe2", 23);
  }
};

/* ---------- Movimiento ---------- */

const curva = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
/** Se demora al desprenderse, acelera y llega suave. */
const ritmo = t => t < .5 ? 5.2 * t * t * t * (1 - .23 * (.5 - t)) / 1.3 : 1 - (1 - t) ** 2.4 * 2.64;

function chispa(px, py, vx, vy, c, r, vida, peso = 0) { if (chispas.length < MAX_CHISPAS) chispas.push({ px, py, vx, vy, c, r, vida, total: vida, peso }); }

function volar(v, s) {
  v.t += s / v.dura;
  const t = Math.min(1, v.t), k = Math.max(0, Math.min(1, ritmo(t)));
  const px = curva(v.x0, v.x1, v.x2, v.x3, k), py = curva(v.y0, v.y1, v.y2, v.y3, k), vx = px - (v.px ?? px), vy = py - (v.py ?? py);
  v.px = px; v.py = py;
  // Nace pequeño, se acerca a quien mira y se aleja hacia el árbol.
  const talla = (t < .16 ? t / .16 * 1.15 : 1.15 - .55 * ((t - .16) / .84) ** 1.6) * v.talla;
  v.giro += v.vg * s;
  v.deja += Math.hypot(vx, vy);
  while (v.deja > 9) { v.deja -= 9; const c = COLOR[v.e].chispa; chispa(px + azar(-5, 5), py + azar(-5, 5), -vx * 3 + azar(-12, 12), -vy * 2 + azar(-10, 16), c[Math.random() * 3 | 0], azar(1, 2.6), azar(.35, .75), v.e === "fuego" ? -26 : 34); }
  x.globalCompositeOperation = "lighter";
  x.globalAlpha = .75 * Math.min(1, t * 9); const h = 112 * talla; x.drawImage(sellos["halo-" + v.e], px - h / 2, py - h / 2, h, h);
  x.globalCompositeOperation = "source-over"; x.globalAlpha = Math.min(1, t * 9);
  const estira = Math.min(.28, Math.hypot(vx, vy) * .012), q = 50 * talla;
  x.save(); x.translate(px, py); if (v.e === "tierra") x.rotate(v.giro); else x.rotate(Math.atan2(vx, -vy) * .8 + Math.sin(v.giro) * .1); x.scale(1 - estira, 1 + estira); x.drawImage(sellos[v.e], -q / 2, -q / 2, q, q); x.restore();
  if (v.t >= 1) { chocar(v); return false; }
  return true;
}
function chocar(v) {
  choques.push({ e: v.e, px: v.x3, py: v.y3, t: 0 });
  const c = COLOR[v.e].chispa, n = 20;
  for (let i = 0; i < n; i++) { const a = v.enArbol ? azar(0, 6.283) : azar(.15, 2.99), f = azar(40, 190); chispa(v.x3, v.y3, Math.cos(a) * f, Math.sin(a) * f * .8, c[i % 3], azar(1.2, 3.2), azar(.45, 1.05), v.e === "fuego" ? -30 : v.e === "agua" ? 190 : 120); }
  alLlegar(v.e, v.enArbol);
}
function destello(d, s) {
  d.t += s / .62;
  const t = Math.min(1, d.t), va = (1 - t) ** 2;
  x.globalCompositeOperation = "lighter"; x.globalAlpha = va;
  const r = 60 + 170 * (1 - (1 - t) ** 3); x.drawImage(sellos["luz-" + d.e], d.px - r, d.py - r * .62, r * 2, r * 1.24);
  x.globalAlpha = va * .8; x.strokeStyle = `rgba(${COLOR[d.e].luz},1)`; x.lineWidth = 2.4 * (1 - t) + .4;
  x.beginPath(); x.ellipse(d.px, d.py, r * .62, r * .30, 0, 0, 6.283); x.stroke();
  return d.t < 1;
}
function paso(ahora) {
  const s = Math.min(.05, (ahora - antes) / 1000); antes = ahora;
  // Si se ha abierto una ficha, el lienzo la acompaña: una ficha modal tapa todo lo demás.
  situar();
  x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.clearRect(0, 0, W, H);
  choques = choques.filter(d => destello(d, s));
  x.globalCompositeOperation = "lighter";
  chispas = chispas.filter(p => { p.vida -= s; p.vy += p.peso * s; p.vx *= 1 - 1.6 * s; p.px += p.vx * s; p.py += p.vy * s; if (p.vida <= 0) return false; const k = p.vida / p.total; x.globalAlpha = k; x.fillStyle = p.c; x.beginPath(); x.arc(p.px, p.py, p.r * (.4 + .6 * k), 0, 6.283); x.fill(); return true; });
  vuelos = vuelos.filter(v => volar(v, s));
  if (vuelos.length || chispas.length || choques.length) cuadro = requestAnimationFrame(paso);
  else { cuadro = 0; x.clearRect(0, 0, W, H); lienzo.hidden = true; }
}
function situar() {
  const f = $("#ficha"), casa = f.open && !f.classList.contains("cerrando") ? f : document.body;
  if (lienzo.parentNode !== casa) casa.append(lienzo);
  if (innerWidth !== W || innerHeight !== H) { const e = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; lienzo.width = W * e; lienzo.height = H * e; x.setTransform(e, 0, 0, e, 0, 0); }
}
function dibujos() {
  if (sellos.tierra) return;
  for (const e of Object.keys(COLOR)) { sellos[e] = sello(96, FORMAS[e]); sellos["halo-" + e] = halo(COLOR[e].alma); sellos["luz-" + e] = halo(COLOR[e].luz); }
}

/** El árbol, si se está viendo; si no, el borde superior de la pantalla. */
function destino(px) {
  const casa = !$("#ficha").open && $("#app").classList.contains("en-inicio"), r = casa ? $("#mundo-arbol").getBoundingClientRect() : null;
  if (r && r.top + r.height * .34 > 30) return { x: r.left + r.width * azar(.40, .60), y: r.top + r.height * azar(.28, .40), enArbol: true };
  const alto = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--alto-seguro")) || 0;
  return { x: W / 2 + (px - W / 2) * .45, y: 6 + alto, enArbol: false };
}

/** Lanza la recolección de un elemento desde el último punto tocado. */
export function recolectar(e) {
  if (document.hidden || !COLOR[e]) return;
  const o = punto ?? { x: innerWidth / 2, y: innerHeight * .6 };
  if (quieto()) return alLlegar(e, false);   // sin movimiento: solo el aviso de color
  dibujos(); lienzo.hidden = false; situar();
  if (vuelos.length >= MAX_VUELOS) vuelos.shift();
  const d = destino(o.x), lejos = Math.max(120, o.y - d.y), lado = (Math.random() < .5 ? -1 : 1) * azar(26, 74);
  vuelos.push({ e, t: 0, giro: azar(0, 6), vg: azar(2, 4) * Math.sign(lado), deja: 0, talla: 1, enArbol: d.enArbol, dura: .78 + Math.min(.5, lejos / 1500),
    x0: o.x, y0: o.y, x1: o.x + lado * .5, y1: o.y + 22, x2: d.x + lado * 1.5, y2: d.y + lejos * .42, x3: d.x, y3: d.y });
  for (let i = 0; i < 7; i++) { const a = azar(0, 6.283), f = azar(24, 80); chispa(o.x, o.y, Math.cos(a) * f, Math.sin(a) * f, COLOR[e].chispa[i % 3], azar(1, 2.4), azar(.3, .6), 30); }
  if (!cuadro) { antes = performance.now(); cuadro = requestAnimationFrame(paso); }
}
/** Para lo que se completa solo, como el final de una meditación. */
export const desdeElemento = el => { const r = el.getBoundingClientRect(); punto = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

export function prepararRecoleccion(llegada) {
  alLlegar = llegada;
  lienzo = document.createElement("canvas"); lienzo.className = "recoleccion"; lienzo.hidden = true; lienzo.setAttribute("aria-hidden", "true");
  document.body.append(lienzo); x = lienzo.getContext("2d");
  document.addEventListener("click", ev => {
    const b = ev.target.closest("button, a");
    if (!b) return;
    // Con teclado o lector de pantalla no hay coordenadas: se parte del centro del botón.
    if (ev.clientX || ev.clientY) punto = { x: ev.clientX, y: ev.clientY }; else desdeElemento(b);
  }, true);
  document.addEventListener("visibilitychange", () => { if (document.hidden) { vuelos = []; chispas = []; choques = []; } });
}
