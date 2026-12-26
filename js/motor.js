/* Reglas para recolocar la semana. Funciones puras: no tocan la página ni guardan nada.

   Días: 0 = lunes … 6 = domingo. Un plan es una lista de 7 rutinas.
   Reglas fijas:
     · Nunca dos sesiones de fuerza en días seguidos, contando el lunes siguiente.
     · Al menos un día de descanso, sin contar el día que has fallado.
     · Natación solo en días de piscina; si se mueve a otro, pasa a bicicleta.
     · Lo ya pasado no se toca.
   Entre las semanas que las cumplen se prefiere conservar la fuerza, mover poco
   y dejar libre el domingo. */
import { RUTINAS, EJERCICIOS, SEMANA, DIAS_PISCINA } from "./datos.js";

export const DESCANSO = "descanso";
export const BASE = SEMANA.map(d => d.rutina);
const DIAS = [0, 1, 2, 3, 4, 5, 6];
const VALOR = { "fuerza-a": 10, "fuerza-b": 10, "fuerza-c": 9, natacion: 6, bicicleta: 5 };
const COSTE = { mover: .8, hoy: .5, domingo: 3, desorden: .5, convertir: 1 };
const MAX_OPCIONES = 3, MARGEN = 3, MAX_EXTRAS = 2;

export const esFuerza = id => RUTINAS[id]?.tipo === "fuerza";
const hayPiscina = d => DIAS_PISCINA.includes(d);

/** ¿Hay otra sesión de fuerza el día anterior o el siguiente? El 7 es el próximo lunes. */
function fuerzaPegada(plan, d) {
  const siguiente = d === 6 ? BASE[0] : plan[d + 1];
  return esFuerza(plan[d - 1]) || esFuerza(siguiente);
}

/** Problemas de una semana elegida a mano. */
export function revisar(plan, perdidos = [], desde = 0) {
  const avisos = [], dias = DIAS.filter(d => d >= desde);
  if (dias.some(d => esFuerza(plan[d]) && fuerzaPegada(plan, d))) avisos.push("fuerza");
  if (dias.some(d => plan[d] === "natacion" && !hayPiscina(d))) avisos.push("piscina");
  if (!DIAS.some(d => plan[d] === DESCANSO && !perdidos.includes(d))) avisos.push("descanso");
  return avisos;
}

/**
 * Propuestas cuando no se hace la sesión de `dia`. La primera es la recomendada.
 * Cada una: { plan, movidas: [{ rutina, de, a, por }], fuera: [{ rutina, de }] }
 */
export function proponer(plan, dia, hoy, perdidos = []) {
  const bloqueados = new Set([...perdidos, dia]);
  const libres = DIAS.filter(d => d >= hoy && !bloqueados.has(d));
  const sesiones = [...new Set([...libres, dia])].filter(d => plan[d] !== DESCANSO).map(d => ({ de: d, rutina: plan[d] }));
  const partida = plan.map((r, d) => bloqueados.has(d) || libres.includes(d) ? DESCANSO : r);
  const mejores = new Map();

  const guardar = (nuevo, puestas) => {
    if (!DIAS.some(d => nuevo[d] === DESCANSO && !bloqueados.has(d))) return;
    let nota = 0, anterior = "";
    for (const { sesion, a, por } of puestas) {
      nota += VALOR[por] ?? 4;
      if (por !== sesion.rutina) nota -= COSTE.convertir;
      if (a !== sesion.de) nota -= COSTE.mover + (a === hoy ? COSTE.hoy : 0);
      if (a === 6 && plan[6] === DESCANSO) nota -= COSTE.domingo;
      if (esFuerza(por)) { if (por < anterior) nota -= COSTE.desorden; anterior = por; }
    }
    const movidas = puestas.filter(p => p.a !== p.sesion.de || p.por !== p.sesion.rutina)
      .map(p => ({ rutina: p.sesion.rutina, de: p.sesion.de, a: p.a, por: p.por }));
    const usadas = new Set(puestas.map(p => p.sesion));
    const fuera = sesiones.filter(s => !usadas.has(s)).map(s => ({ rutina: s.rutina, de: s.de }));
    // Una sola propuesta, la mejor, por cada conjunto de sesiones que se conservan.
    const clave = fuera.map(s => s.rutina).sort().join() + "|" + movidas.filter(m => m.por !== m.rutina).length;
    if (!mejores.has(clave) || mejores.get(clave).nota < nota) mejores.set(clave, { plan: [...nuevo], movidas, fuera, nota });
  };

  const probar = (i, nuevo, puestas, usadas) => {
    if (i === libres.length) return guardar(nuevo, puestas);
    const d = libres[i], vistas = new Set();
    probar(i + 1, nuevo, puestas, usadas);                       // este día, descanso
    // La sesión que ya estaba en su día va primero, para no cruzar dos iguales.
    const orden = [...sesiones].sort((x, y) => (y.de === d) - (x.de === d));
    for (const s of orden) {
      if (usadas.has(s) || vistas.has(s.rutina)) continue;
      vistas.add(s.rutina);
      const por = s.rutina === "natacion" && !hayPiscina(d) ? "bicicleta" : s.rutina;
      nuevo[d] = por;
      if (!esFuerza(por) || !fuerzaPegada(nuevo, d)) {
        usadas.add(s); puestas.push({ sesion: s, a: d, por });
        probar(i + 1, nuevo, puestas, usadas);
        puestas.pop(); usadas.delete(s);
      }
      nuevo[d] = DESCANSO;
    }
  };
  probar(0, partida, [], new Set());

  // Dejarla pasar siempre es una opción válida.
  const dejar = plan.map((r, d) => d === dia ? DESCANSO : r);
  const quedan = libres.filter(d => plan[d] !== DESCANSO);
  const notaDejar = quedan.reduce((n, d) => n + (VALOR[plan[d]] ?? 4), 0) - (libres.includes(6) && plan[6] !== DESCANSO && BASE[6] === DESCANSO ? COSTE.domingo : 0);
  // Recolocar un día de cardio solo compensa si así se conserva una sesión más.
  const compensa = o => esFuerza(plan[dia]) || o.plan.filter(r => r !== DESCANSO).length > dejar.filter(r => r !== DESCANSO).length;
  const opciones = [...mejores.values()].filter(o => o.movidas.length && o.nota > notaDejar - MARGEN && compensa(o));
  opciones.push({ plan: dejar, movidas: [], fuera: [{ rutina: plan[dia], de: dia }], nota: notaDejar });
  opciones.sort((a, b) => b.nota - a.nota || a.movidas.length - b.movidas.length);
  const distintas = opciones.filter((o, i) => opciones.findIndex(x => x.plan.join() === o.plan.join()) === i);
  const elegidas = distintas.slice(0, MAX_OPCIONES);
  if (!elegidas.some(o => !o.movidas.length)) elegidas[elegidas.length - 1] = opciones.find(o => !o.movidas.length);
  return elegidas.map(({ nota, ...o }) => o);
}

/** Días con los que se puede intercambiar: de hoy en adelante y con una actividad distinta. */
export function intercambiables(plan, dia, hoy, perdidos = []) {
  if (dia < hoy || perdidos.includes(dia)) return [];
  return DIAS.filter(d => d >= hoy && d !== dia && !perdidos.includes(d) && plan[d] !== plan[dia]);
}
export function intercambiar(plan, a, b) {
  const nuevo = [...plan];
  [nuevo[a], nuevo[b]] = [plan[b], plan[a]];
  return nuevo;
}

/**
 * Qué hacer con los ejercicios que faltaron en la sesión de `dia`.
 * Devuelve [{ id, que: "repite" | "cubierto" | "sumar" | "pasar", dia? }].
 */
export function repartir(plan, dia, hoy, faltan, extras = {}) {
  const proximas = DIAS.filter(d => d > dia && d >= hoy && esFuerza(plan[d]));
  const zonas = id => new Set(RUTINAS[id].ejercicios.map(e => EJERCICIOS[e.id].zona));
  let hueco = proximas.length ? MAX_EXTRAS - (extras[plan[proximas[0]]]?.length ?? 0) : 0;
  return faltan.map(id => {
    const ej = EJERCICIOS[id];
    const repite = proximas.find(d => RUTINAS[plan[d]].ejercicios.some(e => e.id === id));
    if (repite !== undefined) return { id, que: "repite", dia: repite };
    const cubierto = proximas.find(d => zonas(plan[d]).has(ej.zona));
    if (cubierto !== undefined) return { id, que: "cubierto", dia: cubierto };
    if (ej.exigente || hueco <= 0) return { id, que: "pasar" };
    hueco--;
    return { id, que: "sumar", dia: proximas[0] };
  });
}
