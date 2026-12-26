/* Evolución del mundo. Funciones puras: reciben lo registrado y devuelven el estado.
   No se guarda ningún total: todo se reconstruye día a día desde el registro.

   ENERGÍA. Cada acción hecha aporta la suya según su importancia. Se mide contra lo que
   ese elemento te pide en un día medio, así que una semana completa aporta lo mismo en
   Cuerpo, Mente y Alma, tengan las tareas que tengan.

   VITALIDAD de cada elemento (0–100). Empieza en 35.
   · Una jornada completa recorre el 8 % de lo que falta hasta 100: al principio se nota
     mucho y después cuesta más, por eso repetir sin medida no sirve.
   · Una jornada olvidada pierde el 5 % de lo que hay. Nunca cae de golpe.
   · Lo pendiente de hoy no resta hasta que acaba el día. El descanso no resta nunca.
   · Lo de «n veces por semana» solo resta si en los últimos 7 días faltan veces.
   · Pasarse del objetivo aporta la cuarta parte; lo opcional, la quinta, y nunca resta.
   · Una sesión que decides saltarte con Ajustar resta la mitad que una olvidada.

   ARRAIGO de cada elemento (0–1). Crece con cada semana constante y no se pierde.
   Con arraigo, el descuido desgasta hasta la mitad.

   HUELLAS. Cada semana constante en al menos dos elementos deja algo plantado para siempre.

   EQUILIBRIO: mitad la media de los tres, mitad el más bajo. Ninguno tapa a otro.
   Ni el peso ni el ánimo influyen. No es una medida de salud. */
import { sumar, diaSemana, lunesDe } from "./fechas.js";

export const ELEMENTOS = ["tierra", "agua", "fuego"];
export const PESO_SESION = { fuerza: 3, natacion: 2, bicicleta: 2 };
export const INICIAL = .35;
const SUBE = .08, BAJA = .05, OPCIONAL = .2, OPCIONAL_DIA = .25, DE_MAS = .25, CONSTANTE = .6, MINIMO = 2.5;

const activo = (h, d) => d >= h.desde && (!h.hasta || d < h.hasta);
/** Parte hecha de un hábito un día, de 0 a 1. */
export const parte = (h, dias, d) => Math.min(1, (dias[d]?.h?.[h.id] ?? 0) / h.meta);

/** Qué sesión tocaba un día, según la semana tal como quedó. */
export function sesionPrevista(d, { semanas, base, tipoDe }) {
  const { plan, perdidas } = semanas[lunesDe(d)] ?? { plan: base, perdidas: {} }, i = diaSemana(d);
  const peso = PESO_SESION[tipoDe(plan[i])];
  if (peso) return { rutina: plan[i], peso };
  const perdida = perdidas[i], suyo = perdida && PESO_SESION[tipoDe(perdida)];
  if (!suyo || (tipoDe(perdida) === "fuerza" && plan.includes(perdida))) return { rutina: null, peso: 0 };
  return { rutina: perdida, peso: suyo / 2, saltada: true };
}

/** Energía ganada y perdida por un elemento un día, en jornadas. `atras` son los 6 días anteriores. */
function jornada(e, d, atras, ctx, cerrado) {
  const { habitos, dias, base, tipoDe, inicio } = ctx;
  let pide = 0, gana = 0, falta = 0, extra = 0;
  if (e === "tierra") {
    pide += base.reduce((n, r) => n + (PESO_SESION[tipoDe(r)] ?? 0), 0) / 7;
    const s = dias[d]?.s, hecho = s ? PESO_SESION[tipoDe(s)] ?? 0 : 0;
    if (hecho) gana += hecho; else falta += sesionPrevista(d, ctx).peso;
  }
  for (const h of habitos) {
    if (h.elemento !== e || !activo(h, d)) continue;
    const p = parte(h, dias, d);
    if (h.opcional) { extra += p * h.peso; continue; }
    pide += h.peso * h.veces / 7;
    if (h.veces === 7) { gana += p * h.peso; falta += (1 - p) * h.peso; continue; }
    const vividos = atras.filter(x => x >= inicio && activo(h, x)), antes = vividos.reduce((n, x) => n + parte(h, dias, x), 0);
    gana += p * h.peso * (antes >= h.veces ? DE_MAS : 1);
    const toca = h.veces * (vividos.length + 1) / 7;
    if (p < 1) falta += h.peso * h.veces / 7 * Math.max(0, Math.min(1, (toca - antes - p) / h.veces));
  }
  const ref = pide || 1;
  return { gana: gana / ref + Math.min(OPCIONAL_DIA, extra * OPCIONAL / ref), falta: cerrado && pide ? falta / ref : 0 };
}

/** ctx: { habitos, dias, semanas, inicio, hoy, base, tipoDe }. Recorre toda la historia. */
export function calcular(ctx) {
  const { inicio, hoy } = ctx;
  const r = Object.fromEntries(ELEMENTOS.map(e => [e, { valor: INICIAL, semanas: 0, arraigo: 0 }]));
  let huellas = 0, atras = [], sem = null, suma;
  const cerrar = parcial => {
    let buenas = 0;
    for (const e of ELEMENTOS) {
      const { gana, falta } = suma[e];
      if (gana >= (parcial ? 7 * CONSTANTE : MINIMO) && gana >= CONSTANTE * (gana + falta)) { r[e].semanas++; r[e].arraigo = 1 - Math.exp(-r[e].semanas / 6); buenas++; }
    }
    if (buenas >= 2) huellas++;
  };
  for (let d = inicio; d <= hoy; d = sumar(d, 1)) {
    const l = lunesDe(d);
    if (l !== sem) { if (sem) cerrar(false); sem = l; suma = Object.fromEntries(ELEMENTOS.map(e => [e, { gana: 0, falta: 0 }])); }
    for (const e of ELEMENTOS) {
      const j = jornada(e, d, atras, ctx, d < hoy), x = r[e];
      x.valor *= (1 - BAJA * (1 - .5 * x.arraigo)) ** j.falta;
      x.valor += (1 - x.valor) * (1 - (1 - SUBE) ** j.gana);
      suma[e].gana += j.gana; suma[e].falta += j.falta;
    }
    atras = [...atras.slice(-5), d];
  }
  if (sem) cerrar(true);
  const v = ELEMENTOS.map(e => r[e].valor);
  return { ...r, huellas, general: .5 * (v[0] + v[1] + v[2]) / 3 + .5 * Math.min(...v) };
}

/** Lo hecho de cada cosa en los últimos 7 días, para explicarlo. */
export function detalle(e, ctx) {
  const { habitos, dias, inicio, hoy, tipoDe } = ctx, siete = Array.from({ length: 7 }, (_, i) => sumar(hoy, i - 6)).filter(d => d >= inicio), filas = [];
  if (e === "tierra") {
    const hechas = siete.filter(d => dias[d]?.s && PESO_SESION[tipoDe(dias[d].s)]).length;
    const pend = siete.filter(d => d < hoy && !dias[d]?.s).map(d => sesionPrevista(d, ctx)).filter(p => p.peso), saltadas = pend.filter(p => p.saltada).length;
    filas.push({ nombre: "Sesiones de entrenamiento", hecho: hechas, previsto: hechas + pend.length, peso: 3, saltadas });
  }
  for (const h of habitos.filter(h => h.elemento === e && activo(h, hoy))) {
    const suyos = siete.filter(d => activo(h, d));
    filas.push(h.opcional ? { nombre: h.nombre, hecho: suyos.filter(d => parte(h, dias, d) > 0).length, opcional: true }
      : { nombre: h.nombre, hecho: suyos.reduce((n, d) => n + parte(h, dias, d), 0), previsto: h.veces === 7 ? suyos.length : h.veces, peso: h.peso });
  }
  return filas.sort((a, b) => !!a.opcional - !!b.opcional);
}

/* ---------- Palabras ---------- */

const PALABRAS = {
  tierra: ["En reposo", "Brotando", "Firme", "Robusto"],
  agua: ["Un hilo", "Manando", "Fluyendo", "Cristalina"],
  fuego: ["En brasas", "Prendiendo", "Encendida", "Luminosa"]
};
const nivel = v => v < .22 ? 0 : v < .5 ? 1 : v < .84 ? 2 : 3;
export const palabra = (e, v) => PALABRAS[e][nivel(v)];
const NOMBRE = { tierra: "el Cuerpo", agua: "la Mente", fuego: "el Alma" };

export function frase(eq) {
  const orden = ELEMENTOS.map(e => [e, eq[e].valor]).sort((a, b) => a[1] - b[1]);
  const [bajo, vBajo] = orden[0], [alto, vAlto] = orden[2];
  if (vAlto - vBajo > .28) return `${NOMBRE[alto][0].toUpperCase() + NOMBRE[alto].slice(1)} sostiene este mundo. Hoy le vendría bien ${NOMBRE[bajo]}.`;
  return ["La tierra espera. Un gesto pequeño basta para despertarla.",
    "Todo está por crecer. Sigue a tu ritmo.",
    "El valle despierta. Los tres elementos crecen juntos.",
    "El valle está en plenitud. Es obra tuya."][nivel(eq.general)];
}
