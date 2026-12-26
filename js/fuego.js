/* ALMA (Fuego): ánimo, prácticas como brasas y las últimas noches como constelación. */
import { $, $$, esc, icono, avisar, repintar, NO_GUARDADO } from "./util.js";
import { hoyClave, sumar } from "./fechas.js";
import { habitosDe, cuantas, tocar, enSieteDias, animo, anotarAnimo, practicas, alCambiarRegistro } from "./habitos.js";

const CIELOS = ["Tormenta", "Lluvia", "Niebla", "Claros", "Sol"], ICONOS = ["tormenta", "lluvia", "niebla", "claros", "sol"];
const NOCHES = 14;

function pintarAnimo() {
  const a = animo(hoyClave());
  repintar($("#animo"), CIELOS.map((n, i) => `<button type="button" class="cielo" data-animo="${i + 1}" data-foco="a${i}" aria-pressed="${a === i + 1}">${icono(ICONOS[i])}<span>${n}</span></button>`).join(""));
  const ultimos = Array.from({ length: 6 }, (_, i) => animo(sumar(hoyClave(), -i))).filter(Boolean);
  $("#animo-nota").textContent = ultimos.filter(x => x <= 2).length >= 3
    ? "Llevas varios días con el cielo cargado. Contárselo a alguien de confianza o a un profesional puede ayudar." : "";
}

function brasa(h) {
  const n = cuantas(h.id), hecha = n >= h.meta, guia = h.guia, veces = h.opcional ? "Opcional" : h.veces === 7 ? "A diario" : `${enSieteDias(h)} de ${h.veces} en 7 días`;
  const dentro = `<span class="brasa-forma" aria-hidden="true"></span>`;
  return `<li class="brasa${hecha ? " viva" : ""}"><button type="button" class="brasa-btn" data-habito="${h.id}" data-foco="${h.id}" aria-pressed="${hecha}">${dentro}<b>${esc(h.nombre)}</b><span>${h.meta > 1 ? `${n} de ${h.meta}` : veces}</span></button>
    <span class="brasa-pie">${guia ? `<a href="#fuego/${guia}">${guia === "diario" ? "Escribir" : "Empezar"}</a>` : ""}<a class="editar" href="#fuego/habito/${h.id}" aria-label="Editar ${esc(h.nombre)}">${icono("mas-opciones")}</a></span></li>`;
}

/** Altura = ánimo del día; brillo = prácticas de Fuego. */
function constelacion() {
  const W = 340, H = 150, hoy = hoyClave(), dias = Array.from({ length: NOCHES }, (_, i) => sumar(hoy, i - NOCHES + 1));
  const est = dias.map((d, i) => { const a = animo(d), n = practicas("fuego", d); return { x: 16 + i * (W - 32) / (NOCHES - 1), y: 128 - (a || 3) * 21 + (a ? 0 : (i * 37) % 11 - 5), n, a }; });
  const unidas = est.filter(e => e.n || e.a), lineas = unidas.slice(1).map((e, i) => `<line x1="${unidas[i].x}" y1="${unidas[i].y}" x2="${e.x}" y2="${e.y}"/>`).join("");
  const noches = est.filter(e => e.n).length;
  $("#cielo").innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${lineas}${est.map(e => `<circle class="e${Math.min(3, e.n)}${e.a ? " con-animo" : ""}" cx="${e.x}" cy="${e.y}" r="${e.n ? 2.6 + Math.min(3, e.n) * 1.1 : 1.8}"/>`).join("")}</svg>`;
  $("#cielo-texto").textContent = noches ? `${noches} de las últimas 14 noches con alguna práctica. La altura es tu ánimo; el brillo, lo que practicaste.` : "Cada día que practiques encenderá una estrella.";
}

function pintar() {
  pintarAnimo();
  repintar($("#fuego-lista"), habitosDe("fuego").map(brasa).join("") || `<li class="vacio">Añade una práctica para encender la primera brasa.</li>`);
  constelacion();
}

export function prepararFuego() {
  pintar();
  alCambiarRegistro(pintar);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) pintar(); });
  $("#animo").addEventListener("click", ev => { const b = ev.target.closest("[data-animo]"); if (b && !anotarAnimo(Number(b.dataset.animo))) avisar(NO_GUARDADO); });
  $("#fuego-lista").addEventListener("click", ev => { const b = ev.target.closest("[data-habito]"); if (b && !tocar(b.dataset.habito)) avisar(NO_GUARDADO); });
}
