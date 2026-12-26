# ATLAS. Un mundo vivo

Espacio personal con tres apartados: **Cuerpo** (Tierra: entrenamiento y peso), **Mente** (Agua: hábitos y cuidado) y **Alma** (Fuego: meditación, diario y reflexión). Lo que haces en ellos transforma un valle y su árbol. HTML, CSS y JavaScript sin dependencias, sin servidor y sin conexión.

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
| `atlas.mundo` | Cómo se vio el valle la última vez, solo para animar el cambio |

## Cómo evoluciona el mundo

No se guarda ningún total: el estado se reconstruye recorriendo el registro día a día (`js/equilibrio.js`, con los valores al principio del archivo).

- Cada elemento empieza en **35** y va de 0 a 100.
- Una jornada completa recorre el **8 %** de lo que falta hasta 100. Una olvidada pierde el **5 %** de lo que hay.
- Lo de «n veces por semana» solo resta si en siete días faltan veces. El descanso y lo pendiente de hoy no restan.
- Saltar una sesión con Ajustar resta la mitad. Lo opcional suma un poco y nunca resta.
- **Arraigo**: cada semana constante reduce el desgaste, hasta la mitad. No se pierde.
- **Huellas**: cada semana constante en dos o más elementos planta algo en la isla. No se pierde.
- **Equilibrio**: mitad la media de los tres, mitad el más bajo.

Es una representación simbólica, no una medida de salud.

| Elemento | Qué transforma |
|---|---|
| Cuerpo | Tronco, raíces, ramas, terreno y hierba |
| Mente | Agua, juncos, nenúfares y flores |
| Alma | Luz, calidez, rayos y luciérnagas |
| Los tres | Copa y floración del árbol |

## Archivos

| Archivo | Qué contiene |
|---|---|
| `js/datos.js` | Rutinas, semana y hábitos iniciales |
| `js/equilibrio.js`, `js/habitos.js` | Evolución y registro diario |
| `js/mundo.js`, `js/escena.js` | Composición del valle y posiciones de lo que crece |
| `js/recoleccion.js` | Energía que sube al completar algo |
| `js/inicio-vivo.js` | Pantalla Equilibrio |
| `js/tierra.js`, `js/peso.js` | Cuerpo |
| `js/agua.js` | Mente |
| `js/fuego.js`, `js/diario.js`, `js/sesion.js` | Alma |
| `js/motor.js`, `js/semana.js`, `js/ajuste.js` | Reorganización de la semana |
| `js/almacen.js` | Lectura, escritura, validación y copia de seguridad |
| `js/navegacion.js`, `js/ambiente.js`, `js/ficha.js`, `js/habito.js` | Navegación, partículas y paneles |
| `arte/` | Pinturas. Las de `valle-`, `agua-` y `arbol-` comparten geometría: se cambian juntas |
| `css/atlas.css`, `sw.js` | Diseño y uso sin conexión |

Los archivos antiguos que queden en `img/` (todos menos `marca.webp` y `visto.svg`) ya no se usan y se pueden borrar.
