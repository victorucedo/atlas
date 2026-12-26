/* Arranque de ATLAS. */
import { prepararHabitos } from "./habitos.js";
import { prepararSemana } from "./semana.js";
import { prepararTierra } from "./tierra.js";
import { prepararPeso, pesoSinGuardar } from "./peso.js";
import { prepararAgua } from "./agua.js";
import { prepararFuego } from "./fuego.js";
import { prepararDiario, diarioSinGuardar } from "./diario.js";
import { prepararEquilibrio } from "./inicio-vivo.js";
import { prepararNavegacion, prepararGotas } from "./navegacion.js";
import { fichaAbierta } from "./ficha.js";

prepararHabitos();
prepararSemana();
prepararTierra();
prepararPeso();
prepararAgua();
prepararFuego();
prepararDiario();
prepararEquilibrio();
prepararNavegacion();
prepararGotas();

/* Sin conexión y versiones nuevas. Cuando hay una versión publicada más reciente,
   se descarga entera y la página se recarga sola, sin interrumpir si hay algo a medias. */
if ("serviceWorker" in navigator) {
  const sw = navigator.serviceWorker, habiaVersion = !!sw.controller;
  let recargada = false;
  const recargar = () => {
    if (recargada || (!document.hidden && (fichaAbierta() || pesoSinGuardar() || diarioSinGuardar()))) return;
    recargada = true;
    location.reload();
  };
  sw.addEventListener("controllerchange", () => {
    if (!habiaVersion) return;
    recargar();
    document.addEventListener("visibilitychange", recargar);
  });
  sw.register("sw.js").then(r => {
    document.addEventListener("visibilitychange", () => { if (!document.hidden) r.update().catch(() => {}); });
  }).catch(() => {});
}
