// LAND AS BODIES. A new start: not two surfaces cut by a curve, but bodies laid down one after another.
//
//   A BODY is a solid with a skin (where it is open to the sky, the hill) and cut faces (where it was broken, the wall).
//     Each is its own smooth surface, so the line between hill and wall is exact.
//   A body is written in ITS OWN COORDINATES: a place in plan (u, w) and a height h. STIFFNESS k says whose coordinates
//     those are. At k = 1 they are the world's: the body keeps its own form wherever it lands and cuts through what is
//     there (the plateau that will not budge). At k = 0 they are the ground's beneath it: h is the distance off that
//     ground and (u, w) the place on it straight below, so the body drapes over what it lies on, keeps its thickness
//     across it, and its cut faces stand square to the ground, not to the sky. Between, a mix.
//   Bodies are laid down IN ORDER. The ground for each is everything laid before it.
//
//   Kinds of body (`bodies`: a list, in order): `bed` the ground everything starts on (a flat top at `base`);
//   `mound` a heap of height H and radius R at `at`; `slab` a plateau of thickness T, a disc of radius R in plan.
//
// What is drawn: every face of every body as its own mesh, clipped exactly where it goes inside another face's body or
// leaves its own, so creases between faces stay sharp. Skins green (steeper darker), cuts grey. Each body's green is
// tinted a little differently, so which body a surface belongs to can be read.
(function (root) {
  const rad = Math.PI / 180, INF = 1e20;
  const DEF = { L: 80, d: 1, y: [0.37, 72.37], base: 20, walk: 33, bodies: null };
  const PRESET = [{ kind: 'bed' }, { kind: 'mound', at: [30, 0], R: 38, H: 26, k: 1 }, { kind: 'slab', at: [-5, 0], R: 42, T: 14, k: 1 }];

  // squared distance transform along one line (Felzenszwalb and Huttenlocher), carrying which seed is nearest
  function dt1(f, n, out, arg, ain, v, zz) {
    let k = 0; v[0] = 0; zz[0] = -INF; zz[1] = INF;
    for (let q = 1; q < n; q++) { let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= zz[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
      k++; v[k] = q; zz[k] = s; zz[k + 1] = INF; }
    k = 0; for (let q = 0; q < n; q++) { while (zz[k + 1] < q) k++; out[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; arg[q] = ain[v[k]]; }
  }

  function Build(spec, seed) {
    const P = Object.assign({}, DEF, spec || {}), t0 = Date.now(), L = P.L, d = P.d;
    const nx = Math.round(2 * L / d) + 1, ny = Math.round((P.y[1] - P.y[0]) / d) + 1, nz = nx, N = nx * ny * nz, sxy = nx * ny;
    const X = (i) => -L + i * d, Y = (j) => P.y[0] + j * d, Z = (k) => -L + k * d;
    const B = (P.bodies || PRESET).map((b) => Object.assign({ k: 1, at: [0, 0], R: 40, H: 20, T: 14, sink: 2 }, b));

    // the faces of each kind of body, as fields over its own coordinates (u, w, h): below 0 inside
    const bell = (r, R) => r >= R ? 0 : (1 - (r / R) ** 2) ** 2;
    const FACES = {
      bed: (b) => [{ cut: 0, f: (u, w, h) => h }],
      mound: (b) => [{ cut: 0, f: (u, w, h) => h - (b.H * bell(Math.hypot(u - b.at[0], w - b.at[1]), b.R) - b.sink) }],
      slab: (b) => [{ cut: 0, f: (u, w, h) => h - b.T }, { cut: 1, f: (u, w, h) => Math.hypot(u - b.at[0], w - b.at[1]) - b.R }],
    };

    // the ground's distance and the place on it nearest, for every node: from where the ground's field changes sign
    function groundFrame(G) {
      const sx = new Float32Array(N), sy = new Float32Array(N), sz = new Float32Array(N), sd = new Float32Array(N).fill(INF);
      const seedAt = (a, x, y, z) => { const i = a % nx, j = ((a / nx) | 0) % ny, k = (a / sxy) | 0, e = (X(i) - x) ** 2 + (Y(j) - y) ** 2 + (Z(k) - z) ** 2; if (e < sd[a]) { sd[a] = e; sx[a] = x; sy[a] = y; sz[a] = z; } };
      for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = i + nx * j + sxy * k, ga = G[a];
        for (const [di, dj, dk, st] of [[1, 0, 0, 1], [0, 1, 0, nx], [0, 0, 1, sxy]]) { if (i + di >= nx || j + dj >= ny || k + dk >= nz) continue; const b = a + st, gb = G[b];
          if ((ga < 0) === (gb < 0)) continue; const t = ga / (ga - gb), x = X(i) + t * di * d, y = Y(j) + t * dj * d, z = Z(k) + t * dk * d; seedAt(a, x, y, z); seedAt(b, x, y, z); } }
      // nearest seed node to every node, in three passes
      let f = new Float64Array(N), arg = new Int32Array(N); for (let a = 0; a < N; a++) { f[a] = sd[a] < INF ? 0 : INF; arg[a] = a; }
      const M = Math.max(nx, ny, nz), lf = new Float64Array(M), lo = new Float64Array(M), la = new Int32Array(M), lain = new Int32Array(M), v = new Int32Array(M), zz = new Float64Array(M + 1);
      const pass = (n, st, starts) => { for (const s0 of starts) { for (let q = 0; q < n; q++) { lf[q] = f[s0 + q * st]; lain[q] = arg[s0 + q * st]; } dt1(lf, n, lo, la, lain, v, zz); for (let q = 0; q < n; q++) { f[s0 + q * st] = lo[q]; arg[s0 + q * st] = la[q]; } } };
      const S = (fix) => { const r = []; fix(r); return r; };
      pass(nx, 1, S((r) => { for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) r.push(nx * j + sxy * k); }));
      pass(ny, nx, S((r) => { for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) r.push(i + sxy * k); }));
      pass(nz, sxy, S((r) => { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) r.push(i + nx * j); }));
      const g = new Float32Array(N); for (let a = 0; a < N; a++) { const i = a % nx, j = ((a / nx) | 0) % ny, k = (a / sxy) | 0, s = arg[a]; const e = Math.hypot(X(i) - sx[s], Y(j) - sy[s], Z(k) - sz[s]); g[a] = G[a] < 0 ? -e : e; }
      // the place below: step back along the ground's distance
      const fx = new Float32Array(N), fz = new Float32Array(N);
      for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = i + nx * j + sxy * k;
        const gx = (g[a + (i < nx - 1 ? 1 : 0)] - g[a - (i > 0 ? 1 : 0)]), gy = (g[a + (j < ny - 1 ? nx : 0)] - g[a - (j > 0 ? nx : 0)]), gz = (g[a + (k < nz - 1 ? sxy : 0)] - g[a - (k > 0 ? sxy : 0)]);
        const l = Math.hypot(gx, gy, gz) || 1; fx[a] = X(i) - g[a] * gx / l; fz[a] = Z(k) - g[a] * gz / l; }
      return { g, fx, fz };
    }

    // lay the bodies down in order: each one's faces as fields on the grid, in its own coordinates
    const faces = [], bodyF = []; let G = null;
    B.forEach((b, bi) => { const fs = FACES[b.kind](b), fr = bi > 0 && b.k < 1 ? groundFrame(G) : null, k = b.k;
      const arrs = fs.map(() => new Float32Array(N));
      for (let kk = 0; kk < nz; kk++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = i + nx * j + sxy * kk, x = X(i), y = Y(j), z = Z(kk);
        let u = x, w = z, h = y - P.base; if (fr) { u = k * x + (1 - k) * fr.fx[a]; w = k * z + (1 - k) * fr.fz[a]; h = k * (y - P.base) + (1 - k) * fr.g[a]; }
        for (let q = 0; q < fs.length; q++) { const val = fs[q].f(u, w, h); arrs[q][a] = val === 0 ? 1e-6 : val; } }
      const F = new Float32Array(N); for (let a = 0; a < N; a++) { let m = -INF; for (const A of arrs) m = Math.max(m, A[a]); F[a] = m; }
      fs.forEach((fc, q) => faces.push({ body: bi, cut: fc.cut, A: arrs[q] })); bodyF.push(F);
      if (!G) G = F.slice(); else for (let a = 0; a < N; a++) G[a] = Math.min(G[a], F[a]); });

    // trilinear sample of a grid field
    const samp = (A, x, y, z) => { let fi = (x + L) / d, fj = (y - P.y[0]) / d, fk = (z + L) / d; fi = Math.min(Math.max(fi, 0), nx - 1.001); fj = Math.min(Math.max(fj, 0), ny - 1.001); fk = Math.min(Math.max(fk, 0), nz - 1.001);
      const i = fi | 0, j = fj | 0, k = fk | 0, tx = fi - i, ty = fj - j, tz = fk - k, a = i + nx * j + sxy * k;
      const c00 = A[a] * (1 - tx) + A[a + 1] * tx, c10 = A[a + nx] * (1 - tx) + A[a + nx + 1] * tx, c01 = A[a + sxy] * (1 - tx) + A[a + sxy + 1] * tx, c11 = A[a + sxy + nx] * (1 - tx) + A[a + sxy + nx + 1] * tx;
      return (c00 * (1 - ty) + c10 * ty) * (1 - tz) + (c01 * (1 - ty) + c11 * ty) * tz; };

    // each face: its zero set by marching tetrahedra, then clipped to where it is on the outside of the land
    const TETS = [[0, 1, 3, 7], [0, 3, 2, 7], [0, 2, 6, 7], [0, 6, 4, 7], [0, 4, 5, 7], [0, 5, 1, 7]], CO = [0, 1, nx, nx + 1, sxy, sxy + 1, sxy + nx, sxy + nx + 1];
    const meshes = []; let tris = 0;
    faces.forEach((fc, fi) => { const A = fc.A, pos = [], key = new Map(), idx = [];
      const ev = (a, b) => { const kk = Math.min(a, b) * N + Math.max(a, b); let v = key.get(kk); if (v !== undefined) return v; const t = A[a] / (A[a] - A[b]);
        const pa = [X(a % nx), Y(((a / nx) | 0) % ny), Z((a / sxy) | 0)], pb = [X(b % nx), Y(((b / nx) | 0) % ny), Z((b / sxy) | 0)]; v = pos.length / 3; pos.push(pa[0] + t * (pb[0] - pa[0]), pa[1] + t * (pb[1] - pa[1]), pa[2] + t * (pb[2] - pa[2])); key.set(kk, v); return v; };
      const out = (tv, p, q, r) => { // orient so the normal points toward the outside of the face (field rising)
        const ip = tv.find((a) => A[a] >= 0), im = tv.find((a) => A[a] < 0), dx = X(ip % nx) - X(im % nx), dy = Y(((ip / nx) | 0) % ny) - Y(((im / nx) | 0) % ny), dz = Z((ip / sxy) | 0) - Z((im / sxy) | 0);
        const ux = pos[3 * q] - pos[3 * p], uy = pos[3 * q + 1] - pos[3 * p + 1], uz = pos[3 * q + 2] - pos[3 * p + 2], vx = pos[3 * r] - pos[3 * p], vy = pos[3 * r + 1] - pos[3 * p + 1], vz = pos[3 * r + 2] - pos[3 * p + 2];
        const nx_ = uy * vz - uz * vy, ny_ = uz * vx - ux * vz, nz_ = ux * vy - uy * vx; if (nx_ * dx + ny_ * dy + nz_ * dz < 0) idx.push(p, r, q); else idx.push(p, q, r); };
      for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a0 = i + nx * j + sxy * k; let neg = 0; for (const o of CO) if (A[a0 + o] < 0) neg++; if (neg === 0 || neg === 8) continue;
        for (const T of TETS) { const tv = T.map((c) => a0 + CO[c]), ins = tv.filter((a) => A[a] < 0), outs = tv.filter((a) => A[a] >= 0);
          if (ins.length === 1) out(tv, ev(ins[0], outs[0]), ev(ins[0], outs[1]), ev(ins[0], outs[2]));
          else if (ins.length === 3) out(tv, ev(outs[0], ins[0]), ev(outs[0], ins[1]), ev(outs[0], ins[2]));
          else if (ins.length === 2) { const ac = ev(ins[0], outs[0]), ad = ev(ins[0], outs[1]), bd = ev(ins[1], outs[1]), bc = ev(ins[1], outs[0]); out(tv, ac, ad, bd); out(tv, ac, bd, bc); } } }
      // clip: keep where inside the body's other faces and outside every other body
      const cons = []; faces.forEach((o, oi) => { if (oi !== fi && o.body === fc.body) cons.push([o.A, 1]); }); bodyF.forEach((F, bj) => { if (bj !== fc.body) cons.push([F, -1]); });
      const C = (x, y, z) => { let m = -INF; for (const [Q, s] of cons) m = Math.max(m, s * samp(Q, x, y, z)); return m; };
      const nv = pos.length / 3, cv = new Float32Array(nv); for (let v = 0; v < nv; v++) cv[v] = C(pos[3 * v], pos[3 * v + 1], pos[3 * v + 2]);
      const P2 = [], K2 = new Map(), I2 = [], keep = (v) => { const kk = 'v' + v; let r = K2.get(kk); if (r === undefined) { r = P2.length / 3; P2.push(pos[3 * v], pos[3 * v + 1], pos[3 * v + 2]); K2.set(kk, r); } return r; };
      const cut = (a, b) => { const kk = 'c' + Math.min(a, b) + '_' + Math.max(a, b); let r = K2.get(kk); if (r !== undefined) return r; let lo = 0, hi = 1; const inA = cv[a] < 0;
        for (let it = 0; it < 14; it++) { const t = (lo + hi) / 2, c = C(pos[3 * a] + t * (pos[3 * b] - pos[3 * a]), pos[3 * a + 1] + t * (pos[3 * b + 1] - pos[3 * a + 1]), pos[3 * a + 2] + t * (pos[3 * b + 2] - pos[3 * a + 2])); if ((c < 0) === inA) lo = t; else hi = t; }
        const t = (lo + hi) / 2; r = P2.length / 3; P2.push(pos[3 * a] + t * (pos[3 * b] - pos[3 * a]), pos[3 * a + 1] + t * (pos[3 * b + 1] - pos[3 * a + 1]), pos[3 * a + 2] + t * (pos[3 * b + 2] - pos[3 * a + 2])); K2.set(kk, r); return r; };
      for (let t = 0; t < idx.length; t += 3) { const T = [idx[t], idx[t + 1], idx[t + 2]], ins = T.map((v) => cv[v] < 0); if (!ins[0] && !ins[1] && !ins[2]) continue;
        if (ins[0] && ins[1] && ins[2]) { I2.push(keep(T[0]), keep(T[1]), keep(T[2])); continue; }
        const poly = []; for (let q = 0; q < 3; q++) { const a = T[q], b = T[(q + 1) % 3]; if (ins[q]) poly.push(keep(a)); if (ins[q] !== ins[(q + 1) % 3]) poly.push(cut(a, b)); }
        for (let q = 1; q + 1 < poly.length; q++) I2.push(poly[0], poly[q], poly[q + 1]); }
      if (!I2.length) return; tris += I2.length / 3;
      meshes.push({ name: 'b' + fc.body + (fc.cut ? 'cut' : 'skin') + fi, body: fc.body, cut: fc.cut, pos: P2, idx: I2 }); });

    // normals by face mesh, colour by what a face is and whose it is
    const GR = [[0.56, 0.68, 0.40], [0.62, 0.66, 0.36], [0.50, 0.66, 0.46], [0.60, 0.62, 0.44]], ROCK = [0.43, 0.44, 0.48], cosWalk = Math.cos(P.walk * rad);
    const out = meshes.map((M) => { const pos = Float32Array.from(M.pos), nv = pos.length / 3, nrm = new Float32Array(pos.length), idx = Uint32Array.from(M.idx);
      for (let t = 0; t < idx.length; t += 3) { const a = idx[t], b = idx[t + 1], c3 = idx[t + 2], ux = pos[3 * b] - pos[3 * a], uy = pos[3 * b + 1] - pos[3 * a + 1], uz = pos[3 * b + 2] - pos[3 * a + 2], vx = pos[3 * c3] - pos[3 * a], vy = pos[3 * c3 + 1] - pos[3 * a + 1], vz = pos[3 * c3 + 2] - pos[3 * a + 2];
        const nx_ = uy * vz - uz * vy, ny_ = uz * vx - ux * vz, nz_ = ux * vy - uy * vx; for (const v of [a, b, c3]) { nrm[3 * v] += nx_; nrm[3 * v + 1] += ny_; nrm[3 * v + 2] += nz_; } }
      const col = new Float32Array(pos.length), g = GR[M.body % GR.length]; for (let v = 0; v < nv; v++) { const l = Math.hypot(nrm[3 * v], nrm[3 * v + 1], nrm[3 * v + 2]) || 1; nrm[3 * v] /= l; nrm[3 * v + 1] /= l; nrm[3 * v + 2] /= l;
        const cc = M.cut ? ROCK : nrm[3 * v + 1] >= cosWalk ? g : g.map((c) => c * 0.76); col[3 * v] = cc[0]; col[3 * v + 1] = cc[1]; col[3 * v + 2] = cc[2]; }
      return { name: M.name, pos, nrm, col, idx }; });
    let ymin = 1e9, ymax = -1e9; for (const m of out) for (let i = 1; i < m.pos.length; i += 3) { ymin = Math.min(ymin, m.pos[i]); ymax = Math.max(ymax, m.pos[i]); }
    const owner = (x, y, z) => { let o = -1; bodyF.forEach((F, j) => { if (samp(F, x, y, z) < 0) o = j; }); return o; };
    return { meshes: out, ymin, ymax, owner, stat: { ms: Date.now() - t0, tris, faces: out.length } };
  }

  function scene(o) { const sp = typeof o.bodies === 'object' ? o.bodies : {}, R = Build(sp, o.seed || 1), L = (sp.L || DEF.L);
    return { meshes: R.meshes, noGround: true, stage: { xmin: -L, xmax: L, zmin: -L, zmax: L, Show: () => 0 }, span: 2 * L, ymin: R.ymin, ymax: R.ymax, look: [0, 0, 0],
      boulders: { L: [], worst: () => 0, passes: 0 }, terrain: R.stat }; }
  const api = { Build, scene, DEF };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Bodies = api;
})(typeof window !== 'undefined' ? window : globalThis);
