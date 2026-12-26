/* Pantalla "Ajustar": recoloca una sesión o intercambia dos días. */
import { $, $$, icono, avisar, suave, NO_GUARDADO } from "./util.js";
import { RUTINAS } from "./datos.js";
import { hechasSemana } from "./habitos.js";
import { DESCANSO, esFuerza, proponer, intercambiables, intercambiar, revisar } from "./motor.js";
import { semanaActual, perdidos, hoy, claveSemana, NOMBRES, guardarSemana } from "./semana.js";

const dia = d => "el " + NOMBRES[d].toLowerCase();
const alDia = d => "al " + NOMBRES[d].toLowerCase();
const mayuscula = t => t[0].toUpperCase() + t.slice(1);
const lista = xs => xs.length < 2 ? xs.join("") : xs.slice(0, -1).join(", ") + " y " + xs.at(-1);
const conArticulo = id => esFuerza(id) ? RUTINAS[id].nombre : id === DESCANSO ? "el descanso" : "la " + RUTINAS[id].nombre.toLowerCase();
const una = id => esFuerza(id) ? RUTINAS[id].nombre : "una sesión de " + RUTINAS[id].nombre.toLowerCase();

const hechos = () => Object.keys(hechasSemana()).map(Number);
let vista = null;   // { d, hoy, semana, raiz, salir }

/* ---------- Piezas ---------- */

/** Los siete días en pequeño, con los cambios destacados. */
function tira(nuevo, antes, sinHacer) {
  return `<ol class="tira" role="list">${nuevo.map((id, i) => {
    const r = RUTINAS[id], cambia = id !== antes[i];
    return `<li class="t-${r.tipo}${cambia ? " cambia" : ""}${i < vista.hoy ? " pasado" : ""}">${icono(r.tipo)}
      <span class="tira-dia">${NOMBRES[i]}</span><b>${r.nombre}</b>${sinHacer.includes(i) ? `<span class="tira-nota">Sin hacer</span>` : cambia ? `<span class="tira-nota">Cambia</span>` : ""}</li>`;
  }).join("")}</ol>`;
}

function explicar({ movidas, fuera }) {
  const pasan = movidas.filter(m => m.por === m.rutina), cambian = movidas.filter(m => m.por !== m.rutina);
  const frases = [];
  if (pasan.length) frases.push(mayuscula(lista(pasan.map((m, i) => `${conArticulo(m.rutina)}${i ? "" : " pasa"} ${alDia(m.a)}`))) + ".");
  cambian.forEach(m => frases.push(`La natación ${m.de === m.a ? "" : "del " + NOMBRES[m.de].toLowerCase() + " "}se cambia por bicicleta ${dia(m.a)}.`));
  if (fuera.length) frases.push(`Esta semana te saltas ${lista(fuera.map(s => una(s.rutina)))}.`);
  return frases.join(" ");
}

function tituloOpcion(o) {
  if (!o.movidas.length) return "Dejarla pasar";
  const propia = o.movidas.find(m => m.de === vista.d);
  return propia ? `Hacerla ${dia(propia.a)}` : "Reorganizar el resto";
}

/* ---------- Pantalla ---------- */

export function contenidoAjuste(d) {
  const { plan } = semanaActual(), h = hoy(), r = RUTINAS[plan[d]], opciones = [];
  const perdido = perdidos().includes(d), hecho = hechos().includes(d);
  if (plan[d] !== DESCANSO && !hecho) {
    opciones.push(["falta", d < h ? "No la hice" : d === h ? "Hoy no puedo hacerla" : "Ese día no voy a poder", "Recoloca lo que queda de semana"]);
  }
  if (intercambiables(plan, d, h, perdidos(), hechos()).length) opciones.push(["cambio", "Cambiarla por otro día", "Intercambia dos días a tu gusto"]);
  const vacio = perdido ? "Este día ya está ajustado. Para empezar de nuevo, usa «Volver a la original» en Tierra."
    : hecho ? "Ya has hecho esta sesión, así que no hay nada que ajustar."
    : "Este día ya ha pasado y no hay nada que ajustar.";
  return `<div class="ficha-cuerpo ajuste t-${r.tipo}">
    <h2 id="ficha-titulo" class="ajuste-titulo" tabindex="-1" autofocus>Ajustar ${dia(d)}</h2>
    <p class="objetivo">${r.nombre}. Los cambios valen solo para esta semana: el lunes vuelve la normal.</p>
    ${opciones.length ? `<ul class="motivos" role="list">${opciones.map(([id, t, s]) => `<li><button type="button" class="toque" data-motivo="${id}" aria-pressed="false">
      <span><b>${id === "cambio" && plan[d] === DESCANSO ? "Cambiar el descanso de día" : t}</b><span>${s}</span></span></button></li>`).join("")}</ul>` : `<p class="nota">${vacio}</p>`}
    <div id="resultado"></div></div>`;
}

const resultado = () => $("#resultado", vista.raiz);
function mostrar(html) {
  const caja = resultado();
  caja.innerHTML = html;
  caja.classList.remove("entra"); void caja.offsetWidth; caja.classList.add("entra");
}
const boton = (accion, texto, clase = "") => `<button type="button" class="boton ${clase}" data-accion="${accion}">${texto}</button>`;

/* No hecha */
function verPropuestas(elegida = 0) {
  const { plan } = semanaActual(), { d, hoy: h } = vista;
  vista.propuestas = proponer(plan, d, h, perdidos(), hechos());
  vista.elegida = elegida;
  const o = vista.propuestas[elegida];
  const varias = vista.propuestas.length > 1;
  mostrar(`<h3 id="t-prop">${varias ? "Elige cómo queda" : "Así queda la semana"}</h3>
    ${varias ? `<div class="opciones" role="radiogroup" aria-labelledby="t-prop">${vista.propuestas.map((p, i) => `<button type="button" role="radio" aria-checked="${i === elegida}" tabindex="${i === elegida ? 0 : -1}" data-opcion="${i}">
      <span class="marca-radio"></span><span><b>${tituloOpcion(p)}</b>${i ? "" : `<span>Recomendada</span>`}</span></button>`).join("")}</div>` : ""}
    <p class="explica" aria-live="polite">${explicar(o)}${o.movidas.length ? "" : " " + consuelo(plan[d])}</p>
    ${tira(o.plan, plan, [...perdidos(), d])}
    ${boton("aplicar", "Aplicar a esta semana")}`);
}
const consuelo = id => esFuerza(id) ? "Una sesión suelta apenas se nota. No hace falta compensarla." : "No pasa nada: no hace falta recuperarla ni alargar otro día.";

/* Intercambio */
const AVISOS = {
  fuerza: "Quedan dos sesiones de fuerza en días seguidos. Tendrás menos recuperación y más carga en las rodillas.",
  piscina: "Hay natación un día que no tienes marcado como de piscina.",
  descanso: "Te quedas sin ningún día de descanso."
};
function verCambio(con = null) {
  const { plan } = semanaActual(), { d, hoy: h } = vista, posibles = intercambiables(plan, d, h, perdidos(), hechos());
  vista.con = con;
  const nuevo = con === null ? null : intercambiar(plan, d, con);
  const antes = revisar(plan, perdidos(), h), avisos = nuevo ? revisar(nuevo, perdidos(), h).filter(a => !antes.includes(a) || a === "fuerza") : [];
  mostrar(`<h3 id="t-con">¿Por qué día?</h3>
    <div class="opciones" role="radiogroup" aria-labelledby="t-con">${posibles.map((x, i) => `<button type="button" role="radio" aria-checked="${x === con}" tabindex="${x === con || (con === null && !i) ? 0 : -1}" data-con="${x}">
      <span class="marca-radio"></span><span><b>${NOMBRES[x]}</b><span>${RUTINAS[plan[x]].nombre}</span></span></button>`).join("")}</div>
    ${nuevo ? `${avisos.length ? `<div class="ojo" role="status">${avisos.map(a => `<p>${AVISOS[a]}</p>`).join("")}</div>` : ""}
      ${tira(nuevo, plan, perdidos())}${boton("cambiar", avisos.length ? "Aplicar de todos modos" : "Aplicar a esta semana")}` : ""}`);
}

/* ---------- Aplicar ---------- */

function aplicar(cambios) {
  // Si la app quedó abierta y ha cambiado el día, la propuesta ya no vale.
  if (vista.hoy !== hoy() || vista.semana !== claveSemana()) {
    avisar("Ha cambiado el día. Abre el ajuste otra vez.");
    return vista.salir();
  }
  const deshacer = guardarSemana(cambios);
  if (!deshacer) return avisar(NO_GUARDADO);
  vista.salir();
  avisar("Semana actualizada", deshacer);
}
const ACCIONES = {
  aplicar() {
    const o = vista.propuestas[vista.elegida], s = semanaActual();
    aplicar({ plan: o.plan, perdidas: { ...s.perdidas, [vista.d]: s.plan[vista.d] } });
  },
  cambiar() { aplicar({ plan: intercambiar(semanaActual().plan, vista.d, vista.con) }); }
};

function elegirMotivo(id) {
  $$("[data-motivo]", vista.raiz).forEach(b => b.setAttribute("aria-pressed", b.dataset.motivo === id));
  ({ falta: () => verPropuestas(), cambio: () => verCambio() })[id]();
  vista.raiz.scrollTo({ top: resultado().offsetTop - 12, behavior: suave() });
}

/** Activa la pantalla ya pintada dentro de `raiz`. `salir` vuelve a Tierra. */
export function activarAjuste(raiz, d, salir) {
  vista = { d, hoy: hoy(), semana: claveSemana(), raiz, salir };
}
function elegirRadio(b) {
  if (b.dataset.opcion !== undefined) verPropuestas(Number(b.dataset.opcion)); else verCambio(Number(b.dataset.con));
  $("[role=radio][aria-checked=true]", resultado())?.focus({ preventScroll: true });
}
export function prepararAjuste(raiz) {
  raiz.addEventListener("click", ev => {
    const b = ev.target.closest("button");
    if (!b || !b.closest(".ajuste")) return;
    if (b.dataset.motivo) elegirMotivo(b.dataset.motivo);
    else if (b.getAttribute("role") === "radio") elegirRadio(b);
    else if (Object.hasOwn(ACCIONES, b.dataset.accion ?? "")) ACCIONES[b.dataset.accion]();
  });
  raiz.addEventListener("keydown", ev => {
    const b = ev.target.closest(".ajuste [role=radio]"), paso = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key];
    if (!b || !paso) return;
    ev.preventDefault();
    const todos = $$("[role=radio]", b.parentElement);
    elegirRadio(todos[(todos.indexOf(b) + paso + todos.length) % todos.length]);
  });
}
