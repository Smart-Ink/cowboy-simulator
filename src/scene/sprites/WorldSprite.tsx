"use client";

import { Text, useTexture } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  LinearFilter,
  MathUtils,
  SRGBColorSpace,
  type Group,
  type Sprite,
  type SpriteMaterial,
  type Texture,
  Vector3,
} from "three";
import { usePreferredV3AssetPath } from "@/src/assets/loaders/v3-assets";
import type { WorldPoint } from "@/src/scene/types";
import type {
  SpriteAtlasDescriptor,
  SpriteDirection,
} from "@/src/scene/sprites/runtime";
import {
  animationFrame,
  direction4,
  distanceAnimationThrottle,
  rotateDirectionForCamera,
} from "@/src/scene/sprites/runtime";
import {
  FRONTIER_COLORS,
  SelectionRing,
} from "@/src/scene/effects/SceneEffects";

export function WorldSprite({
  descriptor,
  neutralAssetId,
  clip,
  position,
  cameraRotation,
  paused,
  reducedMotion,
  quality,
  phase = 0,
  label,
  selected = false,
  onSelect,
}: {
  descriptor: SpriteAtlasDescriptor;
  neutralAssetId?: string;
  clip: string;
  position: WorldPoint;
  cameraRotation: 0 | 1 | 2 | 3;
  paused: boolean;
  reducedMotion: boolean;
  quality: "high" | "medium" | "low";
  phase?: number;
  label?: string;
  selected?: boolean;
  onSelect(): void;
}) {
  const runtimePath = usePreferredV3AssetPath(
    descriptor.assetId,
    descriptor.runtimePath,
  );
  const neutralRuntimePath = usePreferredV3AssetPath(
    neutralAssetId ?? descriptor.assetId,
    descriptor.runtimePath,
  );
  const sourceTexture = useTexture(runtimePath);
  const neutralSourceTexture = useTexture(neutralRuntimePath);
  const texture = useMemo(() => {
    const clone = sourceTexture.clone();
    clone.colorSpace = SRGBColorSpace;
    clone.magFilter = LinearFilter;
    clone.repeat.set(1 / descriptor.columns, 1 / descriptor.rows);
    clone.needsUpdate = true;
    return clone;
  }, [descriptor.columns, descriptor.rows, sourceTexture]);
  const neutralTexture = useMemo(() => {
    const clone = neutralSourceTexture.clone();
    clone.colorSpace = SRGBColorSpace;
    clone.magFilter = LinearFilter;
    clone.repeat.set(1, 1);
    clone.offset.set(0, 0);
    clone.needsUpdate = true;
    return clone;
  }, [neutralSourceTexture]);
  const root = useRef<Group>(null);
  const sprite = useRef<Sprite>(null);
  const material = useRef<SpriteMaterial>(null);
  const previousTarget = useRef(
    new Vector3(position.x, position.y, position.z),
  );
  const direction = useRef<SpriteDirection>("se");
  const frameElapsed = useRef(phase);
  const lastFrameKey = useRef("");

  useEffect(
    () => () => {
      texture.dispose();
      neutralTexture.dispose();
    },
    [neutralTexture, texture],
  );

  useFrame(({ camera }, delta) => {
    const group = root.current;
    if (!group) return;
    const dx = position.x - previousTarget.current.x;
    const dz = position.z - previousTarget.current.z;
    direction.current = direction4(dx, dz, direction.current, 0.006);
    previousTarget.current.set(position.x, position.y, position.z);
    group.position.x = MathUtils.damp(group.position.x, position.x, 6, delta);
    group.position.y = MathUtils.damp(group.position.y, position.y, 6, delta);
    group.position.z = MathUtils.damp(group.position.z, position.z, 6, delta);

    const resolvedDirection = rotateDirectionForCamera(
      direction.current,
      cameraRotation,
    );
    const currentClip =
      descriptor.clips[clip] ??
      descriptor.clips.idle ??
      Object.values(descriptor.clips)[0];
    if (!currentClip) return;
    const useApprovedNeutral =
      Boolean(neutralAssetId) &&
      neutralRuntimePath !== descriptor.runtimePath &&
      currentClip.name === "idle";
    const activeTexture = useApprovedNeutral ? neutralTexture : texture;
    if (material.current && material.current.map !== activeTexture) {
      material.current.map = activeTexture;
      material.current.needsUpdate = true;
      lastFrameKey.current = "";
    }
    if (useApprovedNeutral) return;
    if (!paused && !document.hidden) frameElapsed.current += delta;
    const distance = camera.position.distanceTo(group.position);
    const throttle = distanceAnimationThrottle(distance, quality);
    const frame = animationFrame(currentClip, frameElapsed.current, {
      paused,
      reducedMotion,
      distanceThrottle: throttle,
    });
    const row = descriptor.rowFor(currentClip.name, resolvedDirection);
    const key = `${frame}:${row}`;
    if (key !== lastFrameKey.current) {
      texture.offset.set(
        descriptor.columnFor(frame, resolvedDirection) / descriptor.columns,
        1 - (row + 1) / descriptor.rows,
      );
      lastFrameKey.current = key;
    }
  });

  const [width, height] = descriptor.worldSize;
  const shadowAssetId = descriptor.assetId.startsWith("worker.")
    ? "shadow.worker"
    : descriptor.assetId.startsWith("cattle.")
      ? "shadow.cattle"
      : "shadow.vehicle";
  const initialClip =
    descriptor.clips[clip] ??
    descriptor.clips.idle ??
    Object.values(descriptor.clips)[0];
  const initialUsesApprovedNeutral =
    Boolean(neutralAssetId) &&
    neutralRuntimePath !== descriptor.runtimePath &&
    initialClip?.name === "idle";
  return (
    <group
      ref={root}
      position={[position.x, position.y, position.z]}
      onClick={(event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation();
        onSelect();
      }}
      userData={{
        assetId: descriptor.assetId,
        neutralAssetId,
        anchor: descriptor.anchor,
        fallback: descriptor.fallback,
        approvedNeutral: initialUsesApprovedNeutral,
      }}
    >
      <mesh
        position={[0, 0.42, 0]}
        visible={false}
        onClick={(event) => {
          event.stopPropagation();
          onSelect();
        }}
      >
        <boxGeometry
          args={[Math.max(0.65, width * 0.65), Math.max(0.8, height), 0.5]}
        />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <sprite
        ref={sprite}
        center={[descriptor.anchor.x, 1 - descriptor.anchor.y]}
        scale={[width, height, 1]}
        position={[0, 0.03, 0]}
      >
        <spriteMaterial
          ref={material}
          map={
            (initialUsesApprovedNeutral ? neutralTexture : texture) as Texture
          }
          transparent
          alphaTest={0.08}
          depthTest
          depthWrite
          toneMapped={false}
        />
      </sprite>
      <mesh
        position={[0, 0.025, 0]}
        rotation={[-Math.PI / 2, 0, -0.48]}
        scale={[width * 0.34, width * 0.17, 1]}
        raycast={() => null}
        userData={{
          assetId: shadowAssetId,
          fallback: true,
          rendererOnly: true,
        }}
      >
        <circleGeometry args={[1, 24]} />
        <meshBasicMaterial
          color="#5a4734"
          transparent
          opacity={0.17}
          depthWrite={false}
        />
      </mesh>
      {selected ? (
        <SelectionRing radius={Math.max(0.48, width * 0.38)} />
      ) : null}
      {selected && label ? (
        <Text
          position={[0, height + 0.1, 0]}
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

useTexture.preload("/assets/v3/runtime/sprites/worker-capataz-atlas.svg");
useTexture.preload("/assets/v3/runtime/sprites/worker-mano-derecha-atlas.svg");
useTexture.preload("/assets/v3/runtime/sprites/cattle-cow-atlas.svg");
useTexture.preload("/assets/v3/runtime/sprites/cattle-bull-atlas.svg");
useTexture.preload(
  "/assets/v3/user/sprites/workers/v3_worker_capataz_neutral_r001.png",
);
useTexture.preload(
  "/assets/v3/user/sprites/workers/v3_worker_mano-derecha_neutral_r001.png",
);
useTexture.preload(
  "/assets/v3/user/sprites/cattle/v3_cattle_female-calf_neutral_r001.png",
);
useTexture.preload(
  "/assets/v3/user/sprites/cattle/v3_cattle_male-calf_neutral_r001.png",
);
useTexture.preload(
  "/assets/v3/user/sprites/cattle/v3_cattle_heifer_neutral_r001.png",
);
useTexture.preload(
  "/assets/v3/user/sprites/cattle/v3_cattle_steer_neutral_r002.png",
);
useTexture.preload(
  "/assets/v3/user/sprites/cattle/v3_cattle_cow_neutral_r001.png",
);
useTexture.preload(
  "/assets/v3/user/sprites/cattle/v3_cattle_bull_neutral_r001.png",
);
