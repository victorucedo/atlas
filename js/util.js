/* Utilidades compartidas. */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const icono = n => `<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`;
export const entre = (x, a, b) => Math.max(a, Math.min(b, x));

/** Todo texto escrito por el usuario pasa por aquí antes de entrar en la página. */
const ENTIDADES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = t => String(t).replace(/[&<>"']/g, c => ENTIDADES[c]);

const movimientoReducido = matchMedia("(prefers-reduced-motion: reduce)");
export const quieto = () => movimientoReducido.matches;
export const suave = () => quieto() ? "auto" : "smooth";

/** Cambia el contenido conservando el foco en el elemento con el mismo data-foco. */
export function repintar(el, html) {
  const foco = el.contains(document.activeElement) ? document.activeElement.dataset.foco : null;
  el.innerHTML = html;
  if (foco) $(`[data-foco="${CSS.escape(foco)}"]`, el)?.focus({ preventScroll: true });
}

let temporizador;
/** Aviso breve sobre la barra inferior, con "Deshacer" opcional. */
export function avisar(texto, deshacer) {
  const a = $("#aviso");
  a.textContent = texto;
  if (deshacer) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = "Deshacer";
    b.onclick = () => { deshacer(); a.classList.remove("visible"); };
    a.append(b);
  }
  a.classList.add("visible");
  clearTimeout(temporizador);
  temporizador = setTimeout(() => a.classList.remove("visible"), deshacer ? 7000 : 3000);
}
export const NO_GUARDADO = "No se ha podido guardar. Comprueba que no estás en navegación privada.";
