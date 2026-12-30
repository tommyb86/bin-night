// How a file of checks says what it holds. Importing a check file only fills this list; the runner decides what to start.
import fs from 'node:fs'; import path from 'node:path';
export const groups = [];
// group(name, options, check => { check(...) }). Everything in one group shares one running game, in a process of its own.
// options: everything lib/game.mjs start() takes, plus set: 'quick' (the default, runs every time) or 'full', and page: false for checks that only read files
export function group(name, opts, fill) { const g = { name, opts, checks: [] }; groups.push(g); fill((what, o, run) => { if (typeof o === 'function') { run = o; o = {}; } g.checks.push({ what, ...o, set: o.set || opts.set || 'quick', run }); }); return g; }
// a fix that is built but not live yet: until the game holds `text` in `file` (or the file at all), a failure is reported and not counted
export const landed = (root, f) => { if (!f) return true; const p = path.join(root, f.file); return fs.existsSync(p) && (!f.text || fs.readFileSync(p, 'utf8').includes(f.text)); };

export function makeT() {
  const bad = [], notes = [], known = [];
  return { bad, notes, known,
    // t.ok(is it right?, what is wrong when it isn't). Write the second part for somebody who has never seen the test
    ok(good, wrong) { if (!good) bad.push(String(wrong)); return !!good; },
    is(got, want, what) { const a = JSON.stringify(got), b = JSON.stringify(want); if (a !== b) bad.push(`${what}: it should be ${b}, and it is ${a}`); return a === b; },
    near(got, want, by, what) { const good = Math.abs(got - want) <= by; if (!good) bad.push(`${what}: it should be about ${+want.toFixed?.(2)}, give or take ${by}, and it is ${Number.isFinite(got) ? +got.toFixed(2) : got}`); return good; },
    over(got, least, what) { const good = got >= least; if (!good) bad.push(`${what}: ${Math.round(got * 100) / 100}, and it should be at least ${Math.round(least * 100) / 100}`); return good; }, under(got, most, what) { const good = got <= most; if (!good) bad.push(`${what}: ${Number.isFinite(got) ? Math.round(got * 100) / 100 : got}, and the most allowed is ${most}`); return good; },
    none(list, what) { if (list.length) bad.push(`${what}: ${list.slice(0, 4).join('; ')}${list.length > 4 ? `; and ${list.length - 4} more` : ''}`); return !list.length; },
    // a fault we know about and have decided to live with for now: shown in every full report, and never counted
    old(s) { known.push(String(s)); },
    // a number worth seeing in the report even when all is well
    note(s) { notes.push(String(s)); } };
}
globalThis.BN = { group }; // for checks kept in another folder (--more), which cannot import this file by its path
