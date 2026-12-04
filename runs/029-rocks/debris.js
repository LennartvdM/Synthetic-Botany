// DEBRIS. The small stones that lie about a cliff, and why each lies where it does.
// (Nothing is strewn. Every stone is let go somewhere on the face and ends where it can no longer get lower.)
//
//   WHERE A STONE COMES FROM. Off the standing rock, anywhere the bare face is too steep for a stone to lie on it
//     (steeper than `rest`) and the weather can get at it: from there the way is clear straight out to the front, or
//     straight up, or between the two. Every such place alike. So a tall wall and the lip of a roof give many; a flat
//     top or a shelf gives none of its own, and neither does a hollow shut in behind the rock.
//   WHAT IT DOES. It drops straight down until something is under it: the ground, rock, or a stone that already lies
//     there. Then it looks one stone's width to every side. If from one of those places it would end lower than `rest`
//     allows (it drops again from there), it goes to the one that takes it lowest, and looks again. Where no side is
//     low enough, it stays. That is all: a heap can stand no steeper than `rest`, because a stone on a steeper one rolls on.
//   HOW MANY. `n` stones come off (a place with no room for one, or shut in, gives none and is not counted).
//   SIZES. Many small and few large (`size`, `alpha`).
//   A STONE'S OWN FORM. A block with the rock's grain, broken a few times (`breaks`: each break takes off one side of
//     it, `bite` of the way out from its middle to its corner). It lies on its broad side, turned any way round.
//   Stones give way to the rock and to each other as balls a little smaller than themselves (`pack`), so two that lie
//     together share a little of their room, and none passes through anything.
//   LOOKING. Each stone knows whether it lies on the floor (the ground, or stones that lie on the ground) or on the
//     rock. The page leaves out the ones on the floor unless asked (`debrisFloor` on a scene), so that what has
//     gathered on the rock itself is easy to see. That is a way of looking: the stones on the floor are still there.
// Works on a cliff built `under` a fold layer (there the rock's own measure is the world's).
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const G = node ? require('./geology.js') : root.Geology;
  const { rng } = G, rad = Math.PI / 180;
  const DEF = { n: 3000, size: [0.03, 0.22], alpha: 2.2, rest: 38, pack: 0.7, flat: 0.7, breaks: 8, bite: [0.35, 0.8], moves: 300 };

  function Build(B, spec, seed) { const P = Object.assign({}, DEF, spec || {}), q = rng(seed * 577 + 13), M = B.P, W = M.W, cut = (node ? require('./mass.js') : root.Mass).cut;
    const t0 = Date.now(), tanR = Math.tan(P.rest * rad), cosR = Math.cos(P.rest * rad);
    // the standing rock, each body as its walls, looked up through a coarse grid
    const rocks = B.live.filter((b) => !b.fell).map((b) => { const pl = []; let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const g of b.faces) { pl.push(g.n[0], g.n[1], g.n[2], g.n[0] * g.pts[0][0] + g.n[1] * g.pts[0][1] + g.n[2] * g.pts[0][2]); for (const p of g.pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; } } return { pl, lo, hi }; });
    const gh = 0.5, rm = P.size[1], g0 = [0, 1, 2].map((i) => Math.min(...rocks.map((r) => r.lo[i])) - rm - gh), gn = [0, 1, 2].map((i) => Math.ceil((Math.max(...rocks.map((r) => r.hi[i])) + rm + gh - g0[i]) / gh) + 1), bins = new Map(), cell = (i, j, k) => (k * gn[1] + j) * gn[0] + i;
    for (const r of rocks) { const a = [0, 1, 2].map((i) => Math.floor((r.lo[i] - rm - g0[i]) / gh)), b = [0, 1, 2].map((i) => Math.floor((r.hi[i] + rm - g0[i]) / gh)); for (let i = a[0]; i <= b[0]; i++) for (let j = a[1]; j <= b[1]; j++) for (let k = a[2]; k <= b[2]; k++) { const c = cell(i, j, k); if (!bins.has(c)) bins.set(c, []); bins.get(c).push(r); } }
    const inRock = (x, y, z, r) => { const i = Math.floor((x - g0[0]) / gh), j = Math.floor((y - g0[1]) / gh), k = Math.floor((z - g0[2]) / gh); if (i < 0 || j < 0 || k < 0 || i >= gn[0] || j >= gn[1] || k >= gn[2]) return false; const L = bins.get(cell(i, j, k)); if (!L) return false;
      for (const o of L) { const pl = o.pl; let out = false; for (let i = 0; i < pl.length; i += 4) if (pl[i] * x + pl[i + 1] * y + pl[i + 2] * z - pl[i + 3] >= r) { out = true; break; } if (!out) return true; } return false; };
    // the stones that already lie, looked up the same way
    const sh = 2 * P.pack * P.size[1], lying = new Map(), S = [], key = (i, j, k) => i * 73856093 ^ j * 19349663 ^ k * 83492791;
    const onStone = (x, y, z, r) => { const i0 = Math.floor(x / sh), j0 = Math.floor(y / sh), k0 = Math.floor(z / sh); for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) for (let k = k0 - 1; k <= k0 + 1; k++) { const L = lying.get(key(i, j, k)); if (!L) continue; for (const s of L) { const d = r + s[3], dx = x - s[0], dy = y - s[1], dz = z - s[2]; if (dx * dx + dy * dy + dz * dz < d * d) return true; } } return false; };
    // is there room for a ball `r` here: above the ground and the hill's top, between the cliff's two ends, clear of rock and of stones
    const free = (x, y, z, r) => y - r >= (z - r < M.hill ? M.H : 0) && Math.abs(x) + r <= W && !inRock(x, y, z, r) && !onStone(x, y, z, r);
    const drop = (x, y, z, r) => { const h = 0.5 * r; while (free(x, y - h, z, r)) y -= h; return y; };
    // can the weather get at a place: a clear way out to the front, or up, or between the two
    const top = Math.max(...rocks.map((r) => r.hi[1])), fro = Math.max(...rocks.map((r) => r.hi[2])), ways = [[0, 1], [1, 0], [0.7071, 0.7071]];
    const bare = (x, y, z) => { for (const [dy, dz] of ways) { let ok = true; for (let t = 0.15; ok; t += 0.15) { const yy = y + dy * t, zz = z + dz * t; if (yy > top || zz > fro) break; if (inRock(x, yy, zz, 0) || (zz < M.hill && yy < M.H)) ok = false; } if (ok) return true; } return false; };
    // the bare faces too steep to hold a stone, by area
    const src = [], cum = []; let area = 0; for (const { b, g } of B.shown) { if (!g.open || g.nb === -3 || g.nb === -4 || g.n[1] >= cosR) continue; area += g.area; src.push(g); cum.push(area); }
    const stat = { stones: 0, onFloor: 0, noRoom: 0, shutIn: 0, steep: +area.toFixed(1) };
    for (let s = 0, tries = 0; s < P.n && tries < 8 * P.n && src.length; tries++) { const u = q(), r0 = P.size[0] * Math.pow(1 - u * (1 - Math.pow(P.size[0] / P.size[1], P.alpha)), -1 / P.alpha), r = P.pack * r0;
      let lo = 0, hi = src.length - 1; const t = q() * area; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < t) lo = m + 1; else hi = m; } const g = src[lo], pts = g.pts;
      // a place on that face (a fan of triangles from its first corner, each by its area)
      let x, y, z; { const tr = []; let ta = 0; for (let i = 1; i < pts.length - 1; i++) { const a = pts[0], b = pts[i], c = pts[i + 1], e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; ta += Math.hypot(e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]); tr.push(ta); }
        const tt = q() * ta; let i = 0; while (tr[i] < tt) i++; let a = q(), b = q(); if (a + b > 1) { a = 1 - a; b = 1 - b; } const A = pts[0], Bp = pts[i + 1], C = pts[i + 2]; x = A[0] + a * (Bp[0] - A[0]) + b * (C[0] - A[0]); y = A[1] + a * (Bp[1] - A[1]) + b * (C[1] - A[1]); z = A[2] + a * (Bp[2] - A[2]) + b * (C[2] - A[2]); }
      let ok = false; for (let k = 0; k < 8 && !ok; k++) { const d = r * (1.05 + 0.5 * k); if (free(x + g.n[0] * d, y + g.n[1] * d, z + g.n[2] * d, r)) { x += g.n[0] * d; y += g.n[1] * d; z += g.n[2] * d; ok = true; } }
      if (!ok) { stat.noRoom++; continue; } if (!bare(x, y, z)) { stat.shutIn++; continue; } s++;
      y = drop(x, y, z, r); const st = 2 * r, a0 = q() * 6.283;
      for (let m = 0; m < P.moves; m++) { let best = -1, by = y - st * tanR, bx = 0, bz = 0; for (let k = 0; k < 8; k++) { const a = a0 + k * 0.7854, nx = x + st * Math.cos(a), nz = z + st * Math.sin(a); if (!free(nx, y, nz, r) || !free((x + nx) / 2, y, (z + nz) / 2, r)) continue; const ny = drop(nx, y, nz, r); if (ny <= by) { by = ny - 1e-6; best = k; bx = nx; bz = nz; } }
        if (best < 0) break; x = bx; z = bz; y = by + 1e-6; }
      // what it lies on: the floor, the rock, or (if neither is under it) whatever the nearest stone under it lies on
      let fl = y - 1.5 * r < (z - r < M.hill ? M.H : 0); if (!fl && !inRock(x, y - 0.5 * r, z, r)) { let bd = 1e9; const i0 = Math.floor(x / sh), j0 = Math.floor(y / sh), k0 = Math.floor(z / sh); for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) for (let k = k0 - 1; k <= k0 + 1; k++) for (const o of lying.get(key(i, j, k)) || []) { if (o[1] >= y) continue; const d = Math.hypot(x - o[0], y - o[1], z - o[2]) - o[3]; if (d < bd) { bd = d; fl = o.floor; } } }
      const e = [x, y, z, r, r0, q() * 6.283, (q() - 0.5) * 0.4, q() * 6.283, 0.92 + 0.22 * q(), s]; e.floor = fl; if (fl) stat.onFloor++; S.push(e); const kk = key(Math.floor(x / sh), Math.floor(y / sh), Math.floor(z / sh)); if (!lying.has(kk)) lying.set(kk, []); lying.get(kk).push(e); }
    stat.stones = S.length; stat.ms = Date.now() - t0;
    // each stone's form: a block in the rock's grain, broken `breaks` times, laid on its broad side
    // (`keep`: which stones to draw. A way of looking, not a rule: all of them lie there whether drawn or not.)
    const mesh = (keep) => { const pos = [], nrm = [], col = [], idx = []; let nv = 0;
    for (const e of S) { if (keep && !keep(e)) continue; const r0 = e[4], hx = r0, hy = P.flat * r0, hz = 0.85 * r0, C = (a, b, c) => [(2 * a - 1) * hx, (2 * b - 1) * hy, (2 * c - 1) * hz], qs = rng(seed * 9173 + e[9] * 31 + 5);
      let f = [{ pts: [C(0, 0, 1), C(1, 0, 1), C(1, 1, 1), C(0, 1, 1)] }, { pts: [C(0, 0, 0), C(1, 0, 0), C(1, 1, 0), C(0, 1, 0)] }, { pts: [C(0, 0, 0), C(0, 1, 0), C(0, 1, 1), C(0, 0, 1)] }, { pts: [C(1, 0, 0), C(1, 1, 0), C(1, 1, 1), C(1, 0, 1)] }, { pts: [C(0, 1, 0), C(1, 1, 0), C(1, 1, 1), C(0, 1, 1)] }, { pts: [C(0, 0, 0), C(1, 0, 0), C(1, 0, 1), C(0, 0, 1)] }];
      for (let k = 0; k < P.breaks; k++) { const zz = 2 * qs() - 1, a = qs() * 6.283, s = Math.sqrt(1 - zz * zz), n = [s * Math.cos(a), zz, s * Math.sin(a)], sup = Math.abs(n[0]) * hx + Math.abs(n[1]) * hy + Math.abs(n[2]) * hz, f2 = cut(f, n, sup * (P.bite[0] + (P.bite[1] - P.bite[0]) * qs()), -1); if (f2.length >= 4) f = f2; }
      const cy = Math.cos(e[5]), sy = Math.sin(e[5]), ct = Math.cos(e[6]), stt = Math.sin(e[6]), ca = Math.cos(e[7]), sa = Math.sin(e[7]), tone = [0.37 * e[8], 0.385 * e[8], 0.42 * e[8]];
      // turned about its own upright, then tipped a little about a level line, then set down
      const turn = (p) => { const x1 = cy * p[0] + sy * p[2], z1 = -sy * p[0] + cy * p[2], y1 = p[1], u = ca * x1 + sa * z1, v = -sa * x1 + ca * z1, y2 = ct * y1 - stt * v, v2 = stt * y1 + ct * v; return [ca * u - sa * v2, y2, sa * u + ca * v2]; };
      let low = 1e9; const F = f.map((g) => { const p = g.pts.map(turn); for (const w of p) if (w[1] < low) low = w[1]; return p; }), up = -e[3] - low;
      for (const p of F) { let n = [0, 0, 0], c = [0, 0, 0]; for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length]; n[0] += (u[1] - v[1]) * (u[2] + v[2]); n[1] += (u[2] - v[2]) * (u[0] + v[0]); n[2] += (u[0] - v[0]) * (u[1] + v[1]); c[0] += u[0]; c[1] += u[1]; c[2] += u[2]; }
        const l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-12) continue; n = n.map((v) => v / l); if (n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0) { n = n.map((v) => -v); p.reverse(); } const v0 = nv;
        for (const w of p) { pos.push(e[0] + w[0], e[1] + up + w[1], e[2] + w[2]); nrm.push(n[0], n[1], n[2]); col.push(tone[0], tone[1], tone[2]); nv++; } for (let i = 1; i < p.length - 1; i++) idx.push(v0, v0 + i, v0 + i + 1); } }
    return { name: 'debris', pos: new Float32Array(pos), nrm: new Float32Array(nrm), col: new Float32Array(col), idx: new Uint32Array(idx) }; };
    return { P, stones: S, stat, mesh }; }

  const api = { Build };
  if (node) module.exports = api; else root.Debris = api;
})(typeof self !== 'undefined' ? self : this);
