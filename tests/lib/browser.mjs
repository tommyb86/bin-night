// The game in a real browser, for what a pretend screen can't tell: that the graphics code compiles, and that a picture comes out.
// Uses the Chrome named in BN_CHROME, or one already on the machine, or the small one from the optional packages.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };
export async function browser(root, { w = 390, h = 844, save, broken = null } = {}) {
  let pw; try { pw = await import('playwright-core'); } catch { return null; }
  let exe = process.env.BN_CHROME || ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(f => fs.existsSync(f)); if (!exe) try { exe = await (await import('@sparticuz/chromium')).default.executablePath(); } catch { return null; }
  const { text } = await import('./loader.mjs'), srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(f.endsWith('.js') ? text(root, path.relative(root, f), b.toString()) : b); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const home = `http://127.0.0.1:${srv.address().port}`;
  const b = await (pw.chromium || pw.default.chromium).launch({ executablePath: exe, headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }), p = await c.newPage(), errors = [];
  p.on('response', r => { if (r.status() > 399 && !/favicon/.test(r.url())) errors.push(`${r.url().replace(home, '')} is missing`); }); p.on('console', m => { if (/Failed to load resource/.test(m.text())) return; /* fonts from outside, which are turned away here */ if (m.type() === 'error' || m.type() === 'warning' && /shader|program|WebGL/i.test(m.text())) errors.push(m.text().slice(0, 300)); }); p.on('pageerror', e => errors.push(e.message)); const three = path.join(here, '../node_modules/three/build/three.module.js');
  await p.route('**/*', r => { const u = r.request().url(); if (u.startsWith(home)) return r.continue(); if (u.includes('three.module')) return r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(three, 'utf8') }); return r.abort(); });
  if (save) await p.addInitScript(s => localStorage.setItem('binnight.explore', s), JSON.stringify(save));
  await p.goto(home + '/index.html'); await p.waitForFunction(() => globalThis.BinNight, null, { timeout: 90000 });
  return { p, errors, close: async () => { await b.close(); srv.close(); } };
}
