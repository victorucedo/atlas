/* Diario e intenciones de Fuego. Texto libre: siempre se pinta con esc(). */
import { $, esc, avisar, repintar, NO_GUARDADO } from "./util.js";
import { registrarTipo, leer, escribir, proteger } from "./almacen.js";
import { esFecha, hoyClave, fechaDia, fechaLarga, aFecha } from "./fechas.js";
import { habitoGuiado, anotar, cuantas } from "./habitos.js";

const CLAVE = "atlas.fuego", MAX_TEXTO = 5000, MAX_INTENCIONES = 5;
const esId = id => Number.isInteger(id) && id > 0;
const unicos = xs => [...new Map(xs.map(x => [x.id, x])).values()];
registrarTipo(CLAVE, {
  validar(d) {
    if (d === null || typeof d !== "object" || Array.isArray(d)) return null;
    const lista = (xs, f) => unicos((Array.isArray(xs) ? xs : []).map(f).filter(Boolean));
    return { v: 1,
      entradas: lista(d.entradas, e => e && esId(e.id) && esFecha(e.fecha) && typeof e.texto === "string" && e.texto.trim() ? { id: e.id, fecha: e.fecha, texto: e.texto.slice(0, MAX_TEXTO) } : null),
      intenciones: lista(d.intenciones, x => x && esId(x.id) && typeof x.texto === "string" && x.texto.trim() ? { id: x.id, texto: x.texto.trim().slice(0, 80), hecha: x.hecha === true } : null),
      borrador: typeof d.borrador === "string" ? d.borrador.slice(0, MAX_TEXTO) : "" };
  },
  combinar: (a, b) => ({ v: 1, entradas: unicos([...a.entradas, ...b.entradas]), intenciones: unicos([...a.intenciones, ...b.intenciones]), borrador: a.borrador || b.borrador })
});

let estado;
const cargar = () => { estado = leer(CLAVE, () => ({ v: 1, entradas: [], intenciones: [], borrador: "" })); };
function guardar(cambio) {
  const nuevo = { ...estado, ...cambio };
  if (!escribir(CLAVE, nuevo)) { avisar(NO_GUARDADO); return false; }
  estado = nuevo;
  proteger();
  return true;
}

const PREGUNTAS = ["¿Qué ha merecido la pena hoy?", "¿Qué te ha costado, y qué has aprendido de ello?", "¿En qué momento te has sentido en calma?",
  "¿Qué quieres soltar antes de mañana?", "¿A quién le darías las gracias hoy?", "¿Qué has hecho hoy por ti?", "¿Qué te gustaría recordar de esta semana?"];

/* ---------- Diario ---------- */

const texto = $("#diario-texto");
function pintarDiario() {
  $("#diario-pregunta").textContent = PREGUNTAS[(aFecha(hoyClave()).getDay() + 6) % 7];
  const es = [...estado.entradas].sort((a, b) => b.id - a.id);
  repintar($("#diario-entradas"), es.length ? es.map(e => `<li><details><summary data-foco="e${e.id}"><b>${esc(fechaDia(e.fecha))}</b><span>${esc(e.texto.replace(/\s+/g, " ").slice(0, 90))}</span></summary>
      <p class="entrada">${esc(e.texto)}</p><button type="button" data-borrar="${e.id}" aria-label="Eliminar la entrada del ${esc(fechaLarga(e.fecha))}">Eliminar</button></details></li>`).join("")
    : `<li class="vacio">Lo que escribas se queda aquí, solo en este dispositivo.</li>`);
}
export const diarioSinGuardar = () => document.activeElement === texto;

/* ---------- Intenciones ---------- */

function pintarIntenciones() {
  const xs = estado.intenciones;
  repintar($("#intenciones"), xs.length ? xs.map(x => `<li class="${x.hecha ? "cumplida" : ""}"><button type="button" class="brasa-min" data-intencion="${x.id}" data-foco="i${x.id}" aria-pressed="${x.hecha}"><span class="ascua" aria-hidden="true"></span><span>${esc(x.texto)}</span></button>
    <button type="button" class="quitar" data-quitar="${x.id}" aria-label="Quitar: ${esc(x.texto)}">Quitar</button></li>`).join("") : `<li class="vacio">Escribe algo que quieras cuidar estas semanas.</li>`);
  $("#form-intencion").hidden = xs.length >= MAX_INTENCIONES;
}

export function prepararDiario() {
  cargar();
  texto.value = estado.borrador;
  let espera;
  texto.addEventListener("input", () => { clearTimeout(espera); espera = setTimeout(() => guardar({ borrador: texto.value }), 500); });
  $("#form-diario").addEventListener("submit", ev => {
    ev.preventDefault();
    clearTimeout(espera);
    const t = texto.value.trim(), dia = hoyClave();
    $("#error-diario").textContent = t ? "" : "Escribe algo antes de guardar.";
    if (!t) return texto.focus();
    if (!guardar({ entradas: [...estado.entradas, { id: Math.max(Date.now(), ...estado.entradas.map(e => e.id + 1)), fecha: dia, texto: t }], borrador: "" })) return;
    texto.value = "";
    texto.blur();
    const h = habitoGuiado("diario");
    if (h && !cuantas(h.id, dia)) anotar(h.id, 1, dia);
    pintarDiario();
    avisar("Guardado en tu diario");
  });
  $("#diario-entradas").addEventListener("click", ev => {
    const id = Number(ev.target.closest("[data-borrar]")?.dataset.borrar);
    if (!id) return;
    const previas = estado.entradas;
    if (guardar({ entradas: previas.filter(e => e.id !== id) })) { pintarDiario(); avisar("Entrada eliminada", () => { guardar({ entradas: previas }); pintarDiario(); }); }
  });
  $("#form-intencion").addEventListener("submit", ev => {
    ev.preventDefault();
    const campo = $("#intencion"), t = campo.value.trim();
    if (!t) return campo.focus();
    if (guardar({ intenciones: [...estado.intenciones, { id: Date.now(), texto: t.slice(0, 80), hecha: false }] })) { campo.value = ""; pintarIntenciones(); }
  });
  $("#intenciones").addEventListener("click", ev => {
    const marca = Number(ev.target.closest("[data-intencion]")?.dataset.intencion), quita = Number(ev.target.closest("[data-quitar]")?.dataset.quitar), previas = estado.intenciones;
    if (marca && guardar({ intenciones: previas.map(x => x.id === marca ? { ...x, hecha: !x.hecha } : x) })) pintarIntenciones();
    if (quita && guardar({ intenciones: previas.filter(x => x.id !== quita) })) { pintarIntenciones(); avisar("Intención retirada", () => { guardar({ intenciones: previas }); pintarIntenciones(); }); }
  });
  window.addEventListener("storage", ev => { if (ev.key === CLAVE) { cargar(); pintarDiario(); pintarIntenciones(); } });
  document.addEventListener("visibilitychange", () => { if (document.hidden && texto.value !== estado.borrador) guardar({ borrador: texto.value }); else if (!document.hidden) pintarDiario(); });
  pintarDiario();
  pintarIntenciones();
}
