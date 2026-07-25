"use client";

import { MapControls, OrthographicCamera } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import {
  MOUSE,
  OrthographicCamera as ThreeOrthographicCamera,
  TOUCH,
  Vector3,
} from "three";
import type { MapControls as MapControlsImpl } from "three-stdlib";
import type { WorldPoint } from "@/src/scene/types";

export interface CameraStats {
  x: number;
  y: number;
  z: number;
  zoom: number;
  rotation: 0 | 1 | 2 | 3;
}

export function IsometricCameraRig({
  rotation,
  focus,
  resetToken,
  inputLocked,
  reducedMotion,
  onStats,
}: {
  rotation: 0 | 1 | 2 | 3;
  focus: WorldPoint | null;
  resetToken: number;
  inputLocked: boolean;
  reducedMotion: boolean;
  onStats?(stats: CameraStats): void;
}) {
  const controls = useRef<MapControlsImpl>(null);
  const cameraRef = useRef<ThreeOrthographicCamera>(null);
  const focusTarget = useRef(new Vector3(0, 0, 0));
  const focusActive = useRef(true);
  const statsElapsed = useRef(0);
  const appliedResetToken = useRef(resetToken);

  useEffect(() => {
    if (!focus) return;
    focusTarget.current.set(focus.x, 0, focus.z);
    focusActive.current = true;
  }, [focus]);

  useEffect(() => {
    focusTarget.current.set(0, 0, 0);
    focusActive.current = true;
  }, [resetToken]);

  useFrame((_, delta) => {
    const controller = controls.current;
    const camera = cameraRef.current;
    if (!controller || !camera) return;
    if (appliedResetToken.current !== resetToken) {
      appliedResetToken.current = resetToken;
      camera.zoom = 46;
      camera.updateProjectionMatrix();
    }
    if (focusActive.current) {
      const alpha = reducedMotion ? 1 : 1 - Math.exp(-6 * delta);
      controller.target.lerp(focusTarget.current, alpha);
      if (controller.target.distanceTo(focusTarget.current) < 0.015) {
        controller.target.copy(focusTarget.current);
        focusActive.current = false;
      }
    }
    controller.target.x = Math.max(-12, Math.min(12, controller.target.x));
    controller.target.z = Math.max(-10, Math.min(10, controller.target.z));
    const angle = Math.PI / 4 + rotation * (Math.PI / 2);
    const desired = new Vector3(
      controller.target.x + Math.cos(angle) * 17.5,
      15.5,
      controller.target.z + Math.sin(angle) * 17.5,
    );
    const alpha = reducedMotion ? 1 : 1 - Math.exp(-7 * delta);
    camera.position.lerp(desired, alpha);
    camera.lookAt(controller.target);
    controller.update();
    statsElapsed.current += delta;
    if (onStats && statsElapsed.current >= 0.5) {
      statsElapsed.current = 0;
      onStats({
        x: Number(camera.position.x.toFixed(1)),
        y: Number(camera.position.y.toFixed(1)),
        z: Number(camera.position.z.toFixed(1)),
        zoom: Number(camera.zoom.toFixed(1)),
        rotation,
      });
    }
  });

  return (
    <>
      <OrthographicCamera
        ref={cameraRef}
        makeDefault
        position={[12.4, 15.5, 12.4]}
        zoom={46}
        near={0.1}
        far={100}
      />
      <MapControls
        ref={controls}
        makeDefault
        enabled={!inputLocked}
        enableRotate={false}
        enableDamping
        dampingFactor={0.12}
        minZoom={28}
        maxZoom={84}
        zoomSpeed={0.8}
        panSpeed={0.75}
        screenSpacePanning
        mouseButtons={{
          LEFT: MOUSE.PAN,
          MIDDLE: MOUSE.DOLLY,
          RIGHT: MOUSE.PAN,
        }}
        touches={{
          ONE: TOUCH.ROTATE,
          TWO: TOUCH.DOLLY_PAN,
        }}
      />
    </>
  );
}
