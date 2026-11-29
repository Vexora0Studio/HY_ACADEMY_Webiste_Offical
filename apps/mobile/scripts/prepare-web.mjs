import { execSync } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const mobileDir = path.resolve(__dirname, "..");
const repoRoot = path.resolve(mobileDir, "../..");
const distPublic = path.join(repoRoot, "dist", "public");
const targetWebDir = path.join(mobileDir, "web");

console.log("[Mobile] Building HY ACADEMY web bundle for Android & iOS...");
execSync("npx vite build", {
  cwd: repoRoot,
  stdio: "inherit",
  env: {
    ...process.env,
    VITE_BASE_PATH: "/",
  },
});

if (!fs.existsSync(path.join(distPublic, "index.html"))) {
  throw new Error(`Expected built web app at ${distPublic}, but index.html is missing.`);
}

fs.rmSync(targetWebDir, { recursive: true, force: true });
fs.cpSync(distPublic, targetWebDir, { recursive: true });
console.log(`[Mobile] Synced unmodified HY ACADEMY web app to ${targetWebDir}`);
