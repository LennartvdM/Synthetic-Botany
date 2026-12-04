// Upright cuts through a sheared block, seen from its end: open air on the left, the hill on the right, rock filled grey.
// usage: node tools/shear-cuts.cjs OUT.ppm SEED '{"amp":0.8}' [cuts=8]   (then convert the .ppm with PIL)
const fs = require('fs'), M = require('../shear.js');
const [out, seed, spec, nc] = [process.argv[2], +process.argv[3], JSON.parse(process.argv[4] || '{}'), +(process.argv[5] || 8)];
const t0 = Date.now(), B = M.Build(spec, seed), ms = Date.now() - t0, P = B.P, S = 44, Z0 = -P.deep - 0.4, Z1 = 3.6, Y0 = -0.3, Y1 = P.H + 2.2, w = Math.round((Z1 - Z0) * S), h = Math.round((Y1 - Y0) * S), gap = 6, W = nc * w + (nc - 1) * gap, buf = Buffer.alloc(W * h * 3, 255);
for (let c = 0; c < nc; c++) { const x = -P.W + 2 * P.W * (c + 0.5) / nc; for (let j = 0; j < h; j++) { const y = Y1 - (j + 0.5) / S; for (let i = 0; i < w; i++) { const z = Z1 - (i + 0.5) / S, v = y < 0 ? 232 : B.rock(x, y, z) ? 120 : 255, q = (j * W + c * (w + gap) + i) * 3; buf[q] = buf[q + 1] = buf[q + 2] = v; } } }
fs.writeFileSync(out, Buffer.concat([Buffer.from(`P6\n${W} ${h}\n255\n`), buf])); console.log(JSON.stringify(Object.assign({ buildMs: ms }, B.stat)));
