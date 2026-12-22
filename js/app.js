"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const imagen = n => `img/${n}.webp`;

/* ---------- Semana ---------- */

function detalleDia(d) {
  const r = RUTINAS[d.rutina];
  let h = `<h2>${r.nombre}</h2><dl><div><dt>Objetivo</dt><dd>${r.objetivo}</dd></div>`;
  if (r.duracion) h += `<div><dt>Duración</dt><dd>${r.duracion}</dd></div>`;
  if (r.indicaciones) h += `<div><dt>Indicaciones</dt><dd>${r.indicaciones}</dd></div>`;
  if (r.ejercicios) {
    h += `<div><dt>Ejercicios</dt><dd>${r.ejercicios.length
      ? `<ul class="lista-ej" role="list">${r.ejercicios.map(e => `<li>${e.nombre}</li>`).join("")}</ul>`
      : "Pendientes de definir."}</dd></div>`;
  }
  h += "</dl>";
  if (r.ejercicios && r.ejercicios.length) h += `<a class="boton" href="#rutinas/${d.rutina}">Ver la rutina completa</a>`;
  return h;
}

$("#semana-lista").innerHTML = SEMANA.map((d, i) => `
  <li>
    <button class="dia" id="dia-${i}" aria-expanded="false" aria-controls="det-${i}">
      <img src="${imagen(d.imagen)}" alt="" width="900" height="900" decoding="async">
      <span class="dia-texto">
        <span class="dia-nombre">${d.dia}</span>
        <span class="dia-actividad">${RUTINAS[d.rutina].nombre}</span>
        <span class="dia-resumen">${d.resumen}</span>
      </span>
    </button>
    <div class="detalle" id="det-${i}" role="region" aria-labelledby="dia-${i}" hidden>${detalleDia(d)}</div>
  </li>`).join("");

$("#semana-lista").addEventListener("click", ev => {
  const b = ev.target.closest(".dia");
  if (!b) return;
  const abrir = b.getAttribute("aria-expanded") !== "true";
  const antes = b.getBoundingClientRect().top;
  $$(".dia").forEach(o => {
    const activo = o === b && abrir;
    o.setAttribute("aria-expanded", activo);
    document.getElementById(o.getAttribute("aria-controls")).hidden = !activo;
  });
  // La tarjeta pulsada no se mueve aunque se cierre otra situada por encima.
  window.scrollBy(0, b.getBoundingClientRect().top - antes);
});

/* ---------- Rutinas ---------- */

function ejercicioHTML(e) {
  const dosis = [["Series", e.series], ["Repeticiones", e.repeticiones]].filter(x => x[1] != null && x[1] !== "");
  return `<details class="ejercicio"><summary>${e.nombre}</summary><div class="ejercicio-cuerpo">
    ${FIGURAS[e.figura] || ""}
    <div><p>${e.descripcion || ""}</p>
    ${dosis.length ? `<dl class="dosis">${dosis.map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join("")}</dl>` : ""}</div>
  </div></details>`;
}

$("#fichas").innerHTML = Object.entries(RUTINAS).map(([id, r]) => `
  <article class="ficha" id="ficha-${id}" tabindex="-1" aria-labelledby="t-${id}">
    <img src="${imagen(r.imagen)}" alt="" width="900" height="900" loading="lazy" decoding="async">
    <div class="ficha-cuerpo">
      <h2 id="t-${id}">${r.nombre}</h2>
      <p class="ficha-objetivo">${r.objetivo}</p>
      ${r.duracion || r.indicaciones ? `<dl>
        ${r.duracion ? `<div><dt>Duración</dt><dd>${r.duracion}</dd></div>` : ""}
        ${r.indicaciones ? `<div><dt>Indicaciones</dt><dd>${r.indicaciones}</dd></div>` : ""}</dl>` : ""}
      ${r.ejercicios ? (r.ejercicios.length ? r.ejercicios.map(ejercicioHTML).join("")
        : `<p class="pendiente">Los ejercicios de esta rutina están pendientes de definir.</p>`) : ""}
    </div>
  </article>`).join("");

/* ---------- Navegación ---------- */

function navegar(inicial) {
  const [ruta, ficha] = location.hash.slice(1).split("/");
  const vista = ["semana", "rutinas", "peso"].includes(ruta) ? ruta : "semana";
  $$(".vista").forEach(v => { v.hidden = v.id !== "vista-" + vista; });
  $$(".nav a").forEach(a => {
    if (a.hash === "#" + vista) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  if (vista === "peso") pintarPeso();
  const destino = ficha && document.getElementById("ficha-" + ficha);
  if (destino) { destino.scrollIntoView(); destino.focus({ preventScroll: true }); }
  else {
    window.scrollTo(0, 0);
    if (inicial !== true) $(`#vista-${vista} h1`).focus({ preventScroll: true });
  }
}
window.addEventListener("hashchange", navegar);

/* ---------- Mi evolución ---------- */

const CLAVE = "atlas.peso";
let registros = leer();      // [{ fecha: "AAAA-MM-DD", kg: 80.5 }], de más antiguo a más reciente
let editando = null;         // fecha del registro que se está corrigiendo

function leer() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE)) || [];
    return d.filter(r => /^\d{4}-\d\d-\d\d$/.test(r.fecha) && Number.isFinite(r.kg)).sort((a, b) => a.fecha < b.fecha ? -1 : 1);
  } catch { return []; }
}
function escribir(nuevos) {
  nuevos.sort((a, b) => a.fecha < b.fecha ? -1 : 1);
  try { localStorage.setItem(CLAVE, JSON.stringify(nuevos)); }
  catch { avisar("No se ha podido guardar. Comprueba que Safari no está en navegación privada."); return false; }
  registros = nuevos;
  pintarPeso();
  return true;
}

const hoy = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const aFecha = f => new Date(f + "T12:00:00");
const kgTxt = n => n.toLocaleString("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 2 });
const fechaTxt = f => aFecha(f).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
const fechaCorta = f => aFecha(f).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "2-digit" });

let temporizador;
function avisar(texto, deshacer) {
  const a = $("#aviso");
  a.textContent = texto;
  if (deshacer) {
    const b = document.createElement("button");
    b.textContent = "Deshacer";
    b.onclick = () => { deshacer(); a.classList.remove("visible"); };
    a.append(b);
  }
  a.classList.add("visible");
  clearTimeout(temporizador);
  temporizador = setTimeout(() => a.classList.remove("visible"), deshacer ? 7000 : 3000);
}

function reiniciarForm() {
  editando = null;
  $("#kg").value = "";
  $("#fecha").value = hoy();
  $("#guardar").textContent = "Guardar peso";
  $("#cancelar").hidden = true;
  error("");
}
function error(t, campo) {
  $("#error-peso").textContent = t;
  $("#kg").removeAttribute("aria-invalid"); $("#fecha").removeAttribute("aria-invalid");
  if (campo) { campo.setAttribute("aria-invalid", "true"); campo.focus(); }
}

$("#form-peso").addEventListener("submit", ev => {
  ev.preventDefault();
  const texto = $("#kg").value.trim().replace(",", "."), fecha = $("#fecha").value;
  const kg = Math.round(Number(texto) * 100) / 100;
  if (!/^\d+(\.\d*)?$/.test(texto) || kg < 20 || kg > 400) return error("Escribe un peso entre 20 y 400 kg, por ejemplo 78,5.", $("#kg"));
  if (!fecha) return error("Elige una fecha.", $("#fecha"));
  if (fecha > hoy()) return error("La fecha no puede ser posterior a hoy.", $("#fecha"));
  const previos = registros;
  const existia = editando !== fecha && registros.some(r => r.fecha === fecha);
  const nuevos = registros.filter(r => r.fecha !== fecha && r.fecha !== editando);
  nuevos.push({ fecha, kg });
  const corregido = editando;
  if (!escribir(nuevos)) return;
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  reiniciarForm();
  document.activeElement.blur();
  if (existia) avisar("Ya había un peso ese día. Se ha sustituido.", () => escribir([...previos]));
  else avisar(corregido ? "Registro corregido" : "Peso guardado");
});
$("#cancelar").addEventListener("click", reiniciarForm);

$("#historial").addEventListener("click", ev => {
  const b = ev.target.closest("button");
  if (!b) return;
  const r = registros.find(x => x.fecha === b.dataset.fecha);
  if (!r) return;
  if (b.dataset.accion === "editar") {
    editando = r.fecha;
    error("");
    $("#kg").value = kgTxt(r.kg).replace(/\./g, "");
    $("#fecha").value = r.fecha;
    $("#guardar").textContent = "Guardar cambios";
    $("#cancelar").hidden = false;
    $("#form-peso").scrollIntoView({ block: "center" });
    $("#kg").focus({ preventScroll: true });
  } else {
    const previos = registros;
    if (editando === r.fecha) reiniciarForm();
    if (escribir(registros.filter(x => x !== r))) avisar("Registro eliminado", () => escribir([...previos]));
  }
});

function pintarPeso() {
  const u = registros[registros.length - 1];
  $("#ultimo").innerHTML = u
    ? `<p class="kg">${kgTxt(u.kg)}<span> kg</span></p><p>Último peso registrado, ${aFecha(u.fecha).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" })}</p>`
    : `<p class="vacio">Aún no hay ningún peso. Escribe el primero aquí debajo.</p>`;
  $("#fecha").max = hoy();
  if (!$("#fecha").value) $("#fecha").value = hoy();
  $(".peso-historial").hidden = $(".peso-grafica").hidden = !u;
  $("#historial").innerHTML = [...registros].reverse().map(r => `
    <li><span class="h-kg">${kgTxt(r.kg)} kg</span><span class="h-fecha">${fechaTxt(r.fecha)}</span>
      <button data-accion="editar" data-fecha="${r.fecha}" aria-label="Editar el registro del ${fechaTxt(r.fecha)}">Editar</button>
      <button data-accion="eliminar" data-fecha="${r.fecha}" aria-label="Eliminar el registro del ${fechaTxt(r.fecha)}">Eliminar</button></li>`).join("");
  pintarGrafica();
}

function pintarGrafica() {
  const c = $("#grafica");
  if (!registros.length) { c.innerHTML = ""; return; }
  if (registros.length < 2) { c.innerHTML = `<p class="vacio">La gráfica aparecerá con el segundo registro.</p>`; return; }
  const W = Math.max(260, c.clientWidth), H = 190, izq = 40, der = 12, sup = 14, inf = 26;
  const kgs = registros.map(r => r.kg), ts = registros.map(r => +aFecha(r.fecha));
  const min = Math.min(...kgs), max = Math.max(...kgs);
  const paso = [.5, 1, 2, 5, 10, 20, 50, 100].find(p => (Math.ceil((max + .1) / p) - Math.floor((min - .1) / p)) <= 4) || 200;
  const y0 = Math.floor((min - .1) / paso) * paso, y1 = Math.ceil((max + .1) / paso) * paso;
  const X = t => izq + (t - ts[0]) / (ts[ts.length - 1] - ts[0]) * (W - izq - der);
  const Y = k => sup + (y1 - k) / (y1 - y0) * (H - sup - inf);
  const pts = registros.map((r, i) => [X(ts[i]), Y(r.kg)]);
  let ejes = "";
  for (let k = y0; k <= y1 + 1e-6; k += paso)
    ejes += `<line class="g-linea" x1="${izq}" x2="${W - der}" y1="${Y(k)}" y2="${Y(k)}"/><text x="${izq - 8}" y="${Y(k) + 4}" text-anchor="end">${k.toLocaleString("es-ES")}</text>`;
  const fin = pts[pts.length - 1];
  c.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="Evolución del peso en kg, del ${fechaTxt(registros[0].fecha)} al ${fechaTxt(registros[registros.length - 1].fecha)}. Los valores están en el historial.">
    ${ejes}
    <text x="${izq}" y="${H - 6}">${fechaCorta(registros[0].fecha)}</text>
    <text x="${W - der}" y="${H - 6}" text-anchor="end">${fechaCorta(registros[registros.length - 1].fecha)}</text>
    <polyline class="g-serie" points="${pts.map(p => p.map(n => n.toFixed(1)).join(",")).join(" ")}"/>
    <line class="g-cursor" y1="${sup}" y2="${H - inf}" visibility="hidden"/>
    <circle class="g-punto" r="4.5" cx="${fin[0]}" cy="${fin[1]}"/></svg><div class="g-info" hidden></div>`;
  const svg = $("svg", c), cur = $(".g-cursor", c), pun = $(".g-punto", c), info = $(".g-info", c);
  const mover = ev => {
    const x = (ev.clientX - svg.getBoundingClientRect().left) * W / svg.clientWidth;
    let i = 0;
    pts.forEach((p, j) => { if (Math.abs(p[0] - x) < Math.abs(pts[i][0] - x)) i = j; });
    cur.setAttribute("x1", pts[i][0]); cur.setAttribute("x2", pts[i][0]); cur.setAttribute("visibility", "visible");
    pun.setAttribute("cx", pts[i][0]); pun.setAttribute("cy", pts[i][1]);
    info.hidden = false;
    info.textContent = `${kgTxt(registros[i].kg)} kg, ${fechaCorta(registros[i].fecha)}`;
    info.style.left = Math.min(Math.max(pts[i][0] - info.offsetWidth / 2, 0), W - info.offsetWidth) + "px";
  };
  const salir = () => { cur.setAttribute("visibility", "hidden"); info.hidden = true; pun.setAttribute("cx", fin[0]); pun.setAttribute("cy", fin[1]); };
  svg.addEventListener("pointerdown", mover);
  svg.addEventListener("pointermove", mover);
  svg.addEventListener("pointerleave", salir);
  svg.addEventListener("pointercancel", salir);
}

let anchoPrevio = innerWidth;
window.addEventListener("resize", () => {
  if (innerWidth !== anchoPrevio) { anchoPrevio = innerWidth; if (!$("#vista-peso").hidden) pintarGrafica(); }
});

reiniciarForm();
navegar(true);

/* ---------- Sin conexión ---------- */
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
