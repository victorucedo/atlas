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

## Cambiar la semana o completar rutinas

Todo el contenido está en `js/datos.js`, con instrucciones al principio. Las series y repeticiones están en `null`: al ponerles un valor aparecen en la ficha. Puedes editarlo desde la propia web de GitHub (icono del lápiz).

## Archivos

| Archivo | Qué contiene |
|---|---|
| `index.html` | Estructura de la página |
| `js/datos.js` | Semana, rutinas y ejercicios |
| `js/figuras.js` | Ilustraciones de los ejercicios |
| `js/app.js` | Funcionamiento y registro de peso |
| `css/estilos.css` | Diseño |
| `sw.js`, `manifest.webmanifest`, `iconos/` | Uso sin conexión e icono |
| `img/`, `fuentes/` | Paisajes originales y tipografía Jost (licencia OFL) |
