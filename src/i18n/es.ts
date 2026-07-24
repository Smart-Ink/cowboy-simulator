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
    eyebrow: "Bienvenido al turno",
    title: "Tu rancho ya está en marcha",
    introduction:
      "Aprende el circuito operativo en cinco movimientos. Podrás seguir jugando sin límites después del día 30.",
    start: "Entrar a Rancho La Frontera",
    steps: [
      [
        "01",
        "Controla el tiempo",
        "Pausa o acelera a 1×, 4× y 12× desde la barra superior.",
      ],
      [
        "02",
        "Selecciona una entidad",
        "Toca el mapa o usa las listas accesibles para abrir el inspector.",
      ],
      [
        "03",
        "Asigna una tarea",
        "Elige una persona disponible y deja que el tiempo complete el trabajo.",
      ],
      [
        "04",
        "Vigila recursos",
        "El capataz ordena alertas de agua, alimento, salud y equipo.",
      ],
      [
        "05",
        "Vende o expande",
        "Convierte buenas decisiones en efectivo, tierra e infraestructura.",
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
