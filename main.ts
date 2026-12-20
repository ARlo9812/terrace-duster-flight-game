/**
 * TERRACE DUSTER — make.fun entry build script.
 *
 * Run with Node 22+:  node main.ts
 * Copies the static game (game/) and the real screenshots (screenshots/)
 * into the output directory, then writes dossier.json with the kit's
 * buildDossier plus a small build-info.json manifest.
 *
 * The grader runs this with a read-only repository and a writable output
 * directory, so output goes to MAKEFUN_OUTPUT_DIR when set and to a local
 * out/ otherwise. Nothing written depends on the clock or on randomness:
 * two runs produce byte-identical output.
 */
import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = path.dirname(fileURLToPath(import.meta.url));
const gameDir = path.join(root, 'game');
const shotsDir = path.join(root, 'screenshots');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? path.join(root, 'out');

function listFiles(dir: string, base: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) out.push(...listFiles(p, base));
    else out.push(path.relative(base, p));
  }
  return out.sort();
}

// The grader reads the output as a different user; guarantee 0644 files and
// 0755 directories whatever the umask, best effort.
function chmodTree(dir: string): void {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    try {
      const st = statSync(p);
      if (st.isDirectory()) {
        chmodSync(p, 0o755);
        chmodTree(p);
      } else if (st.isFile()) {
        chmodSync(p, 0o644);
      }
    } catch {
      // Leave the file as the platform made it.
    }
  }
}

function main(): void {
  if (!existsSync(path.join(gameDir, 'index.html'))) {
    console.error('ERROR: game/index.html not found — nothing to build.');
    process.exit(1);
  }
  if (!existsSync(shotsDir) || readdirSync(shotsDir).filter((f) => !f.startsWith('.')).length < 3) {
    console.error('ERROR: screenshots/ must hold at least 3 renders of the game.');
    process.exit(1);
  }
  mkdirSync(outDir, { recursive: true });
  cpSync(gameDir, path.join(outDir, 'game'), { recursive: true });
  cpSync(shotsDir, path.join(outDir, 'screenshots'), { recursive: true });

  // Caps exactly as the kit header prescribes; the scorer runs this same
  // file byte-for-byte and requires dossier.json to match.
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(path.join(outDir, 'dossier.json'), dossier);

  const files = [...listFiles(outDir, outDir), 'build-info.json'].sort();
  const manifest = {
    name: 'TERRACE DUSTER',
    bounty: 'best-flight-game-20261219-1200',
    entry: 'game/index.html',
    files,
  };
  writeFileSync(path.join(outDir, 'build-info.json'), JSON.stringify(manifest, null, 2) + '\n');
  chmodTree(outDir);
  console.log('TERRACE DUSTER build OK');
  console.log('  out/: ' + files.length + ' files');
  for (const f of files) console.log('    - ' + f);
  console.log('  open out/game/index.html in a desktop browser to play (fully offline).');
}

main();
