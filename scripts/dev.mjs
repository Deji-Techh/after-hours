import { spawn } from "node:child_process";
import { resolve } from "node:path";

const root = process.cwd();
const apiDir = resolve(root, "api");

const api = spawn("bun", ["run", "dev"], {
  cwd: apiDir,
  stdio: "inherit",
  env: process.env,
});

const vite = spawn("bunx", ["vite"], {
  cwd: root,
  stdio: "inherit",
  env: process.env,
});

let stopping = false;

function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  api.kill("SIGTERM");
  vite.kill("SIGTERM");
  setTimeout(() => process.exit(code), 250);
}

process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));

api.on("exit", (code) => {
  if (code && !stopping) {
    vite.kill("SIGTERM");
    process.exit(code);
  }
});

vite.on("exit", (code) => {
  if (!stopping) {
    api.kill("SIGTERM");
    process.exit(code ?? 0);
  }
});
