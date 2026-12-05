// news-image-20261205 — "The World in One Day — Saturday 5 December 2026"
// Node 22, standard library only. The entry image is the entry.png beside
// this file; the program copies it to the grader's output directory, so every
// run writes exactly the same bytes.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { closeSync, copyFileSync, fstatSync, mkdirSync, openSync, readFileSync, readSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const source = new URL('./entry.png', import.meta.url);
const target = join(outDir, 'entry.png');

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

// Hash the copied file so the log proves the run wrote exactly the repo's bytes.
const digest = createHash('sha256').update(readFileSync(target)).digest('hex');

// Local sanity check: the copied file must be a 1024x1024 PNG under 1 MiB.
// The gate re-checks the whole file itself; this only names a problem early.
const fd = openSync(target, 'r');
try {
  const size = fstatSync(fd).size;
  const head = Buffer.alloc(24);
  readSync(fd, head, 0, 24, 0);
  const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const width = head.readUInt32BE(16);
  const height = head.readUInt32BE(20);
  if (!head.subarray(0, 8).equals(pngSig)) console.error('entry.png: not a PNG');
  else if (width !== 1024 || height !== 1024) console.error(`entry.png: ${width}x${height}, expected 1024x1024`);
  else if (size > 1048576) console.error(`entry.png: ${size} bytes, over the 1 MiB cap`);
  else console.error(`entry.png: ${size} bytes, 1024x1024, sha256 ${digest}, OK`);
} finally {
  closeSync(fd);
}
