// Upright cuts through a cliff with its sediment, seen from its end: open air on the left, the hill on the right.
// Rock grey. Where the settling says sediment lies: pale orange on rock, pale buff on the ground. The stones that
// were built: red and dark red by turns, so that each can be told from the next; a buried one (not drawn on the page)
// brown. A place the settling filled that no stone covers stays pale; a stone standing out past it shows red on white.
// usage: node tools/sediment-cuts.cjs OUT.ppm SEED '{"under":{"by":"shear"}}' '{"amount":3}' [cuts=6] [scale=60]   (then convert the .ppm with PIL)
const fs = require('fs'), M = require('../mass.js'), D = require('../sediment.js');
const [out, seed, spec, dspec, nc, S] = [process.argv[2], +process.argv[3], JSON.parse(process.argv[4] || '{}'), JSON.parse(process.argv[5] || '{}'), +(process.argv[6] || 6), +(process.argv[7] || 60)];
const r = M.Build(spec, seed), P = r.P, d = D.Build(r, dspec, seed);
const cs = d.cells.filter((c) => c.faces && !c.stray).map((c) => { const pl = c.faces.map((g) => [g.n, g.n[0] * g.pts[0][0] + g.n[1] * g.pts[0][1] + g.n[2] * g.pts[0][2]]); let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const g of c.faces) for (const p of g.pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); } return { pl, lo, hi, id: c.s.id, buried: c.buried }; });
const Z0 = P.back - 0.4, Z1 = Math.max(3.6, P.front - 1), Y0 = -0.3, Y1 = 6.4, w = Math.round((Z1 - Z0) * S), h = Math.round((Y1 - Y0) * S), gap = 6, W = nc * w + (nc - 1) * gap, buf = Buffer.alloc(W * h * 3, 255);
for (let c = 0; c < nc; c++) { const x = -P.W + 2 * P.W * (c + 0.5) / nc, near = cs.filter((o) => o.lo[0] <= x && o.hi[0] >= x);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const z = Z1 - (i + 0.5) / S, y = Y1 - (j + 0.5) / S; let v = [255, 255, 255];
      const rock = d.inRock(x, y, z), k = d.cls(x, y, z); if (y < 0 || (z < P.hill && y < P.H)) v = [228, 226, 222]; if (rock) v = [122, 122, 122]; else if (k === 2) v = [250, 205, 150]; else if (k === 3) v = [238, 228, 196];
      for (const o of near) { if (y < o.lo[1] || y > o.hi[1] || z < o.lo[2] || z > o.hi[2]) continue; let ins = true; for (const [n, kk] of o.pl) if (n[0] * x + n[1] * y + n[2] * z > kk + 1e-9) { ins = false; break; } if (ins) { v = rock ? [70, 30, 30] : o.buried ? [150, 100, 60] : o.id % 2 ? [205, 60, 40] : [150, 30, 25]; break; } }
      const q = (j * W + c * (w + gap) + i) * 3; buf[q] = v[0]; buf[q + 1] = v[1]; buf[q + 2] = v[2]; } }
fs.writeFileSync(out, Buffer.concat([Buffer.from(`P6\n${W} ${h}\n255\n`), buf])); console.log(JSON.stringify(d.stat));
