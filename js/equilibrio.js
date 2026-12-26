/* Sistema de equilibrio. Funciones puras: reciben los datos y devuelven los valores.

   PRESENCIA de cada elemento (0–100):
     lo que has hecho ÷ lo que te habías propuesto, en los últimos 14 días.
   · Cada actividad pesa según su importancia.
   · Un día olvidado es, como mucho, 1 de 14: resta unos 7 puntos y se recupera igual.
   · Hoy solo suma. Lo pendiente no cuenta en contra hasta que acaba el día.
   · El descanso no cuenta: ni suma ni resta.
   · Lo opcional suma un poco, hasta 10 puntos, y nunca resta.
   · Una sesión que decides saltarte con Ajustar cuenta la mitad que una olvidada.
   · Al empezar, los días que aún no has vivido valen 35.

   EQUILIBRIO general: mitad la media de los tres, mitad el más bajo.
   Así ninguno puede tapar el abandono de otro. No es una medida de salud. */
import { sumar, diaSemana, lunesDe } from "./fechas.js";

export const ELEMENTOS = ["tierra", "agua", "fuego"];
export const VENTANA = 14;
const SEMILLA = .35, OPCIONAL = .02, OPCIONAL_MAX = .10;
export const PESO_SESION = { fuerza: 3, natacion: 2, bicicleta: 2 };

const activo = (h, d) => d >= h.desde && (!h.hasta || d < h.hasta);
/** Parte hecha de un hábito un día, de 0 a 1. */
export const parte = (h, dias, d) => Math.min(1, (dias[d]?.h?.[h.id] ?? 0) / h.meta);

function deHabito(h, dias, dentro, hoy) {
  const suyos = dentro.filter(d => activo(h, d)), pasados = suyos.filter(d => d < hoy).length;
  const hecho = suyos.reduce((n, d) => n + parte(h, dias, d), 0);
  if (h.veces === 7) {
    const deHoy = suyos.includes(hoy) ? parte(h, dias, hoy) : 0;
    return { hecho, previsto: pasados + deHoy };
  }
  // Las de unas veces por semana se piden al ritmo que toca, sin exigir por adelantado.
  const pedido = Math.floor(h.veces * pasados / 7 + 1e-9), tope = Math.ceil(h.veces * suyos.length / 7);
  const cuenta = Math.min(hecho, tope);
  return { hecho: cuenta, previsto: Math.max(pedido, cuenta) };
}

/** Qué sesión tocaba un día, según la semana tal como quedó. */
export function sesionPrevista(d, { semanas, base, tipoDe }) {
  const { plan, perdidas } = semanas[lunesDe(d)] ?? { plan: base, perdidas: {} }, i = diaSemana(d);
  const peso = PESO_SESION[tipoDe(plan[i])];
  if (peso) return { rutina: plan[i], peso };
  const perdida = perdidas[i], suyo = perdida && PESO_SESION[tipoDe(perdida)];
  if (!suyo || (tipoDe(perdida) === "fuerza" && plan.includes(perdida))) return { rutina: null, peso: 0 };
  return { rutina: perdida, peso: suyo / 2, saltada: true };
}

function sesiones(ctx, dentro) {
  const { dias, hoy, tipoDe } = ctx;
  let hecho = 0, previsto = 0, n = 0, total = 0, saltadas = 0;
  for (const d of dentro) {
    const s = dias[d]?.s, pesoHecho = s ? PESO_SESION[tipoDe(s)] ?? 0 : 0;
    const p = sesionPrevista(d, ctx);
    if (pesoHecho) { hecho += pesoHecho; previsto += Math.max(pesoHecho, p.peso); n++; total++; }
    else if (d < hoy && p.peso) { previsto += p.peso; total++; if (p.saltada) saltadas++; }
  }
  return { hecho, previsto, n, total, saltadas };
}

/** ctx: { habitos, dias, semanas, inicio, hoy, base, tipoDe } */
export function presencia(elemento, ctx) {
  const { habitos, dias, inicio, hoy, base, tipoDe } = ctx;
  const ventana = Array.from({ length: VENTANA }, (_, i) => sumar(hoy, i - VENTANA + 1));
  const dentro = ventana.filter(d => d >= inicio), sinVivir = VENTANA - dentro.length;
  const suyos = habitos.filter(h => h.elemento === elemento && dentro.some(d => activo(h, d)));
  const detalle = [];
  let hecho = 0, previsto = 0, diario = 0;

  if (elemento === "tierra") {
    const s = sesiones(ctx, dentro);
    hecho += s.hecho; previsto += s.previsto;
    diario += base.reduce((n, r) => n + (PESO_SESION[tipoDe(r)] ?? 0), 0) / 7;
    detalle.push({ nombre: "Sesiones de entrenamiento", hecho: s.n, previsto: s.total, peso: 3, saltadas: s.saltadas });
  }
  for (const h of suyos.filter(h => !h.opcional)) {
    const x = deHabito(h, dias, dentro, hoy);
    hecho += x.hecho * h.peso; previsto += x.previsto * h.peso;
    if (activo(h, hoy)) diario += h.peso * h.veces / 7;
    detalle.push({ nombre: h.nombre, ...x, peso: h.peso });
  }
  const opcionales = suyos.filter(h => h.opcional).map(h => ({ nombre: h.nombre, hecho: dentro.filter(d => activo(h, d) && parte(h, dias, d) > 0).length, opcional: true }));
  const extra = Math.min(OPCIONAL_MAX, OPCIONAL * opcionales.reduce((n, o) => n + o.hecho, 0));
  hecho += SEMILLA * diario * sinVivir; previsto += diario * sinVivir;
  const valor = Math.min(1, (previsto ? hecho / previsto : SEMILLA) + extra);
  return { valor, extra, detalle: [...detalle, ...opcionales], sinVivir };
}

export function calcular(ctx) {
  const r = Object.fromEntries(ELEMENTOS.map(e => [e, presencia(e, ctx)]));
  const v = ELEMENTOS.map(e => r[e].valor);
  return { ...r, general: .5 * (v[0] + v[1] + v[2]) / 3 + .5 * Math.min(...v) };
}

/* ---------- Palabras ---------- */

const PALABRAS = {
  tierra: ["En reposo", "Brotando", "Firme", "Frondosa"],
  agua: ["Un hilo", "Manando", "Fluyendo", "Caudalosa"],
  fuego: ["En brasas", "Prendiendo", "Encendido", "Luminoso"]
};
const nivel = v => v < .25 ? 0 : v < .5 ? 1 : v < .78 ? 2 : 3;
export const palabra = (e, v) => PALABRAS[e][nivel(v)];
const NOMBRE = { tierra: "la Tierra", agua: "el Agua", fuego: "el Fuego" };

export function frase(eq) {
  const orden = ELEMENTOS.map(e => [e, eq[e].valor]).sort((a, b) => a[1] - b[1]);
  const [bajo, vBajo] = orden[0], [alto, vAlto] = orden[2];
  if (vAlto - vBajo > .3) return `${NOMBRE[alto][0].toUpperCase() + NOMBRE[alto].slice(1)} sostiene el árbol. Hoy le vendría bien ${NOMBRE[bajo]}.`;
  return ["El árbol descansa. Un gesto pequeño basta para despertarlo.",
    "El árbol está brotando. Sigue a tu ritmo.",
    "Los tres elementos crecen juntos.",
    "Los tres elementos están en armonía."][nivel(eq.general)];
}
