import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
// This Windows environment intermittently rejects concurrent recursive mkdir
// calls from Next's static exporter. Serialising libuv file work avoids it.
// Linux/Vercel retains its normal concurrency.
const env = { ...process.env };
if (process.platform === "win32") env.UV_THREADPOOL_SIZE = "1";
const result = spawnSync(
  process.execPath,
  [
    require.resolve("next/dist/bin/next"),
    "build",
    ...(process.platform === "win32" ? ["--webpack"] : []),
    ...process.argv.slice(2),
  ],
  { stdio: "inherit", env },
);
if (result.error) throw result.error;
process.exit(result.status ?? 1);
