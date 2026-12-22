/* Mi evolución: registro de peso guardado solo en este dispositivo. */
import { $, avisar, suave } from "./util.js";

const CLAVE = "atlas.peso", MIN = 20, MAX = 400;
const kg = $("#kg"), fecha = $("#fecha"), grafica = $("#grafica");
let registros = [];     // [{ fecha: "AAAA-MM-DD", kg: 80.5 }], del más antiguo al más reciente
let editando = null;    // fecha del registro que se está corrigiendo

/* ---------- Datos ---------- */

const esFecha = f => typeof f === "string" && /^\d{4}-\d\d-\d\d$/.test(f) && !Number.isNaN(Date.parse(f));
const esValido = r => r && esFecha(r.fecha) && Number.isFinite(r.kg) && r.kg >= MIN && r.kg <= MAX;
const ordenar = rs => rs.sort((a, b) => a.fecha < b.fecha ? -1 : 1);

// Solo entran en la página fechas y números comprobados, nunca texto libre.
function leer() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE));
    return Array.isArray(d) ? ordenar(d.filter(esValido).map(r => ({ fecha: r.fecha, kg: r.kg }))) : [];
  } catch { return []; }
}
function escribir(nuevos) {
  ordenar(nuevos);
  try { localStorage.setItem(CLAVE, JSON.stringify(nuevos)); }
  catch { avisar("No se ha podido guardar. Comprueba que no estás en navegación privada."); return false; }
  registros = nuevos;
  pintar();
  return true;
}

/* ---------- Formatos ---------- */

const hoy = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const aFecha = f => new Date(f + "T12:00:00");
const conFormato = o => { const n = new Intl.DateTimeFormat("es-ES", o); return f => n.format(aFecha(f)); };
const fechaLarga = conFormato({ day: "numeric", month: "long", year: "numeric" });
const fechaMedia = conFormato({ day: "numeric", month: "short", year: "numeric" });
const fechaCorta = conFormato({ day: "numeric", month: "short", year: "2-digit" });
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
  const texto = kg.value.trim().replace(",", "."), valor = Math.round(Number(texto) * 100) / 100, dia = fecha.value;
  if (!/^\d+(\.\d*)?$/.test(texto) || valor < MIN || valor > MAX) return error(`Escribe un peso entre ${MIN} y ${MAX} kg, por ejemplo 78,5.`, kg);
  if (!esFecha(dia)) return error("Elige una fecha.", fecha);
  if (dia > hoy()) return error("La fecha no puede ser posterior a hoy.", fecha);

  const previos = [...registros], corregido = editando !== null;
  const sustituye = editando !== dia && registros.some(r => r.fecha === dia);
  if (!escribir([...registros.filter(r => r.fecha !== dia && r.fecha !== editando), { fecha: dia, kg: valor }])) return;
  navigator.storage?.persist?.().catch(() => {});   // pide a Safari que no borre los datos
  reiniciar();
  document.activeElement.blur();                      // cierra el teclado
  if (sustituye) avisar("Ya había un peso ese día. Se ha sustituido.", () => escribir(previos));
  else avisar(corregido ? "Registro corregido" : "Peso guardado");
}
function editar(r) {
  editando = r.fecha;
  error("");
  kg.value = String(r.kg).replace(".", ",");
  fecha.value = r.fecha;
  $("#guardar").textContent = "Guardar cambios";
  $("#cancelar").hidden = false;
  $("#panel-peso").scrollTo({ top: $("#form-peso").offsetTop - 90, behavior: suave() });
  kg.focus({ preventScroll: true });
}
function eliminar(r) {
  const previos = [...registros];
  if (editando === r.fecha) reiniciar();
  if (escribir(registros.filter(x => x !== r))) avisar("Registro eliminado", () => escribir(previos));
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
  pintarGrafica();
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
  const W = Math.max(260, grafica.clientWidth), H = 190, izq = 40, der = 10, sup = 14, inf = 26;
  const marcas = escala(registros.map(r => r.kg)), tope = marcas.at(-1), base = marcas[0];
  const ts = registros.map(r => +aFecha(r.fecha)), primero = registros[0], ultimo = registros.at(-1);
  const X = t => izq + (t - ts[0]) / (ts.at(-1) - ts[0]) * (W - izq - der);
  const Y = k => sup + (tope - k) / (tope - base) * (H - sup - inf);
  const puntos = registros.map((r, i) => [X(ts[i]), Y(r.kg)]), fin = puntos.at(-1);
  const trazo = puntos.map(p => p.map(n => n.toFixed(1)).join(",")).join(" ");

  grafica.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="Evolución del peso en kg, del ${fechaLarga(primero.fecha)} al ${fechaLarga(ultimo.fecha)}. Los valores están en el historial.">
    ${marcas.map(k => `<line class="g-linea" x1="${izq}" x2="${W - der}" y1="${Y(k)}" y2="${Y(k)}"/><text x="${izq - 8}" y="${Y(k) + 4}" text-anchor="end">${k.toLocaleString("es-ES")}</text>`).join("")}
    <text x="${izq}" y="${H - 6}">${fechaCorta(primero.fecha)}</text><text x="${W - der}" y="${H - 6}" text-anchor="end">${fechaCorta(ultimo.fecha)}</text>
    <polygon class="g-agua" points="${izq},${H - inf} ${trazo} ${fin[0]},${H - inf}"/><polyline class="g-serie" points="${trazo}"/>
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

export const pesoSinGuardar = () => kg.value !== "";

export function prepararPeso() {
  registros = leer();
  $("#form-peso").addEventListener("submit", guardar);
  $("#cancelar").addEventListener("click", reiniciar);
  $("#historial").addEventListener("click", ev => {
    const b = ev.target.closest("button"), r = b && registros.find(x => x.fecha === b.dataset.fecha);
    if (r) (b.dataset.accion === "editar" ? editar : eliminar)(r);
  });
  window.addEventListener("storage", ev => { if (ev.key === CLAVE) { registros = leer(); pintar(); } });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !pesoSinGuardar()) fecha.value = hoy(); });
  let ancho = innerWidth;
  window.addEventListener("resize", () => { if (innerWidth !== ancho) { ancho = innerWidth; pintarGrafica(); } });
  reiniciar();
  pintar();
}
