// HomeLedger — hand-in program (Node 22, standard library only).
//
// The entry is a static household budget site in app/ (index.html plus the
// modules and stylesheet it loads, no build step, nothing fetched over the
// network) and 3–4 screenshots of it running in screenshots/. This program
// copies both folders into the grader's output directory and writes
// dossier.json there with the kit's vendored library, which is what the
// judge reads: the screenshots, the first load's files and sizes, and an
// outline of the source.
//
// Run it locally the same way the grader does:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

if (!existsSync(join(here, 'app', 'index.html'))) {
  throw new Error('app/index.html is missing — nothing to hand in');
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps, from the kit's gate: at most 4 screenshots of 256 KiB
// each, at most 993 files and directories in app/ totalling 16 MiB, and a
// dossier no bigger than 1.5 MiB. buildDossier refuses anything past them,
// so a bad entry fails here instead of in front of the judge.
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, 'dossier.json'), dossier);
const shotCount = existsSync(join(here, 'screenshots'))
  ? readdirSync(join(here, 'screenshots')).filter((f) => !f.startsWith('.')).length
  : 0;
console.log(`wrote ${join(out, 'dossier.json')} (${dossier.length} bytes, ${shotCount} screenshots)`);
