"use client";

import { useEffect, useMemo, useRef } from "react";
import type { GameState, Selection, Task } from "@/src/domain/types";
import { SIMULATION_CONFIG } from "@/src/domain/config";

interface RanchMapProps {
  game: GameState;
  selection: Selection | null;
  onSelect(selection: Selection): void;
}

const CELL = 64;
const PADDING = 28;

export function RanchMap({ game, selection, onSelect }: RanchMapProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const mode = game.settings.activeDataMode;
  const signature = useMemo(
    () =>
      JSON.stringify({
        mode,
        selection,
        animals: game.animals
          .filter(
            (animal) => animal.dataMode === mode && animal.status === "active",
          )
          .map((animal) => [animal.id, animal.corralId, animal.health]),
        gates: game.gates
          .filter((gate) => gate.dataMode === mode)
          .map((gate) => [gate.id, gate.isOpen, gate.condition]),
        parcels: game.parcels
          .filter((parcel) => parcel.dataMode === mode)
          .map((parcel) => [parcel.id, parcel.owned]),
        structures: game.structures
          .filter((structure) => structure.dataMode === mode)
          .map((structure) => [
            structure.id,
            structure.x,
            structure.y,
            structure.occupancy,
          ]),
        tasks: game.tasks
          .filter(
            (task) =>
              task.dataMode === mode &&
              ["assigned", "in_progress"].includes(task.status),
          )
          .map((task) => [task.id, task.progressMinutes]),
      }),
    [game, mode, selection],
  );

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    void (async () => {
      const PIXI = await import("pixi.js");
      if (cancelled) return;
      const app = new PIXI.Application();
      await app.init({
        resizeTo: host,
        antialias: true,
        backgroundAlpha: 0,
        resolution: Math.min(window.devicePixelRatio, 2),
        autoDensity: true,
      });
      if (cancelled) {
        app.destroy();
        return;
      }
      host.replaceChildren(app.canvas);
      app.canvas.setAttribute("aria-hidden", "true");
      app.canvas.setAttribute("data-testid", "pixi-ranch-map");

      const world = new PIXI.Container();
      world.position.set(PADDING, PADDING);
      app.stage.addChild(world);

      const interactive = (
        displayObject: import("pixi.js").Graphics,
        nextSelection: Selection,
      ) => {
        displayObject.eventMode = "static";
        displayObject.cursor = "pointer";
        displayObject.on("pointertap", (event) => {
          event.stopPropagation();
          onSelect(nextSelection);
        });
      };

      for (const parcel of game.parcels.filter(
        (item) => item.dataMode === mode,
      )) {
        const selected =
          selection?.kind === "parcel" && selection.id === parcel.id;
        const fill = parcel.owned ? 0xb6ad78 : 0x4d5145;
        const parcelGraphic = new PIXI.Graphics()
          .rect(parcel.x * CELL, parcel.y * CELL, CELL - 2, CELL - 2)
          .fill({ color: fill, alpha: parcel.owned ? 0.78 : 0.32 })
          .stroke({
            color: selected ? 0xf4c95d : parcel.owned ? 0xded6b3 : 0x77796e,
            width: selected ? 4 : 1,
            alpha: 0.9,
          });
        interactive(parcelGraphic, { kind: "parcel", id: parcel.id });
        world.addChild(parcelGraphic);
      }

      for (const corral of game.corrals.filter(
        (item) => item.dataMode === mode,
      )) {
        const selected =
          selection?.kind === "corral" && selection.id === corral.id;
        for (const cell of corral.cells) {
          const boundary = new PIXI.Graphics()
            .rect(cell.x * CELL + 4, cell.y * CELL + 4, CELL - 10, CELL - 10)
            .fill({ color: 0xd3c7a2, alpha: 0.18 })
            .stroke({
              color: selected ? 0xf4c95d : 0x3c3326,
              width: selected ? 4 : 3,
              alpha: 0.85,
            });
          interactive(boundary, { kind: "corral", id: corral.id });
          world.addChild(boundary);
        }
      }

      const structureColor: Record<string, number> = {
        cattle_alley: 0x826b4f,
        squeeze_chute: 0x9b4f35,
        feed_warehouse: 0x5f6744,
        water_tank: 0x4c8493,
        feeder: 0xb7823f,
        trough: 0x3f7f91,
        corral_extension: 0x8a775c,
      };
      const structureMark: Record<string, string> = {
        cattle_alley: "M",
        squeeze_chute: "T",
        feed_warehouse: "A",
        water_tank: "AG",
        feeder: "C",
        trough: "B",
        corral_extension: "E",
      };
      for (const structure of game.structures.filter(
        (item) => item.dataMode === mode,
      )) {
        const selected =
          selection?.kind === "structure" && selection.id === structure.id;
        const graphic = new PIXI.Graphics()
          .roundRect(
            structure.x * CELL + 12,
            structure.y * CELL + 12,
            CELL - 26,
            CELL - 26,
            7,
          )
          .fill({ color: structureColor[structure.type], alpha: 0.96 })
          .stroke({
            color: selected ? 0xffdf82 : 0xf2ead0,
            width: selected ? 4 : 2,
          });
        interactive(graphic, { kind: "structure", id: structure.id });
        world.addChild(graphic);
        const mark = new PIXI.Text({
          text: structureMark[structure.type],
          style: {
            fill: 0xfffbec,
            fontFamily: "Arial",
            fontSize: structureMark[structure.type].length > 1 ? 11 : 15,
            fontWeight: "700",
          },
        });
        mark.anchor.set(0.5);
        mark.position.set(
          structure.x * CELL + CELL / 2,
          structure.y * CELL + CELL / 2,
        );
        world.addChild(mark);
      }

      for (const gate of game.gates.filter((item) => item.dataMode === mode)) {
        const selected = selection?.kind === "gate" && selection.id === gate.id;
        const graphic = new PIXI.Graphics()
          .roundRect(gate.x * CELL + 20, gate.y * CELL + 20, 24, 24, 4)
          .fill({ color: gate.isOpen ? 0x456e4f : 0x9b4f35, alpha: 1 })
          .stroke({
            color: selected ? 0xffdf82 : 0xfff4db,
            width: selected ? 4 : 2,
          });
        interactive(graphic, { kind: "gate", id: gate.id });
        world.addChild(graphic);
      }

      const corralCenters = Object.fromEntries(
        game.corrals
          .filter((corral) => corral.dataMode === mode)
          .map((corral) => {
            const x =
              corral.cells.reduce((total, cell) => total + cell.x, 0) /
              corral.cells.length;
            const y =
              corral.cells.reduce((total, cell) => total + cell.y, 0) /
              corral.cells.length;
            return [corral.id, { x, y }];
          }),
      );
      const activeMovementByAnimal = new Map<string, Task>(
        game.tasks
          .filter(
            (task) =>
              task.dataMode === mode &&
              task.type === "move_cattle" &&
              task.route.length > 1 &&
              ["assigned", "in_progress"].includes(task.status),
          )
          .flatMap((task) =>
            task.animalIds.map((animalId) => [animalId, task] as const),
          ),
      );
      const herdByCorral = new Map<string, number>();
      for (const animal of game.animals.filter(
        (item) => item.dataMode === mode && item.status === "active",
      )) {
        const corralId = animal.corralId ?? "";
        const index = herdByCorral.get(corralId) ?? 0;
        herdByCorral.set(corralId, index + 1);
        let center = corralCenters[corralId] ?? { x: 4, y: 4 };
        const movement = activeMovementByAnimal.get(animal.id);
        if (movement) {
          const routeIndex = Math.min(
            movement.route.length - 1,
            Math.floor(
              (movement.progressMinutes / movement.durationMinutes) *
                movement.route.length,
            ),
          );
          center = movement.route[routeIndex];
        }
        const offsetX = ((index % 4) - 1.5) * 12;
        const offsetY = (Math.floor(index / 4) - 0.5) * 14;
        const selected =
          selection?.kind === "animal" && selection.id === animal.id;
        const marker = new PIXI.Graphics()
          .ellipse(
            center.x * CELL + CELL / 2 + offsetX,
            center.y * CELL + CELL / 2 + offsetY,
            9,
            6,
          )
          .fill({ color: animal.sex === "female" ? 0x6a3f28 : 0x2f2923 })
          .stroke({
            color: selected
              ? 0xffdc75
              : animal.health < 60
                ? 0xc9523f
                : 0xf4e4c1,
            width: selected ? 4 : 1,
          });
        interactive(marker, { kind: "animal", id: animal.id });
        world.addChild(marker);
      }

      for (const worker of game.workers.filter(
        (item) => item.dataMode === mode,
      )) {
        const selected =
          selection?.kind === "worker" && selection.id === worker.id;
        const marker = new PIXI.Graphics()
          .circle(
            worker.location.x * CELL + CELL / 2,
            worker.location.y * CELL + CELL / 2,
            10,
          )
          .fill({ color: worker.role === "foreman" ? 0x3d5c4b : 0xc98242 })
          .stroke({
            color: selected ? 0xffdc75 : 0xfff4db,
            width: selected ? 4 : 2,
          });
        interactive(marker, { kind: "worker", id: worker.id });
        world.addChild(marker);
      }

      for (const equipment of game.equipment.filter(
        (item) => item.dataMode === mode,
      )) {
        const selected =
          selection?.kind === "equipment" && selection.id === equipment.id;
        const marker = new PIXI.Graphics()
          .roundRect(
            equipment.location.x * CELL + 16,
            equipment.location.y * CELL + 20,
            34,
            22,
            5,
          )
          .fill({ color: equipment.kind === "tractor" ? 0x927b35 : 0x6e6f69 })
          .stroke({
            color: selected ? 0xffdc75 : 0xe8ddbd,
            width: selected ? 4 : 2,
          });
        interactive(marker, { kind: "equipment", id: equipment.id });
        world.addChild(marker);
      }

      for (const task of game.tasks.filter(
        (item) =>
          item.dataMode === mode &&
          ["assigned", "in_progress"].includes(item.status) &&
          item.route.length > 1,
      )) {
        const routeGraphic = new PIXI.Graphics();
        task.route.forEach((point, index) => {
          const x = point.x * CELL + CELL / 2;
          const y = point.y * CELL + CELL / 2;
          if (index === 0) routeGraphic.moveTo(x, y);
          else routeGraphic.lineTo(x, y);
        });
        routeGraphic.stroke({ color: 0xf0bd55, width: 4, alpha: 0.8 });
        world.addChild(routeGraphic);
      }

      const fitScale = Math.min(
        app.screen.width / (SIMULATION_CONFIG.mapColumns * CELL + PADDING * 2),
        app.screen.height / (SIMULATION_CONFIG.mapRows * CELL + PADDING * 2),
      );
      world.scale.set(Math.max(0.45, fitScale));

      let dragging = false;
      let previous = { x: 0, y: 0 };
      app.stage.eventMode = "static";
      app.stage.hitArea = app.screen;
      app.stage.on("pointerdown", (event) => {
        dragging = true;
        previous = { x: event.global.x, y: event.global.y };
      });
      app.stage.on("pointerup", () => {
        dragging = false;
      });
      app.stage.on("pointerupoutside", () => {
        dragging = false;
      });
      app.stage.on("pointermove", (event) => {
        if (!dragging) return;
        world.x += event.global.x - previous.x;
        world.y += event.global.y - previous.y;
        previous = { x: event.global.x, y: event.global.y };
      });
      const onWheel = (event: WheelEvent) => {
        event.preventDefault();
        const next = Math.max(
          0.45,
          Math.min(1.8, world.scale.x * (event.deltaY > 0 ? 0.9 : 1.1)),
        );
        world.scale.set(next);
      };
      app.canvas.addEventListener("wheel", onWheel, { passive: false });

      cleanup = () => {
        app.canvas.removeEventListener("wheel", onWheel);
        app.destroy();
        host.replaceChildren();
      };
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [game, mode, onSelect, selection, signature]);

  if (
    mode === "real" &&
    game.parcels.every((parcel) => parcel.dataMode !== "real")
  ) {
    return (
      <div className="map-empty" data-testid="real-map-empty">
        <span>Registros reales sin mapa configurado</span>
        <p>
          Añade parcelas y ubicaciones reales mediante operaciones explícitas.
          No se muestran datos simulados aquí.
        </p>
      </div>
    );
  }

  return (
    <div className="map-frame">
      <div
        ref={hostRef}
        className="pixi-map"
        role="img"
        aria-label="Mapa interactivo de doce por diez parcelas. Usa las listas adyacentes como alternativa de teclado."
      />
      <div className="map-controls" aria-hidden="true">
        Arrastra para mover · Rueda para acercar
      </div>
    </div>
  );
}
