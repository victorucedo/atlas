/* Listas de SEMANA y RUTINAS. */
import { $, $$, icono } from "./util.js";
import { SEMANA, RUTINAS } from "./datos.js";

const LISTA = ["fuerza-a", "fuerza-b", "fuerza-c", "natacion", "bicicleta", "descanso"];
const COMPLEMENTOS = ["movilidad", "progresion"];

function dia(d) {
  const r = RUTINAS[d.rutina], img = d.imagen || r.imagen;
  return `<li><a class="dia toque t-${r.tipo}" href="#semana/${d.rutina}">
    <span class="lamina"><img class="p-${img}" src="img/${img}.webp" alt="" width="1000" height="1000" decoding="async"></span>
    ${icono(r.tipo)}
    <span class="dia-texto"><span class="dia-nombre">${d.dia}</span>
      <span class="dia-actividad">${r.nombre}</span>
      <span class="dia-resumen">${r.corto}</span></span></a></li>`;
}

function fila(id) {
  const r = RUTINAS[id];
  return `<li><a class="fila toque t-${r.tipo}" href="#rutinas/${id}">${icono(r.tipo)}
    <span class="fila-texto"><b>${r.nombre}</b><span>${r.corto}</span></span>${icono("ver")}</a></li>`;
}

/** Sello rojo en el día de hoy. No añade fechas: solo sitúa en la semana. */
function marcarHoy() {
  const hoy = (new Date().getDay() + 6) % 7;
  $$(".dia").forEach((el, i) => {
    const nombre = $(".dia-nombre", el), sello = $(".hoy", nombre);
    if (i === hoy && !sello) nombre.insertAdjacentHTML("beforeend", ` <span class="hoy">Hoy</span>`);
    if (i !== hoy && sello) sello.remove();
  });
}

export function pintarVistas() {
  $("#semana-lista").innerHTML = SEMANA.map(dia).join("");
  const grupo = ids => `<ul role="list">${ids.map(fila).join("")}</ul>`;
  $("#rutinas-lista").innerHTML = `${grupo(LISTA)}<h2>Complementos</h2>${grupo(COMPLEMENTOS)}`;
  marcarHoy();
  // La app puede quedar abierta de un día para otro.
  document.addEventListener("visibilitychange", () => { if (!document.hidden) marcarHoy(); });
}
