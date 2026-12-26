/* MENTE (Agua): los hábitos como gotas a lo largo de un río que se llena. */
import { $, $$, esc, icono, avisar, repintar, NO_GUARDADO } from "./util.js";
import { hoyClave, sumar } from "./fechas.js";
import { habitosDe, cuantas, tocar, anotar, enSieteDias, cuidado, inicio, alCambiarRegistro } from "./habitos.js";

const GRUPOS = [
  ["manana", "Mañana", "Empezar limpio", "cascada"],
  ["dia", "Durante el día", "Mantener el cauce", "olas"],
  ["noche", "Noche", "Soltar el día", "luna"],
  ["semana", "Cada semana", "Renovar", "lluvia"]
];
const FILA = 76, DIAS = 14;
let ayer = false;
export const diaVisto = () => ayer ? sumar(hoyClave(), -1) : hoyClave();

/* ---------- Río ---------- */

const curva = (i, g) => 40 + Math.round(15 * Math.sin(i * 1.9 + g * 1.3));
const hechaDel = (h, d) => cuantas(h.id, d) >= h.meta;

/** Cauce entre gotas. Cada tramo se llena cuando está hecha la gota de la que sale. */
function rio(hs, g, d) {
  const y = i => i * FILA + FILA / 2, tramo = (i, a, b) => { const x1 = curva(i, g), x2 = curva(i + 1, g), m = (a + b) / 2; return `M${x1} ${a}C${x1} ${m} ${x2} ${m} ${x2} ${b}`; };
  const alto = hs.length * FILA, tramos = [], llenos = [];
  hs.forEach((h, i) => { const t = i === hs.length - 1 ? `M${curva(i, g)} ${y(i)}v${FILA / 2}` : tramo(i, y(i), y(i + 1)); tramos.push(t); if (hechaDel(h, d)) llenos.push(t); });
  return `<svg class="rio" viewBox="0 0 80 ${alto}" width="80" height="${alto}" aria-hidden="true"><path class="cauce" d="M${curva(0, g)} 0V${FILA / 2}${tramos.join("")}"/><path class="caudal" d="${llenos.join("")}"/><path class="reflejo" d="${llenos.join("")}"/></svg>`;
}

function gota(h, i, g, d) {
  const n = cuantas(h.id, d), hecha = n >= h.meta, varias = h.meta > 1;
  const ritmo = h.veces === 7 ? "" : `${enSieteDias(h, d)} de ${h.veces} en 7 días`;
  const detalle = [varias ? `${n} de ${h.meta} ${esc(h.unidad ?? "veces")}` : "", ritmo, h.opcional ? "Opcional" : ""].filter(Boolean).join(", ");
  const nivel = Math.round(n / h.meta * 4);
  return `<li class="paso-agua${hecha ? " hecha" : ""}" data-x="${curva(i, g)}">
    <button type="button" class="gota-btn toque" data-habito="${h.id}" data-foco="${h.id}" ${varias ? `aria-label="${esc(h.nombre)}: ${detalle}. Sumar uno"` : `aria-pressed="${hecha}"`}>
      <span class="gota-forma n${Math.min(4, nivel)}" aria-hidden="true">${icono("visto")}</span>
      <span class="paso-texto"><b>${esc(h.nombre)}</b>${detalle ? `<span>${detalle}</span>` : ""}</span></button>
    ${varias && n > 0 ? `<button type="button" class="menos" data-menos="${h.id}" data-foco="m-${h.id}" aria-label="Quitar uno a ${esc(h.nombre)}">−</button>` : ""}
    <a class="editar" href="#agua/habito/${h.id}" aria-label="Editar ${esc(h.nombre)}">${icono("mas-opciones")}</a></li>`;
}

/* ---------- Caudal de dos semanas ---------- */

function caudal() {
  const hoy = hoyClave(), dias = Array.from({ length: DIAS }, (_, i) => sumar(hoy, i - DIAS + 1)), v = dias.map(d => d >= inicio() ? cuidado("agua", d) : 0);
  const W = 340, H = 92, base = 84, X = i => i * W / (DIAS - 1), Y = x => base - 4 - x * 66;
  let linea = `M0 ${Y(v[0])}`;
  for (let i = 1; i < DIAS; i++) { const m = (X(i - 1) + X(i)) / 2; linea += `C${m} ${Y(v[i - 1])} ${m} ${Y(v[i])} ${X(i)} ${Y(v[i])}`; }
  const cuidados = v.filter(x => x >= .6).length;
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path class="ola1" d="${linea}V${H}H0Z"/><path class="ola2" d="${linea}V${H}H0Z" transform="translate(0 12)"/></svg>
    <p class="extremos"><span>Hace dos semanas</span><span>Hoy</span></p>
    <p>${cuidados === 0 ? "El río espera la primera lluvia." : `${cuidados} de los últimos 14 días con buen caudal.`}</p>`;
}

function pintar() {
  const d = diaVisto(), hs = habitosDe("agua", d);
  $$("#dia-agua [role=radio]").forEach(b => { const x = (b.dataset.ayer === "si") === ayer; b.setAttribute("aria-checked", x); b.tabIndex = x ? 0 : -1; });
  repintar($("#agua-lista"), GRUPOS.map(([m, nombre, lema, img], g) => {
    const suyos = hs.filter(h => h.momento === m), hechos = suyos.filter(h => hechaDel(h, d)).length;
    if (!suyos.length) return "";
    return `<section class="tramo" aria-labelledby="t-${m}"><header><img src="arte/${img}.webp" alt="" width="900" height="760" loading="lazy" decoding="async" class="p-${img}">
      <h2 id="t-${m}">${nombre}</h2><p>${hechos === suyos.length ? "Completo" : lema}</p></header>
      <div class="curso">${rio(suyos, g, d)}<ul role="list">${suyos.map((h, i) => gota(h, i, g, d)).join("")}</ul></div></section>`;
  }).join("") || `<p class="vacio">El cauce está vacío. Añade tu primer hábito.</p>`);
  $$("[data-x]", $("#agua-lista")).forEach(li => li.style.setProperty("--x", li.dataset.x + "px"));
  $("#caudal").innerHTML = caudal();
}

/** Selector Hoy/Ayer, para apuntar algo que se quedó sin marcar. */
export function prepararAgua() {
  pintar();
  alCambiarRegistro(pintar);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { ayer = false; pintar(); } });
  $("#dia-agua").addEventListener("click", ev => { const b = ev.target.closest("[role=radio]"); if (b) { ayer = b.dataset.ayer === "si"; pintar(); } });
  $("#dia-agua").addEventListener("keydown", ev => { if (/^Arrow/.test(ev.key)) { ev.preventDefault(); ayer = !ayer; pintar(); $("#dia-agua [aria-checked=true]").focus(); } });
  $("#agua-lista").addEventListener("click", ev => {
    const suma = ev.target.closest("[data-habito]"), resta = ev.target.closest("[data-menos]"), d = diaVisto();
    if (suma) { const id = suma.dataset.habito; if (!tocar(id, d)) avisar(NO_GUARDADO); }
    if (resta && !anotar(resta.dataset.menos, cuantas(resta.dataset.menos, d) - 1, d)) avisar(NO_GUARDADO);
  });
}
