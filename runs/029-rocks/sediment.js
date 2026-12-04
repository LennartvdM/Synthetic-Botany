// SEDIMENT. What comes off a cliff and gathers on it, as a deposit: first where it lies and how deep, then what it is
// made of. (It takes the place of the loose stones of debris.js, which lay on the rock like garnish: each one a
// separate thing with no weight, balancing in stacks. Here nothing balances. The deposit is a filled body of ground,
// and its stones are the pieces that body is divided into, as the cliff's rocks are the pieces of the cliff.)
//
//   WHERE IT COMES FROM. Off the standing rock, anywhere the bare face is too steep to hold it (steeper than `rest`)
//     and the weather can get at it (from there the way is clear straight out to the front, or straight up, or between
//     the two). Every such place alike. `amount` of it comes off in all.
//   WHERE IT SETTLES. Each little of it drops to whatever is under it, the ground, rock, or what has already settled,
//     and goes on to the side for as long as the surface beside it lies lower than `rest` allows. So it fills from the
//     bottom: a crack is filled before anything lies beside it, a shelf carries a bank against its back wall, and no
//     surface of it stands steeper than `rest`. What a place cannot hold runs over to the next place down.
//     (Kept as depths over a level grid, `grid` wide; under an overhang a square has more than one floor, each with
//     its own depth. A square is open at a height if it is open there at its middle or `wide` of the way out to any
//     corner, so a cleft narrower than a square is still a way down and not a row of pits. `unit`: how much depth
//     one little adds.)
//   WHAT IT IS MADE OF. The same division the cliff is made of, finer. Centres are set through the deposit and through
//     the air just over it, many small and few large (`size`, `alpha`, `fill`, `apart`), largest first, and a centre
//     is only set where its piece would lie wholly in the deposit or wholly out of it (`fit` of its size to every
//     side): large pieces only where the deposit is deep. Every centre takes the room nearer to it than to any other
//     (by size). The pieces whose centres are in the deposit are its stones; the ones in the air are left out, so the
//     top of the deposit is the walls the stones had against them. Stones are flatter than wide (`flat`), or take the
//     cliff's own grain (`grain: 'cliff'`).
//   AGAINST THE ROCK. A stone that would reach into a rock is cut off flat at the face of that rock that lies between
//     the two (let `sink` of its size into it). It lies on the rock with a whole side, not on a corner.
//   NOT ALONE. A stone with no other stone against it is left out (`strays`): one stone on a face is not a deposit.
//   BETWEEN STONES. As in the cliff: where the wall between two stones comes to the surface it opens as a wedge, up to
//     `gape` degrees, `bite` of the way down.
//   LOOKING. The pile on the ground is not drawn unless asked (`floor`, or `sedimentFloor` on a scene), so that what
//     has gathered on the rock is easy to see. With it goes what lies on rock lower than the top of that pile within
//     `near` of it: a foot of rock the pile has buried. That is a way of looking: it all settled the same, and what
//     is drawn beside it is cut against it. (Asking for it sets more centres, so the stones on the rock are then
//     divided differently, though they lie in the same places.)
// Works on a cliff built `under` a fold layer (there the rock's own measure is the world's).
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const G = node ? require('./geology.js') : root.Geology;
  const { rng } = G, rad = Math.PI / 180, PI = Math.PI;
  const DEF = { amount: 6, rest: 38, grid: 0.06, wide: 0.7, unit: 0.02, near: 0.3, parcel: 4, moves: 600, size: [0.03, 0.22], alpha: 2.2, fill: 0.9, apart: 0.8, fit: 0.7, flat: 0.6, grain: 'flat', air: 1.5, box: 2, sink: 0.15, gape: 22, bite: [0.35, 0.8], strays: false, floor: false };
  const k3 = Math.sqrt(1 / 3), DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [k3, k3, k3], [k3, k3, -k3], [k3, -k3, k3], [k3, -k3, -k3], [-k3, k3, k3], [-k3, k3, -k3], [-k3, -k3, k3], [-k3, -k3, -k3]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  // a solid's faces with their areas and outward normals
  const finish = (raw) => { let c = [0, 0, 0], m = 0; for (const g of raw) for (const p of g.pts) { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; m++; } c = c.map((v) => v / m); const faces = [];
    for (const g of raw) { const p = g.pts; let n = [0, 0, 0]; for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length]; n[0] += (u[1] - v[1]) * (u[2] + v[2]); n[1] += (u[2] - v[2]) * (u[0] + v[0]); n[2] += (u[0] - v[0]) * (u[1] + v[1]); }
      const l = Math.hypot(n[0], n[1], n[2]); if (l < 2e-9) continue; n = n.map((v) => v / l); let pts = p; if (dot(n, sub(p[0], c)) < 0) { n = n.map((v) => -v); pts = p.slice().reverse(); } faces.push({ pts, nb: g.nb, n, area: l / 2 }); } return { faces, c }; };

  function Build(B, spec, seed) { const P = Object.assign({}, DEF, spec || {}), q = rng(seed * 577 + 13), M = B.P, W = M.W, cut = (node ? require('./mass.js') : root.Mass).cut;
    const t0 = Date.now(), tanR = Math.tan(P.rest * rad), cosR = Math.cos(P.rest * rad), d = P.grid, rmax = P.size[1], ground = (z) => (z < M.hill ? M.H : 0);
    // the standing rock, each body as its walls, looked up through a coarse grid
    const rocks = B.live.filter((b) => !b.fell).map((b) => { const pl = []; let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const g of b.faces) { pl.push(g.n[0], g.n[1], g.n[2], g.n[0] * g.pts[0][0] + g.n[1] * g.pts[0][1] + g.n[2] * g.pts[0][2]); for (const p of g.pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; } } return { pl, lo, hi }; });
    const gh = 0.5, rm = 0.8, g0 = [0, 1, 2].map((i) => Math.min(...rocks.map((r) => r.lo[i])) - rm - gh), gn = [0, 1, 2].map((i) => Math.ceil((Math.max(...rocks.map((r) => r.hi[i])) + rm + gh - g0[i]) / gh) + 1), bins = new Map(), cell = (i, j, k) => (k * gn[1] + j) * gn[0] + i;
    for (const r of rocks) { const a = [0, 1, 2].map((i) => Math.floor((r.lo[i] - rm - g0[i]) / gh)), b = [0, 1, 2].map((i) => Math.floor((r.hi[i] + rm - g0[i]) / gh)); for (let i = a[0]; i <= b[0]; i++) for (let j = a[1]; j <= b[1]; j++) for (let k = a[2]; k <= b[2]; k++) { const c = cell(i, j, k); if (!bins.has(c)) bins.set(c, []); bins.get(c).push(r); } }
    const nearRocks = (x, y, z) => { const i = Math.floor((x - g0[0]) / gh), j = Math.floor((y - g0[1]) / gh), k = Math.floor((z - g0[2]) / gh); if (i < 0 || j < 0 || k < 0 || i >= gn[0] || j >= gn[1] || k >= gn[2]) return null; return bins.get(cell(i, j, k)) || null; };
    const inRock = (x, y, z) => { const L = nearRocks(x, y, z); if (!L) return false; for (const o of L) { if (x < o.lo[0] || x > o.hi[0] || y < o.lo[1] || y > o.hi[1] || z < o.lo[2] || z > o.hi[2]) continue; const pl = o.pl; let out = false; for (let i = 0; i < pl.length; i += 4) if (pl[i] * x + pl[i + 1] * y + pl[i + 2] * z > pl[i + 3]) { out = true; break; } if (!out) return true; } return false; };
    // can the weather get at a place: a clear way out to the front, or up, or between the two
    const top = Math.max(...rocks.map((r) => r.hi[1])), fro = Math.max(...rocks.map((r) => r.hi[2])), ways = [[0, 1], [1, 0], [0.7071, 0.7071]];
    const bare = (x, y, z) => { for (const [dy, dz] of ways) { let ok = true; for (let t = 0.15; ok; t += 0.15) { const yy = y + dy * t, zz = z + dz * t; if (yy > top || zz > fro) break; if (inRock(x, yy, zz) || (zz < M.hill && yy < M.H)) ok = false; } if (ok) return true; } return false; };

    // THE FLOORS. Over every square of a level grid, what is rock and what is open, going up: each open stretch has a
    // floor `F` (the top of the rock or ground under it) and a roof `C` (the underside of the rock over it, if any).
    const zA = M.hill - 1.5, zB = fro + 2.5, nx = Math.ceil(2 * W / d), nz = Math.ceil((zB - zA) / d), clr = 2 * P.unit, cs = new Int32Array(nx * nz + 1), Fa = [], Ca = [], La = [], sc = [];
    { const bw = 0.5, bx = Math.ceil(2 * W / bw) + 1, bz = Math.ceil((zB - zA) / bw) + 1, b2 = new Array(bx * bz); for (const r of rocks) for (let i = Math.max(0, Math.floor((r.lo[0] + W) / bw)); i <= Math.min(bx - 1, Math.floor((r.hi[0] + W) / bw)); i++) for (let k = Math.max(0, Math.floor((r.lo[2] - zA) / bw)); k <= Math.min(bz - 1, Math.floor((r.hi[2] - zA) / bw)); k++) (b2[k * bx + i] || (b2[k * bx + i] = [])).push(r);
      const upright = (x, z, gr) => { const iv = [[-1e9, gr]]; for (const o of b2[Math.min(bz - 1, Math.max(0, Math.floor((z - zA) / bw))) * bx + Math.min(bx - 1, Math.max(0, Math.floor((x + W) / bw)))] || []) { if (x < o.lo[0] || x > o.hi[0] || z < o.lo[2] || z > o.hi[2]) continue; const pl = o.pl; let a = -1e9, b = 1e9, ok = true; for (let j = 0; j < pl.length && ok; j += 4) { const e = pl[j + 3] - pl[j] * x - pl[j + 2] * z, ny = pl[j + 1]; if (Math.abs(ny) < 1e-9) { if (e < 0) ok = false; } else if (ny > 0) b = Math.min(b, e / ny); else a = Math.max(a, e / ny); } if (ok && b > a + 1e-6) iv.push([a, b]); }
        iv.sort((p, r) => p[0] - r[0]); const L = []; let cur = iv[0].slice(); for (let j = 1; j < iv.length; j++) { if (iv[j][0] <= cur[1] + clr) cur[1] = Math.max(cur[1], iv[j][1]); else { L.push(cur); cur = iv[j].slice(); } } L.push(cur); return L; };
      const both = (A, Bv) => { const L = []; let a = 0, b = 0; while (a < A.length && b < Bv.length) { const l = Math.max(A[a][0], Bv[b][0]), h = Math.min(A[a][1], Bv[b][1]); if (h > l + 1e-6) L.push([l, h]); if (A[a][1] < Bv[b][1]) a++; else b++; } return L; };
      for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { const x = -W + (i + 0.5) * d, z = zA + (k + 0.5) * d, gr = ground(z), e = P.wide * d / 2; let L = upright(x, z, gr); if (e > 0) for (const [a, b] of [[-e, -e], [e, -e], [-e, e], [e, e]]) L = both(L, upright(x + a, z + b, gr));
        for (let j = 0; j < L.length; j++) { Fa.push(L[j][1]); Ca.push(j + 1 < L.length ? L[j + 1][0] : 1e9); La.push(j === 0 && L[0][1] <= gr + 1e-6 ? 1 : 0); sc.push(k * nx + i); } cs[k * nx + i + 1] = Fa.length; } }
    const F = Float64Array.from(Fa), C = Float64Array.from(Ca), FL = Uint8Array.from(La), H = new Float64Array(F.length), NS = F.length;
    const siteOf = (c, y) => { let t = cs[c]; const te = cs[c + 1] - 1; while (t < te && y >= C[t]) t++; return t; };   // the open stretch a height belongs to (with the rock under it)

    // SETTLING. A little at a time: onto the floor under where it came off, then on to whichever side lies lowest, for as long as that is lower than `rest` allows.
    const NB = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]], ND = [d, d, d, d, d * Math.SQRT2, d * Math.SQRT2, d * Math.SQRT2, d * Math.SQRT2], un = P.unit;
    const stat = { came: 0, onRock: 0, onFloor: 0, noRoom: 0, shutIn: 0 }; let gone = 0;
    const settle = (i, k, s) => { for (let m = 0; m < P.moves; m++) { const si = F[s] + H[s], o = (q() * 8) | 0; let best = -2, bs = tanR, bi = 0, bk = 0;
        for (let e = 0; e < 8; e++) { const a = (e + o) & 7, i2 = i + NB[a][0], k2 = k + NB[a][1]; if (i2 < 0 || i2 >= nx) continue;
          if (k2 < 0 || k2 >= nz) { const sl = (si - (k2 < 0 ? M.H : 0)) / ND[a]; if (sl > bs) { bs = sl; best = -1; } continue; }   // off the edge of what is kept: the ground goes on there
          const t = siteOf(k2 * nx + i2, si + 0.5 * un), st = F[t] + H[t]; if (C[t] - Math.max(si, st) < un) continue; const sl = (si - st) / ND[a]; if (sl > bs) { bs = sl; best = t; bi = i2; bk = k2; } }
        if (best === -1) { gone++; return; } if (best === -2) { if (C[s] - si >= un) H[s] += un; else stat.noRoom++; return; } s = best; i = bi; k = bk; }
      if (C[s] - F[s] - H[s] >= un) H[s] += un; };
    // the bare faces too steep to hold anything, by area
    const src = [], cum = []; let area = 0; for (const { g } of B.shown) { if (!g.open || g.nb === -3 || g.nb === -4 || g.n[1] >= cosR) continue; area += g.area; src.push(g); cum.push(area); }
    const parcels = Math.round(P.amount / (d * d * un * P.parcel));
    for (let s = 0, tries = 0; s < parcels && tries < 8 * parcels && src.length; tries++) { let lo = 0, hi = src.length - 1; const t = q() * area; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < t) lo = m + 1; else hi = m; } const g = src[lo], pts = g.pts;
      let x, y, z; { const tr = []; let ta = 0; for (let i = 1; i < pts.length - 1; i++) { const A = pts[0], Bp = pts[i], Cp = pts[i + 1], e1 = sub(Bp, A), e2 = sub(Cp, A); ta += Math.hypot(e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]); tr.push(ta); }
        const tt = q() * ta; let i = 0; while (tr[i] < tt) i++; let c1 = q(), c2 = q(); if (c1 + c2 > 1) { c1 = 1 - c1; c2 = 1 - c2; } const A = pts[0], Bp = pts[i + 1], Cp = pts[i + 2]; x = A[0] + c1 * (Bp[0] - A[0]) + c2 * (Cp[0] - A[0]); y = A[1] + c1 * (Bp[1] - A[1]) + c2 * (Cp[1] - A[1]); z = A[2] + c1 * (Bp[2] - A[2]) + c2 * (Cp[2] - A[2]); }
      let ok = false, ci = 0, ck = 0, st = 0; for (let k = 1; k <= 4 && !ok; k++) { const e = d * k, px = x + g.n[0] * e, py = y + g.n[1] * e, pz = z + g.n[2] * e; ci = Math.floor((px + W) / d); ck = Math.floor((pz - zA) / d); if (ci < 0 || ci >= nx || ck < 0 || ck >= nz || inRock(px, py, pz)) continue; st = siteOf(ck * nx + ci, py); if (py < F[st] + H[st]) continue; x = px; y = py; z = pz; ok = true; }
      if (!ok) { stat.noRoom++; continue; } if (!bare(x, y, z)) { stat.shutIn++; continue; } s++; stat.came++; for (let u = 0; u < P.parcel; u++) settle(ci, ck, st); }
    { let vr = 0, vf = 0; for (let s = 0; s < NS; s++) if (FL[s]) vf += H[s]; else vr += H[s]; stat.onRock = +(vr * d * d).toFixed(2); stat.onFloor = +((vf + gone * un) * d * d).toFixed(2); stat.came = +(stat.came * P.parcel * un * d * d).toFixed(2); stat.steep = +area.toFixed(1); }
    // THE FLOOR'S PILE: what settled on the ground, and with it what settled on rock that lies lower than the top of the pile on the ground within `near` of it (a foot of rock the pile has buried).
    const PF = new Uint8Array(NS); { const nc = Math.ceil(P.near / d), top = new Float64Array(nx * nz).fill(-1e9); for (let s = 0; s < NS; s++) if (FL[s] && H[s] >= un) { PF[s] = 1; const c = sc[s], i = c % nx, k = (c - i) / nx, tp = F[s] + H[s]; for (let a = -nc; a <= nc; a++) for (let b = -nc; b <= nc; b++) { const i2 = i + a, k2 = k + b; if (i2 < 0 || i2 >= nx || k2 < 0 || k2 >= nz || a * a + b * b > nc * nc) continue; if (tp > top[k2 * nx + i2]) top[k2 * nx + i2] = tp; } }
      for (let s = 0; s < NS; s++) if (!FL[s] && H[s] >= un && F[s] < top[sc[s]] && s === cs[sc[s]]) PF[s] = 1; }
    const tSettle = Date.now() - t0;

    // what is at a place, by the grid: 1 open air, 2 sediment whose floor is rock, 3 sediment whose floor is the ground, 4 rock or ground
    const cls = (x, y, z) => { const i = Math.floor((x + W) / d), k = Math.floor((z - zA) / d); if (i < 0 || i >= nx || k < 0 || k >= nz) return y > ground(z) ? 1 : 4; const t = siteOf(k * nx + i, y); if (y > F[t] + H[t]) return 1; if (H[t] < un) return 4; return PF[t] ? 3 : 2; };
    // THE CENTRES. Through the sediment that is to be drawn, and through whatever is within `air` large pieces of it.
    const Sg = P.grain === 'cliff' ? [1, M.tall, M.thin] : [1, P.flat, 1], ct = P.grain === 'cliff' ? Math.cos(M.tilt * rad) : 1, sn = P.grain === 'cliff' ? Math.sin(M.tilt * rad) : 0, R = [[ct, -sn, 0], [sn, ct, 0], [0, 0, 1]];
    const toX = (u) => [0, 1, 2].map((i) => R[i][0] * Sg[0] * u[0] + R[i][1] * Sg[1] * u[1] + R[i][2] * Sg[2] * u[2]), toU = (x) => [0, 1, 2].map((j) => (R[0][j] * x[0] + R[1][j] * x[1] + R[2][j] * x[2]) / Sg[j]);
    const mg = P.air * rmax, mc = Math.ceil(mg / d), lo = new Float64Array(NS).fill(1e9), hi = new Float64Array(NS).fill(-1e9), drawn = (s) => H[s] >= un && (P.floor || !PF[s]);
    for (let s = 0; s < NS; s++) { if (!drawn(s)) continue; const c = sc[s], i = c % nx, k = (c - i) / nx, tp = F[s] + H[s]; for (let a = -mc; a <= mc; a++) for (let b = -mc; b <= mc; b++) { if (a * a + b * b > mc * mc) continue; const i2 = i + a, k2 = k + b; if (i2 < 0 || i2 >= nx || k2 < 0 || k2 >= nz) continue; const t = siteOf(k2 * nx + i2, tp); if (F[s] - mg < lo[t]) lo[t] = F[s] - mg; if (tp + mg > hi[t]) hi[t] = tp + mg; } }
    const rs = [], wc = [], ws = []; let vol = 0; for (let s = 0; s < NS; s++) { if (hi[s] < lo[s]) continue; lo[s] = Math.max(lo[s], F[s]); hi[s] = Math.min(hi[s], C[s]); if (hi[s] <= lo[s]) continue; vol += hi[s] - lo[s]; wc.push(vol); ws.push(s); }
    const volU = vol * d * d / (Sg[0] * Sg[1] * Sg[2]), k0 = Math.pow(P.size[0] / rmax, P.alpha); for (let v = 0; v < P.fill * volU;) { const r = P.size[0] * Math.pow(1 - q() * (1 - k0), -1 / P.alpha); rs.push(r); v += 4 / 3 * PI * r * r * r; } rs.sort((a, b) => b - a);
    const hb = 0.25, hash = new Map(), hk = (i, j, k) => (i + 4096) + (j + 4096) * 8192 + (k + 4096) * 67108864, seeds = []; let failed = 0;
    const clear = (u, r) => { const i0 = Math.floor(u[0] / hb), j0 = Math.floor(u[1] / hb), k0 = Math.floor(u[2] / hb); for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) for (let k = k0 - 1; k <= k0 + 1; k++) { const L = hash.get(hk(i, j, k)); if (!L) continue; for (const s of L) { const m = P.apart * s.r + 0.3 * r, a = u[0] - s.u[0], b = u[1] - s.u[1], c = u[2] - s.u[2]; if (a * a + b * b + c * c < m * m) return false; } } return true; };
    if (ws.length) for (const r of rs) { let ok = false; for (let k = 0; k < 30 && !ok; k++) { let a = 0, b = ws.length - 1; const t = q() * vol; while (a < b) { const m = (a + b) >> 1; if (wc[m] < t) a = m + 1; else b = m; } const s = ws[a], c = sc[s], i = c % nx, kk = (c - i) / nx;
        const x = [-W + (i + q()) * d, lo[s] + q() * (hi[s] - lo[s]), zA + (kk + q()) * d], c0 = cls(x[0], x[1], x[2]); if (c0 === 4 || inRock(x[0], x[1], x[2])) continue; const u = toU(x), h = P.fit * r; let whole = true;
        for (const e of DIRS) { const p = toX([u[0] + e[0] * h, u[1] + e[1] * h, u[2] + e[2] * h]), c1 = cls(p[0], p[1], p[2]); if (c0 === 1 ? (c1 === 2 || c1 === 3) : c1 === 1) { whole = false; break; } } if (!whole || !clear(u, r)) continue;
        ok = true; const sd = { u, x, r, w: r * r, uu: dot(u, u), c: c0, id: seeds.length }; seeds.push(sd); const key = hk(Math.floor(u[0] / hb), Math.floor(u[1] / hb), Math.floor(u[2] / hb)); if (!hash.has(key)) hash.set(key, []); hash.get(key).push(sd); } if (!ok) failed++; }
    const tSeed = Date.now() - t0 - tSettle;

    // THE STONES. Each centre in the drawn sediment takes its room from its neighbours, is cut off at the rock, and opens against the stones beside it.
    const built = (s) => s.c === 2 || (s.c === 3 && P.floor), cells = [], rmaxw = rmax * rmax;
    for (const s of seeds) { if (!built(s)) continue; const L = P.box * s.r, u = s.u, Cn = (a, b, c) => [u[0] + (2 * a - 1) * L, u[1] + (2 * b - 1) * L, u[2] + (2 * c - 1) * L];
      let f = [{ pts: [Cn(0, 0, 1), Cn(1, 0, 1), Cn(1, 1, 1), Cn(0, 1, 1)], nb: -1 }, { pts: [Cn(0, 0, 0), Cn(1, 0, 0), Cn(1, 1, 0), Cn(0, 1, 0)], nb: -1 }, { pts: [Cn(0, 0, 0), Cn(0, 1, 0), Cn(0, 1, 1), Cn(0, 0, 1)], nb: -1 }, { pts: [Cn(1, 0, 0), Cn(1, 1, 0), Cn(1, 1, 1), Cn(1, 0, 1)], nb: -1 }, { pts: [Cn(0, 1, 0), Cn(1, 1, 0), Cn(1, 1, 1), Cn(0, 1, 1)], nb: -1 }, { pts: [Cn(0, 0, 0), Cn(1, 0, 0), Cn(1, 0, 1), Cn(0, 0, 1)], nb: -1 }];
      let rho = L * Math.sqrt(3); const Dm = rho + Math.sqrt(rho * rho + Math.max(0, rmaxw - s.w)), nbn = Math.ceil(Dm / hb), i0 = Math.floor(u[0] / hb), j0 = Math.floor(u[1] / hb), kk0 = Math.floor(u[2] / hb), cand = [];
      for (let i = i0 - nbn; i <= i0 + nbn; i++) for (let j = j0 - nbn; j <= j0 + nbn; j++) for (let k = kk0 - nbn; k <= kk0 + nbn; k++) { const Lh = hash.get(hk(i, j, k)); if (!Lh) continue; for (const t of Lh) { if (t === s) continue; const D2 = (t.u[0] - u[0]) ** 2 + (t.u[1] - u[1]) ** 2 + (t.u[2] - u[2]) ** 2, w = (D2 + s.w - t.w) / (2 * Math.sqrt(D2)); if (w < rho) cand.push([w, t]); } }
      cand.sort((a, b) => a[0] - b[0]);
      for (const [w, t] of cand) { if (w > rho) break; const f2 = cut(f, [2 * (t.u[0] - u[0]), 2 * (t.u[1] - u[1]), 2 * (t.u[2] - u[2])], t.uu - s.uu - t.w + s.w, t.id); if (f2 === f) continue; f = f2; if (f.length < 4) break; rho = 0; for (const g of f) for (const p of g.pts) { const e = Math.hypot(p[0] - u[0], p[1] - u[1], p[2] - u[2]); if (e > rho) rho = e; } }
      if (f.length < 4) continue; f = f.map((g) => ({ pts: g.pts.map(toX), nb: g.nb }));
      // off at the rock: at the face of that rock which lies furthest between the stone's centre and the rock
      const x = s.x, near = nearRocks(x[0], x[1], x[2]) || []; let dead = false;
      for (const o of near) { const pl = o.pl; let bd = -1e9, bj = -1; for (let j = 0; j < pl.length; j += 4) { const e = pl[j] * x[0] + pl[j + 1] * x[1] + pl[j + 2] * x[2] - pl[j + 3]; if (e > bd) { bd = e; bj = j; } } if (bd <= 0) { dead = true; break; }
        let f2 = f; for (let j = 0; j < pl.length && f2.length >= 4; j += 4) f2 = cut(f2, [pl[j], pl[j + 1], pl[j + 2]], pl[j + 3], -9); if (f2.length < 4) continue;
        f = cut(f, [-pl[bj], -pl[bj + 1], -pl[bj + 2]], -(pl[bj + 3] - Math.min(P.sink * s.r, 0.8 * bd)), -7); if (f.length < 4) break; }
      if (dead || f.length < 4) continue; f = cut(f, [0, -1, 0], -(ground(x[2]) - P.sink * s.r), -8); if (f.length < 4) continue;
      cells.push({ s, raw: f }); }
    // open: a side with nothing drawn against it. A stone with no open side is buried and is not drawn.
    const isOpen = (nb) => nb === -1 || (nb >= 0 && !built(seeds[nb])), key = (p) => Math.round(p[0] * 1e5) + ',' + Math.round(p[1] * 1e5) + ',' + Math.round(p[2] * 1e5), ek = (a, b) => { const p = key(a), r = key(b); return p < r ? p + '|' + r : r + '|' + p; };
    let wedges = 0, buried = 0; const out = [];
    for (const c of cells) { let Fn = finish(c.raw); if (Fn.faces.length < 4) continue; if (!Fn.faces.some((g) => isOpen(g.nb))) { buried++; c.buried = true; c.faces = Fn.faces; continue; }
      if (P.gape > 0) { const em = new Map(); for (const g of Fn.faces) for (let i = 0; i < g.pts.length; i++) { const k = ek(g.pts[i], g.pts[(i + 1) % g.pts.length]); if (!em.has(k)) em.set(k, []); em.get(k).push(g); } const cuts = [];
        for (const g of Fn.faces) { if (g.nb < 0 || isOpen(g.nb)) continue; const ex = []; let m = [0, 0, 0]; for (let i = 0; i < g.pts.length; i++) { const a = g.pts[i], b = g.pts[(i + 1) % g.pts.length]; if (em.get(ek(a, b)).some((o) => o !== g && isOpen(o.nb))) { ex.push(a, b); m = [m[0] + a[0] + b[0], m[1] + a[1] + b[1], m[2] + a[2] + b[2]]; } } if (!ex.length) continue;
          const cg = [0, 1, 2].map((i) => g.pts.reduce((o, p) => o + p[i], 0) / g.pts.length), n = g.n; let e = sub(m.map((v) => v / ex.length), cg); const dn = dot(e, n); e = [e[0] - dn * n[0], e[1] - dn * n[1], e[2] - dn * n[2]]; const el = Math.hypot(e[0], e[1], e[2]); if (el < 0.05 * c.s.r) continue; e = e.map((v) => v / el);
          const sOut = Math.max(...ex.map((p) => dot(e, p))), sMin = Math.min(...g.pts.map((p) => dot(e, p))); if (sOut - sMin < 0.15 * c.s.r) continue; const a0 = Math.min(c.s.id, g.nb), a1 = Math.max(c.s.id, g.nb), r = rng(seed * 1297 + a0 * 3571 + a1 * 31 + (c.s.id < g.nb ? 5 : 11));
          const bite = P.bite[0] + (P.bite[1] - P.bite[0]) * r(), a = P.gape * (0.4 + 0.6 * r()) * rad, sh = sOut - bite * (sOut - sMin), h = [0, 1, 2].map((i) => cg[i] + (sh - dot(e, cg)) * e[i]), n2 = [0, 1, 2].map((i) => Math.cos(a) * n[i] + Math.sin(a) * e[i]); cuts.push({ n: n2, c: dot(n2, h), j: g.nb }); }
        if (cuts.length) { let f = Fn.faces.map((g) => ({ pts: g.pts, nb: g.nb })); for (const k of cuts) { const f2 = cut(f, k.n, k.c, -100 - k.j); if (f2 !== f && f2.length >= 4) { f = f2; wedges++; } } Fn = finish(f); } }
      c.faces = Fn.faces; out.push(c); }
    // a stone with no other stone against it is not a deposit: it is left out (`strays`: kept)
    let strays = 0; const shown = P.strays ? out : out.filter((c) => { if (c.faces.some((g) => g.nb >= 0 && built(seeds[g.nb]) || g.nb <= -100)) return true; strays++; c.stray = true; return false; });
    // the picture: open sides and the sides of the wedges
    const pos = [], nrm = [], col = [], idx = []; let nv = 0, tris = 0;
    for (const c of shown) { const v = 0.92 + 0.22 * rng(seed * 9173 + c.s.id * 31 + 5)(), tone = [0.37 * v, 0.385 * v, 0.42 * v]; for (const g of c.faces) { if (!(isOpen(g.nb) || g.nb <= -100)) continue; const v0 = nv; for (const p of g.pts) { pos.push(p[0], p[1], p[2]); nrm.push(g.n[0], g.n[1], g.n[2]); col.push(tone[0], tone[1], tone[2]); nv++; } for (let i = 1; i < g.pts.length - 1; i++) { idx.push(v0, v0 + i, v0 + i + 1); tris++; } } }
    Object.assign(stat, { centres: seeds.length, notSet: failed, stones: cells.length, buried, strays, drawn: shown.length, wedges, tris, msSettle: tSettle, msCentres: tSeed, ms: Date.now() - t0 });
    const mesh = () => ({ name: 'sediment', pos: new Float32Array(pos), nrm: new Float32Array(nrm), col: new Float32Array(col), idx: new Uint32Array(idx) });
    return { P, stat, mesh, cells, seeds, cls, inRock }; }

  const api = { Build };
  if (node) module.exports = api; else root.Sediment = api;
})(typeof self !== 'undefined' ? self : this);
