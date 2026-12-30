// Runs one group of checks in a process of its own and tells the runner how each went, one line of JSON at a time.
import { pathToFileURL } from 'node:url'; import fs from 'node:fs';
import { groups, makeT } from './suite.mjs'; import { real, reseed, hash } from './clock.mjs'; import { start, ROOT } from './game.mjs'; import { useBreak } from './loader.mjs';
const [, , file, nth, ask] = process.argv, want = JSON.parse(ask), seed = +process.env.BN_SEED || 0, out = o => fs.writeSync(1, '\u0001' + JSON.stringify(o) + '\n');
if (process.env.BN_BREAK) await useBreak(process.env.BN_BREAK); await import(pathToFileURL(file).href); const grp = groups[+nth], list = grp.checks.map((c, i) => [c, i]).filter(([, i]) => want.includes(i));
const why = e => (e?.message || String(e)) + (process.env.BN_LOUD && e?.stack ? '\n' + e.stack : ''), where = e => { const m = String(e?.stack || '').match(/(\w[\w-]*\.js)(?:\?v=\d+)?:(\d+)/); return m ? ` (${m[1]}, line ${m[2]})` : ''; };
let g = null; const t0 = real.now();
if (grp.opts.page !== false) try { g = await start(grp.opts); if (grp.opts.explore !== false) await g.explore(); } catch (e) { for (const [, i] of list) out({ i, bad: [`The game did not start: ${why(e)}${where(e)}`], notes: [], ms: 0 }); out({ end: 1 }); process.exit(0); }
out({ boot: real.now() - t0 }); let seen = 0;
for (const [c, i] of list) { const t = makeT(), a = real.now(); reseed(hash(c.what) + seed); if (g) { g.wantCouncil = g.wantTalk = false; }
  out({ now: i }); try { await c.run(g, t, ROOT); } catch (e) { t.bad.push(`It stopped part way: ${why(e)}${where(e)}`); }
  if (g) { try { g.let(); } catch {} const E = g.errors.slice(seen); seen = g.errors.length; if (E.length && !c.errorsOk) t.bad.push(`The game printed an error: ${E[0]}`); }
  out({ i, bad: t.bad, notes: t.notes, known: t.known, ms: real.now() - a, mark: g ? hash(JSON.stringify([g.P.x, g.P.y, g.P.z, g.S.crumbs, g.S.pan, Math.random()])) : 0 }); }
out({ end: 1 }); process.exit(0);
