// Lets node load the game's own files, untouched, from wherever the game is. `three` comes from the tests' node_modules in place of the CDN.
// It can also swap a line on the way in, in memory only. prove.mjs uses that to break the game on purpose.
import { registerHooks } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import fs from 'node:fs'; import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), three = pathToFileURL(path.join(here, '../node_modules/three/build/three.module.js')).href;
export let broken = null; const done = new Set(), loaded = new Map();
export async function useBreak(id) { const { BREAKS } = await import('./breaks.mjs'); broken = BREAKS.find(b => b.id === id); if (!broken) throw new Error('No breakage called ' + id); }
export const text = (root, name, s) => { for (const [f, a, b] of broken?.swap || []) { if (f !== name) continue; if (!(a instanceof RegExp ? a.test(s) : s.includes(a))) throw new Error(`Breakage "${broken.id}" no longer fits: ${name} has changed. Update lib/breaks.mjs`); s = s.replace(a, () => b); done.add(f); } return s; };
export const json = (name, d) => { if (broken?.data?.[name]) { broken.data[name](d); done.add(name); } return d; };
export const filesLoaded = () => [...loaded.keys()].sort();
// the address the game used for one of its files, so a test gets the very same copy
export const urlOf = name => loaded.get(name);
export function hook(root) {
  const base = pathToFileURL(root).href;
  registerHooks({
    resolve: (s, c, next) => s === 'three' ? { url: three, shortCircuit: true } : next(s, c),
    load: (url, c, next) => { if (!url.startsWith(base) || !/\.js(\?|$)/.test(url)) return next(url, c); const f = fileURLToPath(url.split('?')[0]), name = path.relative(root, f); loaded.set(name, url); return { format: 'module', shortCircuit: true, source: text(root, name, fs.readFileSync(f, 'utf8')) }; },
  });
}
