// TERRAIN. A piece of land, 2 x `L` metres square, of two materials: rock and earth. Nowhere is the ground kept as
// one height for each place: every place in plan has a column, and a column holds any number of open stretches one
// above another, each with rock under it, rock or sky over it, and its own depth of earth. So there can be ground on
// a shelf of rock and ground again under that shelf.
//
//   THE LAND BEFORE. Hills: a smooth surface made of two long waves (`base`, `relief`, `hills`). Everything under it
//     is earth, except where there is rock.
//   THE ROCK. Layers lying in the hills one above another (`layers`, the lowest at `first`, `gap` apart, `thick`),
//     each tilted a little (`dip`) and each a lens: thick in some stretches and thinned away to nothing in others
//     (`lens`: how much of the land a layer is missing from). Then the whole is folded by a few shears, as the cliff
//     is (`order`, `steep`, `wave`): up and down by where a place lies in plan, sideways by how high it lies. To ask
//     whether a place is rock, the shears are undone, last first. Under everything there is rock (the lowest 3 m).
//   THE CUT. A valley is taken out along a line that wanders across the land (`wander`): `deep` at the line, nothing
//     `wide` to either side. Earth goes as far as that. Rock does not: in rock the valley is only `hard` of that
//     width. So between the two, the layers are left standing out from the valley's sides with the earth gone from
//     over them, between them and under them. With `hard` 1 rock and earth are cut alike.
//   THE EARTH SETTLES. Earth stands no steeper than `rest`. Where its surface is steeper toward a neighbouring column,
//     it runs that way: onto whatever open stretch of that column lies at that height, a shelf, the ground under a
//     shelf, or down a drop. It cannot pass through rock, and it cannot hang.
//   SOME COMES BACK (`back`, metres, on every place open to the sky). Then it settles again. On a shelf it stays as
//     far as the shelf holds it; over the shelf's edge it falls to the next one down and runs in under the lip.
//
// What is drawn: one surface round rock and earth together, found on the grid (`d`), with the land's four sides cut
// straight so that the inside can be seen. Rock grey; earth one colour where it is gentle enough to stand on
// (`walk`, degrees) and another where it is steeper. The colours are a way of looking, nothing more.
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const G = node ? require('../029-rocks/geology.js') : root.Geology;
  const { rng } = G, rad = Math.PI / 180, TAU = 2 * Math.PI;
  const DEF = { L: 60, top: 64, d: 1, base: 34, relief: 8, hills: [70, 150], layers: 5, first: 9, gap: [7, 11], thick: [3, 6], lens: 0.3, dip: 0.05, order: 'yzyx', steep: 0.45, wave: [30, 80],
    deep: 30, wide: 42, hard: 0.45, wander: 14, rest: 33, back: 0.3, sweeps: 500, walk: 28 };

  function Build(spec, seed) { const P = Object.assign({}, DEF, spec || {}), q = rng(seed * 1973 + 41), pick = (r) => r[0] + (r[1] - r[0]) * q(), L = P.L, d = P.d, nx = Math.round(2 * L / d), nz = nx, ny = Math.round(P.top / d), t0 = Date.now();
    const plan = (r) => { const l = pick(r), th = q() * TAU; return [TAU / l * Math.cos(th), TAU / l * Math.sin(th), q() * TAU]; }, wv = (w, x, z) => Math.sin(w[0] * x + w[1] * z + w[2]);
    // the hills
    const h1 = plan(P.hills), h2 = plan([P.hills[0] * 0.5, P.hills[1] * 0.5]), S0 = (x, z) => P.base + P.relief * (0.65 * wv(h1, x, z) + 0.35 * wv(h2, x, z));
    // the shears: [axis, a, b, phase, amount]
    const sh = []; for (const ch of P.order) { const a = 'xyz'.indexOf(ch); if (a < 0) continue; const l = pick(P.wave); if (a === 1) { const w = plan([l, l]); sh.push([1, w[0], w[1], w[2], (0.7 + 0.6 * q()) * P.steep * l / TAU]); } else sh.push([a, TAU / l, (q() < 0.5 ? -1 : 1) * TAU / pick([60, 140]), q() * TAU, (0.7 + 0.6 * q()) * P.steep * l / TAU]); }
    // the layers: [middle, half thickness, dip along x, dip along z, its lens]
    const ly = []; { let m = P.first; for (let j = 0; j < P.layers; j++) { ly.push([m, pick(P.thick) / 2, P.dip * (2 * q() - 1), P.dip * (2 * q() - 1), plan([60, 140])]); m += pick(P.gap); } }
    const cutAt = 2 * P.lens - 1;
    const rockAt = (x, y, z) => { let r = 3 - y; for (let k = sh.length - 1; k >= 0; k--) { const s = sh[k]; if (s[0] === 1) y -= s[4] * Math.sin(s[1] * x + s[2] * z + s[3]); else if (s[0] === 2) z -= s[4] * Math.sin(s[1] * y + s[2] * x + s[3]); else x -= s[4] * Math.sin(s[1] * y + s[2] * z + s[3]); }
      for (const l of ly) { const w = Math.max(0, Math.min(1, (wv(l[4], x, z) - cutAt) / 0.5)), v = l[1] * w * w * (3 - 2 * w) - Math.abs(y - l[0] - l[2] * x - l[3] * z); if (v > r) r = v; } return r; };
    // the valley
    const vl = pick([90, 160]), vp = q() * TAU, bump = (u) => (u < 1 ? (1 - u * u) * (1 - u * u) : 0);
    const cuts = (x, z) => { const u = Math.abs(z - P.wander * Math.sin(TAU * x / vl + vp)), s = S0(x, z); return [s, Math.max(3.5, s - P.deep * bump(u / P.wide)), Math.max(3.5, s - P.deep * bump(u / (P.wide * P.hard)))]; };

    // THE COLUMNS. Rock is asked for at the middle of every box of the grid; each column's open stretches follow from it.
    const RV = new Float32Array(nx * nz * ny), cs = new Int32Array(nx * nz + 1), Fa = [], Ca = [], Ha = [], col = [];
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const c = i * nz + k, x = -L + (i + 0.5) * d, z = -L + (k + 0.5) * d, cu = cuts(x, z), o = c * ny; cs[c] = Fa.length;
      for (let j = 0; j < ny; j++) { const y = (j + 0.5) * d; RV[o + j] = Math.min(rockAt(x, y, z), cu[2] - y); }
      for (let j = 0; j < ny; j++) { if (RV[o + j] > 0) continue; let j1 = j; while (j1 < ny && RV[o + j1] <= 0) j1++;
        const F = j === 0 ? 0 : (j - 0.5 + RV[o + j - 1] / (RV[o + j - 1] - RV[o + j])) * d, C = j1 >= ny ? 1e9 : (j1 - 0.5 + RV[o + j1 - 1] / (RV[o + j1 - 1] - RV[o + j1])) * d;
        Fa.push(F); Ca.push(C); Ha.push(Math.max(0, Math.min(cu[1], C) - F)); col.push(c); j = j1; } }
    cs[nx * nz] = Fa.length; const F = Float64Array.from(Fa), C = Float64Array.from(Ca), H = Float64Array.from(Ha), NS = F.length;
    const siteAt = (c, y) => { for (let t = cs[c]; t < cs[c + 1]; t++) if (y >= F[t] && y < C[t]) return t; return -1; };

    // SETTLING. Each stretch in turn: toward whichever neighbour its surface stands steepest over, more than `rest` allows, it gives up most of the surplus.
    const tanR = Math.tan(P.rest * rad), NB = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]], ND = NB.map((v) => d * Math.hypot(v[0], v[1]));
    const settle = () => { let n = 0; for (; n < P.sweeps; n++) { let moved = 0; for (let u = 0; u < NS; u++) { const s = n & 1 ? NS - 1 - u : u; if (H[s] < 1e-4) continue; const c = col[s], i = (c / nz) | 0, k = c - i * nz, si = F[s] + H[s]; let best = -1, be = 0.02;
          for (let a = 0; a < 8; a++) { const i2 = i + NB[a][0], k2 = k + NB[a][1]; if (i2 < 0 || i2 >= nx || k2 < 0 || k2 >= nz) continue; const t = siteAt(i2 * nz + k2, Math.min(si, C[s]) - 1e-3); if (t < 0) continue; const e = si - F[t] - H[t] - tanR * ND[a]; if (e > be && C[t] - F[t] - H[t] > 1e-3) { be = e; best = t; } }
          if (best < 0) continue; const m = Math.min(H[s], 0.4 * be, C[best] - F[best] - H[best]); H[s] -= m; H[best] += m; moved += m; } if (moved < 0.5) break; } return n; };
    const vol = () => { let v = 0; for (let s = 0; s < NS; s++) v += H[s]; return v * d * d; };
    const v0 = vol(), n1 = settle(); if (P.back > 0) for (let c = 0; c < nx * nz; c++) { const t = cs[c + 1] - 1; if (t >= cs[c] && C[t] > 1e8) H[t] += P.back; } const n2 = P.back > 0 ? settle() : 0;

    // WHAT CAME OF IT, counted by area in plan. Ground: earth at least 0.2 deep, no steeper than `walk`, with 2 m clear over it.
    // "on a shelf": such ground with 2 m of air somewhere under it in the same column. "under rock": such ground with rock over it.
    const slopeOf = (s) => { const c = col[s], i = (c / nz) | 0, k = c - i * nz, si = F[s] + H[s]; let g = 0; for (let a = 0; a < 4; a++) { const i2 = i + NB[a][0], k2 = k + NB[a][1]; if (i2 < 0 || i2 >= nx || k2 < 0 || k2 >= nz) continue; const t = siteAt(i2 * nz + k2, Math.min(si, C[s]) - 1e-3); if (t < 0) continue; g = Math.max(g, Math.abs(si - F[t] - H[t]) / d); } return g; };
    const tanW = Math.tan(P.walk * rad); let ground = 0, onShelf = 0, underRock = 0, both = 0, bare = 0; for (let s = 0; s < NS; s++) { if (C[s] - F[s] - H[s] < 2) continue; if (H[s] < 0.2) { if (C[s] > 1e8) bare++; continue; } if (slopeOf(s) > tanW) continue; ground++; let sh2 = false; for (let t = cs[col[s]]; t < s; t++) if (C[t] - F[t] - H[t] >= 2) sh2 = true; const ur = C[s] < 1e8; if (sh2) onShelf++; if (ur) underRock++; if (sh2 && ur) both++; }
    const a2 = d * d, stat = { columns: nx * nz, stretches: NS, earthBefore: Math.round(v0), earth: Math.round(vol()), sweeps: [n1, n2], ground: Math.round(ground * a2), onShelf: Math.round(onShelf * a2), underRock: Math.round(underRock * a2), shelfUnderRock: Math.round(both * a2), bareRockTop: Math.round(bare * a2), ms: Date.now() - t0 };
    return { P, nx, ny, nz, d, RV, cs, F, C, H, col, siteAt, S0, rockAt, cuts, line: (x) => P.wander * Math.sin(TAU * x / vl + vp), stat }; }

  // THE SURFACE. One closed surface round all that is rock or earth: a point in every box of the grid the surface passes through,
  // set where the surface crosses the box's edges, and a four-sided face across every edge of the grid that has ground at one end and air at the other.
  function mesh(T) { const { P, nx, ny, nz, d, RV, cs, F, H } = T, L = P.L, NX = nx + 2, NY = ny + 1, NZ = nz + 2, V = new Float32Array(NX * NY * NZ).fill(-1), E = new Uint8Array(NX * NY * NZ);
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const c = i * nz + k; let t = cs[c]; for (let j = 0; j < ny; j++) { const y = (j + 0.5) * d, r = RV[c * ny + j], q = ((i + 1) * NZ + k + 1) * NY + j; if (r > 0) { V[q] = Math.min(2, r); continue; } while (t < cs[c + 1] - 1 && y >= T.C[t]) t++; const e = F[t] + H[t] - y; V[q] = Math.max(-2, Math.min(2, Math.max(r, e))); if (e > 0) E[q] = 1; } }
    const id = (a, b, c) => (a * NZ + c) * NY + b, cell = new Int32Array(NX * NY * NZ).fill(-1), pos = [], mat = [], idx = [], EDG = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (let a = 0; a < NX - 1; a++) for (let c = 0; c < NZ - 1; c++) for (let b = 0; b < NY - 1; b++) { const v = [], e = []; let ns = 0, ne = 0; for (let n = 0; n < 8; n++) { const q = id(a + (n & 1), b + ((n >> 1) & 1), c + ((n >> 2) & 1)); v.push(V[q]); if (V[q] > 0) { ns++; if (E[q]) ne++; } } if (ns === 0 || ns === 8) continue;
      let px = 0, py = 0, pz = 0, m = 0; for (const [u, w] of EDG) { if ((v[u] > 0) === (v[w] > 0)) continue; const t = v[u] / (v[u] - v[w]); px += (u & 1) + t * ((w & 1) - (u & 1)); py += ((u >> 1) & 1) + t * (((w >> 1) & 1) - ((u >> 1) & 1)); pz += ((u >> 2) & 1) + t * (((w >> 2) & 1) - ((u >> 2) & 1)); m++; }
      cell[id(a, b, c)] = pos.length / 3; const X = -L + (a - 0.5 + px / m) * d, Y = (b + 0.5 + py / m) * d, Z = -L + (c - 0.5 + pz / m) * d; pos.push(X, Y, Z);
      // earth or rock at this point: earth if the column it stands in has earth there, at least 0.15 deep, and the point is not over it (a point on the underside of a shelf is rock)
      const ci = Math.max(0, Math.min(nx - 1, Math.floor((X + L) / d))), ck = Math.max(0, Math.min(nz - 1, Math.floor((Z + L) / d))); let t = T.siteAt(ci * nz + ck, Y); if (t < 0) t = T.siteAt(ci * nz + ck, Y + 0.5 * d); mat.push(t >= 0 && H[t] > 0.15 && Y < F[t] + H[t] + 0.8 * d ? 1 : 0); }
    const quad = (p, q2, r, s, flip) => { if (p < 0 || q2 < 0 || r < 0 || s < 0) return; if (flip) idx.push(p, s, r, p, r, q2); else idx.push(p, q2, r, p, r, s); };
    for (let a = 0; a < NX - 1; a++) for (let c = 0; c < NZ - 1; c++) for (let b = 0; b < NY - 1; b++) { const s0 = V[id(a, b, c)] > 0;
      if (b > 0 && c > 0 && s0 !== (V[id(a + 1, b, c)] > 0)) quad(cell[id(a, b - 1, c - 1)], cell[id(a, b, c - 1)], cell[id(a, b, c)], cell[id(a, b - 1, c)], !s0);
      if (a > 0 && c > 0 && s0 !== (V[id(a, b + 1, c)] > 0)) quad(cell[id(a - 1, b, c - 1)], cell[id(a - 1, b, c)], cell[id(a, b, c)], cell[id(a, b, c - 1)], !s0);
      if (a > 0 && b > 0 && s0 !== (V[id(a, b, c + 1)] > 0)) quad(cell[id(a - 1, b - 1, c)], cell[id(a, b - 1, c)], cell[id(a, b, c)], cell[id(a - 1, b, c)], !s0); }
    const P3 = new Float32Array(pos), N3 = new Float32Array(pos.length); for (let t = 0; t < idx.length; t += 3) { const A = idx[t] * 3, B = idx[t + 1] * 3, Cc = idx[t + 2] * 3, ux = P3[B] - P3[A], uy = P3[B + 1] - P3[A + 1], uz = P3[B + 2] - P3[A + 2], wx = P3[Cc] - P3[A], wy = P3[Cc + 1] - P3[A + 1], wz = P3[Cc + 2] - P3[A + 2], n = [uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx]; for (const o of [A, B, Cc]) { N3[o] += n[0]; N3[o + 1] += n[1]; N3[o + 2] += n[2]; } }
    const col = new Float32Array(pos.length), cw = Math.cos(P.walk * rad); for (let v = 0; v < pos.length; v += 3) { const l = Math.hypot(N3[v], N3[v + 1], N3[v + 2]) || 1; N3[v] /= l; N3[v + 1] /= l; N3[v + 2] /= l; const c = mat[v / 3] ? (N3[v + 1] > cw ? [0.5, 0.6, 0.36] : [0.66, 0.56, 0.42]) : [0.37, 0.385, 0.42]; col[v] = c[0]; col[v + 1] = c[1]; col[v + 2] = c[2]; }
    return { name: 'terrain', pos: P3, nrm: N3, col, idx: new Uint32Array(idx), mat }; }

  // THE ROCKS (`rocks`: one window or a list). Inside a window on one side of the valley the land's rock is handed to the
  // cliff's own builder (029-rocks/mass.js) as its envelope: bodies fitted inside it, opened along their borders, a few cut
  // through. The window is `long` along the valley about `x`, on the side `side` (-1 or 1), from `near` the valley's line
  // back `deep` into the hill, and `tall`. The builder works at its own size; `scale` is how many metres one of its metres
  // is here, so at 3 its bodies are three times a cliff's. A body stands if it is held or holds on to one that is: held
  // are those where the earth was not taken, those on the rock under everything, and those at the window's back and ends,
  // where the rock goes on.
  function rocks(T, R0, seed) { const R = Object.assign({ x: 0, side: -1, long: 30, near: 6, deep: 36, tall: 42, scale: 3, inset: 1.2 }, R0), s = R.scale, o = -R.side, zf = T.line(R.x) + R.side * R.near, zref = zf - o * 2 * s, M = node ? require('../029-rocks/mass.js') : root.Mass;
    const toW = (p) => [R.x + s * p[0], s * p[1], zref + o * s * p[2]], g = (x, y, z) => { const wx = R.x + s * x, wy = s * y, wz = zref + o * s * z; return -Math.min(T.rockAt(wx, wy, wz), T.cuts(wx, wz)[2] - wy) / s; };
    const near = (x, y, z) => { const h = 0.04; for (let it = 0; it < 8; it++) { const v = g(x, y, z); if (Math.abs(v) < 0.005) break; const dx = (g(x + h, y, z) - v) / h, dy = (g(x, y + h, z) - v) / h, dz = (g(x, y, z + h) - v) / h, m = dx * dx + dy * dy + dz * dz; if (m < 1e-9) break; const st = Math.max(-1, Math.min(1, v / Math.sqrt(m))) / Math.sqrt(m); x -= dx * st; y -= dy * st; z -= dz * st; } return [x, Math.max(0, y), z]; };
    const env = { P: { H: R.tall / s - 1.2, deep: R.deep / s - 2 }, g, rock: (x, y, z) => g(x, y, z) < 0, near, ymax: R.tall / s - 1.2, zmax: 0.5, field: true, held: (c, fs) => { const w = toW(c); return w[1] < T.cuts(w[0], w[2])[1] + 0.5 || fs.some((f) => f.nb === -2 || f.nb === -3 || f.nb === -4); } };
    const t0 = Date.now(), B = M.Build(Object.assign({ W: R.long / (2 * s), under: { env } }, R.mass || {}), seed), pos = [], nrm = [], col = [], idx = []; let nv = 0;
    // a face wholly under the earth is not drawn
    const under = (w) => { const i = Math.floor((w[0] + T.P.L) / T.d), k = Math.floor((w[2] + T.P.L) / T.d); if (i < 0 || i >= T.nx || k < 0 || k >= T.nz) return false; const t = T.siteAt(i * T.nz + k, w[1]); return t >= 0 && w[1] < T.F[t] + T.H[t] - 0.4; };
    let buried = 0; for (const { b, g: f } of B.shown) { if (f.nb === -3 || f.nb === -4) continue; if (f.pts.every((p) => under(toW(p)))) { buried += f.pts.length - 2; continue; } const v = b.tone, v0 = nv, n = [f.n[0], f.n[1], o * f.n[2]]; for (const p of f.pts) { const w = toW(p); pos.push(w[0], w[1], w[2]); nrm.push(n[0], n[1], n[2]); col.push(0.37 * v, 0.385 * v, 0.42 * v); nv++; } for (let i = 1; i < f.pts.length - 1; i++) if (o > 0) idx.push(v0, v0 + i, v0 + i + 1); else idx.push(v0, v0 + i + 1, v0 + i); }
    const box = [R.x - R.long / 2, R.x + R.long / 2, Math.min(zf, zf + R.side * R.deep), Math.max(zf, zf + R.side * R.deep), R.tall];
    return { R, box, mesh: { name: 'rocks', pos: new Float32Array(pos), nrm: new Float32Array(nrm), col: new Float32Array(col), idx: new Uint32Array(idx) }, stat: { centres: B.stat.centres, standing: B.stat.standing, fellBy: B.stat.fellBy, held: B.stat.hill, splits: B.stat.splits, tris: idx.length / 3, buried, line: +T.line(R.x).toFixed(1), ms: Date.now() - t0 } }; }

  function scene(o) { const T = Build(o.terrain === true ? {} : o.terrain, o.seed || 1), m = mesh(T), L = T.P.L, meshes = [m], rk = []; T.stat.tris = m.idx.length / 3;
    for (const R0 of o.rocks ? (Array.isArray(o.rocks) ? o.rocks : [o.rocks]) : []) { const K = rocks(T, R0, o.seed || 1), b = K.box, e = 0.5; meshes.push(K.mesh); rk.push(K.stat);
      // inside the window the land's own smooth rock is drawn back by `inset` and darkened: it is what shows behind the bodies wherever a gap goes right through
      for (let v = 0; v < m.mat.length; v++) { if (m.mat[v]) continue; const q = v * 3, x = m.pos[q], y = m.pos[q + 1], z = m.pos[q + 2]; if (x < b[0] + e || x > b[1] - e || z < b[2] + e || z > b[3] - e || y > b[4] - e) continue; m.pos[q] -= K.R.inset * m.nrm[q]; m.pos[q + 1] -= K.R.inset * m.nrm[q + 1]; m.pos[q + 2] -= K.R.inset * m.nrm[q + 2]; m.col[q] = 0.1; m.col[q + 1] = 0.105; m.col[q + 2] = 0.12; } }
    if (rk.length) T.stat.rocks = rk;
    return { stage: { xmin: -L, xmax: L, zmin: -L, zmax: L, Show: () => 0 }, terrain: T.stat, meshes, ymin: 0, ymax: T.P.top * 0.8, span: 0.5 * Math.hypot(2 * L, T.P.top, 2 * L) + 2, look: [0, 0, 0], noGround: true, boulders: { L: [], worst: () => 0, passes: 0 } }; }

  const api = { Build, mesh, rocks, scene };
  if (node) module.exports = api; else root.Terrain = api;
})(typeof self !== 'undefined' ? self : this);
