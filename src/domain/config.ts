import type { AnimalStage, ResourceType } from "./types";

export const SIMULATION_CONFIG = {
  startCash: 250_000,
  startTime: "2026-03-01T06:00:00.000Z",
  gestationDays: 283,
  conceptionProbability: 0.02,
  sixHourMinutes: 360,
  dayMinutes: 1_440,
  mapColumns: 12,
  mapRows: 10,
  feedRequirementsKg: {
    calf: 4,
    young: 8,
    adult: 12,
  },
  waterRequirementsL: {
    calf: 20,
    young: 35,
    adult: 50,
  },
  defaultRation: {
    corn: 0.35,
    alfalfa: 0.4,
    straw: 0.25,
  },
  saleWeightKg: { min: 180, max: 260 },
  marketPricePerKg: {
    becerra: 67,
    becerro: 71,
    vaquilla: 59,
    torete: 63,
    vaca: 48,
    toro: 52,
  } satisfies Record<AnimalStage, number>,
  buildCosts: {
    feeder: 8_500,
    trough: 11_000,
    gate: 6_500,
    corral_extension: 22_000,
    water_tank: 35_000,
    feed_storage: 28_000,
  },
  taskDurationsMinutes: {
    feed_corral: 90,
    fill_trough: 60,
    buy_feed: 120,
    move_cattle: 150,
    inspect_animal: 45,
    vaccinate: 50,
    medicate: 50,
    attach_tag: 35,
    pregnancy_check: 60,
    repair_gate: 180,
    maintain_tractor: 240,
    sell_animal: 120,
  },
  taskCosts: {
    feed_corral: 0,
    fill_trough: 0,
    buy_feed: 0,
    move_cattle: 0,
    inspect_animal: 0,
    vaccinate: 0,
    medicate: 0,
    attach_tag: 180,
    pregnancy_check: 350,
    repair_gate: 1_500,
    maintain_tractor: 4_200,
    sell_animal: 0,
  },
} as const;

export const RESOURCE_LABELS: Record<ResourceType, string> = {
  corn: "Maíz",
  alfalfa: "Alfalfa",
  straw: "Paja",
  water: "Agua",
  vaccines: "Vacunas",
  medicine: "Medicamento",
  diesel: "Diésel",
  gasoline: "Gasolina",
  electricity: "Electricidad",
};

export function ageBand(ageDays: number): "calf" | "young" | "adult" {
  if (ageDays < 240) return "calf";
  if (ageDays < 600) return "young";
  return "adult";
}

export function stageFor(ageDays: number, sex: "female" | "male"): AnimalStage {
  const band = ageBand(ageDays);
  if (sex === "female") {
    return band === "calf" ? "becerra" : band === "young" ? "vaquilla" : "vaca";
  }
  return band === "calf" ? "becerro" : band === "young" ? "torete" : "toro";
}
