"use client";

import { RoundedBox } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { MathUtils, type Group, type Mesh } from "three";
import type {
  SceneAnimal,
  SceneEquipment,
  SceneWorker,
} from "@/src/scene/types";
import { stableUnit } from "@/src/scene/navigation/grid";
import {
  FRONTIER_COLORS,
  SelectionRing,
  StatusMarker,
} from "@/src/scene/effects/SceneEffects";

function stop(event: ThreeEvent<MouseEvent>, callback: () => void) {
  event.stopPropagation();
  callback();
}

const cattleScale = {
  becerra: [0.68, 0.7, 0.7],
  becerro: [0.72, 0.74, 0.74],
  vaquilla: [0.88, 0.92, 0.9],
  torete: [0.96, 0.98, 0.96],
  vaca: [1.08, 1.04, 1.12],
  toro: [1.22, 1.12, 1.2],
} as const;

const cattleColor = {
  becerra: "#b8754d",
  becerro: "#6f4b36",
  vaquilla: "#ad6d49",
  torete: "#4e4439",
  vaca: "#9b623f",
  toro: "#3e342d",
} as const;

function CattleShape({ animal }: { animal: SceneAnimal }) {
  const body = useRef<Group>(null);
  const head = useRef<Group>(null);
  const frontLeft = useRef<Mesh>(null);
  const frontRight = useRef<Mesh>(null);
  const backLeft = useRef<Mesh>(null);
  const backRight = useRef<Mesh>(null);
  const phase = stableUnit(animal.id) * Math.PI * 2;
  useFrame(({ clock }) => {
    const time = clock.elapsedTime + phase;
    const moving = animal.visualState === "walk";
    const agitated = animal.visualState === "agitated";
    const resting = animal.visualState === "rest";
    const inChute = animal.visualState === "chute";
    const birthing = animal.visualState === "birth";
    if (body.current) {
      body.current.position.y =
        (resting ? -0.24 : 0) +
        Math.sin(time * (moving ? 6 : birthing ? 3 : 1.5)) *
          (moving ? 0.035 : birthing ? 0.028 : 0.018);
      body.current.rotation.z = agitated
        ? Math.sin(time * 7) * 0.035
        : birthing
          ? Math.sin(time * 3) * 0.025
          : Math.sin(time * 1.2) * 0.008;
    }
    if (head.current) {
      head.current.rotation.y = inChute
        ? 0
        : Math.sin(time * (agitated ? 3.8 : 0.75)) * (agitated ? 0.38 : 0.16);
      head.current.rotation.x =
        animal.visualState === "eat" || animal.visualState === "drink"
          ? 0.54
          : resting
            ? 0.38
            : inChute
              ? -0.08
              : Math.sin(time * 0.7) * 0.05;
    }
    const stride = moving ? Math.sin(time * 7) * 0.45 : 0;
    if (frontLeft.current) frontLeft.current.rotation.x = stride;
    if (backRight.current) backRight.current.rotation.x = stride;
    if (frontRight.current) frontRight.current.rotation.x = -stride;
    if (backLeft.current) backLeft.current.rotation.x = -stride;
  });
  const scale = cattleScale[animal.stage];
  const color = cattleColor[animal.stage];
  const horns = animal.stage === "toro" || animal.stage === "vaca";
  return (
    <group scale={scale}>
      <group ref={body}>
        <mesh position={[0, 0.64, 0]} scale={[0.72, 0.52, 1.04]} castShadow>
          <sphereGeometry args={[0.56, 14, 10]} />
          <meshStandardMaterial color={color} roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.69, -0.16]} scale={[0.4, 0.36, 0.68]} castShadow>
          <sphereGeometry args={[0.5, 12, 8]} />
          <meshStandardMaterial
            color={animal.sex === "female" ? "#f1dfbf" : "#d8c6a7"}
            roughness={0.85}
          />
        </mesh>
        <group ref={head} position={[0, 0.72, 0.78]}>
          <mesh position={[0, 0, 0.2]} scale={[0.4, 0.42, 0.5]} castShadow>
            <sphereGeometry args={[0.45, 12, 9]} />
            <meshStandardMaterial color={color} roughness={0.82} />
          </mesh>
          <mesh position={[0, -0.08, 0.55]} scale={[0.28, 0.22, 0.28]}>
            <sphereGeometry args={[0.35, 10, 8]} />
            <meshStandardMaterial color="#caa17e" roughness={0.9} />
          </mesh>
          {[-0.22, 0.22].map((x) => (
            <mesh
              key={`ear-${x}`}
              position={[x, 0.08, 0.18]}
              rotation={[0, 0, x]}
            >
              <sphereGeometry args={[0.12, 8, 6]} />
              <meshStandardMaterial color={color} roughness={0.84} />
            </mesh>
          ))}
          {horns
            ? [-0.2, 0.2].map((x) => (
                <mesh
                  key={`horn-${x}`}
                  position={[x, 0.24, 0.14]}
                  rotation={[0.55, 0, x > 0 ? -0.65 : 0.65]}
                >
                  <coneGeometry args={[0.055, 0.32, 8]} />
                  <meshStandardMaterial color="#e8d6ad" roughness={0.62} />
                </mesh>
              ))
            : null}
          {[-0.13, 0.13].map((x) => (
            <mesh key={`eye-${x}`} position={[x, 0.08, 0.51]}>
              <sphereGeometry args={[0.025, 8, 6]} />
              <meshStandardMaterial color="#171717" roughness={0.4} />
            </mesh>
          ))}
        </group>
        {[
          [-0.35, 0.33, 0.44, frontLeft],
          [0.35, 0.33, 0.44, frontRight],
          [-0.35, 0.33, -0.48, backLeft],
          [0.35, 0.33, -0.48, backRight],
        ].map(([x, y, z, ref], index) => (
          <mesh
            key={index}
            ref={ref as React.RefObject<Mesh>}
            position={[x as number, y as number, z as number]}
            castShadow
          >
            <cylinderGeometry args={[0.075, 0.09, 0.56, 7]} />
            <meshStandardMaterial color="#4b382c" roughness={0.88} />
          </mesh>
        ))}
        <mesh position={[0, 0.73, -0.93]} rotation={[0.45, 0, 0]}>
          <cylinderGeometry args={[0.025, 0.045, 0.54, 6]} />
          <meshStandardMaterial color={color} roughness={0.84} />
        </mesh>
      </group>
    </group>
  );
}

export function CattleEntity({
  animal,
  onSelect,
}: {
  animal: SceneAnimal;
  onSelect(): void;
}) {
  const root = useRef<Group>(null);
  const phase = stableUnit(animal.id, 101) * Math.PI * 2;
  useFrame(({ clock }, delta) => {
    if (!root.current) return;
    const ambient =
      animal.visualState === "idle" || animal.visualState === "look"
        ? Math.sin(clock.elapsedTime * 0.22 + phase) * 0.08
        : 0;
    root.current.position.x = MathUtils.damp(
      root.current.position.x,
      animal.position.x + ambient,
      5,
      delta,
    );
    root.current.position.y = MathUtils.damp(
      root.current.position.y,
      animal.position.y,
      5,
      delta,
    );
    root.current.position.z = MathUtils.damp(
      root.current.position.z,
      animal.position.z + Math.cos(clock.elapsedTime * 0.2 + phase) * 0.05,
      5,
      delta,
    );
  });
  return (
    <group
      ref={root}
      position={[animal.position.x, animal.position.y, animal.position.z]}
      rotation={[0, phase, 0]}
      onClick={(event) => stop(event, onSelect)}
    >
      <CattleShape animal={animal} />
      {animal.selected ? <SelectionRing radius={0.62} /> : null}
      {animal.saleReady ? (
        <StatusMarker position={{ x: 0, y: 0, z: 0 }} label="$" tone="sale" />
      ) : null}
      {animal.health < 55 || animal.stress > 70 ? (
        <StatusMarker position={{ x: 0, y: 0, z: 0 }} label="!" tone="alert" />
      ) : null}
    </group>
  );
}

function WorkerShape({ worker }: { worker: SceneWorker }) {
  const leftArm = useRef<Group>(null);
  const rightArm = useRef<Group>(null);
  const leftLeg = useRef<Group>(null);
  const rightLeg = useRef<Group>(null);
  const body = useRef<Group>(null);
  const phase = stableUnit(worker.id, 201) * Math.PI * 2;
  useFrame(({ clock }) => {
    const time = clock.elapsedTime + phase;
    const driving = worker.visualState === "driving";
    const moving = ["walkingToSource", "walkingToTarget"].includes(
      worker.visualState,
    );
    const working = worker.visualState === "working";
    const workSpeed =
      worker.taskType === "repair_gate" ||
      worker.taskType === "maintain_tractor"
        ? 8
        : worker.taskType === "vaccinate" ||
            worker.taskType === "medicate" ||
            worker.taskType === "pregnancy_check"
          ? 3.5
          : 5;
    const stride = moving ? Math.sin(time * 7) * 0.65 : 0;
    const workMotion = working ? Math.sin(time * workSpeed) * 0.5 : 0;
    if (leftLeg.current) leftLeg.current.rotation.x = driving ? -1.15 : stride;
    if (rightLeg.current)
      rightLeg.current.rotation.x = driving ? -1.15 : -stride;
    if (leftArm.current)
      leftArm.current.rotation.x = driving
        ? -0.8
        : moving
          ? -stride
          : workMotion;
    if (rightArm.current)
      rightArm.current.rotation.x = driving
        ? -0.8
        : moving
          ? stride
          : -workMotion;
    if (body.current)
      body.current.position.y =
        Math.abs(Math.sin(time * (moving ? 7 : 1.4))) *
        (moving ? 0.045 : 0.012);
  });
  const foreman = worker.role === "foreman";
  return (
    <group ref={body} scale={foreman ? 1 : 0.96}>
      <RoundedBox
        args={[0.48, 0.68, 0.32]}
        radius={0.1}
        smoothness={4}
        position={[0, 0.88, 0]}
        castShadow
      >
        <meshStandardMaterial
          color={foreman ? FRONTIER_COLORS.denim : FRONTIER_COLORS.rust}
          roughness={0.76}
        />
      </RoundedBox>
      <mesh position={[0, 1.38, 0]} castShadow>
        <sphereGeometry args={[0.22, 12, 9]} />
        <meshStandardMaterial color="#c98f68" roughness={0.88} />
      </mesh>
      <mesh position={[0, 1.59, 0]} castShadow>
        <cylinderGeometry args={[0.27, 0.22, 0.18, 12]} />
        <meshStandardMaterial
          color={foreman ? FRONTIER_COLORS.cream : FRONTIER_COLORS.sage}
          roughness={0.75}
        />
      </mesh>
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.4, 0.4, 0.045, 18]} />
        <meshStandardMaterial
          color={foreman ? FRONTIER_COLORS.cream : FRONTIER_COLORS.sage}
          roughness={0.76}
        />
      </mesh>
      {[-0.3, 0.3].map((x, index) => (
        <group
          key={`arm-${x}`}
          ref={index === 0 ? leftArm : rightArm}
          position={[x, 1.05, 0]}
        >
          <mesh position={[0, -0.23, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.08, 0.48, 8]} />
            <meshStandardMaterial
              color={foreman ? FRONTIER_COLORS.denim : FRONTIER_COLORS.rust}
              roughness={0.8}
            />
          </mesh>
          <mesh position={[0, -0.49, 0]}>
            <sphereGeometry args={[0.085, 8, 6]} />
            <meshStandardMaterial
              color={foreman ? "#c98f68" : "#4b382c"}
              roughness={0.84}
            />
          </mesh>
        </group>
      ))}
      {[-0.14, 0.14].map((x, index) => (
        <group
          key={`leg-${x}`}
          ref={index === 0 ? leftLeg : rightLeg}
          position={[x, 0.56, 0]}
        >
          <mesh position={[0, -0.25, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.09, 0.52, 8]} />
            <meshStandardMaterial
              color={FRONTIER_COLORS.charcoal}
              roughness={0.86}
            />
          </mesh>
          <RoundedBox
            args={[0.18, 0.12, 0.31]}
            radius={0.04}
            smoothness={2}
            position={[0, -0.54, 0.06]}
          >
            <meshStandardMaterial color="#3b2d25" roughness={0.9} />
          </RoundedBox>
        </group>
      ))}
      {foreman ? (
        <RoundedBox
          args={[0.25, 0.34, 0.045]}
          radius={0.03}
          smoothness={2}
          position={[0.28, 0.9, 0.24]}
          rotation={[0.3, 0.18, -0.18]}
        >
          <meshStandardMaterial
            color={FRONTIER_COLORS.turquoise}
            metalness={0.2}
            roughness={0.45}
          />
        </RoundedBox>
      ) : (
        <group position={[0.31, 0.78, 0]}>
          <mesh rotation={[0, 0, -0.35]}>
            <cylinderGeometry args={[0.025, 0.035, 0.62, 7]} />
            <meshStandardMaterial
              color={FRONTIER_COLORS.brass}
              metalness={0.5}
              roughness={0.4}
            />
          </mesh>
          <RoundedBox
            args={[0.14, 0.4, 0.09]}
            radius={0.03}
            smoothness={2}
            position={[0, 0.15, 0]}
          >
            <meshStandardMaterial color={FRONTIER_COLORS.leather} />
          </RoundedBox>
        </group>
      )}
      {worker.visualState === "working" &&
      (worker.taskType === "feed_corral" ||
        worker.taskType === "fill_trough") ? (
        <group position={[0.43, 0.48, 0.24]}>
          <mesh>
            <cylinderGeometry args={[0.16, 0.12, 0.28, 12]} />
            <meshStandardMaterial
              color={
                worker.taskType === "fill_trough"
                  ? FRONTIER_COLORS.turquoise
                  : FRONTIER_COLORS.brass
              }
              metalness={0.35}
              roughness={0.52}
            />
          </mesh>
          <mesh position={[0, 0.14, 0]}>
            <torusGeometry args={[0.13, 0.018, 6, 16, Math.PI]} />
            <meshStandardMaterial color={FRONTIER_COLORS.charcoal} />
          </mesh>
        </group>
      ) : null}
      {worker.visualState === "working" &&
      (worker.taskType === "repair_gate" ||
        worker.taskType === "maintain_tractor") ? (
        <group position={[0.38, 0.65, 0.24]} rotation={[0, 0, -0.55]}>
          <mesh>
            <cylinderGeometry args={[0.025, 0.035, 0.54, 7]} />
            <meshStandardMaterial
              color={FRONTIER_COLORS.charcoal}
              metalness={0.72}
              roughness={0.32}
            />
          </mesh>
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[0.16, 0.07, 0.08]} />
            <meshStandardMaterial color={FRONTIER_COLORS.brass} />
          </mesh>
        </group>
      ) : null}
      {worker.visualState === "working" &&
      (worker.taskType === "vaccinate" ||
        worker.taskType === "medicate" ||
        worker.taskType === "pregnancy_check") ? (
        <group position={[0.38, 0.78, 0.24]} rotation={[0, 0, -0.4]}>
          <mesh>
            <cylinderGeometry args={[0.035, 0.035, 0.36, 8]} />
            <meshStandardMaterial
              color="#e8f2ef"
              metalness={0.15}
              roughness={0.34}
            />
          </mesh>
          <mesh position={[0, 0.24, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 0.16, 5]} />
            <meshStandardMaterial color={FRONTIER_COLORS.charcoal} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
}

export function WorkerEntity({
  worker,
  onSelect,
}: {
  worker: SceneWorker;
  onSelect(): void;
}) {
  const root = useRef<Group>(null);
  useFrame((_, delta) => {
    if (!root.current) return;
    root.current.position.x = MathUtils.damp(
      root.current.position.x,
      worker.position.x,
      5,
      delta,
    );
    root.current.position.y = MathUtils.damp(
      root.current.position.y,
      worker.position.y,
      5,
      delta,
    );
    root.current.position.z = MathUtils.damp(
      root.current.position.z,
      worker.position.z,
      5,
      delta,
    );
  });
  return (
    <group
      ref={root}
      position={[worker.position.x, worker.position.y, worker.position.z]}
      onClick={(event) => stop(event, onSelect)}
    >
      <WorkerShape worker={worker} />
      {worker.selected ? <SelectionRing radius={0.54} /> : null}
      {worker.visualState === "blocked" || worker.energy < 25 ? (
        <StatusMarker position={{ x: 0, y: 0, z: 0 }} label="!" tone="alert" />
      ) : worker.taskId ? (
        <StatusMarker position={{ x: 0, y: 0, z: 0 }} label="OK" tone="task" />
      ) : null}
    </group>
  );
}

function Wheel({
  position,
  radius,
  moving,
}: {
  position: [number, number, number];
  radius: number;
  moving: boolean;
}) {
  const ref = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current && moving) ref.current.rotation.y = clock.elapsedTime * 8;
  });
  return (
    <mesh
      ref={ref}
      position={position}
      rotation={[Math.PI / 2, 0, 0]}
      castShadow
    >
      <cylinderGeometry args={[radius, radius, 0.16, 14]} />
      <meshStandardMaterial color="#232323" roughness={0.9} />
    </mesh>
  );
}

function TractorShape({ moving }: { moving: boolean }) {
  return (
    <group>
      <RoundedBox
        args={[0.76, 0.52, 0.96]}
        radius={0.12}
        smoothness={4}
        position={[0, 0.58, 0.12]}
        castShadow
      >
        <meshStandardMaterial color={FRONTIER_COLORS.sage} roughness={0.68} />
      </RoundedBox>
      <RoundedBox
        args={[0.64, 0.58, 0.58]}
        radius={0.1}
        smoothness={3}
        position={[0, 0.96, -0.28]}
        castShadow
      >
        <meshStandardMaterial color={FRONTIER_COLORS.rust} roughness={0.62} />
      </RoundedBox>
      <mesh position={[0.26, 1.25, -0.32]}>
        <cylinderGeometry args={[0.045, 0.055, 0.62, 8]} />
        <meshStandardMaterial
          color={FRONTIER_COLORS.charcoal}
          metalness={0.45}
          roughness={0.5}
        />
      </mesh>
      <Wheel position={[-0.43, 0.38, -0.24]} radius={0.38} moving={moving} />
      <Wheel position={[0.43, 0.38, -0.24]} radius={0.38} moving={moving} />
      <Wheel position={[-0.43, 0.27, 0.56]} radius={0.26} moving={moving} />
      <Wheel position={[0.43, 0.27, 0.56]} radius={0.26} moving={moving} />
      <RoundedBox
        args={[0.7, 0.06, 0.1]}
        radius={0.025}
        smoothness={2}
        position={[0, 0.57, 0.64]}
      >
        <meshStandardMaterial color={FRONTIER_COLORS.brass} metalness={0.5} />
      </RoundedBox>
    </group>
  );
}

function PickupShape({ moving }: { moving: boolean }) {
  return (
    <group>
      <RoundedBox
        args={[0.92, 0.42, 1.62]}
        radius={0.14}
        smoothness={4}
        position={[0, 0.48, 0]}
        castShadow
      >
        <meshStandardMaterial color={FRONTIER_COLORS.denim} roughness={0.58} />
      </RoundedBox>
      <RoundedBox
        args={[0.84, 0.52, 0.72]}
        radius={0.12}
        smoothness={4}
        position={[0, 0.78, 0.28]}
        castShadow
      >
        <meshStandardMaterial color="#49768d" roughness={0.5} />
      </RoundedBox>
      <RoundedBox
        args={[0.75, 0.24, 0.6]}
        radius={0.06}
        smoothness={2}
        position={[0, 0.68, -0.52]}
      >
        <meshStandardMaterial
          color={FRONTIER_COLORS.charcoal}
          roughness={0.72}
        />
      </RoundedBox>
      {[-0.46, 0.46].flatMap((x) =>
        [-0.55, 0.55].map((z) => (
          <Wheel
            key={`${x}-${z}`}
            position={[x, 0.28, z]}
            radius={0.27}
            moving={moving}
          />
        )),
      )}
      {[-0.28, 0.28].map((x) => (
        <mesh key={x} position={[x, 0.48, 0.83]}>
          <sphereGeometry args={[0.09, 10, 8]} />
          <meshStandardMaterial
            color={FRONTIER_COLORS.cream}
            emissive={FRONTIER_COLORS.cream}
            emissiveIntensity={0.35}
          />
        </mesh>
      ))}
    </group>
  );
}

export function VehicleEntity({
  equipment,
  onSelect,
}: {
  equipment: SceneEquipment;
  onSelect(): void;
}) {
  const root = useRef<Group>(null);
  useFrame(({ clock }, delta) => {
    if (!root.current) return;
    root.current.position.x = MathUtils.damp(
      root.current.position.x,
      equipment.position.x,
      4,
      delta,
    );
    root.current.position.y = MathUtils.damp(
      root.current.position.y,
      equipment.position.y,
      4,
      delta,
    );
    root.current.position.z = MathUtils.damp(
      root.current.position.z,
      equipment.position.z,
      4,
      delta,
    );
    if (equipment.moving) {
      root.current.rotation.z = Math.sin(clock.elapsedTime * 8) * 0.012;
    }
  });
  return (
    <group
      ref={root}
      position={[
        equipment.position.x,
        equipment.position.y,
        equipment.position.z,
      ]}
      onClick={(event) => stop(event, onSelect)}
    >
      {equipment.kind === "tractor" ? (
        <TractorShape moving={equipment.moving} />
      ) : (
        <PickupShape moving={equipment.moving} />
      )}
      {equipment.selected ? <SelectionRing radius={0.82} /> : null}
      {equipment.fuelLevel < 25 || equipment.condition < 45 ? (
        <StatusMarker position={{ x: 0, y: 0, z: 0 }} label="!" tone="alert" />
      ) : null}
    </group>
  );
}
