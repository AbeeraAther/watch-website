// Builds the static site for GitHub Pages and publishes it to the gh-pages branch.
// Usage: npm run deploy
import { execSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: "inherit" });
const read = (cmd) => execSync(cmd, { encoding: "utf8" }).trim();

const remote = read("git remote get-url origin");

// GitHub Pages serves a project site from /<repo-name>.
process.env.PAGES_BASE_PATH = "/watch-website";
run("npm run build", process.cwd());

const dir = mkdtempSync(join(tmpdir(), "aurum-pages-"));
try {
  cpSync(join(process.cwd(), "out"), dir, { recursive: true });
  // Without this, GitHub Pages hides the _next folder.
  writeFileSync(join(dir, ".nojekyll"), "");
  run("git init -q -b gh-pages", dir);
  run("git add -A", dir);
  run('git commit -q -m "Publish site"', dir);
  run(`git push -f "${remote}" gh-pages`, dir);
  console.log("Published to the gh-pages branch.");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
