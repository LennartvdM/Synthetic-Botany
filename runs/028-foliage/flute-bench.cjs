// One flute from several sides. usage: SEED=92 node flute.cjs PREFIX '{"cut":"pagoda1"}'
const { chromium } = require('playwright'); const fs = require('fs');
const [prefix, over] = process.argv.slice(2), R = '/home/user/synthetic-botany/', three = fs.readFileSync('/home/user/morphoclay/node_modules/three/build/three.min.js', 'utf8');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 900, height: 700 }, deviceScaleFactor: 2 });
  p.on('pageerror', (e) => console.log('pageerror:', e.message, (e.stack || '').split('\n').slice(0, 4).join(' | ')));
  await p.route('**/*', (r) => { const u = r.request().url();
    if (u.includes('three.min.js')) return r.fulfill({ contentType: 'text/javascript', body: three });
    if (u.split('?')[0] === 'http://local/') return r.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset="utf-8">' + fs.readFileSync(R + 'runs/028-foliage/foliage.html', 'utf8') });
    if (u.endsWith('.js')) return r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(R + u.replace('http://local/', ''), 'utf8') });
    return r.abort(); });
  await p.goto('http://local/?x=1&habit=mast&seed=' + (process.env.SEED || 92), { timeout: 500000 });
  await p.waitForFunction(() => window.__ready, null, { timeout: 500000 });
  await p.evaluate((o) => window.__foliage(o), JSON.parse(over));
  console.log('FLUTE ' + JSON.stringify(await p.evaluate(() => window.__flute)) + ' STAT ' + JSON.stringify(await p.evaluate(() => window.__stat)));
  // [name, azimuth, polar, distance]: the flute points along canopy azimuth -0.6, so camera azimuth 0.6 is side-on, 2.17 looks back from beyond its tip
  const V = (process.env.VIEWS || 'side').split(',').map((n) => ({ side: [0.6, 1.5, 1.9], tip: [2.17, 1.45, 1.9], above: [1.35, 0.95, 1.9], below: [1.3, 2.05, 1.7], root: [-0.4, 1.2, 1.9] })[n] && [n, ...({ side: [0.6, 1.5, 1.9], tip: [2.17, 1.45, 1.9], above: [1.35, 0.95, 1.9], below: [1.3, 2.05, 1.7], root: [-0.4, 1.2, 1.9] })[n]]);
  for (const [n, a, pl, d] of V) {
    await p.evaluate(([a, pl, d]) => { const F = window.__flute, mw = shapes[0].mesh.matrixWorld, v = new T.Vector3(F.base[0] + F.out[0] * F.L * 0.5, F.base[1] - 0.05 * F.L, F.base[2] + F.out[2] * F.L * 0.5).applyMatrix4(mw), sc = new T.Vector3().setFromMatrixScale(mw).x; target.copy(v); az = a; pol = pl; rad = d * F.L * sc / 0.57; place(); }, [a, pl, d]);
    await p.waitForTimeout(250); await p.locator('#stage').screenshot({ path: prefix + '-' + n + '.png', timeout: 180000 }); }
  await b.close();
})();
