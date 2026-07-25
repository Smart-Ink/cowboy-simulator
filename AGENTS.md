# Cowboy Simulator Project Instructions

## Product contract

- User-facing copy is Spanish. Code, identifiers, comments, tests, and technical documentation are English.
- Local demo mode must remain fully playable without environment variables or network access.
- Simulation and real-ranch data are separate safety domains. Every ranch-owned record carries `dataMode`; all queries and commands require an explicit mode.
- Do not add fake real-ranch records. Never let reset, time advancement, automatic systems, task completion, or sale commands cross data modes.

## Architecture boundaries

- Keep `src/simulation` deterministic and pure. Pass timestamps and seeded randomness explicitly; never call `Math.random()` in simulation code.
- Domain mutations flow through validated commands/services. React components only present state and dispatch actions.
- React Three Fiber renders immutable scene read models and emits interaction intents; it does not own game state.
- Keep scene mapping in `src/scene/adapters`, camera behavior in `src/scene/camera`, renderer-local interpolation in `src/scene/animation`, and DOM HUD/menu code in `src/ui`.
- Never store cash, inventory, metrics, ownership, task progress, worker availability, gate state, structure/equipment condition, sale readiness, or scenario progress in renderer-local state.
- Renderer-local state is limited to camera, hover, selection presentation, animation interpolation, particles, build preview, and debug visibility.
- Repository adapters implement the same explicit-mode contract. Browser APIs stay inside `src/data` or `src/state`.
- Store stable IDs, ISO timestamps, a persisted schema version, immutable financial records, and clamped 0–100 metrics.
- Centralize gameplay constants in `src/domain/config.ts` and Spanish UI copy in `src/i18n/es.ts`.

## V2 scene and asset conventions

- One logical grid cell equals two world units. X increases east, Z increases south, and Y is up.
- Gameplay pivots sit at ground center. Model forward is +Z. Camera rotation is presentation-only and never changes logical coordinates.
- Use stable semantic asset keys from `src/assets/manifest.ts`; do not scatter runtime file paths.
- Authored 3D files ship as GLB/glTF 2.0. Procedural fallback models must be reusable, detailed assemblies rather than raw placeholder primitives.
- Asset names use `category.subject.variant`; animation names use `entity.action` and map to explicit presentation states.
- Reuse geometries/materials, instance repeated props, limit shadow casters, pool effects, and keep quality tiers simulation-neutral.
- The persistent HUD protects the center and lower-middle playfield. Text-heavy menus remain accessible DOM UI and gate camera input while open.
- Audio is optional, local/original, persisted, and never starts audibly before user interaction.
- Do not add remote model, texture, font, icon, or audio dependencies.

## Commands

- `npm run dev`: local development server.
- `npm run build`: production Cloudflare-compatible build.
- `npm run start`: production preview.
- `npm run lint`: ESLint.
- `npm run typecheck`: strict TypeScript validation.
- `npm run test`: Vitest unit and integration suite.
- `npm run test:watch`: Vitest watch mode.
- `npm run test:e2e`: Playwright smoke and responsive checks.
- `npm run test:e2e:v2`: V2 desktop/mobile playtest and screenshot gate.
- `npm run assets:generate`: deterministically generate local V2 runtime assets.
- `npm run assets:optimize`: optimize generated assets without changing semantic keys.
- `npm run assets:validate`: verify the complete asset manifest and local outputs.
- `npm run format`: Prettier write.
- `npm run format:check`: Prettier check.
- `npm run validate`: noninteractive format, lint, typecheck, unit/integration, production build, and Playwright gate.
- `npm run validate:v2`: original gate plus V2 assets, integration tests, browser flows, screenshots, and production build.

## Testing expectations

- Add or update deterministic tests for every simulation rule.
- Prove data-mode isolation for time advancement, reset, task completion, and animal sales.
- Cover worker/equipment reservation, resource transfer, six-hour consumption, shortages, birth, sale history, adjacent land purchase, building validation, and save import/export.
- Browser tests must exercise the primary gameplay flow at desktop and mobile sizes and assert that primary routes render without console errors.
- V2 tests must prove scene adapters are immutable, interpolation cannot mutate domain coordinates, animation cannot complete tasks, mode changes clear incompatible selection, build confirmation stays authoritative, imports rebuild scene read models, and camera rotation preserves logical coordinates.
- Because V2 uses WebGL, capture and review the required desktop/mobile screenshots; DOM assertions alone are insufficient.
- Run the smallest relevant deterministic or scene test first, then `npm run validate` and `npm run validate:v2` before release.
- Never report a command as passing unless it was run successfully.

## Change discipline

- Preserve user-authored work and unrelated changes.
- Do not commit credentials, generated local saves, browser profiles, or service-role secrets.
- Avoid incomplete controls, placeholder business logic, TODO/FIXME markers, or dead routes.
- After gameplay changes, run the smallest relevant test first, then the full validation gate before release.
