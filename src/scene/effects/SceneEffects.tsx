"use client";

import { Billboard, Line, Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { AdditiveBlending, Color, type Group, type Mesh } from "three";
import type { ScenePath, SceneWorker, WorldPoint } from "@/src/scene/types";

export const FRONTIER_COLORS = {
  sand: "#c99a61",
  cream: "#f7e9ca",
  leather: "#75472f",
  sage: "#788264",
  denim: "#315a72",
  rust: "#a54e34",
  turquoise: "#3a9b96",
  charcoal: "#25282a",
  steel: "#9ea8a6",
  brass: "#d6a94f",
  amber: "#efa83f",
  danger: "#c84536",
  success: "#4f8d5c",
} as const;

export function SelectionRing({
  color = FRONTIER_COLORS.brass,
  radius = 0.72,
}: {
  color?: string;
  radius?: number;
}) {
  const ref = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const pulse = 1 + Math.sin(clock.elapsedTime * 4) * 0.08;
    ref.current.scale.setScalar(pulse);
    ref.current.rotation.z = clock.elapsedTime * 0.35;
  });
  return (
    <mesh
      ref={ref}
      position={[0, 0.04, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      raycast={() => null}
    >
      <torusGeometry args={[radius, 0.045, 8, 48]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={0.92}
        depthWrite={false}
      />
    </mesh>
  );
}

export function StatusMarker({
  position,
  label,
  tone = "task",
}: {
  position: WorldPoint;
  label: string;
  tone?: "task" | "sale" | "alert" | "destination";
}) {
  const color =
    tone === "sale"
      ? FRONTIER_COLORS.brass
      : tone === "alert"
        ? FRONTIER_COLORS.danger
        : tone === "destination"
          ? FRONTIER_COLORS.turquoise
          : FRONTIER_COLORS.denim;
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (ref.current)
      ref.current.position.y =
        position.y + 1.5 + Math.sin(clock.elapsedTime * 2.5) * 0.08;
  });
  return (
    <Billboard
      ref={ref}
      position={[position.x, position.y + 1.5, position.z]}
      follow
      lockX={false}
      lockY={false}
      lockZ={false}
    >
      <mesh raycast={() => null}>
        <circleGeometry args={[0.24, 24]} />
        <meshBasicMaterial color={color} transparent opacity={0.94} />
      </mesh>
      <Text
        position={[0, 0, 0.01]}
        font="/assets/generated/inter-latin-600-normal.woff"
        fontSize={0.13}
        color={FRONTIER_COLORS.cream}
        anchorX="center"
        anchorY="middle"
        raycast={() => null}
      >
        {label}
      </Text>
    </Billboard>
  );
}

export function PathPreview({ path }: { path: ScenePath }) {
  const points = useMemo(
    () => path.points.map((point) => [point.x, point.y, point.z] as const),
    [path.points],
  );
  if (points.length < 2) return null;
  return (
    <>
      <Line
        points={points}
        color={FRONTIER_COLORS.brass}
        lineWidth={2.5}
        dashed
        dashScale={2}
        dashSize={0.25}
        gapSize={0.16}
        transparent
        opacity={0.9}
        raycast={() => null}
      />
      <StatusMarker
        position={path.points[path.points.length - 1]}
        label="+"
        tone="destination"
      />
    </>
  );
}

export function DustPool({
  sources,
  quality,
}: {
  sources: WorldPoint[];
  quality: "high" | "medium" | "low";
}) {
  const count = quality === "high" ? 20 : quality === "medium" ? 12 : 6;
  const refs = useRef<Array<Mesh | null>>([]);
  useFrame(({ clock }) => {
    if (sources.length === 0) return;
    for (let index = 0; index < count; index += 1) {
      const mesh = refs.current[index];
      if (!mesh) continue;
      const source = sources[index % sources.length];
      const phase = (clock.elapsedTime * 0.42 + index / count) % 1;
      const angle = index * 2.399;
      mesh.position.set(
        source.x + Math.cos(angle) * phase * 0.7,
        source.y + 0.1 + phase * 0.42,
        source.z + Math.sin(angle) * phase * 0.7,
      );
      const scale = 0.08 + phase * 0.18;
      mesh.scale.setScalar(scale);
      const material = mesh.material;
      if (!Array.isArray(material)) material.opacity = (1 - phase) * 0.28;
    }
  });
  return (
    <group raycast={() => null}>
      {Array.from({ length: count }, (_, index) => (
        <mesh
          key={index}
          ref={(mesh) => {
            refs.current[index] = mesh;
          }}
          raycast={() => null}
        >
          <sphereGeometry args={[1, 6, 4]} />
          <meshBasicMaterial
            color={FRONTIER_COLORS.sand}
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

export function CompletionSpark({
  position,
  active,
}: {
  position: WorldPoint;
  active: boolean;
}) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current || !active) return;
    ref.current.rotation.y = clock.elapsedTime * 1.8;
    const pulse = 0.85 + Math.sin(clock.elapsedTime * 5) * 0.16;
    ref.current.scale.setScalar(pulse);
  });
  if (!active) return null;
  return (
    <group
      ref={ref}
      position={[position.x, position.y + 0.8, position.z]}
      raycast={() => null}
    >
      {Array.from({ length: 8 }, (_, index) => {
        const angle = (index / 8) * Math.PI * 2;
        return (
          <mesh
            key={index}
            position={[Math.cos(angle) * 0.36, 0, Math.sin(angle) * 0.36]}
            rotation={[0, -angle, Math.PI / 4]}
            raycast={() => null}
          >
            <boxGeometry args={[0.05, 0.26, 0.05]} />
            <meshBasicMaterial
              color={
                index % 2 ? FRONTIER_COLORS.brass : FRONTIER_COLORS.turquoise
              }
              blending={AdditiveBlending}
              transparent
              opacity={0.72}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function WorkEffect({ worker }: { worker: SceneWorker }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const time = clock.elapsedTime * 4;
    ref.current.rotation.y = time * 0.32;
    ref.current.children.forEach((child, index) => {
      const phase = (time + index * 0.7) % 2;
      child.position.y = 0.22 + phase * 0.28;
      child.scale.setScalar(Math.max(0.2, 1 - phase * 0.36));
    });
  });
  const isWater = worker.taskType === "fill_trough";
  const isRepair =
    worker.taskType === "repair_gate" || worker.taskType === "maintain_tractor";
  const isFeed = worker.taskType === "feed_corral";
  if (!isWater && !isRepair && !isFeed) return null;
  return (
    <group
      ref={ref}
      position={[
        worker.position.x + 0.42,
        worker.position.y,
        worker.position.z,
      ]}
      raycast={() => null}
    >
      {Array.from({ length: 7 }, (_, index) => {
        const angle = (index / 7) * Math.PI * 2;
        return (
          <mesh
            key={index}
            position={[Math.cos(angle) * 0.18, 0.2, Math.sin(angle) * 0.18]}
            rotation={[angle, angle * 0.5, angle]}
          >
            {isFeed ? (
              <boxGeometry args={[0.07, 0.11, 0.05]} />
            ) : (
              <sphereGeometry args={[isRepair ? 0.035 : 0.055, 6, 5]} />
            )}
            <meshBasicMaterial
              color={
                isRepair
                  ? "#ffd06a"
                  : isWater
                    ? "#57b7c2"
                    : FRONTIER_COLORS.brass
              }
              blending={isRepair ? AdditiveBlending : undefined}
              transparent
              opacity={0.82}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
}

export function OperationalEffects({ workers }: { workers: SceneWorker[] }) {
  return (
    <>
      {workers
        .filter((worker) => worker.visualState === "working")
        .map((worker) => (
          <WorkEffect key={`work-effect-${worker.id}`} worker={worker} />
        ))}
    </>
  );
}

export function DayNightLighting({
  hour,
  shadows,
  shadowSize,
}: {
  hour: number;
  shadows: boolean;
  shadowSize: number;
}) {
  const daylight = Math.max(0.18, Math.sin(((hour - 5) / 14) * Math.PI));
  const warm = new Color("#f4ba79").lerp(new Color("#fff0d0"), daylight);
  const sky = new Color("#334a55").lerp(new Color("#9bc7c7"), daylight);
  const ground = new Color("#6f604c").lerp(new Color("#c0a377"), daylight);
  return (
    <>
      <color attach="background" args={[sky]} />
      <fog attach="fog" args={[sky, 22, 42]} />
      <hemisphereLight
        color={sky}
        groundColor={ground}
        intensity={0.82 + daylight * 0.48}
      />
      <directionalLight
        color={warm}
        position={[8 - hour * 0.22, 13, 6]}
        intensity={0.72 + daylight * 1.28}
        castShadow={shadows}
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-near={1}
        shadow-camera-far={42}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-bias={-0.00015}
        shadow-normalBias={0.025}
        shadow-radius={3}
      />
    </>
  );
}
