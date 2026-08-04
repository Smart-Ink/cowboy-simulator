"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Crosshair, Grid3X3, Route, TriangleAlert } from "lucide-react";
import {
  Component,
  Suspense,
  type ErrorInfo,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { WebGLRenderer } from "three";
import type { GameState, Selection } from "@/src/domain/types";
import { createSceneReadModel } from "@/src/scene/adapters/scene-read-model";
import { logicalToWorld } from "@/src/scene/navigation/grid";
import type { BuildPreview, WorldPoint } from "@/src/scene/types";
import {
  CattleEntity,
  VehicleEntity,
  WorkerEntity,
} from "@/src/scene/entities/LivingEntities";
import {
  BuildGhost,
  GateEntity,
  StructureEntity,
} from "@/src/scene/entities/StructureModels";
import {
  CorralSigns,
  FenceInstances,
  ParcelTerrain,
  RanchGroundDetails,
  RanchProps,
  RanchVegetation,
} from "@/src/scene/entities/Terrain";
import {
  CompletionSpark,
  DayNightLighting,
  DustPool,
  OperationalEffects,
  PathPreview,
} from "@/src/scene/effects/SceneEffects";
import {
  IsometricCameraRig,
  type CameraStats,
} from "@/src/scene/camera/IsometricCameraRig";
import { qualityConfig } from "@/src/scene/quality";

interface PerfStats {
  fps: number;
  frameMs: number;
  calls: number;
  triangles: number;
  textures: number;
}

function PerformanceReporter({ onStats }: { onStats(stats: PerfStats): void }) {
  const { gl } = useThree();
  const elapsed = useRef(0);
  const frames = useRef(0);
  useFrame((_, delta) => {
    elapsed.current += delta;
    frames.current += 1;
    if (elapsed.current < 0.5) return;
    onStats({
      fps: Math.round(frames.current / elapsed.current),
      frameMs: Number(((elapsed.current / frames.current) * 1_000).toFixed(1)),
      calls: gl.info.render.calls,
      triangles: gl.info.render.triangles,
      textures: gl.info.memory.textures,
    });
    elapsed.current = 0;
    frames.current = 0;
  });
  return null;
}

function VisibilityController() {
  const setFrameloop = useThree((state) => state.setFrameloop);
  useEffect(() => {
    const sync = () => setFrameloop(document.hidden ? "demand" : "always");
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [setFrameloop]);
  return null;
}

function WebGlLifecycle({
  renderer,
  onError,
}: {
  renderer: WebGLRenderer;
  onError(message: string | null): void;
}) {
  useEffect(() => {
    const canvas = renderer.domElement;
    const lost = (event: Event) => {
      event.preventDefault();
      onError("El contexto 3D se interrumpió. Intenta restaurarlo.");
    };
    const restored = () => onError(null);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    return () => {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
    };
  }, [onError, renderer]);
  return null;
}

class SceneBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Ranch scene failed safely.", error, info.componentStack);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function SceneFallback({ message }: { message: string }) {
  return (
    <div className="v2-scene-fallback" role="alert">
      <TriangleAlert />
      <strong>No se pudo iniciar la vista 3D</strong>
      <span>{message}</span>
      <button type="button" onClick={() => window.location.reload()}>
        Reintentar
      </button>
    </div>
  );
}

function selectedPoint(
  model: ReturnType<typeof createSceneReadModel>,
): WorldPoint | null {
  if (!model.selection) return null;
  const id = model.selection.id;
  return (
    model.animals.find((item) => item.id === id)?.position ??
    model.workers.find((item) => item.id === id)?.position ??
    model.equipment.find((item) => item.id === id)?.position ??
    model.structures.find((item) => item.id === id)?.position ??
    model.gates.find((item) => item.id === id)?.position ??
    model.parcels.find((item) => item.id === id)?.position ??
    null
  );
}

function RanchWorld({
  game,
  selection,
  buildPreview,
  cameraRotation,
  resetToken,
  inputLocked,
  reducedMotion,
  showPaths,
  showParcelGrid,
  quality,
  onSelect,
  onClear,
  onCameraStats,
  onPerfStats,
  onWebGlError,
}: {
  game: GameState;
  selection: Selection | null;
  buildPreview: BuildPreview;
  cameraRotation: 0 | 1 | 2 | 3;
  resetToken: number;
  inputLocked: boolean;
  reducedMotion: boolean;
  showPaths: boolean;
  showParcelGrid: boolean;
  quality: ReturnType<typeof qualityConfig>;
  onSelect(selection: Selection): void;
  onClear(): void;
  onCameraStats(stats: CameraStats): void;
  onPerfStats(stats: PerfStats): void;
  onWebGlError(message: string | null): void;
}) {
  const model = useMemo(
    () => createSceneReadModel(game, selection),
    [game, selection],
  );
  const focus = selectedPoint(model);
  const buildPosition =
    buildPreview.logical === null
      ? logicalToWorld({ x: 4, y: 4 })
      : logicalToWorld(buildPreview.logical);
  const movingSources = [
    ...model.animals
      .filter((animal) => animal.visualState === "walk")
      .map((animal) => animal.position),
    ...model.workers
      .filter((worker) =>
        ["walkingToSource", "walkingToTarget", "driving"].includes(
          worker.visualState,
        ),
      )
      .map((worker) => worker.position),
    ...model.equipment
      .filter((equipment) => equipment.moving)
      .map((equipment) => equipment.position),
    ...(buildPreview.active ? [buildPosition] : []),
  ];
  const completionWorker = model.workers.find(
    (worker) => worker.visualState === "completed",
  );
  const gl = useThree((state) => state.gl);

  return (
    <>
      <WebGlLifecycle renderer={gl} onError={onWebGlError} />
      <VisibilityController />
      <PerformanceReporter onStats={onPerfStats} />
      <IsometricCameraRig
        rotation={cameraRotation}
        focus={focus}
        resetToken={resetToken}
        inputLocked={inputLocked}
        reducedMotion={reducedMotion}
        onStats={onCameraStats}
      />
      <DayNightLighting
        hour={model.timeHour}
        shadows={quality.shadows}
        shadowSize={quality.shadowSize}
      />
      <group onClick={(event) => event.stopPropagation()}>
        <ParcelTerrain
          parcels={model.parcels}
          showBoundaries={showParcelGrid || buildPreview.active}
          onSelect={(id) => onSelect({ kind: "parcel", id })}
        />
        <RanchGroundDetails
          structures={model.structures}
          quality={quality.vegetation}
        />
        <RanchVegetation parcels={model.parcels} quality={quality.vegetation} />
        <FenceInstances fences={model.fences} />
        <CorralSigns signs={model.corralSigns} />
        <RanchProps />
        {model.structures.map((structure) => (
          <StructureEntity
            key={structure.id}
            structure={structure}
            onSelect={() => onSelect({ kind: "structure", id: structure.id })}
          />
        ))}
        {model.gates.map((gate) => (
          <GateEntity
            key={gate.id}
            gate={gate}
            onSelect={() => onSelect({ kind: "gate", id: gate.id })}
          />
        ))}
        {model.animals.map((animal) => (
          <CattleEntity
            key={animal.id}
            animal={animal}
            cameraRotation={cameraRotation}
            paused={game.clock.speed === 0}
            reducedMotion={reducedMotion}
            quality={quality.resolved}
            onSelect={() => onSelect({ kind: "animal", id: animal.id })}
          />
        ))}
        {model.workers.map((worker) => (
          <WorkerEntity
            key={worker.id}
            worker={worker}
            cameraRotation={cameraRotation}
            paused={game.clock.speed === 0}
            reducedMotion={reducedMotion}
            quality={quality.resolved}
            onSelect={() => onSelect({ kind: "worker", id: worker.id })}
          />
        ))}
        {model.equipment.map((equipment) => (
          <VehicleEntity
            key={equipment.id}
            equipment={equipment}
            cameraRotation={cameraRotation}
            paused={game.clock.speed === 0}
            reducedMotion={reducedMotion}
            quality={quality.resolved}
            onSelect={() => onSelect({ kind: "equipment", id: equipment.id })}
          />
        ))}
        {showPaths
          ? model.paths.map((path) => <PathPreview key={path.id} path={path} />)
          : null}
        <BuildGhost preview={buildPreview} position={buildPosition} />
        <OperationalEffects workers={model.workers} />
        <DustPool sources={movingSources} quality={quality.particles} />
        {completionWorker ? (
          <CompletionSpark
            position={completionWorker.position}
            active={!reducedMotion}
          />
        ) : null}
      </group>
      <mesh
        position={[0, -0.2, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={onClear}
        receiveShadow
      >
        <planeGeometry args={[42, 34]} />
        <meshStandardMaterial color="#a78f65" roughness={1} />
      </mesh>
    </>
  );
}

export function RanchScene({
  game,
  selection,
  buildPreview,
  inputLocked = false,
  onSelect,
  onClear,
}: {
  game: GameState;
  selection: Selection | null;
  buildPreview: BuildPreview;
  inputLocked?: boolean;
  onSelect(selection: Selection): void;
  onClear(): void;
}) {
  const rotation = 0 as const;
  const [resetToken, setResetToken] = useState(0);
  const [webGlError, setWebGlError] = useState<string | null>(null);
  const [cameraStats, setCameraStats] = useState<CameraStats | null>(null);
  const [perfStats, setPerfStats] = useState<PerfStats | null>(null);
  const [debugOpen, setDebugOpen] = useState(false);
  const [showPaths, setShowPaths] = useState(true);
  const [showParcelGrid, setShowParcelGrid] = useState(false);
  const [showNavGrid, setShowNavGrid] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(1_440);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [renderer, setRenderer] = useState<WebGLRenderer | null>(null);
  const quality = useMemo(
    () =>
      qualityConfig(game.settings.qualityTier, {
        width: viewportWidth,
        hardwareConcurrency:
          typeof navigator === "undefined" ? 8 : navigator.hardwareConcurrency,
      }),
    [game.settings.qualityTier, viewportWidth],
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(media.matches);
    const resize = () => setViewportWidth(window.innerWidth);
    sync();
    resize();
    media.addEventListener("change", sync);
    window.addEventListener("resize", resize);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("resize", resize);
    };
  }, []);

  if (
    game.settings.activeDataMode === "real" &&
    game.parcels.every((parcel) => parcel.dataMode !== "real")
  ) {
    return (
      <div className="map-empty map-empty--v2" data-testid="real-map-empty">
        <TriangleAlert />
        <span>Registros reales sin mundo 3D configurado</span>
        <p>
          Añade parcelas y ubicaciones reales mediante operaciones explícitas.
          Ningún dato simulado aparece aquí.
        </p>
      </div>
    );
  }

  const fallback = (
    <SceneFallback
      message={
        webGlError ??
        "Tu navegador no pudo crear el contexto WebGL necesario para el rancho."
      }
    />
  );

  return (
    <div
      className="v2-scene-shell"
      data-quality={quality.resolved}
      data-input-locked={inputLocked ? "true" : "false"}
      data-v3-scene="sprites"
      data-testid="v2-ranch-scene"
    >
      <SceneBoundary fallback={fallback}>
        {webGlError ? fallback : null}
        <Canvas
          data-testid="r3f-ranch-canvas"
          shadows={quality.shadows}
          dpr={quality.dpr}
          gl={{
            antialias: quality.antialias,
            alpha: false,
            powerPreference: "high-performance",
          }}
          onCreated={({ gl }) => setRenderer(gl)}
          onPointerMissed={onClear}
        >
          <Suspense fallback={null}>
            <RanchWorld
              game={game}
              selection={selection}
              buildPreview={buildPreview}
              cameraRotation={rotation}
              resetToken={resetToken}
              inputLocked={inputLocked}
              reducedMotion={reducedMotion}
              showPaths={showPaths}
              showParcelGrid={showParcelGrid}
              quality={quality}
              onSelect={onSelect}
              onClear={onClear}
              onCameraStats={setCameraStats}
              onPerfStats={setPerfStats}
              onWebGlError={setWebGlError}
            />
          </Suspense>
          {showNavGrid ? (
            <gridHelper
              args={[24, 12, "#3a9b96", "#6a604e"]}
              position={[0, 0.08, 0]}
              raycast={() => null}
            />
          ) : null}
        </Canvas>
      </SceneBoundary>
      <div
        className="scene-camera-controls"
        aria-label="Cámara del rancho"
        data-hud-slot="camera"
      >
        <button
          type="button"
          aria-label="Centrar cámara"
          onClick={() => setResetToken((token) => token + 1)}
        >
          <Crosshair />
        </button>
      </div>
      {process.env.NODE_ENV !== "production" ? (
        <>
          <button
            type="button"
            className="debug-toggle"
            onClick={() => setDebugOpen((value) => !value)}
            aria-expanded={debugOpen}
          >
            Rendimiento
          </button>
          {debugOpen ? (
            <aside className="debug-overlay" data-testid="v2-debug-overlay">
              <strong>Diagnóstico V2</strong>
              <dl>
                <div>
                  <dt>FPS</dt>
                  <dd>{perfStats?.fps ?? "—"}</dd>
                </div>
                <div>
                  <dt>Frame</dt>
                  <dd>{perfStats?.frameMs ?? "—"} ms</dd>
                </div>
                <div>
                  <dt>Draw calls</dt>
                  <dd>{perfStats?.calls ?? "—"}</dd>
                </div>
                <div>
                  <dt>Triángulos</dt>
                  <dd>{perfStats?.triangles ?? "—"}</dd>
                </div>
                <div>
                  <dt>Texturas</dt>
                  <dd>{perfStats?.textures ?? "—"}</dd>
                </div>
                <div>
                  <dt>Animados</dt>
                  <dd>
                    {
                      createSceneReadModel(game, selection)
                        .activeAnimatedEntities
                    }
                  </dd>
                </div>
                <div>
                  <dt>Velocidad</dt>
                  <dd>{game.clock.speed}×</dd>
                </div>
                <div>
                  <dt>Calidad</dt>
                  <dd>{quality.resolved}</dd>
                </div>
                <div>
                  <dt>Selección</dt>
                  <dd>{selection?.id ?? "ninguna"}</dd>
                </div>
                <div>
                  <dt>Cámara</dt>
                  <dd>
                    {cameraStats
                      ? `${cameraStats.x}, ${cameraStats.y}, ${cameraStats.z} · z${cameraStats.zoom}`
                      : "—"}
                  </dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={() => setShowPaths((value) => !value)}
              >
                <Route /> Rutas
              </button>
              <button
                type="button"
                onClick={() => setShowNavGrid((value) => !value)}
              >
                <Grid3X3 /> Navegación
              </button>
              <button
                type="button"
                onClick={() => setShowParcelGrid((value) => !value)}
              >
                <Grid3X3 /> Parcelas
              </button>
              <small>
                WebGL {renderer ? "activo" : "iniciando"} · giro{" "}
                {cameraStats?.rotation ?? rotation}
              </small>
            </aside>
          ) : null}
        </>
      ) : null}
      <div className="scene-help">
        Arrastra para mover · Rueda o pellizca para acercar
      </div>
    </div>
  );
}
