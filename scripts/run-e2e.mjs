import { spawn, spawnSync } from "node:child_process";
import { createConnection } from "node:net";
import { resolve } from "node:path";

const root = process.cwd();
const isWindows = process.platform === "win32";
const vinextCli = resolve(root, "node_modules/vinext/dist/cli.js");
const playwrightCli = resolve(root, "node_modules/@playwright/test/cli.js");
const playwrightArguments = process.argv.slice(2);

async function serverIsReady() {
  return new Promise((resolveReady) => {
    const socket = createConnection({
      host: "localhost",
      port: 3000,
    });
    const finish = (ready) => {
      socket.destroy();
      resolveReady(ready);
    };
    socket.setTimeout(1_500, () => finish(false));
    socket.once("connect", () => finish(true));
    socket.once("error", () => finish(false));
  });
}

async function waitForServer(server) {
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(
        `The browser-test server exited before Playwright started (code ${server.exitCode}).`,
      );
    }
    if (await serverIsReady()) return;
    await new Promise((resolveWait) => setTimeout(resolveWait, 250));
  }
  throw new Error(
    "Timed out waiting for the browser-test server on port 3000.",
  );
}

async function warmServer() {
  const deadline = Date.now() + 60_000;
  let lastError = null;
  while (Date.now() < deadline) {
    try {
      const response = await fetch("http://localhost:3000/");
      if (response.ok) {
        await response.arrayBuffer();
        return;
      }
      lastError = new Error(`Warmup returned HTTP ${response.status}.`);
    } catch (error) {
      lastError = error;
    }
    await new Promise((resolveWait) => setTimeout(resolveWait, 250));
  }
  throw new Error(
    `Timed out warming the browser-test route.${
      lastError instanceof Error ? ` ${lastError.message}` : ""
    }`,
  );
}

function stopServerTree(server) {
  if (!server?.pid || server.exitCode !== null) return;
  server.kill("SIGTERM");
  if (isWindows) {
    spawnSync("taskkill", ["/PID", String(server.pid), "/T", "/F"], {
      stdio: "ignore",
      timeout: 5_000,
    });
  } else {
    try {
      process.kill(-server.pid, "SIGTERM");
    } catch {
      server.kill("SIGTERM");
    }
  }
  server.unref();
}

let server = null;
try {
  if (!(await serverIsReady())) {
    server = spawn(
      process.execPath,
      [vinextCli, "dev", "--host", "127.0.0.1"],
      {
        cwd: root,
        detached: !isWindows,
        stdio: "inherit",
        env: {
          ...process.env,
          WRANGLER_WRITE_LOGS: "false",
          WRANGLER_LOG_PATH: resolve(root, ".wrangler/logs"),
          MINIFLARE_REGISTRY_PATH: resolve(root, ".wrangler/registry"),
        },
      },
    );
    await waitForServer(server);
  }
  await warmServer();

  const result = await new Promise((resolveResult, rejectResult) => {
    const playwright = spawn(
      process.execPath,
      [playwrightCli, "test", ...playwrightArguments],
      {
        cwd: root,
        stdio: "inherit",
      },
    );
    playwright.once("error", rejectResult);
    playwright.once("exit", (code, signal) =>
      resolveResult({ code: code ?? 1, signal }),
    );
  });
  if (result.signal) {
    throw new Error(`Playwright terminated with signal ${result.signal}.`);
  }
  process.exitCode = result.code;
} finally {
  stopServerTree(server);
}
