"use client";

import { useEffect, useState } from "react";
import type { HudDensity } from "@/src/ui/game-shell/hud-density";

interface Bounds {
  id: string;
  left: number;
  top: number;
  right: number;
  bottom: number;
}

const CRITICAL_PAIRS = [
  ["identity", "resources"],
  ["resources", "system"],
  ["identity", "build"],
  ["inspector", "foreman"],
  ["inspector", "actions"],
  ["actions", "hint"],
  ["camera", "actions"],
  ["launcher", "camera"],
  ["objectives", "inspector"],
  ["objectives", "actions"],
  ["objectives", "launcher"],
  ["overlay", "identity"],
  ["overlay", "resources"],
  ["overlay", "system"],
] as const;

function overlaps(left: Bounds, right: Bounds) {
  const tolerance = 2;
  return (
    left.left < right.right - tolerance &&
    left.right > right.left + tolerance &&
    left.top < right.bottom - tolerance &&
    left.bottom > right.top + tolerance
  );
}

function readBounds(): Bounds[] {
  return Array.from(document.querySelectorAll<HTMLElement>("[data-hud-slot]"))
    .filter((element) => {
      const style = getComputedStyle(element);
      return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        element.getClientRects().length > 0
      );
    })
    .map((element) => {
      const rect = element.getBoundingClientRect();
      return {
        id: element.dataset.hudSlot ?? "unknown",
        left: Math.round(rect.left),
        top: Math.round(rect.top),
        right: Math.round(rect.right),
        bottom: Math.round(rect.bottom),
      };
    });
}

export function HudLayoutDebug({
  density,
  layoutRevision,
}: {
  density: HudDensity;
  layoutRevision: string;
}) {
  const [collisions, setCollisions] = useState<string[]>([]);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const timer = window.setTimeout(() => {
      setVisible(
        new URLSearchParams(window.location.search).get("hudDebug") === "1",
      );
      const bounds = readBounds();
      const byId = new Map(bounds.map((item) => [item.id, item]));
      const next = CRITICAL_PAIRS.flatMap(([leftId, rightId]) => {
        const left = byId.get(leftId);
        const right = byId.get(rightId);
        return left && right && overlaps(left, right)
          ? [`${leftId}:${rightId}`]
          : [];
      });
      setCollisions(next);
      if (next.length) {
        console.warn(
          `[V3.2 HUD] ${density} overlap: ${next.join(", ")}`,
          bounds,
        );
      }
    }, 120);
    return () => window.clearTimeout(timer);
  }, [density, layoutRevision]);

  if (process.env.NODE_ENV === "production" || !visible) return null;
  return (
    <aside
      className="v32-layout-debug"
      data-collisions={collisions.length}
      aria-live="polite"
    >
      <strong>HUD V3.2 · {density}</strong>
      <span>
        {collisions.length
          ? `Colisiones: ${collisions.join(", ")}`
          : "Sin colisiones críticas"}
      </span>
      <i aria-hidden="true" />
    </aside>
  );
}
