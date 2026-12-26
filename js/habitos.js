/* Hábitos y registro diario. Es la única puerta a esos datos: quien quiera
   enterarse de los cambios se apunta con alCambiarRegistro(). */
import { HABITOS_BASE, RUTINAS } from "./datos.js";
import { BASE } from "./motor.js";
import { registrarTipo, leer, escribir, proteger } from "./almacen.js";
import { esFecha, hoyClave, sumar, lunesDe } from "./fechas.js";
import { calcular, detalle, parte, ELEMENTOS, PESO_SESION } from "./equilibrio.js";

const K_HABITOS = "atlas.habitos", K_REGISTRO = "atlas.registro";
export const MOMENTOS = ["manana", "dia", "noche", "semana"];
const GUIAS = ["respirar", "meditar", "diario"];
const esId = id => typeof id === "string" && /^[a-z0-9-]{1,40}$/.test(id);
const esObjeto = o => o !== null && typeof o === "object" && !Array.isArray(o);
const entero = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;
export const tipoDe = id => Object.hasOwn(RUTINAS, id) ? RUTINAS[id].tipo : "";
const esSesion = id => typeof id === "string" && Object.hasOwn(PESO_SESION, tipoDe(id));

/* ---------- Validación ---------- */

export function limpiarHabito(h) {
  if (!esObjeto(h) || !esId(h.id) || !ELEMENTOS.includes(h.elemento) || typeof h.nombre !== "string") return null;
  const nombre = h.nombre.trim().slice(0, 40);
  if (!nombre || !esFecha(h.desde)) return null;
  const x = { id: h.id, elemento: h.elemento, nombre, desde: h.desde,
    momento: MOMENTOS.includes(h.momento) ? h.momento : "dia", meta: entero(h.meta, 1, 12) ? h.meta : 1,
    veces: entero(h.veces, 1, 7) ? h.veces : 7, peso: entero(h.peso, 1, 3) ? h.peso : 1, opcional: h.opcional === true };
  if (GUIAS.includes(h.guia)) x.guia = h.guia;
  if (typeof h.unidad === "string" && h.unidad.trim()) x.unidad = h.unidad.trim().slice(0, 20);
  if (esFecha(h.hasta)) x.hasta = h.hasta;
  return x;
}
function validarHabitos(d) {
  if (!esObjeto(d) || !Array.isArray(d.lista)) return null;
  const vistos = new Set(), lista = d.lista.map(limpiarHabito).filter(h => h && !vistos.has(h.id) && vistos.add(h.id));
  return { v: 1, lista: lista.slice(0, 200) };
}
function limpiarDia(d) {
  if (!esObjeto(d)) return null;
  const x = {};
  if (esObjeto(d.h)) { const h = Object.fromEntries(Object.entries(d.h).filter(([id, n]) => esId(id) && entero(n, 1, 50))); if (Object.keys(h).length) x.h = h; }
  if (entero(d.a, 1, 5)) x.a = d.a;
  if (esSesion(d.s)) x.s = d.s;
  return Object.keys(x).length ? x : null;
}
function limpiarSemana(s) {
  if (!esObjeto(s) || !Array.isArray(s.plan) || s.plan.length !== 7 || !s.plan.every(r => esSesion(r) || r === "descanso")) return null;
  const perdidas = esObjeto(s.perdidas) ? Object.fromEntries(Object.entries(s.perdidas).filter(([i, r]) => /^[0-6]$/.test(i) && esSesion(r))) : {};
  return { plan: [...s.plan], perdidas };
}
const porFecha = (o, limpiar) => Object.fromEntries(Object.entries(esObjeto(o) ? o : {}).filter(([f]) => esFecha(f)).map(([f, x]) => [f, limpiar(x)]).filter(([, x]) => x));
function validarRegistro(d) {
  if (!esObjeto(d) || !esFecha(d.inicio)) return null;
  return { v: 1, inicio: d.inicio, dias: porFecha(d.dias, limpiarDia), semanas: porFecha(d.semanas, limpiarSemana) };
}

registrarTipo(K_HABITOS, {
  validar: validarHabitos,
  combinar: (a, b) => { const ids = new Set(b.lista.map(h => h.id)); return { v: 1, lista: [...b.lista, ...a.lista.filter(h => !ids.has(h.id))] }; }
});
registrarTipo(K_REGISTRO, {
  validar: validarRegistro,
  combinar(a, b) {
    const dias = { ...b.dias };
    for (const [f, x] of Object.entries(a.dias)) {
      const y = dias[f];
      if (!y) { dias[f] = x; continue; }
      const h = { ...y.h };
      for (const [id, n] of Object.entries(x.h ?? {})) h[id] = Math.max(n, h[id] ?? 0);
      dias[f] = { ...x, ...y, ...(Object.keys(h).length ? { h } : {}) };
    }
    return { v: 1, inicio: a.inicio < b.inicio ? a.inicio : b.inicio, dias, semanas: { ...a.semanas, ...b.semanas } };
  }
});

/* ---------- Estado ---------- */

const oyentes = new Set();
let habitos, registro;
export const alCambiarRegistro = f => oyentes.add(f);
const avisarCambio = () => { memoria.clear(); oyentes.forEach(f => f()); };
const cosecha = new Set();
/** f(elemento) cada vez que se completa algo. La recolección no se guarda aparte: su registro es
    la propia anotación del día, así que deshacer y repetir nunca cuenta dos veces. */
export const alCompletar = f => cosecha.add(f);
const completar = e => cosecha.forEach(f => f(e));
const memoria = new Map();

function cargar() {
  const hoy = hoyClave();
  registro = leer(K_REGISTRO, () => ({ v: 1, inicio: hoy, dias: {}, semanas: {} }));
  habitos = leer(K_HABITOS, () => ({ v: 1, lista: HABITOS_BASE.map(h => limpiarHabito({ ...h, desde: registro.inicio })).filter(Boolean) }));
}
function guardarRegistro(nuevo) {
  if (!escribir(K_REGISTRO, nuevo)) return false;
  registro = nuevo;
  avisarCambio();
  return true;
}
function guardarHabitos(lista) {
  const nuevo = { v: 1, lista };
  if (!escribir(K_HABITOS, nuevo)) return false;
  habitos = nuevo;
  avisarCambio();
  return true;
}
export function prepararHabitos() {
  cargar();
  // La primera vez se guarda la fecha de inicio; después solo se escribe al cambiar algo.
  escribir(K_REGISTRO, registro); escribir(K_HABITOS, habitos);
  window.addEventListener("storage", ev => { if (ev.key === K_HABITOS || ev.key === K_REGISTRO || ev.key === null) { cargar(); avisarCambio(); } });
}

/* ---------- Consultas ---------- */

export const habitosDe = (elemento, dia = hoyClave()) => habitos.lista.filter(h => h.elemento === elemento && dia >= h.desde && (!h.hasta || dia < h.hasta));
export const habito = id => habitos.lista.find(h => h.id === id && !h.hasta);
export const habitoGuiado = guia => habitos.lista.find(h => h.guia === guia && !h.hasta);
export const cuantas = (id, dia = hoyClave()) => registro.dias[dia]?.h?.[id] ?? 0;
export const animo = dia => registro.dias[dia]?.a ?? 0;
export const sesionHecha = dia => registro.dias[dia]?.s ?? null;
export const inicio = () => registro.inicio;
/** Días de esta semana con la sesión hecha: { índice: rutina }. */
export function hechasSemana() {
  const lunes = lunesDe(hoyClave());
  return Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(i => [i, sesionHecha(sumar(lunes, i))]).filter(x => x[1]));
}
/** Veces que se ha hecho en los últimos 7 días, incluido `dia`. */
export const enSieteDias = (h, dia = hoyClave()) => [0, 1, 2, 3, 4, 5, 6].filter(i => parte(h, registro.dias, sumar(dia, -i)) === 1).length;
/** Parte cuidada de un elemento un día, de 0 a 1, contando solo lo diario. */
export function cuidado(elemento, dia) {
  const hs = habitosDe(elemento, dia).filter(h => h.veces === 7 && !h.opcional), total = hs.reduce((n, h) => n + h.peso, 0);
  return total ? hs.reduce((n, h) => n + h.peso * parte(h, registro.dias, dia), 0) / total : 0;
}
export const practicas = (elemento, dia) => habitosDe(elemento, dia).filter(h => cuantas(h.id, dia) > 0).length;
const contexto = hoy => ({ habitos: habitos.lista, dias: registro.dias, semanas: registro.semanas, inicio: registro.inicio, hoy, base: BASE, tipoDe });
/** Se recalcula solo cuando cambia algún dato o el día. */
export function equilibrio(hoy = hoyClave()) {
  if (!memoria.has(hoy)) memoria.set(hoy, calcular(contexto(hoy)));
  return memoria.get(hoy);
}
export const detalleDe = (elemento, hoy = hoyClave()) => detalle(elemento, contexto(hoy));

/* ---------- Cambios ---------- */

function cambiarDia(dia, cambio) {
  const d = limpiarDia(cambio({ ...registro.dias[dia], h: { ...registro.dias[dia]?.h } })), dias = { ...registro.dias };
  if (d) dias[dia] = d; else delete dias[dia];
  proteger();
  return guardarRegistro({ ...registro, dias });
}
export function anotar(id, n, dia = hoyClave()) {
  const antes = cuantas(id, dia), h = habitos.lista.find(x => x.id === id);
  if (!cambiarDia(dia, d => { if (n > 0) d.h[id] = Math.min(n, 50); else delete d.h[id]; return d; })) return false;
  if (h && n > antes) completar(h.elemento);
  return true;
}
const DOBLE = 380;
let ultimoToque = { clave: "", t: 0 };
/** Un doble toque sin querer marcaría y desmarcaría: el segundo se ignora. */
const repetido = clave => { const t = performance.now(), si = ultimoToque.clave === clave && t - ultimoToque.t < DOBLE; if (!si) ultimoToque = { clave, t }; return si; };
/** Un toque: suma hasta la meta; si ya estaba completo, lo desmarca. */
export function tocar(id, dia = hoyClave()) {
  const h = habitos.lista.find(x => x.id === id), n = cuantas(id, dia);
  if (!h) return false;
  if (h.meta === 1 || n >= h.meta) { if (repetido(id + dia)) return true; }
  else ultimoToque = { clave: id + dia, t: performance.now() };
  return anotar(id, n >= h.meta ? 0 : n + 1, dia);
}
export const anotarAnimo = (a, dia = hoyClave()) => cambiarDia(dia, d => { if (d.a === a) delete d.a; else d.a = a; return d; });
export function anotarSesion(rutina, dia = hoyClave()) {
  const antes = sesionHecha(dia);
  if (!cambiarDia(dia, d => { if (rutina) d.s = rutina; else delete d.s; return d; })) return false;
  if (rutina && !antes) completar("tierra");
  return true;
}

/** Deja constancia de cómo quedó una semana, para que el equilibrio la recuerde. */
export function archivarSemana(lunes, plan, perdidas) {
  // Se conservan todas: el mundo se reconstruye recorriendo la historia completa.
  const limite = sumar(lunes, -3700), semanas = Object.fromEntries(Object.entries(registro.semanas).filter(([l]) => l >= limite && l !== lunes));
  if (plan.some((r, i) => r !== BASE[i]) || Object.keys(perdidas).length) semanas[lunes] = { plan: [...plan], perdidas: { ...perdidas } };
  if (JSON.stringify(semanas) === JSON.stringify(registro.semanas)) return true;
  return guardarRegistro({ ...registro, semanas });
}

const nuevoId = nombre => {
  const raiz = nombre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 28) || "habito";
  let id = raiz, n = 2;
  while (habitos.lista.some(h => h.id === id)) id = `${raiz}-${n++}`;
  return id;
};
/** Crea o modifica. Lo ya registrado se conserva. */
export function guardarHabito(datos) {
  const previo = datos.id ? habitos.lista.find(h => h.id === datos.id) : null;
  const h = limpiarHabito({ ...previo, ...datos, id: previo?.id ?? nuevoId(datos.nombre), desde: previo?.desde ?? hoyClave() });
  if (!h) return false;
  return guardarHabitos(previo ? habitos.lista.map(x => x.id === h.id ? h : x) : [...habitos.lista, h]);
}
/** Lo retira desde hoy sin tocar su historial. Devuelve cómo deshacerlo. */
export function retirarHabito(id) {
  const previa = habitos.lista, hoy = hoyClave();
  return guardarHabitos(previa.map(h => h.id === id ? { ...h, hasta: hoy } : h)) ? () => guardarHabitos(previa) : null;
}
