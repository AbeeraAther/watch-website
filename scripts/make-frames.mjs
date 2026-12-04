// Turns a clip in public/video into WebP frame sequences for scroll scrubbing.
// Usage: npm run frames -- rotating [fps]
// Writes public/frames/<name>/{lg,sm}/0001.webp … and records the frame count
// in src/data/frames.json so components know how many frames to load.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const name = process.argv[2];
const fps = Number(process.argv[3] ?? 24);
if (!name) {
  console.error("Usage: npm run frames -- <clip-name> [fps]");
  process.exit(1);
}

// Uses $FFMPEG, then a winget install of Gyan.FFmpeg, then whatever is on PATH.
function findFfmpeg() {
  if (process.env.FFMPEG) return process.env.FFMPEG;
  const winget = join(process.env.LOCALAPPDATA ?? "", "Microsoft", "WinGet");
  const links = join(winget, "Links", "ffmpeg.exe");
  if (existsSync(links)) return links;
  const packages = join(winget, "Packages");
  if (existsSync(packages)) {
    for (const pkg of readdirSync(packages).filter((d) => d.startsWith("Gyan.FFmpeg"))) {
      for (const build of readdirSync(join(packages, pkg))) {
        const exe = join(packages, pkg, build, "bin", "ffmpeg.exe");
        if (existsSync(exe)) return exe;
      }
    }
  }
  return "ffmpeg";
}

const ffmpeg = findFfmpeg();
const input = join(root, "public", "video", `${name}.mp4`);
if (!existsSync(input)) {
  console.error(`No clip at ${input}`);
  process.exit(1);
}

// lg for desktop, sm for phones: same frames, smaller files.
const sizes = { lg: { width: 1280, quality: 72 }, sm: { width: 720, quality: 70 } };
let count = 0;

for (const [size, { width, quality }] of Object.entries(sizes)) {
  const out = join(root, "public", "frames", name, size);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const run = spawnSync(
    ffmpeg,
    [
      "-loglevel", "error",
      "-i", input,
      "-vf", `fps=${fps},scale=${width}:-2:flags=lanczos`,
      "-c:v", "libwebp",
      "-quality", String(quality),
      "-compression_level", "6",
      join(out, "%04d.webp"),
    ],
    { stdio: "inherit" },
  );
  if (run.status !== 0) {
    console.error(`ffmpeg failed for ${size}`);
    process.exit(run.status ?? 1);
  }
  count = readdirSync(out).filter((f) => f.endsWith(".webp")).length;
  console.log(`${name}/${size}: ${count} frames`);
}

const manifestPath = join(root, "src", "data", "frames.json");
mkdirSync(join(root, "src", "data"), { recursive: true });
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : {};
manifest[name] = { count, fps };
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
console.log(`Updated src/data/frames.json`);
