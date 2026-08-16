"use client";

import {
  Activity,
  AlertTriangle,
  BarChart3,
  Beef,
  Bell,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Cloud,
  Cog,
  Download,
  Droplets,
  Fuel,
  Gauge,
  Hammer,
  Home,
  MapPinned,
  Menu,
  PackageOpen,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Settings,
  ShieldAlert,
  ShoppingCart,
  Tractor,
  Upload,
  Users,
  Volume2,
  VolumeX,
  Wheat,
  Wrench,
  X,
} from "lucide-react";
import Image from "next/image";
import {
  type ChangeEvent,
  type ComponentType,
  type FormEvent,
  type SVGProps,
  useEffect,
  useCallback,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { SIMULATION_CONFIG } from "@/src/domain/config";
import type {
  DataMode,
  BuildableStructureType,
  GameState,
  QualityTier,
  RouteKey,
  Selection,
  Task,
  TaskStatus,
} from "@/src/domain/types";
import { sendMagicLink, supabaseConfigured } from "@/src/data/supabase-client";
import { RanchScene } from "@/src/scene/RanchScene";
import { validateBuildPreview } from "@/src/scene/adapters/build-preview";
import type { BuildPreview } from "@/src/scene/types";
import { es } from "@/src/i18n/es";
import { isSaleReady } from "@/src/simulation/engine";
import { useGameStore } from "@/src/state/game-store";
import { useAudioController } from "@/src/state/audio-controller";
import { V3_UI_FALLBACKS } from "@/src/assets/fallbacks/v3-fallbacks";
import { usePreferredV3AssetPath } from "@/src/assets/loaders/v3-assets";
import {
  GameTab,
  GameFilterPopover,
  GameWindow,
  NotificationFrame,
  ProgressBar as V3ProgressBar,
  ResourceBadge,
  StatusChip,
} from "@/src/ui/windows/GameWindow";
import { ContextualDock } from "@/src/ui/contextual/ContextualDock";
import {
  OrientationGate,
  usePortraitOrientation,
} from "@/src/ui/game-shell/OrientationGate";
import { isPhoneDensity, useHudDensity } from "@/src/ui/game-shell/hud-density";
import { HudLayoutDebug } from "@/src/ui/game-shell/HudLayoutDebug";
import { ScenarioObjectivePanel } from "@/src/ui/game-shell/ScenarioObjectivePanel";
import { useHudVariant } from "@/src/ui/game-shell/hud-variant";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

const NAV_ITEMS: Array<{ key: RouteKey; icon: Icon }> = [
  { key: "ranch", icon: Home },
  { key: "cattle", icon: Beef },
  { key: "resources", icon: PackageOpen },
  { key: "tasks", icon: CheckCircle2 },
  { key: "workers", icon: Users },
  { key: "equipment", icon: Tractor },
  { key: "finances", icon: BarChart3 },
  { key: "scenarios", icon: MapPinned },
  { key: "settings", icon: Settings },
];

const INSPECTOR_KIND_LABEL: Record<Selection["kind"], string> = {
  animal: "Animal",
  corral: "Corral",
  equipment: "Maquinaria",
  gate: "Puerta",
  parcel: "Parcela",
  resource: "Recurso",
  structure: "Estructura",
  worker: "Trabajador",
};

const subscribeToHydration = () => () => undefined;

const formatCurrency = (value: number, currency = "MXN") =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);

const formatNumber = (value: number, digits = 0) =>
  new Intl.NumberFormat("es-MX", {
    maximumFractionDigits: digits,
  }).format(value);

const dateTime = (iso: string) =>
  new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(iso));

function recordsForMode<T extends { dataMode: DataMode }>(
  records: T[],
  mode: DataMode,
) {
  return records.filter((record) => record.dataMode === mode);
}

function Metric({
  label,
  value,
  icon: Icon,
  tone,
  onClick,
  className,
}: {
  label: string;
  value: string;
  icon: Icon;
  tone?: "warning" | "critical";
  onClick?(): void;
  className?: string;
}) {
  return (
    <ResourceBadge
      label={label}
      value={value}
      icon={<Icon aria-hidden="true" />}
      tone={tone ?? "normal"}
      onClick={onClick}
      className={className}
    />
  );
}

function ProgressBar({
  value,
  dangerHigh = false,
  label,
}: {
  value: number;
  dangerHigh?: boolean;
  label: string;
}) {
  return <V3ProgressBar value={value} label={label} dangerHigh={dangerHigh} />;
}

function SectionHeading({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <header className="section-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {actions ? <div className="section-actions">{actions}</div> : null}
    </header>
  );
}

function TimeControls({
  game,
  setSpeed,
  compact,
}: {
  game: GameState;
  setSpeed(speed: 0 | 1 | 4 | 12): void;
  compact?: boolean;
}) {
  const disabled = game.settings.activeDataMode === "real";
  if (compact) {
    const activeSpeed = game.clock.speed === 0 ? 1 : game.clock.speed;
    const nextSpeed = activeSpeed === 1 ? 4 : activeSpeed === 4 ? 12 : 1;
    return (
      <div
        className="time-controls time-controls--compact"
        data-v3-asset-slot="hud.frame.time-controls"
        aria-label="Controles compactos del tiempo"
      >
        <button
          type="button"
          className={game.clock.speed === 0 ? "" : "active"}
          onClick={() => setSpeed(game.clock.speed === 0 ? activeSpeed : 0)}
          aria-label={
            game.clock.speed === 0 ? "Reanudar simulación" : "Pausar simulación"
          }
        >
          {game.clock.speed === 0 ? (
            <Play aria-hidden="true" />
          ) : (
            <Pause aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          onClick={() => setSpeed(nextSpeed)}
          disabled={disabled}
          aria-label={`Cambiar velocidad; actual ${activeSpeed}×`}
        >
          {activeSpeed}×
        </button>
      </div>
    );
  }
  const controls: Array<{ speed: 0 | 1 | 4 | 12; label: string; icon?: Icon }> =
    [
      { speed: 0, label: "Pausa", icon: Pause },
      { speed: 1, label: "1×", icon: Play },
      { speed: 4, label: "4×" },
      { speed: 12, label: "12×" },
    ];
  return (
    <div
      className="time-controls"
      data-v3-asset-slot="hud.frame.time-controls"
      aria-label="Controles del tiempo"
    >
      {controls.map(({ speed, label, icon: Icon }) => (
        <button
          key={speed}
          type="button"
          className={game.clock.speed === speed ? "active" : ""}
          onClick={() => setSpeed(speed)}
          disabled={disabled && speed !== 0}
          aria-label={speed === 0 ? "Pausar simulación" : `Velocidad ${label}`}
          title={
            disabled && speed !== 0
              ? "No disponible con registros reales"
              : undefined
          }
        >
          {Icon ? <Icon aria-hidden="true" /> : label}
        </button>
      ))}
    </div>
  );
}

function ForemanPanel({
  game,
  onNavigate,
}: {
  game: GameState;
  onNavigate(route: RouteKey): void;
}) {
  const mode = game.settings.activeDataMode;
  const severityOrder = { critical: 5, high: 4, medium: 3, low: 2, info: 1 };
  const alerts = recordsForMode(game.alerts, mode)
    .filter((alert) => alert.status === "active")
    .sort(
      (left, right) =>
        severityOrder[right.severity] - severityOrder[left.severity],
    )
    .slice(0, 5);
  return (
    <aside className="foreman-panel" data-hud-slot="foreman">
      <details>
        <summary>
          <span className="avatar avatar--foreman">MH</span>
          <span>
            <small>Capataz · Mateo Herrera</small>
            <strong>{alerts.length} prioridades</strong>
          </span>
          <Bell aria-hidden="true" />
        </summary>
        {alerts.length ? (
          <div className="alert-list">
            {alerts.map((alert, index) => (
              <button
                type="button"
                className={`alert-item alert-item--${alert.severity}`}
                key={`${alert.dataMode}-${alert.id}-${index}`}
                onClick={() => onNavigate(alert.route)}
              >
                <span className="alert-icon">
                  {alert.severity === "critical" ||
                  alert.severity === "high" ? (
                    <AlertTriangle aria-hidden="true" />
                  ) : (
                    <Activity aria-hidden="true" />
                  )}
                </span>
                <span>
                  <strong>{alert.title}</strong>
                  <small>{alert.message}</small>
                  <em>{alert.recommendedAction}</em>
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="empty-state compact">
            <CheckCircle2 aria-hidden="true" />
            <strong>Sin alertas activas</strong>
            <span>El turno está bajo control.</span>
          </div>
        )}
      </details>
    </aside>
  );
}

function Inspector({
  game,
  selection,
  onSelect,
}: {
  game: GameState;
  selection: Selection | null;
  onSelect(selection: Selection | null): void;
}) {
  const {
    sell,
    switchGate,
    buyParcel,
    addRefillTask,
    addMaintenanceTask,
    addMoveTask,
    addTask,
    assign,
    confirmSaleId,
    setConfirmSale,
  } = useGameStore();
  const mode = game.settings.activeDataMode;
  const [collapsedSelectionKey, setCollapsedSelectionKey] = useState<
    string | null
  >(null);
  if (!selection) return null;
  const selectionKey = `${selection.kind}:${selection.id}`;
  const collapsed = collapsedSelectionKey === selectionKey;

  if (collapsed) {
    return (
      <aside
        className="inspector inspector--collapsed"
        data-hud-slot="inspector"
        aria-label="Inspector contraído"
      >
        <button
          type="button"
          onClick={() => setCollapsedSelectionKey(null)}
          aria-label="Ampliar inspector"
        >
          <ChevronLeft aria-hidden="true" />
          <span>{INSPECTOR_KIND_LABEL[selection.kind]}</span>
        </button>
      </aside>
    );
  }

  const close = (
    <div className="inspector-controls">
      <button
        className="icon-button inspector-collapse"
        type="button"
        onClick={() => setCollapsedSelectionKey(selectionKey)}
        aria-label="Contraer inspector"
      >
        <ChevronRight />
      </button>
      <button
        className="icon-button inspector-close"
        type="button"
        onClick={() => onSelect(null)}
        aria-label="Cerrar inspector"
      >
        <X />
      </button>
    </div>
  );

  if (selection.kind === "animal") {
    const animal = game.animals.find(
      (item) => item.id === selection.id && item.dataMode === mode,
    );
    if (!animal) return <MissingInspector close={close} />;
    const corral = game.corrals.find((item) => item.id === animal.corralId);
    const destination = game.corrals.find(
      (item) => item.dataMode === mode && item.id !== animal.corralId,
    );
    return (
      <>
        <aside className="inspector" data-hud-slot="inspector">
          {close}
          <div className="inspector-kicker">Ganado · {animal.stage}</div>
          <h2>{animal.name ?? animal.earTag}</h2>
          <p className="inspector-subtitle">
            Arete {animal.earTag} ·{" "}
            {animal.sex === "female" ? "Hembra" : "Macho"} ·{" "}
            {corral?.name ?? "Sin corral"}
          </p>
          <div className="status-grid">
            <StatusLine label="Salud" value={animal.health} />
            <StatusLine label="Condición" value={animal.bodyCondition} />
            <StatusLine label="Hambre" value={animal.hunger} dangerHigh />
            <StatusLine label="Sed" value={animal.thirst} dangerHigh />
          </div>
          <dl className="detail-list">
            <div>
              <dt>Peso</dt>
              <dd>{formatNumber(animal.weightKg, 1)} kg</dd>
            </div>
            <div>
              <dt>Edad</dt>
              <dd>{animal.ageDays} días</dd>
            </div>
            <div>
              <dt>Reproducción</dt>
              <dd>{animal.reproductiveState}</dd>
            </div>
            <div>
              <dt>Valor estimado</dt>
              <dd>
                {formatCurrency(
                  animal.estimatedSaleValue,
                  game.settings.currency,
                )}
              </dd>
            </div>
          </dl>
          {isSaleReady(animal) && animal.status === "active" ? (
            <div className="sale-callout">
              <CheckCircle2 aria-hidden="true" />
              <span>
                <strong>Ventana óptima</strong>
                Cumple edad o peso objetivo de venta.
              </span>
            </div>
          ) : null}
          <div className="inspector-actions">
            <button
              type="button"
              className="button button--primary"
              disabled={animal.status !== "active" || mode === "real"}
              title={
                mode === "real"
                  ? "Usa una operación real explícita en la integración en nube."
                  : undefined
              }
              onClick={() => setConfirmSale(animal.id)}
            >
              <CircleDollarSign /> Vender
            </button>
            <button
              type="button"
              className="button button--secondary"
              disabled={
                !destination ||
                !animal.corralId ||
                animal.status !== "active" ||
                mode === "real"
              }
              onClick={() =>
                destination && animal.corralId
                  ? addMoveTask([animal.id], animal.corralId, destination.id)
                  : undefined
              }
            >
              <MapPinned /> Mover
            </button>
          </div>
          <div className="context-actions">
            <h3>Operaciones sanitarias</h3>
            <div>
              <button
                type="button"
                disabled={mode === "real" || animal.status !== "active"}
                onClick={() =>
                  addTask({
                    type: "inspect_animal",
                    title: `Inspeccionar ${animal.name ?? animal.earTag}`,
                    description: "Registrar condición, estrés y hallazgos.",
                    relatedEntityId: animal.id,
                    relatedEntityKind: "animal",
                    animalIds: [animal.id],
                  })
                }
              >
                Inspeccionar
              </button>
              <button
                type="button"
                disabled={mode === "real" || animal.status !== "active"}
                onClick={() =>
                  addTask({
                    type: "vaccinate",
                    title: `Vacunar ${animal.name ?? animal.earTag}`,
                    description: "Aplicar y registrar una dosis de vacuna.",
                    relatedEntityId: animal.id,
                    relatedEntityKind: "animal",
                    animalIds: [animal.id],
                    requiredResources: { vaccines: 1 },
                  })
                }
              >
                Vacunar
              </button>
              <button
                type="button"
                disabled={mode === "real" || animal.status !== "active"}
                onClick={() =>
                  addTask({
                    type: "medicate",
                    title: `Medicar ${animal.name ?? animal.earTag}`,
                    description: "Aplicar y registrar el tratamiento indicado.",
                    relatedEntityId: animal.id,
                    relatedEntityKind: "animal",
                    animalIds: [animal.id],
                    requiredResources: { medicine: 1 },
                  })
                }
              >
                Medicar
              </button>
              <button
                type="button"
                disabled={mode === "real" || animal.status !== "active"}
                onClick={() =>
                  addTask({
                    type: "attach_tag",
                    title: `Reponer arete de ${animal.name ?? animal.earTag}`,
                    description:
                      "Colocar un arete de reemplazo y actualizar el registro.",
                    relatedEntityId: animal.id,
                    relatedEntityKind: "animal",
                    animalIds: [animal.id],
                  })
                }
              >
                Reponer arete
              </button>
              {animal.sex === "female" && animal.stage === "vaca" ? (
                <button
                  type="button"
                  disabled={mode === "real" || animal.status !== "active"}
                  onClick={() =>
                    addTask({
                      type: "pregnancy_check",
                      title: `Revisar preñez de ${animal.name ?? animal.earTag}`,
                      description:
                        "Confirmar estado reproductivo y registrar hallazgos.",
                      relatedEntityId: animal.id,
                      relatedEntityKind: "animal",
                      animalIds: [animal.id],
                    })
                  }
                >
                  Revisar preñez
                </button>
              ) : null}
            </div>
          </div>
          <History
            items={animal.history.map((item) => ({
              title: item.label,
              detail: item.detail,
              at: item.at,
            }))}
          />
        </aside>
        {confirmSaleId === animal.id ? (
          <div className="modal-backdrop" role="presentation">
            <div
              className="confirm-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="sale-title"
            >
              <span className="dialog-icon">
                <CircleDollarSign />
              </span>
              <h2 id="sale-title">¿Confirmar venta?</h2>
              <p>
                {animal.name ?? animal.earTag} se venderá por{" "}
                {formatCurrency(
                  animal.estimatedSaleValue,
                  game.settings.currency,
                )}
                . El historial se conservará.
              </p>
              <div>
                <button
                  type="button"
                  className="button button--secondary"
                  onClick={() => setConfirmSale(null)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="button button--danger"
                  onClick={() => {
                    sell(animal.id);
                    setConfirmSale(null);
                  }}
                >
                  Sí, vender
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </>
    );
  }

  if (selection.kind === "structure") {
    const structure = game.structures.find(
      (item) => item.id === selection.id && item.dataMode === mode,
    );
    if (!structure) return <MissingInspector close={close} />;
    const fill = structure.capacity
      ? (structure.occupancy / structure.capacity) * 100
      : 0;
    const refillable = ["feeder", "trough"].includes(structure.type);
    return (
      <aside className="inspector" data-hud-slot="inspector">
        {close}
        <div className="inspector-kicker">
          Infraestructura · {structure.type}
        </div>
        <h2>{structure.name}</h2>
        <p className="inspector-subtitle">
          Celda {structure.x + 1}-{structure.y + 1}
        </p>
        <StatusLine label="Condición" value={structure.condition} />
        <StatusLine label="Ocupación" value={fill} />
        <dl className="detail-list">
          <div>
            <dt>Disponible</dt>
            <dd>{formatNumber(structure.capacity - structure.occupancy, 1)}</dd>
          </div>
          <div>
            <dt>Mantenimiento</dt>
            <dd>{structure.maintenanceState}</dd>
          </div>
          <div>
            <dt>Corral</dt>
            <dd>
              {game.corrals.find((item) => item.id === structure.corralId)
                ?.name ?? "General"}
            </dd>
          </div>
        </dl>
        <button
          type="button"
          className="button button--primary full"
          disabled={
            !refillable ||
            mode === "real" ||
            structure.occupancy >= structure.capacity
          }
          onClick={() => addRefillTask(structure.id)}
          title={
            !refillable ? "Esta estructura no requiere relleno" : undefined
          }
        >
          <Plus /> Crear tarea de relleno
        </button>
      </aside>
    );
  }

  if (selection.kind === "corral") {
    const corral = game.corrals.find(
      (item) => item.id === selection.id && item.dataMode === mode,
    );
    if (!corral) return <MissingInspector close={close} />;
    const herd = game.animals.filter(
      (animal) =>
        animal.dataMode === mode &&
        animal.status === "active" &&
        animal.corralId === corral.id,
    );
    const feeders = corral.feederStructureIds
      .map((id) => game.structures.find((structure) => structure.id === id))
      .filter((structure) => structure?.dataMode === mode);
    const troughs = corral.troughStructureIds
      .map((id) => game.structures.find((structure) => structure.id === id))
      .filter((structure) => structure?.dataMode === mode);
    const refillTarget = [...feeders, ...troughs].find(
      (structure) => structure && structure.occupancy < structure.capacity,
    );
    return (
      <aside className="inspector" data-hud-slot="inspector">
        {close}
        <div className="inspector-kicker">Instalación ganadera</div>
        <h2>{corral.name}</h2>
        <p className="inspector-subtitle">
          {herd.length} de {corral.capacity} espacios ocupados
        </p>
        <StatusLine
          label="Ocupación"
          value={(herd.length / Math.max(1, corral.capacity)) * 100}
        />
        <dl className="detail-list">
          <div>
            <dt>Animales activos</dt>
            <dd>{herd.length}</dd>
          </div>
          <div>
            <dt>Comederos</dt>
            <dd>{feeders.length}</dd>
          </div>
          <div>
            <dt>Bebederos</dt>
            <dd>{troughs.length}</dd>
          </div>
          <div>
            <dt>Celdas</dt>
            <dd>{corral.cells.length}</dd>
          </div>
        </dl>
        <button
          type="button"
          className="button button--primary full"
          disabled={!refillTarget || mode === "real"}
          onClick={() => refillTarget && addRefillTask(refillTarget.id)}
          title={
            !refillTarget
              ? "Los comederos y bebederos ya están a capacidad."
              : undefined
          }
        >
          <Plus /> Atender siguiente relleno
        </button>
      </aside>
    );
  }

  if (selection.kind === "gate") {
    const gate = game.gates.find(
      (item) => item.id === selection.id && item.dataMode === mode,
    );
    if (!gate) return <MissingInspector close={close} />;
    return (
      <aside className="inspector" data-hud-slot="inspector">
        {close}
        <div className="inspector-kicker">Control de paso</div>
        <h2>{gate.name}</h2>
        <p className="inspector-subtitle">
          {gate.isOpen ? "Abierta" : "Cerrada"} · conecta{" "}
          {gate.connects.join(" / ")}
        </p>
        <StatusLine label="Condición" value={gate.condition} />
        <button
          type="button"
          className="button button--primary full"
          onClick={() => switchGate(gate.id)}
          disabled={gate.condition < 25}
        >
          {gate.isOpen ? "Cerrar puerta" : "Abrir puerta"}
        </button>
        <button
          type="button"
          className="button button--secondary full"
          disabled={mode === "real" || gate.condition >= 100}
          onClick={() =>
            addTask({
              type: "repair_gate",
              title: `Reparar ${gate.name}`,
              description: "Ajustar bisagras, cierre y condición general.",
              relatedEntityId: gate.id,
              relatedEntityKind: "gate",
              requiredResources: { diesel: 2 },
            })
          }
        >
          <Wrench /> Programar reparación
        </button>
      </aside>
    );
  }

  if (selection.kind === "parcel") {
    const parcel = game.parcels.find(
      (item) => item.id === selection.id && item.dataMode === mode,
    );
    if (!parcel) return <MissingInspector close={close} />;
    const eligible =
      !parcel.owned &&
      game.parcels.some(
        (candidate) =>
          candidate.dataMode === mode &&
          candidate.owned &&
          Math.abs(candidate.x - parcel.x) +
            Math.abs(candidate.y - parcel.y) ===
            1,
      );
    return (
      <aside className="inspector" data-hud-slot="inspector">
        {close}
        <div className="inspector-kicker">
          Parcela {parcel.x + 1}-{parcel.y + 1}
        </div>
        <h2>{parcel.owned ? "Terreno propio" : "Terreno disponible"}</h2>
        <p className="inspector-subtitle">
          {parcel.owned
            ? "Integrado a la operación"
            : "Debe colindar con el rancho"}
        </p>
        <dl className="detail-list">
          <div>
            <dt>Precio</dt>
            <dd>{formatCurrency(parcel.price, game.settings.currency)}</dd>
          </div>
          <div>
            <dt>Elegible</dt>
            <dd>
              {parcel.owned ? "Ya es propia" : eligible ? "Sí" : "No colinda"}
            </dd>
          </div>
        </dl>
        <button
          type="button"
          className="button button--primary full"
          disabled={parcel.owned || !eligible || mode === "real"}
          onClick={() => buyParcel(parcel.id)}
          title={
            !eligible && !parcel.owned
              ? "Solo se permiten parcelas ortogonalmente adyacentes."
              : undefined
          }
        >
          <ShoppingCart /> Comprar parcela
        </button>
      </aside>
    );
  }

  if (selection.kind === "equipment") {
    const equipment = game.equipment.find(
      (item) => item.id === selection.id && item.dataMode === mode,
    );
    if (!equipment) return <MissingInspector close={close} />;
    return (
      <aside className="inspector" data-hud-slot="inspector">
        {close}
        <div className="inspector-kicker">Maquinaria · {equipment.kind}</div>
        <h2>{equipment.name}</h2>
        <p className="inspector-subtitle">
          {equipment.available ? "Disponible" : "Reservada"}
        </p>
        <StatusLine label="Condición" value={equipment.condition} />
        <StatusLine label="Combustible" value={equipment.fuelLevel} />
        <dl className="detail-list">
          <div>
            <dt>Horas</dt>
            <dd>{formatNumber(equipment.operatingHours, 1)}</dd>
          </div>
          <div>
            <dt>Próximo servicio</dt>
            <dd>{formatNumber(equipment.maintenanceThreshold, 0)} h</dd>
          </div>
        </dl>
        <button
          type="button"
          className="button button--primary full"
          onClick={() => addMaintenanceTask(equipment.id)}
          disabled={!equipment.available || mode === "real"}
        >
          <Wrench /> Programar mantenimiento
        </button>
        <History
          items={equipment.maintenanceHistory.map((item) => ({
            title: item.label,
            detail: item.detail,
            at: item.at,
          }))}
        />
      </aside>
    );
  }

  if (selection.kind === "worker") {
    const worker = game.workers.find(
      (item) => item.id === selection.id && item.dataMode === mode,
    );
    if (!worker) return <MissingInspector close={close} />;
    return (
      <aside className="inspector" data-hud-slot="inspector">
        {close}
        <div className="inspector-kicker">
          {worker.role === "foreman" ? "Capataz" : "Mano derecha"}
        </div>
        <h2>{worker.name}</h2>
        <p className="inspector-subtitle">
          {worker.available ? "Disponible" : "En tarea"}
        </p>
        <StatusLine label="Energía" value={worker.energy} />
        <StatusLine label="Experiencia" value={worker.experience} />
        <div className="tag-row">
          {worker.skills.map((skill) => (
            <span className="tag" key={skill}>
              {skill}
            </span>
          ))}
        </div>
        <dl className="detail-list">
          <div>
            <dt>Jornal</dt>
            <dd>{formatCurrency(worker.wagePerDay, game.settings.currency)}</dd>
          </div>
          <div>
            <dt>Tareas completas</dt>
            <dd>{worker.taskHistory.length}</dd>
          </div>
        </dl>
        <label>
          Asignar una tarea disponible
          <select
            value=""
            disabled={!worker.available || mode === "real"}
            onChange={(event) =>
              event.target.value && assign(event.target.value, worker.id)
            }
          >
            <option value="">Seleccionar tarea…</option>
            {recordsForMode(game.tasks, mode)
              .filter((task) => ["queued", "blocked"].includes(task.status))
              .map((task) => (
                <option key={task.id} value={task.id}>
                  {task.title}
                </option>
              ))}
          </select>
        </label>
        <History
          items={worker.taskHistory
            .map((taskId) => game.tasks.find((task) => task.id === taskId))
            .filter((task): task is Task => Boolean(task))
            .map((task) => ({
              title: task.title,
              detail: task.result ?? "Tarea completada.",
              at: task.completedAt ?? task.updatedAt,
            }))}
        />
      </aside>
    );
  }

  return <MissingInspector close={close} />;
}

function MissingInspector({ close }: { close: React.ReactNode }) {
  return (
    <aside className="inspector empty-state" data-hud-slot="inspector">
      {close}
      <PackageOpen aria-hidden="true" />
      <strong>Registro no disponible</strong>
      <span>No existe en el modo de datos activo.</span>
    </aside>
  );
}

function StatusLine({
  label,
  value,
  dangerHigh,
}: {
  label: string;
  value: number;
  dangerHigh?: boolean;
}) {
  return (
    <div className="status-line">
      <span>
        <b>{label}</b>
        <em>{formatNumber(value, 0)}%</em>
      </span>
      <ProgressBar label={label} value={value} dangerHigh={dangerHigh} />
    </div>
  );
}

function History({
  items,
}: {
  items: Array<{ title: string; detail: string; at: string }>;
}) {
  return (
    <div className="history">
      <h3>Historial reciente</h3>
      {items.slice(0, 3).map((item, index) => (
        <div className="history-item" key={`${item.at}-${index}`}>
          <span />
          <div>
            <strong>{item.title}</strong>
            <p>{item.detail}</p>
            <small>{dateTime(item.at)}</small>
          </div>
        </div>
      ))}
    </div>
  );
}

function RanchView({
  game,
  selection,
  onSelect,
  inputLocked,
}: {
  game: GameState;
  selection: Selection | null;
  onSelect(selection: Selection): void;
  inputLocked: boolean;
}) {
  const { construct, setRoute, buildUi, setBuildMode, setBuildType } =
    useGameStore();
  const buildMode = buildUi.active;
  const buildType = buildUi.type;
  const buildRotation = buildUi.rotation;
  const mode = game.settings.activeDataMode;
  const animals = recordsForMode(game.animals, mode).filter(
    (animal) => animal.status === "active",
  );
  const selectedParcel =
    selection?.kind === "parcel"
      ? game.parcels.find(
          (parcel) => parcel.id === selection.id && parcel.dataMode === mode,
        )
      : null;
  const buildValidation =
    buildMode && selectedParcel
      ? validateBuildPreview(
          game,
          mode,
          buildType,
          selectedParcel.x,
          selectedParcel.y,
        )
      : {
          valid: false,
          reason: "Selecciona una parcela para ver la huella.",
        };
  const buildPreview: BuildPreview = {
    active: buildMode,
    type: buildType,
    logical: selectedParcel
      ? { x: selectedParcel.x, y: selectedParcel.y }
      : null,
    rotation: buildRotation,
    valid: buildValidation.valid,
    reason: buildValidation.reason,
  };
  const ownedCells = game.parcels.filter(
    (parcel) => parcel.dataMode === mode && parcel.owned,
  );
  return (
    <>
      {buildMode ? (
        <div
          className="build-strip"
          data-testid="v2-build-mode"
          data-hud-slot="build"
          data-v3-asset-slot="hud.frame.build-tray"
        >
          <div>
            <span className="eyebrow">Modo construcción</span>
            <strong>Elige una mejora y una celda propia libre</strong>
          </div>
          <select
            value={buildType}
            onChange={(event) =>
              setBuildType(event.target.value as BuildableStructureType)
            }
            aria-label="Tipo de mejora"
          >
            <option value="feeder">
              Comedero · {formatCurrency(SIMULATION_CONFIG.buildCosts.feeder)}
            </option>
            <option value="trough">
              Bebedero · {formatCurrency(SIMULATION_CONFIG.buildCosts.trough)}
            </option>
            <option value="gate">
              Puerta · {formatCurrency(SIMULATION_CONFIG.buildCosts.gate)}
            </option>
            <option value="corral_extension">
              Extensión de corral ·{" "}
              {formatCurrency(SIMULATION_CONFIG.buildCosts.corral_extension)}
            </option>
            <option value="water_tank">
              Tanque de agua ·{" "}
              {formatCurrency(SIMULATION_CONFIG.buildCosts.water_tank)}
            </option>
            <option value="feed_storage">
              Ampliar almacén ·{" "}
              {formatCurrency(SIMULATION_CONFIG.buildCosts.feed_storage)}
            </option>
          </select>
          <select
            value={selectedParcel?.owned ? selectedParcel.id : ""}
            onChange={(event) => {
              if (event.target.value)
                onSelect({ kind: "parcel", id: event.target.value });
            }}
            aria-label="Celda de construcción"
          >
            <option value="">Selecciona una celda</option>
            {ownedCells.map((parcel) => {
              const occupied =
                game.structures.some(
                  (structure) =>
                    structure.dataMode === mode &&
                    structure.x === parcel.x &&
                    structure.y === parcel.y,
                ) ||
                game.gates.some(
                  (gate) =>
                    gate.dataMode === mode &&
                    gate.x === parcel.x &&
                    gate.y === parcel.y,
                );
              return (
                <option key={parcel.id} value={parcel.id}>
                  Celda {parcel.x + 1}-{parcel.y + 1}
                  {occupied ? " · ocupada" : ""}
                </option>
              );
            })}
          </select>
          <button
            type="button"
            className="button button--primary"
            disabled={!buildValidation.valid}
            onClick={() =>
              selectedParcel &&
              construct(buildType, selectedParcel.x, selectedParcel.y)
            }
          >
            <Hammer /> Confirmar obra
          </button>
          <button
            type="button"
            className="button button--secondary"
            onClick={() => setBuildMode(false)}
          >
            <X /> Cancelar
          </button>
          <span
            className={`build-validation ${
              buildValidation.valid
                ? "build-validation--valid"
                : "build-validation--invalid"
            }`}
            role="status"
          >
            {buildValidation.valid ? <Check /> : <AlertTriangle />}
            {buildValidation.reason}
          </span>
        </div>
      ) : null}
      <div className="ranch-layout">
        <section className="map-card">
          <div className="card-header">
            <div>
              <span className="eyebrow">12 × 10 parcelas</span>
              <h2>Mapa de La Frontera</h2>
            </div>
            <div className="legend">
              <span>
                <i className="legend-owned" />
                Propio
              </span>
              <span>
                <i className="legend-open" />
                Disponible
              </span>
              <span>
                <i className="legend-alert" />
                Atención
              </span>
            </div>
          </div>
          <RanchScene
            game={game}
            selection={selection}
            buildPreview={buildPreview}
            inputLocked={inputLocked}
            onSelect={onSelect}
            onClear={() => useGameStore.getState().select(null)}
          />
          <div
            className="map-accessible-list"
            aria-label="Alternativa de teclado al mapa"
          >
            <strong>Selección rápida</strong>
            <div>
              {animals.slice(0, 6).map((animal) => (
                <button
                  type="button"
                  key={animal.id}
                  onClick={() => onSelect({ kind: "animal", id: animal.id })}
                >
                  {animal.name ?? animal.earTag}
                </button>
              ))}
              {recordsForMode(game.gates, mode).map((gate) => (
                <button
                  type="button"
                  key={gate.id}
                  onClick={() => onSelect({ kind: "gate", id: gate.id })}
                >
                  {gate.name}
                </button>
              ))}
              {recordsForMode(game.corrals, mode).map((corral) => (
                <button
                  type="button"
                  key={corral.id}
                  onClick={() => onSelect({ kind: "corral", id: corral.id })}
                >
                  {corral.name}
                </button>
              ))}
              {recordsForMode(game.structures, mode).map((structure) => (
                <button
                  type="button"
                  key={structure.id}
                  onClick={() =>
                    onSelect({ kind: "structure", id: structure.id })
                  }
                >
                  {structure.name}
                </button>
              ))}
              {recordsForMode(game.workers, mode).map((worker) => (
                <button
                  type="button"
                  key={worker.id}
                  onClick={() => onSelect({ kind: "worker", id: worker.id })}
                >
                  {worker.name}
                </button>
              ))}
              {recordsForMode(game.equipment, mode).map((equipment) => (
                <button
                  type="button"
                  key={equipment.id}
                  onClick={() =>
                    onSelect({ kind: "equipment", id: equipment.id })
                  }
                >
                  {equipment.name}
                </button>
              ))}
              {recordsForMode(game.parcels, mode)
                .filter(
                  (parcel) =>
                    !parcel.owned &&
                    game.parcels.some(
                      (candidate) =>
                        candidate.dataMode === mode &&
                        candidate.owned &&
                        Math.abs(candidate.x - parcel.x) +
                          Math.abs(candidate.y - parcel.y) ===
                          1,
                    ),
                )
                .slice(0, 6)
                .map((parcel) => (
                  <button
                    type="button"
                    key={parcel.id}
                    onClick={() => onSelect({ kind: "parcel", id: parcel.id })}
                  >
                    Parcela {parcel.x + 1}-{parcel.y + 1}
                  </button>
                ))}
            </div>
          </div>
        </section>
        {!buildMode ? (
          <Inspector
            game={game}
            selection={selection}
            onSelect={(next) =>
              next ? onSelect(next) : useGameStore.getState().select(null)
            }
          />
        ) : null}
        {!buildMode ? <ForemanPanel game={game} onNavigate={setRoute} /> : null}
      </div>
    </>
  );
}

function CattleView({
  game,
  onSelect,
}: {
  game: GameState;
  onSelect(selection: Selection): void;
}) {
  const [search, setSearch] = useState("");
  const [stage, setStage] = useState("all");
  const [sex, setSex] = useState("all");
  const [corral, setCorral] = useState("all");
  const [health, setHealth] = useState("all");
  const [reproduction, setReproduction] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [saleOnly, setSaleOnly] = useState(false);
  const { sell } = useGameStore();
  const mode = game.settings.activeDataMode;
  const animals = recordsForMode(game.animals, mode)
    .filter((animal) => {
      const query = search.trim().toLowerCase();
      return (
        (!query ||
          animal.earTag.toLowerCase().includes(query) ||
          animal.name?.toLowerCase().includes(query)) &&
        (stage === "all" || animal.stage === stage) &&
        (sex === "all" || animal.sex === sex) &&
        (corral === "all" || animal.corralId === corral) &&
        (health === "all" ||
          (health === "healthy" ? animal.health >= 70 : animal.health < 70)) &&
        (reproduction === "all" || animal.reproductiveState === reproduction) &&
        (!saleOnly || isSaleReady(animal))
      );
    })
    .sort((left, right) => {
      if (sortBy === "weight_desc") return right.weightKg - left.weightKg;
      if (sortBy === "health_asc") return left.health - right.health;
      if (sortBy === "value_desc")
        return right.estimatedSaleValue - left.estimatedSaleValue;
      return (left.name ?? left.earTag).localeCompare(
        right.name ?? right.earTag,
        "es",
      );
    });
  return (
    <>
      <SectionHeading
        {...es.views.cattle}
        actions={
          <span className="result-count">{animals.length} registros</span>
        }
      />
      <GameFilterPopover summary="Filtros del hato">
        <div className="filter-bar">
          <label className="search-field">
            <Search />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por arete o nombre"
            />
          </label>
          <select
            value={stage}
            onChange={(event) => setStage(event.target.value)}
            aria-label="Filtrar por etapa"
          >
            <option value="all">Todas las etapas</option>
            {["becerra", "becerro", "vaquilla", "torete", "vaca", "toro"].map(
              (value) => (
                <option key={value}>{value}</option>
              ),
            )}
          </select>
          <select
            value={sex}
            onChange={(event) => setSex(event.target.value)}
            aria-label="Filtrar por sexo"
          >
            <option value="all">Ambos sexos</option>
            <option value="female">Hembras</option>
            <option value="male">Machos</option>
          </select>
          <select
            value={corral}
            onChange={(event) => setCorral(event.target.value)}
            aria-label="Filtrar por corral"
          >
            <option value="all">Todos los corrales</option>
            {recordsForMode(game.corrals, mode).map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <select
            value={health}
            onChange={(event) => setHealth(event.target.value)}
            aria-label="Filtrar por salud"
          >
            <option value="all">Toda salud</option>
            <option value="healthy">Salud ≥ 70</option>
            <option value="risk">Salud en riesgo</option>
          </select>
          <select
            value={reproduction}
            onChange={(event) => setReproduction(event.target.value)}
            aria-label="Filtrar por estado reproductivo"
          >
            <option value="all">Toda reproducción</option>
            <option value="none">Sin estado</option>
            <option value="open">Abierta</option>
            <option value="pregnant">Preñada</option>
            <option value="postpartum">Posparto</option>
          </select>
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            aria-label="Ordenar ganado"
          >
            <option value="name">Ordenar por nombre</option>
            <option value="weight_desc">Mayor peso</option>
            <option value="health_asc">Menor salud</option>
            <option value="value_desc">Mayor valor</option>
          </select>
          <label className="checkbox-chip">
            <input
              type="checkbox"
              checked={saleOnly}
              onChange={(event) => setSaleOnly(event.target.checked)}
            />{" "}
            Venta óptima
          </label>
        </div>
      </GameFilterPopover>
      {animals.length ? (
        <div className="data-table-shell">
          <table className="data-table cattle-table">
            <thead>
              <tr>
                <th>Animal</th>
                <th>Etapa</th>
                <th>Peso</th>
                <th>Salud</th>
                <th>Hambre / sed</th>
                <th>Corral</th>
                <th>Valor</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {animals.map((animal) => (
                <tr
                  key={`${animal.dataMode}-${animal.id}`}
                  className={animal.status === "sold" ? "row-muted" : ""}
                >
                  <td>
                    <button
                      className="entity-link"
                      type="button"
                      onClick={() =>
                        onSelect({ kind: "animal", id: animal.id })
                      }
                    >
                      <span className={`cow-dot cow-dot--${animal.sex}`} />
                      <span>
                        <strong>{animal.name ?? animal.earTag}</strong>
                        <small>
                          {animal.earTag} ·{" "}
                          {animal.status === "sold"
                            ? "Vendido"
                            : animal.reproductiveState}
                        </small>
                      </span>
                    </button>
                  </td>
                  <td>
                    <span className="tag">{animal.stage}</span>
                  </td>
                  <td>{formatNumber(animal.weightKg, 1)} kg</td>
                  <td>
                    <span className="value-with-bar">
                      {formatNumber(animal.health)}%
                      <ProgressBar
                        label={`Salud de ${animal.earTag}`}
                        value={animal.health}
                      />
                    </span>
                  </td>
                  <td>
                    {formatNumber(animal.hunger)} /{" "}
                    {formatNumber(animal.thirst)}
                  </td>
                  <td>
                    {game.corrals.find((item) => item.id === animal.corralId)
                      ?.name ?? "—"}
                  </td>
                  <td>
                    <strong>
                      {formatCurrency(
                        animal.estimatedSaleValue,
                        game.settings.currency,
                      )}
                    </strong>
                    {isSaleReady(animal) && animal.status === "active" ? (
                      <small className="sale-ready">Óptimo</small>
                    ) : null}
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        onClick={() =>
                          onSelect({ kind: "animal", id: animal.id })
                        }
                      >
                        Ver
                      </button>
                      <button
                        type="button"
                        disabled={animal.status !== "active" || mode === "real"}
                        onClick={() =>
                          window.confirm(
                            `¿Vender ${animal.name ?? animal.earTag} por ${formatCurrency(animal.estimatedSaleValue, game.settings.currency)}?`,
                          ) && sell(animal.id)
                        }
                      >
                        Vender
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <Beef />
          <strong>No hay ganado en esta vista</strong>
          <span>Ajusta los filtros o añade registros al modo activo.</span>
        </div>
      )}
    </>
  );
}

function ResourcesView({ game }: { game: GameState }) {
  const mode = game.settings.activeDataMode;
  const resources = recordsForMode(game.resources, mode);
  const { purchaseResource } = useGameStore();
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  return (
    <>
      <SectionHeading {...es.views.resources} />
      {resources.length ? (
        <div className="resource-grid">
          {resources.map((resource) => {
            const capacityPercent = (resource.stock / resource.capacity) * 100;
            const days = resource.estimatedDailyConsumption
              ? resource.stock / resource.estimatedDailyConsumption
              : Infinity;
            const quantity =
              quantities[resource.type] ??
              Math.max(1, Math.round(resource.capacity * 0.05));
            return (
              <article className="resource-card" key={resource.id}>
                <header>
                  <span
                    className={`resource-icon resource-icon--${resource.type}`}
                  >
                    {resource.type === "water" ? (
                      <Droplets />
                    ) : ["diesel", "gasoline"].includes(resource.type) ? (
                      <Fuel />
                    ) : (
                      <Wheat />
                    )}
                  </span>
                  <div>
                    <small>{resource.unit}</small>
                    <h2>{resource.name}</h2>
                  </div>
                  <span
                    className={
                      resource.stock <= resource.reorderPoint
                        ? "status-pill status-pill--danger"
                        : "status-pill"
                    }
                  >
                    {resource.stock <= resource.reorderPoint
                      ? "Reordenar"
                      : "En control"}
                  </span>
                </header>
                <div className="resource-number">
                  <strong>{formatNumber(resource.stock, 1)}</strong>
                  <span>
                    de {formatNumber(resource.capacity)} {resource.unit}
                  </span>
                </div>
                <ProgressBar
                  label={`Nivel de ${resource.name}`}
                  value={capacityPercent}
                />
                <dl className="detail-list compact">
                  <div>
                    <dt>Días estimados</dt>
                    <dd>
                      {Number.isFinite(days) ? formatNumber(days, 1) : "—"}
                    </dd>
                  </div>
                  <div>
                    <dt>Punto de reorden</dt>
                    <dd>
                      {formatNumber(resource.reorderPoint)} {resource.unit}
                    </dd>
                  </div>
                  <div>
                    <dt>Precio unitario</dt>
                    <dd>
                      {formatCurrency(
                        resource.purchasePrice,
                        game.settings.currency,
                      )}
                    </dd>
                  </div>
                </dl>
                <div className="purchase-row">
                  <input
                    type="number"
                    min="1"
                    max={Math.max(1, resource.capacity - resource.stock)}
                    value={quantity}
                    onChange={(event) =>
                      setQuantities((current) => ({
                        ...current,
                        [resource.type]: Number(event.target.value),
                      }))
                    }
                    aria-label={`Cantidad de ${resource.name}`}
                  />
                  <button
                    type="button"
                    className="button button--primary"
                    disabled={mode === "real"}
                    onClick={() => purchaseResource(resource.type, quantity)}
                  >
                    <ShoppingCart /> Comprar
                  </button>
                </div>
                <details>
                  <summary>Últimos movimientos</summary>
                  {resource.movements.slice(0, 3).map((movement) => (
                    <p key={movement.id}>
                      <b>
                        {movement.quantity > 0 ? "+" : ""}
                        {formatNumber(movement.quantity, 1)} {resource.unit}
                      </b>{" "}
                      {movement.reason}
                      <small>{dateTime(movement.at)}</small>
                    </p>
                  ))}
                </details>
              </article>
            );
          })}
        </div>
      ) : (
        <RealEmpty entity="inventario" />
      )}
    </>
  );
}

const TASK_COLUMNS: Array<{
  key: string;
  title: string;
  statuses: TaskStatus[];
}> = [
  { key: "queue", title: "Por atender", statuses: ["queued", "assigned"] },
  {
    key: "active",
    title: "En operación",
    statuses: ["in_progress", "blocked"],
  },
  { key: "done", title: "Resultados", statuses: ["completed", "failed"] },
];

function TasksView({ game }: { game: GameState }) {
  const mode = game.settings.activeDataMode;
  const tasks = recordsForMode(game.tasks, mode);
  const workers = recordsForMode(game.workers, mode);
  const { assign, addTask } = useGameStore();
  const createInspection = () =>
    addTask({
      type: "inspect_animal",
      title: "Inspección sanitaria",
      description: "Revisar el animal seleccionado y registrar hallazgos.",
      relatedEntityId: recordsForMode(game.animals, mode).find(
        (animal) => animal.status === "active",
      )?.id,
      relatedEntityKind: "animal",
    });
  const createRepair = () =>
    addTask({
      type: "repair_gate",
      title: "Reparar Puerta Sur",
      description: "Ajustar bisagras, cierre y condición general.",
      relatedEntityId: "gate-south-west",
      relatedEntityKind: "gate",
      requiredResources: { diesel: 2 },
    });
  const createFeedPurchase = () =>
    addTask({
      type: "buy_feed",
      title: "Comprar lote de forraje",
      description:
        "Recibir 200 kg de maíz, 250 kg de alfalfa y 150 kg de paja.",
      priority: 3,
      relatedEntityId: "structure-feed-warehouse",
      relatedEntityKind: "structure",
      requiredResources: { corn: 200, alfalfa: 250, straw: 150 },
      requiredEquipmentId: "equipment-pickup",
    });
  return (
    <>
      <SectionHeading
        {...es.views.tasks}
        actions={
          <>
            <button
              type="button"
              className="button button--secondary"
              disabled={mode === "real"}
              onClick={createInspection}
            >
              <Plus /> Inspección
            </button>
            <button
              type="button"
              className="button button--primary"
              disabled={mode === "real"}
              onClick={createRepair}
            >
              <Wrench /> Reparar puerta
            </button>
            <button
              type="button"
              className="button button--secondary"
              disabled={mode === "real"}
              onClick={createFeedPurchase}
            >
              <ShoppingCart /> Programar forraje
            </button>
          </>
        }
      />
      {tasks.length ? (
        <div className="task-board">
          {TASK_COLUMNS.map((column) => {
            const columnTasks = tasks.filter((task) =>
              column.statuses.includes(task.status),
            );
            return (
              <section className="task-column" key={column.key}>
                <header>
                  <h2>{column.title}</h2>
                  <span>{columnTasks.length}</span>
                </header>
                <div>
                  {columnTasks.map((task) => {
                    const progress = Math.min(
                      100,
                      (task.progressMinutes / task.durationMinutes) * 100,
                    );
                    return (
                      <article
                        className={`task-card task-card--${task.status}`}
                        key={task.id}
                      >
                        <div className="task-meta">
                          <span
                            className={`priority priority--${task.priority}`}
                          >
                            P{task.priority}
                          </span>
                          <span>{es.status[task.status]}</span>
                        </div>
                        <h3>{task.title}</h3>
                        <p>{task.description}</p>
                        {task.status === "in_progress" ? (
                          <>
                            <ProgressBar
                              label={`Progreso de ${task.title}`}
                              value={progress}
                            />
                            <small>
                              {formatNumber(progress)}% ·{" "}
                              {task.durationMinutes - task.progressMinutes} min
                              restantes
                            </small>
                          </>
                        ) : null}
                        {task.failureReason ? (
                          <div className="blocking-reason">
                            <ShieldAlert />
                            {task.failureReason}
                          </div>
                        ) : null}
                        {task.result ? (
                          <div className="task-result">
                            <Check />
                            {task.result}
                          </div>
                        ) : null}
                        <footer>
                          <span>
                            {task.assignedWorkerId
                              ? (workers.find(
                                  (worker) =>
                                    worker.id === task.assignedWorkerId,
                                )?.name ?? "Sin responsable")
                              : "Sin asignar"}
                          </span>
                          {task.cost > 0 ? (
                            <small>
                              {formatCurrency(
                                task.cost,
                                game.settings.currency,
                              )}
                            </small>
                          ) : null}
                          {["queued", "blocked"].includes(task.status) ? (
                            <select
                              aria-label={`Asignar ${task.title}`}
                              value=""
                              onChange={(event) =>
                                event.target.value &&
                                assign(task.id, event.target.value)
                              }
                              disabled={mode === "real"}
                            >
                              <option value="">Asignar…</option>
                              {workers.map((worker) => (
                                <option
                                  key={worker.id}
                                  value={worker.id}
                                  disabled={!worker.available}
                                >
                                  {worker.name}
                                  {worker.available ? "" : " · ocupado"}
                                </option>
                              ))}
                            </select>
                          ) : null}
                        </footer>
                      </article>
                    );
                  })}
                  {!columnTasks.length ? (
                    <div className="column-empty">Nada aquí por ahora</div>
                  ) : null}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <RealEmpty entity="tareas" />
      )}
    </>
  );
}

function WorkersView({
  game,
  onSelect,
}: {
  game: GameState;
  onSelect(selection: Selection): void;
}) {
  const mode = game.settings.activeDataMode;
  const workers = recordsForMode(game.workers, mode);
  return (
    <>
      <SectionHeading {...es.views.workers} />
      {workers.length ? (
        <div className="people-grid">
          {workers.map((worker) => (
            <article className="person-card" key={worker.id}>
              <header>
                <span
                  className={`avatar ${worker.role === "foreman" ? "avatar--foreman" : "avatar--hand"}`}
                >
                  {worker.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)}
                </span>
                <div>
                  <small>
                    {worker.role === "foreman" ? "Capataz" : "Mano derecha"}
                  </small>
                  <h2>{worker.name}</h2>
                </div>
                <span
                  className={
                    worker.available
                      ? "status-pill"
                      : "status-pill status-pill--warning"
                  }
                >
                  {worker.available ? "Disponible" : "En tarea"}
                </span>
              </header>
              <StatusLine label="Energía" value={worker.energy} />
              <StatusLine label="Experiencia" value={worker.experience} />
              <div className="tag-row">
                {worker.skills.map((skill) => (
                  <span className="tag" key={skill}>
                    {skill}
                  </span>
                ))}
              </div>
              <dl className="detail-list">
                <div>
                  <dt>Jornal diario</dt>
                  <dd>
                    {formatCurrency(worker.wagePerDay, game.settings.currency)}
                  </dd>
                </div>
                <div>
                  <dt>Historial</dt>
                  <dd>{worker.taskHistory.length} tareas</dd>
                </div>
              </dl>
              <button
                type="button"
                className="button button--secondary full"
                onClick={() => onSelect({ kind: "worker", id: worker.id })}
              >
                Ver ficha completa
              </button>
            </article>
          ))}
        </div>
      ) : (
        <RealEmpty entity="personal" />
      )}
    </>
  );
}

function EquipmentView({
  game,
  onSelect,
}: {
  game: GameState;
  onSelect(selection: Selection): void;
}) {
  const mode = game.settings.activeDataMode;
  const equipment = recordsForMode(game.equipment, mode);
  const { addMaintenanceTask } = useGameStore();
  return (
    <>
      <SectionHeading {...es.views.equipment} />
      {equipment.length ? (
        <div className="equipment-grid">
          {equipment.map((item) => {
            const due = item.operatingHours >= item.maintenanceThreshold - 40;
            return (
              <article className="equipment-card" key={item.id}>
                <header>
                  <span className="machine-icon">
                    {item.kind === "tractor" ? <Tractor /> : <Fuel />}
                  </span>
                  <div>
                    <small>
                      {item.kind === "tractor" ? "Diésel" : "Gasolina"}
                    </small>
                    <h2>{item.name}</h2>
                  </div>
                  <span
                    className={
                      due ? "status-pill status-pill--warning" : "status-pill"
                    }
                  >
                    {due
                      ? "Servicio próximo"
                      : item.available
                        ? "Disponible"
                        : "Reservada"}
                  </span>
                </header>
                <div className="equipment-stats">
                  <div>
                    <Gauge />
                    <span>
                      <small>Condición</small>
                      <strong>{formatNumber(item.condition)}%</strong>
                    </span>
                  </div>
                  <div>
                    <Fuel />
                    <span>
                      <small>Combustible</small>
                      <strong>{formatNumber(item.fuelLevel)}%</strong>
                    </span>
                  </div>
                  <div>
                    <Activity />
                    <span>
                      <small>Horas</small>
                      <strong>{formatNumber(item.operatingHours, 1)}</strong>
                    </span>
                  </div>
                </div>
                <StatusLine label="Condición" value={item.condition} />
                <p>
                  Servicio programado a las{" "}
                  {formatNumber(item.maintenanceThreshold)} horas. Ubicación{" "}
                  {item.location.x + 1}-{item.location.y + 1}.
                </p>
                <div className="inspector-actions">
                  <button
                    type="button"
                    className="button button--secondary"
                    onClick={() => onSelect({ kind: "equipment", id: item.id })}
                  >
                    Inspeccionar
                  </button>
                  <button
                    type="button"
                    className="button button--primary"
                    disabled={!item.available || mode === "real"}
                    onClick={() => addMaintenanceTask(item.id)}
                  >
                    <Wrench /> Mantenimiento
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <RealEmpty entity="maquinaria" />
      )}
    </>
  );
}

function FinancesView({ game }: { game: GameState }) {
  const mode = game.settings.activeDataMode;
  const transactions = recordsForMode(game.transactions, mode);
  const animals = recordsForMode(game.animals, mode).filter(
    (animal) => animal.status === "active",
  );
  const income = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);
  const expenses = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);
  const herdValue = animals.reduce(
    (total, animal) => total + animal.estimatedSaleValue,
    0,
  );
  const averageAnimalCost = animals.length
    ? animals.reduce((total, animal) => total + animal.accumulatedCost, 0) /
      animals.length
    : 0;
  const landValue = recordsForMode(game.parcels, mode)
    .filter((parcel) => parcel.owned)
    .reduce((total, parcel) => total + parcel.price, 0);
  const maxAmount = Math.max(
    1,
    ...transactions.map((transaction) => transaction.amount),
  );
  const categories = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce<Record<string, number>>(
      (result, transaction) => ({
        ...result,
        [transaction.category]:
          (result[transaction.category] ?? 0) + transaction.amount,
      }),
      {},
    );
  return (
    <>
      <SectionHeading {...es.views.finances} />
      <div className="finance-kpis">
        <article>
          <small>Efectivo disponible</small>
          <strong>
            {formatCurrency(game.ranch.cash, game.settings.currency)}
          </strong>
          <span>Saldo operativo</span>
        </article>
        <article>
          <small>Ingresos</small>
          <strong className="positive">
            {formatCurrency(income, game.settings.currency)}
          </strong>
          <span>Ventas registradas</span>
        </article>
        <article>
          <small>Gastos</small>
          <strong className="negative">
            {formatCurrency(expenses, game.settings.currency)}
          </strong>
          <span>Operación acumulada</span>
        </article>
        <article>
          <small>Utilidad</small>
          <strong className={income - expenses >= 0 ? "positive" : "negative"}>
            {formatCurrency(income - expenses, game.settings.currency)}
          </strong>
          <span>Ingreso menos gasto</span>
        </article>
        <article>
          <small>Valor del hato</small>
          <strong>{formatCurrency(herdValue, game.settings.currency)}</strong>
          <span>
            {animals.length
              ? formatCurrency(
                  herdValue / animals.length,
                  game.settings.currency,
                )
              : "$0"}{" "}
            por animal
          </span>
        </article>
        <article>
          <small>Costo promedio por animal</small>
          <strong>
            {formatCurrency(averageAnimalCost, game.settings.currency)}
          </strong>
          <span>Costos acumulados del hato activo</span>
        </article>
        <article>
          <small>Patrimonio estimado</small>
          <strong>
            {formatCurrency(
              game.ranch.cash + herdValue + landValue,
              game.settings.currency,
            )}
          </strong>
          <span>Efectivo + hato + tierra</span>
        </article>
      </div>
      <div className="finance-layout">
        <section className="chart-card">
          <div className="card-header">
            <div>
              <span className="eyebrow">Movimientos recientes</span>
              <h2>Flujo de efectivo</h2>
            </div>
          </div>
          <div
            className="cashflow-chart"
            aria-label="Gráfica de flujo de efectivo"
          >
            {transactions
              .slice(0, 10)
              .reverse()
              .map((transaction) => (
                <div
                  key={transaction.id}
                  title={`${transaction.description}: ${formatCurrency(transaction.amount)}`}
                >
                  <span
                    className={
                      transaction.type === "income"
                        ? "bar-income"
                        : "bar-expense"
                    }
                    style={{
                      height: `${Math.max(8, (transaction.amount / maxAmount) * 100)}%`,
                    }}
                  />
                  <small>{new Date(transaction.occurredAt).getUTCDate()}</small>
                </div>
              ))}
          </div>
          <div className="chart-legend">
            <span>
              <i className="bar-income" />
              Ingresos
            </span>
            <span>
              <i className="bar-expense" />
              Gastos
            </span>
          </div>
        </section>
        <section className="chart-card">
          <div className="card-header">
            <div>
              <span className="eyebrow">Distribución</span>
              <h2>Gastos por categoría</h2>
            </div>
          </div>
          <div className="expense-list">
            {Object.entries(categories)
              .sort((a, b) => b[1] - a[1])
              .map(([category, value]) => (
                <div key={category}>
                  <span>
                    <b>{category}</b>
                    <em>{formatCurrency(value)}</em>
                  </span>
                  <ProgressBar
                    label={`Gasto en ${category}`}
                    value={expenses ? (value / expenses) * 100 : 0}
                  />
                </div>
              ))}
          </div>
        </section>
      </div>
      <div className="data-table-shell">
        <table className="data-table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Descripción</th>
              <th>Categoría</th>
              <th>Tipo</th>
              <th>Monto</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => (
              <tr key={transaction.id}>
                <td>{dateTime(transaction.occurredAt)}</td>
                <td>{transaction.description}</td>
                <td>
                  <span className="tag">{transaction.category}</span>
                </td>
                <td>{transaction.type === "income" ? "Ingreso" : "Gasto"}</td>
                <td>
                  <strong
                    className={
                      transaction.type === "income" ? "positive" : "negative"
                    }
                  >
                    {transaction.type === "income" ? "+" : "−"}
                    {formatCurrency(transaction.amount, game.settings.currency)}
                  </strong>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function ScenarioView({ game }: { game: GameState }) {
  const { reset, setRoute } = useGameStore();
  const progress = (game.scenario.daysCompleted / 30) * 100;
  return (
    <>
      <SectionHeading
        {...es.views.scenarios}
        actions={
          <>
            <button
              type="button"
              className="button button--primary"
              onClick={() => setRoute("ranch")}
            >
              <Play /> Continuar operación
            </button>
            <button
              type="button"
              className="button button--secondary"
              onClick={() =>
                window.confirm(
                  "¿Reiniciar el escenario y toda la simulación?",
                ) && reset()
              }
            >
              <RotateCcw /> Reiniciar escenario
            </button>
          </>
        }
      />
      <div className={`scenario-hero scenario-hero--${game.scenario.status}`}>
        <div>
          <span className="eyebrow">
            {game.scenario.status === "success"
              ? "Escenario completado"
              : game.scenario.status === "recovery"
                ? "Plan de recuperación"
                : "Escenario activo"}
          </span>
          <h2>Día {game.clock.day} de 30</h2>
          <p>
            {game.scenario.status === "recovery"
              ? "La operación necesita efectivo o suministros. Puedes continuar, vender ganado o reiniciar."
              : "Mantén la salud del hato, protege el agua, vende con criterio y completa una mejora."}
          </p>
        </div>
        <div
          className="scenario-ring"
          style={
            { "--progress": `${progress * 3.6}deg` } as React.CSSProperties
          }
        >
          <strong>{formatNumber(progress)}%</strong>
          <span>avance</span>
        </div>
      </div>
      <div className="objective-grid">
        {game.scenario.objectives.map((objective) => (
          <article
            className={
              objective.complete ? "objective objective--done" : "objective"
            }
            key={objective.key}
          >
            <span>{objective.complete ? <CheckCircle2 /> : <Activity />}</span>
            <div>
              <h3>{objective.label}</h3>
              <p>{objective.detail}</p>
            </div>
          </article>
        ))}
      </div>
      <section className="scenario-guide">
        <div className="card-header">
          <div>
            <span className="eyebrow">Siguiente movimiento</span>
            <h2>Recomendaciones de recuperación</h2>
          </div>
        </div>
        <ol>
          <li>
            <b>Prioriza agua y alimento.</b> Atiende alertas críticas antes de
            ampliar.
          </li>
          <li>
            <b>Protege el flujo.</b> Vende un animal en ventana óptima si falta
            efectivo.
          </li>
          <li>
            <b>Usa al equipo.</b> Asigna cada tarea a una sola persona y reserva
            maquinaria.
          </li>
          <li>
            <b>Mejora con propósito.</b> Compra tierra adyacente o construye
            capacidad útil.
          </li>
        </ol>
      </section>
    </>
  );
}

function SettingsView({
  game,
  onReplayOnboarding,
}: {
  game: GameState;
  onReplayOnboarding(): void;
}) {
  const {
    setDataMode,
    updateRanchName,
    updateCurrency,
    setQualityTier,
    updateAudioSettings,
    setPersistenceMode,
    updateSimulationSettings,
    reset,
    importJson,
    exportJson,
  } = useGameStore();
  const [name, setName] = useState(game.settings.ranchName);
  const [email, setEmail] = useState("");
  const [cloudMessage, setCloudMessage] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [conceptionPercent, setConceptionPercent] = useState(
    game.settings.conceptionProbability * 100,
  );
  const [rationPercent, setRationPercent] = useState({
    corn: game.settings.ration.corn * 100,
    alfalfa: game.settings.ration.alfalfa * 100,
    straw: game.settings.ration.straw * 100,
  });

  const downloadSave = () => {
    const blob = new Blob([exportJson()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `cowboy-simulator-dia-${game.clock.day}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };
  const importFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    void file.text().then(importJson);
    event.target.value = "";
  };
  const submitMagicLink = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await sendMagicLink(email);
      setCloudMessage("Enlace enviado. Revisa tu correo para iniciar sesión.");
    } catch (error) {
      setCloudMessage(
        error instanceof Error ? error.message : "No se pudo enviar el enlace.",
      );
    }
  };
  const submitSimulationSettings = (event: FormEvent) => {
    event.preventDefault();
    updateSimulationSettings({
      conceptionProbability: conceptionPercent / 100,
      ration: {
        corn: rationPercent.corn / 100,
        alfalfa: rationPercent.alfalfa / 100,
        straw: rationPercent.straw / 100,
      },
    });
  };
  return (
    <>
      <SectionHeading {...es.views.settings} />
      <div className="settings-grid">
        <section className="settings-card">
          <header>
            <Cog />
            <div>
              <h2>Identidad del rancho</h2>
              <p>Estos datos aparecen en toda la operación.</p>
            </div>
          </header>
          <label>
            Nombre del rancho
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              onBlur={() => updateRanchName(name)}
            />
          </label>
          <label>
            Moneda
            <select
              value={game.settings.currency}
              onChange={(event) => updateCurrency(event.target.value)}
            >
              <option value="MXN">MXN · Peso mexicano</option>
              <option value="USD">USD · Dólar estadounidense</option>
            </select>
          </label>
        </section>
        <section className="settings-card" data-testid="v2-quality-settings">
          <header>
            <Gauge />
            <div>
              <h2>Calidad visual</h2>
              <p>Escala la escena 3D sin cambiar la simulación.</p>
            </div>
          </header>
          <label>
            Perfil
            <select
              value={game.settings.qualityTier}
              onChange={(event) =>
                setQualityTier(event.target.value as QualityTier)
              }
            >
              <option value="auto">Automática</option>
              <option value="high">Alta</option>
              <option value="medium">Media</option>
              <option value="low">Baja · ahorro de energía</option>
            </select>
          </label>
          <p className="safety-note">
            Ajusta sombras, resolución, vegetación y partículas. Los cálculos,
            tareas y guardados permanecen idénticos.
          </p>
        </section>
        <section className="settings-card" data-testid="v2-audio-settings">
          <header>
            {game.settings.audio.muted ? <VolumeX /> : <Volume2 />}
            <div>
              <h2>Audio del rancho</h2>
              <p>Sonidos originales locales, siempre opcionales.</p>
            </div>
          </header>
          <label className="audio-mute-control">
            <input
              type="checkbox"
              checked={game.settings.audio.muted}
              onChange={(event) =>
                updateAudioSettings({ muted: event.target.checked })
              }
            />
            Silenciar todo
          </label>
          {(
            [
              ["master", "Volumen general"],
              ["ambient", "Ambiente"],
              ["sfx", "Efectos"],
            ] as const
          ).map(([key, label]) => (
            <label key={key}>
              {label} · {Math.round(game.settings.audio[key] * 100)}%
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={game.settings.audio[key]}
                onChange={(event) =>
                  updateAudioSettings({ [key]: Number(event.target.value) })
                }
              />
            </label>
          ))}
          <button
            type="button"
            className="button button--secondary"
            onClick={onReplayOnboarding}
          >
            Repetir introducción V2
          </button>
        </section>
        <section className="settings-card">
          <header>
            <ShieldAlert />
            <div>
              <h2>Modo de datos</h2>
              <p>La separación es estricta y visible.</p>
            </div>
          </header>
          <div className="mode-choice">
            <button
              type="button"
              className={
                game.settings.activeDataMode === "simulation" ? "active" : ""
              }
              onClick={() => setDataMode("simulation")}
            >
              <Play />
              <span>
                <strong>Simulación</strong>
                <small>Tiempo, semilla y demo habilitados</small>
              </span>
            </button>
            <button
              type="button"
              className={
                game.settings.activeDataMode === "real" ? "active danger" : ""
              }
              onClick={() => setDataMode("real")}
            >
              <ShieldAlert />
              <span>
                <strong>Datos reales</strong>
                <small>Solo operaciones manuales explícitas</small>
              </span>
            </button>
          </div>
          <p className="safety-note">
            Un reinicio de simulación nunca modifica registros reales. Las
            consultas y comandos siempre incluyen el modo.
          </p>
        </section>
        <section className="settings-card">
          <header>
            <Download />
            <div>
              <h2>Partida local</h2>
              <p>Exporta o restaura un archivo validado.</p>
            </div>
          </header>
          <div className="stack-actions">
            <button
              type="button"
              className="button button--primary"
              onClick={downloadSave}
            >
              <Download /> Exportar JSON
            </button>
            <label className="button button--secondary file-button">
              <Upload /> Importar JSON
              <input
                type="file"
                accept="application/json,.json"
                onChange={importFile}
              />
            </label>
          </div>
          <dl className="detail-list compact">
            <div>
              <dt>Persistencia</dt>
              <dd>
                {game.settings.persistenceMode === "supabase"
                  ? "Supabase"
                  : "Almacenamiento local"}
              </dd>
            </div>
            <div>
              <dt>Versión de esquema</dt>
              <dd>v{game.schemaVersion}</dd>
            </div>
            <div>
              <dt>Autoguardado</dt>
              <dd>Cada {game.settings.autosaveSeconds} s y al cambiar</dd>
            </div>
          </dl>
        </section>
        <section className="settings-card">
          <header>
            <Cloud />
            <div>
              <h2>Supabase</h2>
              <p>Persistencia y acceso por enlace mágico.</p>
            </div>
          </header>
          <span
            className={
              supabaseConfigured()
                ? "cloud-status cloud-status--ready"
                : "cloud-status"
            }
          >
            {supabaseConfigured()
              ? "Configurado"
              : "No configurado · demo local activa"}
          </span>
          <form className="magic-form" onSubmit={submitMagicLink}>
            <label>
              Correo
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="tu@correo.com"
                required
                disabled={!supabaseConfigured()}
              />
            </label>
            <button
              type="submit"
              className="button button--secondary"
              disabled={!supabaseConfigured()}
            >
              Enviar enlace mágico
            </button>
          </form>
          {cloudMessage ? <p className="form-message">{cloudMessage}</p> : null}
          <div className="stack-actions">
            <button
              type="button"
              className="button button--primary"
              disabled={
                !supabaseConfigured() ||
                game.settings.persistenceMode === "supabase"
              }
              onClick={() => void setPersistenceMode("supabase")}
            >
              <Cloud /> Usar Supabase
            </button>
            <button
              type="button"
              className="button button--secondary"
              disabled={game.settings.persistenceMode === "local"}
              onClick={() => void setPersistenceMode("local")}
            >
              Usar almacenamiento local
            </button>
          </div>
        </section>
        <section className="settings-card full-width">
          <header>
            <Gauge />
            <div>
              <h2>Constantes de simulación</h2>
              <p>
                Valores visibles y centralizados para un balance transparente.
              </p>
            </div>
          </header>
          <form className="constant-editor" onSubmit={submitSimulationSettings}>
            <label>
              Concepción diaria (%)
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={conceptionPercent}
                onChange={(event) =>
                  setConceptionPercent(Number(event.target.value))
                }
                disabled={game.settings.activeDataMode === "real"}
              />
            </label>
            {(
              [
                ["corn", "Ración maíz (%)"],
                ["alfalfa", "Ración alfalfa (%)"],
                ["straw", "Ración paja (%)"],
              ] as const
            ).map(([key, label]) => (
              <label key={key}>
                {label}
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  value={rationPercent[key]}
                  onChange={(event) =>
                    setRationPercent((current) => ({
                      ...current,
                      [key]: Number(event.target.value),
                    }))
                  }
                  disabled={game.settings.activeDataMode === "real"}
                />
              </label>
            ))}
            <button
              type="submit"
              className="button button--primary"
              disabled={game.settings.activeDataMode === "real"}
            >
              Guardar balance
            </button>
          </form>
          <div className="constant-grid">
            <div>
              <small>Gestación</small>
              <strong>{SIMULATION_CONFIG.gestationDays} días</strong>
            </div>
            <div>
              <small>1×</small>
              <strong>10 min / s</strong>
            </div>
          </div>
        </section>
        <section className="settings-card danger-zone full-width">
          <header>
            <RotateCcw />
            <div>
              <h2>Restablecer simulación</h2>
              <p>
                Recupera el rancho demo inicial y conserva intactos los datos
                reales.
              </p>
            </div>
          </header>
          <button
            type="button"
            className="button button--danger"
            onClick={() => setConfirmReset(true)}
          >
            Restablecer simulación
          </button>
        </section>
      </div>
      {confirmReset ? (
        <div className="modal-backdrop" role="presentation">
          <div
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-title"
          >
            <span className="dialog-icon">
              <RotateCcw />
            </span>
            <h2 id="reset-title">¿Restablecer la simulación?</h2>
            <p>
              Se perderá el avance simulado actual. Los registros reales
              permanecen sin cambios.
            </p>
            <div>
              <button
                type="button"
                className="button button--secondary"
                onClick={() => setConfirmReset(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="button button--danger"
                onClick={() => {
                  reset();
                  setConfirmReset(false);
                }}
              >
                Sí, restablecer
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function RealEmpty({ entity }: { entity: string }) {
  return (
    <div className="empty-state real-empty">
      <ShieldAlert />
      <strong>Sin {entity} reales</strong>
      <span>
        No se sembraron datos ficticios. Conecta Supabase o importa registros
        verificados.
      </span>
    </div>
  );
}

function Onboarding({
  onDismiss,
  interactive,
}: {
  onDismiss(): void;
  interactive: boolean;
}) {
  return (
    <div className="onboarding-backdrop">
      <section
        className="onboarding"
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
      >
        <button
          type="button"
          className="icon-button onboarding-close"
          onClick={onDismiss}
          disabled={!interactive}
          aria-label="Cerrar introducción"
        >
          <X />
        </button>
        <span className="eyebrow">{es.onboarding.eyebrow}</span>
        <h1 id="onboarding-title">{es.onboarding.title}</h1>
        <p>{es.onboarding.introduction}</p>
        <div className="onboarding-steps">
          {es.onboarding.steps.map(([number, title, detail]) => (
            <article key={number}>
              <span>{number}</span>
              <div>
                <h2>{title}</h2>
                <p>{detail}</p>
              </div>
            </article>
          ))}
        </div>
        <button
          type="button"
          className="button button--primary onboarding-start"
          onClick={onDismiss}
          disabled={!interactive}
        >
          {es.onboarding.start}
        </button>
      </section>
    </div>
  );
}

export default function GameApp() {
  const {
    game,
    hydrated,
    route,
    selection,
    toast,
    confirmSaleId,
    buildUi,
    hydrate,
    persist,
    setRoute,
    select,
    clearToast,
    setSpeed,
    setDataMode,
    setQualityTier,
    setBuildMode,
    updateAudioSettings,
    dismissOnboarding,
    onboardingOpen,
  } = useGameStore();
  const portraitOrientation = usePortraitOrientation();
  const hudDensity = useHudDensity();
  const hudVariant = useHudVariant();
  const phoneHud = isPhoneDensity(hudDensity);
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [resourceMenuOpen, setResourceMenuOpen] = useState(false);
  const [systemMenuOpen, setSystemMenuOpen] = useState(false);
  const [expandedOverlayRoute, setExpandedOverlayRoute] =
    useState<RouteKey | null>(null);
  const [objectiveDisclosure, setObjectiveDisclosure] = useState(() => ({
    density: hudDensity,
    expanded: !phoneHud,
  }));
  const objectivesOpen =
    objectiveDisclosure.density === hudDensity
      ? objectiveDisclosure.expanded
      : !phoneHud;
  const clientReady = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );
  const mode = game.settings.activeDataMode;
  const { play: playAudio } = useAudioController(game.settings.audio);
  const ranchCrestPath = usePreferredV3AssetPath(
    "branding.ranch-crest",
    V3_UI_FALLBACKS.crest,
  );

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (game.clock.speed === 0 || mode === "real") return;
    let accumulatedMinutes = 0;
    let previousTime = performance.now();
    let frameId = 0;
    const tick = (currentTime: number) => {
      const elapsedSeconds = (currentTime - previousTime) / 1_000;
      previousTime = currentTime;
      accumulatedMinutes += elapsedSeconds * 10 * game.clock.speed;
      const minutesToAdvance = Math.floor(accumulatedMinutes / 10) * 10;
      if (minutesToAdvance > 0) {
        accumulatedMinutes -= minutesToAdvance;
        useGameStore.getState().advance(minutesToAdvance);
      }
      frameId = window.requestAnimationFrame(tick);
    };
    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [game.clock.speed, mode]);

  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setInterval(() => {
      void persist();
    }, game.settings.autosaveSeconds * 1_000);
    return () => window.clearInterval(timer);
  }, [game.settings.autosaveSeconds, hydrated, persist]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(clearToast, 4_000);
    return () => window.clearTimeout(timer);
  }, [clearToast, toast]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [route]);

  const stats = useMemo(() => {
    const resources = recordsForMode(game.resources, mode);
    const animals = recordsForMode(game.animals, mode).filter(
      (animal) => animal.status === "active",
    );
    const feed = resources
      .filter((resource) =>
        ["corn", "alfalfa", "straw"].includes(resource.type),
      )
      .reduce((total, resource) => total + resource.stock, 0);
    return {
      animals: animals.length,
      feed,
      water:
        resources.find((resource) => resource.type === "water")?.stock ?? 0,
      diesel:
        resources.find((resource) => resource.type === "diesel")?.stock ?? 0,
      gasoline:
        resources.find((resource) => resource.type === "gasoline")?.stock ?? 0,
      alerts: recordsForMode(game.alerts, mode).filter(
        (alert) => alert.status === "active",
      ).length,
    };
  }, [game, mode]);

  const navigate = useCallback(
    (next: RouteKey) => {
      playAudio("audio.sfx.menu");
      setRoute(next);
      setLauncherOpen(false);
      setResourceMenuOpen(false);
      setSystemMenuOpen(false);
      setExpandedOverlayRoute(null);
    },
    [playAudio, setRoute],
  );
  const closeManagement = useCallback(() => navigate("ranch"), [navigate]);
  const overlayExpanded = expandedOverlayRoute === route;

  if (!hydrated) {
    return (
      <div className="v2-loading-screen" role="status" aria-live="polite">
        <span className="v2-loading-crest">LF</span>
        <strong>Preparando Rancho La Frontera</strong>
        <span>Terreno · ganado · personal · maquinaria</span>
        <div>
          <i />
        </div>
      </div>
    );
  }

  let managementContent: React.ReactNode = null;
  switch (route) {
    case "ranch":
      break;
    case "cattle":
      managementContent = (
        <CattleView
          game={game}
          onSelect={(next) => {
            select(next);
            setRoute("ranch");
          }}
        />
      );
      break;
    case "resources":
      managementContent = <ResourcesView game={game} />;
      break;
    case "tasks":
      managementContent = <TasksView game={game} />;
      break;
    case "workers":
      managementContent = (
        <WorkersView
          game={game}
          onSelect={(next) => {
            select(next);
            setRoute("ranch");
          }}
        />
      );
      break;
    case "equipment":
      managementContent = (
        <EquipmentView
          game={game}
          onSelect={(next) => {
            select(next);
            setRoute("ranch");
          }}
        />
      );
      break;
    case "finances":
      managementContent = <FinancesView game={game} />;
      break;
    case "scenarios":
      managementContent =
        mode === "simulation" ? (
          <ScenarioView game={game} />
        ) : (
          <>
            <SectionHeading
              eyebrow={es.views.scenarios.eyebrow}
              title={es.views.scenarios.title}
              description="Los escenarios automáticos se mantienen separados de los registros reales."
            />
            <RealEmpty entity="escenarios automáticos" />
          </>
        );
      break;
    case "settings":
      managementContent = (
        <SettingsView
          game={game}
          onReplayOnboarding={() => useGameStore.getState().replayOnboarding()}
        />
      );
      break;
  }

  return (
    <div
      className="game-shell v3-game-shell v31-game-shell"
      data-testid="game-shell"
      data-v3-shell="persistent"
      data-v31-orientation={portraitOrientation ? "portrait" : "landscape"}
      data-hud-density={hudDensity}
      data-hud-phone={phoneHud ? "true" : "false"}
      data-hud-variant={hudVariant}
      data-gemini-authority="presentation-only"
    >
      <header className="topbar v31-hud-layer">
        <div
          className="v31-hud-cluster v31-identity-cluster"
          data-hud-slot="identity"
          data-v3-asset-slot="hud.frame.identity"
        >
          <div className="brand-block">
            <Image
              className="brand-mark"
              src={ranchCrestPath}
              alt=""
              aria-hidden="true"
              width={64}
              height={64}
              unoptimized
            />
            <span>
              <small>Cowboy Simulator</small>
              <strong>{game.settings.ranchName}</strong>
            </span>
          </div>
          <div className="clock-block" data-testid="simulation-time">
            <span>
              <small>Día {game.clock.day}</small>
              <strong>
                {new Date(game.clock.currentTime).toISOString().slice(11, 16)}
              </strong>
            </span>
          </div>
          <button
            type="button"
            className={`mode-switch mode-switch--${mode}`}
            onClick={() => {
              playAudio(
                mode === "simulation"
                  ? "audio.sfx.warning"
                  : "audio.sfx.selection",
              );
              setDataMode(mode === "simulation" ? "real" : "simulation");
            }}
            aria-label={`Cambiar a ${mode === "simulation" ? "datos reales" : "simulación"}`}
          >
            {mode === "real" ? <ShieldAlert /> : <Play />}
            <StatusChip tone={mode}>
              {mode === "simulation" ? "Simulación" : "Datos reales"}
            </StatusChip>
          </button>
        </div>
        <div
          className="metrics-scroller v31-hud-cluster v31-resource-ribbon"
          aria-label="Recursos del rancho"
          data-hud-slot="resources"
          data-expanded={resourceMenuOpen ? "true" : "false"}
          data-v3-asset-slot="hud.frame.resource-ribbon"
        >
          <Metric
            label={es.common.cash}
            value={formatCurrency(game.ranch.cash, game.settings.currency)}
            icon={CircleDollarSign}
            tone={game.ranch.cash < 20_000 ? "warning" : undefined}
            onClick={() => navigate("finances")}
          />
          <Metric
            label={es.common.water}
            value={`${formatNumber(stats.water)} L`}
            icon={Droplets}
            tone={stats.water < 9_000 ? "critical" : undefined}
            onClick={() => navigate("resources")}
          />
          <Metric
            label={es.common.feed}
            value={`${formatNumber(stats.feed)} kg`}
            icon={Wheat}
            onClick={() => navigate("resources")}
          />
          <Metric
            label={es.common.cattle}
            value={String(stats.animals)}
            icon={Beef}
            onClick={() => navigate("cattle")}
          />
          <Metric
            className="v32-resource-secondary"
            label={es.common.diesel}
            value={`${formatNumber(stats.diesel)} L`}
            icon={Fuel}
            onClick={() => navigate("equipment")}
          />
          <Metric
            className="v32-resource-secondary"
            label={es.common.gasoline}
            value={`${formatNumber(stats.gasoline)} L`}
            icon={Fuel}
            onClick={() => navigate("equipment")}
          />
          <button
            type="button"
            className="v32-resource-more"
            onClick={() => setResourceMenuOpen((open) => !open)}
            aria-expanded={resourceMenuOpen}
            aria-controls="v32-resource-popover"
            aria-label="Mostrar combustible"
          >
            <Plus aria-hidden="true" />
          </button>
        </div>
        {resourceMenuOpen ? (
          <div
            id="v32-resource-popover"
            className="v32-resource-popover"
            aria-label="Recursos de combustible"
          >
            <Metric
              label={es.common.diesel}
              value={`${formatNumber(stats.diesel)} L`}
              icon={Fuel}
              onClick={() => navigate("equipment")}
            />
            <Metric
              label={es.common.gasoline}
              value={`${formatNumber(stats.gasoline)} L`}
              icon={Fuel}
              onClick={() => navigate("equipment")}
            />
          </div>
        ) : null}
        <div
          className="v31-hud-cluster v31-control-cluster"
          data-hud-slot="system"
          data-v3-asset-slot="hud.frame.system-controls"
        >
          <TimeControls
            game={game}
            compact={phoneHud}
            setSpeed={(speed) => {
              playAudio("audio.sfx.click");
              setSpeed(speed);
            }}
          />
          <div
            className="v3-system-controls"
            aria-label="Controles del sistema"
          >
            <button
              type="button"
              onClick={() => navigate("tasks")}
              aria-label={`Alertas: ${stats.alerts}`}
            >
              <Bell aria-hidden="true" />
              {stats.alerts ? <em>{stats.alerts}</em> : null}
            </button>
            <button
              type="button"
              className="v32-system-secondary"
              onClick={() =>
                updateAudioSettings({ muted: !game.settings.audio.muted })
              }
              aria-label={
                game.settings.audio.muted ? "Activar sonido" : "Silenciar"
              }
            >
              {game.settings.audio.muted ? (
                <VolumeX aria-hidden="true" />
              ) : (
                <Volume2 aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              className="v32-system-secondary"
              onClick={() => {
                const tiers: QualityTier[] = ["auto", "high", "medium", "low"];
                const index = tiers.indexOf(game.settings.qualityTier);
                setQualityTier(tiers[(index + 1) % tiers.length]);
              }}
              aria-label={`Calidad ${game.settings.qualityTier}`}
            >
              <Gauge aria-hidden="true" />
              <small>{game.settings.qualityTier}</small>
            </button>
            <button
              type="button"
              className="v32-system-secondary"
              onClick={() => navigate("settings")}
              aria-label="Abrir configuración"
            >
              <Cog aria-hidden="true" />
            </button>
            <button
              type="button"
              className="v32-system-menu-toggle"
              onClick={() => setSystemMenuOpen((open) => !open)}
              aria-expanded={systemMenuOpen}
              aria-controls="v32-system-popover"
              aria-label="Abrir menú del sistema"
            >
              <Menu aria-hidden="true" />
            </button>
          </div>
          {systemMenuOpen ? (
            <div id="v32-system-popover" className="v32-system-popover">
              <button
                type="button"
                onClick={() =>
                  updateAudioSettings({ muted: !game.settings.audio.muted })
                }
              >
                {game.settings.audio.muted ? <VolumeX /> : <Volume2 />}
                {game.settings.audio.muted ? "Activar sonido" : "Silenciar"}
              </button>
              <button
                type="button"
                onClick={() => {
                  const tiers: QualityTier[] = [
                    "auto",
                    "high",
                    "medium",
                    "low",
                  ];
                  const index = tiers.indexOf(game.settings.qualityTier);
                  setQualityTier(tiers[(index + 1) % tiers.length]);
                }}
              >
                <Gauge /> Calidad: {game.settings.qualityTier}
              </button>
              <button type="button" onClick={() => navigate("settings")}>
                <Cog /> Configuración
              </button>
            </div>
          ) : null}
        </div>
      </header>
      {mode === "real" ? (
        <div className="real-data-banner">
          <ShieldAlert />
          <strong>Registros reales</strong>
          <span>
            El tiempo automático está desactivado. Ningún dato simulado se
            mezcla en esta vista.
          </span>
        </div>
      ) : null}
      <aside
        className="sidebar v31-management-launcher"
        aria-label="Navegación principal"
        data-open={launcherOpen ? "true" : "false"}
        data-hud-slot="launcher"
        data-v3-asset-slot="hud.frame.command-dock"
      >
        <button
          type="button"
          className="v31-launcher-toggle"
          onClick={() => setLauncherOpen((open) => !open)}
          aria-expanded={launcherOpen}
          aria-controls="v31-management-options"
        >
          {launcherOpen ? <X /> : <Menu />}
          <span>{launcherOpen ? "Cerrar" : "Gestión"}</span>
        </button>
        <nav id="v31-management-options" hidden={!launcherOpen}>
          {NAV_ITEMS.map(({ key, icon: Icon }) => (
            <GameTab
              key={key}
              active={route === key}
              onClick={() => navigate(key)}
            >
              <Icon />
              <span>{es.nav[key]}</span>
              {key === "tasks" ? (
                <em>
                  {
                    recordsForMode(game.tasks, mode).filter((task) =>
                      ["queued", "assigned", "blocked"].includes(task.status),
                    ).length
                  }
                </em>
              ) : null}
            </GameTab>
          ))}
          <GameTab
            active={buildUi.active}
            disabled={mode === "real"}
            title={
              mode === "real"
                ? "La construcción solo está disponible en simulación."
                : "Abrir modo construcción"
            }
            onClick={() => {
              setRoute("ranch");
              setBuildMode(!buildUi.active);
              setLauncherOpen(false);
            }}
          >
            <Hammer />
            <span>Construir</span>
          </GameTab>
        </nav>
      </aside>
      <main className="main-content main-content--ranch" id="main-content">
        <div className="v3-persistent-ranch" data-testid="v3-persistent-ranch">
          <RanchView
            game={game}
            selection={route === "ranch" ? selection : null}
            onSelect={select}
            inputLocked={
              portraitOrientation ||
              confirmSaleId !== null ||
              Boolean(onboardingOpen ?? !game.settings.onboardingDismissed)
            }
          />
        </div>
        {!buildUi.active && route === "ranch" ? (
          <ContextualDock
            game={game}
            selection={selection}
            onNavigate={navigate}
          />
        ) : null}
        {route !== "ranch" && managementContent ? (
          <div className="v3-overlay-layer">
            <GameWindow
              title={es.nav[route]}
              eyebrow="Gestión del rancho"
              onClose={closeManagement}
              blocking={false}
              expanded={overlayExpanded}
              onExpandedChange={(expanded) =>
                setExpandedOverlayRoute(expanded ? route : null)
              }
            >
              {managementContent}
            </GameWindow>
          </div>
        ) : null}
      </main>
      {hudVariant === "merged" &&
      mode === "simulation" &&
      route === "ranch" &&
      !selection &&
      !buildUi.active ? (
        <ScenarioObjectivePanel
          scenario={game.scenario}
          expanded={objectivesOpen}
          onExpandedChange={(expanded) =>
            setObjectiveDisclosure({ density: hudDensity, expanded })
          }
          onOpenScenario={() => navigate("scenarios")}
        />
      ) : null}
      {toast ? (
        <NotificationFrame tone={toast.type}>
          {toast.type === "success" ? <CheckCircle2 /> : <AlertTriangle />}
          <span>{toast.message}</span>
          <button type="button" onClick={clearToast} aria-label="Cerrar aviso">
            <X />
          </button>
        </NotificationFrame>
      ) : null}
      {(onboardingOpen ?? !game.settings.onboardingDismissed) && hydrated ? (
        <Onboarding interactive={clientReady} onDismiss={dismissOnboarding} />
      ) : null}
      <OrientationGate
        active={portraitOrientation}
        crestPath={ranchCrestPath}
      />
      <HudLayoutDebug
        density={hudDensity}
        layoutRevision={`${hudVariant}:${route}:${selection?.kind ?? "none"}:${launcherOpen}:${buildUi.active}:${overlayExpanded}:${objectivesOpen}`}
      />
    </div>
  );
}
