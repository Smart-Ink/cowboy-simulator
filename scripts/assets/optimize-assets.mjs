import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const svgPath = resolve(root, "public/assets/generated/frontier-icons.svg");
const source = await readFile(svgPath, "utf8");
const optimized = source
  .replace(/>\s+</g, "><")
  .replace(/\s{2,}/g, " ")
  .trim();
await writeFile(svgPath, `${optimized}\n`, "utf8");

console.log(
  "Optimized generated SVG. Procedural 3D geometry is shared and instanced at runtime; no raw DCC export requires compression.",
);
