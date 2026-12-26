/* Fechas como texto "AAAA-MM-DD" en hora local. Se calculan a mediodía
   para que los cambios de hora no muevan el día. */
const dos = n => String(n).padStart(2, "0");
const aClave = d => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
export const aFecha = c => { const [a, m, d] = c.split("-").map(Number); return new Date(a, m - 1, d, 12); };
export const esFecha = c => typeof c === "string" && /^\d{4}-\d\d-\d\d$/.test(c) && aClave(aFecha(c)) === c;
export const hoyClave = () => aClave(new Date());
export function sumar(c, n) { const d = aFecha(c); d.setDate(d.getDate() + n); return aClave(d); }
/** 0 = lunes … 6 = domingo. */
export const diaSemana = c => (aFecha(c).getDay() + 6) % 7;
export const lunesDe = c => sumar(c, -diaSemana(c));
export const diasEntre = (a, b) => Math.round((aFecha(b) - aFecha(a)) / 864e5);
const formato = o => { const f = new Intl.DateTimeFormat("es-ES", o); return c => f.format(aFecha(c)); };
export const fechaLarga = formato({ day: "numeric", month: "long", year: "numeric" });
export const fechaMedia = formato({ day: "numeric", month: "short", year: "numeric" });
export const fechaCorta = formato({ day: "numeric", month: "short", year: "2-digit" });
export const fechaDia = formato({ weekday: "long", day: "numeric", month: "long" });
