import { SIMULATION_CONFIG } from "@/src/domain/config";
import type { WorldPoint } from "@/src/scene/types";

export const WORLD_CELL_SIZE = 2;

export interface LogicalPoint {
  x: number;
  y: number;
}

export function logicalToWorld(point: LogicalPoint, height = 0): WorldPoint {
  return {
    x: (point.x - (SIMULATION_CONFIG.mapColumns - 1) / 2) * WORLD_CELL_SIZE,
    y: height,
    z: (point.y - (SIMULATION_CONFIG.mapRows - 1) / 2) * WORLD_CELL_SIZE,
  };
}

export function worldToLogical(point: WorldPoint): LogicalPoint {
  return {
    x: Math.round(
      point.x / WORLD_CELL_SIZE + (SIMULATION_CONFIG.mapColumns - 1) / 2,
    ),
    y: Math.round(
      point.z / WORLD_CELL_SIZE + (SIMULATION_CONFIG.mapRows - 1) / 2,
    ),
  };
}

export function rotateWorldPoint(
  point: WorldPoint,
  quarterTurns: 0 | 1 | 2 | 3,
): WorldPoint {
  if (quarterTurns === 0) return { ...point };
  if (quarterTurns === 1) return { x: point.z, y: point.y, z: -point.x };
  if (quarterTurns === 2) return { x: -point.x, y: point.y, z: -point.z };
  return { x: -point.z, y: point.y, z: point.x };
}

export function interpolateWorldPath(
  route: LogicalPoint[],
  progress: number,
  height = 0,
): WorldPoint {
  if (route.length === 0) return logicalToWorld({ x: 4, y: 4 }, height);
  if (route.length === 1) return logicalToWorld(route[0], height);
  const clamped = Math.max(0, Math.min(1, progress));
  const scaled = clamped * (route.length - 1);
  const index = Math.min(route.length - 2, Math.floor(scaled));
  const local = scaled - index;
  const from = logicalToWorld(route[index], height);
  const to = logicalToWorld(route[index + 1], height);
  return {
    x: from.x + (to.x - from.x) * local,
    y: from.y + (to.y - from.y) * local,
    z: from.z + (to.z - from.z) * local,
  };
}

export function stableUnit(id: string, salt = 0): number {
  let hash = (2_608_173 + salt) >>> 0;
  for (const character of id) {
    hash = Math.imul(hash ^ character.charCodeAt(0), 1_677_7619) >>> 0;
  }
  return hash / 4_294_967_295;
}
