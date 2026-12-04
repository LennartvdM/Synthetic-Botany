// Upright cuts through a cliff with its debris, seen from its end: open air on the left, the hill on the right.
// Rock grey; every stone whose middle lies within `slab` of the cut is drawn as the ball it gives way as: red if it
// lies on the rock, pale if it lies on the floor (those the page leaves out unless asked).
// usage: node tools/debris-cuts.cjs OUT.ppm SEED '{"under":{"by":"shear"}}' '{"n":1500}' [cuts=6] [slab=0.15]   (then convert the .ppm with PIL)
const fs = require('fs'), M = require('../mass.js'), D = require('../debris.js');
const [out, seed, spec, dspec, nc, slab] = [process.argv[2], +process.argv[3], JSON.parse(process.argv[4] || '{}'), JSON.parse(process.argv[5] || '{}'), +(process.argv[6] || 6), +(process.argv[7] || 0.15)];
const r = M.Build(spec, seed), P = r.P, d = D.Build(r, dspec, seed), S = 44;
const st = r.live.filter((b) => !b.fell).map((b) => { const pl = b.faces.map((g) => [g.n, g.n[0] * g.pts[0][0] + g.n[1] * g.pts[0][1] + g.n[2] * g.pts[0][2]]); let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const g of b.faces) for (const p of g.pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); } return { pl, lo, hi }; });
const Z0 = P.back - 0.4, Z1 = Math.max(3.6, P.front - 1), Y0 = -0.3, Y1 = 6.4, w = Math.round((Z1 - Z0) * S), h = Math.round((Y1 - Y0) * S), gap = 6, W = nc * w + (nc - 1) * gap, buf = Buffer.alloc(W * h * 3, 255);
for (let c = 0; c < nc; c++) { const x = -P.W + 2 * P.W * (c + 0.5) / nc, near = st.filter((o) => o.lo[0] <= x && o.hi[0] >= x), sn = d.stones.filter((s) => Math.abs(s[0] - x) < slab);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const z = Z1 - (i + 0.5) / S, y = Y1 - (j + 0.5) / S; let v = [255, 255, 255];
      if (y < 0 || (z < P.hill && y < P.H)) v = [228, 226, 222]; for (const o of near) { if (y < o.lo[1] || y > o.hi[1] || z < o.lo[2] || z > o.hi[2]) continue; let ins = true; for (const [n, k] of o.pl) if (n[0] * x + n[1] * y + n[2] * z > k + 1e-9) { ins = false; break; } if (ins) { v = [122, 122, 122]; break; } }
      for (const s of sn) if ((y - s[1]) ** 2 + (z - s[2]) ** 2 < s[3] * s[3]) { v = v[0] === 122 ? [90, 20, 20] : s.floor ? [236, 178, 150] : [205, 60, 40]; break; }
      const q = (j * W + c * (w + gap) + i) * 3; buf[q] = v[0]; buf[q + 1] = v[1]; buf[q + 2] = v[2]; } }
fs.writeFileSync(out, Buffer.concat([Buffer.from(`P6\n${W} ${h}\n255\n`), buf])); console.log(JSON.stringify(d.stat));
