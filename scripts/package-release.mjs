/** Zip the built plugin for a GitHub release.
 *
 * The archive holds a single top-level folder named after the plugin ID, with
 * dist/ (plus README and licences) inside it:
 *
 *   on-device-dictation/dist/manifest.json
 *   on-device-dictation/dist/...built files
 *   on-device-dictation/README.md, LICENSE, ...
 *
 * This is the layout the LearnHarness community plugin catalog expects, and
 * extracting the zip directly into the plugins directory produces exactly
 * <plugins>/on-device-dictation/dist/manifest.json. Uses the system `zip`
 * (Linux/macOS) or PowerShell's Compress-Archive (Windows). */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const manifest = JSON.parse(fs.readFileSync(path.join(root, "dist/manifest.json"), "utf8"));
const out = path.join(root, "release");
const stage = path.join(out, "stage");
const top = path.join(stage, manifest.id);
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(top, { recursive: true });
fs.cpSync(path.join(root, "dist"), path.join(top, "dist"), { recursive: true });
for (const file of ["README.md", "LICENSE", "THIRD-PARTY.md", "AI_DISCLOSURE.md"]) fs.copyFileSync(path.join(root, file), path.join(top, file));
const archive = path.join(out, `${manifest.id}.zip`);
if (process.platform === "win32") {
  execFileSync("powershell", ["-NoProfile", "-Command", `Compress-Archive -Path '${top}' -DestinationPath '${archive}'`], { stdio: "inherit" });
} else {
  execFileSync("zip", ["-qr9X", archive, manifest.id], { cwd: stage, stdio: "inherit" });
}
fs.rmSync(stage, { recursive: true, force: true });
console.log(`${archive} (${(fs.statSync(archive).size / 1024).toFixed(0)} kB) — plugin ${manifest.id} ${manifest.version}`);
