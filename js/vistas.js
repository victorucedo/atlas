/* Listas de SEMANA y RUTINAS. */
import { $, $$, icono, avisar } from "./util.js";
import { SEMANA, RUTINAS } from "./datos.js";
import { BASE, esFuerza } from "./motor.js";
import { semanaActual, estaAjustada, restaurarSemana, alCambiar, hoy, SLUGS, NOMBRES } from "./semana.js";

const LISTA = ["fuerza-a", "fuerza-b", "fuerza-c", "natacion", "bicicleta", "descanso"];
const COMPLEMENTOS = ["movilidad", "progresion"];

/** Qué fue de la sesión que tocaba un día que no se hizo. */
export function notaPerdida(d) {
  const { plan, perdidas } = semanaActual(), id = perdidas[d];
  if (!id) return "";
  const ahora = esFuerza(id) ? plan.indexOf(id) : -1;
  return ahora >= 0 ? `${RUTINAS[id].nombre} pasa al ${NOMBRES[ahora].toLowerCase()}` : `${RUTINAS[id].nombre}, sin hacer`;
}

function resumen(d) {
  const { plan, extras } = semanaActual(), n = extras[plan[d]]?.length;
  return notaPerdida(d) || (n ? `${RUTINAS[plan[d]].corto}, más ${n} ${n === 1 ? "ejercicio" : "ejercicios"}` : RUTINAS[plan[d]].corto);
}

function dia(id, d) {
  const r = RUTINAS[id], img = id === BASE[d] && SEMANA[d].imagen || r.imagen;
  const sello = (d === hoy() ? ` <span class="hoy">Hoy</span>` : "") + (id !== BASE[d] && !notaPerdida(d) ? ` <span class="cambio">Cambio</span>` : "");
  return `<a class="dia toque t-${r.tipo}" href="#semana/${SLUGS[d]}">
    <span class="lamina"><img class="p-${img}" src="img/${img}.webp" alt="" width="1000" height="1000" decoding="async"></span>
    ${icono(r.tipo)}
    <span class="dia-texto"><span class="dia-nombre">${NOMBRES[d]}${sello}</span>
      <span class="dia-actividad">${r.nombre}</span>
      <span class="dia-resumen">${resumen(d)}</span></span></a>`;
}

function fila(id) {
  const r = RUTINAS[id];
  return `<li><a class="fila toque t-${r.tipo}" href="#rutinas/${id}">${icono(r.tipo)}
    <span class="fila-texto"><b>${r.nombre}</b><span>${r.corto}</span></span>${icono("ver")}</a></li>`;
}

/** Repinta solo los días que han cambiado, para que se vea cuáles son. */
const pintados = [];
function pintarSemana() {
  const lis = $$("#semana-lista > li");
  semanaActual().plan.forEach((id, d) => {
    const html = dia(id, d);
    if (html === pintados[d]) return;
    const estrena = pintados[d] === undefined, conFoco = lis[d].contains(document.activeElement);
    pintados[d] = html;
    lis[d].innerHTML = html;
    if (!estrena) { lis[d].classList.remove("nuevo"); void lis[d].offsetWidth; lis[d].classList.add("nuevo"); }
    if (conFoco) lis[d].firstElementChild.focus({ preventScroll: true });
  });
  $("#ajustada").hidden = !estaAjustada();
}

export function pintarVistas() {
  $("#semana-lista").innerHTML = "<li></li>".repeat(7);
  const grupo = ids => `<ul role="list">${ids.map(fila).join("")}</ul>`;
  $("#rutinas-lista").innerHTML = `${grupo(LISTA)}<h2>Complementos</h2>${grupo(COMPLEMENTOS)}`;
  pintarSemana();
  alCambiar(pintarSemana);
  $("#restaurar").addEventListener("click", () => {
    const deshacer = restaurarSemana();
    if (deshacer) avisar("Has vuelto a la semana original", deshacer);
    $("#h-semana").focus({ preventScroll: true });
  });
}
