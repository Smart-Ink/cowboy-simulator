import type { SceneParcel } from "@/src/scene/types";
import { stableUnit } from "@/src/scene/navigation/grid";

export const V31_ENVIRONMENT_ASSET_IDS = [
  "texture.ranch-dirt.base",
  "texture.ranch-dirt.variant-01",
  "texture.ranch-dirt.variant-02",
  "texture.compacted-path",
  "texture.dry-grass-transition",
  "texture.corral-worn-ground",
  "texture.trough-mud",
  "decal.tire-tracks",
  "decal.hoof-marks",
  "decal.dry-grass-small",
  "parcel.owned.normal",
  "parcel.purchasable.normal",
  "parcel.unavailable.normal",
  "parcel.hover",
  "parcel.selected",
  "build.footprint.valid",
  "build.footprint.invalid",
  "shadow.worker",
  "shadow.cattle",
  "shadow.vehicle",
  "shadow.structure-small",
] as const;

export type ParcelMaterialState =
  "owned-01" | "owned-02" | "owned-03" | "purchasable" | "unavailable";

export function parcelMaterialState(
  parcel: Pick<SceneParcel, "id" | "owned" | "purchasable">,
): ParcelMaterialState {
  if (!parcel.owned) return parcel.purchasable ? "purchasable" : "unavailable";
  const variation = stableUnit(parcel.id, 47);
  if (variation < 0.34) return "owned-01";
  if (variation < 0.67) return "owned-02";
  return "owned-03";
}

export function parcelMaterialColor(state: ParcelMaterialState): string {
  const colors: Record<ParcelMaterialState, string> = {
    "owned-01": "#b69b68",
    "owned-02": "#bba06b",
    "owned-03": "#b39a67",
    purchasable: "#a59a72",
    unavailable: "#958e74",
  };
  return colors[state];
}

export const V31_ENVIRONMENT_FALLBACKS = Object.fromEntries(
  V31_ENVIRONMENT_ASSET_IDS.map((assetId) => [
    assetId,
    {
      assetId,
      source: "fallback" as const,
      runtime: "procedural-shared-material",
      rendererOnly: true,
    },
  ]),
);
