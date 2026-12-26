/* La semana en curso: la normal de datos.js más los cambios de estos días.
   Los cambios se guardan solo en el dispositivo y caducan el lunes. */
import { SEMANA, RUTINAS } from "./datos.js";
import { BASE, DESCANSO } from "./motor.js";
import { registrarTipo } from "./almacen.js";
import { hoyClave, lunesDe, diaSemana, sumar } from "./fechas.js";
import { archivarSemana, hechasSemana } from "./habitos.js";

const CLAVE = "atlas.semana";
const oyentes = new Set();
let estado = null;

export const NOMBRES = SEMANA.map(d => d.dia);
/** Nombre del día para la dirección: "Miércoles" → "miercoles". */
export const SLUGS = NOMBRES.map(n => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase());
export const hoy = () => diaSemana(hoyClave());

/** Identifica la semana por su lunes. Es interno: nunca se muestra. */
export const claveSemana = () => lunesDe(hoyClave());
export const fechaDe = d => sumar(claveSemana(), d);
const limpia = () => ({ semana: claveSemana(), plan: [...BASE], perdidas: {} });

/* Lo guardado se comprueba pieza a pieza: solo se aceptan rutinas que existan. */
const esObjeto = o => o !== null && typeof o === "object" && !Array.isArray(o);
const esActividad = id => typeof id === "string" && (Object.hasOwn(RUTINAS, id)) && (BASE.includes(id) || id === DESCANSO);
function validar(d) {
  if (!esObjeto(d) || d.semana !== claveSemana()) return null;
  if (!Array.isArray(d.plan) || d.plan.length !== 7 || !d.plan.every(esActividad)) return null;
  const perdidas = {};
  if (esObjeto(d.perdidas)) for (const [i, r] of Object.entries(d.perdidas))
    if (/^[0-6]$/.test(i) && esActividad(r) && d.plan[i] === DESCANSO) perdidas[i] = r;
  return { semana: d.semana, plan: [...d.plan], perdidas };
}
function leer() {
  try { return validar(JSON.parse(localStorage.getItem(CLAVE))) ?? limpia(); }
  catch { return limpia(); }
}
const avisarCambio = () => oyentes.forEach(f => f());

registrarTipo(CLAVE, { validar, combinar: (aqui, copia) => aqui.plan.some((r, i) => r !== BASE[i]) ? aqui : copia });

export function semanaActual() {
  if (!estado || estado.semana !== claveSemana()) estado = leer();
  return estado;
}
export const perdidos = () => Object.keys(semanaActual().perdidas).map(Number);
export const estaAjustada = () => {
  const s = semanaActual();
  return s.plan.some((r, i) => r !== BASE[i]) || perdidos().length > 0;
};

/** Guarda la semana nueva y devuelve una función para deshacerlo, o null si no se pudo. */
export function guardarSemana({ plan, perdidas }) {
  const previa = semanaActual();
  const nueva = validar({ semana: claveSemana(), plan, perdidas: perdidas ?? previa.perdidas });
  if (!nueva || !escribir(nueva)) return null;
  return () => { if (previa.semana === claveSemana()) escribir(previa); };
}
function escribir(nueva) {
  const antes = estado;
  estado = nueva;
  try {
    if (estaAjustada()) localStorage.setItem(CLAVE, JSON.stringify(nueva));
    else localStorage.removeItem(CLAVE);
  } catch { estado = antes; return false; }
  archivarSemana(nueva.semana, nueva.plan, nueva.perdidas);
  avisarCambio();
  return true;
}
export const restaurarSemana = () => guardarSemana({ plan: [...BASE], perdidas: {} });

/** Volver a la original solo tiene sentido si no se ha hecho ya una sesión recolocada. */
export const sePuedeRestaurar = () => estaAjustada() && Object.entries(hechasSemana()).every(([i, r]) => BASE[i] === r);

export const alCambiar = f => oyentes.add(f);

export function prepararSemana() {
  const s = semanaActual();
  if (estaAjustada()) archivarSemana(s.semana, s.plan, s.perdidas);   // ajustes hechos con versiones anteriores
  window.addEventListener("storage", ev => { if (ev.key === CLAVE || ev.key === null) { estado = leer(); avisarCambio(); } });
  // La app puede quedar abierta de un día para otro, o de una semana para otra.
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { semanaActual(); avisarCambio(); } });
}
