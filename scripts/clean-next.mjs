import fs from "node:fs";
import path from "node:path";

const devDir = path.resolve(import.meta.dirname, "..", ".next-dev");
if (fs.existsSync(devDir)) {
  try {
    fs.rmSync(devDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 120 });
  } catch (err) {
    console.warn("[predev] Could not remove .next-dev cleanly:", err instanceof Error ? err.message : err);
  }
}
