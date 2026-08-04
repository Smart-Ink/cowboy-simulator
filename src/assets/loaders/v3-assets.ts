"use client";

import { useEffect, useState } from "react";

export interface ApprovedV3RuntimeRecord {
  assetId: string;
  runtimePath: string;
  status: "runtime-ready";
  approvalStatus: "approved";
}

let approvedRuntimePromise: Promise<
  ReadonlyMap<string, ApprovedV3RuntimeRecord>
> | null = null;

export function loadApprovedV3Runtime(): Promise<
  ReadonlyMap<string, ApprovedV3RuntimeRecord>
> {
  if (approvedRuntimePromise) return approvedRuntimePromise;
  approvedRuntimePromise = fetch("/assets/v3/user/V3_RUNTIME_INDEX.json", {
    cache: "no-cache",
  })
    .then(async (response) => {
      if (!response.ok) return new Map<string, ApprovedV3RuntimeRecord>();
      const payload = (await response.json()) as {
        assets?: ApprovedV3RuntimeRecord[];
      };
      const eligible = (payload.assets ?? []).filter(
        (record) =>
          record.status === "runtime-ready" &&
          record.approvalStatus === "approved" &&
          record.runtimePath.startsWith("/assets/v3/user/"),
      );
      return new Map(eligible.map((record) => [record.assetId, record]));
    })
    .catch(() => new Map<string, ApprovedV3RuntimeRecord>());
  return approvedRuntimePromise;
}

export function usePreferredV3AssetPath(
  assetId: string,
  fallbackPath: string,
): string {
  const [resolved, setResolved] = useState<{
    assetId: string;
    path: string | null;
  }>({ assetId, path: null });
  useEffect(() => {
    let active = true;
    void loadApprovedV3Runtime().then((index) => {
      if (!active) return;
      setResolved({
        assetId,
        path: index.get(assetId)?.runtimePath ?? null,
      });
    });
    return () => {
      active = false;
    };
  }, [assetId]);
  return resolved.assetId === assetId && resolved.path
    ? resolved.path
    : fallbackPath;
}
