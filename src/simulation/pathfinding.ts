export interface GridPoint {
  x: number;
  y: number;
}

const key = ({ x, y }: GridPoint) => `${x},${y}`;
const distance = (a: GridPoint, b: GridPoint) =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

export function findPath(
  start: GridPoint,
  goal: GridPoint,
  columns: number,
  rows: number,
  blocked: ReadonlySet<string>,
): GridPoint[] {
  const open = new Map<string, GridPoint>([[key(start), start]]);
  const cameFrom = new Map<string, string>();
  const points = new Map<string, GridPoint>([[key(start), start]]);
  const g = new Map<string, number>([[key(start), 0]]);
  const f = new Map<string, number>([[key(start), distance(start, goal)]]);

  while (open.size > 0) {
    const currentEntry = [...open.entries()].sort(
      ([a], [b]) => (f.get(a) ?? Infinity) - (f.get(b) ?? Infinity),
    )[0];
    const [currentKey, current] = currentEntry;
    if (currentKey === key(goal)) {
      const path: GridPoint[] = [current];
      let cursor = currentKey;
      while (cameFrom.has(cursor)) {
        cursor = cameFrom.get(cursor)!;
        path.unshift(points.get(cursor)!);
      }
      return path;
    }
    open.delete(currentKey);

    const neighbors = [
      { x: current.x + 1, y: current.y },
      { x: current.x - 1, y: current.y },
      { x: current.x, y: current.y + 1 },
      { x: current.x, y: current.y - 1 },
    ].filter(
      (point) =>
        point.x >= 0 &&
        point.y >= 0 &&
        point.x < columns &&
        point.y < rows &&
        !blocked.has(key(point)),
    );

    for (const neighbor of neighbors) {
      const neighborKey = key(neighbor);
      points.set(neighborKey, neighbor);
      const score = (g.get(currentKey) ?? Infinity) + 1;
      if (score < (g.get(neighborKey) ?? Infinity)) {
        cameFrom.set(neighborKey, currentKey);
        g.set(neighborKey, score);
        f.set(neighborKey, score + distance(neighbor, goal));
        open.set(neighborKey, neighbor);
      }
    }
  }
  return [];
}
