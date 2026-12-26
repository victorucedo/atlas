/* Ficha de una rutina: panel que sube sobre el apartado actual. */
import { $, icono, quieto } from "./util.js";
import { SEMANA, RUTINAS, EJERCICIOS, CALENTAMIENTO, FINAL, PRECAUCIONES_FUERZA } from "./datos.js";
import { FIGURAS } from "./figuras.js";
import { semanaActual } from "./semana.js";
import { notaPerdida } from "./vistas.js";
import { contenidoAjuste, activarAjuste, prepararAjuste, rutaAjuste } from "./ajuste.js";

const SALIDA = 240;
const dialogo = $("#ficha"), hoja = $("#hoja"), barra = $("#hoja-barra"), cuerpo = $("#ficha-cuerpo");
const ajustar = $("#ajustar");
let abierta = null, cierre;

export const fichaAbierta = () => abierta !== null;

/* ---------- Contenido ---------- */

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

/** Ejercicios que vienen de otra sesión: mismos datos que en su rutina, con 2 series. */
function sumados(ids, desde) {
  const original = id => Object.values(RUTINAS).flatMap(r => r.ejercicios ?? []).find(e => e.id === id);
  const lista = ids.map(original).filter(Boolean).map((e, i) => ejercicio({ ...e, series: 2, nota: undefined }, desde + i)).join("");
  return `<h3>Pendiente de otro día</h3><ol class="ejercicios" role="list">${lista}</ol>`;
}
const recuadro = (titulo, { resumen, pasos }) =>
  `<section class="calentar"><h3>${titulo}</h3><p><b>${resumen}</b></p>${pasos.map(p => `<p>${p}</p>`).join("")}</section>`;

/** `d` es el día de la semana, o null si la ficha se abre desde Rutinas. */
function contenido(id, apartado, d) {
  const r = RUTINAS[id], extras = d === null ? [] : semanaActual().extras[id] ?? [], perdida = d === null ? "" : notaPerdida(d);
  const partes = [`<header class="ficha-cabecera"><img class="p-${r.imagen}" src="img/${r.imagen}.webp" alt="" width="1000" height="1000">
    <h2 id="ficha-titulo" tabindex="-1" autofocus>${r.nombre}</h2></header>
    <div class="ficha-cuerpo t-${r.tipo}"><p class="objetivo">${r.objetivo}</p>`];
  if (perdida) partes.push(`<p class="nota">${perdida}.</p>`);
  if (r.duracion) partes.push(`<p class="duracion"><span>Duración</span> ${r.duracion}</p>`);
  if (r.ejercicios) partes.push(
    `${recuadro("Calentamiento", CALENTAMIENTO)}
     <h3>Ejercicios</h3><ol class="ejercicios" role="list">${r.ejercicios.map(ejercicio).join("")}</ol>`);
  if (extras.length) partes.push(sumados(extras, r.ejercicios.length));
  if (r.final) partes.push(recuadro("Para terminar", FINAL));
  if (r.pasos) partes.push(`<ol class="pasos" role="list">${r.pasos.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join("")}</ol>`);
  const avisos = r.precauciones || (r.ejercicios && PRECAUCIONES_FUERZA);
  if (avisos) partes.push(`<section class="precauciones"><h3>Ten en cuenta</h3><ul role="list">${avisos.map(p => `<li>${p}</li>`).join("")}</ul></section>`);
  if (r.enlace) partes.push(`<a class="boton secundario" href="#${apartado}/${r.enlace[0]}">${r.enlace[1]}</a>`);
  return partes.join("") + "</div>";
}

/* ---------- Abrir y cerrar ---------- */

/**
 * Abre o cambia el contenido del panel.
 * vista: { id, apartado, titulo, dia, ajuste } — `dia` null desde Rutinas; `ajuste` abre su pantalla.
 */
export function abrirFicha({ id, apartado, titulo, dia = null, ajuste = false }, salir) {
  const clave = [apartado, dia, id, ajuste].join();
  if (abierta === clave) return;
  clearTimeout(cierre);
  dialogo.classList.remove("cerrando");
  hoja.style.transform = "";
  abierta = clave;
  $("#volver span").textContent = `Volver a ${ajuste ? RUTINAS[id].nombre : titulo}`;
  ajustar.hidden = dia === null || ajuste;
  if (dia !== null) { ajustar.setAttribute("href", rutaAjuste(dia)); ajustar.setAttribute("aria-label", `Ajustar el ${SEMANA[dia].dia.toLowerCase()}`); }
  cuerpo.innerHTML = ajuste ? contenidoAjuste(dia) : contenido(id, apartado, dia);
  if (ajuste) activarAjuste(cuerpo, dia, salir);
  cuerpo.scrollTop = 0;
  if (dialogo.open) $("#ficha-titulo").focus({ preventScroll: true });
  else dialogo.showModal();
}

export function cerrarFicha() {
  if (!abierta) return;
  abierta = null;
  dialogo.classList.add("cerrando");
  cierre = setTimeout(() => {
    dialogo.close();
    dialogo.classList.remove("cerrando");
    hoja.style.transform = "";
  }, quieto() ? 0 : SALIDA);
}

/** `volver` retrocede una pantalla y `salir` cierra el panel. Los decide la navegación,
    para que botón, gesto e historial coincidan. */
export function prepararFicha(volver, salir) {
  prepararAjuste(cuerpo);
  $("#volver").addEventListener("click", volver);
  dialogo.addEventListener("cancel", ev => { ev.preventDefault(); volver(); });
  dialogo.addEventListener("click", ev => {
    if (ev.target === dialogo) return salir();
    const b = ev.target.closest(".ejercicio > button");
    if (!b) return;
    const abrir = b.getAttribute("aria-expanded") !== "true";
    b.setAttribute("aria-expanded", abrir);
    b.nextElementSibling.inert = !abrir;
  });

  // Arrastrar la barra superior hacia abajo cierra la ficha (alternativa al botón).
  let y0 = null, t0, dy = 0;
  const enMovil = matchMedia("(max-width: 699px)");
  barra.addEventListener("pointerdown", ev => {
    if (!enMovil.matches || ev.pointerType === "mouse") return;
    y0 = ev.clientY; t0 = ev.timeStamp; dy = 0;
  });
  // Mejor que touch-action: none, que en Chrome bloquea el primer toque posterior.
  barra.addEventListener("touchmove", ev => { if (y0 !== null) ev.preventDefault(); }, { passive: false });
  barra.addEventListener("pointermove", ev => {
    if (y0 === null) return;
    dy = Math.max(0, ev.clientY - y0);
    if (dy > 6) { hoja.classList.add("arrastrando"); hoja.style.transform = `translate3d(0,${dy}px,0)`; }
  });
  const soltar = ev => {
    if (y0 === null) return;
    const rapido = dy / Math.max(1, ev.timeStamp - t0) > .6 && dy > 40;
    y0 = null;
    hoja.classList.remove("arrastrando");
    if (ev.type === "pointerup" && (dy > 130 || rapido)) salir();
    else hoja.style.transform = "";
  };
  barra.addEventListener("pointerup", soltar);
  barra.addEventListener("pointercancel", soltar);
}
