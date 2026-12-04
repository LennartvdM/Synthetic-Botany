// Upright cuts through a fold cliff, seen from its end: open air on the left, the hill on the right, rock filled grey.
// usage: node tools/fold-cuts.cjs OUT.ppm SEED '{"more":1.3}' [cuts=8]   (then convert the .ppm with PIL)
const fs = require('fs'), M = require('../fold.js');
const [out, seed, spec, nc] = [process.argv[2], +process.argv[3], JSON.parse(process.argv[4] || '{}'), +(process.argv[5] || 8)];
const B = M.Build(spec, seed), P = B.P, S = 44, Z0 = -P.deep - 0.4, Z1 = 3.6, Y0 = -0.3, Y1 = P.H + 2.2, w = Math.round((Z1 - Z0) * S), h = Math.round((Y1 - Y0) * S), gap = 6, W = nc * w + (nc - 1) * gap, buf = Buffer.alloc(W * h * 3, 255);
for (let c = 0; c < nc; c++) { const x = -P.W + 2 * P.W * (c + 0.5) / nc, segs = M.cutAt(B, x);
  for (let j = 0; j < h; j++) { const y = Y1 - (j + 0.5) / S, zs = []; for (const s of segs) { const a = s[0] - y, b = s[2] - y; if ((a < 0 && b >= 0) || (a >= 0 && b < 0)) zs.push(s[1] + (s[3] - s[1]) * a / (a - b)); } zs.sort((p, q) => q - p);
    for (let i = 0; i < w; i++) { const z = Z1 - (i + 0.5) / S; let k = 0; while (k < zs.length && zs[k] > z) k++; const rock = y < 0 ? false : y > P.H + 1e-6 ? (k % 2 === 1) : (z < -P.deep ? true : k % 2 === 1), v = y < 0 ? 232 : rock ? 120 : 255, q = (j * W + c * (w + gap) + i) * 3; buf[q] = buf[q + 1] = buf[q + 2] = v; } } }
fs.writeFileSync(out, Buffer.concat([Buffer.from(`P6\n${W} ${h}\n255\n`), buf])); console.log(JSON.stringify(B.stat));
