#!/usr/bin/env node
// Copies every photo still linked from the old WordPress site into public/media/wp/
// and rewrites the links in src/content and src/data. Safe to run more than once.
// Usage: npm run media:localize   (needs internet access to the old site)
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const OLD = /https?:\/\/(?:www\.)?andre-citroen-club\.lu\/wp-content\/uploads\/([^\s"')\]]+)/g;
const ROOTS = ['src/content', 'src/data'];
const OUT = 'public/media/wp';

async function* walk(dir) {
  for (const name of await readdir(dir)) {
    const p = join(dir, name);
    if ((await stat(p)).isDirectory()) yield* walk(p);
    else if (/\.(md|ya?ml|json)$/.test(name)) yield p;
  }
}

const done = new Map();
async function fetchOnce(url, rel) {
  if (done.has(url)) return done.get(url);
  const dest = join(OUT, rel);
  const job = (async () => {
    try { await stat(dest); return true; } catch {}
    const res = await fetch(url);
    if (!res.ok) { console.warn(`  ! ${res.status} ${url}`); return false; }
    await mkdir(dirname(dest), { recursive: true });
    await writeFile(dest, Buffer.from(await res.arrayBuffer()));
    console.log(`  ✓ ${rel}`);
    return true;
  })();
  done.set(url, job);
  return job;
}

let files = 0, links = 0;
for (const root of ROOTS) {
  for await (const file of walk(root)) {
    const text = await readFile(file, 'utf8');
    const matches = [...text.matchAll(OLD)];
    if (!matches.length) continue;
    let out = text;
    for (const [url, rel] of matches) {
      if (await fetchOnce(url, rel)) { out = out.split(url).join(`/media/wp/${rel}`); links++; }
    }
    if (out !== text) { await writeFile(file, out); files++; }
  }
}
console.log(`Rewrote ${links} links in ${files} files.`);
