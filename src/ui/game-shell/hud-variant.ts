"use client";

import { useSyncExternalStore } from "react";

export type HudVariant = "current" | "merged";

export function resolveHudVariant(search: string): HudVariant {
  return new URLSearchParams(search).get("hud") === "current"
    ? "current"
    : "merged";
}

function subscribeToHudVariant(onStoreChange: () => void) {
  window.addEventListener("popstate", onStoreChange);
  return () => window.removeEventListener("popstate", onStoreChange);
}

function getHudVariantSnapshot() {
  return window.location.search;
}

export function useHudVariant(): HudVariant {
  const search = useSyncExternalStore(
    subscribeToHudVariant,
    getHudVariantSnapshot,
    () => "?hud=merged",
  );
  return resolveHudVariant(search);
}
