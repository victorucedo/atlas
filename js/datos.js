/* ============================================================
   CONTENIDO DE ATLAS. Es el único archivo que hay que tocar para
   cambiar la semana, los ejercicios, las series o los descansos.

   1) EJERCICIOS: descripción, precaución e ilustración de cada uno.
   2) RUTINAS: qué ejercicios lleva cada ficha, con series,
      repeticiones y descanso.
   3) SEMANA: qué rutina toca cada día en tu semana normal.
   4) DIAS_PISCINA: días en los que puedes ir a nadar. El ajuste de
      la semana solo coloca natación en ellos.

   5) HABITOS_BASE: hábitos con los que empieza una instalación nueva.
      Después se cambian desde la propia app, no aquí.

   Este archivo es público en GitHub: no escribas aquí datos médicos.
   Los cambios se ven al volver a abrir ATLAS con conexión.
   ============================================================ */

export const EJERCICIOS = {
  "flexiones": {
    nombre: "Flexiones", figura: "flexiones",
    descripcion: "Manos algo más abiertas que los hombros y cuerpo en línea recta. Baja el pecho con control y empuja hasta extender los brazos.",
    precaucion: "Si no llegas a 8 con buena técnica, apoya las manos en una mesa firme."
  },
  "remo": {
    nombre: "Remo unilateral con mancuerna", figura: "remo",
    descripcion: "Inclina el tronco con la espalda recta y apoya una mano en una silla estable. Lleva la mancuerna hacia la cadera y baja despacio.",
    precaucion: "Mantén las rodillas ligeramente flexionadas y no gires la espalda al subir."
  },
  "press-hombros": {
    nombre: "Press de hombros con mancuernas", figura: "pressHombros",
    descripcion: "De pie o sentado, empuja las mancuernas desde los hombros hacia arriba y baja con control.",
    precaucion: "Aprieta el abdomen para no arquear la zona lumbar."
  },
  "laterales": {
    nombre: "Elevaciones laterales", figura: "laterales",
    descripcion: "Sube los brazos hacia los lados hasta la altura de los hombros, con los codos ligeramente flexionados.",
    precaucion: "Usa poco peso y no balancees el cuerpo."
  },
  "curl-biceps": {
    nombre: "Curl de bíceps", figura: "curl",
    descripcion: "Con los codos quietos junto al cuerpo, flexiona los brazos para subir las mancuernas y baja despacio."
  },
  "isometrico": {
    nombre: "Isométrico de cuádriceps", figura: "isometrico",
    descripcion: "Con la pierna extendida, aprieta el muslo y mantén la tensión sin mover la rodilla. Haz las dos piernas y respira con normalidad.",
    precaucion: "Aprieta de forma progresiva. Si molesta la rótula, reduce la intensidad o para."
  },
  "pierna-estirada": {
    nombre: "Elevación de pierna estirada", figura: "pierna",
    descripcion: "Boca arriba, con una pierna flexionada y la otra estirada, sube la pierna estirada hasta la altura de la otra rodilla y baja despacio.",
    precaucion: "Mantén la zona lumbar apoyada. Si molesta la cadera, sube menos."
  },
  "peso-muerto": {
    nombre: "Peso muerto rumano con mancuernas", figura: "pesoMuerto",
    descripcion: "Con las rodillas ligeramente flexionadas, lleva la cadera hacia atrás y baja las mancuernas cerca de las piernas. Vuelve apretando los glúteos.",
    precaucion: "Baja solo hasta donde mantengas la espalda recta. Empieza con poco peso."
  },
  "puente": {
    nombre: "Puente de glúteos", figura: "puente",
    descripcion: "Boca arriba, con los pies apoyados, eleva la cadera hasta alinear hombros, cadera y rodillas. Aprieta los glúteos arriba y baja despacio.",
    precaucion: "Sube con los glúteos, sin arquear la espalda. Aleja un poco los pies si notas presión en las rodillas."
  },
  "curl-femoral": {
    nombre: "Curl femoral deslizante", figura: "curlFemoral",
    descripcion: "Boca arriba, con la cadera elevada y los talones sobre una toalla en suelo liso, estira las piernas despacio y vuelve a recogerlas.",
    precaucion: "Es exigente. Empieza con un recorrido corto y para si molesta detrás o dentro de la rodilla."
  },
  "abduccion": {
    nombre: "Abducción de cadera tumbado de lado", figura: "abduccion",
    descripcion: "Tumbado de lado, sube la pierna de arriba estirada, con el pie mirando al frente, y baja con control.",
    precaucion: "No dejes que la cadera se vaya hacia atrás. Un recorrido corto es suficiente."
  },
  "gemelos": {
    nombre: "Elevación de gemelos de pie", figura: "gemelos",
    descripcion: "Con las manos apoyadas en la pared, sube los talones con los dos pies a la vez, para un instante arriba y baja despacio.",
    precaucion: "Reparte el peso por todo el antepié. Para si notas dolor en el borde externo del pie."
  },
  "bird-dog": {
    nombre: "Bird dog", figura: "birdDog",
    descripcion: "A cuatro apoyos, estira un brazo y la pierna contraria sin mover la espalda. Vuelve y cambia de lado.",
    precaucion: "Dobla la esterilla bajo las rodillas para evitar presión."
  },
  "plancha-lateral": {
    nombre: "Plancha lateral con rodillas apoyadas", figura: "planchaLateral",
    descripcion: "De lado, sobre el antebrazo y las rodillas, eleva la cadera hasta alinear hombros, cadera y rodillas. Mantén la posición.",
    precaucion: "Coloca el codo bajo el hombro y acolcha la rodilla de apoyo."
  },
  "press-suelo": {
    nombre: "Press de pecho con mancuernas en el suelo", figura: "pressSuelo",
    descripcion: "Boca arriba, con las rodillas flexionadas, empuja las mancuernas hacia arriba y baja hasta que los brazos toquen suavemente el suelo.",
    precaucion: "No dejes caer los codos contra el suelo."
  },
  "dead-bug": {
    nombre: "Dead bug", figura: "deadBug",
    descripcion: "Boca arriba, con brazos y piernas en alto, estira un brazo y la pierna contraria sin despegar la zona lumbar. Vuelve y cambia de lado.",
    precaucion: "Si la espalda se despega del suelo, baja menos la pierna."
  }
};

export const CALENTAMIENTO = {
  resumen: "5 minutos de bicicleta estática",
  pasos: ["Resistencia baja y ritmo suave.", "Después, movilidad cómoda de la zona que vas a entrenar."]
};
/* Bicicleta suave al terminar Fuerza A y Fuerza C. */
export const FINAL = {
  resumen: "10–20 minutos de bicicleta suave",
  pasos: ["Semanas 1–2: 10 minutos.", "Semanas 3–4: 15 minutos.", "Desde la semana 5: 20 minutos.", "Resistencia baja. Si un día vas justo de tiempo, es lo primero que puedes quitar."]
};
export const PRECAUCIONES_FUERZA = [
  "Termina cada serie sintiendo que podrías hacer 2 o 3 repeticiones más.",
  "Muévete despacio y sin rebotes. Evita flexionar mucho las rodillas.",
  "Si un ejercicio provoca dolor en una articulación, para y pásalo por alto ese día."
];

export const RUTINAS = {
  "fuerza-a": {
    tipo: "fuerza", nombre: "Fuerza A", corto: "Torso y cuádriceps", imagen: "arce",
    objetivo: "Desarrollo del torso superior y fortalecimiento adaptado del cuádriceps.",
    final: true,
    ejercicios: [
      { id: "flexiones",       series: 3, repeticiones: "8–12 repeticiones",            descanso: "60–90 segundos" },
      { id: "remo",            series: 4, repeticiones: "10–12 repeticiones por lado",  descanso: "60–90 segundos" },
      { id: "press-hombros",   series: 2, repeticiones: "10–12 repeticiones",           descanso: "60–90 segundos" },
      { id: "laterales",       series: 3, repeticiones: "12–15 repeticiones",           descanso: "45–60 segundos" },
      { id: "curl-biceps",     series: 2, repeticiones: "10–12 repeticiones",           descanso: "45–60 segundos" },
      { id: "isometrico",      series: 3, repeticiones: "20–30 segundos",               descanso: "45–60 segundos" },
      { id: "pierna-estirada", series: 2, repeticiones: "10–12 repeticiones por lado",  descanso: "45–60 segundos" }
    ]
  },
  "fuerza-b": {
    tipo: "fuerza", nombre: "Fuerza B", corto: "Piernas, glúteos y estabilidad", imagen: "bambu",
    objetivo: "Desarrollo de glúteos, isquiotibiales y gemelos, con estabilidad de cadera y tronco.",
    ejercicios: [
      { id: "peso-muerto",     series: 3, repeticiones: "10–12 repeticiones",           descanso: "60–90 segundos" },
      { id: "puente",          series: 3, repeticiones: "12–15 repeticiones",           descanso: "60–90 segundos" },
      { id: "curl-femoral",    series: 2, repeticiones: "8–10 repeticiones",            descanso: "60–90 segundos", nota: "Desde la semana 3" },
      { id: "abduccion",       series: 2, repeticiones: "12–15 repeticiones por lado",  descanso: "45–60 segundos" },
      { id: "gemelos",         series: 3, repeticiones: "12–15 repeticiones",           descanso: "45–60 segundos" },
      { id: "bird-dog",        series: 2, repeticiones: "8–10 repeticiones por lado",   descanso: "45–60 segundos" },
      { id: "plancha-lateral", series: 2, repeticiones: "15–25 segundos por lado",      descanso: "45–60 segundos" }
    ]
  },
  "fuerza-c": {
    tipo: "fuerza", nombre: "Fuerza C", corto: "Cuerpo completo", imagen: "montana",
    objetivo: "Estímulo equilibrado de todo el cuerpo.",
    final: true,
    ejercicios: [
      { id: "flexiones",       series: 2, repeticiones: "8–12 repeticiones",            descanso: "60–90 segundos" },
      { id: "remo",            series: 3, repeticiones: "10–12 repeticiones por lado",  descanso: "60–90 segundos" },
      { id: "press-suelo",     series: 2, repeticiones: "10–12 repeticiones",           descanso: "60–90 segundos" },
      { id: "laterales",       series: 2, repeticiones: "12–15 repeticiones",           descanso: "45–60 segundos" },
      { id: "puente",          series: 2, repeticiones: "12–15 repeticiones",           descanso: "60–90 segundos" },
      { id: "isometrico",      series: 2, repeticiones: "20–30 segundos",               descanso: "45–60 segundos" },
      { id: "dead-bug",        series: 2, repeticiones: "8–10 repeticiones por lado",   descanso: "45–60 segundos" },
      { id: "gemelos",         series: 2, repeticiones: "12–15 repeticiones",           descanso: "45–60 segundos" }
    ]
  },
  "natacion": {
    tipo: "natacion", nombre: "Natación", corto: "30–45 minutos", imagen: "olas",
    objetivo: "Nadar a un ritmo cómodo que puedas mantener toda la sesión.",
    duracion: "30–45 minutos",
    pasos: [
      ["Primeros 5 minutos", "Adaptación al agua, muy suave."],
      ["Parte central", "Natación cómoda: 20–30 minutos las semanas 1 y 2, y 30–35 desde la semana 3 si te recuperas bien."],
      ["Últimos 5 minutos", "Vuelta a la calma, suave."]
    ],
    precauciones: ["Evita los estilos que te molesten en rodillas, caderas o pies. La patada de braza es la que más puede exigir a la rodilla."]
  },
  "bicicleta": {
    tipo: "bicicleta", nombre: "Bicicleta", corto: "20–45 minutos", imagen: "sendero",
    objetivo: "Pedalear en bicicleta estática sin forzar, cada vez un poco más de tiempo.",
    duracion: "20–45 minutos",
    pasos: [
      ["Semanas 1–2", "20–30 minutos."],
      ["Semanas 3–4", "30–35 minutos."],
      ["Desde la semana 5", "35–45 minutos."],
      ["Resistencia", "Baja durante toda la sesión. Aumenta el tiempo, no la dureza."],
      ["Ritmo", "Cómodo: deberías poder hablar mientras pedaleas."]
    ],
    precauciones: ["Sin esprints ni intervalos explosivos.", "Si una semana notas molestias, vuelve a los minutos de la anterior.", "Ajusta el sillín para que la rodilla quede casi estirada abajo y no se cierre demasiado arriba."]
  },
  "descanso": {
    tipo: "descanso", nombre: "Descanso", corto: "Recuperación", imagen: "lago",
    objetivo: "Recuperación.",
    pasos: [
      ["Paseo opcional", "20–30 minutos por terreno llano, si caminas sin molestias."],
      ["Movilidad opcional", "Suave, solo si resulta cómoda."]
    ],
    enlace: ["movilidad", "Ver movilidad"]
  },
  "movilidad": {
    tipo: "movilidad", nombre: "Movilidad", corto: "Opcional, 5–8 minutos", imagen: "cascada",
    objetivo: "Movilidad y control postural, a tu ritmo.",
    duracion: "5–8 minutos",
    pasos: [
      ["Retracción cervical", "Lleva la barbilla suavemente hacia atrás, sin inclinar la cabeza ni forzar."],
      ["Rotaciones torácicas", "Tumbado de lado, abre el brazo de arriba y gira el pecho hasta donde sea cómodo."],
      ["Tobillos", "Dibuja círculos lentos con cada pie."],
      ["Caderas", "Boca arriba, balancea las rodillas juntas de lado a lado, con recorrido corto."],
      ["Respiración diafragmática", "Una mano en el abdomen: inspira por la nariz para que suba y suelta el aire despacio."]
    ],
    precauciones: ["Nada debe doler. Si un movimiento molesta, sáltalo."]
  },
  "progresion": {
    tipo: "progresion", nombre: "Progresión", corto: "Cómo avanzar semana a semana", imagen: "montana",
    objetivo: "Avanzar poco a poco, solo cuando la técnica y la tolerancia sean buenas.",
    pasos: [
      ["Semanas 1–2", "Adaptación. Aprende los movimientos con poco peso y deja fuera el curl femoral deslizante."],
      ["Semanas 3–4", "Aumenta las repeticiones dentro del rango si la técnica y la tolerancia son buenas. Entra el curl femoral y suben los minutos de bicicleta y natación."],
      ["Semanas 5–6", "Aumenta ligeramente la carga cuando corresponda y vuelve a subir los minutos de bicicleta."],
      ["Si tus mancuernas no dan para más", "Baja más lento, en unos 3 segundos, o haz una pausa de 1 o 2 segundos en el punto de más esfuerzo."],
      ["Después", "Progresión gradual. Sube minutos o carga, pero no las dos cosas la misma semana."]
    ],
    precauciones: ["Deja siempre 2 o 3 repeticiones en reserva. No entrenes al fallo.", "Si aparecen molestias, vuelve al paso anterior."]
  }
};

export const SEMANA = [
  { dia: "Lunes",     rutina: "fuerza-a" },
  { dia: "Martes",    rutina: "natacion" },
  { dia: "Miércoles", rutina: "fuerza-b" },
  { dia: "Jueves",    rutina: "bicicleta" },
  { dia: "Viernes",   rutina: "fuerza-c" },
  { dia: "Sábado",    rutina: "natacion", imagen: "cascada" },
  { dia: "Domingo",   rutina: "descanso" }
];

/* 0 = lunes, 6 = domingo. */
export const DIAS_PISCINA = [1, 5];

/* peso: 1 normal, 2 importante, 3 muy importante. veces: por semana (7 = a diario).
   meta: veces al día. opcional: suma un poco y nunca resta. */
export const HABITOS_BASE = [
  { id: "lavar-cara",      elemento: "agua",   momento: "manana", nombre: "Lavar la cara",           meta: 1, veces: 7, peso: 1 },
  { id: "dientes-manana",  elemento: "agua",   momento: "manana", nombre: "Cepillar los dientes",    meta: 1, veces: 7, peso: 1 },
  { id: "ducha",           elemento: "agua",   momento: "manana", nombre: "Ducha",                   meta: 1, veces: 7, peso: 1 },
  { id: "beber-agua",      elemento: "agua",   momento: "dia",    nombre: "Beber agua",              meta: 6, veces: 7, peso: 2, unidad: "vasos" },
  { id: "dientes-noche",   elemento: "agua",   momento: "noche",  nombre: "Dientes e hilo dental",   meta: 1, veces: 7, peso: 2 },
  { id: "piel-noche",      elemento: "agua",   momento: "noche",  nombre: "Cuidar la piel",          meta: 1, veces: 7, peso: 1 },
  { id: "sabanas",         elemento: "agua",   momento: "semana", nombre: "Cambiar las sábanas",     meta: 1, veces: 1, peso: 1 },
  { id: "cuidado-corporal", elemento: "agua",  momento: "semana", nombre: "Uñas, barba y cuerpo",    meta: 1, veces: 1, peso: 1 },

  { id: "meditar",         elemento: "fuego",  momento: "dia",    nombre: "Meditar",                 meta: 1, veces: 4, peso: 3, guia: "meditar" },
  { id: "escribir",        elemento: "fuego",  momento: "noche",  nombre: "Escribir en el diario",   meta: 1, veces: 3, peso: 2, guia: "diario" },
  { id: "leer",            elemento: "fuego",  momento: "dia",    nombre: "Leer o aprender",         meta: 1, veces: 5, peso: 2 },
  { id: "sin-pantallas",   elemento: "fuego",  momento: "noche",  nombre: "Noche sin pantallas",     meta: 1, veces: 5, peso: 2 },
  { id: "respirar",        elemento: "fuego",  momento: "dia",    nombre: "Respirar",                meta: 1, veces: 7, peso: 1, opcional: true, guia: "respirar" },
  { id: "concentracion",   elemento: "fuego",  momento: "dia",    nombre: "Un rato de concentración", meta: 1, veces: 7, peso: 1, opcional: true },

  { id: "movilidad",       elemento: "tierra", momento: "dia",    nombre: "Movilidad",               meta: 1, veces: 7, peso: 1, opcional: true },
  { id: "paseo",           elemento: "tierra", momento: "dia",    nombre: "Paseo llano",             meta: 1, veces: 7, peso: 1, opcional: true }
];
