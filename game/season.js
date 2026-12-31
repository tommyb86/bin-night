// What time of year it is, by the real calendar in Brisbane: the lights on the houses at Christmas, the fireworks on New Year's Eve and Riverfire, and what people have on their minds.
// And backyard cricket, which is always in season.
import * as THREE from 'three';
import { Mesher, U } from './city.js?v=78';
const C = h => new THREE.Color(h), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], turn = a => Math.atan2(Math.sin(a), Math.cos(a));
export const clock = { now: () => Date.now() };                                    // tests set this
export const today = () => { const d = new Date(clock.now() + 36e6); return { m: d.getUTCMonth() + 1, d: d.getUTCDate(), w: d.getUTCDay(), h: d.getUTCHours() + d.getUTCMinutes() / 60 }; };   // Queensland has no daylight saving, and the curtains are fine
export const xmas = q => q.m === 12 || q.m === 1 && q.d < 7;
export const nye = q => q.m === 12 && q.d === 31 || q.m === 1 && q.d === 1 && q.h < 3;
export const riverfire = q => q.m === 9 && q.w === 6 && q.d < 8;

// what people say, by the date. Mixed in with the weather
const TALK = [
  [nye, ['Happy New Year!', 'Did you get a spot at South Bank?', 'The kids lasted till the early ones.', 'Same again next year?', 'I\'ve left the esky somewhere.']],
  [q => q.m === 12 && q.d > 25, ['What\'s the score at the cricket?', 'Still eating ham.', 'Still eating prawns. Risky.', 'What day is it?', 'The bin\'s full of wrapping paper.', 'Back at work Monday. Allegedly.']],
  [q => q.m === 12 && q.d > 1 && q.d < 25, ['Have you done your shopping?', 'Seen the lights down our street?', 'Kris Kringle. Ten dollar limit.', 'Work party\'s at the bowls club.', 'Pavlova or trifle?']],
  [q => q.m === 1, ['Back to work, then.', 'Who\'s got the pool?', 'School goes back soon. Finally.', 'Too hot to cook.', 'Mangoes are cheap as.']],
  [q => q.m === 2 || q.m === 3, ['It has to cool down eventually.', 'It\'s March. It should not be this hot.', 'That\'s the last of the mangoes.']],
  [q => q.m === 6 || q.m === 7 && q.d < 15, ['Queenslander!', 'Who\'s in at halfback?', 'Nineteen degrees. I\'m wearing a jumper.', 'Never trust a cockroach.']],
  [q => q.m === 8, ['That\'s the Ekka wind.', 'Strawberry sundae. Every year.', 'Did you get a showbag?', 'Everyone\'s got the Ekka flu.']],
  [riverfire, ['Did you get a spot at South Bank?', 'Here come the jets!', 'You can\'t park within a mile of it.']],
  [q => q.m === 9, ['Swooping season. Mind your head.', 'That magpie knows my face.', 'Finals time.']],
  [q => q.m === 10 || q.m === 11, ['Jacaranda\'s out. You should be studying.', 'Storm season again.', 'Beetles all over the porch light.', 'Is it Christmas already at the shops?']],
];
const WEEK = { 5: ['Knock-off time.', 'Friday. Finally.'], 6: ['Snag on bread at the hardware shop?', 'Kids\' sport at seven. Seven.'], 0: ['Onion goes underneath. Council\'s orders.', 'School lunches. Ugh.'], 1: ['Mondays.', 'How was your weekend?'] };
export const talk = q => { const L = []; for (const [f, l] of TALK) if (f(q)) L.push(...l); return Math.random() < .25 && WEEK[q.w] ? WEEK[q.w] : L.length ? L : WEEK[q.w] || null; };

// ---- strings of lights under the gutter, on about one house in four. sd is the house, X how far along the wall, d how far under the eaves ----
export const FAIRY = `
float cheer(float sd){return step(fract(sd*59.3),.27);}
vec3 bulb(float h){return h<.2?vec3(1.,.08,.04):h<.4?vec3(.06,.9,.12):h<.6?vec3(.08,.22,1.):h<.8?vec3(1.,.55,.05):vec3(1.,.08,.55);}
vec3 fairy(float sd,float X,float d,float e){
  float k=fract(sd*83.7),s=k<.4?.30:.17,i=floor(X/s),f=(fract(X/s)-.5)*s,n=1.-smoothstep(.25,.6,e/s),h=h21(vec2(i,floor(sd*500.)));vec3 c;float y,b=1.;
  if(k<.4){y=d-.16-.10*abs(sin(X*.92));c=bulb(h);b=fract(sd*29.)<.5?1.:.25+.75*step(.5,fract(uT*.9+i*.25));}   // big coloured ones, some of them chasing
  else if(k<.75){float g=floor(d/.13),l=2.+floor(h*4.);y=d-(g+.5)*.13;c=vec3(.75,.88,1.);b=step(g,l)*step(0.,d)*(.6+.4*sin(uT*2.+h*40.));}     // icicles
  else{y=d-.14-.05*sin(X*3.);c=vec3(1.,.66,.26);}
  float r=length(vec2(f,y)),z=max(e,.012),p=smoothstep(.030+z,.012,r)+.30*exp(-r*r*260.);float far=(k<.4?.10:k<.75?.13:.12)*smoothstep(k<.75&&k>=.4?.62:.36,.08,d)*step(0.,d);
  return mix((k<.4?mix(vec3(.55),bulb(fract(floor(X/.9)*.37)),.8):c)*far,c*b*p,n)*3.;}`;

const HUES = [[1, .25, .12], [.25, 1, .4], [.3, .5, 1], [1, .85, .3], [1, .35, .85], [.95, .95, 1], [1, .6, .15]];
export function makeSeason({ scene, city, G, P, W, inst, setI, popAt, wild, gnd, bin, crowd, slots, spot, quietAt, mode, batch, road, busy }) {
  const fence = (x, z) => city.yards?.at(x, z);
  const S = { q: today(), qT: 0, show: 0 }; let t = 0;

  // ---- fireworks, off barges in the river and always from the same places. One draw, and nothing at all on the other 363 nights ----
  const N = 24, STARS = 170, SITES = [[-215, 215], [60, 60], [820, -560], [1010, -1160]]; let fw = null, spots = null, nextB = 0, slot = 0;
  function build() { const n = N * STARS, D = new Float32Array(n * 3), A = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const y = 1 - 2 * ((i % STARS) + .5) / STARS, r = Math.sqrt(1 - y * y), a = i * 2.39996; D[i * 3] = Math.sin(a) * r; D[i * 3 + 1] = y; D[i * 3 + 2] = Math.cos(a) * r; A[i * 2] = Math.floor(i / STARS); A[i * 2 + 1] = i * .618 % 1; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(D, 3)); g.setAttribute('aA', new THREE.BufferAttribute(A, 2)); const uB = Array.from({ length: N }, () => new THREE.Vector4(0, 0, 0, -99)), uK = Array.from({ length: N }, () => new THREE.Vector4());
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.t, uB: { value: uB }, uK: { value: uK }, uS: { value: 1 } }, vertexShader: `attribute vec2 aA;uniform float uT,uS;uniform vec4 uB[${N}],uK[${N}];varying vec4 vC;void main(){int s=int(aA.x+.5);vec4 b=uB[s],k=uK[s];float a=uT-b.w,R=floor(k.w),kind=floor(fract(k.w)*10.+.5);vec3 p;float sz=2.6,l=1.;
      if(a<0.||a>4.6){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;return;}
      if(a<1.1){float x=clamp(a/1.1-aA.y*.10,0.,1.);p=vec3(b.x,mix(2.,b.y,1.-(1.-x)*(1.-x)),b.z);vC=vec4(1.,.75,.4,(1.-aA.y)*.22*step(aA.y,.3));sz=1.6;}
      else{float c=a-1.1,w=kind>1.5?.75:1.,L=kind>1.5?3.4:1.9;vec3 d=position;if(kind>.5&&kind<1.5){d.y*=.06;d=normalize(d);d=vec3(d.x,d.y*.8+d.x*.45,d.z*.89);}float g=(1.-exp(-2.6*c))*R*(.86+.14*aA.y);p=b.xyz+d*g*w;p.y-=(kind>1.5?4.4:2.6)*c*c;l=max(0.,1.-c/L);vec3 h=k.rgb;if(kind>1.5)h=mix(vec3(1.,.45,.12),vec3(1.,.85,.5),l);h=mix(h,vec3(1.),smoothstep(.25,.0,c));vC=vec4(h*(.25+.75*smoothstep(0.,.4,c)),l*(.65+.35*sin(uT*30.+aA.y*90.)*smoothstep(.5,1.4,c)));sz=3.4;}
      vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(sz*uS*1500./-q.z,2.6,34.);}`, fragmentShader: 'varying vec4 vC;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.0,r);gl_FragColor=vec4(vC.rgb*(a*a+.8*smoothstep(.45,.1,r))*vC.a,1.);}' });
    fw = new THREE.Points(g, m); fw.frustumCulled = false; fw.renderOrder = 6; fw.uB = uB; fw.uK = uK; scene.add(fw);
    spots = SITES.map(([x, z]) => { for (let r = 0; r < 260; r += 10) for (let a = 0; a < 6.28; a += .5) { const X = x + Math.sin(a) * r, Z = z + Math.cos(a) * r; if (city.inRiver(X, Z) && [0, 1, 2, 3].every(j => city.inRiver(X + Math.sin(j * 1.57) * 22, Z + Math.cos(j * 1.57) * 22))) return [X, Z]; } return null; }).filter(Boolean); }
  const bangs = [];
  function fireTick(dt, n) { const q = S.q, party = nye(q) || riverfire(q), dark = n > .5, hour = nye(q) && (Math.abs(q.h - 19.83) < .09 || q.h < .17 && q.m === 1), on = (S.show = Math.max(0, Math.min(1, S.show + (hour ? dt : -dt) / 14)), party) && dark && W.k < .3 && Math.hypot(P.x - 400, P.z + 300) < 7000 && (hour || t % 100 < 62);
    for (let i = bangs.length - 1; i >= 0; i--) if (t > bangs[i][0]) { wild.bang(bangs[i][1]); bangs.splice(i, 1); }
    if (!on) { if (fw && fw.visible && t > S.last + 6) fw.visible = false; return; } if (!fw) build(); fw.visible = true; if (!spots.length) return;
    while ((nextB -= dt) <= 0) { nextB += t % 100 > 54 || hour ? rnd(.06, .2) : rnd(.14, .5); const [x, z] = pick(spots), k = Math.random(), kind = k < .62 ? 0 : k < .74 ? 1 : 2, h = pick(HUES), i = slot++ % N, near = Math.max(0, Math.min(1, (Math.hypot(x - P.x, z - P.z) - 110) / 380)), w = 28 + 27 * near, X = x + rnd(-w, w), Z = z + rnd(-w, w), y = rnd(58 + 52 * near, 100 + 115 * near);   // low ones off the barge when you're right beside it, or they'd all go off above the top of the screen
      fw.uB[i].set(X, y, Z, U.t.value); fw.uK[i].set(...h, Math.round((kind === 1 ? rnd(45, 60) : rnd(55, 105)) * (.55 + .45 * near)) + kind / 10); S.last = t;
      const d = Math.hypot(X - P.x, y - P.y, Z - P.z); if (bangs.length < 12) bangs.push([t + 1.1 + d / 340, Math.max(.06, Math.min(1, 260 / (d + 120)))]); } }   // you see it before you hear it, the way you do from the cliffs

  // ---- cricket with a wheelie bin for stumps ----
  const M4 = new THREE.Matrix4(), QT = new THREE.Quaternion(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), SH = [0xf4efe2, 0x2f8fc4, 0xffc21a, 0xe8503a, 0x3aa87a], TR = [0x35427a, 0xb79f78, 0x5d6a78, 0x2e2b33, 0x7d8f5a], SK = [0xe0a878, 0xf0c6a0, 0x8a5636, 0xb97a4e, 0xf6d5b5], HR = [0x2a1d18, 0xc79a4a, 0x151217, 0x5a3a22, 0x9c4a24];
  let game = null, gT = 6, Q = null;
  const shapes = { bat() { const M = new Mesher(); M.beam([0, .02, 0], [0, -.32, 0], .035, C(0x2b2b30), 5); M.box(0, -.92, 0, .11, .60, .05, C(0xd9b27c)); return M.build(); }, ball: () => new THREE.IcosahedronGeometry(.055, 1), esky() { const M = new Mesher(); M.box(0, 0, 0, .62, .36, .38, C(0x2f6fc4)); M.box(0, .36, 0, .66, .09, .42, C(0xf4f3ee)); return M.build(); } };
  // grass, and grass only: well clear of the trains, and not in a pond, a factory yard or a car park
  const GRASS = ['green', 'resid', 'lawn', 'scrub', 'pitch'], line = (x, z, r) => city.track?.(x, z, r) ?? true, out = (x, z) => road(x, z) || line(x, z, 3.5) || city.isWater(x, z) || ['rail', 'road', 'pond', 'runway'].includes(city.land(x, z));
  function find() { const s = spot(16, 58, 5, GRASS); if (!s) return null; for (let i = 0; i < 6; i++) { const a = rnd(0, 6.28), sx = Math.sin(a), sz = Math.cos(a), y0 = gnd(...s); let ok = true; for (let r = -4; r <= 17 && ok; r += .75) for (const o of [-2.6, 0, 2.6]) { const x = s[0] + sx * r + sz * o, z = s[1] + sz * r - sx * o, y = gnd(x, z); if (Math.abs(y - y0) > 1.1 || city.isWater(x, z) || city.court?.(x, z) || city.blocked(x, z, y + .3) || city.noGo(x, z) || road(x, z) || !GRASS.includes(city.land(x, z)) || line(x, z, 12) || busy(x, z)) { ok = false; break; } } for (let r = -4.4; r <= 17 && ok; r += .45) for (let o = -3; o <= 3; o += .45) if (fence(s[0] + sx * r + sz * o, s[1] + sz * r - sx * o)) { ok = false; break; } if (ok) return { x: s[0], z: s[1], a }; } return null; }
  function start(s) { const f = (r, o) => [s.x + Math.sin(s.a) * r + Math.cos(s.a) * o, s.z + Math.cos(s.a) * r - Math.sin(s.a) * o]; game = { ...s, f, st: 'wait', t: 0, b: { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, on: false }, sw: 0, fall: 0, L: 11.5, over: 0, m: [] };
    for (const [i, [r, o]] of [[.9, -.55], [15.5, .6], [-3.4, .2], [8, 2.4], [13, -2.4]].entries()) { const [x, z] = f(r, o), n = slots + i; game.m.push({ i: n, x, z, hx: x, hz: z, yaw: 0, ph: i, amp: 0, arm: 0 }); for (const [k, c] of [['iS', SH[(i + Math.abs(s.x | 0)) % 5]], ['iPn', TR[i]], ['iK', SK[(i * 2 + Math.abs(s.z | 0)) % 5]], ['iH', HR[i]]]) { const q = C(c); crowd.A[k].setXYZ(n, q.r, q.g, q.b); } } }
  function stop() { if (!game) return; for (const m of game.m) { M4.makeScale(0, 0, 0); crowd.mesh.setMatrixAt(m.i, M4); } game = null; if (Q) for (const k in Q) { Q[k].count = 0; Q[k].visible = false; } gT = rnd(14, 30); }
  const say = (m, s) => mode() === 'play' && Math.hypot(m.x - P.x, m.z - P.z) < 40 && popAt(m.x, gnd(m.x, m.z) + 2.4, m.z, s, { say: true, l: 2 });
  function cricket(dt, n) { const g = game; if (!g) { if (mode() !== 'play' || n > .3 || W.k > .15 || !quietAt(P.x, P.z) || (gT -= dt) > 0) return; gT = 1.2; const s = find() || find(); if (s) start(s); return; }
    if (Math.hypot(g.x - P.x, g.z - P.z) > 95 || W.k > .6 || n > .6) return stop(); if (W.st === 'build' && !g.rain) { g.rain = 1; say(g.m[2], 'Rain. Leave the bin.'); } if (n > .42 && !g.dark) { g.dark = 1; say(g.m[0], 'Bad light. I\'m not out.'); }
    Q ??= { bat: inst(shapes.bat(), batch.plain, 1), ball: inst(shapes.ball(), new THREE.MeshLambertMaterial({ color: 0xb7e04a }), 1), bin: inst(bin.geo, bin.mat, 1), esky: inst(shapes.esky(), batch.plain, 1) }; for (const k in Q) Q[k].count = 0;
    const [bat, bowl, keep] = g.m, b = g.b, fx = Math.sin(g.a), fz = Math.cos(g.a); g.t += dt; g.sw = Math.max(0, g.sw - dt); g.fall += ((g.out ? 1 : 0) - g.fall) * Math.min(1, dt * 9);
    const to = (m, x, z, v) => { const dx = x - m.x, dz = z - m.z, d = Math.hypot(dx, dz), s = Math.min(d, v * dt); if (d > .05 && !out(m.x + dx / d * Math.max(s, .5), m.z + dz / d * Math.max(s, .5))) { m.x += dx / d * s; m.z += dz / d * s; m.yaw += turn(Math.atan2(dx, dz) - m.yaw) * Math.min(1, dt * 10); m.ph += s * 4.6; m.amp = Math.min(1.2, .4 + v * .16); } else m.amp = 0; return d < .3; }, face = (m, x, z) => { m.yaw += turn(Math.atan2(x - m.x, z - m.z) - m.yaw) * Math.min(1, dt * 7); }, hand = m => { b.x = m.x + Math.sin(m.yaw) * .3; b.z = m.z + Math.cos(m.yaw) * .3; b.y = gnd(m.x, m.z) + .95; b.vx = b.vy = b.vz = 0; };
    const fly = () => { b.vy -= 9.8 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const y = gnd(b.x, b.z) + .06; if (b.y < y) { b.y = y; if (b.vy < 0) { b.vy *= -.55; b.vx *= .8; b.vz *= .8; g.bnc++; } } };
    for (const m of g.m) m.arm = 0;
    if (g.st === 'wait') { hand(bowl); const [x, z] = g.f(g.L + 4, .6); if (to(bowl, x, z, 1.7) && g.t > 1.4 && !g.rain) { g.st = 'run'; g.t = 0; } for (const m of g.m) if (m !== bowl) { if (to(m, m.hx, m.hz, 2)) face(m, bowl.x, bowl.z); } if (g.t > 1) g.out = 0; }
    else if (g.st === 'run') { hand(bowl); const [x, z] = g.f(g.L, .6), k = to(bowl, x, z, 4.4), d = Math.hypot(x - bowl.x, z - bowl.z); bowl.yaw = g.a + Math.PI; bowl.arm = d < 1.8 ? (1.8 - d) / 1.8 * 2.6 : 0; if (bowl.arm) { b.y += 1.1; } if (k) { g.st = 'ball'; g.t = 0; const T = .78, [tx, tz] = g.f(.75, -.02); b.vx = (tx - b.x) / T; b.vz = (tz - b.z) / T; b.vy = -1.2; g.bnc = 0; g.how = Math.random(); g.out = 0; } }
    else if (g.st === 'ball') { fly(); bowl.arm = Math.max(0, 2.6 - g.t * 6); const r = (b.x - g.x) * fx + (b.z - g.z) * fz; if (g.how < .66 && r < 2.6 && !g.sw) g.sw = .42;
      if (r < .95) { if (g.how < .66) { const th = g.a + rnd(-1, 1), v = rnd(8, 17), up = Math.random() < .4 ? rnd(5, 9) : rnd(1, 3); b.vx = Math.sin(th) * v; b.vz = Math.cos(th) * v; b.vy = up; g.st = 'hit'; g.t = 0; g.bnc = 0; g.who = null; wild.tock(Math.max(0, 1 - Math.hypot(b.x - P.x, b.z - P.z) / 60)); } else if (g.how < .8) { g.out = 1; g.st = 'back'; g.t = 0; wild.binHit(Math.max(0, 1 - Math.hypot(b.x - P.x, b.z - P.z) / 60)); say(bowl, 'Howzat!'); g.who = keep; } else if (r < -2.9) { g.st = 'back'; g.t = 0; g.who = keep; if (Math.random() < .3) say(keep, pick(['Ooh, close.', 'Bowled, Warnie!'])); } } }
    else if (g.st === 'hit') { fly(); const F = [bowl, g.m[3], g.m[4], keep]; g.who ??= F.reduce((a, m) => Math.hypot(m.x - b.x - b.vx * .8, m.z - b.z - b.vz * .8) < Math.hypot(a.x - b.x - b.vx * .8, a.z - b.z - b.vz * .8) ? m : a); const m = g.who, over = fence(b.x, b.z), lost = city.blocked(b.x, b.z, b.y) || city.isWater(b.x, b.z) || over && (g.over2 = 1, b.y < gnd(b.x, b.z) + 1.5) || out(b.x, b.z) && g.bnc > 0 && (g.gone ||= (say(m, line(b.x, b.z, 3.5) ? 'Leave it! Train line.' : 'Leave it. Lost ball.'), 1)); if (lost) { b.vx *= -.3; b.vz *= -.3; b.x += b.vx * dt * 2; b.z += b.vz * dt * 2; } else if (g.over2 && !over && !g.six) { g.six = 1; g.gone = 1; say(bowl, pick(['Over the fence! Six and out!', 'You\'re getting that.'])); } if (!g.gone) to(m, b.x, b.z, 5.2); const d = Math.hypot(m.x - b.x, m.z - b.z); if (d < .7 && b.y < gnd(m.x, m.z) + 2.1) { if (!g.bnc) { say(m, 'Caught!'); g.out = 1; } else if (g.bnc === 1 && b.vy < 2) { say(m, 'One hand, one bounce!'); g.out = 1; } g.st = 'back'; g.t = 0; } else if (Math.hypot(b.x - g.x, b.z - g.z) > 27 && !g.six) { g.six = 1; say(bowl, 'Six and out!'); } if (g.t > 7 || lost && g.t > 2) { g.st = 'back'; g.t = 0; } }
    else { const m = g.who || keep; g.six = g.over2 = g.gone = 0; if (g.t < .5) hand(m); else { if (g.t - dt < .5) { const T = Math.max(.35, Math.hypot(bowl.x - m.x, bowl.z - m.z) / 13); b.vx = (bowl.x - b.x) / T; b.vz = (bowl.z - b.z) / T; b.vy = 4.9 * T; g.T = T; } m.arm = Math.max(0, 1.9 - (g.t - .5) * 5); if (m !== bowl) fly(); if (g.t > .5 + (g.T || 0)) { g.st = 'wait'; g.t = 0; g.who = null; if (++g.over > 9) { g.over = 0; const h = g.m[0]; say(h, pick(['Is that the over?', 'No LBW, mate.', 'Last man bats.'])); } } } face(bowl, m.x, m.z); }
    if (!g.bird && Math.hypot(P.x - g.x - fx * 6, P.z - g.z - fz * 6) < 5 && P.y < gnd(P.x, P.z) + 2) { g.bird = 1; say(bowl, 'Bird on the pitch!'); }
    if (g.st !== 'hit') bat.yaw = g.a + Math.PI / 2 * .8; bat.arm = 1.1; for (const m of g.m) { const y = gnd(m.x, m.z); V1.set(m.x, y, m.z); QT.setFromAxisAngle(UP, m.yaw); M4.compose(V1, QT, V2.setScalar(m === bat ? 1 : .94)); crowd.mesh.setMatrixAt(m.i, M4); crowd.A.iA.setXYZW(m.i, m.ph, m.amp, m.arm, 0); }
    const sw = g.sw ? Math.sin((.42 - g.sw) / .42 * 3.14) : 0, by = gnd(bat.x, bat.z); setI(Q.bat, bat.x + Math.sin(bat.yaw) * .42, by + 1.12, bat.z + Math.cos(bat.yaw) * .42, bat.yaw, 1, .25 - sw * 1.9); setI(Q.ball, b.x, b.y, b.z, 0, 1.3); const [bx, bz] = g.f(-.35, .1); setI(Q.bin, bx, gnd(bx, bz) + g.fall * .12, bz, g.a, 1, -g.fall * 1.45); const [ex, ez] = g.f(4, 6.5); setI(Q.esky, ex, gnd(ex, ez), ez, g.a + .4, 1); for (const k in Q) { Q[k].visible = true; Q[k].instanceMatrix.needsUpdate = true; } }

  S.tick = (dt, n, dawn) => { t += dt; if ((S.qT -= dt) <= 0) { S.qT = 5; S.q = today(); U.xm.value = xmas(S.q) ? 1 : 0; } fireTick(dt, n); cricket(dt, dawn ? 1 : n); };
  S.clock = clock; S.game = () => game; S.find = find; S.start = start; S.stop = stop; S.fw = () => fw; S.sites = () => spots; return S; }
