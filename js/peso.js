/* Mi evolución: registro de peso guardado solo en este dispositivo. */
import { $, avisar, suave, NO_GUARDADO } from "./util.js";
import { registrarTipo, leer, escribir, proteger } from "./almacen.js";
import { esFecha, hoyClave as hoy, aFecha, fechaLarga, fechaMedia, fechaCorta } from "./fechas.js";
import { ajustes, cambiarAjustes } from "./ajustes.js";

const CLAVE = "atlas.peso", MIN = 20, MAX = 400;
const kg = $("#kg"), fecha = $("#fecha"), grafica = $("#grafica"), meta = $("#meta");
let registros = [];     // [{ fecha: "AAAA-MM-DD", kg: 80.5 }], del más antiguo al más reciente
let editando = null;    // fecha del registro que se está corrigiendo

/* ---------- Datos ---------- */

const esKg = n => Number.isFinite(n) && n >= MIN && n <= MAX;
const ordenar = rs => rs.sort((a, b) => a.fecha < b.fecha ? -1 : 1);
const unicos = rs => ordenar([...new Map(rs.map(r => [r.fecha, r])).values()]);
// Solo entran en la página fechas y números comprobados, nunca texto libre.
registrarTipo(CLAVE, {
  validar: d => Array.isArray(d) ? unicos(d.filter(r => r && esFecha(r.fecha) && esKg(r.kg)).map(r => ({ fecha: r.fecha, kg: r.kg }))) : null,
  combinar: (aqui, copia) => unicos([...aqui, ...copia])
});
function guardarRegistros(nuevos) {
  ordenar(nuevos);
  if (!escribir(CLAVE, nuevos)) { avisar(NO_GUARDADO); return false; }
  registros = nuevos;
  proteger();
  pintar();
  return true;
}
/** Texto → kg, admitiendo coma o punto. null si no es un peso válido. */
function aKg(texto) {
  const t = texto.trim().replace(",", "."), n = Math.round(Number(t) * 100) / 100;
  return /^\d+(\.\d*)?$/.test(t) && esKg(n) ? n : null;
}
const numero = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 2 });

/* ---------- Formulario ---------- */

function error(texto, campo) {
  $("#error-peso").textContent = texto;
  kg.removeAttribute("aria-invalid"); fecha.removeAttribute("aria-invalid");
  if (campo) { campo.setAttribute("aria-invalid", "true"); campo.focus(); }
}
function reiniciar() {
  editando = null;
  kg.value = "";
  fecha.value = hoy();
  $("#guardar").textContent = "Guardar peso";
  $("#cancelar").hidden = true;
  error("");
}
function guardar(ev) {
  ev.preventDefault();
  const valor = aKg(kg.value), dia = fecha.value;
  if (valor === null) return error(`Escribe un peso entre ${MIN} y ${MAX} kg, por ejemplo 78,5.`, kg);
  if (!esFecha(dia)) return error("Elige una fecha.", fecha);
  if (dia > hoy()) return error("La fecha no puede ser posterior a hoy.", fecha);

  const previos = [...registros], corregido = editando !== null;
  const sustituye = editando !== dia && registros.some(r => r.fecha === dia);
  if (!guardarRegistros([...registros.filter(r => r.fecha !== dia && r.fecha !== editando), { fecha: dia, kg: valor }])) return;
  reiniciar();
  document.activeElement.blur();                      // cierra el teclado
  if (sustituye) avisar("Ya había un peso ese día. Se ha sustituido.", () => guardarRegistros(previos));
  else avisar(corregido ? "Registro corregido" : "Peso guardado");
}
function editar(r) {
  editando = r.fecha;
  error("");
  kg.value = String(r.kg).replace(".", ",");
  fecha.value = r.fecha;
  $("#guardar").textContent = "Guardar cambios";
  $("#cancelar").hidden = false;
  $("#form-peso").scrollIntoView({ block: "center", behavior: suave() });
  kg.focus({ preventScroll: true });
}
function eliminar(r) {
  const previos = [...registros];
  if (editando === r.fecha) reiniciar();
  if (guardarRegistros(registros.filter(x => x !== r))) avisar("Registro eliminado", () => guardarRegistros(previos));
}

/* ---------- Pantalla ---------- */

function pintar() {
  const u = registros.at(-1);
  $("#ultimo").innerHTML = u
    ? `<p class="kg">${numero.format(u.kg)}<span> kg</span></p><p>Último peso registrado, ${fechaMedia(u.fecha)}</p>`
    : `<p class="vacio">Aún no hay ningún peso. Escribe el primero aquí debajo.</p>`;
  $("#seccion-historial").hidden = $("#seccion-grafica").hidden = !u;
  $("#historial").innerHTML = [...registros].reverse().map(r => `
    <li><span class="h-kg">${numero.format(r.kg)} kg</span><span class="h-fecha">${fechaLarga(r.fecha)}</span>
      <button type="button" data-accion="editar" data-fecha="${r.fecha}" aria-label="Editar el registro del ${fechaLarga(r.fecha)}">Editar</button>
      <button type="button" data-accion="eliminar" data-fecha="${r.fecha}" aria-label="Eliminar el registro del ${fechaLarga(r.fecha)}">Eliminar</button></li>`).join("");
  pintarMeta();
  pintarGrafica();
}

/* Objetivo opcional: una referencia en la gráfica, sin plazos ni valoraciones. */
function pintarMeta() {
  const o = ajustes().objetivoKg, u = registros.at(-1);
  $("#meta-texto").textContent = !o ? "Puedes fijar un peso de referencia. Es opcional y no influye en tu equilibrio."
    : !u ? `Tu referencia son ${numero.format(o)} kg.`
    : Math.abs(u.kg - o) < .05 ? `Estás en tu referencia de ${numero.format(o)} kg.`
    : `Tu referencia son ${numero.format(o)} kg. Te separan ${numero.format(Math.abs(u.kg - o))} kg.`;
  $("#meta-abrir").textContent = o ? "Cambiar" : "Fijar objetivo";
  $("#meta-quitar").hidden = !o;
}
function abrirMeta(abrir) {
  $("#form-meta").hidden = !abrir;
  $("#meta-abrir").setAttribute("aria-expanded", abrir);
  $("#error-meta").textContent = "";
  const o = ajustes().objetivoKg;
  meta.value = o ? String(o).replace(".", ",") : "";
  if (abrir) meta.focus();
}
function guardarMeta(valor) {
  if (!cambiarAjustes({ objetivoKg: valor })) return avisar(NO_GUARDADO);
  abrirMeta(false);
  pintar();
}

function escala(valores) {
  const min = Math.min(...valores) - .1, max = Math.max(...valores) + .1;
  const paso = [.5, 1, 2, 5, 10, 20, 50, 100].find(p => Math.ceil(max / p) - Math.floor(min / p) <= 4) || 200;
  const marcas = [];
  for (let k = Math.floor(min / paso) * paso; k <= Math.ceil(max / paso) * paso + 1e-6; k += paso) marcas.push(k);
  return marcas;
}

function pintarGrafica() {
  if (!registros.length) { grafica.innerHTML = ""; return; }
  if (registros.length < 2) { grafica.innerHTML = `<p class="vacio">La gráfica aparecerá con el segundo registro.</p>`; return; }
  const W = Math.max(240, grafica.clientWidth || 340), H = 190, izq = 40, der = 10, sup = 14, inf = 26;
  const o = ajustes().objetivoKg, marcas = escala([...registros.map(r => r.kg), ...(o ? [o] : [])]), tope = marcas.at(-1), base = marcas[0];
  const ts = registros.map(r => +aFecha(r.fecha)), primero = registros[0], ultimo = registros.at(-1);
  const X = t => izq + (t - ts[0]) / (ts.at(-1) - ts[0]) * (W - izq - der);
  const Y = k => sup + (tope - k) / (tope - base) * (H - sup - inf);
  const puntos = registros.map((r, i) => [X(ts[i]), Y(r.kg)]), fin = puntos.at(-1);
  const trazo = puntos.map(p => p.map(n => n.toFixed(1)).join(",")).join(" ");

  grafica.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="Evolución del peso en kg, del ${fechaLarga(primero.fecha)} al ${fechaLarga(ultimo.fecha)}. Los valores están en el historial.">
    ${marcas.map(k => `<line class="g-linea" x1="${izq}" x2="${W - der}" y1="${Y(k)}" y2="${Y(k)}"/><text x="${izq - 8}" y="${Y(k) + 4}" text-anchor="end">${k.toLocaleString("es-ES")}</text>`).join("")}
    <text x="${izq}" y="${H - 6}">${fechaCorta(primero.fecha)}</text><text x="${W - der}" y="${H - 6}" text-anchor="end">${fechaCorta(ultimo.fecha)}</text>
    <polygon class="g-agua" points="${izq},${H - inf} ${trazo} ${fin[0]},${H - inf}"/>${o ? `<line class="g-meta" x1="${izq}" x2="${W - der}" y1="${Y(o)}" y2="${Y(o)}"/>` : ""}<polyline class="g-serie" points="${trazo}"/>
    <line class="g-cursor" y1="${sup}" y2="${H - inf}" visibility="hidden"/><circle class="g-punto" r="4.5" cx="${fin[0]}" cy="${fin[1]}"/></svg><div class="g-info" hidden></div>`;

  const svg = $("svg", grafica), cursor = $(".g-cursor", svg), punto = $(".g-punto", svg), info = $(".g-info", grafica);
  const situar = ([x, y]) => { punto.setAttribute("cx", x); punto.setAttribute("cy", y); };
  const mover = ev => {
    const x = (ev.clientX - svg.getBoundingClientRect().left) * W / svg.clientWidth;
    const i = puntos.reduce((m, p, j) => Math.abs(p[0] - x) < Math.abs(puntos[m][0] - x) ? j : m, 0);
    cursor.setAttribute("x1", puntos[i][0]); cursor.setAttribute("x2", puntos[i][0]); cursor.setAttribute("visibility", "visible");
    situar(puntos[i]);
    info.hidden = false;
    info.textContent = `${numero.format(registros[i].kg)} kg, ${fechaCorta(registros[i].fecha)}`;
    info.style.left = Math.min(Math.max(puntos[i][0] - info.offsetWidth / 2, 0), W - info.offsetWidth) + "px";
  };
  const salir = () => { cursor.setAttribute("visibility", "hidden"); info.hidden = true; situar(fin); };
  svg.addEventListener("pointerdown", mover);
  svg.addEventListener("pointermove", mover);
  svg.addEventListener("pointerleave", salir);
  svg.addEventListener("pointercancel", salir);
}

/** La gráfica mide el ancho disponible: hay que repintarla al hacerse visible. */
export const mostrarPeso = () => pintarGrafica();
export const pesoSinGuardar = () => kg.value !== "";

export function prepararPeso() {
  const cargar = () => { registros = leer(CLAVE, () => []); };
  cargar();
  $("#form-peso").addEventListener("submit", guardar);
  $("#cancelar").addEventListener("click", reiniciar);
  $("#historial").addEventListener("click", ev => {
    const b = ev.target.closest("button"), r = b && registros.find(x => x.fecha === b.dataset.fecha);
    if (r) (b.dataset.accion === "editar" ? editar : eliminar)(r);
  });
  $("#meta-abrir").addEventListener("click", () => abrirMeta($("#form-meta").hidden));
  $("#meta-quitar").addEventListener("click", () => guardarMeta(null));
  $("#form-meta").addEventListener("submit", ev => {
    ev.preventDefault();
    const v = aKg(meta.value);
    if (v === null) { $("#error-meta").textContent = `Escribe un peso entre ${MIN} y ${MAX} kg.`; return meta.focus(); }
    guardarMeta(v);
  });
  window.addEventListener("storage", ev => { if (ev.key === CLAVE) { cargar(); pintar(); } });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !pesoSinGuardar()) fecha.value = hoy(); });
  reiniciar();
  pintar();
}
