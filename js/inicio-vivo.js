/* EQUILIBRIO: el árbol vivo, lo pendiente de hoy, los progresos y la copia de datos. */
import { $, $$, esc, icono, entre, avisar, repintar, NO_GUARDADO } from "./util.js";
import { RUTINAS } from "./datos.js";
import { DESCANSO } from "./motor.js";
import { ELEMENTOS, palabra, frase } from "./equilibrio.js";
import { equilibrio, habitosDe, cuantas, tocar, enSieteDias, hechasSemana, anotarSesion, sesionHecha, cuidado, practicas, inicio, alCambiarRegistro } from "./habitos.js";
import { semanaActual, alCambiar, hoy, SLUGS } from "./semana.js";
import { hoyClave, sumar, fechaLarga, esFecha } from "./fechas.js";
import { ajustes, cambiarAjustes } from "./ajustes.js";
import { crearCopia, leerCopia, combinarCopia } from "./almacen.js";
import { intensidad } from "./ambiente.js";

const NOMBRE = { tierra: "Tierra", agua: "Agua", fuego: "Fuego" };
const MAX_HOY = 6;
const puntos = v => Math.round(v * 100);

/* ---------- El árbol ---------- */

function pintarArbol(eq) {
  const t = eq.tierra.valor, a = eq.agua.valor, f = eq.fuego.valor, poner = (n, x) => { $(`[data-capa=${n}]`).style.opacity = entre(x, 0, 1).toFixed(3); };
  poner("halo", f * 1.1); poner("sol", .14 + .86 * f);
  poner("agua1", .16 + a * 1.5); poner("agua2", (a - .4) * 1.9);
  poner("copa1", .12 + t * 2.6); poner("copa2", (t - .28) * 2.8); poner("copa3", (t - .6) * 2.8);
  poner("bruma", (.72 - eq.general) * .75);
  intensidad({ hojas: t, agua: a, brasas: f });
}

/* ---------- Hoy ---------- */

const momento = () => { const h = new Date().getHours(); return h < 12 ? 0 : h < 20 ? 1 : 2; };
const saludo = () => { const h = new Date().getHours(); return h >= 6 && h < 13 ? "Buenos días" : h >= 13 && h < 21 ? "Buenas tardes" : "Buenas noches"; };

/** Lo que tiene sentido hacer ahora, repartido entre los tres elementos. */
function pendientes() {
  const dia = hoyClave(), plan = semanaActual().plan[hoy()], ahora = momento(), xs = [];
  if (plan !== DESCANSO && !sesionHecha(dia)) xs.push({ e: "tierra", nombre: RUTINAS[plan].nombre, nota: RUTINAS[plan].corto, sesion: plan, ruta: `#tierra/${SLUGS[hoy()]}` });
  const agua = habitosDe("agua").filter(h => !h.opcional && h.veces === 7 && cuantas(h.id) < h.meta && ["manana", "dia", "noche"].indexOf(h.momento) <= ahora)
    .sort((x, y) => (x.momento === ["manana", "dia", "noche"][ahora] ? 0 : 1) - (y.momento === ["manana", "dia", "noche"][ahora] ? 0 : 1) || y.peso - x.peso);
  const fuego = habitosDe("fuego").filter(h => !h.opcional && cuantas(h.id) < h.meta && (h.veces === 7 || enSieteDias(h) < h.veces) && (h.momento !== "noche" || ahora === 2)).sort((x, y) => y.peso - x.peso);
  const hueco = MAX_HOY - xs.length, nf = Math.min(2, fuego.length), na = Math.min(agua.length, hueco - nf);
  agua.slice(0, na).forEach(h => xs.push({ e: "agua", nombre: h.nombre, nota: h.meta > 1 ? `${cuantas(h.id)} de ${h.meta} ${h.unidad ?? "veces"}` : "", habito: h.id }));
  fuego.slice(0, hueco - na).forEach(h => xs.push({ e: "fuego", nombre: h.nombre, nota: h.guia ? "" : "", habito: h.id, ruta: h.guia ? `#fuego/${h.guia}` : null }));
  return { xs, mas: agua.length + fuego.length - na - Math.min(fuego.length, hueco - na), descanso: plan === DESCANSO };
}

const filaHoy = x => `<li class="hoy-fila e-${x.e}"><button type="button" class="hoy-marca" ${x.sesion ? `data-sesion="${x.sesion}"` : `data-habito="${x.habito}"`} data-foco="${x.sesion ? "sesion" : x.habito}" aria-label="Hecho: ${esc(x.nombre)}">${icono(x.e)}</button>
  ${x.ruta ? `<a href="${x.ruta}">` : `<span class="hoy-texto">`}<b>${esc(x.nombre)}</b>${x.nota ? `<span>${esc(x.nota)}</span>` : ""}${x.ruta ? `${icono("ver")}</a>` : "</span>"}</li>`;

function progresos() {
  const dia = hoyClave(), siete = Array.from({ length: 7 }, (_, i) => sumar(dia, -i)).filter(d => d >= inicio()), n = Object.keys(hechasSemana()).length;
  const previstas = Math.max(n, semanaActual().plan.filter(r => r !== DESCANSO).length), de = siete.length === 1 ? "hoy" : `en los últimos ${siete.length} días`;
  const agua = siete.filter(d => cuidado("agua", d) >= .6).length, fuego = siete.filter(d => practicas("fuego", d) > 0).length;
  return [["tierra", `${n} de ${previstas} sesiones esta semana`], ["agua", `${agua} ${agua === 1 ? "día" : "días"} con buen caudal ${de}`], ["fuego", `${fuego} ${fuego === 1 ? "día" : "días"} con alguna práctica ${de}`]];
}

function pintar() {
  const eq = equilibrio(), p = pendientes();
  pintarArbol(eq);
  $("#h-equilibrio").textContent = saludo();
  $("#frase").textContent = frase(eq);
  $("#bienvenida").hidden = ajustes().bienvenida === true;
  repintar($("#elementos"), ELEMENTOS.map(e => `<li><a class="elemento e-${e}" href="#${e}" data-foco="${e}"><span>${NOMBRE[e]}</span><svg class="trazo" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path class="base" d="M2 6C20 2 40 8 60 5S90 4 98 5"/><svg class="tope" width="${Math.max(6, puntos(eq[e].valor))}" height="10"><path class="lleno" d="M2 6C20 2 40 8 60 5S90 4 98 5"/></svg></svg><b>${palabra(e, eq[e].valor)}</b></a></li>`).join(""));
  repintar($("#hoy-lista"), p.xs.map(filaHoy).join("") || `<li class="vacio">Todo cuidado por ahora. Disfruta del día.</li>`);
  $("#hoy-mas").textContent = [p.descanso ? "Hoy Tierra descansa." : "", p.mas > 0 ? `${p.mas === 1 ? "Queda" : "Quedan"} ${p.mas} más en Agua y Fuego.` : ""].filter(Boolean).join(" ");
  $("#progresos").innerHTML = progresos().map(([e, t]) => `<li class="e-${e}">${icono(e)}<span>${t}</span></li>`).join("");
}

/** El árbol responde un instante al completar algo. */
function latido(e) {
  const v = $("#vivo");
  v.classList.remove("late-tierra", "late-agua", "late-fuego"); void v.offsetWidth; v.classList.add("late-" + e);
}

/* ---------- Por qué está así ---------- */

const PESOS = { 1: "", 2: "cuenta doble", 3: "cuenta triple" };
function vistaPorque() {
  const eq = equilibrio(), antes = inicio() < hoyClave() ? equilibrio(sumar(hoyClave(), -1)) : null, redondo = n => Number(n.toFixed(1)).toLocaleString("es-ES");
  const cambio = (x, y) => { const c = puntos(x) - puntos(y); return c === 0 ? "igual que ayer" : `${c > 0 ? "sube" : "baja"} ${Math.abs(c)} desde ayer`; };
  const bloque = e => { const x = eq[e]; return `<section class="porque e-${e}"><h3>${icono(e)}${NOMBRE[e]}<span>${puntos(x.valor)}</span></h3>
      <p>${palabra(e, x.valor)}${antes ? `, ${cambio(x.valor, antes[e].valor)}` : ""}.</p>
      <ul role="list">${x.detalle.map(d => `<li><span>${esc(d.nombre)}${!d.opcional && PESOS[d.peso] && e !== "tierra" ? `<small>${PESOS[d.peso]}</small>` : ""}${d.opcional ? "<small>opcional</small>" : ""}${d.saltadas ? `<small>${d.saltadas} ${d.saltadas === 1 ? "saltada" : "saltadas"} con Ajustar</small>` : ""}</span><b>${d.opcional ? (d.hecho ? `+${d.hecho}` : "–") : d.previsto ? `${redondo(d.hecho)} de ${redondo(d.previsto)}` : "–"}</b></li>`).join("") || "<li>Aún no hay actividades.</li>"}</ul></section>`; };
  return { clave: "porque", tema: "equilibrio", html: `<div class="ficha-cuerpo ajuste"><h2 id="ficha-titulo" class="ajuste-titulo" tabindex="-1" autofocus>Por qué está así</h2>
    <p class="objetivo">Tu equilibrio es ${puntos(eq.general)} de 100${antes ? `, ${cambio(eq.general, antes.general)}` : ""}. Refleja lo que has hecho de lo que te propusiste en los últimos 14 días.</p>
    ${ELEMENTOS.map(bloque).join("")}
    ${eq.agua.sinVivir ? `<p class="nota">Llevas ${14 - eq.agua.sinVivir} ${14 - eq.agua.sinVivir === 1 ? "día" : "días"}. Los que faltan hasta 14 valen 35 mientras tanto, por eso crece poco a poco.</p>` : ""}
    <h3>Cómo se calcula</h3><ul class="reglas" role="list">
      <li>Cada elemento va de 0 a 100: lo hecho entre lo previsto.</li>
      <li>El equilibrio es mitad la media de los tres y mitad el más bajo. Así ninguno tapa el descuido de otro.</li>
      <li>Un día olvidado resta unos 7 puntos como mucho, y se recuperan igual.</li>
      <li>El descanso ni suma ni resta. Lo pendiente de hoy tampoco resta.</li>
      <li>Saltarte una sesión con Ajustar cuenta la mitad que olvidarla.</li>
      <li>Lo opcional suma hasta 10 puntos y nunca resta.</li>
      <li>Ni el peso ni el ánimo influyen.</li></ul>
    <p class="nota">Es una imagen de tu constancia, no una medida de salud.</p></div>` };
}

/* ---------- Tus datos ---------- */

function vistaDatos() {
  return { clave: "datos", tema: "equilibrio", html: `<div class="ficha-cuerpo ajuste"><h2 id="ficha-titulo" class="ajuste-titulo" tabindex="-1" autofocus>Tus datos</h2>
    <p class="objetivo">Todo se guarda solo en este dispositivo. Con una copia puedes recuperarlo o llevarlo a otro.</p>
    <h3>Guardar una copia</h3><p>Incluye peso, semana, hábitos, ánimo y diario, sin cifrar. Guárdala en un sitio tuyo.</p>
    <button type="button" class="boton ancho" id="copia-archivo">Guardar copia</button><button type="button" class="boton-texto" id="copia-texto">Copiar como texto</button>
    <h3>Recuperar una copia</h3><p>Se une a lo que ya tienes, sin borrar nada. Si un día tiene dos pesos, se queda el de la copia.</p>
    <label class="boton secundario ancho archivo"><input type="file" id="copia-elegir" accept=".json,application/json,text/plain"><span>Elegir archivo</span></label>
    <div class="campo"><label for="copia-pegar">O pega aquí el texto</label><textarea id="copia-pegar" rows="3" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea></div>
    <div id="copia-resumen" role="status"></div></div>`,
    activar(raiz) {
      let lista = null;
      const resumen = $("#copia-resumen", raiz);
      const revisar = texto => {
        lista = texto.trim() ? leerCopia(texto.trim()) : null;
        if (!texto.trim()) { resumen.innerHTML = ""; return; }
        if (!lista) { resumen.innerHTML = `<p class="error">Esto no parece una copia de ATLAS.</p>`; return; }
        const d = lista.datos, partes = [[d["atlas.peso"]?.length, "registro de peso", "registros de peso"], [Object.keys(d["atlas.registro"]?.dias ?? {}).length, "día anotado", "días anotados"], [d["atlas.fuego"]?.entradas.length, "entrada de diario", "entradas de diario"]].filter(x => x[0]).map(([n, uno, varios]) => `${n} ${n === 1 ? uno : varios}`);
        resumen.innerHTML = `<p class="nota">Copia${esFecha(lista.fecha) ? ` del ${fechaLarga(lista.fecha)}` : ""}${partes.length ? `: ${partes.join(", ")}` : ""}.</p><button type="button" class="boton ancho" id="copia-unir">Unir con mis datos</button>`;
        $("#copia-unir", resumen).focus({ preventScroll: true });
      };
      $("#copia-archivo", raiz).addEventListener("click", async () => {
        const nombre = `atlas-copia-${hoyClave()}.json`, archivo = new File([crearCopia(hoyClave())], nombre, { type: "application/json" });
        if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [archivo] })) {
          try { await navigator.share({ files: [archivo] }); return; } catch (e) { if (e.name === "AbortError") return; }
        }
        const a = document.createElement("a");
        a.href = URL.createObjectURL(archivo); a.download = nombre; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      });
      $("#copia-texto", raiz).addEventListener("click", async ev => {
        try { await navigator.clipboard.writeText(crearCopia(hoyClave())); ev.target.textContent = "Copiado"; } catch { ev.target.textContent = "No se ha podido copiar"; }
      });
      $("#copia-elegir", raiz).addEventListener("change", async ev => { const f = ev.target.files[0]; if (f) revisar(f.size > 5e6 ? "x" : await f.text()); });
      $("#copia-pegar", raiz).addEventListener("input", ev => revisar(ev.target.value));
      resumen.addEventListener("click", ev => {
        if (!ev.target.closest("#copia-unir") || !lista) return;
        if (combinarCopia(lista)) { history.replaceState(null, "", "#equilibrio"); location.reload(); }
        else resumen.innerHTML = `<p class="error">${NO_GUARDADO}</p>`;
      });
    } };
}
export const vistaEquilibrio = ruta => ruta === "porque" ? vistaPorque() : ruta === "datos" ? vistaDatos() : null;

export function prepararEquilibrio() {
  pintar();
  alCambiarRegistro(pintar);
  alCambiar(pintar);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) pintar(); });
  $("#hoy-lista").addEventListener("click", ev => {
    const b = ev.target.closest(".hoy-marca");
    if (!b) return;
    const e = ELEMENTOS.find(x => b.parentElement.classList.contains("e-" + x)), { habito: id, sesion } = b.dataset;
    const antes = id ? cuantas(id) : 0, ok = sesion ? anotarSesion(sesion) : tocar(id);
    if (!ok) return avisar(NO_GUARDADO);
    latido(e);
    if (sesion) avisar("Sesión hecha. Tierra crece.", () => anotarSesion(null));
    if (!$("#inicio").contains(document.activeElement)) ($("#hoy-lista .hoy-marca") ?? $("#h-equilibrio")).focus({ preventScroll: true });
  });
  $("#entendido").addEventListener("click", () => { cambiarAjustes({ bienvenida: true }); pintar(); $("#h-equilibrio").focus({ preventScroll: true }); });
}
