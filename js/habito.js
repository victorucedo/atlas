/* Ficha para crear, editar o retirar un hábito de Agua o Fuego. */
import { $, $$, esc, avisar, entre, NO_GUARDADO } from "./util.js";
import { habito, guardarHabito, retirarHabito } from "./habitos.js";

const MOMENTOS = [["manana", "Mañana"], ["dia", "Durante el día"], ["noche", "Noche"], ["semana", "Cada semana"]];
const radios = (nombre, valores, actual) => valores.map(([v, t]) => `<label class="pastilla"><input type="radio" name="${nombre}" value="${v}"${String(v) === String(actual) ? " checked" : ""}><span>${t}</span></label>`).join("");
const paso = (id, t, v, min, max, ayuda) => `<div class="paso-num"><span id="l-${id}">${t}<small>${ayuda}</small></span>
  <span class="mando" role="group" aria-labelledby="l-${id}"><button type="button" data-paso="-1" data-de="${id}" aria-label="Menos">−</button><output id="${id}" data-min="${min}" data-max="${max}">${v}</output><button type="button" data-paso="1" data-de="${id}" aria-label="Más">+</button></span></div>`;

export function vistaHabito(elemento, id) {
  const h = id === "nuevo" ? { nombre: "", momento: "dia", meta: 1, veces: 7, peso: 1, opcional: false } : habito(id);
  if (!h || (h.elemento && h.elemento !== elemento)) return null;
  const agua = elemento === "agua", nuevo = id === "nuevo";
  return {
    clave: "habito/" + id, tema: elemento,
    html: `<form class="ficha-cuerpo form-habito" novalidate autocomplete="off">
      <h2 id="ficha-titulo" class="ajuste-titulo" tabindex="-1" autofocus>${nuevo ? (agua ? "Nuevo hábito" : "Nueva práctica") : "Editar"}</h2>
      <div class="campo"><label for="h-nombre">Nombre</label><input id="h-nombre" type="text" maxlength="40" enterkeyhint="done" value="${esc(h.nombre)}" aria-describedby="h-error"></div>
      <p class="error" id="h-error" role="alert"></p>
      ${agua ? `<fieldset><legend>¿Cuándo?</legend><div class="pastillas">${radios("momento", MOMENTOS, h.momento)}</div></fieldset>` : ""}
      ${paso("h-veces", "Días por semana", h.veces, 1, 7, "7 es a diario")}
      ${paso("h-meta", "Veces al día", h.meta, 1, 12, "Por ejemplo, vasos de agua")}
      <fieldset><legend>Importancia</legend><div class="pastillas">${radios("peso", [[1, "Normal"], [2, "Alta"], [3, "Muy alta"]], h.peso)}</div></fieldset>
      <label class="interruptor"><input type="checkbox" id="h-opcional"${h.opcional ? " checked" : ""}><span class="casilla"></span><span><b>Opcional</b><small>Suma un poco si lo haces y nunca resta</small></span></label>
      <button class="boton ancho" type="submit">${nuevo ? "Añadir" : "Guardar cambios"}</button>
      ${nuevo ? "" : `<button class="boton-texto rojo" type="button" id="h-retirar">Retirar</button>`}</form>`,
    activar(raiz, salir) {
      const f = $("form", raiz), nombre = $("#h-nombre", f);
      f.addEventListener("click", ev => {
        const b = ev.target.closest("[data-paso]");
        if (b) { const o = $("#" + b.dataset.de, f); o.value = entre(Number(o.value) + Number(b.dataset.paso), Number(o.dataset.min), Number(o.dataset.max)); }
        if (ev.target.closest("#h-retirar")) {
          const deshacer = retirarHabito(h.id);
          if (!deshacer) return avisar(NO_GUARDADO);
          salir();
          avisar("Retirado. Su historial se conserva.", deshacer);
        }
      });
      // Lo semanal se hace menos de siete días; lo demás, a diario por defecto.
      f.addEventListener("change", ev => { if (ev.target.name === "momento") { const o = $("#h-veces", f), v = Number(o.value); if (ev.target.value === "semana" && v === 7) o.value = 1; if (ev.target.value !== "semana" && v === 1) o.value = 7; } });
      f.addEventListener("submit", ev => {
        ev.preventDefault();
        if (!nombre.value.trim()) { $("#h-error", f).textContent = "Ponle un nombre."; return nombre.focus(); }
        const valor = n => $$(`[name=${n}]`, f).find(i => i.checked)?.value;
        const ok = guardarHabito({ ...(nuevo ? {} : { id: h.id }), elemento, nombre: nombre.value, momento: valor("momento") ?? h.momento, meta: Number($("#h-meta", f).value),
          veces: Number($("#h-veces", f).value), peso: Number(valor("peso")), opcional: $("#h-opcional", f).checked });
        if (!ok) return avisar(NO_GUARDADO);
        document.activeElement.blur();
        salir();
        avisar(nuevo ? "Añadido" : "Cambios guardados");
      });
    }
  };
}
