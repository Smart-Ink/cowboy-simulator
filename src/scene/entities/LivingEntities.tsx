"use client";

import type {
  SceneAnimal,
  SceneEquipment,
  SceneWorker,
} from "@/src/scene/types";
import {
  V3_CATTLE_ATLASES,
  V3_VEHICLE_ATLASES,
  V3_WORKER_ATLASES,
} from "@/src/assets/fallbacks/v3-fallbacks";
import { StatusMarker } from "@/src/scene/effects/SceneEffects";
import { stableUnit } from "@/src/scene/navigation/grid";
import {
  cattleClipForState,
  cattleSpriteKind,
  vehicleClip,
  workerClipForPresentation,
} from "@/src/scene/sprites/runtime";
import { WorldSprite } from "@/src/scene/sprites/WorldSprite";

interface SpriteEntityRuntimeProps {
  cameraRotation: 0 | 1 | 2 | 3;
  paused: boolean;
  reducedMotion: boolean;
  quality: "high" | "medium" | "low";
}

export function CattleEntity({
  animal,
  onSelect,
  ...runtime
}: {
  animal: SceneAnimal;
  onSelect(): void;
} & SpriteEntityRuntimeProps) {
  const kind = cattleSpriteKind(animal.stage, animal.sex);
  const descriptor = V3_CATTLE_ATLASES[kind];
  return (
    <>
      <WorldSprite
        descriptor={descriptor}
        neutralAssetId={`cattle.${kind}.seed.neutral`}
        clip={cattleClipForState(animal.visualState)}
        position={animal.position}
        cameraRotation={runtime.cameraRotation}
        paused={runtime.paused}
        reducedMotion={runtime.reducedMotion}
        quality={runtime.quality}
        phase={stableUnit(animal.id, 101) * 2}
        label={animal.name}
        selected={animal.selected}
        onSelect={onSelect}
      />
      {animal.saleReady ? (
        <StatusMarker position={animal.position} label="$" tone="sale" />
      ) : null}
      {animal.health < 55 || animal.stress > 70 ? (
        <StatusMarker position={animal.position} label="!" tone="alert" />
      ) : null}
    </>
  );
}

export function WorkerEntity({
  worker,
  onSelect,
  ...runtime
}: {
  worker: SceneWorker;
  onSelect(): void;
} & SpriteEntityRuntimeProps) {
  const descriptor = V3_WORKER_ATLASES[worker.role];
  return (
    <>
      <WorldSprite
        descriptor={descriptor}
        neutralAssetId={
          worker.role === "foreman"
            ? "worker.capataz.seed.neutral"
            : "worker.mano-derecha.seed.neutral"
        }
        clip={workerClipForPresentation(
          worker.visualState,
          worker.taskType,
          worker.energy,
        )}
        position={worker.position}
        cameraRotation={runtime.cameraRotation}
        paused={runtime.paused}
        reducedMotion={runtime.reducedMotion}
        quality={runtime.quality}
        phase={stableUnit(worker.id, 201) * 2}
        label={worker.name}
        selected={worker.selected}
        onSelect={onSelect}
      />
      {worker.visualState === "blocked" || worker.energy < 25 ? (
        <StatusMarker position={worker.position} label="!" tone="alert" />
      ) : worker.taskId ? (
        <StatusMarker position={worker.position} label="OK" tone="task" />
      ) : null}
    </>
  );
}

export function VehicleEntity({
  equipment,
  onSelect,
  ...runtime
}: {
  equipment: SceneEquipment;
  onSelect(): void;
} & SpriteEntityRuntimeProps) {
  const descriptor = V3_VEHICLE_ATLASES[equipment.kind];
  return (
    <>
      <WorldSprite
        descriptor={descriptor}
        clip={vehicleClip(equipment.moving)}
        position={equipment.position}
        cameraRotation={runtime.cameraRotation}
        paused={runtime.paused}
        reducedMotion={runtime.reducedMotion}
        quality={runtime.quality}
        phase={stableUnit(equipment.id, 301) * 2}
        label={equipment.name}
        selected={equipment.selected}
        onSelect={onSelect}
      />
      {equipment.fuelLevel < 25 || equipment.condition < 45 ? (
        <StatusMarker position={equipment.position} label="!" tone="alert" />
      ) : null}
    </>
  );
}
