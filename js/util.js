/* Utilidades compartidas. */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const icono = n => `<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`;

const movimientoReducido = matchMedia("(prefers-reduced-motion: reduce)");
export const quieto = () => movimientoReducido.matches;
export const suave = () => quieto() ? "auto" : "smooth";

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
