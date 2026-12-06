// The cliff's boulders put into a flesh land (flesh9 with its cracks, steps and spots).
//
// The land is grown first and not changed. Then:
//   SOLID. A place is inside the land when a straight line up from it crosses the land's surface (skin and walls) an odd
//     number of times. So the ground under a lip is inside, the air under a lip is not, and an open crack is air.
//   ROCK. Inside the land, within `band` metres of a wall and `open` metres of open air beside it (level with it, not above:
//     air in a slot narrower than `slot`, or shut in, does not count), and more than `cover` metres under the surface straight above
//     it. Everything else that is inside is earth, drawn as the green skin as before. So rock is wherever the land has
//     opened, as deep into it as `band`, and the turf lies over its top.
//   BOULDERS. The cliff's builder (029-rocks/mass.js) is handed that rock as its envelope, as the terrain's rock was
//     (030-terrain, `rocks`): bodies fill it, centres only near the open, the air's bodies go, and what nothing holds falls.
//     A face with every corner more than 1.5 m from open air is not drawn.
//   The land's wall is kept behind the boulders as a dark backing, set `inset` metres back into the land.
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const F9 = () => (node ? require('../041-flesh-network/flesh9.js') : root.Flesh9), MS = () => (node ? require('../029-rocks/mass.js') : root.Mass);
  const DEF = { scale: 3.5, d: 1, band: 8, open: 7, slot: 2, cover: 1.2, skin: 6, near: 5, inset: 1.5, mass: {} };
  const k3 = Math.sqrt(1 / 3), DIR14 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [k3, k3, k3], [k3, k3, -k3], [k3, -k3, k3], [k3, -k3, -k3], [-k3, k3, k3], [-k3, k3, -k3], [-k3, -k3, k3], [-k3, -k3, -k3]];

  function Dress(spec, seed, R0) {
    const R = Object.assign({}, DEF, R0 || {}), t0 = Date.now(), Fl = F9().Stepped(spec, seed), L = Fl.L, d = R.d, s = R.scale;
    const SK = Fl.meshes.find((m) => m.name === 'skin'), WL = Fl.meshes.find((m) => m.name === 'wall');
    let ylo = 1e9, yhi = -1e9; for (let i = 1; i < SK.pos.length; i += 3) { ylo = Math.min(ylo, SK.pos[i]); yhi = Math.max(yhi, SK.pos[i]); }
    ylo -= R.band + 2; yhi += 2; const nx = Math.round(2 * L / d), nz = nx, ny = Math.ceil((yhi - ylo) / d), N = nx * nz * ny, t1 = Date.now();
    const V = (i, k, j) => (i * nz + k) * ny + j;
    // crossings of each column's upward line with the surface
    const cross = Array.from({ length: nx * nz }, () => []);
    for (const M of [SK, WL]) { const P = M.pos, I = M.idx; for (let t = 0; t < I.length; t += 3) { const a = 3 * I[t], b = 3 * I[t + 1], c = 3 * I[t + 2], ax = P[a], az = P[a + 2], bx = P[b], bz = P[b + 2], cx = P[c], cz = P[c + 2];
      const den = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(den) < 1e-9) continue;
      const i0 = Math.max(0, Math.ceil((Math.min(ax, bx, cx) + L) / d - 0.5)), i1 = Math.min(nx - 1, Math.floor((Math.max(ax, bx, cx) + L) / d - 0.5)), k0 = Math.max(0, Math.ceil((Math.min(az, bz, cz) + L) / d - 0.5)), k1 = Math.min(nz - 1, Math.floor((Math.max(az, bz, cz) + L) / d - 0.5));
      for (let i = i0; i <= i1; i++) for (let k = k0; k <= k1; k++) { const x = -L + (i + 0.5) * d + 1e-4, z = -L + (k + 0.5) * d + 2e-4, l1 = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / den, l2 = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / den, l3 = 1 - l1 - l2;
        if (l1 < 0 || l2 < 0 || l3 < 0) continue; cross[i * nz + k].push(l1 * P[a + 1] + l2 * P[b + 1] + l3 * P[c + 1]); } } }
    // inside (1) or not (0); rock (2): inside, near a wall, under the cover
    const S = new Uint8Array(N), above = new Float32Array(N);
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const C = cross[i * nz + k].sort((a, b) => b - a); let t = 0;
      for (let j = ny - 1; j >= 0; j--) { const y = ylo + (j + 0.5) * d; while (t < C.length && C[t] > y) t++; if (t & 1) { S[V(i, k, j)] = 1; above[V(i, k, j)] = C[t - 1] - y; } } }
    // distance to the wall: the wall's triangles marked into the grid, then spread
    const BIG = 1e4, dW = new Float32Array(N).fill(BIG);
    { const P = WL.pos, I = WL.idx, mark = (x, y, z) => { const i = Math.floor((x + L) / d), k = Math.floor((z + L) / d), j = Math.floor((y - ylo) / d); if (i >= 0 && i < nx && k >= 0 && k < nz && j >= 0 && j < ny) dW[V(i, k, j)] = 0; };
      for (let t = 0; t < I.length; t += 3) { const a = 3 * I[t], b = 3 * I[t + 1], c = 3 * I[t + 2], e = Math.max(Math.hypot(P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]), Math.hypot(P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2])), m = Math.max(1, Math.ceil(e / (0.5 * d)));
        for (let u = 0; u <= m; u++) for (let v = 0; v <= m - u; v++) { const f = u / m, g = v / m; mark(P[a] + f * (P[b] - P[a]) + g * (P[c] - P[a]), P[a + 1] + f * (P[b + 1] - P[a + 1]) + g * (P[c + 1] - P[a + 1]), P[a + 2] + f * (P[b + 2] - P[a + 2]) + g * (P[c + 2] - P[a + 2])); } } }
    // distances spread across the grid, steps to all 26 neighbours (1, 1.41, 1.73 boxes)
    const NB = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { if (!a && !b && !c) continue; if (a < 0 || (a === 0 && (b < 0 || (b === 0 && c < 0)))) NB.push([a, b, c, d * Math.hypot(a, b, c)]); }
    const sweep = (D) => { for (const dir of [1, -1]) { const i0 = dir > 0 ? 0 : nx - 1, k0 = dir > 0 ? 0 : nz - 1, j0 = dir > 0 ? 0 : ny - 1;
        for (let i = i0; i >= 0 && i < nx; i += dir) for (let k = k0; k >= 0 && k < nz; k += dir) for (let j = j0; j >= 0 && j < ny; j += dir) { const v = V(i, k, j); let m = D[v];
          for (const [a, b, c, w] of NB) { const i2 = i + dir * a, k2 = k + dir * b, j2 = j + dir * c; if (i2 < 0 || i2 >= nx || k2 < 0 || k2 >= nz || j2 < 0 || j2 >= ny) continue; const o = D[V(i2, k2, j2)] + w; if (o < m) m = o; } D[v] = m; } } };
    sweep(dW);
    // OPEN AIR: air wide enough to see into. Air more than `slot`/2 from the land, grown back by as much, and joined to the sky.
    // A crack open by less than `slot` and a pocket shut inside the land are not open.
    const dS = new Float32Array(N).fill(BIG); for (let v = 0; v < N; v++) if (S[v]) dS[v] = 0; sweep(dS);
    const core = new Float32Array(N).fill(BIG); for (let v = 0; v < N; v++) if (dS[v] > 0.5 * R.slot) core[v] = 0; sweep(core);
    const O = new Uint8Array(N), st = []; for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const v = V(i, k, ny - 1); if (core[v] <= 0.5 * R.slot + 1e-3) { O[v] = 1; st.push(v); } }
    while (st.length) { const v = st.pop(), j = v % ny, ik = (v - j) / ny, k = ik % nz, i = (ik - k) / nz;
      for (const [a, b, c] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const i2 = i + a, k2 = k + b, j2 = j + c; if (i2 < 0 || i2 >= nx || k2 < 0 || k2 >= nz || j2 < 0 || j2 >= ny) continue; const w = V(i2, k2, j2); if (!O[w] && core[w] <= 0.5 * R.slot + 1e-3) { O[w] = 1; st.push(w); } } }
    const dA = new Float32Array(N).fill(BIG), dR = new Float32Array(N).fill(BIG), dI = new Float32Array(N).fill(BIG);
    for (let v = 0; v < N; v++) if (O[v]) dA[v] = 0; sweep(dA);
    // how far to open air level with a place, looking only sideways: a face has air beside it; a meadow only above it
    const dH = new Float32Array(N).fill(BIG); for (let v = 0; v < N; v++) if (O[v]) dH[v] = 0;
    for (const dir of [1, -1]) for (let i = dir > 0 ? 0 : nx - 1; i >= 0 && i < nx; i += dir) for (let k = dir > 0 ? 0 : nz - 1; k >= 0 && k < nz; k += dir) for (let j = 0; j < ny; j++) { const v = V(i, k, j); let m = dH[v];
      for (const [a, b, w] of [[1, 0, d], [0, 1, d], [1, 1, d * Math.SQRT2], [1, -1, d * Math.SQRT2]]) { const i2 = i - dir * a, k2 = k - dir * b; if (i2 < 0 || i2 >= nx || k2 < 0 || k2 >= nz) continue; const o = dH[V(i2, k2, j)] + w; if (o < m) m = o; } dH[v] = m; }
    let nRock = 0; for (let v = 0; v < N; v++) if (S[v] && dW[v] <= R.band && dH[v] <= R.open && above[v] > R.cover) { S[v] = 2; nRock++; }
    for (let v = 0; v < N; v++) { if (S[v] === 2) dR[v] = 0; else dI[v] = 0; } sweep(dR); sweep(dI);
    const t2 = Date.now();
    // the rock as a measure: inside, how far to the nearest place that is not rock; outside, minus how far to rock (world metres), read between boxes
    const field = new Float32Array(N); for (let v = 0; v < N; v++) field[v] = S[v] === 2 ? dI[v] - 0.5 * d : -(dR[v] - 0.5 * d);
    const rockAt = (x, y, z) => { const fi = (x + L) / d - 0.5, fk = (z + L) / d - 0.5, fj = (y - ylo) / d - 0.5, i = Math.max(0, Math.min(nx - 2, Math.floor(fi))), k = Math.max(0, Math.min(nz - 2, Math.floor(fk))), j = Math.max(0, Math.min(ny - 2, Math.floor(fj)));
      const u = Math.max(0, Math.min(1, fi - i)), w = Math.max(0, Math.min(1, fk - k)), t = Math.max(0, Math.min(1, fj - j)); let r = 0;
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) r += (a ? u : 1 - u) * (b ? w : 1 - w) * (c ? t : 1 - t) * field[V(i + a, k + b, j + c)]; return r; };
    // the builder's own measure: x across, y up from the floor, z out of the land toward its far edge
    const zref = L - 2 * s, toW = (p) => [s * p[0], ylo + s * p[1], zref + s * p[2]];
    const cellOf = (w) => { const i = Math.floor((w[0] + L) / d), j = Math.floor((w[1] - ylo) / d), k = Math.floor((w[2] + L) / d); return i < 0 || i >= nx || j < 0 || j >= ny || k < 0 || k >= nz ? -1 : V(i, k, j); };
    const g = (x, y, z) => -rockAt(s * x, ylo + s * y, zref + s * z) / s;
    const near = (x, y, z) => { const x0 = x, y0 = y, z0 = z, h = 0.04; for (let it = 0; it < 8; it++) { const v = g(x, y, z); if (Math.abs(v) < 0.005) break; const dx = (g(x + h, y, z) - v) / h, dy = (g(x, y + h, z) - v) / h, dz = (g(x, y, z + h) - v) / h, m = dx * dx + dy * dy + dz * dz; if (m < 1e-9) break; const st = Math.max(-1, Math.min(1, v / Math.sqrt(m))) / Math.sqrt(m); x -= dx * st; y -= dy * st; z -= dz * st; }
      if (Math.abs(g(x, y, z)) < 0.02) return [x, Math.max(0, y), z];
      const ins = g(x0, y0, z0) < 0; let bd = 3.2, best = null; for (const dv of DIR14) { let a = 0.1; for (; a < bd; a += 0.1) if ((g(x0 + dv[0] * a, y0 + dv[1] * a, z0 + dv[2] * a) < 0) !== ins) break; if (a >= bd) continue; let lo = a - 0.1, hi = a; for (let it = 0; it < 5; it++) { const md = 0.5 * (lo + hi); if ((g(x0 + dv[0] * md, y0 + dv[1] * md, z0 + dv[2] * md) < 0) !== ins) hi = md; else lo = md; } bd = hi; best = [x0 + dv[0] * hi, Math.max(0, y0 + dv[1] * hi), z0 + dv[2] * hi]; }
      return best || [x, Math.max(0, y), z]; };
    const skip = (x, y, z) => { const v = cellOf(toW([x, y, z])); return v < 0 || dA[v] > R.skin || (S[v] !== 2 && dR[v] > R.near); };
    const H = (yhi - ylo) / s - 1.2, env = { P: { H, deep: 2 * L / s - 2 }, g, rock: (x, y, z) => g(x, y, z) < 0, near, skip, ymax: H, zmax: 0.5, field: true,
      held: (c, fs, x) => { const v = cellOf(toW([x[0], x[1] - 0.5 / s, x[2]])); return (v >= 0 && S[v] > 0) || fs.some((f) => f.nb === -1 || f.nb === -2 || f.nb === -3 || f.nb === -4); } };
    { let q = seed * 577 + 3; const rnd = () => { q = (q * 1103515245 + 12345) & 0x7fffffff; return q / 0x7fffffff; }, W = L / s; let n = 0; for (let a = 0; a < 40000; a++) if (!skip(-W + 2 * W * rnd(), -0.6 + (H + 1.8) * rnd(), -env.P.deep + (env.P.deep + 2) * rnd())) n++; env.share = Math.max(1e-3, n / 40000); }
    const B = MS().Build(Object.assign({ W: L / s, split: 0, airMax: 1.2, under: { env } }, R.mass), seed), t3 = Date.now();
    // what is drawn: faces of standing bodies, not on the builder's borders, not wholly deep in the land, nothing under the grid's floor
    const pos = [], nrm = [], col = [], idx = []; let nv = 0, buried = 0;
    const deep = (w) => { const v = cellOf(w); return v >= 0 && dA[v] > 1.5 * d; };
    for (const { b, g: f } of B.shown) { if (f.nb < 0 && f.nb >= -4) continue; const W = f.pts.map(toW); if (W.every(deep)) { buried += f.pts.length - 2; continue; }
      const v = b.tone, v0 = nv; for (const w of W) { pos.push(w[0], w[1], w[2]); nrm.push(f.n[0], f.n[1], f.n[2]); col.push(0.37 * v, 0.385 * v, 0.42 * v); nv++; } for (let i = 1; i < W.length - 1; i++) idx.push(v0, v0 + i, v0 + i + 1); }
    const rocks = { name: 'rocks', pos: new Float32Array(pos), nrm: new Float32Array(nrm), col: new Float32Array(col), idx: new Uint32Array(idx) };
    // the land's wall, set back into the land and darkened: what shows in a gap between boulders
    const back = { name: 'backing', pos: Float32Array.from(WL.pos), nrm: WL.nrm, col: WL.col.map((c) => c * 0.75), idx: WL.idx };
    for (let v = 0; v < back.pos.length / 3; v++) { const hx = WL.nrm[3 * v], hz = WL.nrm[3 * v + 2], hl = Math.hypot(hx, hz); if (hl < 1e-6) continue; back.pos[3 * v] -= R.inset * hx / hl; back.pos[3 * v + 2] -= R.inset * hz / hl; }
    const stat = Object.assign({}, Fl.stat, { grid: [nx, ny, nz], rockM3: Math.round(nRock * d * d * d), share: +env.share.toFixed(3), centres: B.stat.centres, standing: B.stat.standing, fellBy: B.stat.fellBy, rockTris: idx.length / 3, buried, msLand: t1 - t0, msGrid: t2 - t1, msRocks: t3 - t2, ms: Date.now() - t0 });
    const meshes = [SK, back, rocks];
    return { meshes, ymin: Fl.ymin, ymax: Fl.ymax, stat, land: Fl, S, ylo, nx, ny, nz }; }

  function scene(o) { const sp = typeof o.fleshrocks === 'object' ? o.fleshrocks : {}, R = Dress(sp.land || {}, o.seed || 1, sp.rocks || {}), L = R.land.L;
    let ymin = 1e9, ymax = -1e9; for (const m of R.meshes) if (m.name !== 'backing') for (let i = 1; i < m.pos.length; i += 3) { ymin = Math.min(ymin, m.pos[i]); ymax = Math.max(ymax, m.pos[i]); }
    return { meshes: R.meshes, noGround: true, stage: { xmin: -L, xmax: L, zmin: -L, zmax: L, Show: () => 0 }, span: 2 * L, ymin, ymax, look: [0, 0, 0], boulders: { L: [], worst: () => 0, passes: 0 }, terrain: R.stat }; }
  const api = { Dress, scene, DEF };
  if (node) module.exports = api; else root.FleshRocks = api;
})(typeof window !== 'undefined' ? window : globalThis);
