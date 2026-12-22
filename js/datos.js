/* ============================================================
   CONTENIDO DE ATLAS. Este es el único archivo que hay que tocar
   para cambiar la semana o completar las rutinas.

   Cómo añadir un ejercicio a Fuerza B o Fuerza C:
   copia este bloque dentro de "ejercicios: [ ]" y rellénalo.

     {
       nombre: "Nombre del ejercicio",
       descripcion: "Cómo se hace.",
       series: 3,               // null si aún no está definido
       repeticiones: "10–12",   // null si aún no está definido
       figura: null
     },

   Mientras series o repeticiones sean null, no se muestran.
   ============================================================ */

const RUTINAS = {
  "fuerza-a": {
    nombre: "Fuerza A",
    imagen: "fuerza-a",
    objetivo: "Tren superior y fortalecimiento adaptado de cuádriceps.",
    ejercicios: [
      {
        nombre: "Flexiones",
        descripcion: "Manos algo más abiertas que los hombros y cuerpo en línea recta. Baja el pecho hacia el suelo con control y empuja hasta extender los brazos.",
        series: null, repeticiones: null, figura: "flexiones"
      },
      {
        nombre: "Remo con mancuerna",
        descripcion: "Con una mano y una rodilla apoyadas en un banco y la espalda recta, lleva la mancuerna hacia la cadera con el codo pegado al cuerpo. Baja despacio.",
        series: null, repeticiones: null, figura: "remo"
      },
      {
        nombre: "Elevaciones laterales",
        descripcion: "De pie, con una mancuerna en cada mano, sube los brazos hacia los lados hasta la altura de los hombros. Codos ligeramente flexionados, sin balancear el cuerpo.",
        series: null, repeticiones: null, figura: "laterales"
      },
      {
        nombre: "Curl de bíceps",
        descripcion: "De pie, con los codos quietos junto al cuerpo, flexiona los brazos para subir las mancuernas y baja de forma controlada.",
        series: null, repeticiones: null, figura: "curl"
      },
      {
        nombre: "Isométricos de cuádriceps",
        descripcion: "Con la pierna extendida, contrae el cuádriceps y mantén la tensión sin mover la rodilla. Relaja antes de repetir.",
        series: null, repeticiones: null, figura: "isometrico"
      },
      {
        nombre: "Elevaciones de pierna estirada",
        descripcion: "Boca arriba, con una pierna flexionada y la otra estirada, eleva la pierna estirada hasta la altura de la otra rodilla y baja despacio.",
        series: null, repeticiones: null, figura: "pierna"
      }
    ]
  },

  "fuerza-b": {
    nombre: "Fuerza B",
    imagen: "fuerza-b",
    objetivo: "Glúteos, espalda y estabilidad.",
    ejercicios: []
  },

  "fuerza-c": {
    nombre: "Fuerza C",
    imagen: "fuerza-c",
    objetivo: "Cuerpo completo adaptado.",
    ejercicios: []
  },

  "natacion": {
    nombre: "Natación",
    imagen: "natacion-1",
    objetivo: "Nadar a un ritmo que puedas sostener toda la sesión.",
    duracion: "30–40 minutos",
    indicaciones: "Intensidad moderada y cómoda."
  },

  "bicicleta": {
    nombre: "Bicicleta",
    imagen: "bicicleta",
    objetivo: "Pedalear en bicicleta estática sin forzar.",
    duracion: "20–30 minutos",
    indicaciones: "Resistencia baja y ritmo cómodo."
  },

  "descanso": {
    nombre: "Descanso",
    imagen: "descanso",
    objetivo: "Recuperación.",
    indicaciones: "Movilidad suave si resulta cómoda."
  }
};

const SEMANA = [
  { dia: "Lunes",     rutina: "fuerza-a",  resumen: "Tren superior y fortalecimiento adaptado de cuádriceps", imagen: "fuerza-a" },
  { dia: "Martes",    rutina: "natacion",  resumen: "30–40 minutos", imagen: "natacion-1" },
  { dia: "Miércoles", rutina: "fuerza-b",  resumen: "Glúteos, espalda y estabilidad", imagen: "fuerza-b" },
  { dia: "Jueves",    rutina: "bicicleta", resumen: "20–30 minutos de bicicleta estática", imagen: "bicicleta" },
  { dia: "Viernes",   rutina: "fuerza-c",  resumen: "Cuerpo completo adaptado", imagen: "fuerza-c" },
  { dia: "Sábado",    rutina: "natacion",  resumen: "30–40 minutos", imagen: "natacion-2" },
  { dia: "Domingo",   rutina: "descanso",  resumen: "Recuperación", imagen: "descanso" }
];
