import type { RouteKey } from "@/src/domain/types";

export const es = {
  appName: "Cowboy Simulator",
  views: {
    ranch: {
      eyebrow: "Centro de operaciones",
      title: "Pulso del rancho",
      description:
        "Supervisa el terreno, toma decisiones y mantén el hato en movimiento.",
    },
    cattle: {
      eyebrow: "Hato individual",
      title: "Ganado",
      description:
        "Busca, filtra y actúa sobre cada animal sin perder su historia.",
    },
    resources: {
      eyebrow: "Inventario y autonomía",
      title: "Recursos",
      description: "Compra, proyecta y revisa cada movimiento del inventario.",
    },
    tasks: {
      eyebrow: "Cola operativa",
      title: "Tareas",
      description:
        "Asigna responsables, resuelve bloqueos y revisa resultados.",
    },
    workers: {
      eyebrow: "Equipo humano",
      title: "Personal",
      description:
        "Revisa disponibilidad, energía, experiencia, salarios y habilidades.",
    },
    equipment: {
      eyebrow: "Flota operativa",
      title: "Maquinaria",
      description:
        "Controla combustible, condición, horas y servicios preventivos.",
    },
    finances: {
      eyebrow: "Flujo y patrimonio",
      title: "Finanzas",
      description:
        "Sigue el efectivo, el margen, el valor del hato y cada movimiento.",
    },
    scenarios: {
      eyebrow: "Sandbox guiado",
      title: "Primeros 30 días",
      description:
        "Una ruta operativa que enseña el rancho sin limitar el juego abierto.",
    },
    settings: {
      eyebrow: "Preferencias y seguridad",
      title: "Configuración",
      description:
        "Controla el modo de datos, la persistencia y los parámetros seguros.",
    },
  },
  onboarding: {
    eyebrow: "Modern Frontier Miniature",
    title: "Tu rancho ahora vive en 3D",
    introduction:
      "Recorre el nuevo diorama isométrico en ocho pasos breves. Puedes cerrar esta guía y repetirla desde Configuración.",
    start: "Entrar a Rancho La Frontera",
    steps: [
      [
        "01",
        "Mueve la cámara",
        "Arrastra para desplazar, usa la rueda o un gesto para acercar y gira en pasos de 90°.",
      ],
      [
        "02",
        "Selecciona una entidad",
        "Toca ganado, personal, estructuras, puertas, maquinaria o parcelas para abrir el inspector.",
      ],
      [
        "03",
        "Usa el muelle contextual",
        "Las acciones principales aparecen en la parte inferior según la entidad seleccionada.",
      ],
      [
        "04",
        "Asigna personal",
        "Crea una tarea, elige una persona disponible y observa su recorrido hasta el objetivo.",
      ],
      [
        "05",
        "Observa el trabajo",
        "Las animaciones siguen el progreso autoritativo; solo la simulación decide cuándo termina.",
      ],
      [
        "06",
        "Construye",
        "Abre Construir, elige una parcela, revisa la huella 3D y confirma el costo real.",
      ],
      [
        "07",
        "Abre la gestión",
        "La barra lateral lleva a ganado, recursos, tareas, personal, maquinaria y finanzas.",
      ],
      [
        "08",
        "Lee alertas y tiempo",
        "El capataz prioriza riesgos y los controles superiores pausan o aceleran la simulación.",
      ],
    ],
  },
  nav: {
    ranch: "Rancho",
    cattle: "Ganado",
    resources: "Recursos",
    tasks: "Tareas",
    workers: "Personal",
    equipment: "Maquinaria",
    finances: "Finanzas",
    scenarios: "Escenarios",
    settings: "Configuración",
  } satisfies Record<RouteKey, string>,
  status: {
    queued: "En cola",
    assigned: "Asignada",
    in_progress: "En curso",
    blocked: "Bloqueada",
    completed: "Completada",
    failed: "Fallida",
    cancelled: "Cancelada",
  },
  mode: {
    simulation: "Simulación",
    real: "Datos reales",
  },
  common: {
    cash: "Efectivo",
    water: "Agua",
    feed: "Forraje",
    alerts: "Alertas",
    cattle: "Cabezas",
    diesel: "Diésel",
    gasoline: "Gasolina",
    day: "Día",
    save: "Guardar",
    cancel: "Cancelar",
    confirm: "Confirmar",
    inspect: "Inspeccionar",
    assign: "Asignar",
    buy: "Comprar",
    sell: "Vender",
    close: "Cerrar",
  },
} as const;
