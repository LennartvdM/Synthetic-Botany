// STANDING VIEWS, the boulders counted (they are built here too, and what they fill is marked on the grid). node runs/030-terrain/tools/standing.cjs SEED 'TERRAIN SPEC' 'ROCKS SPEC' : the eye 2 m over ground a person could stand on, looking nearly level, 45 degrees high.
// Every such place is tried in 12 directions with a fan of sight lines; kept are views with rock, sky and ground all in them,
// most of all those where the rock is seen from beneath. e1..e3: standing in the open. g1, g2: standing under rock.
const T = require('../terrain.js');
const seed = +process.argv[2], spec = JSON.parse(process.argv[3] || '{}'), t = T.Build(spec, seed), L = t.P.L, { nx, ny, nz, cs, F, C, H, RV } = t;
const occ = new Uint8Array(nx * ny * nz); if (process.argv[4]) { const K = T.rocks(t, JSON.parse(process.argv[4]), seed), p = K.mesh.pos, ix = K.mesh.idx; for (let q = 0; q < ix.length; q += 3) { const A = [p[ix[q] * 3], p[ix[q] * 3 + 1], p[ix[q] * 3 + 2]], B = [p[ix[q + 1] * 3], p[ix[q + 1] * 3 + 1], p[ix[q + 1] * 3 + 2]], Cc = [p[ix[q + 2] * 3], p[ix[q + 2] * 3 + 1], p[ix[q + 2] * 3 + 2]], n = Math.max(1, Math.ceil(Math.max(Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), Math.hypot(Cc[0] - A[0], Cc[1] - A[1], Cc[2] - A[2])) / 0.4));
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, x = A[0] + u * (B[0] - A[0]) + v * (Cc[0] - A[0]), y = A[1] + u * (B[1] - A[1]) + v * (Cc[1] - A[1]), z = A[2] + u * (B[2] - A[2]) + v * (Cc[2] - A[2]), a = Math.floor(x + L), b = Math.floor(y), c = Math.floor(z + L); if (a >= 0 && a < nx && b >= 0 && b < ny && c >= 0 && c < nz) occ[(a * nz + c) * ny + b] = 1; } } }
const cellc = (x, z) => { const i = Math.floor(x + L), k = Math.floor(z + L); return i < 0 || i >= nx || k < 0 || k >= nz ? -1 : i * nz + k; };
// 0 air, 1 earth, 2 rock, -1 off the land
const what = (x, y, z) => { const c = cellc(x, z); if (c < 0 || y >= t.P.top) return -1; if (y < 0) return 2; if (RV[c * ny + Math.floor(y)] > 0 || occ[c * ny + Math.floor(y)]) return 2; for (let q = cs[c]; q < cs[c + 1]; q++) if (y >= F[q] && y < C[q]) return y < F[q] + H[q] ? 1 : 0; return 2; };
const surf = (c, q) => F[q] + H[q];
const FOVV = 45, ASP = 1400 / 850, tv = Math.tan(FOVV / 2 * Math.PI / 180), th = tv * ASP, NA = 9, NB = 6;
const look = (eye, az, pitch) => { const f = [Math.cos(pitch) * Math.sin(az), Math.sin(pitch), Math.cos(pitch) * Math.cos(az)], r = [Math.cos(az), 0, -Math.sin(az)], u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
  let rock = 0, sky = 0, earth = 0, roof = 0, nearest = 1e9, dsum = 0; const n = NA * NB;
  for (let a = 0; a < NA; a++) for (let b = 0; b < NB; b++) { const sx = (2 * (a + 0.5) / NA - 1) * th, sy = (2 * (b + 0.5) / NB - 1) * tv, d = [f[0] + sx * r[0] + sy * u[0], f[1] + sx * r[1] + sy * u[1], f[2] + sx * r[2] + sy * u[2]], l = Math.hypot(d[0], d[1], d[2]); let hit = -1, s = 1;
    for (; s < 90; s += 0.5) { const p = [eye[0] + d[0] * s / l, eye[1] + d[1] * s / l, eye[2] + d[2] * s / l], w = what(p[0], p[1], p[2]); if (w < 0) break; if (w > 0) { hit = w; if (w === 2 && what(p[0], p[1] - 1.5, p[2]) === 0) roof++; break; } }
    if (hit < 0) sky++; else { if (hit === 2) { rock++; dsum += s; } else earth++; if (s < nearest) nearest = s; } }
  return { rock: rock / n, sky: sky / n, earth: earth / n, roof: roof / n, nearest, dist: rock ? dsum / rock : 0, f }; };
const cand = [];
for (let i = 12; i < nx - 12; i += 2) for (let k = 12; k < nz - 12; k += 2) { const c = i * nz + k; for (let q = cs[c]; q < cs[c + 1]; q++) { if (H[q] < 0.2 || C[q] - surf(c, q) < 4) continue; const y = surf(c, q); let flat = true; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c2 = (i + a) * nz + k + b; let ok = false; for (let q2 = cs[c2]; q2 < cs[c2 + 1]; q2++) if (Math.abs(surf(c2, q2) - y) < 0.55) ok = true; if (!ok) flat = false; } if (!flat) continue;
  const eye = [-L + i + 0.5, y + 2, -L + k + 0.5], under = C[q] < 1e8;
  for (let a = 0; a < 12; a++) for (const pitch of [0.1, 0.3]) { const az = a * Math.PI / 6, v = look(eye, az, pitch); if (v.nearest < 7 || v.rock < 0.2 || v.rock > 0.6 || v.sky < 0.1 || v.earth < 0.1) continue; if (v.dist < 12 || v.dist > 45) continue;
    cand.push({ eye, az, pitch, under, v, score: 3 * v.roof + (under ? 0.3 : 0) - Math.abs(v.rock - 0.45) - 0.5 * Math.abs(v.sky - 0.25) }); } } }
cand.sort((a, b) => b.score - a.score);
const out = {}, taken = [], pickN = (pred, names) => { for (const nm of names) { const c = cand.find((c) => pred(c) && taken.every((o) => Math.hypot(o.eye[0] - c.eye[0], o.eye[2] - c.eye[2]) > 22)); if (!c) break; taken.push(c); const D = 10, tg = [c.eye[0] + D * c.v.f[0], c.eye[1] + D * c.v.f[1], c.eye[2] + D * c.v.f[2]], pol = Math.acos(-c.v.f[1]), az = Math.atan2(-c.v.f[0], -c.v.f[2]);
  out[nm] = [+az.toFixed(3), +pol.toFixed(3), D, +tg[1].toFixed(1), +tg[0].toFixed(1), +tg[2].toFixed(1), 1, FOVV]; console.error(nm, 'eye', c.eye.map((v) => +v.toFixed(1)).join(','), 'rock', c.v.rock.toFixed(2), 'sky', c.v.sky.toFixed(2), 'earth', c.v.earth.toFixed(2), 'roof', c.v.roof.toFixed(2), 'dist', c.v.dist.toFixed(0), c.under ? 'UNDER ROCK' : ''); } };
pickN((c) => c.under, ['g1', 'g2']); pickN((c) => !c.under, ['e1', 'e2', 'e3']);
console.error('candidates', cand.length, 'under rock', cand.filter((c) => c.under).length);
console.log(JSON.stringify(out));
