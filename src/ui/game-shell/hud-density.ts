"use client";

import { useSyncExternalStore } from "react";

export type HudDensity =
  | "desktop-spacious"
  | "desktop-compact"
  | "tablet-landscape"
  | "phone-landscape-wide"
  | "phone-landscape-compact";

export interface ViewportSize {
  width: number;
  height: number;
}

export const HUD_DENSITY_CONFIG: Record<
  HudDensity,
  {
    identityVariant: "full" | "compact" | "phone";
    resourceLimit: 4 | 6;
    actionLimit: 1 | 2 | 3;
    overlayWidthPercent: number;
  }
> = {
  "desktop-spacious": {
    identityVariant: "full",
    resourceLimit: 6,
    actionLimit: 3,
    overlayWidthPercent: 66,
  },
  "desktop-compact": {
    identityVariant: "compact",
    resourceLimit: 6,
    actionLimit: 3,
    overlayWidthPercent: 68,
  },
  "tablet-landscape": {
    identityVariant: "compact",
    resourceLimit: 4,
    actionLimit: 2,
    overlayWidthPercent: 62,
  },
  "phone-landscape-wide": {
    identityVariant: "phone",
    resourceLimit: 4,
    actionLimit: 2,
    overlayWidthPercent: 48,
  },
  "phone-landscape-compact": {
    identityVariant: "phone",
    resourceLimit: 4,
    actionLimit: 1,
    overlayWidthPercent: 44,
  },
};

export function resolveHudDensity({ width, height }: ViewportSize): HudDensity {
  const aspectRatio = width / Math.max(1, height);

  if (width >= 1_600 && height >= 850) return "desktop-spacious";
  if (width >= 1_180 && (height < 850 || aspectRatio >= 1.5)) {
    return "desktop-compact";
  }
  if (width >= 960 && height > 500) return "tablet-landscape";
  if (width >= 840 && height > 380 && height <= 500) {
    return "phone-landscape-wide";
  }
  return "phone-landscape-compact";
}

function getViewportSnapshot() {
  if (typeof window === "undefined") return "1440x900";
  const viewport = window.visualViewport;
  return `${Math.round(viewport?.width ?? window.innerWidth)}x${Math.round(
    viewport?.height ?? window.innerHeight,
  )}`;
}

function subscribeToViewport(onStoreChange: () => void) {
  let frame = 0;
  const notify = () => {
    window.cancelAnimationFrame(frame);
    frame = window.requestAnimationFrame(onStoreChange);
  };
  window.addEventListener("resize", notify);
  window.addEventListener("orientationchange", notify);
  window.visualViewport?.addEventListener("resize", notify);
  return () => {
    window.cancelAnimationFrame(frame);
    window.removeEventListener("resize", notify);
    window.removeEventListener("orientationchange", notify);
    window.visualViewport?.removeEventListener("resize", notify);
  };
}

export function useHudDensity(): HudDensity {
  const snapshot = useSyncExternalStore(
    subscribeToViewport,
    getViewportSnapshot,
    () => "1440x900",
  );
  const [width, height] = snapshot.split("x").map(Number);
  return resolveHudDensity({ width, height });
}

export function isPhoneDensity(density: HudDensity) {
  return density.startsWith("phone-");
}
