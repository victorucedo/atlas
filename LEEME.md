# ATLAS

Web personal con la planificación semanal de entrenamiento. HTML, CSS y JavaScript sin dependencias ni compilación.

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

En el repositorio, **Add file > Upload files**, arrastra todo el contenido de esta carpeta y pulsa **Commit changes**. GitHub tarda un par de minutos en publicarlo. Al abrir ATLAS con conexión, la versión nueva se descarga entera y la página se recarga sola. Los pesos guardados no se tocan.

## Cambiar la semana, los ejercicios o las series

Para un cambio de unos días no hace falta tocar nada: abre el día en ATLAS y pulsa **Ajustar**. Se guarda en el móvil y el lunes vuelve la semana normal.

Para un cambio permanente, edita `js/datos.js` (icono del lápiz en GitHub). Se ve al volver a abrir ATLAS. Es un archivo público: no escribas en él datos médicos.

**Si cambias cualquier otro archivo, sube en uno el número `VERSION` de `sw.js`.** Sin eso, los dispositivos seguirán usando la copia guardada.

## Archivos

| Archivo | Qué contiene |
|---|---|
| `index.html` | Estructura, iconos y política de seguridad |
| `js/datos.js` | Semana, rutinas, ejercicios, descansos y precauciones |
| `js/inicio.js` | Arranque y actualización |
| `js/vistas.js` | Listas de Semana y Rutinas |
| `js/motor.js` | Reglas para recolocar la semana |
| `js/semana.js` | Semana en curso y cambios guardados |
| `js/ajuste.js` | Pantalla Ajustar |
| `js/ficha.js` | Panel de cada rutina |
| `js/navegacion.js` | Deslizamiento, dirección e historial |
| `js/peso.js` | Registro de peso y gráfica |
| `js/figuras.js`, `js/util.js` | Ilustraciones y utilidades |
| `css/atlas.css` | Diseño y transiciones |
| `sw.js` | Uso sin conexión |
| `img/`, `iconos/`, `fuentes/` | Pinturas originales, icono y tipografía Jost (licencia OFL) |

Para probarlo en tu ordenador: `python3 -m http.server` dentro de la carpeta y abre `http://localhost:8000`.
