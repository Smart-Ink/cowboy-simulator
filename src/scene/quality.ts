import type { QualityTier } from "@/src/domain/types";

export interface QualityConfig {
  resolved: "high" | "medium" | "low";
  dpr: [number, number];
  shadows: boolean;
  shadowSize: number;
  vegetation: "high" | "medium" | "low";
  particles: "high" | "medium" | "low";
  antialias: boolean;
}

export function resolveQualityTier(
  requested: QualityTier,
  input: { width: number; deviceMemory?: number; hardwareConcurrency?: number },
): "high" | "medium" | "low" {
  if (requested !== "auto") return requested;
  const memory = input.deviceMemory ?? 4;
  const cores = input.hardwareConcurrency ?? 4;
  if (input.width <= 480 || memory <= 3 || cores <= 4) return "low";
  if (input.width <= 1_024 || memory <= 6 || cores <= 6) return "medium";
  return "high";
}

export function qualityConfig(
  requested: QualityTier,
  input: { width: number; deviceMemory?: number; hardwareConcurrency?: number },
): QualityConfig {
  const resolved = resolveQualityTier(requested, input);
  if (resolved === "high") {
    return {
      resolved,
      dpr: [1, 1.75],
      shadows: true,
      shadowSize: 1_024,
      vegetation: "high",
      particles: "high",
      antialias: true,
    };
  }
  if (resolved === "medium") {
    return {
      resolved,
      dpr: [0.85, 1.25],
      shadows: true,
      shadowSize: 512,
      vegetation: "medium",
      particles: "medium",
      antialias: true,
    };
  }
  return {
    resolved,
    dpr: [0.7, 1],
    shadows: false,
    shadowSize: 256,
    vegetation: "low",
    particles: "low",
    antialias: false,
  };
}
