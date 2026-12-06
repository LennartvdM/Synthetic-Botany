// LAND AS FLESH UNDER TENSION: CRACKS THAT GROW ACROSS THE WHOLE LAND. flesh8 (runs/040-flesh-steps) with GROWN CRACKS below.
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
// STEPS (flesh8): a cliff taller than `hold` metres cannot stand. Where it is taller, its higher side breaks behind the
//   brow into strips, each crack `back` times the height still to come down further back, and each strip drops by the
//   height still to come down, so every step is `hold` tall but the last, and the strips grow narrower going up.
//   The heights are measured on the grown land, the cracks placed from them, and the land grown again with the cracks
//   in it; a crack lets go of no stress, it only parts the skin, and the drops are added to the rise after the solve.
//   (flesh7, runs/039-flesh-tiers, found them by pushing the strips down until the cliffs held; it ran away.)
//
// GROWN CRACKS (flesh9, `cuts: 'grow'`): no stroke is drawn. `count` cracks start, one after another, each where the
//   most is left to release across a crack (the vertical shear across it, times how unevenly the sheet is pulled), and
//   not within `space` metres of a crack already there. Each grows both ways a metre at a time, across the direction
//   the sheet is pulled hardest, for as long as what it would release is more than `stop` of the most anywhere; it
//   stops at the land's edge, or where it meets an earlier crack, just inside it: a T, never a crossing.
//   A crack's faces carry no pull across them, so near an earlier crack the pull across it is taken out of the stress
//   (fading over `shade` metres) before a later crack reads its direction: later cracks turn to meet earlier ones
//   square on, and start where the most is left.
//   FLOATING PLATES: a plate the cracks close off all round rests on what is beneath it. The net push up or down on it
//   is taken away (`float` of it), so it can tilt and bend but not sink or rise without end.
(function (root) {
  const TAU = 2 * Math.PI, rad = Math.PI / 180;
  const DEF = { L: 80, d: 1, base: 20, relief: 8, hills: [90, 150], stress: [70, 160], throw: 30, push: 20, reach: 25, open: 0, twist: 0.5, gape: 12, depth: 30, climb: 1, bend: 90, over: 'leg', brow: 'fit', cap: 0.5, bulge: 0, count: 6, stop: 0, space: 20, shade: 10, float: 1, hold: 0, back: 0.6, tiers: 4, cuts: 'one', turn: null, walk: 33, spots: 0, sag: 0, blot: 12, slump: 0, fence: 0 };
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

  function Build(spec, seed, extra, post, fixV) {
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

    function grow() { const out = [], segs = [];
      // across which way, and how much: the crack runs square to the most tensile direction of the sheet's stress
      // the stress with the pull across the nearest earlier crack taken out: sigma - w (n (sigma n) + (sigma n) n - (n.sigma.n) n n)
      const plane2 = (x, z) => { let [a, b, c] = plane(x, z), bd = 1e18, bn = null; for (const sg of segs) { const ux = sg[2] - sg[0], uz = sg[3] - sg[1], l2 = ux * ux + uz * uz || 1, t = Math.max(0, Math.min(1, ((x - sg[0]) * ux + (z - sg[1]) * uz) / l2)), dd = (sg[0] + t * ux - x) ** 2 + (sg[1] + t * uz - z) ** 2; if (dd < bd) { bd = dd; const l = Math.sqrt(l2); bn = [-uz / l, ux / l]; } }
        if (!bn || bd > 9 * P.shade * P.shade) return [a, b, c]; const w = Math.exp(-Math.sqrt(bd) / P.shade), [nx, nz] = bn, tx = a * nx + b * nz, tz = b * nx + c * nz, nn = nx * tx + nz * tz;
        return [a - w * (2 * nx * tx - nn * nx * nx), b - w * (nx * tz + nz * tx - nn * nx * nz), c - w * (2 * nz * tz - nn * nz * nz)]; };
      const dirAt = (x, z) => { const [a, b, c] = plane2(x, z), th = 0.5 * Math.atan2(2 * b, a - c) + Math.PI / 2; return [Math.cos(th), Math.sin(th)]; };
      const drive = (x, z, tx, tz) => { const [sx, sz] = stress(x, z), [a, b, c] = plane2(x, z); return Math.abs(sx * -tz + sz * tx) * (0.3 + Math.hypot((a - c) / 2, b) / (gs + 1e-9)); };
      const meet = (ax, az, bx, bz) => { let best = null; for (const sg of segs) { const t = segX(ax, az, bx, bz, sg[0], sg[1], sg[2], sg[3]); if (t !== null && (best === null || t < best)) best = t; } return best; };
      const near2 = (x, z, r) => segs.some((sg) => { const ux = sg[2] - sg[0], uz = sg[3] - sg[1], l2 = ux * ux + uz * uz || 1, t = Math.max(0, Math.min(1, ((x - sg[0]) * ux + (z - sg[1]) * uz) / l2)); return Math.hypot(sg[0] + t * ux - x, sg[1] + t * uz - z) < r; });
      const cand = []; let top = 0; for (let i = 0; i < 400; i++) { const x = (q() * 2 - 1) * (L - 8), z = (q() * 2 - 1) * (L - 8), [tx, tz] = dirAt(x, z), v = drive(x, z, tx, tz); cand.push([v, x, z]); top = Math.max(top, v); }
      for (let tries = 0; out.length < P.count && tries < P.count * 3; tries++) {
        if (segs.length) for (const cd of cand) { const [tx, tz] = dirAt(cd[1], cd[2]); cd[0] = drive(cd[1], cd[2], tx, tz); }
        const best = cand.filter((cd) => !near2(cd[1], cd[2], P.space)).sort((a, b) => b[0] - a[0])[0]; if (!best) break; const [v, x0, z0] = best; best[0] = -1;
        const half = (sgn) => { const pts = []; let x = x0, z = z0, [px, pz] = dirAt(x, z); px *= sgn; pz *= sgn;
          for (let t = 0; t < 200; t++) { let [tx, tz] = dirAt(x, z); if (tx * px + tz * pz < 0) { tx = -tx; tz = -tz; } const nx = x + tx, nz = z + tz;
            if (Math.abs(nx) > L - 1 || Math.abs(nz) > L - 1) break; const hit = meet(x, z, nx, nz); if (hit !== null) { const f = hit + 0.3; pts.push([x + tx * f, z + tz * f]); break; }
            if (P.stop && drive(nx, nz, tx, tz) < P.stop * top) break; pts.push([nx, nz]); x = nx; z = nz; px = tx; pz = tz; } return pts; };
        const a = half(1), b = half(-1), pts = b.reverse().concat([[x0, z0]], a); if (pts.length < 12) continue;
        // keep clear of the grid's nodes, as drawn strokes are
        const P2 = pts.map(([x, z]) => [x + 0.311, z + 0.173]); out.push({ pts: P2, closed: false }); for (let i = 0; i + 1 < P2.length; i++) segs.push([P2[i][0], P2[i][1], P2[i + 1][0], P2[i + 1][1]]); }
      return out; }
    const CU = (P.cuts === 'grow' ? grow() : strokes(P.cuts, turn, q, P)).concat(extra || []), SEG = []; CU.forEach((c, ci) => { const m = c.pts.length, e = c.closed ? m : m - 1; for (let i = 0; i < e; i++) { const a = c.pts[i], b = c.pts[(i + 1) % m]; SEG.push({ c: ci, lg: ci * 64 + (c.lg ? c.lg[i] : 0), skin: !!c.skin, ax: a[0], az: a[1], bx: b[0], bz: b[1] }); } });
    const HC = 2, hk = (i, k) => i * 4096 + k, hash = new Map(); SEG.forEach((s, si) => { const i0 = Math.floor((Math.min(s.ax, s.bx) + L) / HC), i1 = Math.floor((Math.max(s.ax, s.bx) + L) / HC), k0 = Math.floor((Math.min(s.az, s.bz) + L) / HC), k1 = Math.floor((Math.max(s.az, s.bz) + L) / HC);
      for (let i = i0; i <= i1; i++) for (let k = k0; k <= k1; k++) { const key = hk(i, k); if (!hash.has(key)) hash.set(key, []); hash.get(key).push(si); } });
    const near = (x0, z0, x1, z1) => { const out = new Set(); for (let i = Math.floor((x0 + L) / HC); i <= Math.floor((x1 + L) / HC); i++) for (let k = Math.floor((z0 + L) / HC); k <= Math.floor((z1 + L) / HC); k++) { const h = hash.get(hk(i, k)); if (h) for (const s of h) out.add(s); } return out; };
    const hitSeg = (ax, az, bx, bz, ci, phys) => { let best = null; for (const si of near(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz))) { const s = SEG[si]; if (ci !== undefined && s.c !== ci) continue; if (phys && s.skin) continue; const t = segX(ax, az, bx, bz, s.ax, s.az, s.bx, s.bz); if (t !== null && (!best || t < best.t)) best = { t, c: s.c, lg: s.lg }; } return best; };
    // which side of cut ci a point is on: by the nearest segment of that cut
    const sideOf = (x, z, ci) => { let bd = 1e18, sg = 1; for (const si of near(x - 3, z - 3, x + 3, z + 3)) { const s = SEG[si]; if (s.c !== ci) continue; const ux = s.bx - s.ax, uz = s.bz - s.az, l2 = ux * ux + uz * uz, t = Math.max(0, Math.min(1, ((x - s.ax) * ux + (z - s.az) * uz) / l2)), px = s.ax + t * ux - x, pz = s.az + t * uz - z, dd = px * px + pz * pz;
      if (dd < bd) { bd = dd; sg = ux * (z - s.az) - uz * (x - s.ax) >= 0 ? 1 : -1; } } return sg; };

    // the sheet: grid nodes joined to their four neighbours unless a cut runs between; released stress on cut faces
    const X = (i) => -L + i * d, c0 = d * d / (P.reach * P.reach), blk = new Uint8Array(N), rhs = new Float64Array(N), rx = new Float64Array(N), rz = new Float64Array(N), BK = [];
    const DIRS = [[1, 0, 1], [-1, 0, 2], [0, 1, 4], [0, -1, 8]];
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) { const a = k * n + i; for (const [di, dk, bit] of DIRS) { const i2 = i + di, k2 = k + dk; if (i2 < 0 || k2 < 0 || i2 >= n || k2 >= n) continue;
      const hit = hitSeg(X(i), X(k), X(i2), X(k2), undefined, true); if (!hit) continue; blk[a] |= bit; BK.push({ a, b: k2 * n + i2, di, dk, t: hit.t, c: hit.c, lg: hit.lg, o: P.over === 'leg' ? hit.lg : hit.c, s: sideOf(X(i), X(k), hit.c) }); const mx = X(i) + hit.t * di * d, mz = X(k) + hit.t * dk * d, [sx, sz] = stress(mx, mz); rhs[a] -= d * (sx * di + sz * dk); const [sxx, sxz, szz] = plane(mx, mz); rx[a] -= d * (sxx * di + sxz * dk); rz[a] -= d * (sxz * di + szz * dk); } }
    const Amul = (x, out) => { for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) { const a = k * n + i; let s = c0 * x[a]; const b = blk[a];
      if (i < n - 1 && !(b & 1)) s += x[a] - x[a + 1]; if (i > 0 && !(b & 2)) s += x[a] - x[a - 1]; if (k < n - 1 && !(b & 4)) s += x[a] - x[a + n]; if (k > 0 && !(b & 8)) s += x[a] - x[a - n]; out[a] = s; } };
    let it = 0; const solve = (b) => { const x = new Float64Array(N), r = Float64Array.from(b), p = Float64Array.from(b), Ap = new Float64Array(N); let rr = r.reduce((a, v) => a + v * v, 0), r0 = rr || 1, k = 0;
      for (; k < 6000 && rr > 1e-14 * r0; k++) { Amul(p, Ap); let pAp = 0; for (let a = 0; a < N; a++) pAp += p[a] * Ap[a]; const al = rr / pAp; let rn = 0; for (let a = 0; a < N; a++) { x[a] += al * p[a]; r[a] -= al * Ap[a]; rn += r[a] * r[a]; } const be = rn / rr; rr = rn; for (let a = 0; a < N; a++) p[a] = r[a] + be * p[a]; }
      it = Math.max(it, k); return x; };
    // even out what is let go along each cut: each node beside a cut shares it with the nodes beside it on the same side
    const bn = []; for (let a = 0; a < N; a++) if (blk[a]) bn.push(a); const nb = new Map();
    for (const a of bn) { const i = a % n, k = (a / n) | 0, L2 = [a]; for (let dk = -1; dk <= 1; dk++) for (let di = -1; di <= 1; di++) { if (!di && !dk) continue; const i2 = i + di, k2 = k + dk; if (i2 < 0 || k2 < 0 || i2 >= n || k2 >= n) continue; const b = k2 * n + i2; if (blk[b] && !hitSeg(X(i), X(k), X(i2), X(k2))) L2.push(b); } nb.set(a, L2); }
    const even = (F) => { for (let pass = 0; pass < 2; pass++) { const G = new Map(); for (const a of bn) { const L2 = nb.get(a); G.set(a, L2.reduce((t, b) => t + F[b], 0) / L2.length); } for (const [a, v] of G) F[a] = v; } return F; };
    // plates: pieces of the sheet the cuts part from one another
    const comp = new Int32Array(N).fill(-1), sizes = []; for (let a0 = 0; a0 < N; a0++) { if (comp[a0] >= 0) continue; const id = sizes.length, st = [a0]; comp[a0] = id; let cnt = 0;
      while (st.length) { const a = st.pop(); cnt++; const i = a % n, k = (a / n) | 0, b = blk[a]; for (const [ok, nb] of [[i < n - 1 && !(b & 1), a + 1], [i > 0 && !(b & 2), a - 1], [k < n - 1 && !(b & 4), a + n], [k > 0 && !(b & 8), a - n]]) if (ok && comp[nb] < 0) { comp[nb] = id; st.push(nb); } }
      sizes.push(cnt); }
    const big = sizes.indexOf(Math.max(...sizes)), floatUp = (r) => { if (!P.float || sizes.length < 2) return; const sum = new Float64Array(sizes.length); for (let a = 0; a < N; a++) sum[comp[a]] += r[a];
      for (let a = 0; a < N; a++) if (comp[a] !== big) r[a] -= P.float * sum[comp[a]] / sizes[comp[a]]; };
    even(rhs); even(rx); even(rz); floatUp(rhs);
    // weights and lifts laid over the land once it is cut: soft round loads of either sign, from their own seed. Uncut, a spot
    // only dents or swells the hill (by about `sag`); at a crack the two sides no longer share it, so the wall there grows or shrinks
    if (P.spots && P.sag) { const q2 = rng(seed * 104729 + 5), SP = []; for (let j = 0; j < P.spots; j++) SP.push([(q2() * 2 - 1) * L, (q2() * 2 - 1) * L, (q2() < 0.5 ? -1 : 1) * P.sag * (0.5 + 0.5 * q2()), P.blot * (0.6 + 0.8 * q2())]); for (const sp of SP) sp[2] *= 2 * d * d / (sp[3] * sp[3]);
      for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) { let h = 0; for (const [sx, sz, A, R] of SP) h += A * Math.exp(-((X(i) - sx) ** 2 + (X(k) - sz) ** 2) / (R * R)); rhs[k * n + i] += h; } }
    let u = solve(rhs), vx = solve(rx), vz = solve(rz);
    // closing climbs: one overriding side per stroke, lifted by the overlap; the lip beneath pressed down
    const ov = (e) => Math.max(0, -((vx[e.b] - vx[e.a]) * e.di + (vz[e.b] - vz[e.a]) * e.dk)), V = new Map();
    for (const e of BK) V.set(e.o, (V.get(e.o) || 0) + ov(e) * (u[e.a] - u[e.b]) * e.s);
    const verg = fixV ? (c) => fixV.get(c) || 1 : (c) => (V.get(c) || 0) >= 0 ? 1 : -1;
    // contact: how wide the flesh is that each lip would go over, and the push that keeps it there
    const rayW = (x, z, dx, dz, lg, R = 40) => { let best = R; for (const si of near(Math.min(x, x + dx * R), Math.min(z, z + dz * R), Math.max(x, x + dx * R), Math.max(z, z + dz * R))) { const sg = SEG[si]; if (sg.lg === lg || sg.skin) continue;
        const t = segX(x, z, x + dx * R, z + dz * R, sg.ax, sg.az, sg.bx, sg.bz); if (t !== null) best = Math.min(best, t * R); } return best; };
    let held = 0, heldMax = 0, capped = 0; const lam = new Float64Array(BK.length), rho = new Float64Array(BK.length).fill(P.reach), prev = new Float64Array(BK.length), ov0 = new Float64Array(BK.length), wid = new Float64Array(BK.length);
    BK.forEach((e, j) => { const x = X(e.a % n) + e.t * e.di * d, z = X((e.a / n) | 0) + e.t * e.dk * d, mine = e.s === verg(e.o); e.under = mine ? 1 : -1; // the lip at a goes over b's side if a's side overrides
      wid[j] = mine ? rayW(x, z, e.di, e.dk, e.lg) : rayW(x, z, -e.di, -e.dk, e.lg); ov0[j] = ov(e); });
    let lastWorst = 1e18, keep = null; if (P.cap) for (let round = 0; round < 12; round++) { let worst = 0, any = false;
      BK.forEach((e, j) => { if (e.under < 0) return; const ex = ov(e) - P.cap * wid[j]; if (round && lam[j] > prev[j]) { const r = (ov0[j] - ov(e)) / lam[j]; if (r > 0) rho[j] = Math.min(500, Math.max(1, r)); }
        prev[j] = lam[j]; const nl = Math.max(0, lam[j] + 0.8 * ex / rho[j]); if (nl !== lam[j]) any = true; lam[j] = nl; worst = Math.max(worst, ex); });
      if (P.dbg) console.log("round", round, worst.toFixed(2), Math.max(...lam).toFixed(3), BK.filter((e, j) => lam[j] > 0).length); if (worst > lastWorst) { if (keep) { vx = keep[0]; vz = keep[1]; } break; } lastWorst = worst; keep = [vx, vz]; if (!any || worst < 0.05) break; const cx = Float64Array.from(rx), cz = Float64Array.from(rz), fx = new Float64Array(N), fz = new Float64Array(N);
      BK.forEach((e, j) => { if (lam[j] > 0 && e.under > 0) { fx[e.a] -= d * lam[j] * e.di; fz[e.a] -= d * lam[j] * e.dk; } }); even(fx); even(fz);
      for (let a = 0; a < N; a++) { cx[a] += fx[a]; cz[a] += fz[a]; } vx = solve(cx); vz = solve(cz); }
    BK.forEach((e, j) => { const h = Math.max(0, ov0[j] - ov(e)); if (h > 0.05) { capped++; held += h; heldMax = Math.max(heldMax, h); } });
    let flapLen = 0, overLen = 0;
    if (P.climb || P.bulge) { const r2 = new Float64Array(N); BK.forEach((e, j) => { const o = P.cap && e.under > 0 ? Math.min(ov(e), P.cap * wid[j]) : ov(e); if (o > 0) r2[e.a] += d * P.climb * o / (2 * P.reach) * (e.s === verg(e.o) ? 1 : -1);
        // held back: the strip on the far side of b (if a overrides) or a's own strip (if b overrides) is squeezed and rises
        const h = Math.max(0, ov0[j] - o); if (P.bulge && h > 0 && e.under < 0) r2[e.a] += d * P.bulge * h * P.depth / Math.max(2, wid[j]) / (2 * P.reach); });
      even(r2); floatUp(r2); for (let a = 0; a < N; a++) r2[a] += rhs[a]; u = solve(r2); }
    if (post) post(u, X, n, sideOf);
    // GRAVITY AT THE WALL (`slump`). The high side of a wall has nothing beside it on its open side, so its edge is pulled
    // down by its height over the low side times `slump`; the low side is not pulled. A strip with an open face on both
    // sides is pulled down from both and sinks most; a trench's floor is never pulled; a single step is held by the land
    // behind it. Solved again until it settles (the pull lasts only while the side is still the higher).
    // (Each pulled edge is tied to the low side's height as it stood the round before, inside the solve; a load alone
    // overshot, since the sheet gives far more to a load along a whole free edge than at one node.)
    const solveD = (b, D) => { const x = new Float64Array(N), r = Float64Array.from(b), p = Float64Array.from(b), Ap = new Float64Array(N); let rr = r.reduce((a, v) => a + v * v, 0), r0 = rr || 1;
        for (let k = 0; k < 6000 && rr > 1e-14 * r0; k++) { Amul(p, Ap); for (let a = 0; a < N; a++) Ap[a] += D[a] * p[a]; let pAp = 0; for (let a = 0; a < N; a++) pAp += p[a] * Ap[a]; const al = rr / pAp; let rn = 0; for (let a = 0; a < N; a++) { x[a] += al * p[a]; r[a] -= al * Ap[a]; rn += r[a] * r[a]; } const be = rn / rr; rr = rn; for (let a = 0; a < N; a++) p[a] = r[a] + be * p[a]; } return x; };
    let slumpRounds = 0; if (P.slump) { const u0 = Float64Array.from(u); let du = new Float64Array(N);
      for (let r = 0; r < 30; r++) { const D = new Float64Array(N), f = new Float64Array(N);
        for (const e of BK) { const lo = u0[e.b] + du[e.b]; if (u0[e.a] + du[e.a] > lo) { D[e.a] += P.slump; f[e.a] += P.slump * (lo - u0[e.a]); } }
        const nd = solveD(f, D); let ch = 0; for (let a = 0; a < N; a++) ch = Math.max(ch, Math.abs(nd[a] - du[a])); du = nd; slumpRounds = r + 1; if (ch < 0.02) break; }
      for (let a = 0; a < N; a++) u[a] = u0[a] + du[a]; }
    // NO FENCES (`fence`: the widest strip that counts, in metres). From the high side of a wall, straight across the strip
    // to the next crack. If that crack drops again going the same way, the strip stands above both its sides, which
    // nothing holds up: it sinks to the level of the higher side (by the lower of the two walls). A trench is never touched.
    // Three passes, so a strip that was a fence's shoulder and is now a fence itself goes down in turn.
    let fenceSunk = 0; if (P.fence) { const nodeOf = (x, z) => { const i = Math.round((x + L) / d), k = Math.round((z + L) / d); return i < 0 || k < 0 || i >= n || k >= n ? -1 : k * n + i; };
      const Hn = (x, z) => { const a = nodeOf(x, z); return a < 0 ? NaN : S(X(a % n), X((a / n) | 0)) + u[a]; };
      for (let pass = 0; pass < 3; pass++) { const sink = new Float64Array(N);
        CU.forEach((c, ci) => { const pts = c.pts; for (let i = 0; i + 1 < pts.length; i++) for (const t of [0, 0.5]) { const tx = pts[i + 1][0] - pts[i][0], tz = pts[i + 1][1] - pts[i][1], tl = Math.hypot(tx, tz) || 1, nx = -tz / tl, nz = tx / tl, px = pts[i][0] + t * tx, pz = pts[i][1] + t * tz;
          const j = Hn(px + 1.5 * nx, pz + 1.5 * nz) - Hn(px - 1.5 * nx, pz - 1.5 * nz); if (!(Math.abs(j) > 1)) continue; const sx = Math.sign(j) * nx, sz = Math.sign(j) * nz;
          let x = px + 0.4 * sx, z = pz + 0.4 * sz, hit = null; const path = [[x, z]]; for (let w = 0; w < P.fence; w += 0.5) { const x2 = x + 0.5 * sx, z2 = z + 0.5 * sz, hh = hitSeg(x, z, x2, z2); if (hh) { hit = [x + hh.t * 0.5 * sx, z + hh.t * 0.5 * sz, hh.c]; break; } path.push([x2, z2]); x = x2; z = z2; }
          if (!hit || hit[2] === ci) continue; const jB = Hn(hit[0] + 1.5 * sx, hit[1] + 1.5 * sz) - Hn(hit[0] - 1.5 * sx, hit[1] - 1.5 * sz); if (!(jB < -1)) continue;
          const e = Math.min(Math.abs(j), -jB); for (const [qx, qz] of path) { const a = nodeOf(qx, qz); if (a < 0 || hitSeg(qx, qz, X(a % n), X((a / n) | 0))) continue; if (e > sink[a]) sink[a] = e; } } });
        // nodes the walks passed between take the most of their neighbours on the same side of every crack
        for (let it = 0; it < 2; it++) { const add = []; for (let a = 0; a < N; a++) { if (sink[a]) continue; const i = a % n, k = (a / n) | 0; let m = 0; for (const [di, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i2 = i + di, k2 = k + dk; if (i2 < 0 || k2 < 0 || i2 >= n || k2 >= n) continue; const b = k2 * n + i2; if (sink[b] > m && !hitSeg(X(i), X(k), X(i2), X(k2))) m = sink[b]; } if (m) add.push([a, m]); } for (const [a, m] of add) sink[a] = m; }
        // the strip is tied down by its sink and the sheet solved, so the sink fades out where the strip joins the land
        // instead of stopping dead (a sink placed node by node left sheer curtains of skin at a strip's ends)
        let any = 0; const D = new Float64Array(N), f = new Float64Array(N); for (let a = 0; a < N; a++) if (sink[a]) { D[a] = 2; f[a] = -2 * sink[a]; any++; } fenceSunk += any; if (!any) break;
        const du = solveD(f, D); for (let a = 0; a < N; a++) u[a] += du[a]; } }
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
    const stat = { ms: Date.now() - t0, iters: it, tris: meshes.reduce((a, m) => a + m.idx.length / 3, 0), wallLength: Math.round(wallLen), meanHeight: +(wallArea / Math.max(1, wallLen)).toFixed(1), tallest: +tallest.toFixed(1), opens: +widest.toFixed(1), overlaps: +(-closest).toFixed(1), overhang: Math.round(over), held: +held.toFixed(0), heldMax: +heldMax.toFixed(1), capped, plates: sizes.length, flaps: overLen ? +(flapLen / overLen).toFixed(2) : 0, sides: [...V.keys()].sort((x, y) => x - y).map((k) => verg(k) > 0 ? '+' : '-').join(''), riseAtMiddle: +u[mid].toFixed(1), slumpRounds, fenceSunk, riseRange: [+Math.min(...u).toFixed(1), +Math.max(...u).toFixed(1)] };
    const at = (x, z) => { const i = Math.round((x + L) / d), k = Math.round((z + L) / d); return (i < 0 || k < 0 || i >= n || k >= n) ? NaN : u[k * n + i]; };
    return { meshes, ymin, ymax, stat, rise: at, rest: S, turn, brow: [...BROW.values()], CU, sideOf, X, n, L, nBase: CU.length - (extra || []).length, hit: (ax, az, bx, bz) => hitSeg(ax, az, bx, bz, undefined, true), verg: new Map([...V.keys()].map((k) => [k, verg(k)])) };
  }

  // grow, measure every cliff, place the cracks and drops that bring it down to `hold`, grow again with them
  function Stepped(spec, seed) { const P = Object.assign({}, DEF, spec || {}); if (!P.hold) return Build(spec, seed); const R0 = Build(Object.assign({}, spec, { spots: 0 }), seed);
    const cracks = [], zones = [];
    for (let c = 0; c < R0.nBase; c++) { const pts = R0.CU[c].pts, m = pts.length, H = [], NX = [], NZ = [];
      for (let i = 0; i < m; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(m - 1, i + 1)], tl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / tl, nz = (b[0] - a[0]) / tl, [x, z] = pts[i];
        H.push(R0.rise(x + 2 * nx, z + 2 * nz) - R0.rise(x - 2 * nx, z - 2 * nz)); NX.push(nx); NZ.push(nz); }
      // smoothed along the cut, so the steps follow it without the grid's jitter; signed: + means the +n side is high
      const Hs = H.map((_, i) => { let a = 0, w = 0; for (let k = Math.max(0, i - 4); k <= Math.min(m - 1, i + 4); k++) { a += H[k]; w++; } return a / w; });
      // per point: the drops e_k = |H| - k hold and the crack distances c_k, out from the cut on the high side
      const E = Hs.map((h) => { const out = []; let dist = 2; for (let k = 1; k <= P.tiers; k++) { const e = Math.abs(h) - k * P.hold; if (e <= 0.3) break; dist += P.back * e + (k === 1 ? P.back * P.hold : 0); out.push([e, dist]); } return out; });
      const Z = { c, pts, E, NX, NZ, sg: Hs.map((h) => (h >= 0 ? 1 : -1)), runs: [...Array(P.tiers)].map(() => []) }; zones.push(Z);
      for (let k = 0; k < P.tiers; k++) { let run = null; const flush = () => { if (run && run.pts.length >= 8) { run.ci = R0.nBase + cracks.length; Z.runs[k].push(run); cracks.push(run); } run = null; };
        for (let i = 0; i < m; i++) { if (!E[i][k]) { flush(); continue; } const [e, dist] = E[i][k], sg = Hs[i] >= 0 ? 1 : -1, p = [pts[i][0] + sg * NX[i] * dist, pts[i][1] + sg * NZ[i] * dist];
          const last = run && run.pts[run.pts.length - 1]; if (Math.abs(p[0]) > R0.L - 2 || Math.abs(p[1]) > R0.L - 2 || (last && (Math.hypot(p[0] - last[0], p[1] - last[1]) > 3 || R0.hit(last[0], last[1], p[0], p[1])))) { flush(); if (Math.abs(p[0]) > R0.L - 2 || Math.abs(p[1]) > R0.L - 2) continue; }
          if (!run) run = { pts: [], closed: false, skin: true, i0: i }; run.pts.push(p); run.i1 = i; }
        flush(); } }
    // drops: a node on the high side of a cut, within its length, falls by the e_k of the strip it is in (none beyond the last crack)
    const post = (u, X, n, sideOf) => { for (const Z of zones) { const pts = Z.pts, m = pts.length; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, reach = 0; Z.E.forEach((E, i) => { if (E.length) { const r = E[E.length - 1][1] + 2; reach = Math.max(reach, r); } });
        if (!reach) continue; for (const [x, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
        for (let k = 0; k < n; k++) { const zz = X(k); if (zz < z0 - reach || zz > z1 + reach) continue; for (let i = 0; i < n; i++) { const xx = X(i); if (xx < x0 - reach || xx > x1 + reach) continue;
          let bd = 1e18, bj = -1, bt = 0; for (let j = 0; j + 1 < m; j++) { const [ax, az] = pts[j], [bx, bz] = pts[j + 1], ux = bx - ax, uz = bz - az, l2 = ux * ux + uz * uz, t = Math.max(0, Math.min(1, ((xx - ax) * ux + (zz - az) * uz) / l2)), dd = (ax + t * ux - xx) ** 2 + (az + t * uz - zz) ** 2; if (dd < bd) { bd = dd; bj = j; bt = t; } }
          if ((bj === 0 && bt === 0) || (bj === m - 2 && bt === 1)) continue; const j = bt < 0.5 ? bj : bj + 1, Ej = Z.E[j]; if (!Ej.length) continue;
          const sd = (xx - pts[bj][0]) * Z.NX[j] + (zz - pts[bj][1]) * Z.NZ[j]; if (sd * Z.sg[j] <= 0) continue; const s = Math.sqrt(bd);
          // near a crack, which side it is on is read from the crack itself, as the skin is split by it
          for (let t = 0; t < Ej.length; t++) { const [e, dist] = Ej[t]; let front = s < dist;
            if (Math.abs(s - dist) < 2.5) { const run = Z.runs[t].find((r) => j >= r.i0 && j <= r.i1); if (run) { const g = Z.sg[j] * (dist - 1); front = sideOf(xx, zz, run.ci) === sideOf(pts[j][0] + Z.NX[j] * g, pts[j][1] + Z.NZ[j] * g, run.ci); } }
            if (front) { u[k * n + i] -= e; break; } } } } } };
    const R = Build(spec, seed, cracks, post, R0.verg); R.stat.cracks = cracks.length; R.stat.tiers = cracks.length; return R; }

  function scene(o) { const sp = typeof o.flesh9 === 'object' ? o.flesh9 : {}, R = Stepped(sp, o.seed || 1), L = (sp.L || DEF.L);
    return { meshes: R.meshes, noGround: true, stage: { xmin: -L, xmax: L, zmin: -L, zmax: L, Show: () => 0 }, span: 2 * L, ymin: R.ymin, ymax: R.ymax, look: [0, 0, 0],
      boulders: { L: [], worst: () => 0, passes: 0 }, terrain: R.stat }; }
  const api = { Build, Stepped, scene, DEF };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Flesh9 = api;
})(typeof window !== 'undefined' ? window : globalThis);
