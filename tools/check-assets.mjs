// Checks that every asset that ships is in registries/assets.json (bipe-chat/bipe#1673).
//   node tools/check-assets.mjs [--repo <dir>]...      default: the sibling repos that exist next to this one
// For each repo it lists the tracked files with an asset extension (git ls-files) and the npm packages of
// package.json, and fails when one is not covered by an entry, or when an entry matches nothing.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ASSET = /\.(png|jpe?g|webp|gif|svg|ico|ttf|otf|woff2?|aar)$/i;
const KINDS = ["photo", "sticker", "store screenshot", "font", "icon set", "app icon", "binary dependency", "illustration", "video", "audio"];

const args = process.argv.slice(2);
const repos = [];
for (let i = 0; i < args.length; i++) if (args[i] === "--repo") repos.push(resolve(args[++i]));
if (!repos.length) for (const name of ["bipe-web", "bipe-app"]) if (existsSync(join(root, "..", name))) repos.push(join(root, "..", name));

const registry = JSON.parse(readFileSync(join(root, "registries/assets.json"), "utf8"));
const problems = [];
if (registry.version !== 1 || !Array.isArray(registry.assets)) problems.push("assets.json: version must be 1 and assets must be a list");
for (const [i, a] of registry.assets.entries()) {
  const where = `assets[${i}] ${a.repo} ${a.path ?? a.package}`;
  if (!a.repo || (!a.path && !a.package) || (a.path && a.package)) problems.push(`${where}: needs repo and exactly one of path or package`);
  if (!KINDS.includes(a.kind)) problems.push(`${where}: kind must be one of ${KINDS.join(", ")}`);
  for (const k of ["source", "licence", "author"]) if (!a[k]) problems.push(`${where}: ${k} is missing`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a.checked ?? "")) problems.push(`${where}: checked must be YYYY-MM-DD`);
}

/** One * matches inside a folder, ** any depth. Everything else is literal. */
function glob(pattern) {
  const body = pattern
    .split("**")
    .map((part) => part.split("*").map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[^/]*"))
    .join(".*");
  return new RegExp(`^${body}$`);
}

const used = new Set();
for (const repo of repos) {
  const name = repo.split("/").pop();
  const entries = registry.assets.filter((a) => a.repo === name);
  const matchers = entries.map((a) => ({ i: registry.assets.indexOf(a), re: a.path ? glob(a.path) : null }));
  const files = execFileSync("git", ["ls-files"], { cwd: repo, encoding: "utf8" }).split("\n").filter((f) => ASSET.test(f));
  for (const file of files) {
    const hit = matchers.find((m) => m.re?.test(file));
    if (hit) used.add(`${name}#${hit.i}`);
    else problems.push(`${name}: ${file} is not in registries/assets.json`);
  }
  const pkgPath = join(repo, "package.json");
  if (existsSync(pkgPath)) {
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    for (const a of entries) {
      if (!a.package) continue;
      if (!(a.package in deps)) problems.push(`${name}: ${a.package} is not a dependency of package.json`);
      else used.add(`${name}#${registry.assets.indexOf(a)}`);
    }
  }
}
registry.assets.forEach((a, i) => {
  if (repos.some((r) => r.endsWith(a.repo)) && !used.has(`${a.repo}#${i}`)) problems.push(`${a.repo}: the entry for ${a.path ?? a.package} matches nothing`);
});

if (problems.length) {
  for (const p of problems) console.error(`check-assets: ${p}`);
  process.exit(1);
}
console.log(`check-assets: ok (${repos.length} repos, ${registry.assets.length} entries)`);
