"use client";

import { Text, useTexture } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { usePreferredV3AssetPath } from "@/src/assets/loaders/v3-assets";
import {
  SelectionRing,
  FRONTIER_COLORS,
} from "@/src/scene/effects/SceneEffects";
import type { WorldPoint } from "@/src/scene/types";

export function WorldFacade({
  runtimePath,
  assetId,
  position,
  worldSize,
  label,
  selected,
  fillRatio,
  opacity = 1,
  contactShadow = true,
  onSelect,
}: {
  runtimePath: string;
  assetId: string;
  position: WorldPoint;
  worldSize: readonly [number, number];
  label?: string;
  selected?: boolean;
  fillRatio?: number;
  opacity?: number;
  contactShadow?: boolean;
  onSelect?(): void;
}) {
  const preferredRuntimePath = usePreferredV3AssetPath(assetId, runtimePath);
  const texture = useTexture(preferredRuntimePath);
  const [width, height] = worldSize;
  const clampedFill =
    typeof fillRatio === "number"
      ? Math.max(0, Math.min(1, fillRatio))
      : undefined;
  return (
    <group
      position={[position.x, position.y, position.z]}
      userData={{ assetId, anchor: { x: 0.5, y: 1 }, fallback: true }}
      onClick={
        onSelect
          ? (event: ThreeEvent<MouseEvent>) => {
              event.stopPropagation();
              onSelect();
            }
          : undefined
      }
    >
      {onSelect ? (
        <mesh visible={false} position={[0, height * 0.42, 0]}>
          <boxGeometry
            args={[Math.max(0.8, width * 0.72), height * 0.84, 0.7]}
          />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      ) : null}
      <sprite
        center={[0.5, 0]}
        scale={[width, height, 1]}
        position={[0, 0.03, 0]}
      >
        <spriteMaterial
          map={texture}
          transparent
          opacity={opacity}
          alphaTest={0.08}
          depthTest
          depthWrite={opacity >= 0.99}
          toneMapped={false}
        />
      </sprite>
      {contactShadow ? (
        <mesh
          position={[0, 0.025, 0]}
          rotation={[-Math.PI / 2, 0, -0.48]}
          scale={[width * 0.32, width * 0.16, 1]}
          raycast={() => null}
          userData={{
            assetId: "shadow.structure-small",
            fallback: true,
            rendererOnly: true,
          }}
        >
          <circleGeometry args={[1, 24]} />
          <meshBasicMaterial
            color="#5a4734"
            transparent
            opacity={0.16}
            depthWrite={false}
          />
        </mesh>
      ) : null}
      {typeof clampedFill === "number" ? (
        <group position={[0, height * 0.82, 0.02]} raycast={() => null}>
          <mesh scale={[0.75, 0.08, 1]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial color={FRONTIER_COLORS.charcoal} />
          </mesh>
          <mesh
            position={[-0.35 + clampedFill * 0.35, 0, 0.01]}
            scale={[Math.max(0.02, clampedFill) * 0.7, 0.045, 1]}
          >
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              color={
                clampedFill < 0.25
                  ? FRONTIER_COLORS.danger
                  : FRONTIER_COLORS.turquoise
              }
            />
          </mesh>
        </group>
      ) : null}
      {selected ? (
        <SelectionRing radius={Math.max(0.62, width * 0.34)} />
      ) : null}
      {selected && label ? (
        <Text
          position={[0, height + 0.08, 0]}
          font="/assets/generated/inter-latin-600-normal.woff"
          fontSize={0.17}
          color={FRONTIER_COLORS.cream}
          outlineColor={FRONTIER_COLORS.charcoal}
          outlineWidth={0.025}
          anchorX="center"
          anchorY="bottom"
          raycast={() => null}
        >
          {label}
        </Text>
      ) : null}
    </group>
  );
}
