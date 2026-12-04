// FACETS. Rock made by cutting, not by filling: every piece is a solid bounded by flat faces, each face a cut of a known
// kind, every edge where two cuts meet. Nothing here is a volume sampled on a grid.
//
// The bundle is slate.js's (march, stand, part, splay): a row of slabs along a strike, each with its line on the ground,
// its thickness and its height along that line. This file SEGMENTS it:
//
//   1. PIECES. A slab is cut across at its joints (all raked one way). Between two joints it is one straight piece: the
//      slab's line is a chain of straight runs, kinked at the joints.
//   2. SHEETS. A slab is split through its thickness into sheets (`sheet`, about how thick one is). The sheets run the
//      slab's whole length. Those nearer the slab's two faces have peeled lower than those inside (`peel`), so a slab's
//      face is stepped, and its top is a row of thin tips.
//   3. BREAK. Each piece of each sheet ends above on one plane, slanted along the slab and across it.
//   4. CHIP. A top corner of a piece may have gone along one more plane (`chip`), which leaves a point.
//
// Faces are kept by kind: split (the slate's own cleavage, the big flats), joint, break, chip.
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const G = node ? require('./geology.js') : root.Geology, S = node ? require('./slate.js') : root.Slate;
  const { rng, sstep, fbm, Stage } = G, PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const EPS = 1e-7;

  // a solid: a list of flat faces { p: corners, n: outward normal, tag }. It starts as a box and is only ever cut.
  function box(c, r) { const F = [], ax = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    for (let a = 0; a < 3; a++) for (const s of [-1, 1]) { const u = ax[(a + 1) % 3], v = ax[(a + 2) % 3], n = ax[a].map((q) => q * s), p = [];
      for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) p.push([0, 1, 2].map((k) => c[k] + r * (n[k] + i * u[k] + j * v[k])));
      F.push({ p, n, tag: 'x' }); } return F; }
  // cut it by a plane, keeping the side where n.p <= d; the new face takes `tag`
  function cut(sol, n, d, tag) { const out = [], cap = [];
    for (const f of sol) { const P = f.p, m = P.length, q = [];
      for (let i = 0; i < m; i++) { const a = P[i], b = P[(i + 1) % m], da = dot(n, a) - d, db = dot(n, b) - d;
        if (da <= EPS) q.push(a); if (Math.abs(da) <= EPS) cap.push(a);
        if ((da < -EPS && db > EPS) || (da > EPS && db < -EPS)) { const t = da / (da - db), x = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; q.push(x); cap.push(x); } }
      if (q.length >= 3) out.push({ p: q, n: f.n, tag: f.tag }); }
    const u = []; for (const p of cap) if (!u.some((q) => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) + Math.abs(q[2] - p[2]) < 1e-6)) u.push(p);
    if (u.length >= 3 && out.length) { const c = [0, 0, 0]; for (const p of u) for (let k = 0; k < 3; k++) c[k] += p[k] / u.length;
      const e1 = unit(cross(n, Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), e2 = cross(n, e1);
      u.sort((a, b) => Math.atan2(dot(sub(a, c), e2), dot(sub(a, c), e1)) - Math.atan2(dot(sub(b, c), e2), dot(sub(b, c), e1)));
      out.push({ p: u, n: n.slice(), tag }); }
    return out; }

  function Segment(st, rd, spec, seed) {
    const P = Object.assign({ sheet: 0.17, sheetMax: 3, peel: 0.42, peelP: 0.55, inner: 0.3, rakeVar: 22, rakeSheet: 5, endRake: [32, 55], steep: [58, 76], peak: [0.6, 0.92], peakVar: 0.1,
      plate: 0.7, plateMin: 0.5, plateVar: 0.6, chip: 0.35, chipAt: [0.3, 0.8], chipAng: [50, 72], minLen: 0.06, bury: 0.5 }, spec), R = rd.P, rad = PI / 180;
    const pieces = [], U = (q, r) => r[0] + (r[1] - r[0]) * q();
    for (const o of rd.slabs) { const q = rng(o.s + 91), path = o.path;
      const at = (a) => { let i = 0; while (i < path.length - 2 && path[i + 1].a < a) i++; const p = path[i], p2 = path[i + 1], t = clamp((a - p.a) / ((p2.a - p.a) || 1), 0, 1), L = (k) => p[k] + (p2[k] - p[k]) * t;
        const ux = L('ux'), uz = L('uz'), l = Math.hypot(ux, uz) || 1; return { x: L('x'), z: L('z'), th: L('th'), h: L('h'), lean: L('lean'), ux: ux / l, uz: uz / l }; };
      // SHEETS: how the slab's thickness is shared out, the same along its whole length; and how far each has peeled
      const ns = clamp(Math.round(o.t / P.sheet), 1, P.sheetMax), w = []; let ws = 0; for (let i = 0; i < ns; i++) { w.push(0.4 + 1.2 * q()); ws += w[i]; }
      const fr = [-0.5]; for (let i = 0; i < ns; i++) fr.push(fr[i] + w[i] / ws); fr[ns] = 0.5;
      const peel = w.map((_, i) => (q() < P.peelP ? P.peel * (0.3 + 0.7 * q()) : 0) * (i === 0 || i === ns - 1 ? 1 : P.inner) * (ns > 1 ? 1 : 0));
      // JOINTS: where the slab is cut across, a plate's length on from the last: `plate` times how high the slab stands there,
      // spread by `plateVar` (0: all alike). Each is a plane that holds the slab's across direction and is raked along it,
      // every one at its own angle; the slab's two ends are raked hard inward, so a slab starts and ends on a point.
      const js = [o.a0], gs = () => Math.sqrt(-2 * Math.log(1 - q() * 0.999)) * Math.cos(2 * PI * q()); if (o.a1 - o.a0 < P.minLen) continue;
      for (let v = o.a0; ;) { v += clamp(P.plate * Math.max(P.plateMin, at(v).h) * Math.exp(P.plateVar * gs()), 0.3, 5); if (v > o.a1 - 0.3) break; js.push(v); } js.push(o.a1); const nj = js.length;
      const E = js.map(at), gE = E.map((e) => st.G(e.x, e.z));
      const rk = js.map((_, k) => k === 0 ? Math.tan(U(q, P.endRake) * rad) : k === nj - 1 ? -Math.tan(U(q, P.endRake) * rad) : Math.tan((R.rake + P.rakeVar * (2 * q() - 1)) * rad));
      const pv = js.map((_, k) => k === 0 || k === nj - 1 ? 0 : 0.4 * E[k].h);
      for (let k = 0; k < nj - 1; k++) { const E0 = E[k], E1 = E[k + 1], g0 = gE[k], g1 = gE[k + 1], len = Math.hypot(E1.x - E0.x, E1.z - E0.z); if (len < P.minLen) continue;
        const u = [(E1.x - E0.x) / len, 0, (E1.z - E0.z) / len], nr = [-u[2], 0, u[0]], lean = (E0.lean + E1.lean) / 2, up = unit([nr[0] * lean, 1, nr[2] * lean]);
        const mx = (E0.x + E1.x) / 2, mz = (E0.z + E1.z) / 2, gm = st.G(mx, mz), gl = Math.min(g0, g1, gm), hTop = Math.max(E0.h, E1.h) * 1.1;
        // the piece as a whole: which way its point leans, where the point is, what it has lost. Its sheets vary on that.
        const e = q() < 0.5 + 0.5 * R.saw ? 1 : -1, f0 = U(q, P.peak), loss = R.loss * Math.pow(q(), R.lossPow), ms0 = Math.tan(R.slope * rad) * (0.5 + q()), mt0 = Math.tan(U(q, P.steep) * rad);
        const chip = q() < P.chip ? { at: U(q, P.chipAt), th: U(q, P.chipAng) * rad } : null;
        for (let i = 0; i < ns; i++) { const side = (f, En, g) => [En.x - En.uz * f * En.th, g, En.z + En.ux * f * En.th];
          let sol = box([mx, gm + o.hm * 0.5, mz], o.hm * 2 + len + 2);
          sol = cut(sol, [0, -1, 0], -(gl - P.bury), 'b');
          // its two joints; neighbours along the sheet share them. Two joints of one piece may not cross inside it.
          let t0 = rk[k] + (k ? Math.tan(P.rakeSheet * rad) * (2 * q() - 1) : 0.25 * (2 * q() - 1)), t1 = rk[k + 1] + (k + 1 < nj - 1 ? Math.tan(P.rakeSheet * rad) * (2 * q() - 1) : 0.25 * (2 * q() - 1));
          if (k > 0 && k + 1 < nj - 1) for (const y of [-P.bury, hTop]) { const wd = len + t1 * (y - pv[k + 1]) - t0 * (y - pv[k]); if (wd < 0.3 * len) t1 += (0.3 * len - wd) / ((y - pv[k + 1]) || 1); }
          const jn = (En, t) => unit([En.ux, -t, En.uz]), n0 = jn(E0, t0), n1 = jn(E1, t1), p0 = [E0.x, g0 + pv[k], E0.z], p1 = [E1.x, g1 + pv[k + 1], E1.z];
          sol = cut(sol, n0.map((v) => -v), -dot(n0, p0), k === 0 ? 'e' : 'j'); sol = cut(sol, n1, dot(n1, p1), k === nj - 2 ? 'e' : 'j');
          // the sheet's two split faces: each through its line on the ground at the two joints, and up the slab's lean
          for (const [f, sgn] of [[fr[i], -1], [fr[i + 1], 1]]) { const A0 = side(f, E0, g0), A1 = side(f, E1, g1); let pn = unit(cross(sub(A1, A0), up)); if (dot(pn, nr) < 0) pn = pn.map((v) => -v);
            sol = cut(sol, pn.map((v) => v * sgn), sgn * dot(pn, A0), Math.abs(f) > 0.499 ? 'c' : 's'); }
          // BREAK: two planes meeting in a point, one steep and one shallow; a peeled sheet's point is lower
          const f = clamp(f0 + P.peakVar * (2 * q() - 1), 0.08, 0.92), fa = e > 0 ? f : 1 - f, ap = js[k] + fa * (js[k + 1] - js[k]), Ep = at(ap);
          const H = Ep.h * (1 - loss) * (1 - peel[i] * (0.5 + q())), ms = ms0 * (0.85 + 0.3 * q()), mt = mt0 * (0.85 + 0.3 * q()), mL = e > 0 ? ms : mt, mR = e > 0 ? mt : ms;
          const bv = () => Math.tan(R.bevel * rad) * (2 * q() - 1) * 0.7, sx = (fa - 0.5) * len, T = [mx + u[0] * sx + up[0] * H, gm + up[1] * H, mz + u[2] * sx + up[2] * H];
          for (const [m, sg] of [[mL, -1], [mR, 1]]) { const b = bv(), tn = unit([up[0] + sg * m * u[0] + b * nr[0], up[1], up[2] + sg * m * u[2] + b * nr[2]]); sol = cut(sol, tn, dot(tn, T), 't'); }
          // CHIP: part way down the shallow side the break turns steep
          if (chip) { const run = (e > 0 ? fa : 1 - fa) * len * chip.at, C = [T[0] - e * u[0] * run - up[0] * ms * run, T[1] - up[1] * ms * run, T[2] - e * u[2] * run - up[2] * ms * run];
            const cn = unit([-e * u[0] * Math.sin(chip.th) + up[0] * Math.cos(chip.th), up[1] * Math.cos(chip.th), -e * u[2] * Math.sin(chip.th) + up[2] * Math.cos(chip.th)]); sol = cut(sol, cn, dot(cn, C), 'k'); }
          if (sol.length >= 4) pieces.push({ slab: o, sheet: i, k, faces: sol, ground: gm, shade: q() }); } } }
    return { P, pieces };
  }

  // ---- BLOCKS. A mass shattered, not a slab sliced. The slab is thick; it is split again and again, each split a plane of one
  // of three sets (along the slab's split, across it, and the floors between), each split stopping at the faces of the
  // block it is in. A block is what is left when no split is due. Then: which blocks are still there (SURVIVE), each one
  // shifted a little off its neighbours (JOG), its corners gone (KNOCK) and its arrises worn back (WEAR).
  const span = (sol, n) => { let lo = 1e9, hi = -1e9; for (const f of sol) for (const p of f.p) { const d = dot(n, p); if (d < lo) lo = d; if (d > hi) hi = d; } return [lo, hi]; };
  const centre = (sol) => { const c = [0, 0, 0]; let m = 0; for (const f of sol) for (const p of f.p) { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; m++; } return [c[0] / m, c[1] / m, c[2] / m]; };
  const volume = (sol) => { const c = centre(sol); let v = 0; for (const f of sol) for (let i = 1; i < f.p.length - 1; i++) v += Math.abs(dot(sub(f.p[0], c), cross(sub(f.p[i], c), sub(f.p[i + 1], c)))) / 6; return v; };
  const same = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 1e-5;
  // WEAR and KNOCK: every arris is cut back by a narrow face that leans to one of its two faces and runs out toward one end;
  // some corners go whole. `size` is the block's least extent, so a small block is worn in proportion.
  function wear(sol, size, q, P) { const cuts = [], F = sol.length, V = [];
    for (const f of sol) for (const p of f.p) { let v = V.find((w) => same(w.p, p)); if (!v) V.push(v = { p, f: [] }); if (!v.f.includes(f)) v.f.push(f); }
    for (const v of V) if (v.f.length >= 3 && !v.f.some((f) => f.tag === 'b') && q() < P.knock) { let n = [0, 0, 0]; for (const f of v.f) n = [n[0] + f.n[0] * (0.5 + q()), n[1] + f.n[1] * (0.5 + q()), n[2] + f.n[2] * (0.5 + q())]; n = unit(n);
      cuts.push([n, dot(n, v.p) - size * (P.knockSize[0] + (P.knockSize[1] - P.knockSize[0]) * q()), 'k']); }
    for (let i = 0; i < F; i++) for (let j = i + 1; j < F; j++) { const a = sol[i], b = sol[j]; if (a.tag === 'b' || b.tag === 'b' || dot(a.n, b.n) > 0.85) continue; const sh = a.p.filter((p) => b.p.some((r) => same(p, r))); if (sh.length < 2) continue;
      const w = 0.5 + P.wearLean * (q() - 0.5), ed = unit(sub(sh[1], sh[0])), t = P.wearRun * (2 * q() - 1), n = unit([a.n[0] * w + b.n[0] * (1 - w) + ed[0] * t, a.n[1] * w + b.n[1] * (1 - w) + ed[1] * t, a.n[2] * w + b.n[2] * (1 - w) + ed[2] * t]);
      const mid = [(sh[0][0] + sh[1][0]) / 2, (sh[0][1] + sh[1][1]) / 2, (sh[0][2] + sh[1][2]) / 2]; cuts.push([n, dot(n, mid) - size * P.wear * (0.35 + 1.3 * q()), 'h']); }
    for (const [n, d, tag] of cuts) { const r = cut(sol, n, d, tag); if (r.length >= 4) sol = r; } return sol; }

  function Shatter(st, rd, spec, seed) {
    const P = Object.assign({ L: 2.6, T: 0.85, H: 2.0, fine: 0.3, coarse: 0.35, floor: 0.5, crop: 0.6, rakeVar: 14, skew: 7, floorVar: 12, at: [0.3, 0.7], minT: 0.16, slim: 0.16, minV: 0.004, fill: 0.3,
      peel: 0.35, tooth: 0.5, toothLen: 1.7, endRake: 58, jog: 0.04, wear: 0.07, wearLean: 0.6, wearRun: 0.06, knock: 0.18, knockSize: [0.15, 0.4], prism: 2.2, bury: 0.5,
      fall: 1, spill: 0.25, chunk: 0.3, reach: 0.45, tilt: [12, 55], sink: [0.1, 0.3], share: 0.27, fallWear: 1.4 }, spec), R = rd.P, rad = PI / 180;
    const pieces = [], loose = [], U = (q, r) => r[0] + (r[1] - r[0]) * q(), tn = (d) => Math.tan(d * rad); let made = 0;
    const vn = (x, s) => { const i = Math.floor(x), f = x - i, h = (k) => { const v = Math.sin(k * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }, w = f * f * (3 - 2 * f); return h(i) * (1 - w) + h(i + 1) * w; };
    for (const o of rd.slabs) { const q = rng(o.s + 191), path = o.path; if (o.dead || o.a1 - o.a0 < 0.3) continue;
      const at = (a) => { let i = 0; while (i < path.length - 2 && path[i + 1].a < a) i++; const p = path[i], p2 = path[i + 1], t = clamp((a - p.a) / ((p2.a - p.a) || 1), 0, 1), L = (k) => p[k] + (p2[k] - p[k]) * t;
        const ux = L('ux'), uz = L('uz'), l = Math.hypot(ux, uz) || 1; return { x: L('x'), z: L('z'), th: L('th'), h: L('h'), lean: L('lean'), ux: ux / l, uz: uz / l }; };
      // the slab as a chain of straight thick runs, cut from each other by through-going joints
      const js = [o.a0]; for (let v = o.a0; ;) { v += P.prism * (0.7 + 0.6 * q()); if (v > o.a1 - 0.6) break; js.push(v); } js.push(o.a1); const nj = js.length;
      const gnd = o.base || st.G, E = js.map(at), gE = E.map((e) => gnd(e.x, e.z)), rk = js.map(() => tn(R.rake + P.rakeVar * (2 * q() - 1))), cand = [];
      for (let k = 0; k < nj - 1; k++) { const E0 = E[k], E1 = E[k + 1], g0 = gE[k], g1 = gE[k + 1], len = Math.hypot(E1.x - E0.x, E1.z - E0.z); if (len < 0.05) continue;
        const u = [(E1.x - E0.x) / len, 0, (E1.z - E0.z) / len], nr = [-u[2], 0, u[0]], lean = (E0.lean + E1.lean) / 2, up = unit([nr[0] * lean, 1, nr[2] * lean]);
        const mx = (E0.x + E1.x) / 2, mz = (E0.z + E1.z) / 2, gm = gnd(mx, mz), gl = Math.min(g0, g1, gm), M = [mx, gm, mz], hTop = Math.max(E0.h, E1.h, at((js[k] + js[k + 1]) / 2).h) * 1.15 + 0.2;
        let sol = box([mx, gm + o.hm * 0.5, mz], o.hm * 2 + len + 2); sol = cut(sol, [0, -1, 0], -(gl - P.bury), 'b'); sol = cut(sol, up, dot(up, M) + hTop, 't');
        const jn = (En, t) => unit([En.ux, -t, En.uz]), n0 = jn(E0, rk[k]), n1 = jn(E1, rk[k + 1]), pv0 = 0.4 * E0.h, pv1 = 0.4 * E1.h;
        sol = cut(sol, n0.map((v) => -v), -dot(n0, [E0.x, g0 + pv0, E0.z]), 'j'); sol = cut(sol, n1, dot(n1, [E1.x, g1 + pv1, E1.z]), 'j');
        const side = (f, En, g) => [En.x - En.uz * f * En.th, g, En.z + En.ux * f * En.th];
        for (const sgn of [-1, 1]) { const A0 = side(0.5 * sgn, E0, g0), A1 = side(0.5 * sgn, E1, g1); let pn = unit(cross(sub(A1, A0), up)); if (dot(pn, nr) < 0) pn = pn.map((v) => -v); sol = cut(sol, pn.map((v) => v * sgn), sgn * dot(pn, A0), 'c'); }
        if (sol.length < 4) continue;
        // SHATTER: split across whichever way the block is most over size, until none is
        const sc = o.scale || 1, tg = [P.L * sc, P.T, P.H * sc], ax3 = [u, nr, up], out = [], upM = dot(M, up);
        // nothing thin: a sliver is not a block, nor is a long point. A split that would leave one is not made.
        const ort = [u, unit(cross(u, up)), up];   // square to the lean, so a leaning block is not taken for a point
        const bad = (b) => { let wmin = 1e9, wmax = 0; for (const fc of b) { const [lo, hi] = span(b, fc.n); wmin = Math.min(wmin, hi - lo); wmax = Math.max(wmax, hi - lo); } const ex = ort.map((ax) => { const [lo, hi] = span(b, ax); return hi - lo; }), vol = volume(b);
          return wmin < P.minT || wmin < P.slim * wmax || vol < P.minV || vol < P.fill * ex[0] * ex[1] * ex[2]; };
        // what the slab still stands to where a block is: lower in a notch (`tooth`), lower toward the slab's two faces
        // (`peel`), and raked down to nothing at the slab's two ends
        const where = (b) => { const c = centre(b), rel = sub(c, M), a = js[k] + clamp(dot(rel, u) / len + 0.5, 0, 1) * (js[k + 1] - js[k]), Ea = at(a), f = dot(rel, nr) / Math.max(Ea.th, 0.05);
          if (o.top) { const hh = dot(rel, up), Y = o.top(c); return Y === null ? { hh, env: -1e9, lean: Ea.lean, front: true } : { hh, env: hh + (Y - c[1]) * up[1], lean: Ea.lean }; }   // a mass under a surface: the surface says
          const env = Math.min(Ea.h * (1 - P.tooth * vn(a / P.toothLen, o.s)) * (1 - P.peel * Math.pow(Math.min(1, Math.abs(f) * 2), 2) * vn(a / P.toothLen + 31.7, o.s + (f > 0 ? 5 : 9))), (a - o.a0) * tn(P.endRake) + 0.25, (o.a1 - a) * tn(P.endRake) + 0.25);
          return { hh: dot(rel, up), env, lean: Ea.lean }; };
        const rec = (b, depth, done) => { const ex = ax3.map((a) => { const [lo, hi] = span(b, a); return hi - lo; }), r = ex.map((e, i) => e / tg[i]); let ax = 0; if (r[1] > r[ax]) ax = 1; if (r[2] > r[ax]) ax = 2; const rm = r[ax];
          const [y0, y1] = span(b, up), w = where(b), strad = y0 - upM < w.env && y1 - upM > w.env;   // a block the slab's top passes through is split on, not lost whole
          if (!w.front && y0 - upM > w.env + 0.3) return;
          // CROP: a block the top passes through may break there, along a floor, and lose what is above
          if (strad && !done && y1 - y0 > 0.5 * P.H && w.env - (y0 - upM) > 0.3 * P.H && q() < P.crop) { const m = tn(R.slope * R.saw * P.floor + P.floorVar * (2 * q() - 1)), bv = tn(R.bevel * 0.5 * (2 * q() - 1)), n = unit([up[0] + m * u[0] + bv * nr[0], up[1], up[2] + m * u[2] + bv * nr[2]]);
            const c = centre(b), pt = [c[0] + up[0] * (w.env - w.hh), c[1] + up[1] * (w.env - w.hh), c[2] + up[2] * (w.env - w.hh)], A = cut(b, n, dot(n, pt), 't'); if (A.length >= 4 && !bad(A)) { rec(A, depth + 1, true); return; } }
          if (depth > 14 || rm < 0.9 || (rm < 1.6 && q() > P.fine) || (!strad && rm < 3 && q() < P.coarse)) { out.push(b); return; }
          for (let tr = 0; tr < 6; tr++) { const n = ax === 0 ? unit([u[0] - tn(R.rake + P.rakeVar * (2 * q() - 1)) * up[0] + tn(P.skew * (2 * q() - 1)) * nr[0], -tn(R.rake + P.rakeVar * (2 * q() - 1)) * up[1], u[2] - tn(R.rake + P.rakeVar * (2 * q() - 1)) * up[2] + tn(P.skew * (2 * q() - 1)) * nr[2]])
            : ax === 1 ? unit([nr[0] + 0.04 * (2 * q() - 1) * u[0], 0.04 * (2 * q() - 1), nr[2] + 0.04 * (2 * q() - 1) * u[2]])
            : (() => { const m = tn(R.slope * R.saw * P.floor + P.floorVar * (2 * q() - 1)), bv = tn(R.bevel * 0.5 * (2 * q() - 1)); return unit([up[0] + m * u[0] + bv * nr[0], up[1], up[2] + m * u[2] + bv * nr[2]]); })();
            const [lo, hi] = span(b, n), d = lo + U(q, P.at) * (hi - lo), tag = 'cjt'[ax], A = cut(b, n, d, tag), B = cut(b, n.map((v) => -v), -d, tag);
            if (A.length >= 4 && B.length >= 4 && (tr === 5 || (!bad(A) && !bad(B)))) { rec(A, depth + 1, done); rec(B, depth + 1, done); return; } }
          out.push(b); };
        // MASTER joints: a few planes that go through the whole body at their own angle, whatever block they meet, and stand open
        let parts = [sol]; for (const m of o.masters || []) { const nx = []; for (const s0 of parts) { const A = cut(s0, m.n, m.d - m.gap / 2, 'j'), B = cut(s0, m.n.map((v) => -v), -m.d - m.gap / 2, 'j'); if (A.length >= 4) nx.push(A); if (B.length >= 4) nx.push(B); } parts = nx; }
        for (const s0 of parts) rec(s0, 0, false);
        for (const b of out) { made++; const w = where(b);
          let wmin = 1e9; for (const fc of b) { const [lo, hi] = span(b, fc.n); wmin = Math.min(wmin, hi - lo); }
          const ex = ax3.map((ax) => { const [lo, hi] = span(b, ax); return hi - lo; }); if (bad(b)) continue;   // what a master joint leaves thin or pointed is gone
          let low = 1e9; for (const fc of b) for (const pt of fc.p) low = Math.min(low, pt[1] - gm);
          cand.push({ b, c: centre(b), over: w.hh > w.env, lean: w.lean, ex, size: Math.min(ex[0], ex[1], ex[2]), u, nr, up, gm, k, low }); } }
      // SURVIVE: a block is there if its middle is under what the slab still stands to at that place, and (HOLD) if it stands
      // on the ground or on a block that is itself held. Taken from the bottom up.
      const inside = (sol, pt) => sol.every((fc) => dot(fc.n, sub(pt, fc.p[0])) < 0.03), held = [];
      for (const x of cand.filter((x) => !x.over).sort((A, B) => A.c[1] - B.c[1])) { let ok = x.low < 0.2;
        if (!ok) { const d = x.ex[2] / 2 + 0.08; for (const t of [0, -0.3, 0.3]) { const pt = [x.c[0] - x.up[0] * d + x.u[0] * t * x.ex[0], x.c[1] - x.up[1] * d, x.c[2] - x.up[2] * d + x.u[2] * t * x.ex[0]]; if (held.some((h) => inside(h.b, pt))) { ok = true; break; } } }
        if (ok) held.push(x); else x.loose = true; }
      for (const x of held) { const { u, nr } = x;
        // JOG: shifted off its place, mostly in and out across the slab
        const jg = [nr[0] * P.jog * (2 * q() - 1) + u[0] * P.jog * 0.4 * (2 * q() - 1), P.jog * 0.3 * (2 * q() - 1), nr[2] * P.jog * (2 * q() - 1) + u[2] * P.jog * 0.4 * (2 * q() - 1)];
        let b = x.b.map((fc) => ({ p: fc.p.map((pt) => [pt[0] + jg[0], pt[1] + jg[1], pt[2] + jg[2]]), n: fc.n, tag: fc.tag }));
        b = wear(b, x.size, q, P); pieces.push({ slab: o, k: x.k, faces: b, ground: x.gm, shade: q(), size: x.size, c: x.c, r: Math.hypot(x.ex[0], x.ex[1], x.ex[2]) / 2 }); }
      for (const x of cand) if (x.loose || (x.over && q() < P.spill)) loose.push(Object.assign(x, { slab: o })); }
    // FALL: a block that is not held, and some of those the slab has lost, lie at the foot of the ridge: out past the last slab on
    // their own side, on their split face, tilted, part sunk. One that would share more than `share` of itself with another
    // block moves further out.
    const stand = pieces.length, foot = (x, z) => rd.slabs.some((o) => !o.dead && o.path.some((pt) => pt.th > 0.05 && Math.hypot(pt.x - x, pt.z - z) < pt.th / 2 + 0.1));
    const shared = (A, B) => { let I = A; for (const fc of B) { I = cut(I, fc.n, dot(fc.n, fc.p[0]), 'x'); if (I.length < 4) return 0; } return volume(I); };
    const qf = rng(seed * 7 + 3); let moved = 0, worst = 0;
    if (P.fall) for (const x of loose) { if (x.size < P.chunk * Math.max(x.ex[0], x.ex[1], x.ex[2])) continue;   // a thin piece does not come down whole
      const sgn = x.slab.out ? x.slab.out : Math.abs(x.lean - tn(R.dip)) > 0.02 ? Math.sign(x.lean - tn(R.dip)) : qf() < 0.5 ? -1 : 1; let px = x.c[0], pz = x.c[2], n = 0;
      while (foot(px, pz) && n++ < 80) { px += x.nr[0] * sgn * 0.15; pz += x.nr[2] * sgn * 0.15; }
      let out = x.size * 0.3 - P.reach * Math.log(1 - 0.95 * qf()), along = P.reach * (2 * qf() - 1);
      const tau = U(qf, P.tilt) * rad, phi = 2 * PI * qf(), psi = 2 * PI * qf(), n2 = [Math.sin(tau) * Math.cos(phi), Math.cos(tau), Math.sin(tau) * Math.sin(phi)];
      let u2 = [Math.cos(psi), 0, Math.sin(psi)]; const dd = dot(u2, n2); u2 = unit([u2[0] - dd * n2[0], u2[1] - dd * n2[1], u2[2] - dd * n2[2]]); const w2 = cross(u2, n2), e3 = cross(x.u, x.nr), S3 = [x.u, x.nr, e3], T3 = [u2, n2, w2];
      const rot = (v) => { const a = [dot(v, S3[0]), dot(v, S3[1]), dot(v, S3[2])]; return [0, 1, 2].map((i) => a[0] * T3[0][i] + a[1] * T3[1][i] + a[2] * T3[2][i]); };
      const turned = x.b.filter((fc) => fc.p.length >= 3).map((fc) => ({ p: fc.p.map((pt) => rot(sub(pt, x.c))), n: rot(fc.n), tag: fc.tag === 'b' ? 'j' : fc.tag })), vol = volume(turned), sink = U(qf, P.sink);
      let y0 = 1e9, y1 = -1e9; for (const fc of turned) for (const pt of fc.p) { y0 = Math.min(y0, pt[1]); y1 = Math.max(y1, pt[1]); }
      let placed = null, sh = 0; for (let tr = 0; tr < 14; tr++) { const cx = px + x.nr[0] * sgn * out + x.u[0] * along, cz = pz + x.nr[2] * sgn * out + x.u[2] * along, cy = st.G(cx, cz) - y0 - sink * (y1 - y0), C = [cx, cy, cz];
        placed = turned.map((fc) => ({ p: fc.p.map((pt) => [pt[0] + C[0], pt[1] + C[1], pt[2] + C[2]]), n: fc.n, tag: fc.tag })); const r = Math.hypot(x.ex[0], x.ex[1], x.ex[2]) / 2; sh = 0;
        for (const pc of pieces) if (Math.hypot(pc.c[0] - C[0], pc.c[1] - C[1], pc.c[2] - C[2]) < pc.r + r) sh = Math.max(sh, shared(placed, pc.raw || pc.faces) / vol);
        placed.c = C; placed.r = r; if (sh <= P.share) break; out += 0.3; along += 0.2 * (2 * qf() - 1); moved++; }
      if (sh > P.share) continue; worst = Math.max(worst, sh);
      const b = wear(placed, x.size, qf, Object.assign({}, P, { wear: P.wear * P.fallWear, knock: Math.min(1, P.knock * 2) }));
      pieces.push({ slab: x.slab, k: -1, faces: b, raw: placed, ground: st.G(placed.c[0], placed.c[2]), shade: qf(), size: x.size, c: placed.c, r: placed.r, fallen: true }); }
    return { P, pieces, made, stand, fell: pieces.length - stand, moved, worst };
  }

  // ---- RISERS. The mass is the ground itself where the stage steps up: behind each riser's face, a few thick layers standing
  // parallel to it and leaning as it leans, each a slab for Shatter. A block is there if its middle is under the ground;
  // the face that test uses is set back or forward along the riser (`faceVar`), so in places the front layer is gone and
  // the one behind shows. What is not held falls to the lower tread.
  function Risers(st, spec, seed) {
    const P = Object.assign({ T: 0.8, out: 0.1, depth: 0.5, faceVar: 0.3, faceLen: 2.2, proud: 0.5, ds: 0.2, full: 2.6, minRise: 0.9, fissure: 2, fissAng: [25, 60], fissGap: 0.1, rake: 6, slope: 12, saw: 1, bevel: 16, dip: 0 }, spec), slabs = [];
    for (const r of st.R) { if (r.rise < P.minRise) continue;   // a low step is a bank of soil, not a face
      const masters = [], sc = clamp(r.rise / P.full, 0.45, 1.25), q = rng(r.s + 41), lean = -1 / Math.tan(r.ang), front = Math.max(0.4, st.S.back + P.out - (P.T - P.depth)), nf = Math.max(1, Math.round(front / P.T)); let off = -P.out;
      // the layers in front of the soil's own face share the room there; one more stands half in the soil and is never gone
      const wt = []; let ws = 0; for (let k = 0; k < nf; k++) { wt.push(0.75 + 0.5 * q()); ws += wt[k]; }
      for (let k = 0; k <= nf; k++) { const th = k < nf ? front * wt[k] / ws : P.T, path = []; let a = 0, hm = 0;
        for (let x = st.xmin - 0.2; x <= st.xmax + 0.2; x += P.ds) { const rr = st.riser(r, x), z = st.zOf(rr.p + off + th / 2), h = Math.max(0.3, rr.top - rr.foot) + P.proud;
          if (path.length) a += Math.hypot(x - path[path.length - 1].x, z - path[path.length - 1].z); path.push({ x, z, th, h, lean, a }); hm = Math.max(hm, h); }
        for (let i = 0; i < path.length; i++) { const pa = path[Math.max(0, i - 2)], pb = path[Math.min(path.length - 1, i + 2)], l = Math.hypot(pb.x - pa.x, pb.z - pa.z) || 1; path[i].ux = (pb.x - pa.x) / l; path[i].uz = (pb.z - pa.z) / l; }
        slabs.push({ s: r.s * 31 + k, path, a0: 0, a1: a, A: a, hm, hue: q(), riser: r, out: 1, masters, scale: sc, base: (x, z) => st.riser(r, x).foot,
          // in front of the face (as set back or forward at that place) nothing stands; behind it, up to the upper tread
          top: (c) => { const rr = st.riser(r, c[0]), rise = Math.max(0.05, rr.top - rr.foot), face = rr.p + r.w * clamp((c[1] - rr.foot) / rise, 0, 1) + P.faceVar * 2 * fbm(c[0] / P.faceLen, c[1] / P.faceLen, r.i * 1.7, r.s + 17);
            return k < nf && st.S.front - c[2] < face ? null : rr.top - 0.04 + P.proud * sc * (fbm(c[0] / 1.3, 7.1, c[2] / 1.3, r.s + 23) - 0.15); } });
        off += th; }
      // fissures: each a plane that holds the way out of the face, so on the face it is one straight line, well off upright
      for (let i = 0; i < P.fissure; i++) { const th = (q() < 0.5 ? -1 : 1) * (P.fissAng[0] + (P.fissAng[1] - P.fissAng[0]) * q()) * PI / 180, x0 = r.c + r.half * 0.8 * (2 * q() - 1), rr = st.riser(r, x0);
        const n = unit([Math.cos(th), -Math.sin(th), 0.25 * (2 * q() - 1)]); masters.push({ n, d: dot(n, [x0, (rr.foot + rr.top) / 2, st.zOf(rr.p)]), gap: P.fissGap * (0.6 + 0.8 * q()) }); } }
    return { slabs, P };
  }

  // the faces as triangles, each face flat and its own colour by kind: split faces dark (the outer ones darkest), joints a
  // little greyer, breaks and chips pale (the tips)
  function build(st, sg, blocks) { const pos = [], nrm = [], col = [], idx = []; let nv = 0, nf = 0;
    const KIND = { c: [1, 0], s: [1.07, 0.08], j: [1.12, 0.18], e: [1.1, 0.2], t: [1, 0.62], k: [1, 0.5] }, KB = { c: [1, 0], j: [0.96, 0.03], t: [1.05, 0.1], h: [1.12, 0.3], k: [1.06, 0.16] }, pale = [0.7, 0.7, 0.67];
    const fq = rng(77); for (const pc of sg.pieces) { const o = pc.slab, warm = sstep(0.78, 0.95, o.hue), v = (0.82 + 0.3 * o.hue) * (0.94 + 0.12 * pc.shade), base = [(0.33 + 0.035 * warm) * v, 0.36 * v, (0.42 - 0.04 * warm) * v];
      for (const f of pc.faces) { const K = (blocks ? KB : KIND)[f.tag]; if (!K) continue; const P = f.p, a0 = nv, n = f.n, kp = K[1] * (0.55 + 0.6 * fq());
        const tri = cross(sub(P[1], P[0]), sub(P[2], P[0])), flip = dot(tri, n) < 0;
        for (const p of P) { pos.push(p[0], p[1], p[2]); nrm.push(n[0], n[1], n[2]);
          const foot = 0.72 + 0.28 * sstep(-0.05, 0.9, p[1] - pc.ground); for (let c = 0; c < 3; c++) col.push((base[c] * K[0] * (1 - kp) + pale[c] * kp) * foot); nv++; }
        for (let i = 1; i < P.length - 1; i++) { if (flip) idx.push(a0, a0 + i + 1, a0 + i); else idx.push(a0, a0 + i, a0 + i + 1); } nf++; } }
    return { name: 'ridge', pos: new Float32Array(pos), nrm: new Float32Array(nrm), col: new Float32Array(col), idx: new Uint32Array(idx), faces: nf }; }

  function scene(o) { const seed = o.seed || 1, st = Stage(o.cliff ? Object.assign({ back: 1.2 }, o.stage) : o.stage, seed), bl = !!o.blocks;
    if (o.cliff) { const body = Risers(st, o.cliff === true ? {} : o.cliff, seed), sg = Shatter(st, body, Object.assign({ L: 1.6, T: 0.8, H: 1.0, crop: 0.85, jog: 0.09, endRake: 89 }, o.blocks === true ? {} : o.blocks), seed), m = build(st, sg, true);
      let y0 = 1e9, y1 = -1e9; for (let z = st.zmin; z <= st.zmax; z += 0.25) { const g = st.G(0, z); y0 = Math.min(y0, g); y1 = Math.max(y1, g); }
      return { stage: st, body, seg: sg, meshes: [m], ymin: y0, ymax: y1, boulders: { L: sg.pieces, worst: () => sg.worst || 0, passes: m.faces } }; }
    const rd = S.Ridge(st, Object.assign(bl ? { thin: 0.2, t: 0.6, tVar: 0.4, tMin: 0.35, tMax: 1.1, n: 5, stand: 1.6 } : { thin: 0.05, tMin: 0.14, joint: 1.2 }, o.slate), seed);
    // CLEFTS: a few master joints stand across the bundle, well off square to it, open; every slab they meet is cut
    if (bl) { const B = Object.assign({ cleft: 2, cleftAng: [18, 40], cleftGap: 0.22 }, o.blocks === true ? {} : o.blocks), qc = rng(seed * 11 + 5), live = rd.slabs.filter((x) => !x.dead), masters = [];
      for (let i = 0; i < B.cleft && live.length; i++) { const sl = live[Math.floor(qc() * live.length)], pt = sl.path[Math.floor((0.2 + 0.6 * qc()) * sl.path.length)], a = (qc() < 0.5 ? -1 : 1) * (B.cleftAng[0] + (B.cleftAng[1] - B.cleftAng[0]) * qc()) * PI / 180;
        const n = unit([pt.ux * Math.cos(a) - pt.uz * Math.sin(a), 0.2 * (2 * qc() - 1), pt.uz * Math.cos(a) + pt.ux * Math.sin(a)]); masters.push({ n, d: dot(n, [pt.x, st.G(pt.x, pt.z), pt.z]), gap: B.cleftGap * (0.6 + 0.8 * qc()) }); }
      for (const x of rd.slabs) x.masters = masters; }
    const sg = bl ? Shatter(st, rd, o.blocks === true ? {} : o.blocks, seed) : Segment(st, rd, o.facets === true ? {} : o.facets, seed), m = build(st, sg, bl);
    const g = st.G(rd.centre[0], rd.centre[1]);
    return { stage: st, ridge: rd, seg: sg, meshes: [m], ymin: g, ymax: g + rd.top, look: [rd.centre[0], g, rd.centre[1]], boulders: { L: sg.pieces, worst: () => sg.worst || 0, passes: m.faces } }; }
  const api = { box, cut, Segment, Shatter, Risers, wear, build, scene };
  if (node) module.exports = api; else root.Facets = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
