/* CUERPO (Tierra): la semana de entrenamiento, sus fichas y los extras. */
import { $, $$, esc, icono, avisar, repintar, NO_GUARDADO } from "./util.js";
import { SEMANA, RUTINAS, EJERCICIOS, CALENTAMIENTO, FINAL, PRECAUCIONES_FUERZA } from "./datos.js";
import { FIGURAS } from "./figuras.js";
import { BASE, DESCANSO, esFuerza } from "./motor.js";
import { semanaActual, estaAjustada, sePuedeRestaurar, restaurarSemana, alCambiar, hoy, fechaDe, SLUGS, NOMBRES } from "./semana.js";
import { hechasSemana, anotarSesion, habitosDe, cuantas, tocar, enSieteDias, alCambiarRegistro } from "./habitos.js";
import { contenidoAjuste, activarAjuste, prepararAjuste } from "./ajuste.js";

/** Rutina de un día: la que se hizo o, si no, la prevista. */
const rutinaDe = d => hechasSemana()[d] ?? semanaActual().plan[d];

function notaPerdida(d) {
  const { plan, perdidas } = semanaActual(), id = perdidas[d];
  if (!id) return "";
  const ahora = esFuerza(id) ? plan.indexOf(id) : -1;
  return ahora >= 0 ? `${RUTINAS[id].nombre} pasa al ${NOMBRES[ahora].toLowerCase()}` : `${RUTINAS[id].nombre}, sin hacer`;
}

/* ---------- Semana ---------- */

function dia(d) {
  const id = rutinaDe(d), r = RUTINAS[id], img = id === BASE[d] && SEMANA[d].imagen || r.imagen, hecha = d in hechasSemana(), perdida = notaPerdida(d);
  const sello = (d === hoy() ? ` <span class="hoy">Hoy</span>` : "") + (id !== BASE[d] && !perdida ? ` <span class="cambio">Cambio</span>` : "");
  const marcable = d <= hoy() && id !== DESCANSO;
  return `<a class="dia toque t-${r.tipo}${hecha ? " esta-hecha" : ""}" href="#tierra/${SLUGS[d]}" data-foco="d${d}">
    <span class="lamina"><img class="p-${img}" src="arte/${img}.webp" alt="" width="900" height="760" decoding="async"></span>
    ${icono(r.tipo)}
    <span class="dia-texto"><span class="dia-nombre">${NOMBRES[d]}${sello}</span>
      <span class="dia-actividad">${r.nombre}</span>
      <span class="dia-resumen">${perdida || r.corto}</span></span></a>
    ${marcable ? `<button type="button" class="marca-hecha" data-hecha="${d}" data-foco="h${d}" aria-pressed="${hecha}" aria-label="${r.nombre} del ${NOMBRES[d].toLowerCase()}, hecha">${icono("hoja")}</button>` : ""}`;
}

/** Repinta solo los días que han cambiado, para que se vea cuáles son. */
const pintados = [];
function pintarSemana() {
  const lis = $$("#semana-lista > li");
  lis.forEach((li, d) => {
    const html = dia(d);
    if (html === pintados[d]) return;
    const estrena = pintados[d] === undefined;
    pintados[d] = html;
    repintar(li, html);
    if (!estrena) { li.classList.remove("nuevo"); void li.offsetWidth; li.classList.add("nuevo"); }
  });
  $("#ajustada").hidden = !estaAjustada();
  $("#restaurar").hidden = !sePuedeRestaurar();
}

let ultima = 0;
function alternarSesion(d) {
  // Un doble toque sin querer la marcaría y desmarcaría.
  if (performance.now() - ultima < 380) return;
  ultima = performance.now();
  const hecha = d in hechasSemana(), id = rutinaDe(d);
  if (!anotarSesion(hecha ? null : id, fechaDe(d))) avisar(NO_GUARDADO);
}

function pintarExtras() {
  const hs = habitosDe("tierra");
  $("#extras-tierra").hidden = !hs.length;
  repintar($("#extras-lista"), hs.map(h => `<li><button type="button" class="extra toque" data-habito="${h.id}" data-foco="${h.id}" aria-pressed="${cuantas(h.id) >= h.meta}">
    <span class="piedra">${icono("hoja")}</span><span><b>${esc(h.nombre)}</b><span>${enSieteDias(h)} en los últimos 7 días</span></span></button>
    ${h.id === "movilidad" ? `<a class="ver" href="#tierra/movilidad">Cómo se hace</a>` : ""}</li>`).join(""));
}

/* ---------- Fichas ---------- */

function ejercicio(x, i) {
  const e = EJERCICIOS[x.id];
  if (!e) { console.warn("Ejercicio sin definir en datos.js:", x.id); return ""; }
  return `<li class="ejercicio"><button type="button" class="toque" aria-expanded="false" aria-controls="ej-${i}">
      <span class="num">${i + 1}</span>
      <span class="ej-texto"><b>${e.nombre}</b><span>${x.series} series de ${x.repeticiones}</span>${x.nota ? `<span class="ej-nota">${x.nota}</span>` : ""}</span>${icono("ver")}</button>
    <div class="pliegue" id="ej-${i}" inert><div><div class="ej-cuerpo">${FIGURAS[e.figura] || ""}
      <p>${e.descripcion}</p>
      ${e.precaucion ? `<p class="ojo">${e.precaucion}</p>` : ""}
      <p class="descanso"><span>Descanso entre series</span> ${x.descanso}</p></div></div></div></li>`;
}
const recuadro = (titulo, { resumen, pasos }) =>
  `<section class="calentar"><h3>${titulo}</h3><p><b>${resumen}</b></p>${pasos.map(p => `<p>${p}</p>`).join("")}</section>`;
const botonHecha = d => { const h = d in hechasSemana(); return `<button type="button" class="boton ancho${h ? " secundario" : ""}" data-hecha="${d}" data-foco="hecha">${h ? "Hecha. Desmarcar" : "Marcar como hecha"}</button>`; };

/** `d` es el día de la semana, o null para Movilidad y Progresión. */
function contenido(id, d) {
  const r = RUTINAS[id], perdida = d === null ? "" : notaPerdida(d), partes = [`<header class="ficha-cabecera"><img class="p-${r.imagen}" src="arte/${r.imagen}.webp" alt="" width="900" height="760">
    <h2 id="ficha-titulo" tabindex="-1" autofocus>${r.nombre}</h2></header>
    <div class="ficha-cuerpo t-${r.tipo}"><p class="objetivo">${r.objetivo}</p>`];
  if (perdida) partes.push(`<p class="nota">${perdida}.</p>`);
  if (r.duracion) partes.push(`<p class="duracion"><span>Duración</span> ${r.duracion}</p>`);
  if (r.ejercicios) partes.push(`${recuadro("Calentamiento", CALENTAMIENTO)}<h3>Ejercicios</h3><ol class="ejercicios" role="list">${r.ejercicios.map(ejercicio).join("")}</ol>`);
  if (r.final) partes.push(recuadro("Para terminar", FINAL));
  if (r.pasos) partes.push(`<ol class="pasos" role="list">${r.pasos.map(([t, x]) => `<li><b>${t}</b><span>${x}</span></li>`).join("")}</ol>`);
  if (d !== null && d <= hoy() && id !== DESCANSO) partes.push(`<div id="caja-hecha">${botonHecha(d)}</div>`);
  const avisos = r.precauciones || (r.ejercicios && PRECAUCIONES_FUERZA);
  if (avisos) partes.push(`<section class="precauciones"><h3>Ten en cuenta</h3><ul role="list">${avisos.map(p => `<li>${p}</li>`).join("")}</ul></section>`);
  if (r.enlace) partes.push(`<a class="boton secundario" href="#tierra/${r.enlace[0]}">${r.enlace[1]}</a>`);
  if (r.tipo === "fuerza") partes.push(`<a class="boton secundario" href="#tierra/progresion">Cómo progresar</a>`);
  return partes.join("") + "</div>";
}

/** Vista de #tierra/<ruta>, o null si no existe. */
export function vistaTierra(ruta, sub) {
  const d = SLUGS.indexOf(ruta);
  if (d < 0) return Object.hasOwn(RUTINAS, ruta) ? { clave: ruta, tema: "tierra", html: contenido(ruta, null) } : null;
  const id = rutinaDe(d);
  if (sub === "ajustar") return { clave: ruta + "/ajustar", tema: "tierra", titulo: RUTINAS[id].nombre, html: contenidoAjuste(d), activar: (raiz, salir) => activarAjuste(raiz, d, salir) };
  return {
    clave: ruta, tema: "tierra", html: contenido(id, d),
    accion: { ruta: `#tierra/${ruta}/ajustar`, etiqueta: `Ajustar el ${NOMBRES[d].toLowerCase()}` },
    activar(raiz) {
      const caja = $("#caja-hecha", raiz);
      caja?.addEventListener("click", ev => { if (ev.target.closest("[data-hecha]")) { alternarSesion(d); repintar(caja, botonHecha(d)); } });
    }
  };
}

export function prepararTierra() {
  $("#semana-lista").innerHTML = "<li></li>".repeat(7);
  const pintar = () => { pintarSemana(); pintarExtras(); };
  pintar();
  alCambiar(pintar);
  alCambiarRegistro(pintar);
  prepararAjuste($("#ficha-cuerpo"));
  $("#semana-lista").addEventListener("click", ev => { const b = ev.target.closest("[data-hecha]"); if (b) alternarSesion(Number(b.dataset.hecha)); });
  $("#extras-lista").addEventListener("click", ev => { const b = ev.target.closest("[data-habito]"); if (b && !tocar(b.dataset.habito)) avisar(NO_GUARDADO); });
  $("#restaurar").addEventListener("click", () => {
    const deshacer = restaurarSemana();
    if (deshacer) avisar("Has vuelto a la semana original", deshacer);
    $("#h-tierra").focus({ preventScroll: true });
  });
}
