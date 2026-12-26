/* La semana en curso: la normal de datos.js más los cambios de estos días.
   Los cambios se guardan solo en el dispositivo y caducan el lunes. */
import { SEMANA, RUTINAS, EJERCICIOS } from "./datos.js";
import { BASE, DESCANSO, esFuerza } from "./motor.js";

const CLAVE = "atlas.semana";
const oyentes = new Set();
let estado = null;

export const NOMBRES = SEMANA.map(d => d.dia);
/** Nombre del día para la dirección: "Miércoles" → "miercoles". */
export const SLUGS = NOMBRES.map(n => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase());
export const hoy = () => (new Date().getDay() + 6) % 7;

/** Identifica la semana por su lunes. Es interno: nunca se muestra. */
export function claveSemana() {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - hoy());
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-");
}
const limpia = () => ({ semana: claveSemana(), plan: [...BASE], perdidas: {}, extras: {} });

/* Lo guardado se comprueba pieza a pieza: solo se aceptan rutinas y ejercicios que existan. */
const esObjeto = o => o !== null && typeof o === "object" && !Array.isArray(o);
const esActividad = id => typeof id === "string" && (Object.hasOwn(RUTINAS, id)) && (BASE.includes(id) || id === DESCANSO);
function validar(d) {
  if (!esObjeto(d) || d.semana !== claveSemana()) return null;
  if (!Array.isArray(d.plan) || d.plan.length !== 7 || !d.plan.every(esActividad)) return null;
  const perdidas = {}, extras = {};
  if (esObjeto(d.perdidas)) for (const [i, r] of Object.entries(d.perdidas))
    if (/^[0-6]$/.test(i) && esActividad(r) && d.plan[i] === DESCANSO) perdidas[i] = r;
  if (esObjeto(d.extras)) for (const [r, ids] of Object.entries(d.extras)) {
    if (!Object.hasOwn(RUTINAS, r) || !esFuerza(r) || !d.plan.includes(r) || !Array.isArray(ids)) continue;
    const buenos = [...new Set(ids)].filter(id => typeof id === "string" && Object.hasOwn(EJERCICIOS, id)).slice(0, 2);
    if (buenos.length) extras[r] = buenos;
  }
  return { semana: d.semana, plan: [...d.plan], perdidas, extras };
}
function leer() {
  try { return validar(JSON.parse(localStorage.getItem(CLAVE))) ?? limpia(); }
  catch { return limpia(); }
}
const avisarCambio = () => oyentes.forEach(f => f());

export function semanaActual() {
  if (!estado || estado.semana !== claveSemana()) estado = leer();
  return estado;
}
export const perdidos = () => Object.keys(semanaActual().perdidas).map(Number);
export const estaAjustada = () => {
  const s = semanaActual();
  return s.plan.some((r, i) => r !== BASE[i]) || perdidos().length > 0 || Object.keys(s.extras).length > 0;
};

/** Guarda la semana nueva y devuelve una función para deshacerlo, o null si no se pudo. */
export function guardarSemana({ plan, perdidas, extras }) {
  const previa = semanaActual();
  const nueva = validar({ semana: claveSemana(), plan, perdidas: perdidas ?? previa.perdidas, extras: extras ?? previa.extras });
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
  avisarCambio();
  return true;
}
export const restaurarSemana = () => guardarSemana({ plan: [...BASE], perdidas: {}, extras: {} });

export const alCambiar = f => oyentes.add(f);

export function prepararSemana() {
  semanaActual();
  window.addEventListener("storage", ev => { if (ev.key === CLAVE || ev.key === null) { estado = leer(); avisarCambio(); } });
  // La app puede quedar abierta de un día para otro, o de una semana para otra.
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { semanaActual(); avisarCambio(); } });
}
