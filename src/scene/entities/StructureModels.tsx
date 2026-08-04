"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { V3_FACADE_PATHS } from "@/src/assets/fallbacks/v3-fallbacks";
import type { BuildableStructureType, Structure } from "@/src/domain/types";
import type {
  BuildPreview,
  SceneGate,
  SceneStructure,
  WorldPoint,
} from "@/src/scene/types";
import {
  FRONTIER_COLORS,
  StatusMarker,
} from "@/src/scene/effects/SceneEffects";
import { WorldFacade } from "@/src/scene/sprites/WorldFacade";
import { gateVisualVariant } from "@/src/scene/sprites/variants";

function Warehouse({ fillRatio }: { fillRatio: number }) {
  const sacks = Math.max(2, Math.round(fillRatio * 7));
  return (
    <group>
      <RoundedBox
        args={[1.55, 1.12, 1.45]}
        radius={0.12}
        smoothness={4}
        position={[0, 0.56, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={FRONTIER_COLORS.sage} roughness={0.72} />
      </RoundedBox>
      <mesh position={[0, 1.27, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[1.26, 0.48, 4]} />
        <meshStandardMaterial
          color={FRONTIER_COLORS.rust}
          roughness={0.68}
          metalness={0.12}
        />
      </mesh>
      <RoundedBox
        args={[0.54, 0.78, 0.06]}
        radius={0.06}
        smoothness={3}
        position={[0, 0.41, 0.75]}
      >
        <meshStandardMaterial
          color={FRONTIER_COLORS.leather}
          roughness={0.86}
        />
      </RoundedBox>
      <mesh position={[0.2, 0.42, 0.79]}>
        <sphereGeometry args={[0.035, 8, 6]} />
        <meshStandardMaterial
          color={FRONTIER_COLORS.brass}
          metalness={0.65}
          roughness={0.34}
        />
      </mesh>
      {Array.from({ length: sacks }, (_, index) => (
        <RoundedBox
          key={index}
          args={[0.28, 0.18, 0.2]}
          radius={0.06}
          smoothness={2}
          position={[
            -0.56 + (index % 3) * 0.31,
            0.1 + Math.floor(index / 3) * 0.17,
            0.86,
          ]}
          rotation={[0, (index % 2 ? -1 : 1) * 0.12, 0]}
          castShadow
        >
          <meshStandardMaterial
            color={index % 2 ? "#d7c28d" : "#b99b68"}
            roughness={0.96}
          />
        </RoundedBox>
      ))}
      <mesh position={[0, 0.86, 0.74]}>
        <boxGeometry args={[0.72, 0.18, 0.04]} />
        <meshStandardMaterial color={FRONTIER_COLORS.cream} roughness={0.6} />
      </mesh>
    </group>
  );
}

function WaterTank({ fillRatio }: { fillRatio: number }) {
  return (
    <group>
      {[-0.5, 0.5].flatMap((x) =>
        [-0.5, 0.5].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 0.42, z]} castShadow>
            <cylinderGeometry args={[0.055, 0.075, 0.84, 7]} />
            <meshStandardMaterial
              color={FRONTIER_COLORS.charcoal}
              roughness={0.7}
            />
          </mesh>
        )),
      )}
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.72, 0.78, 1.38, 20]} />
        <meshStandardMaterial
          color={FRONTIER_COLORS.steel}
          roughness={0.38}
          metalness={0.58}
        />
      </mesh>
      {[0.56, 1.08, 1.58].map((height) => (
        <mesh key={height} position={[0, height, 0]} castShadow>
          <torusGeometry args={[0.75, 0.035, 6, 24]} />
          <meshStandardMaterial
            color={FRONTIER_COLORS.charcoal}
            roughness={0.48}
            metalness={0.42}
          />
        </mesh>
      ))}
      <mesh
        position={[0.73, 0.75 + fillRatio * 0.58, 0]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <boxGeometry args={[0.06, 0.11, 0.05]} />
        <meshStandardMaterial
          color={
            fillRatio < 0.2
              ? FRONTIER_COLORS.danger
              : fillRatio < 0.45
                ? FRONTIER_COLORS.amber
                : FRONTIER_COLORS.turquoise
          }
          emissive={
            fillRatio < 0.2 ? FRONTIER_COLORS.danger : FRONTIER_COLORS.turquoise
          }
          emissiveIntensity={0.35}
        />
      </mesh>
      <mesh position={[0, 1.82, 0]}>
        <cylinderGeometry args={[0.5, 0.72, 0.28, 20]} />
        <meshStandardMaterial
          color={FRONTIER_COLORS.steel}
          roughness={0.42}
          metalness={0.54}
        />
      </mesh>
    </group>
  );
}

function Feeder({ fillRatio }: { fillRatio: number }) {
  return (
    <group>
      <RoundedBox
        args={[1.45, 0.38, 0.56]}
        radius={0.12}
        smoothness={4}
        position={[0, 0.28, 0]}
        castShadow
      >
        <meshStandardMaterial color="#8b6a43" roughness={0.84} />
      </RoundedBox>
      <RoundedBox
        args={[1.2, 0.1 + fillRatio * 0.22, 0.4]}
        radius={0.05}
        smoothness={2}
        position={[0, 0.48, 0]}
      >
        <meshStandardMaterial
          color="#d4af65"
          roughness={0.96}
          emissive={fillRatio < 0.15 ? FRONTIER_COLORS.amber : "#000000"}
          emissiveIntensity={0.2}
        />
      </RoundedBox>
      {[-0.52, 0.52].map((x) => (
        <mesh key={x} position={[x, 0.08, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.07, 0.32, 7]} />
          <meshStandardMaterial
            color={FRONTIER_COLORS.charcoal}
            roughness={0.7}
          />
        </mesh>
      ))}
    </group>
  );
}

function Trough({ fillRatio }: { fillRatio: number }) {
  const waterRef = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (waterRef.current)
      waterRef.current.rotation.y = Math.sin(clock.elapsedTime * 1.7) * 0.035;
  });
  return (
    <group>
      <RoundedBox
        args={[1.45, 0.44, 0.62]}
        radius={0.14}
        smoothness={5}
        position={[0, 0.28, 0]}
        castShadow
      >
        <meshStandardMaterial
          color={FRONTIER_COLORS.steel}
          roughness={0.38}
          metalness={0.6}
        />
      </RoundedBox>
      <group ref={waterRef}>
        <RoundedBox
          args={[1.22, 0.04, 0.42]}
          radius={0.08}
          smoothness={4}
          position={[0, 0.39 + fillRatio * 0.1, 0]}
        >
          <meshStandardMaterial
            color="#4aa6b5"
            roughness={0.2}
            metalness={0.12}
            transparent
            opacity={0.78}
          />
        </RoundedBox>
      </group>
      {[-0.48, 0.48].map((x) => (
        <mesh key={x} position={[x, 0.08, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.07, 0.32, 7]} />
          <meshStandardMaterial
            color={FRONTIER_COLORS.charcoal}
            roughness={0.7}
          />
        </mesh>
      ))}
    </group>
  );
}

function Alley({ chute = false }: { chute?: boolean }) {
  return (
    <group>
      {[-0.58, 0.58].flatMap((x) =>
        [-0.72, 0, 0.72].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 0.54, z]} castShadow>
            <cylinderGeometry args={[0.045, 0.06, 1.08, 7]} />
            <meshStandardMaterial
              color={FRONTIER_COLORS.steel}
              metalness={0.56}
              roughness={0.44}
            />
          </mesh>
        )),
      )}
      {[-0.58, 0.58].flatMap((x) =>
        [0.35, 0.72].map((height) => (
          <mesh
            key={`${x}-${height}`}
            position={[x, height, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
          >
            <cylinderGeometry args={[0.035, 0.035, 1.5, 7]} />
            <meshStandardMaterial
              color={FRONTIER_COLORS.steel}
              metalness={0.56}
              roughness={0.44}
            />
          </mesh>
        )),
      )}
      {chute ? (
        <>
          <RoundedBox
            args={[1.24, 0.82, 0.16]}
            radius={0.05}
            smoothness={3}
            position={[0, 0.48, 0.65]}
            castShadow
          >
            <meshStandardMaterial
              color={FRONTIER_COLORS.rust}
              roughness={0.65}
            />
          </RoundedBox>
          <mesh position={[0.44, 1, 0.55]} rotation={[0, 0, -0.3]}>
            <cylinderGeometry args={[0.035, 0.035, 0.68, 8]} />
            <meshStandardMaterial
              color={FRONTIER_COLORS.brass}
              metalness={0.5}
            />
          </mesh>
        </>
      ) : null}
    </group>
  );
}

function CorralExtension() {
  return (
    <group>
      {[-0.82, 0.82].map((x) => (
        <mesh key={x} position={[x, 0.5, 0]} castShadow>
          <cylinderGeometry args={[0.065, 0.085, 1, 7]} />
          <meshStandardMaterial
            color={FRONTIER_COLORS.leather}
            roughness={0.88}
          />
        </mesh>
      ))}
      {[0.34, 0.72].map((height) => (
        <RoundedBox
          key={height}
          args={[1.7, 0.09, 0.1]}
          radius={0.03}
          smoothness={2}
          position={[0, height, 0]}
          castShadow
        >
          <meshStandardMaterial
            color={FRONTIER_COLORS.leather}
            roughness={0.88}
          />
        </RoundedBox>
      ))}
    </group>
  );
}

function StructureShape({
  type,
  fillRatio,
}: {
  type: Structure["type"];
  fillRatio: number;
}) {
  if (type === "feed_warehouse") return <Warehouse fillRatio={fillRatio} />;
  if (type === "water_tank") return <WaterTank fillRatio={fillRatio} />;
  if (type === "feeder") return <Feeder fillRatio={fillRatio} />;
  if (type === "trough") return <Trough fillRatio={fillRatio} />;
  if (type === "squeeze_chute") return <Alley chute />;
  if (type === "cattle_alley") return <Alley />;
  return <CorralExtension />;
}

export function StructureEntity({
  structure,
  onSelect,
}: {
  structure: SceneStructure;
  onSelect(): void;
}) {
  const worldSize: Record<SceneStructure["type"], readonly [number, number]> = {
    feed_warehouse: [3.8, 3.25],
    water_tank: [2.6, 3],
    feeder: [2.5, 1.75],
    trough: [2.4, 1.7],
    squeeze_chute: [2.45, 2.45],
    cattle_alley: [2.5, 2.4],
    corral_extension: [2.7, 2.35],
  };
  return (
    <>
      <WorldFacade
        runtimePath={V3_FACADE_PATHS[structure.type]}
        assetId={`structure.${structure.type}.fallback`}
        position={structure.position}
        worldSize={worldSize[structure.type]}
        label={structure.name}
        selected={structure.selected}
        fillRatio={
          ["feeder", "trough", "water_tank", "feed_warehouse"].includes(
            structure.type,
          )
            ? structure.fillRatio
            : undefined
        }
        onSelect={onSelect}
      />
      {structure.condition < 50 ? (
        <StatusMarker position={structure.position} label="!" tone="alert" />
      ) : null}
    </>
  );
}

export function GateEntity({
  gate,
  onSelect,
}: {
  gate: SceneGate;
  onSelect(): void;
}) {
  const variant = gateVisualVariant(gate);
  return (
    <>
      <WorldFacade
        runtimePath={V3_FACADE_PATHS[`gate-${variant}`]}
        assetId={`structure.gate-${variant}.fallback`}
        position={gate.position}
        worldSize={[2.2, 2.1]}
        label={gate.name}
        selected={gate.selected}
        onSelect={onSelect}
      />
      {!gate.isOpen || gate.condition < 45 ? (
        <StatusMarker
          position={gate.position}
          label={gate.condition < 45 ? "!" : "X"}
          tone={gate.condition < 45 ? "alert" : "task"}
        />
      ) : null}
    </>
  );
}

function previewStructureType(
  type: Exclude<BuildableStructureType, "gate">,
): Structure["type"] {
  if (type === "feed_storage") return "feed_warehouse";
  return type;
}

export function BuildGhost({
  preview,
  position,
}: {
  preview: BuildPreview;
  position: WorldPoint;
}) {
  if (!preview.active || !preview.logical) return null;
  const color = preview.valid
    ? FRONTIER_COLORS.success
    : FRONTIER_COLORS.danger;
  const facadeType =
    preview.type === "gate"
      ? "gate-closed"
      : previewStructureType(preview.type);
  const facadeSize: Record<string, readonly [number, number]> = {
    feeder: [2.5, 1.75],
    trough: [2.4, 1.7],
    corral_extension: [2.7, 2.35],
    water_tank: [2.6, 3],
    feed_warehouse: [3.8, 3.25],
    "gate-closed": [2.2, 2.1],
  };
  return (
    <>
      <WorldFacade
        runtimePath={V3_FACADE_PATHS[facadeType]}
        assetId={`structure.${facadeType}.fallback`}
        position={{ ...position, y: position.y + 0.08 }}
        worldSize={facadeSize[facadeType]}
        opacity={0.78}
        contactShadow={false}
      />
      <group
        position={[position.x, position.y + 0.05, position.z]}
        rotation={[0, preview.rotation * (Math.PI / 2), 0]}
        raycast={() => null}
      >
        <group scale={0.55}>
          {preview.type === "gate" ? (
            <CorralExtension />
          ) : (
            <StructureShape
              type={previewStructureType(preview.type)}
              fillRatio={0.5}
            />
          )}
        </group>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.86, 1.86]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.34}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, 0.5, 0]} scale={[1.05, 1.05, 1.05]}>
          <boxGeometry args={[1.8, 1.12, 1.8]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.12}
            wireframe
            depthWrite={false}
          />
        </mesh>
      </group>
    </>
  );
}
