// LAND AS FLESH UNDER TENSION: CLIFFS THAT CANNOT HOLD THEIR HEIGHT. flesh6 (runs/038-flesh-contact) with TIERS below.
//
//   CLIMBING: where a cut is pushed shut, one lip has to go over the other. Each stroke has one side that overrides
//     along its whole length (the side that, weighed by how far it is pushed over, already stands higher). Where the
//     lips overlap, the overriding lip is lifted and the one beneath it pressed down, each by `climb` times the overlap
//     over two (a long straight cut ends up stepped by `climb` times the overlap), and the rise is solved again.
//   CORNERS: strokes may turn sharply (`corner`, `zigzag`) instead of crossing one another; cracks in nature meet and
//     stop, or turn, they do not run through each other.
//     Or a stroke runs up to another and stops against it (`tee`): a hard joint, not a crossing.
//   The released stress is evened out along each cut over its neighbours on the same side, so the nodes beside a cut
//     carry it smoothly, not in steps of the grid.
//
// As runs/036-flesh-climb/flesh4.js, with three changes:
//   BEND: a `corner` stroke turns by `bend` degrees, from a gentle bend (small) to a blade-thin wedge (near 180).
//   OVERRIDING SIDE PER LEG (`over: 'leg'`): a stroke made of straight legs picks its overriding side leg by leg, so it
//     can change at a corner. `over: 'stroke'` keeps flesh4's one side per stroke.
//   BROW (`brow: 'fit'`): a point where the skin meets a cut takes its values from a weighted plane fitted to the nodes
//     around it on its own side (in sight of it, not across any cut), instead of carrying on from two nodes along one
//     grid edge. `brow: 'edge'` keeps flesh4's rule.
//
// CONTACT (`cap`, flesh6): a lip that goes over the other side may go no further than `cap` times the width of flesh it
//   goes over, measured from the cut to the next cut of another leg or stroke. Where it would, the two lips push on
//   each other (a load on each, solved again, a few rounds) until it does not. `cap: 0` leaves lips free, as flesh5.
//   BULGE (`bulge`): what is held back is not lost: the strip it was pushed against rises by `bulge` times the overlap
//   held back times `depth` over the strip's width, as squeezed flesh would.
//
// TIERS (flesh7): a cliff taller than `hold` metres cannot stand. Behind its brow, `back` times its height back from the
//   cut, the higher side cracks along the stretch that is too tall, and the strip between the crack and the cliff drops
//   by what the cliff had too much. The crack is a slip, not a cut: the flesh stays joined across it but shifted by the
//   drop (so it lets go of no stress and does not open or close). Its own step may in turn be too tall, so it cracks again behind, up to `tiers` times. Where a crack would run into
//   another cut it stops.
(function (root) {
  const TAU = 2 * Math.PI, rad = Math.PI / 180;
  const DEF = { L: 80, d: 1, base: 20, relief: 8, hills: [90, 150], stress: [70, 160], throw: 30, push: 20, reach: 25, open: 0, twist: 0.5, gape: 12, depth: 30, climb: 1, bend: 90, over: 'leg', brow: 'fit', cap: 0.5, bulge: 0, hold: 0, back: 0.6, tiers: 4, cuts: 'one', turn: null, walk: 33 };
  const rng = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const segX = (ax, az, bx, bz, cx, cz, dx, dz) => { const rx = bx - ax, rz = bz - az, sx = dx - cx, sz = dz - cz, den = rx * sz - rz * sx; if (Math.abs(den) < 1e-12) return null;
    const t = ((cx - ax) * sz - (cz - az) * sx) / den, u = ((cx - ax) * rz - (cz - az) * rx) / den; return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? t : null; };

  // the strokes, in a frame turned by `turn`
  function strokes(kind, turn, q, P) {
    const arc = (len, bend, ang, ox, oz) => { ox += 0.311; oz += 0.173; const tx = Math.cos(ang), tz = Math.sin(ang), cx = ox - tz * bend, cz = oz + tx * bend, a0 = Math.atan2(oz - cz, ox - cx), pts = [];
      for (let t = -len / 2; t <= len / 2 + 1e-9; t += 1) { const a = a0 + t / bend, R = Math.abs(bend); pts.push([cx + R * Math.cos(a), cz + R * Math.sin(a)]); } return { pts, closed: false }; };
    const loop = (r, ox, oz, wob, ph) => { const pts = []; for (let i = 0; i < 220; i++) { const th = i / 220 * TAU, rr = r * (1 + wob * Math.sin(2 * th + ph)); pts.push([ox + rr * Math.cos(th), oz + rr * Math.sin(th)]); } return { pts, closed: true }; };
    // straight legs, each [length, heading off `turn` in degrees], centred on the land, sampled every metre with the corners kept exact
    const legs = (L2, ang, at) => { let x = 0, z = 0; const pts = [[x, z]], lg = []; L2.forEach(([len, h], li) => { const a = ang + h * rad; for (let t = 1; t <= len; t++) { pts.push([x + Math.cos(a) * t, z + Math.sin(a) * t]); lg.push(li); } x += Math.cos(a) * len; z += Math.sin(a) * len; });
      // centred on the midpoint of its ends, or on the point after leg `at`
      let mx = (pts[0][0] + pts[pts.length - 1][0]) / 2, mz = (pts[0][1] + pts[pts.length - 1][1]) / 2; if (at !== undefined) { const j = L2.slice(0, at + 1).reduce((a, l) => a + l[0], 0); [mx, mz] = pts[j]; }
      return { pts: pts.map(([a, b]) => [a - mx + 0.311, b - mz + 0.173]), lg, closed: false }; };
    const ph = q() * TAU, C = {
      one: () => [arc(130, 110, turn, 0, 0)],
      corner: () => [legs([[70, 0], [70, P.bend]], turn, 0)],
      zigzag: () => [legs([[40, 30], [40, -30], [40, 30], [40, -30]], turn)],
      tee: () => { const tx = Math.cos(turn), tz = Math.sin(turn), a2 = turn + 100 * rad, ex = 15 * tx + 0.311, ez = 15 * tz + 0.173, sx = ex + 60 * Math.cos(a2), sz = ez + 60 * Math.sin(a2), pts = [];
        for (let t = 0; t <= 60.3; t += 1) pts.push([sx - t * Math.cos(a2), sz - t * Math.sin(a2)]); pts.push([ex - 0.3 * Math.cos(a2), ez - 0.3 * Math.sin(a2)]);
        return [legs([[140, 0]], turn), { pts, closed: false }]; },
    };
    return (C[kind] || C.one)();
  }

  function Build(spec, seed, extra, fixV) {
    const P = Object.assign({}, DEF, spec || {}), q = rng(seed * 7919 + 17), L = P.L, d = P.d, n = Math.round(2 * L / d) + 1, N = n * n, t0 = Date.now();
    const wave = (r) => { const l = r[0] + (r[1] - r[0]) * q(), th = q() * TAU; return [TAU / l * Math.cos(th), TAU / l * Math.sin(th), q() * TAU]; };
    const two = (r) => { const a = wave(r), b = wave([r[0] / 2, r[1] / 2]); return (x, z) => 0.65 * Math.sin(a[0] * x + a[1] * z + a[2]) + 0.35 * Math.sin(b[0] * x + b[1] * z + b[2]); };
    const hill = two(P.hills), turn = (P.turn === null ? q() * 180 : P.turn) * rad, S = (x, z) => P.base + P.relief * hill(x, z);
    // stress: shear s = curl(psi) * throw/(2 reach)  +  grad(chi), with -lap(chi) = pressure b = push/reach^2 * beta
    const W = (r, w) => { const [kx, kz, p] = wave(r); return { kx, kz, p, w, k2: kx * kx + kz * kz }; };
    const PS = [W(P.stress, 0.65), W([P.stress[0] / 2, P.stress[1] / 2], 0.35)], BE = [W(P.stress, 0.65), W([P.stress[0] / 2, P.stress[1] / 2], 0.35)];
    const sh = P.throw / (2 * P.reach), pr = P.push / (P.reach * P.reach);
    const stress = (x, z) => { let sx = 0, sz = 0; for (const w of PS) { const c = Math.cos(w.kx * x + w.kz * z + w.p) * w.w / Math.sqrt(w.k2); sx += sh * c * w.kz; sz -= sh * c * w.kx; }
      for (const w of BE) { const c = Math.cos(w.kx * x + w.kz * z + w.p) * w.w / w.k2; sx += pr * c * w.kx; sz += pr * c * w.kz; } return [sx, sz]; };
    const Wo = W(P.stress, 1), Wd1 = W(P.stress, 1), Wd2 = W(P.stress, 1), sv = (w, x, z) => Math.sin(w.kx * x + w.kz * z + w.p), gs = P.gape / (2 * P.reach);
    const plane = (x, z) => { const pm = P.open + (1 - Math.abs(P.open)) * sv(Wo, x, z), d1 = P.twist * sv(Wd1, x, z), d2 = P.twist * sv(Wd2, x, z); return [gs * (pm + d1), gs * d2, gs * (pm - d1)]; };
    const beta = (x, z) => BE.reduce((a, w) => a + w.w * Math.sin(w.kx * x + w.kz * z + w.p), 0);

    const CU = strokes(P.cuts, turn, q, P).concat(extra || []), SEG = []; CU.forEach((c, ci) => { const m = c.pts.length, e = c.closed ? m : m - 1; for (let i = 0; i < e; i++) { const a = c.pts[i], b = c.pts[(i + 1) % m]; SEG.push({ c: ci, lg: ci * 64 + (c.lg ? c.lg[i] : 0), ax: a[0], az: a[1], bx: b[0], bz: b[1], drop: c.drop ? (c.drop[i] + c.drop[i + 1]) / 2 : undefined, tx: c.tw ? c.tw[i][0] : 0, tz: c.tw ? c.tw[i][1] : 0 }); } });
    const HC = 2, hk = (i, k) => i * 4096 + k, hash = new Map(); SEG.forEach((s, si) => { const i0 = Math.floor((Math.min(s.ax, s.bx) + L) / HC), i1 = Math.floor((Math.max(s.ax, s.bx) + L) / HC), k0 = Math.floor((Math.min(s.az, s.bz) + L) / HC), k1 = Math.floor((Math.max(s.az, s.bz) + L) / HC);
      for (let i = i0; i <= i1; i++) for (let k = k0; k <= k1; k++) { const key = hk(i, k); if (!hash.has(key)) hash.set(key, []); hash.get(key).push(si); } });
    const near = (x0, z0, x1, z1) => { const out = new Set(); for (let i = Math.floor((x0 + L) / HC); i <= Math.floor((x1 + L) / HC); i++) for (let k = Math.floor((z0 + L) / HC); k <= Math.floor((z1 + L) / HC); k++) { const h = hash.get(hk(i, k)); if (h) for (const s of h) out.add(s); } return out; };
    const hitSeg = (ax, az, bx, bz, ci) => { let best = null; for (const si of near(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz))) { const s = SEG[si]; if (ci !== undefined && s.c !== ci) continue; const t = segX(ax, az, bx, bz, s.ax, s.az, s.bx, s.bz); if (t !== null && (!best || t < best.t)) best = { t, c: s.c, lg: s.lg, si }; } return best; };
    // which side of cut ci a point is on: by the nearest segment of that cut
    const sideOf = (x, z, ci) => { let bd = 1e18, sg = 1; for (const si of near(x - 3, z - 3, x + 3, z + 3)) { const s = SEG[si]; if (s.c !== ci) continue; const ux = s.bx - s.ax, uz = s.bz - s.az, l2 = ux * ux + uz * uz, t = Math.max(0, Math.min(1, ((x - s.ax) * ux + (z - s.az) * uz) / l2)), px = s.ax + t * ux - x, pz = s.az + t * uz - z, dd = px * px + pz * pz;
      if (dd < bd) { bd = dd; sg = ux * (z - s.az) - uz * (x - s.ax) >= 0 ? 1 : -1; } } return sg; };

    // the sheet: grid nodes joined to their four neighbours unless a cut runs between; released stress on cut faces
    const X = (i) => -L + i * d, c0 = d * d / (P.reach * P.reach), blk = new Uint8Array(N), blkU = new Uint8Array(N), rhs = new Float64Array(N), rx = new Float64Array(N), rz = new Float64Array(N), BK = [];
    const DIRS = [[1, 0, 1], [-1, 0, 2], [0, 1, 4], [0, -1, 8]];
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) { const a = k * n + i; for (const [di, dk, bit] of DIRS) { const i2 = i + di, k2 = k + dk; if (i2 < 0 || k2 < 0 || i2 >= n || k2 >= n) continue;
      const hit = hitSeg(X(i), X(k), X(i2), X(k2)); if (!hit) continue;
      // a crack from a cliff that failed stays joined, but slipped: the strip side lower by the drop
      // a crack where a cliff failed parts the rise only: the strip in front of it is pressed down by its load, the block behind is not
      { const sg = SEG[hit.si]; if (sg.drop !== undefined && sg.tx + sg.tz !== 0) { blkU[a] |= bit; if (-(di * sg.tx + dk * sg.tz) > 0) rhs[a] -= sg.drop; continue; } }
      blk[a] |= bit; blkU[a] |= bit; BK.push({ a, b: k2 * n + i2, di, dk, t: hit.t, c: hit.c, lg: hit.lg, o: P.over === 'leg' ? hit.lg : hit.c, s: sideOf(X(i), X(k), hit.c) }); const mx = X(i) + hit.t * di * d, mz = X(k) + hit.t * dk * d, [sx, sz] = stress(mx, mz); rhs[a] -= d * (sx * di + sz * dk); const [sxx, sxz, szz] = plane(mx, mz); rx[a] -= d * (sxx * di + sxz * dk); rz[a] -= d * (sxz * di + szz * dk); } }
    const Amul = (x, out, M) => { for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) { const a = k * n + i; let s = c0 * x[a]; const b = M[a];
      if (i < n - 1 && !(b & 1)) s += x[a] - x[a + 1]; if (i > 0 && !(b & 2)) s += x[a] - x[a - 1]; if (k < n - 1 && !(b & 4)) s += x[a] - x[a + n]; if (k > 0 && !(b & 8)) s += x[a] - x[a - n]; out[a] = s; } };
    let it = 0; const solve = (b, M = blk) => { const x = new Float64Array(N), r = Float64Array.from(b), p = Float64Array.from(b), Ap = new Float64Array(N); let rr = r.reduce((a, v) => a + v * v, 0), r0 = rr || 1, k = 0;
      for (; k < 6000 && rr > 1e-14 * r0; k++) { Amul(p, Ap, M); let pAp = 0; for (let a = 0; a < N; a++) pAp += p[a] * Ap[a]; const al = rr / pAp; let rn = 0; for (let a = 0; a < N; a++) { x[a] += al * p[a]; r[a] -= al * Ap[a]; rn += r[a] * r[a]; } const be = rn / rr; rr = rn; for (let a = 0; a < N; a++) p[a] = r[a] + be * p[a]; }
      it = Math.max(it, k); return x; };
    // even out what is let go along each cut: each node beside a cut shares it with the nodes beside it on the same side
    const bn = []; for (let a = 0; a < N; a++) if (blk[a]) bn.push(a); const nb = new Map();
    for (const a of bn) { const i = a % n, k = (a / n) | 0, L2 = [a]; for (let dk = -1; dk <= 1; dk++) for (let di = -1; di <= 1; di++) { if (!di && !dk) continue; const i2 = i + di, k2 = k + dk; if (i2 < 0 || k2 < 0 || i2 >= n || k2 >= n) continue; const b = k2 * n + i2; if (blk[b] && !hitSeg(X(i), X(k), X(i2), X(k2))) L2.push(b); } nb.set(a, L2); }
    const even = (F) => { for (let pass = 0; pass < 2; pass++) { const G = new Map(); for (const a of bn) { const L2 = nb.get(a); G.set(a, L2.reduce((t, b) => t + F[b], 0) / L2.length); } for (const [a, v] of G) F[a] = v; } return F; };
    even(rhs); even(rx); even(rz);
    let u = solve(rhs, blkU), vx = solve(rx), vz = solve(rz);
    // closing climbs: one overriding side per stroke, lifted by the overlap; the lip beneath pressed down
    const ov = (e) => Math.max(0, -((vx[e.b] - vx[e.a]) * e.di + (vz[e.b] - vz[e.a]) * e.dk)), V = new Map();
    for (const e of BK) V.set(e.o, (V.get(e.o) || 0) + ov(e) * (u[e.a] - u[e.b]) * e.s);
    const verg = fixV ? (c) => fixV.get(c) || 1 : (c) => (V.get(c) || 0) >= 0 ? 1 : -1;
    // contact: how wide the flesh is that each lip would go over, and the push that keeps it there
    const rayW = (x, z, dx, dz, lg, R = 40) => { let best = R; for (const si of near(Math.min(x, x + dx * R), Math.min(z, z + dz * R), Math.max(x, x + dx * R), Math.max(z, z + dz * R))) { const sg = SEG[si]; if (sg.lg === lg) continue;
        const t = segX(x, z, x + dx * R, z + dz * R, sg.ax, sg.az, sg.bx, sg.bz); if (t !== null) best = Math.min(best, t * R); } return best; };
    let held = 0, heldMax = 0, capped = 0; const lam = new Float64Array(BK.length), rho = new Float64Array(BK.length).fill(P.reach), prev = new Float64Array(BK.length), ov0 = new Float64Array(BK.length), wid = new Float64Array(BK.length);
    BK.forEach((e, j) => { const x = X(e.a % n) + e.t * e.di * d, z = X((e.a / n) | 0) + e.t * e.dk * d, mine = e.s === verg(e.o); e.under = mine ? 1 : -1; // the lip at a goes over b's side if a's side overrides
      wid[j] = mine ? rayW(x, z, e.di, e.dk, e.lg) : rayW(x, z, -e.di, -e.dk, e.lg); ov0[j] = ov(e); });
    if (P.cap) for (let round = 0; round < 12; round++) { let worst = 0, any = false;
      BK.forEach((e, j) => { if (e.under < 0) return; const ex = ov(e) - P.cap * wid[j]; if (round && lam[j] > prev[j]) { const r = (ov0[j] - ov(e)) / lam[j]; if (r > 0) rho[j] = Math.min(500, Math.max(1, r)); }
        prev[j] = lam[j]; const nl = Math.max(0, lam[j] + 0.8 * ex / rho[j]); if (nl !== lam[j]) any = true; lam[j] = nl; worst = Math.max(worst, ex); });
      if (P.dbg) console.log("round", round, worst.toFixed(2), Math.max(...lam).toFixed(3), BK.filter((e, j) => lam[j] > 0).length); if (!any || worst < 0.05) break; const cx = Float64Array.from(rx), cz = Float64Array.from(rz), fx = new Float64Array(N), fz = new Float64Array(N);
      BK.forEach((e, j) => { if (lam[j] > 0 && e.under > 0) { fx[e.a] -= d * lam[j] * e.di; fz[e.a] -= d * lam[j] * e.dk; } }); even(fx); even(fz);
      for (let a = 0; a < N; a++) { cx[a] += fx[a]; cz[a] += fz[a]; } vx = solve(cx); vz = solve(cz); }
    BK.forEach((e, j) => { const h = Math.max(0, ov0[j] - ov(e)); if (h > 0.05) { capped++; held += h; heldMax = Math.max(heldMax, h); } });
    let flapLen = 0, overLen = 0;
    if (P.climb || P.bulge) { const r2 = new Float64Array(N); BK.forEach((e, j) => { const o = ov(e); if (o > 0) r2[e.a] += d * P.climb * o / (2 * P.reach) * (e.s === verg(e.o) ? 1 : -1);
        // held back: the strip on the far side of b (if a overrides) or a's own strip (if b overrides) is squeezed and rises
        const h = Math.max(0, ov0[j] - o); if (P.bulge && h > 0 && e.under < 0) r2[e.a] += d * P.bulge * h * P.depth / Math.max(2, wid[j]) / (2 * P.reach); });
      even(r2); for (let a = 0; a < N; a++) r2[a] += rhs[a]; u = solve(r2, blkU); }
    for (const e of BK) { const o = ov(e); if (o < 0.5 || e.s !== verg(e.o)) continue; overLen++; if (u[e.a] - u[e.b] < 0.5) flapLen++; }

    // a weighted plane through the nodes near (x, z) that can be seen from the node (hx, hz) without crossing a cut,
    // read at (x, z): returned as weights on those nodes
    const FR = 3, FS = 1.5;
    const fit = (x, z, hx, hz) => { const pts = []; for (let k = Math.ceil((z - FR + L) / d); k <= Math.floor((z + FR + L) / d); k++) for (let i = Math.ceil((x - FR + L) / d); i <= Math.floor((x + FR + L) / d); i++) {
        if (i < 0 || k < 0 || i >= n || k >= n) continue; const px = X(i), pz = X(k), r2 = (px - x) ** 2 + (pz - z) ** 2; if (r2 > FR * FR) continue;
        if ((px !== hx || pz !== hz) && hitSeg(hx, hz, px, pz)) continue; pts.push([k * n + i, px - x, pz - z, Math.exp(-r2 / (FS * FS))]); }
      if (pts.length < 3) return null; const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (const [, a, b, w] of pts) { const r = [1, a, b]; for (let p = 0; p < 3; p++) for (let q2 = 0; q2 < 3; q2++) M[p][q2] += w * r[p] * r[q2]; }
      const [[a0, a1, a2], [, b1, b2], [, , c2]] = M, c00 = b1 * c2 - b2 * b2, c01 = -(a1 * c2 - a2 * b2), c02 = a1 * b2 - a2 * b1, det = a0 * c00 + a1 * c01 + a2 * c02;
      if (Math.abs(det) < 1e-9 * a0 * a0 * a0) { const sw = pts.reduce((t, p) => t + p[3], 0); return pts.map((p) => [p[0], p[3] / sw]); }
      return pts.map(([g, a, b, w]) => [g, w * (c00 + c01 * a + c02 * b) / det]); };

    // the skin, split exactly along every cut that runs through a triangle
    function Mesh(name, color) { const pos = [], key = new Map(), idx = []; return { name, color, pos, idx,
      at(k, x, y, z) { let v = key.get(k); if (v === undefined) { v = pos.length / 3; pos.push(x, y, z); key.set(k, v); } return v; },
      tri(a, b, c, up) { const pp = pos, ux = pp[3 * b] - pp[3 * a], uy = pp[3 * b + 1] - pp[3 * a + 1], uz = pp[3 * b + 2] - pp[3 * a + 2], vx = pp[3 * c] - pp[3 * a], vy = pp[3 * c + 1] - pp[3 * a + 1], vz = pp[3 * c + 2] - pp[3 * a + 2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; if (nx * nx + ny * ny + nz * nz < 1e-12) return; if (nx * up[0] + ny * up[1] + nz * up[2] < 0) idx.push(a, c, b); else idx.push(a, b, c); } }; }
    const BROW = new Map(), SKIN = Mesh('skin', 0), WALL = Mesh('wall', 1), UP = [0, 1, 0];
    let wallLen = 0, wallArea = 0, tallest = 0, widest = 0, closest = 0;
    const node = (g) => ({ x: X(g % n), z: X((g / n) | 0), key: 'n' + g, g });
    function tri(ga, gb, gc) {
      const T = [ga, gb, gc].map(node), xs = T.map((v) => v.x), zs = T.map((v) => v.z), cand = new Set();
      for (const si of near(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs))) cand.add(SEG[si].c);
      // a cut takes part only if it runs right through the triangle (crosses two of its edges)
      const act = [...cand].filter((ci) => { let h = 0; for (let j = 0; j < 3; j++) { const A = T[j], B = T[(j + 1) % 3]; if (hitSeg(A.x, A.z, B.x, B.z, ci)) h++; } return h >= 2; });
      let polys = [{ v: T, e: [0, 1, 2].map((j) => ({ g: [T[j].g, T[(j + 1) % 3].g] })) }]; let tip = null;
      // where a stroke ends inside this triangle: the lips' two copies of the one crossing, bridged by skin and capped by wall
      if (!act.length) for (const ci of cand) { const hs = []; for (let j = 0; j < 3; j++) { const A = T[j], B = T[(j + 1) % 3], h = hitSeg(A.x, A.z, B.x, B.z, ci); if (h) hs.push([j, h.t]); }
        if (hs.length !== 1) continue; const [j, t] = hs[0], A = T[j], B = T[(j + 1) % 3], x = A.x + t * (B.x - A.x), z = A.z + t * (B.z - A.z), key = 'E' + Math.min(A.g, B.g) + '_' + Math.max(A.g, B.g) + 'c' + ci;
        const XA = { x, z, key, on: ci, ge: [A.g, B.g], from: A.g }, XB = { x, z, key, on: ci, ge: [A.g, B.g], from: B.g }, v = [], e = [];
        for (let q = 0; q < 3; q++) { v.push(T[q]); if (q === j) { e.push({ g: [A.g, B.g] }); v.push(XA, XB); e.push({ tip: ci }, { g: [A.g, B.g] }); } else e.push({ g: [T[q].g, T[(q + 1) % 3].g] }); }
        polys = [{ v, e }]; tip = { ia: v.indexOf(XA), ib: v.indexOf(XB) }; break; }
      for (const ci of act) { const next = [];
        for (const pg of polys) { const sg = pg.v.map((v) => v.on === ci ? 0 : sideOf(v.x, v.z, ci)); if (sg.every((s) => s >= 0) || sg.every((s) => s <= 0)) { next.push(pg); continue; }
          const A = { v: [], e: [] }, B = { v: [], e: [] }, m = pg.v.length; let cuts = [];
          for (let j = 0; j < m; j++) { const v = pg.v[j], w = pg.v[(j + 1) % m], ed = pg.e[j], into = sg[j] > 0 ? A : B; into.v.push(v); into.e.push(ed);
            if (sg[j] * sg[(j + 1) % m] < 0) { const hit = hitSeg(v.x, v.z, w.x, w.z, ci), t = hit ? hit.t : 0.5, x = v.x + t * (w.x - v.x), z = v.z + t * (w.z - v.z);
              const key = ed.g ? 'E' + Math.min(...ed.g) + '_' + Math.max(...ed.g) + 'c' + ci : 'J' + Math.min(ci, ed.c) + '_' + Math.max(ci, ed.c) + '@' + Math.round(x * 100) + ',' + Math.round(z * 100);
              const X_ = { x, z, key, on: ci, ge: ed.g || null }; cuts.push(X_); const other = into === A ? B : A; into.v.push(X_); into.e.push({ c: ci }); other.v.push(X_); other.e.push(ed); } }
          // close each half along the cut: the edge from the last crossing back is the cut itself
          for (const H of [A, B]) { const k = H.v.length; for (let j = 0; j < k; j++) { const a = H.v[j], b = H.v[(j + 1) % k]; if (a.on === ci && b.on === ci && H.e[j].g) H.e[j] = { c: ci }; } }
          if (A.v.length >= 3) next.push(A); if (B.v.length >= 3) next.push(B); }
        polys = next; }
      // heights: a node its own; a point on a grid edge from the edge's end on its own side; else the polygon's nodes
      // a value at a point: a node its own; a point on a grid edge carried on from the two nodes behind it on its side; else the polygon's nodes
      const src = (pg, v) => { const home = pg.v.filter((w) => w.g !== undefined); if (v.g !== undefined) return { f: (F) => F[v.g], k: 'n' + v.g };
        if (v.ge && P.brow === 'fit') { const e = v.from !== undefined ? { g: v.from } : home.find((w) => w.g === v.ge[0] || w.g === v.ge[1]); if (e) { const fc = fit(v.x, v.z, X(e.g % n), X((e.g / n) | 0)); if (fc) return { f: (F) => fc.reduce((a, [g, c]) => a + c * F[g], 0), k: v.key + '|' + e.g }; } }
        if (v.ge) { const e = v.from !== undefined ? { g: v.from } : home.find((w) => w.g === v.ge[0] || w.g === v.ge[1]); if (e) { const o = e.g === v.ge[0] ? v.ge[1] : v.ge[0], ei = e.g % n, ek = (e.g / n) | 0, oi = o % n, ok = (o / n) | 0, bi = 2 * ei - oi, bk = 2 * ek - ok;
          const t = Math.hypot(v.x - X(ei), v.z - X(ek)) / Math.hypot(X(oi) - X(ei), X(ok) - X(ek)); if (bi >= 0 && bk >= 0 && bi < n && bk < n && !hitSeg(X(bi), X(bk), X(ei), X(ek))) { const b2 = bk * n + bi; return { f: (F) => F[e.g] + t * (F[e.g] - F[b2]), k: v.key + '|' + e.g }; }
          return { f: (F) => F[e.g], k: v.key + '|' + e.g }; } }
        const hs = home.length ? home : T; return { f: (F) => hs.reduce((a, w) => a + F[w.g], 0) / hs.length, k: v.key + '|m' + hs.map((w) => w.g).join('.') }; };
      const lists = polys.map((pg) => pg.v.map((v) => { const sr = src(pg, v), du = sr.f(u); return { v, x: v.x + sr.f(vx), h: S(v.x, v.z) + du, z: v.z + sr.f(vz), du, k: sr.k }; }));
      lists.forEach((Lv) => Lv.forEach((o) => { if (o.v.on !== undefined && !BROW.has(o.k)) BROW.set(o.k, { x: o.v.x, z: o.v.z, px: o.x, pz: o.z, h: o.h, c: o.v.on, home: o.k.split('|')[1] }); }));
      lists.forEach((Lv) => { const ids = Lv.map((o) => SKIN.at(o.k, o.x, o.h, o.z)); for (let j = 1; j + 1 < ids.length; j++) SKIN.tri(ids[0], ids[j], ids[j + 1], UP); });
      if (tip) { const la = lists[0][tip.ia], lb = lists[0][tip.ib], cx = (T[0].x + T[1].x + T[2].x) / 3, cz = (T[0].z + T[1].z + T[2].z) / 3, face = [la.v.x - cx, 0, la.v.z - cz], K = 8;
        const r = { x: la.v.x, z: la.v.z, y: S(la.v.x, la.v.z) + (la.du + lb.du) / 2 - P.depth, k: 'r' + la.v.key };
        const row = (pt, f) => { const w = Math.sqrt(Math.max(0, 1 - f)); return WALL.at(f >= 1 ? r.k : 'w' + pt.k + ':' + f.toFixed(3), r.x + (pt.x - r.x) * w, pt.h + (r.y - pt.h) * f, r.z + (pt.z - r.z) * w); };
        for (let q = 0; q < K; q++) { const f0 = (q / K) ** 1.6, f1 = ((q + 1) / K) ** 1.6, p0 = row(la, f0), p1 = row(lb, f0), q0 = row(la, f1), q1 = row(lb, f1); WALL.tri(p0, p1, q1, face); WALL.tri(p0, q1, q0, face); } }
      // walls: an edge along a cut appears in the polygons on both its sides
      const seen = new Map(); polys.forEach((pg, pi) => { const k = pg.v.length; for (let j = 0; j < k; j++) { if (pg.e[j].c === undefined) continue; const a = lists[pi][j], b = lists[pi][(j + 1) % k], id = pg.e[j].c + ':' + [a.v.key, b.v.key].sort().join('~');
        if (!seen.has(id)) { seen.set(id, { a, b, pi }); continue; } const o = seen.get(id), A1 = o.a.v.key === a.v.key ? o.a : o.b, B1 = o.a.v.key === a.v.key ? o.b : o.a;
        // this side: a, b; the other side: A1 (same place as a), B1 (same place as b). Each side's face runs from its brow to the bottom of the cut.
        const ja = a.h - A1.h, jb = b.h - B1.h, len = Math.hypot(b.v.x - a.v.x, b.v.z - a.v.z); wallLen += len; wallArea += len * (Math.abs(ja) + Math.abs(jb)) / 2; tallest = Math.max(tallest, Math.abs(ja), Math.abs(jb));
        { const pl = polys[pi].v, ol = polys[o.pi].v, nx = ol.reduce((q, w) => q + w.x, 0) / ol.length - pl.reduce((q, w) => q + w.x, 0) / pl.length, nz = ol.reduce((q, w) => q + w.z, 0) / ol.length - pl.reduce((q, w) => q + w.z, 0) / pl.length, nl = Math.hypot(nx, nz) || 1;
          for (const [p1, p2] of [[a, A1], [b, B1]]) { const op = ((p2.x - p1.x) * nx + (p2.z - p1.z) * nz) / nl; widest = Math.max(widest, op); closest = Math.min(closest, op); } }
        const root = (p, q) => ({ x: p.v.x, z: p.v.z, y: S(p.v.x, p.v.z) + (p.du + q.du) / 2 - P.depth, k: 'r' + p.v.key });
        const ra = root(a, A1), rb = root(b, B1), K = 8;
        for (const [s1, s2, mine, other] of [[a, b, pi, o.pi], [A1, B1, o.pi, pi]]) { const ol = polys[other].v, cx = ol.reduce((q, w) => q + w.x, 0) / ol.length, cz = ol.reduce((q, w) => q + w.z, 0) / ol.length, ml = polys[mine].v, mx = ml.reduce((q, w) => q + w.x, 0) / ml.length, mz = ml.reduce((q, w) => q + w.z, 0) / ml.length, face = [cx - mx, 0, cz - mz];
          const row = (pt, r, f) => { const w = Math.sqrt(Math.max(0, 1 - f)); return WALL.at(f >= 1 ? r.k : 'w' + pt.k + ':' + f.toFixed(3), r.x + (pt.x - r.x) * w, pt.h + (r.y - pt.h) * f, r.z + (pt.z - r.z) * w); };
          for (let q = 0; q < K; q++) { const f0 = (q / K) ** 1.6, f1 = ((q + 1) / K) ** 1.6, p0 = row(s1, ra, f0), p1 = row(s2, rb, f0), q0 = row(s1, ra, f1), q1 = row(s2, rb, f1); WALL.tri(p0, p1, q1, face); WALL.tri(p0, q1, q0, face); } } } });
    }
    for (let k = 0; k < n - 1; k++) for (let i = 0; i < n - 1; i++) { const v00 = k * n + i, v10 = v00 + 1, v01 = v00 + n, v11 = v01 + 1; tri(v00, v10, v11); tri(v00, v11, v01); }

    const GRASS = [0.56, 0.68, 0.40], STEEP = [0.42, 0.52, 0.30], ROCK = [0.43, 0.44, 0.48], cosWalk = Math.cos(P.walk * rad);
    const meshes = [SKIN, WALL].filter((M) => M.idx.length).map((M) => { const pos = Float32Array.from(M.pos), nv = pos.length / 3, nrm = new Float32Array(pos.length), idx = Uint32Array.from(M.idx);
      for (let t = 0; t < idx.length; t += 3) { const a = idx[t], b = idx[t + 1], c3 = idx[t + 2], ux = pos[3 * b] - pos[3 * a], uy = pos[3 * b + 1] - pos[3 * a + 1], uz = pos[3 * b + 2] - pos[3 * a + 2], vx = pos[3 * c3] - pos[3 * a], vy = pos[3 * c3 + 1] - pos[3 * a + 1], vz = pos[3 * c3 + 2] - pos[3 * a + 2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; for (const v of [a, b, c3]) { nrm[3 * v] += nx; nrm[3 * v + 1] += ny; nrm[3 * v + 2] += nz; } }
      const col = new Float32Array(pos.length); for (let v = 0; v < nv; v++) { const l = Math.hypot(nrm[3 * v], nrm[3 * v + 1], nrm[3 * v + 2]) || 1; nrm[3 * v] /= l; nrm[3 * v + 1] /= l; nrm[3 * v + 2] /= l;
        const cc = M.color ? ROCK : nrm[3 * v + 1] >= cosWalk ? GRASS : STEEP; col[3 * v] = cc[0]; col[3 * v + 1] = cc[1]; col[3 * v + 2] = cc[2]; }
      return { name: M.name, pos, nrm, col, idx }; });
    let ymin = 1e9, ymax = -1e9; for (const m of meshes) for (let i = 1; i < m.pos.length; i += 3) { ymin = Math.min(ymin, m.pos[i]); ymax = Math.max(ymax, m.pos[i]); }
    let over = 0; { const pp = WALL.pos, ii = WALL.idx; for (let t = 0; t < ii.length; t += 3) { const a = ii[t], b = ii[t + 1], c = ii[t + 2], ux = pp[3 * b] - pp[3 * a], uy = pp[3 * b + 1] - pp[3 * a + 1], uz = pp[3 * b + 2] - pp[3 * a + 2], wx = pp[3 * c] - pp[3 * a], wy = pp[3 * c + 1] - pp[3 * a + 1], wz = pp[3 * c + 2] - pp[3 * a + 2];
      const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx, l = Math.hypot(nx, ny, nz); if (l > 0 && ny / l < -0.1) over += l / 2; } }
    const mid = Math.floor(n / 2) * n + Math.floor(n / 2);
    const stat = { ms: Date.now() - t0, iters: it, tris: meshes.reduce((a, m) => a + m.idx.length / 3, 0), wallLength: Math.round(wallLen), meanHeight: +(wallArea / Math.max(1, wallLen)).toFixed(1), tallest: +tallest.toFixed(1), opens: +widest.toFixed(1), overlaps: +(-closest).toFixed(1), overhang: Math.round(over), held: +held.toFixed(0), heldMax: +heldMax.toFixed(1), capped, flaps: overLen ? +(flapLen / overLen).toFixed(2) : 0, sides: [...V.keys()].sort((x, y) => x - y).map((k) => verg(k) > 0 ? '+' : '-').join(''), riseAtMiddle: +u[mid].toFixed(1), riseRange: [+Math.min(...u).toFixed(1), +Math.max(...u).toFixed(1)] };
    const at = (x, z) => { const i = Math.round((x + L) / d), k = Math.round((z + L) / d); return (i < 0 || k < 0 || i >= n || k >= n) ? NaN : u[k * n + i]; };
    return { meshes, ymin, ymax, stat, rise: at, rest: S, turn, verg: new Map([...V.keys()].map((k) => [k, verg(k)])), hit: (ax, az, bx, bz) => hitSeg(ax, az, bx, bz), nBase: CU.length - (extra || []).length, L, brow: [...BROW.values()], CU, sideOf, X, n };
  }

  // grow tiers: build, find where a cliff is too tall, crack behind it, build again
  // the step across cut c at its point i, measured 2 m either side
  const step = (R, c, i) => { const pts = R.CU[c].pts, m = pts.length, a = pts[Math.max(0, i - 1)], b = pts[Math.min(m - 1, i + 1)], tl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / tl, nz = (b[0] - a[0]) / tl, [x, z] = pts[i];
    return { h: R.rise(x + 2 * nx, z + 2 * nz) - R.rise(x - 2 * nx, z - 2 * nz), nx, nz, x, z }; };
  function Tiered(spec, seed) { const P = Object.assign({}, DEF, spec || {}); let extra = [], R = Build(spec, seed, extra), R0 = R, check = null, log = [], fixes = 0; const d0 = 1 / P.reach;
    if (!P.hold) return R;
    for (let round = 0; round < P.tiers; round++) { const list = check || [...Array(R.nBase).keys()], made = [];
      for (const c of list) { const pts = R.CU[c].pts, m = pts.length, H = [], Q = [], TW = [];
        for (let i = 0; i < m; i++) { const { h, nx, nz, x, z } = step(R, c, i), sg = h >= 0 ? 1 : -1, back = 2 + P.back * Math.abs(h);
          H.push(Math.abs(h)); Q.push([x + sg * nx * back, z + sg * nz * back]); TW.push([-sg * nx, -sg * nz]); }
        // runs where the cliff is too tall, smoothed, cut short where they would cross a cut or leave the land
        let i = 0; while (i < m) { if (!(H[i] > P.hold)) { i++; continue; } let j = i; while (j + 1 < m && H[j + 1] > P.hold) j++;
          const sm = (A, k, w = 4) => { let sx = 0, sz = 0, cnt = 0; for (let t = Math.max(i, k - w); t <= Math.min(j, k + w); t++) { sx += A[t][0]; sz += A[t][1]; cnt++; } return [sx / cnt, sz / cnt]; };
          const blank = () => ({ pts: [], drop: [], tw: [], par: [], ex: [], closed: false }); let run = blank(); const flush = () => { if (run.pts.length >= 10) made.push(run); run = blank(); };
          for (let k = i; k <= j; k++) { const p = sm(Q, k), last = run.pts[run.pts.length - 1];
            if (!Number.isFinite(p[0]) || Math.abs(p[0]) > R.L - 3 || Math.abs(p[1]) > R.L - 3 || (last && R.hit(last[0], last[1], p[0], p[1])) || (last && Math.hypot(p[0] - last[0], p[1] - last[1]) > 3)) { flush(); if (!Number.isFinite(p[0]) || Math.abs(p[0]) > R.L - 3 || Math.abs(p[1]) > R.L - 3) continue; }
            run.pts.push(p); run.par.push([c, k]); run.ex.push(H[k] - P.hold); run.drop.push((H[k] - P.hold) * d0); const t = sm(TW, k), tl = Math.hypot(t[0], t[1]) || 1; run.tw.push([t[0] / tl, t[1] / tl]); }
          flush(); i = j + 1; } }
      log.push(made.length); if (!made.length) break; const first = R.CU.length; extra = extra.concat(made); check = made.map((_, k) => first + k); R = Build(spec, seed, extra, R0.verg);
      // the strip keeps slipping until the cliff in front of it holds: drops set again from what each cliff still has too much
      // each point's load set again by the secant through its last two tries, until the cliff in front holds (within 0.5 m)
      for (const run of made) { run.L0 = run.par.map(() => 0); run.h0 = run.ex.map((e) => e + P.hold); }
      for (let fix = 0; fix < 5; fix++) { let worst = 0; for (const run of made) run.par.forEach(([c, k], t) => { const h = Math.abs(step(R, c, k).h), e = h - P.hold; worst = Math.max(worst, Math.abs(e));
          const dl = run.drop[t] - run.L0[t], dh = run.h0[t] - h; if (dl > 1e-9 && dh <= 1e-3 && e > 0) return; const g = dl > 1e-9 ? dl / dh : d0; run.L0[t] = run.drop[t]; run.h0[t] = h; run.drop[t] = Math.max(0, run.drop[t] + e * Math.min(g, 4 * d0)); });
        if (worst < 0.5) break; fixes++; R = Build(spec, seed, extra, R0.verg); } }
    R.stat.tiers = log.join('/'); R.stat.cracks = extra.length; R.stat.builds = 1 + log.filter((x) => x).length + fixes; return R; }

  function scene(o) { const sp = typeof o.flesh7 === 'object' ? o.flesh7 : {}, R = Tiered(sp, o.seed || 1), L = (sp.L || DEF.L);
    return { meshes: R.meshes, noGround: true, stage: { xmin: -L, xmax: L, zmin: -L, zmax: L, Show: () => 0 }, span: 2 * L, ymin: R.ymin, ymax: R.ymax, look: [0, 0, 0],
      boulders: { L: [], worst: () => 0, passes: 0 }, terrain: R.stat }; }
  const api = { Build, Tiered, scene, DEF };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Flesh7 = api;
})(typeof window !== 'undefined' ? window : globalThis);
