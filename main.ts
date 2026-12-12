// Mochi's Card Quest — dossier builder for the Make.fun deckbuilder bounty.
// Copies game/ and screenshots/ into the output directory, then writes
// dossier.json built by the vendored makefun-game module.
import { chmodSync, copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const rootDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Clear only what is inside the output directory. The directory itself is a
// mount point in the grader: never remove, rename, or chmod it.
mkdirSync(outputDir, { recursive: true });
for (const entry of readdirSync(outputDir)) {
  rmSync(join(outputDir, entry), { recursive: true, force: true });
}

function copyTree(srcDir: string, dstDir: string): void {
  mkdirSync(dstDir, { recursive: true });
  chmodSync(dstDir, 0o755);
  for (const entry of readdirSync(srcDir)) {
    const src = join(srcDir, entry);
    const dst = join(dstDir, entry);
    if (statSync(src).isDirectory()) {
      copyTree(src, dst);
    } else {
      copyFileSync(src, dst);
      chmodSync(dst, 0o644);
    }
  }
}

for (const part of ["game", "screenshots"]) {
  const src = join(rootDir, part);
  if (!existsSync(src)) throw new Error(`missing ${part}/ next to main.ts`);
  copyTree(src, join(outputDir, part));
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
});
writeFileSync(join(outputDir, "dossier.json"), dossier, { mode: 0o644 });
chmodSync(join(outputDir, "dossier.json"), 0o644);
console.log(`dossier.json written (${dossier.length} bytes)`);
