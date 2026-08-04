export type FillVisualBand = "empty" | "low" | "medium" | "high" | "full";
export type GateVisualVariant = "open" | "closed" | "damaged" | "repaired";

export function fillVisualBand(fillRatio: number): FillVisualBand {
  const ratio = Math.max(0, Math.min(1, fillRatio));
  if (ratio <= 0.01) return "empty";
  if (ratio < 0.25) return "low";
  if (ratio < 0.6) return "medium";
  if (ratio < 0.95) return "high";
  return "full";
}

export function gateVisualVariant(gate: {
  isOpen: boolean;
  condition: number;
}): GateVisualVariant {
  if (gate.condition < 45) return "damaged";
  if (gate.isOpen) return "open";
  if (gate.condition >= 95) return "repaired";
  return "closed";
}
