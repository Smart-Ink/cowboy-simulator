"use client";

import Image from "next/image";
import { RotateCw, Smartphone } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

function subscribeToViewport(onChange: () => void) {
  window.addEventListener("resize", onChange);
  window.addEventListener("orientationchange", onChange);
  window.visualViewport?.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("resize", onChange);
    window.removeEventListener("orientationchange", onChange);
    window.visualViewport?.removeEventListener("resize", onChange);
  };
}

function portraitSnapshot() {
  return window.innerHeight > window.innerWidth;
}

export function usePortraitOrientation() {
  return useSyncExternalStore(
    subscribeToViewport,
    portraitSnapshot,
    () => false,
  );
}

export function OrientationGate({
  active,
  crestPath,
}: {
  active: boolean;
  crestPath: string;
}) {
  const [lockMessage, setLockMessage] = useState<string | null>(null);
  if (!active) return null;

  const requestLandscape = async () => {
    const orientation = window.screen.orientation as ScreenOrientation & {
      lock?: (orientation: string) => Promise<void>;
    };
    if (!orientation?.lock) {
      setLockMessage("Gira el dispositivo manualmente para continuar.");
      return;
    }
    try {
      await orientation.lock("landscape");
      setLockMessage(null);
    } catch {
      setLockMessage(
        "El navegador no permitió bloquear la orientación. Gira el dispositivo manualmente.",
      );
    }
  };

  return (
    <section
      className="v31-orientation-gate"
      data-testid="v31-orientation-gate"
      data-world-input-gate="true"
      role="dialog"
      aria-modal="true"
      aria-labelledby="v31-orientation-title"
    >
      <div className="v31-orientation-gate__art" aria-hidden="true">
        <Image src={crestPath} alt="" width={112} height={112} unoptimized />
        <span>
          <Smartphone />
          <RotateCw />
        </span>
      </div>
      <small>Cowboy Simulator</small>
      <h1 id="v31-orientation-title">Gira tu dispositivo</h1>
      <p>
        Rancho La Frontera se juega en horizontal para conservar el mapa, los
        controles y las ventanas de gestión visibles.
      </p>
      <button type="button" onClick={() => void requestLandscape()}>
        <RotateCw aria-hidden="true" />
        Solicitar orientación horizontal
      </button>
      {lockMessage ? <span role="status">{lockMessage}</span> : null}
    </section>
  );
}
