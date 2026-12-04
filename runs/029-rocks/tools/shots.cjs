// Render rock scenes headless.
// usage: CAM=wide,near DPR=1 node runs/029-rocks/tools/shots.cjs OUTPREFIX SCENES.json   (SCENES: [{ n, o: scene }] or one scene file per arg)
// Writes OUTPREFIX_<n>-<cam>.png and prints "STAT <n> {...}"; "pageerror:" on any page error.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const [prefix, ...files] = process.argv.slice(2), R = path.resolve(__dirname, '../../..') + '/';
const threePath = process.env.THREE || ['/tmp/three/node_modules/three/build/three.min.js', '/home/user/morphoclay/node_modules/three/build/three.min.js'].find((p) => fs.existsSync(p));
const three = fs.readFileSync(threePath, 'utf8');
const scenes = files.flatMap((f) => { const j = JSON.parse(fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : f); return Array.isArray(j) ? j : [{ n: path.basename(f, '.json'), o: j }]; });
// [azimuth, polar, distance, look height offset, look x, look z offset]
const CAM = Object.assign(JSON.parse(process.env.CAMJ || '{}'), { wide: [0.45, 1.2, 13, 0, 0, 0], front: [0, 1.3, 12, 0, 0, 0], side: [1.25, 1.25, 12, 0, 0, 0], above: [0.4, 0.55, 13, 0, 0, 0],
  near: [0.35, 1.32, 5, -0.2, 0.6, 0.6], low: [0.2, 1.5, 6.5, -0.4, -0.4, 1.2] });
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +(process.env.W || 1400), height: +(process.env.H || 900) }, deviceScaleFactor: +(process.env.DPR || 1) });
  p.on('pageerror', (e) => console.log('pageerror:', e.message, (e.stack || '').split('\n').slice(0, 4).join(' | ')));
  await p.route('**/*', (r) => { const u = r.request().url();
    if (u.includes('three.min.js')) return r.fulfill({ contentType: 'text/javascript', body: three });
    if (u.split('?')[0] === 'http://local/') return r.fulfill({ contentType: 'text/html', body: fs.readFileSync(R + 'runs/029-rocks/rocks.html', 'utf8') });
    if (u.endsWith('.js')) return r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(R + u.replace('http://local/', ''), 'utf8') });
    return r.abort(); });
  await p.goto('http://local/', { timeout: 600000 }); await p.waitForFunction(() => window.__ready, null, { timeout: 600000 });
  for (const s of scenes) {
    const st = await p.evaluate((o) => window.__scene(o), Object.assign({ tag: s.n }, s.o)); console.log('STAT ' + s.n + ' ' + JSON.stringify(st));
    for (const cm of (process.env.CAM || 'wide').split(',')) { const rm = await p.evaluate((c) => window.__cam(c), CAM[cm]); if (rm && cm === (process.env.CAM || 'wide').split(',')[0]) console.log('NOOKS ' + s.n + ' ' + JSON.stringify(rm)); await p.waitForTimeout(150);
      await p.locator('#stage').screenshot({ path: prefix + '_' + s.n + '-' + cm + '.png', timeout: 300000 }); } }
  await b.close();
})();
