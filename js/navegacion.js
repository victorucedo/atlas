/* Navegación. Equilibrio es una capa sobre los tres paneles; entre paneles el
   desplazamiento lateral es nativo (scroll-snap) y aquí solo se acompaña.

   Direcciones: #equilibrio · #equilibrio/porque · #tierra/lunes · #tierra/lunes/ajustar
   #tierra/evolucion · #agua/habito/<id> · #fuego/meditar · #fuego/diario */
import { $, $$, suave, quieto } from "./util.js";
import { abrirFicha, cerrarFicha, fichaAbierta, prepararFicha } from "./ficha.js";
import { vistaTierra } from "./tierra.js";
import { vistaHabito } from "./habito.js";
import { vistaSesion } from "./sesion.js";
import { vistaEquilibrio } from "./inicio-vivo.js";
import { mostrarPeso } from "./peso.js";
import { activarAmbiente } from "./ambiente.js";

const TITULOS = { equilibrio: "Equilibrio", tierra: "Tierra", agua: "Agua", fuego: "Fuego" };
const PANELES = ["tierra", "agua", "fuego"];
const PAPEL = { equilibrio: "#f8f8f4", tierra: "#f5f6ee", agua: "#f1f7f9", fuego: "#fcf4ec" };
/* Direcciones de versiones anteriores: siguen abriendo lo mismo. */
const ANTIGUAS = { semana: "tierra", rutinas: "tierra", peso: "tierra/evolucion" };
/* Pestañas dentro de un panel: no abren ficha. */
const PESTANAS = { tierra: ["semana", "evolucion"], fuego: ["hoy", "diario"] };

const app = $("#app"), inicio = $("#inicio"), pager = $("#pager"), mancha = $("#mancha"), enlaces = $$(".nav a"), sello = $("#sello");
const paneles = $$(".panel").map(el => ({ el, cuerpo: $(".cuerpo", el), marca: $(".marca", el), fondo: $(".fondo", el), frente: $(".frente", el), ambiente: $("canvas", el) }));
let actual = "equilibrio", reposo, pendiente = false;

const ancha = matchMedia("(min-width: 900px)");
const enInicio = () => actual === "equilibrio";
const posicion = () => pager.scrollLeft / pager.clientWidth;

/* Un único mundo atraviesa los tres paneles: bosque, lago y volcán. */
function dibujar() {
  pendiente = false;
  // En pantallas anchas el mundo se ve más entero: ocupa 1,9 anchos en vez de 3.
  const p = posicion(), ancho = pager.clientWidth, entre = Math.abs(p - Math.round(p)) * 2, tramo = ancha.matches ? .45 : 1;
  mancha.style.transform = `translate3d(${p * 100}%,0,0)`;
  mancha.firstElementChild.style.transform = quieto() ? "" : `scale(${1 + entre * .3},${1 - entre * .18})`;
  mancha.dataset.e = PANELES[Math.round(p)];
  enlaces.forEach((a, i) => { if (!enInicio() && i === Math.round(p)) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  paneles.forEach(({ el, cuerpo, marca, fondo, frente }, i) => {
    const lejos = Math.abs(p - i);
    if (lejos >= 1.01) return;
    const y = quieto() ? 0 : Math.max(0, Math.min(el.scrollTop, 340)), x = (p - i) * ancho - p * tramo * ancho;
    fondo.style.transform = `translate3d(${x}px,${y * .4}px,0)`;
    frente.style.transform = `translate3d(${x - (quieto() ? 0 : p * ancho * .06)}px,${y * .12}px,0)`;
    marca.style.transform = `translate3d(${(p - i) * ancho}px,0,0)`;
    cuerpo.style.opacity = quieto() ? "" : Math.max(0, 1 - lejos * 1.15);
  });
}
const pedirDibujo = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(dibujar); } };

/** Deja listo el apartado actual: qué se puede tocar, qué se anima y el color de la barra de estado. */
function asentarEn(clave) {
  actual = clave;
  const casa = enInicio();
  app.classList.toggle("en-inicio", casa);
  inicio.inert = !casa;
  pager.inert = casa;
  sello.hidden = casa;
  sello.classList.remove("corto");
  paneles.forEach(({ el }, j) => { el.inert = PANELES[j] !== clave; });
  $('meta[name="theme-color"]').content = PAPEL[clave];
  activarAmbiente(clave);
  dibujar();
}
function alDetenerse() {
  if (enInicio()) return;
  const p = posicion(), i = Math.round(p);
  if (Math.abs(p - i) > .02 || actual === PANELES[i]) return;
  asentarEn(PANELES[i]);
  if (!fichaAbierta()) history.replaceState(null, "", "#" + actual);
}

function irA(clave, animado) {
  if (clave === "equilibrio") { asentarEn(clave); return; }
  const x = PANELES.indexOf(clave) * pager.clientWidth, venia = enInicio();
  if (Math.abs(pager.scrollLeft - x) < 2) { asentarEn(clave); return; }
  if (venia || !animado) { pager.scrollTo({ left: x, behavior: "instant" }); asentarEn(clave); }
  else pager.scrollTo({ left: x, behavior: suave() });   // termina en alDetenerse()
}

function elegirPestana(panel, cual) {
  $$(`#panel-${panel} .pestanas [role=tab]`).forEach(b => { const x = b.dataset.pestana === cual; b.setAttribute("aria-selected", x); b.tabIndex = x ? 0 : -1; document.getElementById(b.getAttribute("aria-controls")).hidden = !x; });
  if (cual === "evolucion") mostrarPeso();
}

const VISTAS = {
  equilibrio: r => vistaEquilibrio(r),
  tierra: (r, s) => vistaTierra(r, s),
  agua: (r, s) => r === "habito" && s ? vistaHabito("agua", s) : null,
  fuego: (r, s) => r === "habito" && s ? vistaHabito("fuego", s) : r === "respirar" || r === "meditar" ? vistaSesion(r) : null
};

function leerRuta() {
  let [apartado, ruta, sub] = location.hash.slice(1).split("/");
  if (Object.hasOwn(ANTIGUAS, apartado)) [apartado, ruta = ruta] = [ANTIGUAS[apartado].split("/")[0], ANTIGUAS[apartado].split("/")[1] ?? ruta];
  if (!Object.hasOwn(TITULOS, apartado)) apartado = "equilibrio";
  const pestana = PESTANAS[apartado]?.includes(ruta), vista = ruta && !pestana ? VISTAS[apartado](ruta, sub) : null;
  // Una ficha abierta desde Equilibrio no cambia lo que hay debajo.
  const debajo = vista && history.state?.origen === "equilibrio" ? "equilibrio" : apartado;
  if (debajo !== actual) irA(debajo, false);
  if (pestana) elegirPestana(apartado, ruta);
  if (vista) abrirFicha({ ...vista, clave: apartado + "/" + vista.clave, titulo: vista.titulo ?? TITULOS[debajo] }, salir);
  else cerrarFicha();
}

/** Cierra el panel y vuelve al apartado, haya las pantallas que haya abiertas. */
function salir() {
  if (!fichaAbierta()) return;
  const saltos = history.state?.ficha;
  if (saltos) history.go(-saltos);
  else { history.replaceState(null, "", "#" + actual); leerRuta(); }
}
/** Desde Ajustar vuelve a la ficha del día; desde una ficha, al apartado. */
function volver() {
  if (location.hash.endsWith("/ajustar") && history.state?.ficha > 1) history.back();
  else salir();
}

function abrir(hash) {
  const [apartado, ruta] = hash.slice(1).split("/");
  if (!ruta || PESTANAS[apartado]?.includes(ruta)) {
    if (apartado === actual && !ruta && !enInicio()) paneles[PANELES.indexOf(actual)].el.scrollTo({ top: 0, behavior: suave() });
    if (ruta) elegirPestana(apartado, ruta);
    history.replaceState(null, "", hash);
    if (fichaAbierta()) return leerRuta();
    irA(apartado, true);
    if (ruta) paneles[PANELES.indexOf(apartado)].el.scrollTo({ top: 0, behavior: "instant" });
    return;
  }
  if (hash === location.hash) return;
  const previo = history.state;
  history.pushState({ ficha: (previo?.ficha || 0) + 1, origen: previo?.origen ?? actual }, "", hash);
  leerRuta();
}

export function prepararNavegacion() {
  prepararFicha(volver, salir);
  pager.addEventListener("scroll", () => {
    pedirDibujo();
    clearTimeout(reposo);
    reposo = setTimeout(alDetenerse, 90);
  }, { passive: true });
  // El botón de Equilibrio se encoge al bajar, para no tapar, y vuelve entero al subir.
  paneles.forEach(({ el }) => {
    let antes = 0;
    el.addEventListener("scroll", () => {
      pedirDibujo();
      const y = el.scrollTop;
      if (Math.abs(y - antes) > 8) { sello.classList.toggle("corto", y > antes && y > 60); antes = y; }
    }, { passive: true });
  });
  inicio.addEventListener("scroll", () => { if (!quieto()) $("#vivo").style.transform = `translate3d(0,${Math.max(0, Math.min(inicio.scrollTop, 500)) * .35}px,0)`; }, { passive: true });

  document.addEventListener("click", ev => {
    const a = ev.target.closest('a[href^="#"]');
    if (!a || ev.metaKey || ev.ctrlKey) return;
    ev.preventDefault();
    abrir(a.getAttribute("href"));
  });
  $$(".pestanas").forEach(t => {
    t.addEventListener("click", ev => { const b = ev.target.closest("[role=tab]"); if (b) abrir(`#${actual}/${b.dataset.pestana}`); });
    t.addEventListener("keydown", ev => { if (!/^Arrow(Left|Right)$/.test(ev.key)) return; ev.preventDefault(); const o = $$("[role=tab]", t).find(b => b.tabIndex < 0); o.focus(); o.click(); });
  });
  window.addEventListener("popstate", leerRuta);
  document.addEventListener("visibilitychange", () => activarAmbiente(document.hidden ? null : actual));

  let ancho = innerWidth;
  window.addEventListener("resize", () => {
    if (innerWidth === ancho) return;
    ancho = innerWidth;
    if (!enInicio()) pager.scrollTo({ left: PANELES.indexOf(actual) * pager.clientWidth, behavior: "instant" });
    pedirDibujo();
    mostrarPeso();
    activarAmbiente(actual);
  });

  // Entrada. Un enlace directo a una ficha deja debajo el apartado del que cuelga.
  const inicial = location.hash, partes = inicial.slice(1).split("/"), base = ANTIGUAS[partes[0]]?.split("/")[0] ?? partes[0];
  asentarEn("equilibrio");
  if (!Object.hasOwn(TITULOS, base)) { history.replaceState(null, "", "#equilibrio"); return; }
  if (partes[1] && !PESTANAS[base]?.includes(partes[1]) && partes[0] !== "peso") {
    history.replaceState(null, "", "#" + base);
    irA(base, false);
    if (partes[2] === "ajustar") history.pushState({ ficha: 1, origen: base }, "", `#${base}/${partes[1]}`);
    history.pushState({ ficha: (history.state?.ficha ?? 0) + 1, origen: base }, "", `#${[base, ...partes.slice(1)].join("/")}`);
  }
  leerRuta();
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
