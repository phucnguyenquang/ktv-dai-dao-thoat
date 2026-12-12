import { readFileSync, readdirSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
const files = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
  .split("\0")
  .filter(Boolean);
const documentation = new Set([
  "AGENTS.md",
  "CHANGELOG.md",
  "docs/DEVELOPMENT.md",
  "docs/GAMEPLAY.md",
  "docs/QA.md",
  "docs/TRACKER.md",
]);
const allowed =
  /^(?:\.gitignore|\.github\/workflows\/pages.yml|(?:src\/\w+|vite.config)\.ts|src\/style.css|index.html|package(?:-lock)?\.json|tsconfig.json|audit.mjs|README.md|sim.test.ts|browser.spec.ts)$/;
for (const path of files) {
  if (
    (!allowed.test(path) && !documentation.has(path)) ||
    readFileSync(path).includes(0) ||
    /[A-Za-z0-9+/]{512}/.test(readFileSync(path, "utf8"))
  )
    throw Error("Review tracked file " + path);
}
let bytes = 0;
for (const path of readdirSync("dist", { recursive: true })) {
  const file = "dist/" + path;
  if (statSync(file).isDirectory()) continue;
  bytes += statSync(file).size;
  if (
    !/^(index\.html|assets\/(index-[\w-]+\.(js|css)|(?:be-vietnam-pro|bungee)-[\w-]+\.woff2?))$/.test(
      path,
    )
  )
    throw Error("Unexpected asset " + file);
  if (!path.includes(".woff")) {
    const code = readFileSync(file, "utf8");
    if (
      /\/costume|group\.png|\.ktv-local|data:image\/(jpeg|webp|jpg)|data:image\/png;base64,[\w+/=]{256}/i.test(
        code,
      )
    )
      throw Error("Review private assets " + file);
  }
}
if (bytes > 15000000) throw Error("Over size limit");
console.log(
  "Public release checked:",
  files.length,
  "tracked files,",
  bytes,
  "bytes built",
);
