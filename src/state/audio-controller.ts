"use client";

import { useCallback, useEffect, useRef } from "react";
import type { GameSettings } from "@/src/domain/types";
import { ASSET_MANIFEST, type AssetKey } from "@/src/assets/manifest";

type AudioKey = Extract<AssetKey, `audio.${string}`>;

function runtimePath(key: AudioKey): string {
  const path = ASSET_MANIFEST[key].runtimePath;
  if (!path) throw new Error(`Audio path missing for ${key}.`);
  return path;
}

export function useAudioController(settings: GameSettings["audio"]) {
  const unlocked = useRef(false);
  const sounds = useRef(new Map<AudioKey, HTMLAudioElement>());
  const ambient = useRef<HTMLAudioElement | null>(null);
  const settingsRef = useRef(settings);

  const elementFor = useCallback((key: AudioKey) => {
    const existing = sounds.current.get(key);
    if (existing) return existing;
    const element = new Audio(runtimePath(key));
    element.preload = "auto";
    sounds.current.set(key, element);
    return element;
  }, []);

  const syncAmbient = useCallback(() => {
    const current = settingsRef.current;
    if (!ambient.current) {
      ambient.current = elementFor("audio.ambient.ranch");
      ambient.current.loop = true;
    }
    const element = ambient.current;
    element.muted = current.muted;
    element.volume = current.master * current.ambient;
    if (
      unlocked.current &&
      !current.muted &&
      !document.hidden &&
      element.paused
    ) {
      void element.play().catch(() => undefined);
    } else if (current.muted || document.hidden || !unlocked.current) {
      element.pause();
    }
  }, [elementFor]);

  useEffect(() => {
    const unlock = () => {
      unlocked.current = true;
      syncAmbient();
    };
    const visibility = () => syncAmbient();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      document.removeEventListener("visibilitychange", visibility);
      ambient.current?.pause();
    };
  }, [syncAmbient]);

  useEffect(() => {
    settingsRef.current = settings;
    syncAmbient();
  }, [settings, syncAmbient]);

  const play = useCallback(
    (key: Exclude<AudioKey, "audio.ambient.ranch">) => {
      if (!unlocked.current || settingsRef.current.muted) return;
      const source = elementFor(key);
      const element = source.cloneNode(true) as HTMLAudioElement;
      element.volume = settingsRef.current.master * settingsRef.current.sfx;
      void element.play().catch(() => undefined);
    },
    [elementFor],
  );

  return { play, unlocked };
}
