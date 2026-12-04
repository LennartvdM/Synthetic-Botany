// ROCKS GROWN BY RULES on an abstract stage (run 029).
//
// The stage is abstract on purpose: a profile of treads and risers, at chosen heights and angles, with a low roll.
// The stone is not drawn on it. It comes out of a chain of rules run forward on the stage's risers:
//   1. BEDS: the ground is layered, beds of varied thickness, each hard or soft (`bed`, `bedVar`, `soft`, `dip`).
//   2. JOINTS: each bed is cut by cracks across the face, at its own spacing and phase, so cracks in one bed do not line
//      up with the next (`jointA`, `jointVar`, `jw`). Behind the face, one more crack parallel to it (`jointB`) frees a slab.
//   3. WEATHERING: a soft bed wears back into the face, a hard one stands proud (`retreat`, `proud`); every edge a crack
//      or a bed plane makes is rounded, more in soft beds (`round`); the face is roughened (`rough`).
//   4. FALL: a block whose bed below has worn back from under it, or whose support below has already gone, falls (`fall`).
//      It leaves its socket in the face.
//   5. SETTLE: a fallen block tumbles in proportion to how far it fell (`tumble`), runs out from the foot (`runout`), is
//      rounded further for lying exposed (`wear`), and sinks into the ground at its own angle (`sink`). Blocks that come
//      to rest in each other push each other apart until they share no more than `share` of their volume (27%).
// Everything is a distance function, meshed by surface nets. Same recipe and seed, same rocks.
(function (root) {
  const H = Math.hypot, PI = Math.PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const smin = (a, b, k) => { if (k <= 0) return Math.min(a, b); const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h); };
  const smax = (a, b, k) => -smin(-a, -b, k);
  function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function hash(i, j, k, s) { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1440662683) ^ Math.imul(s + 7, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
  function vnoise(x, y, z, s) {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let fx = x - i, fy = y - j, fz = z - k;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
    const c = (a, b, d) => hash(i + a, j + b, k + d, s);
    const x00 = c(0, 0, 0) + (c(1, 0, 0) - c(0, 0, 0)) * fx, x10 = c(0, 1, 0) + (c(1, 1, 0) - c(0, 1, 0)) * fx;
    const x01 = c(0, 0, 1) + (c(1, 0, 1) - c(0, 0, 1)) * fx, x11 = c(0, 1, 1) + (c(1, 1, 1) - c(0, 1, 1)) * fx;
    const y0 = x00 + (x10 - x00) * fy, y1 = x01 + (x11 - x01) * fy; return (y0 + (y1 - y0) * fz) * 2 - 1;
  }
  function fbm(x, y, z, s, oct = 3) { let a = 0, w = 0.5, f = 1, n = 0; for (let o = 0; o < oct; o++) { a += w * vnoise(x * f, y * f, z * f, s + o * 17); n += w; w *= 0.5; f *= 2.03; } return a / n; }
  const softplus = (x) => (x > 30 ? x : Math.log1p(Math.exp(x)));

  // THE STAGE. A profile along `u` (for the bench, u runs from the front, z = `front`, back into the scene, so it rises
  // away from the eye and its risers face it). `steps`: [{ run, tilt, rise, ang }]: a tread `run` long at `tilt` degrees
  // (a sloped terrace when not 0), then a riser `rise` high at `ang` degrees. Each riser's line wanders (`wob`), so no
  // step is straight; the whole is rolled a little (`roll`).
  function Stage(spec, seed) {
    const S = Object.assign({ front: 3, roll: 0.06, rollF: 0.35, wob: 0.22, wobF: 0.42, rr: 0.012, W: 3.6, back: 0.6, apron: 0, apronRun: 0.35, fade: 0, riseVar: 0 }, spec);
    const R = []; let pos = 0;
    const tilts = S.steps.map((s) => Math.tan((s.tilt || 0) * PI / 180));
    for (let i = 0; i < S.steps.length; i++) { const s = S.steps[i]; pos += s.run;
      if (s.rise > 0) { const w = Math.max(0.03, s.rise / Math.tan((s.ang || 90) * PI / 180)); R.push({ i, p: pos, w, rise: s.rise, ang: (s.ang || 90) * PI / 180, s: seed * 13 + i * 7 }); pos += w; } }
    const end = pos + 2;
    const wob = (r, x) => S.wob * fbm(x * S.wobF, r.i * 3.1, 0.5, r.s);
    // FADE: a riser's height swells and slackens along its length (`riseVar`) and dies into the slope before the stage's
    // ends, each riser at its own place (`fade`, the share of the half-width it takes to die), so no cliff is cut off
    for (const r of R) { const q = rng(r.s + 3); r.c = S.W * 0.3 * (2 * q() - 1); r.half = (S.W - Math.abs(r.c)) * (0.8 + 0.2 * q()) - 0.05; }
    const env = (r, x) => { if (!S.fade && !S.riseVar) return 1; const e = S.fade ? sstep(0, S.fade * r.half, r.half - Math.abs(x - r.c)) : 1;
      return e * Math.max(0.15, 1 + S.riseVar * fbm(x * 0.45, r.i * 2.7, 4.5, r.s + 5)); };
    function prof(u, x, sh = 0) {
      let h = tilts[0] * u;
      for (const r of R) { const p = r.p + wob(r, x) + sh, k = r.w / S.rr, v = (u - p) / r.w;
        h += r.rise * env(r, x) * (softplus(k * v) - softplus(k * (v - 1))) / k;
        const nt = r.i + 1 < tilts.length ? tilts[r.i + 1] - tilts[r.i] : 0; if (nt) h += nt * softplus((u - p - r.w) / 0.05) * 0.05; }
      return h;
    }
    const U = (x, z) => S.front - z;
    const roll = (x, z) => S.roll * fbm(x * S.rollF, 0.5, z * S.rollF, seed);
    const G = (x, z) => prof(U(x, z), x) + roll(x, z);
    // the ground as shown: the soil set back behind every riser's rock (`back`), so a bed worn back is still seen
    // APRON: soil and grit bank up against every face's foot, higher under a taller face, lumpy along it, and run out
    // in front of it; behind the foot it fills the first of the set-back gap (the rock stands in it there)
    const apron = (u, x) => { if (!S.apron) return 0; let a = 0;
      for (const r of R) { const du = u - (r.p + wob(r, x)), A = S.apronRun * (0.6 + r.rise), H = S.apron * (0.4 + r.rise) * env(r, x) * (1 + 0.7 * fbm(x * 1.3, r.i * 5.3, 2.5, r.s + 9));
        if (du < -A || du > S.back) continue; a += Math.max(0, H) * Math.pow(sstep(-A, -0.02, du), 1.6) * (1 - sstep(S.back * 0.5, S.back, du)); }
      return a; };
    const Show = (x, z) => { const u = U(x, z); return Math.min(prof(u, x, S.back) + apron(u, x), prof(u, x)) + roll(x, z); };
    // a riser's face at a height: where along u it stands, between its foot and its top (both read off the ground)
    function riser(r, x) { const p = r.p + wob(r, x), z0 = S.front - (p - 0.03), z1 = S.front - (p + r.w + 0.03); return { p, foot: G(x, z0), top: G(x, z1) }; }
    return { S, R, G, Show, U, prof, riser, wob, end, zOf: (u) => S.front - u, zmin: S.front - end, zmax: S.front + 0.5, xmin: -S.W, xmax: S.W };
  }

  // THE CLIFF. Rules 1-4 on every riser of the stage.
  function Cliff(st, spec, seed) {
    const C = Object.assign({ bed: 0.2, thick: [0.55, 1.35], bedVar: 0.45, soft: 0.5, pinch: 0.45, pinchF: 0.7, dip: 0, jointA: 0.45, jointVar: 0.45, lean: 0.25, wiggle: 0.03,
      swell: 0, swellPow: 1, widen: 0, widenD: 0.4, base: 0.25, jointB: 0.45, jw: 0.02, retreat: 0.12, proud: 0.06, soil: 0.02, round: 0.022, groove: 0.008, rough: 0.012, fall: 0.6, cascade: 0.5, snap: 0.3 }, spec);
    const r = rng(seed * 31 + 5), td = Math.tan(C.dip * PI / 180);
    // 1. BEDS: hard ones thin (straps), soft ones thick; each bed's thickness swells and pinches along its length (`pinch`)
    const B = []; for (let b = -3; b < 9;) { const soft = r() < C.soft, t = C.bed * C.thick[soft ? 1 : 0] * (1 + C.bedVar * (2 * r() - 1));
      B.push({ b0: b, t, k: soft ? 0.1 + 0.3 * r() : 0.7 + 0.3 * r(), hue: r(), lean: C.lean * (2 * r() - 1), s: Math.floor(r() * 1e6) }); b += t; }
    // 2. JOINTS: per bed, crack positions along x, each bed its own spacing (wider in hard beds) and phase; each crack leans
    for (const bd of B) { const sp = C.jointA * (0.65 + 0.7 * bd.k), xs = []; let x = st.xmin - 1 - sp * r(); while (x < st.xmax + 1) { xs.push(x); x += sp * (1 + C.jointVar * (2 * r() - 1)); } bd.xs = xs; }
    function search(A, v) { let lo = 0, hi = A.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (A[m] <= v) lo = m; else hi = m - 1; } return lo; }
    // what one column of the stage (one x) holds: each riser's ground, sampled along u, and the beds' boundaries there
    const CC = new Map(), DU = 0.005;
    function column(x) { const key = Math.round(x * 200); let c = CC.get(key); if (c) return c; const xq = key / 200;
      c = { R: st.R.map((R0) => { const p = R0.p + st.wob(R0, xq), u0 = p - 0.25, n = Math.ceil((R0.w + 1.7) / DU), raw = new Float32Array(n), mono = new Float32Array(n);
          for (let i = 0; i < n; i++) raw[i] = st.G(xq, st.zOf(u0 + i * DU)); let m = -9; const top = st.G(xq, st.zOf(p + R0.w + 0.06));
          for (let i = 0; i < n; i++) { m = Math.max(m, raw[i]); mono[i] = m; }
          return { p, u0, n, raw, mono, foot: raw[0], top }; }), bnd: [] };
      let b = B[0].b0; for (let i = 0; i < B.length; i++) { c.bnd.push(b); b += B[i].t * Math.max(0.2, 1 + C.pinch * fbm(xq * C.pinchF, i * 1.7, 0.3, seed + 11)); }
      CC.set(key, c); if (CC.size > 60000) CC.clear(); return c; }
    const uFace = (cr, y) => { y = Math.max(y, cr.foot + 0.01); // under its foot a face goes straight down: it does not follow the tread out
      if (y <= cr.mono[0]) return cr.u0; const i = search(cr.mono, y); if (i >= cr.n - 1) return cr.u0 + (cr.n - 1) * DU; const a = cr.mono[i], b2 = cr.mono[i + 1]; return cr.u0 + (i + (b2 > a ? (y - a) / (b2 - a) : 0)) * DU; };
    const groundAt = (cr, u) => cr.raw[clamp(Math.round((u - cr.u0) / DU), 0, cr.n - 1)];
    const bedOf = (c, x, y) => { const b = y - td * x, j = search(c.bnd, b); return { b, j, b0: c.bnd[j], b1: c.bnd[j + 1] === undefined ? c.bnd[j] + B[j].t : c.bnd[j + 1] }; };
    const fallen = new Map(), blocks = []; // key -> the height (bed-space) a block snapped at, -Infinity when it parted on its bed plane
    const rr = (k) => C.round * (1 + 1.6 * (1 - k));
    const jx = (bd, x, y, z, mid) => x - bd.lean * (y - mid) - C.wiggle * fbm(y * 5, z * 5, bd.s * 0.001, 5);
    function wall(x, y, z, ri, skip) {
      const R0 = st.R[ri], c = column(x), cr = c.R[ri], u = st.U(x, z);
      if (y > cr.top + 0.35 || y < cr.foot - 0.6) return 0.3;
      const uf = uFace(cr, y); if (u < uf - 0.5 || u > uf + 1.2) return 0.3;
      const { b, j, b0, b1 } = bedOf(c, x, y), bd = B[j], k = bd.k, mid = (b0 + b1) / 2;
      // a face too low to stand (where its riser dies along its length) does not stand proud: it goes under the soil
      const tall = sstep(0.06, 0.3, cr.top - cr.foot);
      let d = (uf - u) * Math.sin(R0.ang) - C.proud * tall + 0.12 * (1 - tall) + C.retreat * (1 - k);
      d += C.groove * (1 - sstep(0, 0.018, Math.min(b - b0, b1 - b)));
      // SWELL: a soft bed pushes out of the face as a pillow, most at its middle, held at its edges by the hard beds round it
      if (C.swell) d -= C.swell * (1 - k) * (b1 - b0) * Math.pow(Math.max(0, Math.sin(PI * clamp((b - b0) / (b1 - b0), 0, 1))), C.swellPow);
      d += C.rough * (1.2 - k) * fbm(x * 7, y * 7, z * 7, seed + 3);
      // the top: the upper tread's surface, carried forward over the face, under its soil
      // behind the crest, where the soil is drawn within a few cm of the rock's top, that rock could only be a wafer: it stays under
      let cap = cr.top - C.soil; if (u > cr.p + R0.w + 0.06) { const gt = groundAt(cr, u); cap = gt - C.soil;
        if (y > cap - 0.15) { const sh = st.Show(x, z); if (gt - sh < 0.06) cap = Math.min(cap, sh - 0.04); } }
      d = smax(d, y - cap, 0.05);
      d = Math.max(d, u - (uf + 1.0));
      // cracks: the joints of this bed and its neighbours, and the bed planes, each a slot with rounded lips
      for (const jj of [j - 1, j, j + 1]) { if (jj < 0 || jj >= B.length) continue; const bj = B[jj], q0 = c.bnd[jj], q1 = c.bnd[jj + 1] === undefined ? q0 + bj.t : c.bnd[jj + 1], inb = Math.max(q0 - b, b - q1);
        if (inb > 0.05) continue; const xw = jx(bj, x, y, z, (q0 + q1) / 2), n = search(bj.xs, xw);
        // MOUTH OPENING: a crack is widest where it is open to the air, at the face and at the top, and closes going in
        const open = C.widen ? C.widen * (1.3 - bj.k) * Math.max(1 - sstep(-0.05, C.widenD, u - uf), 1 - sstep(0, C.widenD, cr.top - y)) : 0;
        for (const nn of [n, n + 1]) { const xj = bj.xs[nn]; if (xj === undefined) continue; d = smax(d, -Math.max(Math.abs(xw - xj) - C.jw / 2 - open, inb), rr(bj.k) + open * 0.5); }
        d = smax(d, -Math.max(Math.abs((u - uf) - C.jointB) - C.jw / 2, inb), rr(bj.k));
        if (!skip) for (const nn of [n - 1, n, n + 1]) { if (!fallen.has(ri + ':' + jj + ':' + nn)) continue; const x0 = bj.xs[nn], x1 = bj.xs[nn + 1], qs = Math.max(q0, fallen.get(ri + ':' + jj + ':' + nn));
          d = smax(d, -Math.max(x0 - xw, xw - x1, qs - b, b - q1, (u - uf) - C.jointB), rr(bj.k)); } }
      d = smax(d, -(Math.min(b - b0, b1 - b) - C.jw * 0.3), rr(k) * 0.6);
      return d;
    }
    const sdf = (x, y, z) => { let d = 0.3; for (let i = 0; i < st.R.length; i++) d = Math.min(d, wall(x, y, z, i)); return d; };
    // 4. FALL, bottom up, per riser: a block falls when the bed under it has worn back more than it has, or when what held it fell
    for (let ri = 0; ri < st.R.length; ri++) { const R0 = st.R[ri], fr = rng(seed * 101 + ri * 17);
      for (let j = 1; j < B.length; j++) { const bd = B[j], below = B[j - 1], under = C.retreat * ((1 - below.k) - (1 - bd.k));
        for (let n = 0; n < bd.xs.length - 1; n++) { const x0 = bd.xs[n], x1 = bd.xs[n + 1], xm = (x0 + x1) / 2; if (xm < st.xmin + 0.3 || xm > st.xmax - 0.3) continue;
          const c = column(xm), cr = c.R[ri], q0 = c.bnd[j] + td * xm, q1 = (c.bnd[j + 1] === undefined ? c.bnd[j] + bd.t : c.bnd[j + 1]) + td * xm;
          // SNAP: a slab whose bed plane lies under the ground can still go, breaking off where it leaves the ground
          const snap = q0 < cr.foot + 0.06, lo = snap ? cr.foot + 0.04 : q0, qt = Math.min(q1, cr.top - C.soil);
          if (q0 > cr.top - C.soil - 0.12 || qt - lo < 0.14 || (snap && !C.snap)) continue;
          let held = 1; const bn0 = search(below.xs, x0), bn1 = search(below.xs, x1); for (let m = bn0; m <= bn1; m++) if (fallen.has(ri + ':' + (j - 1) + ':' + m)) held -= C.cascade;
          const lip = q1 > cr.top - C.soil - 0.05 ? 0.25 : 0, p = C.fall * ((snap ? C.snap : C.base) + (snap ? 0 : sstep(0, 0.07, under) * 0.8) + lip + (1 - held));
          if (fr() < p) { fallen.set(ri + ':' + j + ':' + n, snap ? lo - td * xm : -Infinity); const ym = (lo + qt) / 2, uf = uFace(cr, ym);
            blocks.push({ ri, j, n, k: bd.k, hue: bd.hue, snap: snap ? lo - td * xm : -Infinity, dims: [x1 - x0 - C.jw, qt - lo - C.jw * 0.6, C.jointB - C.jw], at: [xm, ym, st.zOf(uf + C.jointB / 2)], foot: cr.foot, footU: uFace(cr, cr.foot + 0.02) }); } } } }
    const col = (k, hue, lam) => { // hard beds pale and warm, soft beds deeper and redder; each bed its own shade
      const base = k > 0.5 ? [0.84, 0.74, 0.6] : [0.7, 0.5, 0.42], v = 0.9 + 0.2 * hue, l = 1 - 0.05 * lam;
      return [base[0] * v * l, base[1] * v * l, base[2] * v * l]; };
    const color = (x, y, z) => { const c = column(x), { b, j, b0, b1 } = bedOf(c, x, y), bd = B[j]; return col(bd.k, bd.hue, sstep(0.7, 1, Math.cos(((b - b0) / (b1 - b0)) * PI * 2))); };
    // a fallen block, in the place it fell from: the cliff (as it was) inside the block's cell, the cell's own cracks its faces
    function piece(bk, x, y, z, wr) { const c = column(x), u = st.U(x, z), cr = c.R[bk.ri], uf = uFace(cr, y), b = y - td * x, bj = B[bk.j], q0 = c.bnd[bk.j], q1 = c.bnd[bk.j + 1] === undefined ? q0 + bj.t : c.bnd[bk.j + 1];
      const xw = jx(bj, x, y, z, (q0 + q1) / 2), x0 = bj.xs[bk.n], x1 = bj.xs[bk.n + 1];
      const cell = Math.max(x0 + C.jw / 2 - xw, xw - x1 + C.jw / 2, Math.max(q0, bk.snap) + C.jw * 0.3 - b, b - q1 + C.jw * 0.3, (u - uf) - C.jointB + C.jw / 2);
      return smax(wall(x, y, z, bk.ri, true), cell, wr); }
    return { C, B, sdf, wall, piece, color, blocks, col, fallen };
  }

  // 5. SETTLE. Each fallen block becomes a boulder: tumbled, run out, worn, sunk; then all of them made to give way to each other.
  function Boulders(st, cl, spec, seed) {
    const P = Object.assign({ tumble: 1.4, runout: 0.45, wear: 0.24, sink: 0.22, share: 0.27, rough: 0.014, fill: 0.4 }, spec), r = rng(seed * 7 + 3);
    const rot = (ax, ang) => { const [x, y, z] = ax, c = Math.cos(ang), s = Math.sin(ang), t = 1 - c; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; };
    const mul = (A, B2) => { const M = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M.push(A[i * 3] * B2[j] + A[i * 3 + 1] * B2[3 + j] + A[i * 3 + 2] * B2[6 + j]); return M; };
    const app = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
    const appT = (M, v) => [M[0] * v[0] + M[3] * v[1] + M[6] * v[2], M[1] * v[0] + M[4] * v[1] + M[7] * v[2], M[2] * v[0] + M[5] * v[1] + M[8] * v[2]];
    const L = cl.blocks.map((b, i) => {
      const h = b.dims.map((d) => d / 2), m = Math.min(...b.dims), fallH = Math.max(0, b.at[1] - b.foot);
      const wr = P.wear * m * (1.25 - 0.5 * b.k);
      let M = rot([1, 0, 0], (r() < 0.5 ? -1 : 1) * fallH * P.tumble * (0.6 + 0.8 * r()) + (r() - 0.5) * 0.6);
      M = mul(rot([0, 1, 0], (r() - 0.5) * 1.2), M); M = mul(rot([0, 0, 1], (r() - 0.5) * 0.5), M);
      const z = st.zOf(b.footU) + 0.12 + Math.max(...h) * 0.6 + P.runout * fallH * (0.4 + 0.8 * r()), x = b.at[0] + (r() - 0.5) * 0.4 * fallH;
      return { i, b, h, m, wr, M, c: [x, 0, z], sink: P.sink * (0.6 + 0.8 * r()), s: seed + i * 13 };
    }).filter((o) => { // a block that is mostly air (a skin off a low face, a corner already gone) crumbles: it is no boulder
      const q = rng(o.s + 1); let n = 0; for (let k = 0; k < 160; k++) { const p = o.h.map((hh) => (2 * q() - 1) * hh); if (cl.piece(o.b, o.b.at[0] + p[0], o.b.at[1] + p[1], o.b.at[2] + p[2], o.wr) < 0) n++; }
      o.fill = n / 160; return o.fill >= P.fill; });
    // the boulder's own shape, in its frame: the block, worn round (more where soft), its bed's laminae left as grooves
    const local = (o, q) => { const bk = o.b, a = bk.at, cut = Math.max(Math.abs(q[0]) - o.h[0] * 1.6, Math.abs(q[1]) - o.h[1] * 1.6, Math.abs(q[2]) - o.h[2] * 1.6);
      if (cut > 0.05) return cut;
      return cl.piece(bk, a[0] + q[0], a[1] + q[1], a[2] + q[2], o.wr) + P.rough * (1.2 - bk.k) * fbm(q[0] * 6, q[1] * 6, q[2] * 6, o.s); };
    const sd = (o, p) => local(o, appT(o.M, [p[0] - o.c[0], p[1] - o.c[1], p[2] - o.c[2]]));
    // seat it: its lowest point that far under the ground at its foot
    const low = (o) => { let mn = 9; for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) mn = Math.min(mn, app(o.M, [sx * (o.h[0] - o.wr * 0.4), sy * (o.h[1] - o.wr * 0.4), sz * (o.h[2] - o.wr * 0.4)])[1]); return mn; };
    const seat = (o) => { o.c[1] = st.Show(o.c[0], o.c[2]) - low(o) - o.sink * o.m; };
    for (const o of L) seat(o);
    // give way: sample each boulder's inside; the share of it inside another is how much they overlap
    const pts = (o, n) => { const rr2 = rng(o.s), A = []; let g = 0; while (A.length < n && g++ < n * 8) { const q = [(2 * rr2() - 1) * o.h[0] * 1.3, (2 * rr2() - 1) * o.h[1] * 1.3, (2 * rr2() - 1) * o.h[2] * 1.3]; if (local(o, q) < 0) A.push(q); } return A; };
    const PT = L.map((o) => pts(o, 120));
    const share = (a, bI) => { const o = L[a], ob = L[bI]; let n = 0; for (const q of PT[a]) { const p = app(o.M, q); if (sd(ob, [p[0] + o.c[0], p[1] + o.c[1], p[2] + o.c[2]]) < 0) n++; } return n / Math.max(1, PT[a].length); };
    let moved = 1, pass = 0;
    while (moved && pass++ < 60) { moved = 0;
      for (let a = 0; a < L.length; a++) for (let b2 = a + 1; b2 < L.length; b2++) { const A = L[a], Bo = L[b2], dx = Bo.c[0] - A.c[0], dy = Bo.c[1] - A.c[1], dz = Bo.c[2] - A.c[2], dd = H(dx, dy, dz);
        if (dd > Math.max(...A.h) + Math.max(...Bo.h)) continue;
        const sh = Math.max(share(a, b2), share(b2, a)); if (sh <= P.share) continue;
        // both are moved: apart along the line between them, the upper one lifted onto the other rather than through it
        const s = 0.02 * (1 + 3 * (sh - P.share)), n = [dx / (dd || 1), dy / (dd || 1), dz / (dd || 1)];
        for (const [o, sg] of [[A, -1], [Bo, 1]]) { o.c[0] += sg * n[0] * s; o.c[2] += sg * n[2] * s; }
        const up = dy >= 0 ? Bo : A; up.c[1] += Math.abs(n[1]) * s + 0.01; for (const o of [A, Bo]) { const g = st.Show(o.c[0], o.c[2]) - low(o) - o.sink * o.m; if (o.c[1] < g || o !== up) o.c[1] = Math.max(g, o === up ? o.c[1] : g); }
        moved = 1; } }
    const color = (o, p) => { const q = appT(o.M, [p[0] - o.c[0], p[1] - o.c[1], p[2] - o.c[2]]); return cl.col(o.b.k, o.b.hue, 0.5 + 0.5 * Math.cos((q[1] / o.h[1]) * PI * 3)); };
    const bbox = (o) => { const e = H(...o.h) * 1.3 + 0.05; return [o.c[0] - e, o.c[1] - e, o.c[2] - e, o.c[0] + e, o.c[1] + e, o.c[2] + e]; };
    const worst = () => { let w = 0; for (let a = 0; a < L.length; a++) for (let b2 = 0; b2 < L.length; b2++) if (a !== b2) w = Math.max(w, share(a, b2)); return w; };
    return { P, L, sd, color, bbox, worst, passes: pass };
  }

  // SURFACE NETS over a box, cell `h`. `keep(x,y,z)` may drop faces (those buried under the ground).
  function mesh(f, box, h, color, keep, fo) { // `fo`: what shades it (itself and its neighbours), when that is more than itself
    const [x0, y0, z0, x1, y1, z1] = box, nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, nz = Math.ceil((z1 - z0) / h) + 1, nxy = nx * ny, d = new Float32Array(nx * ny * nz);
    for (let k = 0; k < nz; k += 4) for (let j = 0; j < ny; j += 4) for (let a = 0; a < nx; a += 4) {
      const c = f(x0 + (a + 1.5) * h, y0 + (j + 1.5) * h, z0 + (k + 1.5) * h), far = Math.abs(c) > 5.9 * h;
      for (let kk = k; kk < Math.min(nz, k + 4); kk++) for (let jj = j; jj < Math.min(ny, j + 4); jj++) for (let ii = a; ii < Math.min(nx, a + 4); ii++)
        d[ii + nx * (jj + ny * kk)] = far ? c : f(x0 + ii * h, y0 + jj * h, z0 + kk * h); }
    const pos = [], idx = [], EA = [0, 2, 4, 6, 0, 1, 4, 5, 0, 1, 2, 3], EB = [1, 3, 5, 7, 2, 3, 6, 7, 4, 5, 6, 7], v = new Float64Array(8);
    let prev = new Int32Array(nxy), cur = new Int32Array(nxy), nv = 0;
    const quad = (a, b, c, e, kp) => { if (keep && !(keep(a) || keep(b) || keep(c) || keep(e))) return; if (kp) idx.push(a, b, c, a, c, e); else idx.push(a, c, b, a, e, c); };
    const P3 = (q) => [pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2]];
    const kv = keep ? (q) => keep(...P3(q)) : null;
    for (let k = 0; k < nz - 1; k++) { cur.fill(-1);
      for (let j = 0; j < ny - 1; j++) for (let a = 0; a < nx - 1; a++) { const b = a + nx * (j + ny * k);
        v[0] = d[b]; v[1] = d[b + 1]; v[2] = d[b + nx]; v[3] = d[b + nx + 1]; v[4] = d[b + nxy]; v[5] = d[b + nxy + 1]; v[6] = d[b + nxy + nx]; v[7] = d[b + nxy + nx + 1];
        let mask = 0; for (let c = 0; c < 8; c++) if (v[c] < 0) mask |= 1 << c; if (mask === 0 || mask === 255) continue;
        let sx = 0, sy = 0, sz = 0, n = 0;
        for (let e = 0; e < 12; e++) { const p = EA[e], q = EB[e]; if (((mask >> p) & 1) === ((mask >> q) & 1)) continue; const t = v[p] / (v[p] - v[q]);
          sx += (p & 1) + ((q & 1) - (p & 1)) * t; sy += ((p >> 1) & 1) + (((q >> 1) & 1) - ((p >> 1) & 1)) * t; sz += ((p >> 2) & 1) + (((q >> 2) & 1) - ((p >> 2) & 1)) * t; n++; }
        pos.push(x0 + (a + sx / n) * h, y0 + (j + sy / n) * h, z0 + (k + sz / n) * h); const me = nv++, s0 = v[0] < 0; cur[a + nx * j] = me;
        const Q = (A, B2, C2, E, kp) => { if (kv && !(kv(A) || kv(B2) || kv(C2) || kv(E))) return; if (kp) idx.push(A, B2, C2, A, C2, E); else idx.push(A, C2, B2, A, E, C2); };
        if (v[1] < 0 !== s0 && j > 0 && k > 0) Q(me, cur[a + nx * (j - 1)], prev[a + nx * (j - 1)], prev[a + nx * j], s0);
        if (v[2] < 0 !== s0 && a > 0 && k > 0) Q(me, prev[a + nx * j], prev[a - 1 + nx * j], cur[a - 1 + nx * j], s0);
        if (v[4] < 0 !== s0 && a > 0 && j > 0) Q(me, cur[a - 1 + nx * j], cur[a - 1 + nx * (j - 1)], cur[a + nx * (j - 1)], s0); }
      const t = prev; prev = cur; cur = t; }
    const nrm = new Float32Array(pos.length), col = new Float32Array(pos.length), e = h * 0.5;
    for (let q = 0; q < nv; q++) { const x = pos[q * 3], y = pos[q * 3 + 1], z = pos[q * 3 + 2];
      let gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e); const l = H(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
      nrm[q * 3] = gx; nrm[q * 3 + 1] = gy; nrm[q * 3 + 2] = gz;
      let occ = 0; const fa = fo || f; for (const t of [0.02, 0.05, 0.1, 0.2]) occ += 1 - clamp(fa(x + gx * t, y + gy * t, z + gz * t) / t, 0, 1);
      const tone = (1 - 0.2 * occ) * (0.92 + 0.12 * Math.max(0, gy)), c = color(x, y, z); col[q * 3] = c[0] * tone; col[q * 3 + 1] = c[1] * tone; col[q * 3 + 2] = c[2] * tone; }
    return { pos: Float32Array.from(pos), idx: Uint32Array.from(idx), nrm, col };
  }

  // a whole scene: the stage, its cliffs, their boulders; meshes ready for a viewer
  // TORS. A body of rock cut into cells by three joint sets (two upright, crossing at `strike`; one of sheets, near flat,
  // thickening with depth), and a weathering front that has sunk through it: a rolling surface, the rock above it rotted
  // to grit and stripped down to the ground. What is left: every cell whose middle is under the front, eaten from its
  // joints inward, the more the nearer the front it lay (`round`, dying with depth by `lam`), and more from above than
  // below (`aniso`). A core left with a gap under it drops onto whatever is under it and tilts towards its lower side.
  function Tor(st, spec, seed) {
    const T = Object.assign({ relief: 1.3, g0: 0, sp: [0.62, 0.5], spVar: 0.35, sheet: 0.3, grow: 0.25, sheetVar: 0.3, strike: null, dip: 5,
      round: 0.35, aniso: 0.45, lam: 0.5, jw: 0.03, rough: 0.016, R: 2.4, sink: 0.12, tilt: 0.45, drift: 0.6, rd: 0.9, strip: 0, curve: 0.5, stagger: 0.6, shut: 1, oblique: 0 }, spec), r = rng(seed * 53 + 7);
    const strike = T.strike === null ? r() * PI : T.strike * PI / 180, ca = Math.cos(strike), sa = Math.sin(strike), td = Math.tan(T.dip * PI / 180);
    // the joints, in the strike frame (a along strike, b across it). Spacing drifts along each axis (massive stretches and
    // shattered ones); the cross joints (set b) are each strip's own, so they stop at the strike joints, staggered
    const joints = (sp, s0, lo, hi) => { const xs = []; let v = lo - sp * r(); while (v < hi) { xs.push(v); v += sp * Math.exp(T.drift * fbm(v * 0.35, s0, 0.5, seed + 61)) * (1 + T.spVar * (2 * r() - 1)); } return xs; };
    const A = joints(T.sp[0], 1.1, -T.R - 3, T.R + 3), Bs = A.map((_, i) => joints(T.sp[1], 2.3 + i * 0.37, -T.R - 3, T.R + 3));
    // OBLIQUE: each strip's cross joints run at that strip's own slant off the square (`oblique`, degrees at most)
    const shear = A.map(() => Math.tan(T.oblique * PI / 180 * (2 * r() - 1)));
    // the front sinks deepest where the joints are closest (water gets in by them): its height is read off how many joints
    // lie near, against how many would at the mean spacing
    const search = (X, v) => { let lo = 0, hi = X.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (X[m] <= v) lo = m; else hi = m - 1; } return lo; };
    const near = (xs, v, rd) => { let n = 0; for (const q of xs) { const t = Math.abs(q - v) / rd; if (t < 1) n += 1 - t * t * (3 - 2 * t); } return n / rd; };
    const toF = (x, z) => [(x - cx) * ca + (z - cz) * sa, -(x - cx) * sa + (z - cz) * ca];
    let cx = 0, cz = 0;
    const F = (x, z) => { const [a, b] = toF(x, z), i = Math.max(0, Math.min(A.length - 2, search(A, a))), rd = T.rd;
      const da = near(A, a, rd) * T.sp[0], db = near(Bs[i], b, rd) * T.sp[1], dens = Math.max(0.15, da * db);
      return T.g0 - T.strip + T.relief * Math.max(-1, -Math.log(dens)) * 0.9 + T.relief * 0.12 + 0.18 * fbm(x * 0.5, 7.7, z * 0.5, seed + 43); };
    // the tor is where the front stands highest in the stage: look there
    let best = -9, bx = 0, bz = 0; for (let x = st.xmin + T.R * 0.8; x <= st.xmax - T.R * 0.8; x += 0.15) for (let z = st.zmin + T.R + 1; z <= st.zmax - T.R; z += 0.15) { const f = F(x, z); if (f > best) { best = f; bx = x; bz = z; } }
    cx = 0; cz = 0; // the joints are laid about the stage's origin; the look is moved, not the rock
    const top = best + 0.2, sheets = [top]; for (let k = 0; sheets[k] > T.g0 - T.strip - T.relief - 1.6; k++) sheets.push(sheets[k] - T.sheet * (1 + T.grow * k) * (1 + T.sheetVar * (2 * r() - 1)));
    const toW = (a, b) => [cx + a * ca - b * sa, cz + a * sa + b * ca];
    const L = [];
    for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < Bs[i].length - 1; j++) {
      const a0 = A[i], a1 = A[i + 1], b0 = Bs[i][j], b1 = Bs[i][j + 1], am = (a0 + a1) / 2, bm = (b0 + b1) / 2;
      const [x, z] = toW(am, bm); if (Math.hypot(x - bx, z - bz) > T.R + 0.4) continue;
      // the sheets of a column follow the front over it (`curve`: onion skins under a dome) and are set a little off their
      // neighbours' (`stagger`), so no two stacks are layered alike
      const f = F(x, z), g = st.G(x, z), tilt = td * am + T.curve * (f - best) + T.stagger * T.sheet * (r() - 0.5);
      for (let k = 0; k < sheets.length - 1; k++) { const y1 = sheets[k] + tilt, y0 = sheets[k + 1] + tilt, ym = (y0 + y1) / 2;
        if (ym > f || y1 < g - 0.05) continue;
        // deep under the front the joints are shut and the cell barely eaten (it binds to its neighbours); near it they gape
        const fresh = Math.exp(-Math.max(0, f - y1) / T.lam), jw = T.jw * (T.shut ? fresh : 1) - (T.shut ? 0.012 * (1 - fresh) : 0);
        const h = [(a1 - a0) / 2 - jw / 2, (y1 - y0) / 2 - jw / 2, (b1 - b0) / 2 - jw / 2], mh = Math.min(...h);
        const w = T.round * mh * fresh + 0.012;
        L.push({ i: L.length, cell: [i, j, k], sh: shear[i], h, w, wt: w * (1 + T.aniso), wb: w * (1 - T.aniso), c: [x, ym, z], M: rot3y(strike), s: seed * 7 + L.length * 13, hue: r(), ground: g }); } }
    // each core's shape, in its own frame: the cell, eaten from every joint, from above more than from below
    const local = (o, q0) => { const q = [q0[0], q0[1], q0[2] - o.sh * q0[0]], wt = Math.min(o.wt, o.h[1] * 0.95), wb = Math.min(o.wb, o.h[1] * 0.95), hy = o.h[1] - (wt + wb) / 2, oy = (wb - wt) / 2, y = q[1] - oy;
      const rr = Math.min(y > 0 ? wt : wb, o.h[0] * 0.95, o.h[2] * 0.95, hy * 0.98 + 0.001), rs = Math.min(o.w, o.h[0] * 0.95, o.h[2] * 0.95);
      const qx = Math.abs(q[0]) - (o.h[0] - rs), qy = Math.abs(y) - (hy - rr), qz = Math.abs(q[2]) - (o.h[2] - rs);
      const rad = Math.max(rr, rs), ex = Math.max(qx + rs - rad, 0), ey = Math.max(qy + rr - rad, 0), ez = Math.max(qz + rs - rad, 0);
      return Math.hypot(ex, ey, ez) + Math.min(Math.max(qx + rs - rad, qy + rr - rad, qz + rs - rad), 0) - rad + T.rough * fbm(q[0] * 6, q[1] * 6, q[2] * 6, o.s); };
    const appT = (M, v) => [M[0] * v[0] + M[3] * v[1] + M[6] * v[2], M[1] * v[0] + M[4] * v[1] + M[7] * v[2], M[2] * v[0] + M[5] * v[1] + M[8] * v[2]];
    const app = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
    const sd = (o, p) => local(o, appT(o.M, [p[0] - o.c[0], p[1] - o.c[1], p[2] - o.c[2]]));
    // SETTLE, bottom up: probe straight down under four points of each core's underside for the nearest surface below
    // (another core, or the ground); drop it onto the highest, and tilt it towards the lowest
    const probe = (x, z, yFrom, self) => { let best = st.G(x, z) - T.sink * 0.5;
      for (const o of L) { if (o === self || o.dead || Math.abs(o.c[0] - x) > 1 || Math.abs(o.c[2] - z) > 1 || o.c[1] > yFrom + 0.2) continue;
        let y = yFrom; for (let n = 0; n < 40 && y > best; n++) { const d = sd(o, [x, y, z]); if (d < 0.004) { if (y > best) best = y; break; } y -= Math.max(d, 0.006); } }
      return best; };
    L.sort((A, B2) => A.c[1] - A.h[1] - (B2.c[1] - B2.h[1]));
    let moved = 0;
    for (const o of L) {
      const yb = o.c[1] - o.h[1] + o.wb * 0.3, pts = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([u, v]) => { const pw = app(o.M, [u * (o.h[0] - o.w), 0, v * (o.h[2] - o.w)]); return [o.c[0] + pw[0], o.c[2] + pw[2]]; });
      const sup = pts.map(([x, z]) => probe(x, z, yb - 0.004, o)), hi = Math.max(...sup), lo = Math.min(...sup), gap = yb - hi;
      if (gap > 0.02) { o.c[1] -= gap - 0.01; moved++;
        // the side over the lowest support goes down: a turn about the horizontal line across that side
        const k = sup.indexOf(lo), d = [pts[k][0] - o.c[0], pts[k][1] - o.c[2]], dl = Math.hypot(...d) || 1, ang = Math.min(T.tilt, Math.atan2(hi - lo, 2 * dl) * 0.9);
        if (ang > 0.02) { o.M = mul3(rot3([-d[1] / dl, 0, d[0] / dl], -ang), o.M); o.c[1] -= Math.sin(ang) * Math.min(o.h[0], o.h[2]) * 0.4; } }
      if (o.c[1] + o.h[1] < st.G(o.c[0], o.c[2]) - 0.03) o.dead = true; }
    const live = L.filter((o) => !o.dead);
    const color = (o, p) => { const v = 0.9 + 0.2 * o.hue, q = appT(o.M, [p[0] - o.c[0], p[1] - o.c[1], p[2] - o.c[2]]), up = sstep(-o.h[1], o.h[1], q[1]);
      return [0.8 * v * (0.93 + 0.07 * up), 0.75 * v * (0.93 + 0.07 * up), 0.66 * v]; };
    const bbox = (o) => { const e = Math.hypot(...o.h) + 0.05; return [o.c[0] - e, o.c[1] - e, o.c[2] - e, o.c[0] + e, o.c[1] + e, o.c[2] + e]; };
    return { T, L: live, sd, color, bbox, centre: [bx, best, bz], moved, F };
  }
  function rot3(ax, ang) { const [x, y, z] = ax, c = Math.cos(ang), s = Math.sin(ang), t = 1 - c; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; }
  const rot3y = (ang) => rot3([0, 1, 0], -ang);
  function mul3(A, B2) { const M = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M.push(A[i * 3] * B2[j] + A[i * 3 + 1] * B2[3 + j] + A[i * 3 + 2] * B2[6 + j]); return M; }

  function scene(o) {
    const seed = o.seed || 1, st = Stage(o.stage, seed), h = o.h || 0.025;
    if (o.tor) return torScene(o, st, seed, h);
    const cl = Cliff(st, o.cliff || {}, seed), bo = Boulders(st, cl, o.boulders || {}, seed);
    // rock is cut off a little under the drawn ground, inside its own distance, so where it meets the soil its edge is closed
    // and hidden; the flat cut itself, wholly under the ground, is then dropped
    const under = (f, wafer) => (x, y, z) => { const s = st.Show(x, z), d = Math.max(f(x, y, z), s - 0.03 - y); return d; }, buried = (x, y, z) => y > st.Show(x, z) - 0.02;
    const out = { stage: st, cliff: cl, boulders: bo, meshes: [] };
    let ymin = 9, ymax = -9; for (let x = st.xmin; x <= st.xmax; x += 0.2) for (let z = st.zmin; z <= st.zmax; z += 0.2) { const g = st.G(x, z); ymin = Math.min(ymin, g); ymax = Math.max(ymax, g); }
    if (o.cliffs !== false) for (let i = 0; i < st.R.length; i++) { const R0 = st.R[i], a = st.riser(R0, 0), zf = st.zOf(R0.p), zb = st.zOf(R0.p + R0.w);
      out.meshes.push(Object.assign({ name: 'cliff' + i }, mesh(under((x, y, z) => cl.wall(x, y, z, i)), [st.xmin, a.foot - 0.35, zb - 0.6, st.xmax, a.top + 0.25, zf + 0.6], h, cl.color, buried))); }
    if (o.fallen !== false) for (const b of bo.L) out.meshes.push(Object.assign({ name: 'boulder' + b.i }, mesh(under((x, y, z) => bo.sd(b, [x, y, z])), bo.bbox(b), h * 0.8, (x, y, z) => bo.color(b, [x, y, z]), buried)));
    out.ymin = ymin; out.ymax = ymax; return out;
  }

  function torScene(o, st, seed, h) {
    const tr = Tor(st, o.tor, seed), under = (f) => (x, y, z) => Math.max(f(x, y, z), st.Show(x, z) - 0.03 - y), buried = (x, y, z) => y > st.Show(x, z) - 0.02;
    const out = { stage: st, tor: tr, meshes: [], boulders: { L: tr.L, worst: () => 0, passes: tr.moved } };
    for (const c of tr.L) out.meshes.push(Object.assign({ name: 'core' + c.i }, mesh(under((x, y, z) => tr.sd(c, [x, y, z])), tr.bbox(c), h, (x, y, z) => tr.color(c, [x, y, z]), buried)));
    let ymin = 9, ymax = -9; for (const c of tr.L) { ymin = Math.min(ymin, c.c[1] - c.h[1]); ymax = Math.max(ymax, c.c[1] + c.h[1]); }
    out.ymin = Math.max(ymin, tr.centre[1] - 2); out.ymax = ymax; out.look = tr.centre; return out;
  }

  const api = { Stage, Cliff, Boulders, Tor, mesh, scene, rng, fbm, sstep, smin, smax };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Geology = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
