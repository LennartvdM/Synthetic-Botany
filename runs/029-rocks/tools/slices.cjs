// Upright cuts through a mass cliff, seen from its end: open air on the left, the hill on the right.
// usage: node tools/slices.cjs OUT.ppm SEED '{"weak":0.6}' [cuts=6]   (then convert the .ppm with PIL)
const fs = require('fs'), M = require('../mass.js');
const [out, seed, spec, nc] = [process.argv[2], +process.argv[3], JSON.parse(process.argv[4] || '{}'), +(process.argv[5] || 6)];
const r = M.Build(spec, seed), P = r.P, th = P.ang * Math.PI / 180, S = 44;
const st = r.live.filter((b) => !b.fell).map((b) => { const pl = b.faces.map((g) => [g.n, g.n[0] * g.pts[0][0] + g.n[1] * g.pts[0][1] + g.n[2] * g.pts[0][2]]); let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const g of b.faces) for (const p of g.pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); } return { b, pl, lo, hi }; });
// world: Y up, Z toward the eye. local y runs up the leaning face, local z out of it.
const Z0 = -2.2, Z1 = 4.4, Y0 = -0.4, Y1 = 6.2, w = Math.round((Z1 - Z0) * S), h = Math.round((Y1 - Y0) * S), gap = 6, W = nc * w + (nc - 1) * gap, buf = Buffer.alloc(W * h * 3, 255);
for (let c = 0; c < nc; c++) { const x = -P.W + 2 * P.W * (c + 0.5) / nc, near = st.filter((o) => o.lo[0] <= x && o.hi[0] >= x);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const Zw = Z1 - (i + 0.5) / S, Yw = Y1 - (j + 0.5) / S, y = Math.sin(th) * Yw - Math.cos(th) * Zw, z = Math.cos(th) * Yw + Math.sin(th) * Zw; let v = 255;
      if (Yw < 0) v = 232; for (const o of near) { if (y < o.lo[1] || y > o.hi[1] || z < o.lo[2] || z > o.hi[2]) continue; let ins = true; for (const [n, d] of o.pl) if (n[0] * x + n[1] * y + n[2] * z > d + 1e-9) { ins = false; break; } if (ins) { v = o.b.held ? 150 : 95 + (o.b.lump * 37 % 5) * 9; break; } }
      const q = (j * W + c * (w + gap) + i) * 3; buf[q] = buf[q + 1] = buf[q + 2] = v; } }
fs.writeFileSync(out, Buffer.concat([Buffer.from(`P6\n${W} ${h}\n255\n`), buf])); console.log(JSON.stringify(r.stat));
