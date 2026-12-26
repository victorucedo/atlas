/* Panel que sube sobre el apartado actual. No sabe qué muestra: cada vista
   le da { clave, tema, titulo, html, accion?, activar? }. */
import { $, quieto } from "./util.js";

const SALIDA = 240;
const dialogo = $("#ficha"), hoja = $("#hoja"), barra = $("#hoja-barra"), cuerpo = $("#ficha-cuerpo"), accion = $("#ajustar");
let abierta = null, cierre, limpiar = null;

export const fichaAbierta = () => abierta !== null;
const soltarVista = () => { const f = limpiar; limpiar = null; f?.(); };

export function abrirFicha(vista, salir) {
  if (abierta === vista.clave) return;
  clearTimeout(cierre);
  soltarVista();
  dialogo.classList.remove("cerrando");
  hoja.style.transform = "";
  abierta = vista.clave;
  hoja.dataset.tema = vista.tema;
  $("#volver span").textContent = `Volver a ${vista.titulo}`;
  accion.hidden = !vista.accion;
  if (vista.accion) { accion.setAttribute("href", vista.accion.ruta); accion.setAttribute("aria-label", vista.accion.etiqueta); }
  cuerpo.innerHTML = vista.html;
  cuerpo.scrollTop = 0;
  limpiar = vista.activar?.(cuerpo, salir) ?? null;
  if (dialogo.open) $("#ficha-titulo").focus({ preventScroll: true });
  else dialogo.showModal();
}

export function cerrarFicha() {
  if (!abierta) return;
  abierta = null;
  soltarVista();
  dialogo.classList.add("cerrando");
  cierre = setTimeout(() => {
    dialogo.close();
    dialogo.classList.remove("cerrando");
    hoja.style.transform = "";
    cuerpo.innerHTML = "";
  }, quieto() ? 0 : SALIDA);
}

/** `volver` retrocede una pantalla y `salir` cierra el panel. Los decide la navegación,
    para que botón, gesto e historial coincidan. */
export function prepararFicha(volver, salir) {
  $("#volver").addEventListener("click", volver);
  dialogo.addEventListener("cancel", ev => { ev.preventDefault(); volver(); });
  dialogo.addEventListener("click", ev => {
    if (ev.target === dialogo) return salir();
    const b = ev.target.closest(".ejercicio > button");
    if (!b) return;
    const abrir = b.getAttribute("aria-expanded") !== "true";
    b.setAttribute("aria-expanded", abrir);
    b.nextElementSibling.inert = !abrir;
  });

  // Arrastrar la barra superior hacia abajo cierra la ficha (alternativa al botón).
  let y0 = null, t0, dy = 0;
  const enMovil = matchMedia("(max-width: 699px)");
  barra.addEventListener("pointerdown", ev => {
    if (!enMovil.matches || ev.pointerType === "mouse") return;
    y0 = ev.clientY; t0 = ev.timeStamp; dy = 0;
  });
  // Mejor que touch-action: none, que en Chrome bloquea el primer toque posterior.
  barra.addEventListener("touchmove", ev => { if (y0 !== null) ev.preventDefault(); }, { passive: false });
  barra.addEventListener("pointermove", ev => {
    if (y0 === null) return;
    dy = Math.max(0, ev.clientY - y0);
    if (dy > 6) { hoja.classList.add("arrastrando"); hoja.style.transform = `translate3d(0,${dy}px,0)`; }
  });
  const soltar = ev => {
    if (y0 === null) return;
    const rapido = dy / Math.max(1, ev.timeStamp - t0) > .6 && dy > 40;
    y0 = null;
    hoja.classList.remove("arrastrando");
    if (ev.type === "pointerup" && (dy > 130 || rapido)) salir();
    else hoja.style.transform = "";
  };
  barra.addEventListener("pointerup", soltar);
  barra.addEventListener("pointercancel", soltar);
}
