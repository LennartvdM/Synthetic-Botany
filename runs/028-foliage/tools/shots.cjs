// Render one grown tree under one or more canopy recipes, headless.
// usage: SEED=92 Q="habit=mast" CAM=eye,near node runs/028-foliage/tools/shots.cjs OUTPREFIX '[{"n":"proto","o":{"cut":"proto"}}]'
// Writes OUTPREFIX_<n>-<cam>.png and prints "STAT <n> {...}" per recipe and "pageerror: ..." on any page error.
// Renders from the checkout this file sits in, so it works in any clone or worktree.
// three.js r128 is read from $THREE, or from a node_modules/three found from the current directory, or from /home/user/morphoclay.
// (in a fresh container: `npm i --prefix /tmp/three three@0.128.0` then THREE=/tmp/three/node_modules/three/build/three.min.js)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const [prefix, variants] = process.argv.slice(2), R = path.resolve(__dirname, '../../..') + '/';
const threePath = process.env.THREE || [path.resolve('node_modules/three/build/three.min.js'), '/home/user/morphoclay/node_modules/three/build/three.min.js', '/tmp/three/node_modules/three/build/three.min.js'].find((f) => fs.existsSync(f));
if (!threePath) { console.error('no three.min.js r128 found: npm i --prefix /tmp/three three@0.128.0'); process.exit(1); }
const three = fs.readFileSync(threePath, 'utf8');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1000, height: 1250 }, deviceScaleFactor: +(process.env.DPR || 2) });
  p.on('pageerror', (e) => console.log('pageerror:', e.message, (e.stack || '').split('\n').slice(0, 4).join(' | ')));
  await p.route('**/*', (r) => { const u = r.request().url();
    if (u.includes('three.min.js')) return r.fulfill({ contentType: 'text/javascript', body: three });
    if (u.split('?')[0] === 'http://local/') return r.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset="utf-8">' + fs.readFileSync(R + 'runs/028-foliage/foliage.html', 'utf8') });
    if (u.endsWith('.js')) return r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(R + u.replace('http://local/', ''), 'utf8') });
    return r.abort(); });
  await p.goto('http://local/?x=1&seed=' + (process.env.SEED || 1) + (process.env.Q ? '&' + process.env.Q : ''), { timeout: 500000 });
  await p.waitForFunction(() => window.__ready, null, { timeout: 500000 });
  // [azimuth, polar, distance, look-at height, fit margin]
  const CAM = { eye: [0.6, 1.53, 7.4, 1.05, 0.9], low: [0.6, 1.68, 7.4, 1.05, 0.85], turn: [2.7, 1.45, 7.4, 1.05, 0.9], near: [0.78, 1.22, 2.9, 1.62, 0], trunk: [0.9, 1.25, 1.9, 0.92, 0], foot: [0.6, 1.4, 1.5, 0.22, 0], footw: [0.6, 1.3, 3.2, 0.3, 0], above: [0.6, 0.35, 7.4, 1.05, 0.9], wide: [0.6, 1.5, 7.4, 1.05, 1.22],   // (wide: eye, fitted looser)
    // (the same views fitted looser, for a body much wider than tall, which the tall portrait frame would crop at the sides)
    eyew: [0.6, 1.53, 7.4, 1.05, 1.12], loww: [0.6, 1.68, 7.4, 1.05, 1.12], turnw: [2.7, 1.45, 7.4, 1.05, 1.12], abovew: [0.6, 0.35, 7.4, 1.05, 1.0], nearw: [0.78, 1.3, 3.8, 0.4, 0],
    // (close views, for looking at how a painting lies on single pieces: mid crown from a little above, lower crown, the top)
    zmid: [0.6, 1.25, 1.25, 1.05, 0], zlow: [0.6, 1.1, 1.3, 0.75, 0], ztop: [0.78, 1.35, 1.0, 1.75, 0], zund: [0.6, 1.9, 1.2, 0.8, 0] };
  for (const v of JSON.parse(variants)) {
    await p.evaluate((o) => window.__foliage(o), v.o);
    for (const cm of (process.env.CAM || 'eye').split(',')) { const c = CAM[cm];
      await p.evaluate((c) => { window.__cheats.set(0, 'none', c[0], c[1], c[2], c[3], 0); if (c[4]) window.__fit(0, c[4]); }, c);
      await p.waitForTimeout(250); await p.locator('#stage').screenshot({ path: prefix + '_' + v.n + '-' + cm + '.png', timeout: 180000 }); }
    console.log('STAT ' + v.n + ' ' + JSON.stringify(await p.evaluate(() => window.__stat)));
    if (process.env.UVSTAT) console.log('UVSTAT ' + v.n + ' ' + JSON.stringify(await p.evaluate(() => window.__uvstat)));
  }
  await b.close();
})();
