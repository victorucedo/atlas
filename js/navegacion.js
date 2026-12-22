/* Desplazamiento entre apartados, dirección (#apartado/ficha) e historial.
   El desplazamiento lateral es nativo (scroll-snap); aquí solo se acompaña. */
import { $, $$, suave, quieto } from "./util.js";
import { RUTINAS } from "./datos.js";
import { abrirFicha, cerrarFicha, fichaAbierta, prepararFicha } from "./ficha.js";

const APARTADOS = { semana: "Semana", rutinas: "Rutinas", peso: "Peso" };
const CLAVES = Object.keys(APARTADOS);
const pager = $("#pager"), mancha = $("#mancha"), enlaces = $$(".nav a");
const paneles = $$(".panel").map(el => ({
  el, cuerpo: $(".cuerpo", el), marca: $(".marca", el), fondo: $(".fondo", el), frente: $(".frente", el)
}));
const movil = matchMedia("(max-width: 699px)");
let actual = "semana", reposo, pendiente = false;

const posicion = () => pager.scrollLeft / pager.clientWidth;

/* Un único paisaje atraviesa los tres apartados: al pasar de uno a otro, el logo
   queda quieto, el fondo avanza y el primer plano se mueve algo más deprisa. */
function dibujar() {
  pendiente = false;
  const p = posicion(), ancho = pager.clientWidth, entre = Math.abs(p - Math.round(p)) * 2;
  mancha.style.transform = `translate3d(${p * 100}%,0,0)`;
  mancha.firstElementChild.style.transform = quieto() ? "" : `scale(${1 + entre * .3},${1 - entre * .18})`;
  enlaces.forEach((a, i) => {
    if (i === Math.round(p)) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  paneles.forEach(({ el, cuerpo, marca, fondo, frente }, i) => {
    const lejos = Math.abs(p - i);
    if (lejos >= 1.01) return;
    const y = quieto() ? 0 : Math.max(0, Math.min(el.scrollTop, 320));
    const x = movil.matches ? -i * ancho : 0;
    fondo.style.transform = `translate3d(${x}px,${y * .4}px,0)`;
    frente.style.transform = `translate3d(${x - (movil.matches ? p * ancho * .1 : 0)}px,${y * .12}px,0)`;
    marca.style.transform = `translate3d(${(p - i) * ancho}px,0,0)`;
    cuerpo.style.opacity = quieto() ? "" : Math.max(0, 1 - lejos * 1.15);
  });
}
function pedirDibujo() { if (!pendiente) { pendiente = true; requestAnimationFrame(dibujar); } }

function asentar() {
  const p = posicion(), i = Math.round(p);
  if (Math.abs(p - i) > .02) return;
  paneles.forEach(({ el }, j) => { el.inert = j !== i; });
  if (actual !== CLAVES[i] && !fichaAbierta()) {
    actual = CLAVES[i];
    history.replaceState(null, "", "#" + actual);
  }
}

function irA(clave, animado) {
  const x = CLAVES.indexOf(clave) * pager.clientWidth;
  if (Math.abs(pager.scrollLeft - x) < 2) asentar();
  else pager.scrollTo({ left: x, behavior: animado ? suave() : "instant" });
}

function leerRuta() {
  const [apartado, id] = location.hash.slice(1).split("/");
  const destino = Object.hasOwn(APARTADOS, apartado) ? apartado : "semana";
  if (destino !== actual) { actual = destino; irA(destino, false); }
  if (id && Object.hasOwn(RUTINAS, id)) abrirFicha(id, actual, APARTADOS[actual]);
  else cerrarFicha();
}

function volver() {
  if (!fichaAbierta()) return;
  const saltos = history.state && history.state.ficha;
  if (saltos) history.go(-saltos);
  else { history.replaceState(null, "", "#" + actual); leerRuta(); }
}

export function prepararNavegacion() {
  prepararFicha(volver);

  pager.addEventListener("scroll", () => {
    pedirDibujo();
    clearTimeout(reposo);
    reposo = setTimeout(asentar, 90);
  }, { passive: true });
  paneles.forEach(({ el }) => el.addEventListener("scroll", pedirDibujo, { passive: true }));

  enlaces.forEach((a, i) => a.addEventListener("click", ev => {
    ev.preventDefault();
    if (CLAVES[i] === actual) paneles[i].el.scrollTo({ top: 0, behavior: suave() });
    irA(CLAVES[i], true);
  }));

  document.addEventListener("click", ev => {
    const a = ev.target.closest('a[href^="#"][href*="/"]');
    if (!a || ev.metaKey || ev.ctrlKey) return;
    ev.preventDefault();
    if (a.hash === location.hash) return;
    history.pushState({ ficha: (history.state && history.state.ficha || 0) + 1 }, "", a.hash);
    leerRuta();
  });
  window.addEventListener("popstate", leerRuta);

  let ancho = innerWidth;
  window.addEventListener("resize", () => {
    if (innerWidth === ancho) return;
    ancho = innerWidth;
    irA(actual, false);
    pedirDibujo();
  });

  // Posición inicial. Un enlace directo a una ficha deja su apartado debajo.
  const inicial = location.hash, clave = inicial.slice(1).split("/")[0];
  if (Object.hasOwn(APARTADOS, clave)) actual = clave;
  irA(actual, false);
  dibujar();
  asentar();
  if (inicial.includes("/")) {
    history.replaceState(null, "", "#" + actual);
    history.pushState({ ficha: 1 }, "", inicial);
    leerRuta();
  }
}

/** Gota de agua en el punto donde se pulsa. */
export function prepararGotas() {
  document.addEventListener("touchstart", () => {}, { passive: true });   // activa :active en Safari
  document.addEventListener("pointerdown", ev => {
    const t = ev.target.closest(".toque");
    if (!t || quieto()) return;
    const r = t.getBoundingClientRect(), g = document.createElement("span");
    g.className = "gota";
    g.style.left = ev.clientX - r.left + "px";
    g.style.top = ev.clientY - r.top + "px";
    g.addEventListener("animationend", () => g.remove());
    t.append(g);
  });
}
