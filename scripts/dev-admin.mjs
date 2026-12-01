import { spawn } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const child = spawn(
  process.execPath,
  [
    require.resolve("next/dist/bin/next"),
    "dev",
    "--webpack",
    "--hostname",
    "127.0.0.1",
  ],
  { stdio: "inherit", env: { ...process.env, ADMIN_LOCAL_PREVIEW: "true" } },
);
child.on("exit", (code) => process.exit(code ?? 1));
