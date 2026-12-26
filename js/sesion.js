/* Respiración y meditación guiadas. El tiempo se mide con el reloj, así que
   no se desajusta si la pantalla se apaga un momento. */
import { $, $$, icono, quieto, avisar } from "./util.js";
import { habitoGuiado, anotar, cuantas } from "./habitos.js";
import { hoyClave } from "./fechas.js";
import { desdeElemento } from "./recoleccion.js";

const TIPOS = {
  respirar: { nombre: "Respirar", minutos: [2, 5, 8], texto: "Inhala por la nariz cuatro segundos y suelta el aire en seis. Si te incomoda, vuelve a tu ritmo.", fases: [["Inhala", 4], ["Exhala", 6]] },
  meditar: { nombre: "Meditar", minutos: [5, 10, 15], texto: "Siéntate cómodo y atiende a la respiración. Cuando te distraigas, vuelve sin reñirte. Una campana avisa del final." }
};

/** Campana sintetizada: no hace falta ningún archivo. */
function campana(audio) {
  if (!audio) return;
  const t = audio.currentTime;
  [[528, .18, 4], [1056, .07, 3], [1590, .03, 2]].forEach(([hz, vol, dura]) => {
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = hz;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(.0001, t + dura);
    o.connect(g).connect(audio.destination);
    o.start(t); o.stop(t + dura);
  });
}

export function vistaSesion(cual) {
  const s = TIPOS[cual];
  return {
    clave: cual, tema: "fuego sesion",
    html: `<div class="sesion"><img class="sesion-fondo" src="arte/amanecer.webp" alt="" width="900" height="1400">
      <h2 id="ficha-titulo" tabindex="-1" autofocus>${s.nombre}</h2>
      <div class="aliento" aria-hidden="true"><i></i><i></i></div>
      <p class="fase" id="fase" aria-live="${cual === "respirar" ? "off" : "polite"}"></p><p class="resto" id="resto"></p>
      <div class="preparar"><p>${s.texto}</p><div class="pastillas" role="radiogroup" aria-label="Duración">${s.minutos.map((m, i) => `<label class="pastilla"><input type="radio" name="min" value="${m}"${i ? "" : " checked"}><span>${m} min</span></label>`).join("")}</div></div>
      <button type="button" class="boton ancho" id="empezar">Empezar</button></div>`,
    activar(raiz, salir) {
      const sol = $(".aliento", raiz), fase = $("#fase", raiz), resto = $("#resto", raiz), boton = $("#empezar", raiz), caja = $(".sesion", raiz);
      let fin = 0, cero = 0, cuadro, audio = null, bloqueo = null;
      const parar = () => { cancelAnimationFrame(cuadro); clearInterval(reloj); fin = 0; bloqueo?.release?.().catch(() => {}); bloqueo = null; };
      let reloj;
      const pintar = () => {
        const t = (performance.now() - cero) / 1000;
        if (s.fases) {
          const total = s.fases.reduce((n, f) => n + f[1], 0);
          let x = t % total, i = 0;
          while (x >= s.fases[i][1]) x -= s.fases[i++][1];
          const p = x / s.fases[i][1], suave = (1 - Math.cos(Math.PI * p)) / 2, k = i === 0 ? suave : 1 - suave;
          if (quieto()) sol.style.opacity = .55 + .45 * k; else sol.style.transform = `scale(${.62 + .38 * k})`;
          if (fase.textContent !== s.fases[i][0]) fase.textContent = s.fases[i][0];
        } else if (!quieto()) sol.style.transform = `scale(${.8 + .03 * Math.sin(t / 3)})`;
        if (fin) cuadro = requestAnimationFrame(pintar);
      };
      const contar = () => {
        const q = Math.max(0, Math.ceil((fin - Date.now()) / 1000));
        resto.textContent = `${Math.floor(q / 60)}:${String(q % 60).padStart(2, "0")}`;
        if (q === 0) terminar();
      };
      function terminar() {
        parar();
        campana(audio);
        const h = habitoGuiado(cual), dia = hoyClave();
        desdeElemento(sol);
        if (h && cuantas(h.id, dia) < h.meta) anotar(h.id, cuantas(h.id, dia) + 1, dia);
        caja.classList.replace("en-curso", "acabada");
        fase.textContent = "Hecho";
        resto.textContent = h ? "Queda anotado en Alma." : "";
        boton.textContent = "Volver";
        boton.focus({ preventScroll: true });
      }
      boton.addEventListener("click", () => {
        if (caja.classList.contains("acabada")) return salir();
        if (fin) { parar(); caja.classList.remove("en-curso"); fase.textContent = ""; resto.textContent = ""; sol.style.transform = ""; boton.textContent = "Empezar"; return; }
        const min = Number($$("[name=min]", raiz).find(i => i.checked).value);
        try { audio ??= new AudioContext(); audio.resume(); } catch { audio = null; }
        navigator.wakeLock?.request("screen").then(b => { bloqueo = b; if (!fin) b.release(); }, () => {});
        cero = performance.now(); fin = Date.now() + min * 6e4;
        caja.classList.add("en-curso");
        boton.textContent = "Terminar antes";
        fase.textContent = s.fases ? s.fases[0][0] : "";
        contar(); reloj = setInterval(contar, 250); pintar();
      });
      return () => { parar(); audio?.close().catch(() => {}); };
    }
  };
}
