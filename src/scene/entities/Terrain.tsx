"use client";

import { Instance, Instances, RoundedBox, Text } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { useMemo } from "react";
import type {
  SceneCorralSign,
  SceneFence,
  SceneParcel,
} from "@/src/scene/types";
import {
  logicalToWorld,
  stableUnit,
  WORLD_CELL_SIZE,
} from "@/src/scene/navigation/grid";
import {
  FRONTIER_COLORS,
  SelectionRing,
} from "@/src/scene/effects/SceneEffects";

function stopAndSelect(event: ThreeEvent<MouseEvent>, callback: () => void) {
  event.stopPropagation();
  callback();
}

export function ParcelTerrain({
  parcels,
  onSelect,
}: {
  parcels: SceneParcel[];
  onSelect(id: string): void;
}) {
  return (
    <>
      {parcels.map((parcel) => (
        <group
          key={parcel.id}
          position={[parcel.position.x, parcel.position.y, parcel.position.z]}
        >
          <RoundedBox
            args={[WORLD_CELL_SIZE - 0.04, 0.12, WORLD_CELL_SIZE - 0.04]}
            radius={0.12}
            smoothness={3}
            receiveShadow
            onClick={(event) => stopAndSelect(event, () => onSelect(parcel.id))}
            onPointerOver={(event) => {
              event.stopPropagation();
              document.body.dataset.worldHover = "true";
            }}
            onPointerOut={() => {
              delete document.body.dataset.worldHover;
            }}
          >
            <meshStandardMaterial
              color={
                parcel.selected
                  ? FRONTIER_COLORS.brass
                  : parcel.owned
                    ? stableUnit(parcel.id) > 0.5
                      ? "#9d8f62"
                      : "#a99c6a"
                    : parcel.purchasable
                      ? "#6d725e"
                      : "#55574f"
              }
              roughness={0.9}
              metalness={0.02}
              transparent={!parcel.owned}
              opacity={parcel.owned ? 1 : parcel.purchasable ? 0.76 : 0.48}
            />
          </RoundedBox>
          {parcel.owned ? (
            <mesh
              position={[0.3, 0.07, -0.2]}
              rotation={[-Math.PI / 2, 0, stableUnit(parcel.id, 9) * 2]}
              raycast={() => null}
            >
              <circleGeometry args={[0.52, 16]} />
              <meshStandardMaterial
                color="#8f744f"
                transparent
                opacity={0.26}
                depthWrite={false}
              />
            </mesh>
          ) : null}
          {parcel.selected ? <SelectionRing radius={0.88} /> : null}
        </group>
      ))}
    </>
  );
}

function offsetAlong(
  fence: SceneFence,
  offset: number,
): [number, number, number] {
  if (fence.rotationY === 0) {
    return [fence.position.x + offset, fence.position.y, fence.position.z];
  }
  return [fence.position.x, fence.position.y, fence.position.z + offset];
}

function FenceMaterialInstances({
  fences,
  color,
  metalness,
}: {
  fences: SceneFence[];
  color: string;
  metalness: number;
}) {
  if (fences.length === 0) return null;
  return (
    <>
      <Instances limit={fences.length * 2} castShadow receiveShadow>
        <cylinderGeometry args={[0.07, 0.09, 0.92, 7]} />
        <meshStandardMaterial
          color={color}
          roughness={metalness ? 0.54 : 0.84}
          metalness={metalness}
        />
        {fences.flatMap((fence) =>
          [-0.82, 0.82].map((offset) => {
            const position = offsetAlong(fence, offset);
            return (
              <Instance
                key={`${fence.id}-post-${offset}`}
                position={[position[0], 0.43, position[2]]}
                rotation={[0, fence.rotationY, 0]}
              />
            );
          }),
        )}
      </Instances>
      <Instances limit={fences.length * 2} castShadow receiveShadow>
        <boxGeometry args={[1.76, 0.09, 0.08]} />
        <meshStandardMaterial
          color={color}
          roughness={metalness ? 0.54 : 0.82}
          metalness={metalness}
        />
        {fences.flatMap((fence) =>
          [0.38, 0.73].map((height) => (
            <Instance
              key={`${fence.id}-rail-${height}`}
              position={[fence.position.x, height, fence.position.z]}
              rotation={[0, fence.rotationY, 0]}
            />
          )),
        )}
      </Instances>
    </>
  );
}

export function FenceInstances({ fences }: { fences: SceneFence[] }) {
  const wood = fences.filter((fence) => fence.material === "wood");
  const metal = fences.filter((fence) => fence.material === "metal");
  return (
    <group>
      <FenceMaterialInstances
        fences={wood}
        color={FRONTIER_COLORS.leather}
        metalness={0.02}
      />
      <FenceMaterialInstances
        fences={metal}
        color={FRONTIER_COLORS.steel}
        metalness={0.52}
      />
    </group>
  );
}

export function RanchVegetation({
  parcels,
  quality,
}: {
  parcels: SceneParcel[];
  quality: "high" | "medium" | "low";
}) {
  const density = quality === "high" ? 3 : quality === "medium" ? 2 : 1;
  const patches = useMemo(
    () =>
      parcels
        .filter((parcel) => parcel.owned)
        .flatMap((parcel) =>
          Array.from({ length: density }, (_, index) => {
            const x = (stableUnit(parcel.id, index * 13) - 0.5) * 1.5;
            const z = (stableUnit(parcel.id, index * 31 + 7) - 0.5) * 1.5;
            return {
              id: `${parcel.id}-grass-${index}`,
              x: parcel.position.x + x,
              z: parcel.position.z + z,
              scale: 0.7 + stableUnit(parcel.id, index * 47) * 0.6,
            };
          }),
        ),
    [density, parcels],
  );
  return (
    <Instances limit={patches.length} raycast={() => null}>
      <coneGeometry args={[0.09, 0.34, 5]} />
      <meshStandardMaterial color="#7f875b" roughness={0.92} />
      {patches.map((patch) => (
        <Instance
          key={patch.id}
          position={[patch.x, 0.16, patch.z]}
          scale={patch.scale}
          rotation={[0, patch.scale * 1.7, 0]}
        />
      ))}
    </Instances>
  );
}

export function CorralSigns({ signs }: { signs: SceneCorralSign[] }) {
  return (
    <>
      {signs.map((sign) => (
        <group
          key={sign.id}
          position={[sign.position.x, sign.position.y, sign.position.z]}
          rotation={[0, Math.PI / 4, 0]}
        >
          <mesh position={[-0.52, 0.48, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.045, 0.95, 6]} />
            <meshStandardMaterial
              color={FRONTIER_COLORS.leather}
              roughness={0.88}
            />
          </mesh>
          <mesh position={[0.52, 0.48, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.045, 0.95, 6]} />
            <meshStandardMaterial
              color={FRONTIER_COLORS.leather}
              roughness={0.88}
            />
          </mesh>
          <RoundedBox
            args={[1.2, 0.42, 0.08]}
            radius={0.05}
            smoothness={2}
            position={[0, 0.74, 0]}
            castShadow
          >
            <meshStandardMaterial
              color={FRONTIER_COLORS.denim}
              roughness={0.68}
              metalness={0.08}
            />
          </RoundedBox>
          <Text
            position={[0, 0.74, 0.046]}
            font="/assets/generated/inter-latin-600-normal.woff"
            fontSize={0.13}
            color={FRONTIER_COLORS.cream}
            anchorX="center"
            anchorY="middle"
            raycast={() => null}
          >
            {sign.name.replace("Corral ", "")}
          </Text>
        </group>
      ))}
    </>
  );
}

export function RanchProps() {
  const storage = logicalToWorld({ x: 1.55, y: 1.3 }, 0.02);
  const service = logicalToWorld({ x: 2.75, y: 1.5 }, 0.02);
  return (
    <group raycast={() => null}>
      <group position={[storage.x, storage.y, storage.z]}>
        {[-0.36, 0, 0.36].map((x, index) => (
          <mesh
            key={`bale-${x}`}
            position={[x, index === 1 ? 0.33 : 0.27, 0]}
            rotation={[Math.PI / 2, 0, index * 0.13]}
            castShadow
          >
            <cylinderGeometry args={[0.27, 0.27, 0.48, 14]} />
            <meshStandardMaterial color="#c79b4d" roughness={0.96} />
          </mesh>
        ))}
        {[-0.28, 0.22].map((x, index) => (
          <RoundedBox
            key={`sack-${x}`}
            args={[0.3, 0.48, 0.2]}
            radius={0.08}
            smoothness={3}
            position={[x, 0.27, 0.53 + index * 0.04]}
            rotation={[0.08, index ? 0.16 : -0.12, index ? 0.1 : -0.08]}
            castShadow
          >
            <meshStandardMaterial
              color={index ? FRONTIER_COLORS.cream : FRONTIER_COLORS.sage}
              roughness={0.94}
            />
          </RoundedBox>
        ))}
      </group>
      <group position={[service.x, service.y, service.z]}>
        {[-0.28, 0.28].map((x, index) => (
          <group key={`fuel-${x}`} position={[x, 0.35, -0.38]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.2, 0.2, 0.68, 14]} />
              <meshStandardMaterial
                color={index ? FRONTIER_COLORS.rust : FRONTIER_COLORS.denim}
                metalness={0.38}
                roughness={0.55}
              />
            </mesh>
            <mesh position={[0, 0.33, 0]}>
              <torusGeometry args={[0.13, 0.018, 6, 16]} />
              <meshStandardMaterial color={FRONTIER_COLORS.steel} />
            </mesh>
          </group>
        ))}
        <RoundedBox
          args={[0.62, 0.38, 0.46]}
          radius={0.04}
          smoothness={2}
          position={[-0.22, 0.21, 0.38]}
          castShadow
        >
          <meshStandardMaterial color="#6e4b35" roughness={0.88} />
        </RoundedBox>
        <RoundedBox
          args={[0.46, 0.32, 0.38]}
          radius={0.04}
          smoothness={2}
          position={[0.38, 0.18, 0.42]}
          castShadow
        >
          <meshStandardMaterial
            color={FRONTIER_COLORS.turquoise}
            roughness={0.68}
          />
        </RoundedBox>
        <group position={[0.62, 0.66, -0.2]} rotation={[0, 0, -0.45]}>
          <mesh>
            <cylinderGeometry args={[0.025, 0.032, 0.7, 7]} />
            <meshStandardMaterial
              color={FRONTIER_COLORS.steel}
              metalness={0.7}
              roughness={0.32}
            />
          </mesh>
          <mesh position={[0, 0.34, 0]}>
            <boxGeometry args={[0.19, 0.08, 0.09]} />
            <meshStandardMaterial color={FRONTIER_COLORS.brass} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
