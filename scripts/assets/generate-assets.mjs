import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const output = resolve(root, "public/assets/generated");
const audioOutput = resolve(output, "audio");
await mkdir(audioOutput, { recursive: true });

const sampleRate = 16_000;
const tones = {
  "ui-click": [520, 0.07, 0.18],
  menu: [330, 0.12, 0.2],
  selection: [660, 0.1, 0.2],
  "task-assigned": [440, 0.18, 0.2],
  "task-completed": [784, 0.28, 0.22],
  purchase: [590, 0.24, 0.22],
  sale: [880, 0.3, 0.22],
  warning: [220, 0.32, 0.24],
  construction: [150, 0.28, 0.24],
  gate: [115, 0.2, 0.2],
  water: [410, 0.35, 0.16],
  feed: [185, 0.3, 0.18],
  vehicle: [92, 0.42, 0.18],
  "ranch-ambient": [132, 2.8, 0.09],
};

function wavBuffer(frequency, seconds, amplitude, name) {
  const sampleCount = Math.floor(sampleRate * seconds);
  const bytes = Buffer.alloc(44 + sampleCount * 2);
  bytes.write("RIFF", 0);
  bytes.writeUInt32LE(36 + sampleCount * 2, 4);
  bytes.write("WAVEfmt ", 8);
  bytes.writeUInt32LE(16, 16);
  bytes.writeUInt16LE(1, 20);
  bytes.writeUInt16LE(1, 22);
  bytes.writeUInt32LE(sampleRate, 24);
  bytes.writeUInt32LE(sampleRate * 2, 28);
  bytes.writeUInt16LE(2, 32);
  bytes.writeUInt16LE(16, 34);
  bytes.write("data", 36);
  bytes.writeUInt32LE(sampleCount * 2, 40);
  let seed = [...name].reduce((value, character) => {
    return (value * 31 + character.charCodeAt(0)) >>> 0;
  }, 2_608_173);
  for (let index = 0; index < sampleCount; index += 1) {
    const t = index / sampleRate;
    seed = (Math.imul(seed, 1_664_525) + 1_013_904_223) >>> 0;
    const noise = (seed / 4_294_967_295 - 0.5) * 0.08;
    const envelope =
      name === "ranch-ambient"
        ? 0.72 + Math.sin(Math.PI * 2 * t * 0.2) * 0.08
        : Math.sin(Math.PI * Math.min(1, t / seconds));
    const harmonic =
      Math.sin(Math.PI * 2 * frequency * t) * 0.72 +
      Math.sin(Math.PI * 2 * frequency * 1.5 * t) * 0.2 +
      noise;
    const sample = Math.max(-1, Math.min(1, harmonic * amplitude * envelope));
    bytes.writeInt16LE(Math.round(sample * 32_767), 44 + index * 2);
  }
  return bytes;
}

for (const [name, [frequency, duration, amplitude]] of Object.entries(tones)) {
  await writeFile(
    resolve(audioOutput, `${name}.wav`),
    wavBuffer(frequency, duration, amplitude, name),
  );
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 80">
  <defs>
    <style>.f{fill:none;stroke:#f7e9ca;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}.a{fill:#3a9b96;stroke:#f7e9ca;stroke-width:3}</style>
  </defs>
  <g id="crest" transform="translate(8 8)"><path class="a" d="M32 2 58 14v23c0 16-12 25-26 31C18 62 6 53 6 37V14Z"/><path class="f" d="m18 27 14-9 14 9v20M20 46h24M32 18v32"/></g>
  <g id="cash" transform="translate(88 8)"><circle class="a" cx="32" cy="32" r="27"/><path class="f" d="M40 20c-3-3-14-4-17 2-5 10 19 6 18 17-1 8-13 9-20 4M32 13v38"/></g>
  <g id="water" transform="translate(168 8)"><path class="a" d="M32 4C26 16 13 28 13 42a19 19 0 0 0 38 0C51 28 38 16 32 4Z"/><path class="f" d="M22 42c2 7 7 9 13 9"/></g>
  <g id="feed" transform="translate(248 8)"><path class="a" d="M13 48h38l6 10H7Z"/><path class="f" d="M17 44V19h30v25M21 19l5-11m16 11L37 8M25 31h14"/></g>
  <g id="fuel" transform="translate(328 8)"><path class="a" d="M13 12h31v46H13Z"/><path class="f" d="M20 20h17v12H20Zm24 4h7l5 7v20c0 7-10 7-10 0V39"/></g>
  <g id="cattle" transform="translate(408 8)"><path class="a" d="M15 25h34v26H15Z"/><path class="f" d="M18 25 9 17m38 8 8-8M22 51v9m20-9v9M26 34h12m-6-9V12"/></g>
  <g id="build" transform="translate(488 8)"><path class="a" d="M10 50 35 8l19 11-25 42Z"/><path class="f" d="m20 42 13 8M38 14l13 8M8 60h48"/></g>
  <g id="alert" transform="translate(568 8)"><path class="a" d="M32 6 60 58H4Z"/><path class="f" d="M32 24v17m0 9v1"/></g>
</svg>`;
await writeFile(resolve(output, "frontier-icons.svg"), svg, "utf8");
const fontName = "inter-latin-600-normal.woff";
await copyFile(
  resolve(root, "node_modules/@fontsource/inter/files", fontName),
  resolve(output, fontName),
);

const generatedManifest = {
  generatedAt: "deterministic",
  source: "original",
  audio: Object.keys(tones).map((name) => `audio/${name}.wav`),
  svg: ["frontier-icons.svg"],
  fonts: [fontName],
};
await writeFile(
  resolve(output, "manifest.json"),
  `${JSON.stringify(generatedManifest, null, 2)}\n`,
  "utf8",
);

console.log(
  `Generated ${generatedManifest.audio.length} audio assets, ${generatedManifest.svg.length} SVG atlas, and ${generatedManifest.fonts.length} local font in ${dirname(resolve(output, "manifest.json"))}.`,
);
