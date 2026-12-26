/* EQUILIBRIO: el árbol vivo, lo pendiente de hoy, los progresos y la copia de datos. */
import { $, $$, esc, icono, entre, avisar, repintar, NO_GUARDADO } from "./util.js";
import { RUTINAS } from "./datos.js";
import { DESCANSO } from "./motor.js";
import { ELEMENTOS, palabra, frase } from "./equilibrio.js";
import { equilibrio, habitosDe, cuantas, tocar, enSieteDias, hechasSemana, anotarSesion, sesionHecha, cuidado, practicas, inicio, detalleDe, alCambiarRegistro } from "./habitos.js";
import { semanaActual, alCambiar, hoy, SLUGS } from "./semana.js";
import { hoyClave, sumar, fechaLarga, esFecha } from "./fechas.js";
import { ajustes, cambiarAjustes } from "./ajustes.js";
import { crearCopia, leerCopia, combinarCopia, registrarTipo, leer, escribir } from "./almacen.js";
import { intensidad } from "./ambiente.js";
import { llevarMundo, prepararMundo } from "./mundo.js";

const NOMBRE = { tierra: "Cuerpo", agua: "Mente", fuego: "Alma" };
const MAX_HOY = 6;
const puntos = v => Math.round(v * 100);

/* ---------- El mundo ---------- */

const CLAVE = "atlas.mundo", MEDIDAS = ["t", "a", "f", "g", "r", "huellas"];
/* Solo se guarda lo último que se vio, para que al volver crezca desde ahí. El estado real sale del registro. */
registrarTipo(CLAVE, {
  validar: d => d !== null && typeof d === "object" && MEDIDAS.every(k => Number.isFinite(d[k]) && d[k] >= 0 && d[k] <= (k === "huellas" ? 1e4 : 1)) ? Object.fromEntries(MEDIDAS.map(k => [k, d[k]])) : null,
  combinar: aqui => aqui
});
const enCasa = () => $("#app").classList.contains("en-inicio");
const estadoMundo = eq => ({ t: eq.tierra.valor, a: eq.agua.valor, f: eq.fuego.valor, g: eq.general, r: eq.tierra.arraigo, huellas: eq.huellas });
let mostrando = false;
function pintarMundo(eq) {
  intensidad({ hojas: eq.tierra.valor, agua: eq.agua.valor, brasas: eq.fuego.valor, plenitud: eq.general });
  // Cada panel se apaga un poco cuando su elemento está descuidado.
  for (const e of ELEMENTOS) $(`#panel-${e} .apagado`).style.opacity = entre((.42 - eq[e].valor) * 1.5, 0, .5).toFixed(3);
  if (!enCasa() || mostrando) return;   // se pondrá al día al volver
  const s = estadoMundo(eq);
  llevarMundo(s);
  if (listo) escribir(CLAVE, s);
}
/** Al volver a Equilibrio, el mundo crece desde como se dejó. */
export function alEntrar() { if (listo) pintarMundo(equilibrio()); }
let listo = false;

/** Enseña unos segundos hasta dónde puede llegar y vuelve al presente. */
function mostrarPlenitud() {
  mostrando = true;
  $("#inicio").scrollTo({ top: 0, behavior: "instant" });
  $("#sueno").hidden = false;
  llevarMundo({ t: 1, a: 1, f: 1, g: 1, r: 1, huellas: 14 }, true, 3600);
  setTimeout(() => { mostrando = false; $("#sueno").hidden = true; pintarMundo(equilibrio()); }, 8200);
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
  const h = equilibrio().huellas;
  return [["tierra", `${n} de ${previstas} sesiones esta semana`], ["agua", `${agua} ${agua === 1 ? "día" : "días"} con buen caudal ${de}`], ["fuego", `${fuego} ${fuego === 1 ? "día" : "días"} con alguna práctica ${de}`], ["equilibrio", h ? `${h} ${h === 1 ? "semana constante ha" : "semanas constantes han"} florecido en la isla` : "Cada semana constante hará florecer algo en la isla"]];
}

function pintar() {
  const eq = equilibrio(), p = pendientes();
  pintarMundo(eq);
  $("#h-equilibrio").textContent = saludo();
  $("#frase").textContent = frase(eq);
  $("#bienvenida").hidden = ajustes().bienvenida === true;
  repintar($("#elementos"), ELEMENTOS.map(e => `<li><a class="elemento e-${e}" href="#${e}" data-foco="${e}"><span>${NOMBRE[e]}</span><svg class="trazo" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path class="base" d="M2 6C20 2 40 8 60 5S90 4 98 5"/><svg class="tope" width="${Math.max(6, puntos(eq[e].valor))}" height="10"><path class="lleno" d="M2 6C20 2 40 8 60 5S90 4 98 5"/></svg></svg><b>${palabra(e, eq[e].valor)}</b></a></li>`).join(""));
  repintar($("#hoy-lista"), p.xs.map(filaHoy).join("") || `<li class="vacio">Todo cuidado por ahora. Disfruta del día.</li>`);
  $("#hoy-mas").textContent = [p.descanso ? "Hoy el cuerpo descansa." : "", p.mas > 0 ? `${p.mas === 1 ? "Queda" : "Quedan"} ${p.mas} más en Mente y Alma.` : ""].filter(Boolean).join(" ");
  $("#progresos").innerHTML = progresos().map(([e, t]) => `<li class="e-${e}">${icono(e)}<span>${t}</span></li>`).join("");
}

/** La energía llega: el árbol o el botón de Equilibrio se iluminan un instante. */
export function recibir(e, enArbol) {
  const v = enArbol || enCasa() ? $("#vivo") : $("#sello"), c = "late-" + e;
  v.classList.remove("late-tierra", "late-agua", "late-fuego"); void v.offsetWidth; v.classList.add(c);
}

/* ---------- Por qué está así ---------- */

const PESOS = { 1: "", 2: "cuenta doble", 3: "cuenta triple" };
function vistaPorque() {
  const eq = equilibrio(), antes = inicio() < hoyClave() ? equilibrio(sumar(hoyClave(), -1)) : null, redondo = n => Number(n.toFixed(1)).toLocaleString("es-ES");
  const cambio = (x, y) => { const c = puntos(x) - puntos(y); return c === 0 ? "igual que ayer" : `${c > 0 ? "sube" : "baja"} ${Math.abs(c)} desde ayer`; };
  const DA = { tierra: "Da fuerza al tronco, las raíces y la hierba.", agua: "Trae el agua, los juncos y las flores.", fuego: "Enciende la luz y la calidez del valle." };
  const bloque = e => { const x = eq[e], filas = detalleDe(e); return `<section class="porque e-${e}"><h3>${icono(e)}${NOMBRE[e]}<span>${puntos(x.valor)}</span></h3>
      <p>${palabra(e, x.valor)}${antes ? `, ${cambio(x.valor, antes[e].valor)}` : ""}. ${DA[e]}</p>
      ${x.semanas ? `<p class="sub">${x.semanas} ${x.semanas === 1 ? "semana constante" : "semanas constantes"}: el descuido le afecta un ${Math.round(x.arraigo * 50)} % menos.</p>` : ""}
      <ul role="list">${filas.map(d => `<li><span>${esc(d.nombre)}${!d.opcional && PESOS[d.peso] && e !== "tierra" ? `<small>${PESOS[d.peso]}</small>` : ""}${d.opcional ? "<small>opcional</small>" : ""}${d.saltadas ? `<small>${d.saltadas} ${d.saltadas === 1 ? "saltada" : "saltadas"} con Ajustar</small>` : ""}</span><b>${d.opcional ? (d.hecho ? `+${d.hecho}` : "–") : d.previsto ? `${redondo(d.hecho)} de ${redondo(d.previsto)}` : "–"}</b></li>`).join("") || "<li>Aún no hay actividades.</li>"}</ul></section>`; };
  return { clave: "porque", tema: "equilibrio", html: `<div class="ficha-cuerpo ajuste"><h2 id="ficha-titulo" class="ajuste-titulo" tabindex="-1" autofocus>Por qué está así</h2>
    <p class="objetivo">Tu equilibrio es ${puntos(eq.general)} de 100${antes ? `, ${cambio(eq.general, antes.general)}` : ""}. Todos empezamos en 35, con el valle por despertar.</p>
    <button type="button" class="boton secundario" id="ver-plenitud">Ver hasta dónde puede crecer</button>
    <p class="sub sangria">Los recuentos son de los últimos 7 días.</p>
    ${ELEMENTOS.map(bloque).join("")}
    <h3>Cómo evoluciona</h3><ul class="reglas" role="list">
      <li>Cada cosa que haces aporta energía a su elemento, según su importancia.</li>
      <li>Un día completo recorre el 8 % de lo que falta hasta 100. Repetir mucho una sola cosa apenas suma.</li>
      <li>Un día olvidado pierde el 5 % de lo que tienes, unos 5 puntos como mucho. Una mala semana se nota, pero no lo borra todo.</li>
      <li>El descanso no resta. Lo pendiente de hoy tampoco.</li>
      <li>Lo que haces unos días por semana solo resta si al cabo de siete días faltan veces.</li>
      <li>Saltarte una sesión con Ajustar resta la mitad que olvidarla. Lo opcional suma un poco y nunca resta.</li>
      <li>Cada semana constante echa raíces: desde entonces, el descuido desgasta menos. Eso no se pierde.</li>
      <li>El equilibrio es mitad la media de los tres y mitad el más bajo. Así ninguno tapa a otro.</li>
      <li>Ni el peso ni el ánimo influyen.</li></ul>
    <p class="nota">Es una imagen de tu constancia, no una medida de salud.</p></div>`,
    activar(raiz, salir) { $("#ver-plenitud", raiz).addEventListener("click", () => { salir(); setTimeout(mostrarPlenitud, 260); }); } };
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
  const ultimo = leer(CLAVE, () => null);   // antes de pintar: es desde donde va a crecer
  pintar();
  llevarMundo(estadoMundo(equilibrio()));
  prepararMundo(ultimo).then(ok => { listo = ok; if (ok && enCasa()) escribir(CLAVE, estadoMundo(equilibrio())); });
  alCambiarRegistro(pintar);
  alCambiar(pintar);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) pintar(); });
  $("#hoy-lista").addEventListener("click", ev => {
    const b = ev.target.closest(".hoy-marca");
    if (!b) return;
    const { habito: id, sesion } = b.dataset, ok = sesion ? anotarSesion(sesion) : tocar(id);
    if (!ok) return avisar(NO_GUARDADO);
    if (sesion) avisar("Sesión hecha", () => anotarSesion(null));
    if (!$("#inicio").contains(document.activeElement)) ($("#hoy-lista .hoy-marca") ?? $("#h-equilibrio")).focus({ preventScroll: true });
  });
  $("#entendido").addEventListener("click", () => { cambiarAjustes({ bienvenida: true }); pintar(); $("#h-equilibrio").focus({ preventScroll: true }); });
}
