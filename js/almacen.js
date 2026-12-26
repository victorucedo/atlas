/* Almacenamiento local y copia de seguridad.
   Cada tipo de dato se registra aquí con su validación y su forma de combinarse.
   Para añadir un indicador o registro nuevo basta con registrar otra clave.

   Claves: atlas.peso · atlas.semana · atlas.habitos · atlas.registro · atlas.fuego · atlas.ajustes · atlas.mundo
   Las dos primeras existen desde la primera versión y conservan su formato. */
const TIPOS = new Map();
const MAX_COPIA = 5e6;

/** validar(d) devuelve los datos limpios o null; combinar(aqui, copia) los une. */
export const registrarTipo = (clave, tipo) => TIPOS.set(clave, tipo);
const crudo = clave => { try { return localStorage.getItem(clave); } catch { return null; } };

export function leer(clave, vacio) {
  const texto = crudo(clave);
  if (texto === null) return vacio();
  try {
    const d = TIPOS.get(clave).validar(JSON.parse(texto));
    if (d) return d;
  } catch { /* se aparta abajo */ }
  // Nunca se pisa algo ilegible sin guardar antes una copia.
  try { localStorage.setItem(clave + ".ilegible", texto); } catch { /* sin espacio */ }
  return vacio();
}
export function escribir(clave, datos) {
  try { localStorage.setItem(clave, JSON.stringify(datos)); return true; } catch { return false; }
}
/** Pide al navegador que no borre los datos por falta de uso. */
export const proteger = () => { navigator.storage?.persist?.().catch(() => {}); };

/* ---------- Copia de seguridad ---------- */

export function crearCopia(fecha) {
  const datos = {};
  for (const clave of TIPOS.keys()) { const t = crudo(clave); if (t !== null) try { datos[clave] = JSON.parse(t); } catch { /* ilegible */ } }
  return JSON.stringify({ app: "atlas", v: 1, fecha, datos });
}
/** Devuelve { fecha, datos } ya validados, o null si no es una copia de ATLAS. */
export function leerCopia(texto) {
  if (typeof texto !== "string" || texto.length > MAX_COPIA) return null;
  try {
    const c = JSON.parse(texto);
    if (c?.app !== "atlas" || c.v !== 1 || typeof c.datos !== "object" || !c.datos) return null;
    const datos = {};
    for (const [clave, tipo] of TIPOS) if (Object.hasOwn(c.datos, clave)) { const d = tipo.validar(c.datos[clave]); if (d) datos[clave] = d; }
    return Object.keys(datos).length ? { fecha: typeof c.fecha === "string" ? c.fecha.slice(0, 10) : "", datos } : null;
  } catch { return null; }
}
/** Une la copia con lo que ya hay. Si algo falla, lo deja todo como estaba. */
export function combinarCopia({ datos }) {
  const antes = new Map();
  for (const [clave, copia] of Object.entries(datos)) {
    const tipo = TIPOS.get(clave), texto = crudo(clave);
    antes.set(clave, texto);
    let aqui = null;
    try { aqui = texto === null ? null : tipo.validar(JSON.parse(texto)); } catch { /* ilegible */ }
    if (!escribir(clave, aqui ? tipo.combinar(aqui, copia) : copia)) {
      for (const [k, v] of antes) try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* nada más que hacer */ }
      return false;
    }
  }
  return true;
}
