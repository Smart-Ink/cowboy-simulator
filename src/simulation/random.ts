export interface SeededRandom {
  next(): number;
  int(min: number, max: number): number;
  pick<T>(items: readonly T[]): T;
  seed(): number;
}

export function createSeededRandom(initialSeed: number): SeededRandom {
  let value = initialSeed >>> 0;
  return {
    next() {
      value += 0x6d2b79f5;
      let t = value;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
    },
    int(min, max) {
      return Math.floor(this.next() * (max - min + 1)) + min;
    },
    pick<T>(items: readonly T[]) {
      return items[this.int(0, items.length - 1)];
    },
    seed() {
      return value >>> 0;
    },
  };
}
