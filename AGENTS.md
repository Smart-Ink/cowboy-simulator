# Cowboy Simulator Project Instructions

## Product contract

- User-facing copy is Spanish. Code, identifiers, comments, tests, and technical documentation are English.
- Local demo mode must remain fully playable without environment variables or network access.
- Simulation and real-ranch data are separate safety domains. Every ranch-owned record carries `dataMode`; all queries and commands require an explicit mode.
- Do not add fake real-ranch records. Never let reset, time advancement, automatic systems, task completion, or sale commands cross data modes.

## Architecture boundaries

- Keep `src/simulation` deterministic and pure. Pass timestamps and seeded randomness explicitly; never call `Math.random()` in simulation code.
- Domain mutations flow through validated commands/services. React components only present state and dispatch actions.
- PixiJS renders canonical state and emits interaction intents; it does not own game state.
- Repository adapters implement the same explicit-mode contract. Browser APIs stay inside `src/data` or `src/state`.
- Store stable IDs, ISO timestamps, a persisted schema version, immutable financial records, and clamped 0–100 metrics.
- Centralize gameplay constants in `src/domain/config.ts` and Spanish UI copy in `src/i18n/es.ts`.

## Commands

- `npm run dev`: local development server.
- `npm run build`: production Cloudflare-compatible build.
- `npm run start`: production preview.
- `npm run lint`: ESLint.
- `npm run typecheck`: strict TypeScript validation.
- `npm run test`: Vitest unit and integration suite.
- `npm run test:watch`: Vitest watch mode.
- `npm run test:e2e`: Playwright smoke and responsive checks.
- `npm run format`: Prettier write.
- `npm run format:check`: Prettier check.
- `npm run validate`: noninteractive format, lint, typecheck, unit/integration, production build, and Playwright gate.

## Testing expectations

- Add or update deterministic tests for every simulation rule.
- Prove data-mode isolation for time advancement, reset, task completion, and animal sales.
- Cover worker/equipment reservation, resource transfer, six-hour consumption, shortages, birth, sale history, adjacent land purchase, building validation, and save import/export.
- Browser tests must exercise the primary gameplay flow at desktop and mobile sizes and assert that primary routes render without console errors.
- Never report a command as passing unless it was run successfully.

## Change discipline

- Preserve user-authored work and unrelated changes.
- Do not commit credentials, generated local saves, browser profiles, or service-role secrets.
- Avoid incomplete controls, placeholder business logic, TODO/FIXME markers, or dead routes.
- After gameplay changes, run the smallest relevant test first, then the full validation gate before release.
