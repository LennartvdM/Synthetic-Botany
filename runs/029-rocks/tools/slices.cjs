// Upright cuts through a mass cliff, seen from its end: open air on the left, the hill on the right.
// Red: air a player could get into behind rock; pale red: under a roof of rock (Mass.Nooks).
// usage: node tools/slices.cjs OUT.ppm SEED '{"weak":0.6}' [cuts=6] [player=0.6]   (then convert the .ppm with PIL)
const fs = require('fs'), M = require('../mass.js');
const [out, seed, spec, nc] = [process.argv[2], +process.argv[3], JSON.parse(process.argv[4] || '{}'), +(process.argv[5] || 6)];
const r = M.Build(spec, seed), P = r.P, th = P.ang * Math.PI / 180, S = 44, K = r.under ? { nx: 0, ny: 0, nz: 0, x0: 0, y0: 0, z0: 0, h: 1, val: [] } : M.Nooks(r, { fit: +(process.argv[6] || 0.6) }), Fo = r.under ? require('../fold.js') : null;
const st = r.live.filter((b) => !b.fell).map((b) => { const pl = b.faces.map((g) => [g.n, g.n[0] * g.pts[0][0] + g.n[1] * g.pts[0][1] + g.n[2] * g.pts[0][2]]); let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const g of b.faces) for (const p of g.pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); } return { b, pl, lo, hi }; });
// world: Y up, Z toward the eye. local y runs up the leaning face, local z out of it.
const Z0 = Math.min(-2.2, P.back - 0.2), Z1 = Math.max(4.4, P.front + 1), Y0 = -0.4, Y1 = 6.2, w = Math.round((Z1 - Z0) * S), h = Math.round((Y1 - Y0) * S), gap = 6, W = nc * w + (nc - 1) * gap, buf = Buffer.alloc(W * h * 3, 255);
for (let c = 0; c < nc; c++) { const x = -P.W + 2 * P.W * (c + 0.5) / nc, near = st.filter((o) => o.lo[0] <= x && o.hi[0] >= x);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const Zw = Z1 - (i + 0.5) / S, Yw = Y1 - (j + 0.5) / S, y = Math.sin(th) * Yw - Math.cos(th) * Zw, z = Math.cos(th) * Yw + Math.sin(th) * Zw; let v = 255;
      if (Yw < 0) v = 232; for (const o of near) { if (y < o.lo[1] || y > o.hi[1] || z < o.lo[2] || z > o.hi[2]) continue; let ins = true; for (const [n, d] of o.pl) if (n[0] * x + n[1] * y + n[2] * z > d + 1e-9) { ins = false; break; } if (ins) { v = o.b.held ? 150 : 95 + (o.b.lump * 37 % 5) * 9; break; } }
      const q = (j * W + c * (w + gap) + i) * 3; buf[q] = buf[q + 1] = buf[q + 2] = v;
      if (v > 200) { const a = Math.floor((x - K.x0) / K.h), e = Math.floor((y - K.y0) / K.h), f = Math.floor((z - K.z0) / K.h), k = a >= 0 && e >= 0 && f >= 0 && a < K.nx && e < K.ny && f < K.nz ? K.val[(f * K.ny + e) * K.nx + a] : 0; if (k === 2) { buf[q] = 226; buf[q + 1] = 40; buf[q + 2] = 30; } else if (k === 1) { buf[q] = 246; buf[q + 1] = 190; buf[q + 2] = 180; } } } }
// with a fold layer under the rocks: its own line through each cut, in red
if (Fo) for (let c = 0; c < nc; c++) { const x = -P.W + 2 * P.W * (c + 0.5) / nc; for (const s of Fo.cutAt(r.under, x)) { const n = Math.ceil(Math.hypot(s[2] - s[0], s[3] - s[1]) * S * 1.5) + 1; for (let k = 0; k <= n; k++) { const Yw = s[0] + (s[2] - s[0]) * k / n, Zw = s[1] + (s[3] - s[1]) * k / n, i = Math.round((Z1 - Zw) * S), j = Math.round((Y1 - Yw) * S); for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const ii = i + a, jj = j + b; if (ii < 0 || jj < 0 || ii >= w || jj >= h) continue; const q = (jj * W + c * (w + gap) + ii) * 3; buf[q] = 226; buf[q + 1] = 40; buf[q + 2] = 30; } } } }
fs.writeFileSync(out, Buffer.concat([Buffer.from(`P6\n${W} ${h}\n255\n`), buf])); console.log(JSON.stringify(r.stat));
