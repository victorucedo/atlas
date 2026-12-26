/* Preferencias sueltas: objetivo de peso y bienvenida. */
import { registrarTipo, leer, escribir } from "./almacen.js";
const CLAVE = "atlas.ajustes";
registrarTipo(CLAVE, {
  validar(d) {
    if (d === null || typeof d !== "object" || Array.isArray(d)) return null;
    const x = { v: 1 };
    if (Number.isFinite(d.objetivoKg) && d.objetivoKg >= 20 && d.objetivoKg <= 400) x.objetivoKg = d.objetivoKg;
    if (d.bienvenida === true) x.bienvenida = true;
    return x;
  },
  combinar: (aqui, copia) => ({ ...copia, ...aqui })
});
let estado = null;
export const ajustes = () => estado ??= leer(CLAVE, () => ({ v: 1 }));
export function cambiarAjustes(cambio) {
  const nuevo = { ...ajustes(), ...cambio };
  for (const k of Object.keys(nuevo)) if (nuevo[k] === null) delete nuevo[k];
  if (!escribir(CLAVE, nuevo)) return false;
  estado = nuevo;
  return true;
}
