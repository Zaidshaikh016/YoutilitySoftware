import { spawn, spawnSync } from "node:child_process";
const env = {
  ...process.env,
  NEXT_BUILD_DIR: ".next-test",
  SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  NEXT_PUBLIC_SITE_URL: "",
};
const build = spawnSync(process.execPath, ["scripts/build.mjs"], {
  env,
  stdio: "inherit",
});
if (build.status !== 0) process.exit(build.status ?? 1);
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-p", "3107"],
  { env, stdio: "inherit" },
);
let tests;
const shutdown = () => {
  tests?.kill();
  server.kill();
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
try {
  let ready = false;
  for (let i = 0; i < 60; i++) {
    if (server.exitCode !== null) throw Error("Test server exited");
    try {
      const r = await fetch("http://localhost:3107/admin", {
        signal: AbortSignal.timeout(1000),
      });
      if (r.ok) {
        ready = true;
        break;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  if (!ready) throw Error("Test server startup timed out");
  tests = spawn(
    process.execPath,
    ["node_modules/@playwright/test/cli.js", "test", ...process.argv.slice(2)],
    { env, stdio: "inherit" },
  );
  const code = await new Promise((resolve) => tests.once("exit", resolve));
  process.exitCode = code ?? 1;
} finally {
  shutdown();
}
