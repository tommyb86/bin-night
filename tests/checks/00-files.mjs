// Only reads files. Nothing here starts the game, so it takes no time.
import fs from 'node:fs'; import path from 'node:path';
import { group } from '../lib/suite.mjs'; import { text } from '../lib/loader.mjs';
const read = (r, f) => { const s = fs.readFileSync(path.join(r, f), 'utf8'); return f.endsWith('.js') ? text(r, f, s) : s; }, js = r => fs.readdirSync(r).filter(f => f.endsWith('.js'));
group('Files', { page: false }, check => {
  check('every version number agrees', { told: 'in version 38 the pause screen kept offering a new version, because game.js was one behind', look: 'index.html (the game-version tag and ?v=), game.js (const VER), and the ?v= on every import' }, (g, t, R) => {
    const page = read(R, 'index.html'), v = page.match(/name="game-version" content="(\d+)"/)?.[1]; if (!t.ok(v, 'index.html has no game-version tag')) return;
    t.is(read(R, 'game.js').match(/const VER = (\d+)/)?.[1], v, 'const VER in game.js');
    for (const f of ['index.html', ...js(R)]) { const odd = [...read(R, f).matchAll(/\?v=(\d+)/g)].map(m => m[1]).filter(q => q !== v); t.ok(!odd.length, `${f} asks for ?v=${[...new Set(odd)].join(' and ?v=')} in ${odd.length} place${odd.length > 1 ? 's' : ''}. The page says version ${v}, so some phones would run a mix of old and new`); }
  });
  check('every import has a version on it, so no phone keeps an old copy', { look: 'the import lines' }, (g, t, R) => {
    for (const f of js(R)) for (const m of read(R, f).matchAll(/from\s*['"](\.\/[^'"]+)['"]/g)) t.ok(/\?v=\d+$/.test(m[1]), `${f} imports ${m[1]} with no ?v=`);
    t.ok(/src="game\.js\?v=\d+"/.test(read(R, 'index.html')), 'index.html loads game.js with no ?v=');
  });
  check('every file the game asks for is there', { look: 'the import lines and getJSON calls' }, (g, t, R) => {
    const has = f => fs.existsSync(path.join(R, f)); for (const f of js(R)) for (const m of read(R, f).matchAll(/(?:from\s*|getJSON\(\s*|import\(\s*)['"](?:\.\/)?([\w./-]+\.(?:js|json))(?:\?[^'"]*)?['"]/g)) t.ok(has(m[1]), `${f} asks for ${m[1]}, and there is no such file`);
    for (const m of read(R, 'hud.js').matchAll(/['"`]([\w-]+\.(?:jpg|png|webp))/g)) t.ok(has(m[1]), `hud.js asks for ${m[1]}, and there is no such picture`);
  });
  check('no script or map file is left lying about unused', { look: 'the file named: delete it, or import it' }, (g, t, R) => {
    const all = ['index.html', ...js(R)].map(f => read(R, f)).join('\n'); t.none(fs.readdirSync(R).filter(f => /\.(js|json|jpg|png)$/.test(f) && f !== 'game.js' && !all.includes(f) && f !== 'overview.json'), 'Nothing uses');
  });
  check('every map file opens, and every tile is where its name says', { look: 'the script that wrote the tiles' }, (g, t, R) => {
    for (const f of fs.readdirSync(R).filter(f => f.endsWith('.json'))) try { JSON.parse(read(R, f)); } catch (e) { t.ok(false, `${f} is not proper JSON: ${e.message}`); }
    let n = 0; for (const f of fs.readdirSync(path.join(R, 'tiles'))) { let d; try { d = JSON.parse(read(R, 'tiles/' + f)); } catch (e) { t.ok(false, `tiles/${f} is not proper JSON: ${e.message}`); continue; } n++; t.ok(`${d.x}_${d.z}.json` === f, `tiles/${f} says it is tile ${d.x}_${d.z}`); t.ok(d.g && d.lines && d.trees, `tiles/${f} has lost its ground, streets or trees`); } t.ok(n > 250, `there are only ${n} tiles, and there should be about 288`);
  });
  check('the first load stays a sensible size', { look: 'whatever grew. Phones on the bus pay for this' }, (g, t, R) => {
    const kb = l => l.reduce((a, f) => a + fs.statSync(path.join(R, f)).size, 0) / 1024, code = kb(js(R)), map = kb(['city.json', 'rail.json']); t.note(`${code.toFixed(0)} KB of code and ${map.toFixed(0)} KB of map before you can play`); t.under(Math.round(code), 1374, 'Kilobytes of code'); t.under(Math.round(map), 1700, 'Kilobytes of map loaded at the start');
  });
});
