import { group } from '../lib/suite.mjs'; import { filesLoaded } from '../lib/loader.mjs'; import fs from 'node:fs';
group('Starting', { save: null, explore: false }, check => {
  check('a brand new player gets the title screen, with nothing wrong', { look: 'game.js, top to bottom' }, async (g, t) => {
    t.is(g.G.mode, 'title', 'the first screen'); t.is(g.page.loading, null, 'the loading words are gone'); await g.run(2); const s = g.screen(); for (const w of [/BIN|NIGHT/, /Explore/, /How to play/, /Arcade/]) t.ok(s.words.some(q => w.test(q.s)), `the title screen does not say ${w}`); t.none(g.warnings.filter(w => !/texture/i.test(w)), 'The game warned');
  });
  check('every script in the folder really loads', { look: 'the import lines in game.js' }, async (g, t, R) => { t.is(filesLoaded(), fs.readdirSync(R).filter(f => f.endsWith('.js')).sort(), 'the scripts that loaded'); });
  check('Explore puts you beside a full bin at South Bank, and says what to do', async (g, t) => {
    g.tap('play'); await g.settle(); t.is(g.G.mode, 'play', 'after tapping Explore'); await g.run(.5); t.under(g.away(-103, 424), 12, 'metres from the first bins'); t.ok(g.says(/tap Peck until it tips/i), 'there is no hint about the first bin'); t.is(g.level(), 1, 'the level');
    t.is(g.button(), 'Peck!', 'the main button beside the first bin');
  });
  check('the first bin tips, and the lessons move on', { look: 'game.js, tick(), where S.tut goes up' }, async (g, t) => {
    let n = 0; while (!g.G.stat.bin && n++ < 8) { await g.press('peck'); await g.run(.4); } t.ok(g.G.stat.bin >= 1, `eight pecks and no bin is over`); t.under(n, 3, 'pecks it took'); await g.run(1); t.ok(g.S.tut >= 2, 'the second lesson never came'); await g.run(16); t.ok(g.S.tut >= 3, 'the flying lesson never came');
  });
  check('it plays on for two minutes, all by itself, with nothing going wrong', { look: 'the error named below' }, async (g, t) => { let a = 0; await g.run(120, s => { if (g.G.mode === 'talk') { g.G.mode = 'play'; g.G.talk = null; } if (Math.floor(s) > a) { a = Math.floor(s); g.stick(1, Math.sin(a) * 2); if (a % 7 === 0) g.hold('flap'); if (a % 7 === 3) g.let('flap'); if (a % 11 === 0) g.fire('pointerdown', 9, ...g.B.hud.layout().honk); if (a % 11 === 1) g.fire('pointerup', 9, ...g.B.hud.layout().honk); if (a % 5 === 0) g.B.drawHud(); } }); t.ok([g.P.x, g.P.y, g.P.z, g.S.crumbs, g.S.pan].every(Number.isFinite), `the bird is nowhere: ${[g.P.x, g.P.y, g.P.z]}`); });
});
group('When the internet drops out', { save: null, explore: false, before: p => { p.offline = false; } }, check => {
  check('streets that fail to load are asked for again, and the game keeps going', { look: 'city.js, city.update (t.wait), and railOn and loadBay in game.js' }, async (g, t) => { g.tap('play'); await g.settle(); await g.run(1); g.page.offline = true; g.put(-103, 424, 60, 0, 20); g.hold('flap'); g.stick(1); await g.run(20, g.quiet); const n = [...g.city.tiles.values()].filter(q => q.state === 0 && q.wait).length; t.ok(n > 0, 'nothing failed, so this check tried nothing'); g.page.offline = false; await g.run(12, g.quiet); t.is(g.city.pending(g.P.x, g.P.z, 200), 0, 'streets still missing near the bird 12 seconds after the internet came back'); });
});
