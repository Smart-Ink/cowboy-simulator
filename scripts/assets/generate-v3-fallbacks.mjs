import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const outputRoot = resolve(root, "public/assets/v3/runtime");
const spriteRoot = resolve(outputRoot, "sprites");
const structureRoot = resolve(outputRoot, "structures");
const uiRoot = resolve(outputRoot, "ui");

const directions = ["ne", "se", "sw", "nw"];
const workerClips = [
  "idle",
  "walk",
  "inspect",
  "point-prioritize",
  "carry",
  "fill-feeder",
  "fill-trough",
  "repair",
  "vaccinate-treat",
  "operate-chute",
  "enter-vehicle",
  "drive",
  "complete-task",
  "blocked",
  "low-energy",
];
const cattleClips = [
  "idle",
  "walk",
  "eat",
  "drink",
  "rest",
  "stressed",
  "chute-inspection-idle",
];
const vehicleClips = ["idle", "drive"];

const palette = {
  sand: "#d6af68",
  cream: "#f3e4c3",
  leather: "#75472d",
  leatherDark: "#4a3024",
  sage: "#7e8b62",
  denim: "#426b88",
  rust: "#b6523a",
  turquoise: "#2f8c8a",
  charcoal: "#2c2b29",
  steel: "#a8b1b2",
  brass: "#b58a3b",
  alert: "#e0a12c",
  danger: "#c84236",
  water: "#3d8fc4",
};

function svg(width, height, body, extra = "") {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="cream" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff3d5"/><stop offset="1" stop-color="${palette.sand}"/></linearGradient>
    <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#dce3e2"/><stop offset=".48" stop-color="${palette.steel}"/><stop offset="1" stop-color="#66777a"/></linearGradient>
    <linearGradient id="denim" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#5e8eaa"/><stop offset="1" stop-color="${palette.denim}"/></linearGradient>
    <linearGradient id="leather" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#a66a43"/><stop offset="1" stop-color="${palette.leatherDark}"/></linearGradient>
    <filter id="soft"><feGaussianBlur stdDeviation="1.2"/></filter>
    ${extra}
  </defs>
  ${body}
</svg>`;
}

function workerProp(clip, side, frame) {
  const bob = frame % 2 === 0 ? 0 : 2;
  if (clip === "carry" || clip === "fill-feeder") {
    return `<g transform="translate(${side * 25} ${157 + bob})">
      <path d="M-13 2h26l-4 24H-9z" fill="${palette.brass}" stroke="${palette.leatherDark}" stroke-width="4"/>
      <path d="M-9 2q9-16 18 0" fill="none" stroke="${palette.charcoal}" stroke-width="4"/>
    </g>`;
  }
  if (clip === "fill-trough") {
    return `<g transform="translate(${side * 27} ${158 + bob})">
      <path d="M-14 3h28l-4 25h-20z" fill="${palette.water}" stroke="${palette.charcoal}" stroke-width="4"/>
      <path d="M-9 3q9-16 18 0" fill="none" stroke="${palette.steel}" stroke-width="4"/>
    </g>`;
  }
  if (clip === "repair") {
    return `<g transform="translate(${side * 28} 151) rotate(${side * (frame * 13 - 20)})">
      <rect x="-4" y="-24" width="8" height="49" rx="4" fill="${palette.steel}" stroke="${palette.charcoal}" stroke-width="3"/>
      <rect x="-15" y="-27" width="30" height="10" rx="4" fill="${palette.brass}" stroke="${palette.charcoal}" stroke-width="3"/>
    </g>`;
  }
  if (clip === "vaccinate-treat") {
    return `<g transform="translate(${side * 30} 150) rotate(${side * -35})">
      <rect x="-5" y="-22" width="10" height="31" rx="3" fill="#eaf8f5" stroke="${palette.charcoal}" stroke-width="3"/>
      <path d="M0-22v-17" stroke="${palette.steel}" stroke-width="3"/>
    </g>`;
  }
  if (clip === "inspect" || clip === "point-prioritize") {
    return `<g transform="translate(${side * 28} 151) rotate(${side * -10})">
      <rect x="-15" y="-21" width="30" height="41" rx="4" fill="${palette.turquoise}" stroke="${palette.charcoal}" stroke-width="4"/>
      <path d="M-9-10h18M-9-2h14M-9 6h17" stroke="${palette.cream}" stroke-width="3"/>
    </g>`;
  }
  if (clip === "operate-chute") {
    return `<g transform="translate(${side * 31} 157)">
      <rect x="-10" y="-22" width="20" height="45" rx="6" fill="${palette.rust}" stroke="${palette.charcoal}" stroke-width="4"/>
      <circle cy="-12" r="4" fill="${palette.alert}"/>
      <circle cy="0" r="4" fill="${palette.turquoise}"/>
    </g>`;
  }
  return "";
}

function workerCell(role, direction, clip, frame, x, y) {
  const east = direction === "ne" || direction === "se";
  const side = east ? 1 : -1;
  const moving = clip === "walk";
  const working = [
    "fill-feeder",
    "fill-trough",
    "repair",
    "vaccinate-treat",
    "operate-chute",
  ].includes(clip);
  const low = clip === "low-energy" || clip === "blocked";
  const driving = clip === "drive" || clip === "enter-vehicle";
  const bounce =
    moving || working
      ? [0, -4, 0, -2][frame]
      : clip === "complete-task"
        ? [0, -3, -6, -2][frame]
        : [0, -1, 0, -1][frame];
  const stride = moving ? [-15, 13, -11, 15][frame] : 0;
  const armSwing = working ? [-28, 18, -22, 24][frame] : -stride * 0.65;
  const torso = role === "foreman" ? "url(#denim)" : palette.cream;
  const trim = role === "foreman" ? palette.leather : palette.denim;
  const hat = role === "foreman" ? palette.sand : palette.sage;
  const posture = low ? 9 : driving ? 15 : 0;
  return `<g transform="translate(${x + 128} ${y + 244 + bounce}) scale(${side} 1) rotate(${posture})">
    <path d="M-42 0q42-15 84 0l-9 8q-34-8-66 0z" fill="#35434a" opacity=".22" filter="url(#soft)"/>
    <g transform="translate(0 ${driving ? 24 : 0})">
      <g transform="translate(-15 -68) rotate(${driving ? 55 : stride})">
        <rect x="-9" y="0" width="18" height="60" rx="8" fill="${palette.charcoal}" stroke="${palette.leatherDark}" stroke-width="4"/>
        <path d="M-13 54h27q5 0 6 8v5h-35z" fill="${palette.leatherDark}"/>
      </g>
      <g transform="translate(15 -68) rotate(${driving ? 55 : -stride})">
        <rect x="-9" y="0" width="18" height="60" rx="8" fill="${palette.denim}" stroke="${palette.leatherDark}" stroke-width="4"/>
        <path d="M-13 54h27q5 0 6 8v5h-35z" fill="${palette.leatherDark}"/>
      </g>
      <path d="M-33-139q33-22 66 0l-5 71h-56z" fill="${torso}" stroke="${palette.charcoal}" stroke-width="5"/>
      <path d="M-30-131l18 24L0-124l12 17 18-24" fill="none" stroke="${trim}" stroke-width="7"/>
      <g transform="translate(-31 -127) rotate(${armSwing})">
        <rect x="-8" y="0" width="16" height="56" rx="8" fill="${torso}" stroke="${palette.charcoal}" stroke-width="4"/>
        <circle cy="60" r="9" fill="#ba7c58" stroke="${palette.charcoal}" stroke-width="3"/>
      </g>
      <g transform="translate(31 -127) rotate(${-armSwing})">
        <rect x="-8" y="0" width="16" height="56" rx="8" fill="${torso}" stroke="${palette.charcoal}" stroke-width="4"/>
        <circle cy="60" r="9" fill="${role === "foreman" ? "#ba7c58" : palette.leather}" stroke="${palette.charcoal}" stroke-width="3"/>
      </g>
      <circle cy="-163" r="25" fill="#b97855" stroke="${palette.charcoal}" stroke-width="5"/>
      <path d="M${side > 0 ? 8 : -14}-166h9" stroke="${palette.charcoal}" stroke-width="4" stroke-linecap="round"/>
      ${
        role === "foreman"
          ? `<path d="M-34-184q34-20 68 0l-8 11h-52z" fill="${hat}" stroke="${palette.leatherDark}" stroke-width="5"/>
             <ellipse cy="-178" rx="47" ry="9" fill="${hat}" stroke="${palette.leatherDark}" stroke-width="5"/>`
          : `<path d="M-30-184q30-18 60 2l-5 14h-50z" fill="${hat}" stroke="${palette.charcoal}" stroke-width="5"/>
             <path d="M0-184q25-6 38 8" fill="none" stroke="${palette.charcoal}" stroke-width="5"/>`
      }
      ${workerProp(clip, side, frame)}
      ${
        clip === "complete-task"
          ? `<path d="M34-159l9 10 20-25" fill="none" stroke="${palette.turquoise}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`
          : ""
      }
      ${
        clip === "blocked"
          ? `<path d="M42-178l23 23m0-23l-23 23" stroke="${palette.danger}" stroke-width="8" stroke-linecap="round"/>`
          : ""
      }
    </g>
  </g>`;
}

function workerAtlas(role) {
  const cells = [];
  for (const [clipIndex, clip] of workerClips.entries()) {
    for (const [directionIndex, direction] of directions.entries()) {
      for (let frame = 0; frame < 4; frame += 1) {
        cells.push(
          workerCell(
            role,
            direction,
            clip,
            frame,
            (directionIndex * 4 + frame) * 256,
            clipIndex * 256,
          ),
        );
      }
    }
  }
  return svg(4096, workerClips.length * 256, cells.join("\n"));
}

const cattleProfiles = {
  "female-calf": {
    body: 63,
    height: 45,
    leg: 43,
    color: "#b86e42",
    horns: false,
  },
  "male-calf": {
    body: 67,
    height: 47,
    leg: 45,
    color: "#8f5639",
    horns: false,
  },
  heifer: { body: 75, height: 52, leg: 48, color: "#a76543", horns: false },
  steer: { body: 80, height: 55, leg: 48, color: "#86533a", horns: false },
  cow: { body: 86, height: 59, leg: 50, color: "#aa6138", horns: true },
  bull: { body: 92, height: 64, leg: 52, color: "#343331", horns: true },
};

function cattleCell(kind, direction, clip, frame, x, y) {
  const profile = cattleProfiles[kind];
  const east = direction === "ne" || direction === "se";
  const side = east ? 1 : -1;
  const moving = clip === "walk";
  const eating = clip === "eat" || clip === "drink";
  const resting = clip === "rest";
  const stressed = clip === "stressed";
  const chute = clip === "chute-inspection-idle";
  const bounce = moving ? [0, -4, 0, -3][frame] : [0, -1, 0, -1][frame];
  const stride = moving ? [-13, 12, -10, 14][frame] : 0;
  const headDrop = eating ? 34 : resting ? 17 : 0;
  const bodyY = resting ? 25 : 0;
  const tail = stressed ? [-28, 32, -34, 28][frame] : [-8, -2, 8, 2][frame];
  return `<g transform="translate(${x + 128} ${y + 222 + bounce}) scale(${side} 1)">
    <ellipse cy="1" rx="${profile.body * 0.72}" ry="10" fill="#35434a" opacity=".2" filter="url(#soft)"/>
    <g transform="translate(0 ${bodyY})">
      ${[-43, -18, 24, 48]
        .map(
          (legX, index) =>
            `<g transform="translate(${legX} -${profile.leg - 4}) rotate(${index % 2 === 0 ? stride : -stride})">
              <path d="M-6 0h12l2 ${profile.leg}H-7z" fill="${profile.color}" stroke="${palette.charcoal}" stroke-width="4"/>
              <path d="M-8 ${profile.leg - 3}h17v8H-8z" fill="${palette.leatherDark}"/>
            </g>`,
        )
        .join("")}
      <ellipse cy="-${profile.leg + profile.height / 2}" rx="${profile.body}" ry="${profile.height}" fill="${profile.color}" stroke="${palette.charcoal}" stroke-width="6"/>
      <path d="M-${profile.body - 8}-${profile.leg + profile.height / 2}q20-32 40-22" fill="none" stroke="#f1d6b4" stroke-width="18" opacity=".88"/>
      <path d="M-${profile.body - 5}-${profile.leg + 13}q-25 ${tail} -25 50" fill="none" stroke="${profile.color}" stroke-width="8" stroke-linecap="round"/>
      <g transform="translate(${profile.body - 5} -${profile.leg + profile.height / 2 - 4 - headDrop}) rotate(${eating ? 28 : 0})">
        <ellipse cx="21" rx="${profile.height * 0.57}" ry="${profile.height * 0.46}" fill="${profile.color}" stroke="${palette.charcoal}" stroke-width="5"/>
        <ellipse cx="43" cy="6" rx="22" ry="16" fill="#cda07b" stroke="${palette.charcoal}" stroke-width="4"/>
        <path d="M12-17L-3-28 4-8m27-8 18-11-6 18" fill="${profile.color}" stroke="${palette.charcoal}" stroke-width="5" stroke-linejoin="round"/>
        <circle cx="30" cy="-7" r="3.5" fill="#171716"/>
        ${
          profile.horns
            ? `<path d="M10-20Q-4-42-17-28M33-21q17-21 30-5" fill="none" stroke="${palette.cream}" stroke-width="7" stroke-linecap="round"/>`
            : ""
        }
      </g>
      ${
        chute
          ? `<path d="M${profile.body + 25}-${profile.leg + 80}v100m38-100v100" stroke="${palette.steel}" stroke-width="8"/>`
          : ""
      }
      ${
        clip === "drink"
          ? `<path d="M${profile.body + 25}-${profile.leg - 8}q25 10 50 0" fill="none" stroke="${palette.water}" stroke-width="8" stroke-linecap="round"/>`
          : ""
      }
      ${
        clip === "eat"
          ? `<path d="M${profile.body + 25}-${profile.leg - 4}l12-12 9 14 11-15 10 14" fill="none" stroke="${palette.sage}" stroke-width="7"/>`
          : ""
      }
    </g>
  </g>`;
}

function cattleAtlas(kind) {
  const cells = [];
  for (const [clipIndex, clip] of cattleClips.entries()) {
    for (const [directionIndex, direction] of directions.entries()) {
      for (let frame = 0; frame < 4; frame += 1) {
        cells.push(
          cattleCell(
            kind,
            direction,
            clip,
            frame,
            (directionIndex * 4 + frame) * 256,
            clipIndex * 256,
          ),
        );
      }
    }
  }
  return svg(4096, cattleClips.length * 256, cells.join("\n"));
}

function vehicleCell(kind, direction, clip, frame, x, y) {
  const rotation = { ne: -28, se: 28, sw: 152, nw: 208 }[direction];
  const moving = clip === "drive";
  const bounce = moving ? [0, -3, 0, -2][frame] : 0;
  const main = kind === "tractor" ? palette.turquoise : palette.denim;
  const long = kind === "tractor" ? 96 : 112;
  return `<g transform="translate(${x + 128} ${y + 165 + bounce}) rotate(${rotation})">
    <ellipse cy="43" rx="${long * 0.8}" ry="16" fill="#35434a" opacity=".2" filter="url(#soft)"/>
    <rect x="${-long / 2}" y="-25" width="${long}" height="66" rx="16" fill="${main}" stroke="${palette.charcoal}" stroke-width="6"/>
    ${
      kind === "tractor"
        ? `<rect x="-8" y="-67" width="57" height="53" rx="9" fill="url(#steel)" stroke="${palette.charcoal}" stroke-width="6"/>
           <rect x="-53" y="-42" width="49" height="37" rx="9" fill="${palette.rust}" stroke="${palette.charcoal}" stroke-width="5"/>
           <path d="M36-69v-34" stroke="${palette.charcoal}" stroke-width="7"/>`
        : `<path d="M-10-62h55l25 38H-19z" fill="url(#steel)" stroke="${palette.charcoal}" stroke-width="6"/>
           <rect x="-57" y="-18" width="46" height="41" rx="5" fill="${palette.leatherDark}" opacity=".5"/>`
    }
    ${[-long * 0.35, long * 0.35]
      .map(
        (wheelX) =>
          `<g transform="translate(${wheelX} 35) rotate(${moving ? frame * 38 : 0})">
            <circle r="${kind === "tractor" ? 25 : 21}" fill="${palette.charcoal}" stroke="#151515" stroke-width="6"/>
            <circle r="10" fill="${palette.steel}"/>
            <path d="M-18 0h36M0-18v36" stroke="#697274" stroke-width="4"/>
          </g>`,
      )
      .join("")}
    <circle cx="${long / 2 - 12}" cy="-2" r="7" fill="${palette.cream}"/>
  </g>`;
}

function vehicleAtlas(kind) {
  const cells = [];
  for (const [clipIndex, clip] of vehicleClips.entries()) {
    for (const [directionIndex, direction] of directions.entries()) {
      for (let frame = 0; frame < 4; frame += 1) {
        cells.push(
          vehicleCell(
            kind,
            direction,
            clip,
            frame,
            (directionIndex * 4 + frame) * 256,
            clipIndex * 256,
          ),
        );
      }
    }
  }
  return svg(4096, vehicleClips.length * 256, cells.join("\n"));
}

function structureSvg(type) {
  const commonGround = `<ellipse cx="256" cy="438" rx="176" ry="31" fill="#35434a" opacity=".2" filter="url(#soft)"/>`;
  const bodies = {
    "feed-warehouse": `<path d="M88 399V190l168-102 168 102v209z" fill="${palette.turquoise}" stroke="${palette.charcoal}" stroke-width="12"/><path d="M65 200L256 69l191 131-25 31-166-99-166 99z" fill="url(#steel)" stroke="${palette.charcoal}" stroke-width="12"/><rect x="190" y="260" width="132" height="139" fill="${palette.leatherDark}" stroke="${palette.charcoal}" stroke-width="10"/><path d="M102 244h69v64h-69zm238 0h69v64h-69z" fill="${palette.cream}" opacity=".75"/>`,
    "water-tank": `<ellipse cx="256" cy="145" rx="129" ry="55" fill="url(#steel)" stroke="${palette.charcoal}" stroke-width="11"/><path d="M127 145v231c0 35 258 35 258 0V145" fill="url(#steel)" stroke="${palette.charcoal}" stroke-width="11"/><path d="M135 223h242M135 304h242" stroke="#6d7d80" stroke-width="8"/><path d="M391 239h30v171" fill="none" stroke="${palette.charcoal}" stroke-width="11"/>`,
    feeder: `<path d="M86 284h340l-42 113H128z" fill="${palette.steel}" stroke="${palette.charcoal}" stroke-width="12"/><path d="M111 306h290l-25 57H136z" fill="${palette.brass}" stroke="${palette.leatherDark}" stroke-width="8"/><path d="M126 397v43m260-43v43M99 277v-91m314 91v-91" stroke="${palette.turquoise}" stroke-width="14"/><path d="M96 191h320" stroke="${palette.turquoise}" stroke-width="14"/>`,
    trough: `<ellipse cx="256" cy="393" rx="177" ry="49" fill="${palette.steel}" stroke="${palette.charcoal}" stroke-width="12"/><path d="M79 393v-106h354v106" fill="url(#steel)" stroke="${palette.charcoal}" stroke-width="12"/><ellipse cx="256" cy="289" rx="167" ry="39" fill="${palette.water}" stroke="${palette.charcoal}" stroke-width="10"/><path d="M112 430v24m288-24v24" stroke="${palette.charcoal}" stroke-width="15"/>`,
    "cattle-alley": `<path d="M93 404V132m326 272V132" stroke="${palette.steel}" stroke-width="18"/><path d="M93 161h326M93 235h326M93 310h326M93 384h326" stroke="${palette.turquoise}" stroke-width="13"/><path d="M130 404l45-260m207 260-45-260" stroke="${palette.leather}" stroke-width="10"/>`,
    "squeeze-chute": `<rect x="128" y="128" width="256" height="286" rx="20" fill="none" stroke="${palette.steel}" stroke-width="18"/><path d="M128 191h256M128 270h256M128 349h256M194 128v286m124-286v286" stroke="${palette.turquoise}" stroke-width="12"/><rect x="348" y="202" width="67" height="105" rx="12" fill="${palette.rust}" stroke="${palette.charcoal}" stroke-width="10"/><circle cx="381" cy="232" r="10" fill="${palette.alert}"/><circle cx="381" cy="271" r="10" fill="${palette.turquoise}"/>`,
    "corral-extension": `<path d="M78 408V135m356 273V135" stroke="${palette.leather}" stroke-width="20"/><path d="M78 173h356M78 257h356M78 341h356" stroke="${palette.leather}" stroke-width="13"/><path d="M104 408V135m304 273V135" stroke="${palette.cream}" stroke-width="5" opacity=".65"/>`,
  };
  return svg(512, 512, `${commonGround}${bodies[type]}`);
}

function gateSvg(state) {
  const damaged = state === "damaged";
  const open = state === "open";
  const repaired = state === "repaired";
  const color = damaged
    ? palette.rust
    : repaired
      ? palette.turquoise
      : palette.steel;
  const leaf = `<g transform="translate(148 0) ${open ? "rotate(-48 0 395)" : ""}">
    <path d="M0 198h236M0 274h236M0 350h236" stroke="${color}" stroke-width="16"/>
    <path d="M0 172v204m236-204v204" stroke="${color}" stroke-width="14"/>
  </g>`;
  return svg(
    512,
    512,
    `<ellipse cx="256" cy="430" rx="169" ry="25" fill="#35434a" opacity=".2" filter="url(#soft)"/>
    <path d="M111 116v310m290-310v310" stroke="${palette.leatherDark}" stroke-width="25"/>
    ${leaf}
    ${damaged ? `<path d="M204 221l51 84 44-76" fill="none" stroke="${palette.danger}" stroke-width="13"/>` : ""}`,
  );
}

function crestSvg() {
  return svg(
    512,
    512,
    `<circle cx="256" cy="256" r="205" fill="${palette.turquoise}" stroke="${palette.leatherDark}" stroke-width="28"/>
     <circle cx="256" cy="256" r="174" fill="none" stroke="${palette.brass}" stroke-width="9"/>
     <path d="M82 169q174 107 348 0M90 194q166-126 332 0" fill="none" stroke="${palette.sand}" stroke-width="24" stroke-linecap="round"/>
     <path d="M256 116l25 76 80 1-65 47 24 77-64-47-64 47 24-77-65-47 80-1z" fill="${palette.cream}" stroke="${palette.leatherDark}" stroke-width="9"/>
     <path d="M116 371q140 68 280 0" fill="none" stroke="${palette.cream}" stroke-width="17" stroke-linecap="round"/>`,
  );
}

function frameSvg() {
  return svg(
    512,
    512,
    `<rect x="25" y="25" width="462" height="462" rx="36" fill="${palette.cream}" fill-opacity=".88" stroke="${palette.leatherDark}" stroke-width="28"/>
     <rect x="52" y="52" width="408" height="408" rx="23" fill="none" stroke="${palette.brass}" stroke-width="7"/>
     <path d="M61 72h390M61 440h390" stroke="${palette.leather}" stroke-width="14"/>
     ${[
       [53, 53],
       [459, 53],
       [53, 459],
       [459, 459],
     ]
       .map(
         ([cx, cy]) =>
           `<circle cx="${cx}" cy="${cy}" r="13" fill="${palette.brass}" stroke="${palette.charcoal}" stroke-width="5"/>`,
       )
       .join("")}`,
  );
}

await Promise.all([
  mkdir(spriteRoot, { recursive: true }),
  mkdir(structureRoot, { recursive: true }),
  mkdir(uiRoot, { recursive: true }),
]);

const outputs = [
  ["sprites/worker-capataz-atlas.svg", workerAtlas("foreman")],
  ["sprites/worker-mano-derecha-atlas.svg", workerAtlas("ranch_hand")],
  ...Object.keys(cattleProfiles).map((kind) => [
    `sprites/cattle-${kind}-atlas.svg`,
    cattleAtlas(kind),
  ]),
  ["sprites/vehicle-tractor-atlas.svg", vehicleAtlas("tractor")],
  ["sprites/vehicle-pickup-atlas.svg", vehicleAtlas("pickup")],
  ...[
    "feed-warehouse",
    "water-tank",
    "feeder",
    "trough",
    "cattle-alley",
    "squeeze-chute",
    "corral-extension",
  ].map((type) => [`structures/${type}.svg`, structureSvg(type)]),
  ...["open", "closed", "damaged", "repaired"].map((state) => [
    `structures/gate-${state}.svg`,
    gateSvg(state),
  ]),
  ["ui/ranch-crest.svg", crestSvg()],
  ["ui/window-frame.svg", frameSvg()],
];

for (const [relativePath, content] of outputs) {
  await writeFile(resolve(outputRoot, relativePath), content, "utf8");
}

const runtimeAssets = [
  ...[
    ["worker.capataz.fallback-atlas", "worker-capataz-atlas.svg", workerClips],
    [
      "worker.mano-derecha.fallback-atlas",
      "worker-mano-derecha-atlas.svg",
      workerClips,
    ],
    ...Object.keys(cattleProfiles).map((kind) => [
      `cattle.${kind}.fallback-atlas`,
      `cattle-${kind}-atlas.svg`,
      cattleClips,
    ]),
    [
      "vehicle.tractor.fallback-atlas",
      "vehicle-tractor-atlas.svg",
      vehicleClips,
    ],
    ["vehicle.pickup.fallback-atlas", "vehicle-pickup-atlas.svg", vehicleClips],
  ].map(([assetId, file, clips]) => ({
    assetId,
    kind: "sprite-atlas",
    source: "fallback",
    runtimePath: `/assets/v3/runtime/sprites/${file}`,
    dimensions: {
      width: 4096,
      height: clips.length * 256,
    },
    frame: { width: 256, height: 256, columns: 16 },
    directions,
    clips,
    anchor: { x: 0.5, y: 1 },
  })),
  ...[
    "feed-warehouse",
    "water-tank",
    "feeder",
    "trough",
    "cattle-alley",
    "squeeze-chute",
    "corral-extension",
    "gate-open",
    "gate-closed",
    "gate-damaged",
    "gate-repaired",
  ].map((name) => ({
    assetId: `structure.${name}.fallback`,
    kind: "world-sprite",
    source: "fallback",
    runtimePath: `/assets/v3/runtime/structures/${name}.svg`,
    dimensions: { width: 512, height: 512 },
    anchor: { x: 0.5, y: 1 },
  })),
  {
    assetId: "branding.ranch-crest.fallback",
    kind: "ui-svg",
    source: "fallback",
    runtimePath: "/assets/v3/runtime/ui/ranch-crest.svg",
    dimensions: { width: 512, height: 512 },
    anchor: { x: 0.5, y: 0.5 },
  },
  {
    assetId: "ui.frame.primary-overlay.fallback",
    kind: "nine-slice-svg",
    source: "fallback",
    runtimePath: "/assets/v3/runtime/ui/window-frame.svg",
    dimensions: { width: 512, height: 512 },
    slice: { left: 72, top: 72, right: 72, bottom: 72 },
    safePadding: { left: 88, top: 88, right: 88, bottom: 88 },
    anchor: { x: 0.5, y: 0.5 },
  },
];

await writeFile(
  resolve(outputRoot, "v3-runtime-manifest.json"),
  `${JSON.stringify(
    {
      schemaVersion: 1,
      generatedBy: "scripts/assets/generate-v3-fallbacks.mjs",
      artDirection: "Modern Frontier Illustrated compatible fallback",
      assets: runtimeAssets,
    },
    null,
    2,
  )}\n`,
  "utf8",
);

console.log(
  `Generated ${outputs.length} V3 fallback assets and runtime manifest.`,
);
