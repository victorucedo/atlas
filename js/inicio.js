/* Arranque de ATLAS. */
import { pintarVistas } from "./vistas.js";
import { prepararNavegacion, prepararGotas } from "./navegacion.js";
import { prepararPeso, pesoSinGuardar } from "./peso.js";
import { fichaAbierta } from "./ficha.js";
import { prepararSemana } from "./semana.js";

prepararSemana();
pintarVistas();
prepararPeso();
prepararNavegacion();
prepararGotas();

/* Sin conexión y versiones nuevas. Cuando hay una versión publicada más reciente,
   se descarga entera y la página se recarga sola, sin interrumpir si hay algo a medias. */
if ("serviceWorker" in navigator) {
  const sw = navigator.serviceWorker, habiaVersion = !!sw.controller;
  let recargada = false;
  const recargar = () => {
    if (recargada || (!document.hidden && (fichaAbierta() || pesoSinGuardar()))) return;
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
