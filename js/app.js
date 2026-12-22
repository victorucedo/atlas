"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const icono = n => `<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const quieto = matchMedia("(prefers-reduced-motion: reduce)");
const suave = () => quieto.matches ? "auto" : "smooth";

/* ---------- Semana y Rutinas ---------- */

$("#semana-lista").innerHTML = SEMANA.map(d => {
  const r = RUTINAS[d.rutina], img = d.imagen || r.imagen;
  return `<li><a class="dia toque t-${r.tipo}" href="#semana/${d.rutina}">
    <img class="p-${img}" src="img/${img}.webp" alt="" width="1000" height="1000" decoding="async">
    <span class="sello">${icono(r.tipo)}</span>
    <span class="dia-texto"><span class="dia-nombre">${d.dia}</span>
      <span class="dia-actividad">${r.nombre}</span>
      <span class="dia-resumen">${r.corto}</span></span></a></li>`;
}).join("");

const fila = id => { const r = RUTINAS[id]; return `<li><a class="fila toque t-${r.tipo}" href="#rutinas/${id}">
  <span class="sello">${icono(r.tipo)}</span><span class="fila-texto"><b>${r.nombre}</b><span>${r.corto}</span></span>${icono("ver")}</a></li>`; };
$("#rutinas-lista").innerHTML =
  `<ul class="filas" role="list">${["fuerza-a", "fuerza-b", "fuerza-c", "natacion", "bicicleta", "descanso"].map(fila).join("")}</ul>
   <h2>Complementos</h2><ul class="filas" role="list">${["movilidad", "progresion"].map(fila).join("")}</ul>`;

/* ---------- Ficha ---------- */

function fichaHTML(id) {
  const r = RUTINAS[id];
  const pasos = p => `<ol class="pasos" role="list">${p.map(x => `<li><b>${x[0]}</b><span>${x[1]}</span></li>`).join("")}</ol>`;
  let h = `<header class="ficha-cabecera t-${r.tipo}"><img class="p-${r.imagen}" src="img/${r.imagen}.webp" alt="" width="1000" height="1000">
    <h2 id="ficha-titulo" tabindex="-1" autofocus>${r.nombre}</h2></header><div class="ficha-cuerpo">
    <p class="objetivo">${r.objetivo}</p>`;
  if (r.duracion) h += `<p class="duracion"><span>Duración</span> ${r.duracion}</p>`;
  if (r.ejercicios) {
    h += `<section class="calentar"><h3>Calentamiento</h3><p><b>${CALENTAMIENTO.resumen}</b></p>${CALENTAMIENTO.pasos.map(p => `<p>${p}</p>`).join("")}</section>
      <h3>Ejercicios</h3><ol class="ejercicios" role="list">${r.ejercicios.map((x, i) => {
        const e = EJERCICIOS[x.id];
        return `<li class="ejercicio"><button type="button" class="toque" aria-expanded="false" aria-controls="ej-${i}">
          <span class="num">${i + 1}</span><span class="ej-texto"><b>${e.nombre}</b><span>${x.series} series de ${x.repeticiones}</span></span>${icono("ver")}</button>
          <div class="pliegue" id="ej-${i}" inert><div><div class="ej-cuerpo">${FIGURAS[e.figura] || ""}<div>
            <p>${e.descripcion}</p>${e.precaucion ? `<p class="ojo">${e.precaucion}</p>` : ""}
            <p class="descanso"><span>Descanso entre series</span> ${x.descanso}</p></div></div></div></div></li>`;
      }).join("")}</ol>`;
  }
  if (r.pasos) h += pasos(r.pasos);
  const pre = r.precauciones || (r.ejercicios && PRECAUCIONES_FUERZA);
  if (pre) h += `<section class="precauciones"><h3>Ten en cuenta</h3><ul role="list">${pre.map(p => `<li>${p}</li>`).join("")}</ul></section>`;
  if (r.enlace) h += `<a class="boton" href="#${actual}/${r.enlace[0]}">${r.enlace[1]}</a>`;
  return h + "</div>";
}

const ficha = $("#ficha");
let fichaId = null, cierre;
function abrirFicha(id) {
  if (fichaId === id) return;
  fichaId = id;
  clearTimeout(cierre);
  ficha.classList.remove("cerrando");
  $("#volver span").textContent = "Volver a " + { semana: "Semana", rutinas: "Rutinas", peso: "Peso" }[actual];
  $("#ficha-cuerpo").innerHTML = fichaHTML(id);
  $("#ficha-cuerpo").scrollTop = 0;
  if (!ficha.open) ficha.showModal();
}
function cerrarFicha() {
  if (!fichaId) return;
  fichaId = null;
  ficha.classList.add("cerrando");
  cierre = setTimeout(() => { ficha.close(); ficha.classList.remove("cerrando"); }, quieto.matches ? 0 : 240);
}
// Volver usa el historial: el gesto "atrás" del iPhone y el botón hacen lo mismo.
function volver() {
  if (!fichaId) return;
  if (history.state && history.state.ficha) history.go(-history.state.ficha);
  else { history.replaceState(null, "", "#" + actual); leerRuta(); }
}
$("#volver").addEventListener("click", volver);
ficha.addEventListener("cancel", ev => { ev.preventDefault(); volver(); });
ficha.addEventListener("click", ev => {
  if (ev.target === ficha) return volver();
  const b = ev.target.closest(".ejercicio > button");
  if (!b) return;
  const abrir = b.getAttribute("aria-expanded") !== "true";
  b.setAttribute("aria-expanded", abrir);
  b.nextElementSibling.inert = !abrir;
});

/* ---------- Navegación entre apartados ---------- */

const APARTADOS = ["semana", "rutinas", "peso"];
const pager = $("#pager"), enlaces = $$(".nav a"), paneles = $$(".panel"), mancha = $("#mancha");
let actual = "semana", reposo, pendiente = false;

function marcar(i) {
  enlaces.forEach((a, j) => { if (i === j) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
}
function dibujar() {
  pendiente = false;
  const p = pager.scrollLeft / pager.clientWidth;
  const entre = Math.abs(p - Math.round(p)) * 2;
  mancha.style.transform = `translate3d(${p * 100}%,0,0)`;
  mancha.firstElementChild.style.transform = quieto.matches ? "" : `scale(${1 + entre * .3},${1 - entre * .18})`;
  marcar(Math.round(p));
  if (!quieto.matches) paneles.forEach((x, i) => { x.firstElementChild.style.opacity = Math.max(.25, 1 - Math.abs(p - i) * .9); });
}
function asentar() {
  const p = pager.scrollLeft / pager.clientWidth, i = Math.round(p);
  if (Math.abs(p - i) > .02) return;
  paneles.forEach((x, j) => { x.inert = j !== i; });
  if (actual !== APARTADOS[i] && !fichaId) { actual = APARTADOS[i]; history.replaceState(null, "", "#" + actual); }
}
mancha.append(document.createElement("i"));
pager.addEventListener("scroll", () => {
  if (!pendiente) { pendiente = true; requestAnimationFrame(dibujar); }
  clearTimeout(reposo);
  reposo = setTimeout(asentar, 90);
}, { passive: true });

function irA(nombre, animado) {
  const i = APARTADOS.indexOf(nombre), x = i * pager.clientWidth;
  if (Math.abs(pager.scrollLeft - x) < 2) { asentar(); return; }
  pager.scrollTo({ left: x, behavior: animado ? suave() : "instant" });
}
enlaces.forEach((a, i) => a.addEventListener("click", ev => {
  ev.preventDefault();
  if (APARTADOS[i] === actual) paneles[i].scrollTo({ top: 0, behavior: suave() });
  irA(APARTADOS[i], true);
}));

function leerRuta() {
  const [a, id] = location.hash.slice(1).split("/");
  const destino = APARTADOS.includes(a) ? a : "semana";
  if (destino !== actual) { actual = destino; irA(destino, false); }
  if (id && RUTINAS[id]) abrirFicha(id); else cerrarFicha();
}
window.addEventListener("popstate", leerRuta);
document.addEventListener("click", ev => {
  const a = ev.target.closest('a[href*="/"]');
  if (!a || ev.metaKey || ev.ctrlKey) return;
  ev.preventDefault();
  history.pushState({ ficha: (history.state && history.state.ficha || 0) + 1 }, "", a.getAttribute("href"));
  leerRuta();
});

/* ---------- Gota de agua al pulsar ---------- */

document.addEventListener("touchstart", () => {}, { passive: true });   // activa :active en Safari
document.addEventListener("pointerdown", ev => {
  const t = ev.target.closest(".toque");
  if (!t || quieto.matches) return;
  const r = t.getBoundingClientRect(), g = document.createElement("span");
  g.className = "gota";
  g.style.left = ev.clientX - r.left + "px"; g.style.top = ev.clientY - r.top + "px";
  t.append(g);
  setTimeout(() => g.remove(), 650);
});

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
    $("#panel-peso").scrollTo({ top: $("#form-peso").offsetTop - 90, behavior: suave() });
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
  if (innerWidth === anchoPrevio) return;
  anchoPrevio = innerWidth;
  irA(actual, false);
  pintarGrafica();
});

/* ---------- Inicio ---------- */

reiniciarForm();
pintarPeso();
(() => {
  const h = location.hash, a = h.slice(1).split("/")[0];
  actual = APARTADOS.includes(a) ? a : "semana";
  irA(actual, false);
  dibujar(); asentar();
  if (h.includes("/")) {           // enlace directo a una ficha: al volver se queda en ATLAS
    history.replaceState(null, "", "#" + actual);
    history.pushState({ ficha: 1 }, "", h);
    leerRuta();
  }
})();

/* ---------- Sin conexión ---------- */
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
