# ATLAS. El equilibrio como camino

Espacio personal con tres elementos: **Tierra** (entrenamiento y peso), **Agua** (hábitos de cuidado) y **Fuego** (mente y diario). Los tres dan vida a un árbol que cambia con la constancia. HTML, CSS y JavaScript sin dependencias, sin servidor y sin conexión.

## Publicar en GitHub Pages (gratis)

1. En github.com, crea un repositorio **público** llamado `atlas` (el plan gratuito exige que sea público).
2. Pulsa **uploading an existing file** y arrastra **todo el contenido** de esta carpeta, con `index.html` en la raíz del repositorio. Pulsa **Commit changes**.
3. Ve a **Settings > Pages**. En **Source** elige **Deploy from a branch**, rama `main`, carpeta `/ (root)`, y pulsa **Save**.
4. En un par de minutos estará en `https://TU-USUARIO.github.io/atlas/`, con HTTPS.

El repositorio y la web son públicos, pero los pesos que registres no se suben: se quedan en tu dispositivo.

## Instalarla en el iPhone

Abre el enlace en Safari y pulsa **Compartir > Añadir a pantalla de inicio**. Ábrela una vez con conexión y después funcionará también sin ella.

**Registra el peso siempre desde ese icono.** Safari y el icono guardan los datos por separado, y Safari puede borrar los de una web que lleve unos 7 días de uso sin visitarse. Si eliminas el icono o cambias de móvil sin copia de seguridad, el historial se pierde.

## Actualizar

En el repositorio, **Add file > Upload files**, arrastra todo el contenido de esta carpeta y pulsa **Commit changes**. En un par de minutos se publica. Al abrir ATLAS con conexión, la versión nueva se descarga entera y la página se recarga sola. Los datos guardados no se tocan.

- `js/datos.js` (rutinas, semana normal, días de piscina) se puede editar solo: se ve al volver a abrir.
- **Si cambias cualquier otro archivo, sube en uno el número `VERSION` de `sw.js`.**
- El repositorio es público: no escribas en él datos médicos.

## Tus datos

Se guardan solo en el dispositivo. En **Equilibrio > Tus datos** puedes guardar una copia y unirla en otro dispositivo. La copia incluye el diario y no va cifrada.

| Clave local | Contenido |
|---|---|
| `atlas.peso`, `atlas.semana` | Peso y ajustes de la semana (mismo formato desde la versión 1 y la 4) |
| `atlas.habitos` | Hábitos y prácticas |
| `atlas.registro` | Lo hecho cada día, ánimo y semanas ajustadas |
| `atlas.fuego` | Diario, intenciones y borrador |
| `atlas.ajustes` | Objetivo de peso y bienvenida |

## El equilibrio

- **Presencia** de cada elemento: lo hecho entre lo previsto en los últimos 14 días, según la importancia de cada actividad.
- **Equilibrio**: mitad la media de los tres, mitad el más bajo.
- El descanso y lo pendiente de hoy no restan. Lo opcional suma hasta 10 puntos. Saltar una sesión con Ajustar cuenta la mitad que olvidarla.
- Los días anteriores a empezar valen 35. Es una representación simbólica, no una medida de salud.

Los valores están al principio de `js/equilibrio.js`.

## Archivos

| Archivo | Qué contiene |
|---|---|
| `js/datos.js` | Rutinas, semana y hábitos iniciales |
| `js/almacen.js` | Lectura, escritura, validación y copia de seguridad |
| `js/habitos.js`, `js/equilibrio.js` | Registro diario y fórmula |
| `js/motor.js`, `js/semana.js`, `js/ajuste.js` | Reorganización de la semana |
| `js/inicio-vivo.js` | Pantalla Equilibrio |
| `js/tierra.js`, `js/peso.js` | Tierra |
| `js/agua.js` | Agua |
| `js/fuego.js`, `js/diario.js`, `js/sesion.js` | Fuego |
| `js/habito.js`, `js/ficha.js` | Edición de hábitos y panel |
| `js/navegacion.js`, `js/ambiente.js` | Navegación y partículas |
| `css/atlas.css`, `sw.js` | Diseño y uso sin conexión |
