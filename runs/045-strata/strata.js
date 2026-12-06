// STRATA. A cliff of beds: many layers lying parallel to each other, hard and soft in turn, all bent together.
// (The cliffs before this were bodies of rock with no grain between them: blocks fitted into a folded envelope. Here
// the rock is one material laid down in a stack, and what shows on the face is the stack's edge, worn.)
//
// Everything is a field: any place can be asked at once whether it is rock. Nothing is built before the first question.
//
//   THE STACK. A list of beds along one line, the bed coordinate `b`. Beds come in pairs, a hard bed and a soft one
//     (`hard`, `soft`: their thicknesses), and the pairs in bundles (`bundle`: how many pairs) whose thicknesses swell
//     and thin together. Now and then a hard bed is far thicker than the rest (`thick`: how often, `thickBy`: how much).
//   THE BEDS' LIE. The stack is laid along a direction: `dip` degrees from level, the level line of the beds running
//     `strike` degrees from the cliff's own line. 0/0 is beds lying flat; dip 70, strike 90 is beds standing nearly on
//     end and running straight into the cliff.
//   BENT TOGETHER. Every bed is pushed along the stack's direction by the same amount, which depends only on where the
//     place lies within the bed's plane (a few long waves, `fold`: their wavelengths; `steep`: how steep a wave's limb
//     is, at 1 a 45 degree limb). Because all beds move by the same amount at any one place, they stay parallel: a
//     thick bed is as thick in a trough as on a crest. Waves of the shapes the shears use (plain, straight limbs with
//     sharp turns, flats with quick steps), and each wave strong along some stretches and weak along others (`vary`).
//   THE GROUND IT WAS IN. A block: a flat top at `H`, a front leaning back at `ang` whose line wanders in and out along
//     the cliff (`wander`), a round brow, the height dying out toward both ends (`die`), and a level floor in front at
//     nought (the platform the cliff has retreated across).
//   WORN BED BY BED (`snap`, 0 to 1). A bed goes back as one piece: every place in a bed is asked about the block where
//     the bed's upper side is, so the bed ends in a wall square to the bed, and the stack's edge is a flight of steps.
//     At 0 the block is cut straight across the beds.
//     A bed stands out past the ground it was in by no more than `over` of its thickness (so a thick bed lying across
//     the block does not leave flakes in the air), and its edges are round, by `round` of its thickness.
//   SOFT BEDS GO DEEPER (`bite`). A soft bed is cut back further than a hard one, by `bite` metres where it is softest,
//     more in some stretches than others; its two walls slope into it over `ramp` of its thickness. Hard beds stand
//     proud as ribs and ledges, soft ones lie in grooves and notches. On the floor this is rib and furrow.
//   JOINTS. A hard bed is cracked square across into blocks (`joint`: block length against the bed's thickness). Each
//     block has gone back by its own amount, most a little, a few a lot (`loose`), and the crack between two shows as
//     a narrow groove (`crack`).
//   GRIT. A little roughness over everything (`grit`).
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const G = node ? require('../029-rocks/geology.js') : root.Geology;
  const { rng, fbm } = G, rad = Math.PI / 180, TAU = 2 * Math.PI;
  const DEF = { W: 8, H: 6, deep: 5, front: 6, ang: 78, brow: 0.5, wander: 1.2, die: [2.5, 4.5],
    dip: 0, strike: 0, fold: [8, 26], folds: 3, steep: 0.35, vary: 0.7, shapes: [1, 1, 1],
    hard: [0.12, 0.4], soft: [0.15, 0.7], bundle: [3, 8], swell: 0.5, thick: 0.08, thickBy: [3, 6],
    snap: 1, over: 0.5, round: 0.3, reach: 1, bite: 0.35, ramp: 0.3, along: 6, joint: [1.5, 4], loose: 0.5, crack: 0.04, grit: 0.025, h: 0.05, blend: 0.03, relax: 2, nw: 1,
    colHard: [0.76, 0.73, 0.67], colSoft: [0.47, 0.45, 0.43], floor: -0.1 };
  const sst = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const hash = (i, j, s) => { let h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263) ^ Math.imul(s + 7, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };

  function Build(spec, seed) {
    const P = Object.assign({}, DEF, spec || {}), q = rng(seed * 577 + 13), pick = (r) => r[0] + (r[1] - r[0]) * q();
    // the stack: bounds b0 < b1 < ... and each bed's hardness (1 hard, 0 soft) and its own index
    const span = 2 * Math.hypot(P.W, P.H + 2, P.deep + P.front) + 20, B = [-span], hardOf = [], tone = [];
    { let b = -span; while (b < span) { const n = Math.round(pick(P.bundle)), sw = 1 + P.swell * (2 * q() - 1);
        for (let k = 0; k < n && b < span; k++) { const env = sw * (0.75 + 0.5 * Math.sin(Math.PI * (k + 0.5) / n));
          let th = pick(P.hard) * env; if (q() < P.thick) th *= pick(P.thickBy); b += th; B.push(b); hardOf.push(0.8 + 0.2 * q()); tone.push(q());
          b += pick(P.soft) * env; B.push(b); hardOf.push(0.25 * q()); tone.push(q()); } } }
    const nb = hardOf.length, bedAt = (b) => { let lo = 0, hi = nb - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (B[m] <= b) lo = m; else hi = m - 1; } return lo; };
    // the lie: n the beds' normal, s the level line along them, d down their slope within them
    const st = P.strike * rad, dp = P.dip * rad, S = [Math.cos(st), 0, Math.sin(st)], Dh = [-Math.sin(st), 0, Math.cos(st)];
    const N = [Math.sin(dp) * Dh[0], Math.cos(dp), Math.sin(dp) * Dh[2]], D = [Math.cos(dp) * Dh[0], -Math.sin(dp), Math.cos(dp) * Dh[2]];
    // the folds: waves over (u, v) in the beds' plane, each [ku, kv, phase, amplitude, shape, vary-k, vary-phase]
    const K1 = 2 / Math.PI, K2 = 1 / Math.tanh(2.5), sw = P.shapes[0] + P.shapes[1] + P.shapes[2];
    const shp = (t, m) => { const v = Math.sin(t); return m === 0 ? v : m === 1 ? K1 * Math.asin(v) : K2 * Math.tanh(2.5 * v); };
    const dsh = (t, m) => { const v = Math.sin(t), c = Math.cos(t); return m === 0 ? c : m === 1 ? K1 * c / Math.sqrt(Math.max(1e-4, 1 - v * v)) : K2 * 2.5 * c * (1 - Math.tanh(2.5 * v) ** 2); };
    const WV = []; for (let k = 0; k < P.folds; k++) { const l = pick(P.fold), a = q() * TAU, r = q() * sw, m = r < P.shapes[0] ? 0 : r < P.shapes[0] + P.shapes[1] ? 1 : 2;
      WV.push([Math.cos(a) * TAU / l, Math.sin(a) * TAU / l, q() * TAU, P.steep * l / TAU / [1, 1.57, 0.4][m] / Math.sqrt(P.folds), m, TAU / pick([P.fold[0] * 1.5, P.fold[1] * 2]), q() * TAU]); }
    // b at a place, and its gradient (the folds' derivative taken whole, so the step to a bed's side is exact enough)
    const bed = (x, y, z, g) => { const u = x * S[0] + z * S[2], v = x * D[0] + y * D[1] + z * D[2]; let b = x * N[0] + y * N[1] + z * N[2], gu = 0, gv = 0;
      for (const w of WV) { const t = w[0] * u + w[1] * v + w[2], e = 1 - P.vary + P.vary * (0.5 + 0.5 * Math.sin(w[5] * u + w[6])) * 1.4, a = w[3] * e;
        b += a * shp(t, w[4]); if (g) { const dd = a * dsh(t, w[4]); gu += dd * w[0]; gv += dd * w[1]; } }
      if (g) { g[0] = N[0] + gu * S[0] + gv * D[0]; g[1] = N[1] + gv * D[1]; g[2] = N[2] + gu * S[2] + gv * D[2]; g[3] = u; g[4] = v; } return b; };
    // the block it was in
    const cot = Math.cos(P.ang * rad) / Math.sin(P.ang * rad), sa = Math.sin(P.ang * rad), qw = rng(seed * 131 + 7), WW = [0, 1, 2].map(() => [TAU / (4 + 10 * qw()), qw() * TAU, (0.3 + 0.7 * qw())]);
    const zf = (x) => { let s = 0; for (const w of WW) s += w[2] * Math.sin(w[0] * x + w[1]); return P.wander * s / 1.4; };
    const dl = pick(P.die), dr = pick(P.die), part = (x) => { const a = sst((x + P.W - 0.3) / dl), c = sst((P.W - 0.3 - x) / dr); return a * c; };
    const block = (x, y, z) => { const h = P.H * part(x), r = Math.min(P.brow, h * 0.5 + 1e-3), fa = (z - zf(x) + y * cot) * sa, fb = y - h;
      const d = fa > -r && fb > -r ? Math.hypot(fa + r, fb + r) - r : Math.max(fa, fb); return Math.min(d, y); };   // and the floor
    // the field: below nought is rock
    const gb = new Float64Array(5);
    const info = (x, y, z) => { const b = bed(x, y, z, gb), i = bedAt(b), t0 = B[i], t1 = B[i + 1], th = t1 - t0, hd = hardOf[i], gl = Math.hypot(gb[0], gb[1], gb[2]) || 1;
      return { b, i, t0, t1, th, hd, gl, u: gb[3], v: gb[4], nx: gb[0] / gl, ny: gb[1] / gl, nz: gb[2] / gl }; };
    // one bed as a solid of its own: its slab, cut back as one piece (the block asked at the bed's upper side), soft beds
    // further, joint blocks by their own amounts. The rock is the union of a place's own bed and its neighbours, so a
    // bed's end is a wall square to the bed wherever the next bed has gone back further.
    const one = (j, x, y, z, b, gl2, gl, u, v) => { const t0 = B[j], t1 = B[j + 1], th = t1 - t0, hd = hardOf[j], k = P.snap * (t1 - b) / gl2;
      const e = block(x + gb[0] * k, y + gb[1] * k, z + gb[2] * k), at = Math.max(0, Math.min(1, (b - t0) / th)), edge = Math.min(at, 1 - at), rw = Math.max(1e-3, P.ramp * 0.5);
      let back = P.bite * (1 - hd) * sst(edge / rw) * (0.55 + 0.9 * fbm(u / P.along, v / P.along, j * 0.37, 3));
      if (hd > 0.5) { const L = th * (P.joint[0] + (P.joint[1] - P.joint[0]) * hash(j, 1, seed)), o = hash(j, 2, seed) * L, cu = (u + o) / L, cv = (v + o * 1.7) / (L * 1.6), iu = Math.floor(cu), iv = Math.floor(cv);
        const r = hash(iu * 7 + iv * 131, j, seed); back += P.loose * th * r * r * r; const du = Math.min(cu - iu, 1 - cu + iu) * L, dv = Math.min(cv - iv, 1 - cv + iv) * L * 1.6;
        back += P.crack * Math.max(0, 1 - Math.min(du, dv) / (2.5 * P.crack)); }
      const ee = Math.max(e, block(x, y, z) - P.over * Math.min(th, 1)) + back, r = P.round * Math.min(th, 0.6), sa2 = (t0 - b) / gl, sb2 = (b - t1) / gl;
      // the slab's edges rounded: a smooth corner where the cut-back end meets either face of the bed
      const m = Math.max(sa2, sb2), c = ee > -r && m > -r ? Math.hypot(ee + r, m + r) - r : Math.max(ee, m); return c; };
    const f = (x, y, z) => { const b = bed(x, y, z, gb), i = bedAt(b), gl2 = gb[0] * gb[0] + gb[1] * gb[1] + gb[2] * gb[2] || 1, gl = Math.sqrt(gl2), u = gb[3], v = gb[4];
      let d = one(i, x, y, z, b, gl2, gl, u, v); for (let j = i - P.reach; j <= i + P.reach; j++) if (j !== i && j >= 0 && j < nb) { const dj = one(j, x, y, z, b, gl2, gl, u, v); if (dj < d) d = dj; }
      return d + (P.grit ? P.grit * (fbm(x * 3.1, y * 3.1, z * 3.1, seed, 2) - 0.5) * 2 : 0); };
    // colour: by how hard the bed is, each bed a shade of its own; across a boundary the two are blended over `blend`
    // metres, so the line between them is a line and not the mesh's cells
    const shade = (i) => { const hd = hardOf[i], m = Math.max(0, Math.min(1, (hd - 0.1) / 0.8)), j = 0.92 + 0.14 * tone[i]; return [0, 1, 2].map((c) => (P.colSoft[c] + (P.colHard[c] - P.colSoft[c]) * m) * j); };
    const SH = hardOf.map((_, i) => shade(i));
    const color = (x, y, z) => { const b = bed(x, y, z, gb), i = bedAt(b), gl = Math.hypot(gb[0], gb[1], gb[2]) || 1, t0 = B[i], t1 = B[i + 1], w = P.blend * gl;
      let c = SH[i]; const lo = (b - t0) / w, hi = (t1 - b) / w;
      if (lo < 1 && i > 0) { const a = 0.5 * (1 - lo); c = c.map((v, k) => v + (SH[i - 1][k] - v) * a * (lo < 0 ? 1 : 1)); }
      else if (hi < 1 && i < nb - 1) { const a = 0.5 * (1 - hi); c = c.map((v, k) => v + (SH[i + 1][k] - v) * a); }
      const n = 0.94 + 0.12 * fbm(x * 1.3, y * 1.3, z * 1.3, seed + 5, 2); return [c[0] * n, c[1] * n, c[2] * n]; };
    return { P, f, color, info, bed, block, B, hardOf, stat: { beds: nb, hard: hardOf.filter((h) => h > 0.5).length } };
  }

  // RELAX. The mesher puts one point in each cell it crosses, which steps every sharp lip into teeth a cell wide. Each
  // round, every point goes to the middle of its neighbours and is then put back on the surface (down the field's slope
  // by the field's value, twice). Then its facing, shade and colour are taken again where it now is (colour a little
  // inside the rock, so a point on a bed's edge takes that bed's colour and not the air's side's).
  function relax(m, f, color, rounds, h, nw) {
    const nv = m.pos.length / 3, I = m.idx, nbr = Array.from({ length: nv }, () => new Set()); for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2]; nbr[a].add(b).add(c); nbr[b].add(a).add(c); nbr[c].add(a).add(b); }
    const p = Float64Array.from(m.pos), e = h * 0.25, E = h * nw, gr = (x, y, z, e = h * 0.25) => [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)].map((v) => v / (2 * e));
    for (let r = 0; r < rounds; r++) { const np = new Float64Array(p.length);
      for (let i = 0; i < nv; i++) { let sx = 0, sy = 0, sz = 0, n = 0; for (const j of nbr[i]) { sx += p[j * 3]; sy += p[j * 3 + 1]; sz += p[j * 3 + 2]; n++; } if (!n) { np.set(p.subarray(i * 3, i * 3 + 3), i * 3); continue; }
        let x = sx / n, y = sy / n, z = sz / n; for (let k = 0; k < 2; k++) { const v = f(x, y, z), g = gr(x, y, z), g2 = g[0] * g[0] + g[1] * g[1] + g[2] * g[2]; if (g2 < 1e-8) break; const s = Math.max(-h, Math.min(h, v / Math.sqrt(g2))) / Math.sqrt(g2); x -= g[0] * s; y -= g[1] * s; z -= g[2] * s; }
        // never further than a cell from where the mesher put it
        const ox = m.pos[i * 3], oy = m.pos[i * 3 + 1], oz = m.pos[i * 3 + 2], dd = Math.hypot(x - ox, y - oy, z - oz); if (dd > h) { x = ox + (x - ox) * h / dd; y = oy + (y - oy) * h / dd; z = oz + (z - oz) * h / dd; }
        np[i * 3] = x; np[i * 3 + 1] = y; np[i * 3 + 2] = z; }
      p.set(np); }
    for (let i = 0; i < nv; i++) { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], g = gr(x, y, z, E), l = Math.hypot(g[0], g[1], g[2]) || 1, nx = g[0] / l, ny = g[1] / l, nz = g[2] / l;
      let occ = 0; for (const t of [0.02, 0.05, 0.1, 0.2]) occ += 1 - Math.max(0, Math.min(1, f(x + nx * t, y + ny * t, z + nz * t) / t));
      const tone = (1 - 0.2 * occ) * (0.92 + 0.12 * Math.max(0, ny)), c = color(x - nx * 0.4 * h, y - ny * 0.4 * h, z - nz * 0.4 * h);
      m.pos[i * 3] = x; m.pos[i * 3 + 1] = y; m.pos[i * 3 + 2] = z; m.nrm[i * 3] = nx; m.nrm[i * 3 + 1] = ny; m.nrm[i * 3 + 2] = nz; m.col[i * 3] = c[0] * tone; m.col[i * 3 + 1] = c[1] * tone; m.col[i * 3 + 2] = c[2] * tone; }
    return m; }

  // a scene for the rock bench (rocks.html): the cliff of beds, its floor, sand lying in the floor's furrows
  function scene(o) {
    const seed = o.seed || 1, S = Build(o.strata === true ? {} : o.strata, seed), P = S.P, t0 = Date.now(), fl = P.floor;
    const stage = { xmin: -P.W, xmax: P.W, zmin: -P.deep, zmax: P.front, Show: () => fl, dx: 0.08 };
    const cl = o.clampField ? 5 * P.h : 1e9, f = (x, y, z) => Math.max(-cl, Math.min(cl, Math.max(S.f(x, y, z), fl - 0.03 - y))), keep = (x, y, z) => y > fl - 0.02;
    const m = G.mesh(f, [-P.W, fl - 0.15, -P.deep, P.W, P.H + 1, P.front], P.h, S.color, keep);
    if (P.relax) relax(m, f, S.color, P.relax, P.h, P.nw);
    const out = { stage, meshes: [Object.assign({ name: 'strata' }, m)], boulders: { L: [], worst: () => 0, passes: 0 }, ymin: 0, ymax: P.H, look: [0, 0, 0.5], span: Math.hypot(2 * P.W, P.H, P.deep + P.front) / 2 };
    out.strata = Object.assign({ ms: Date.now() - t0, tris: m.idx.length / 3 }, S.stat); return out; }

  const api = { Build, scene };
  if (node) module.exports = api; else root.Strata = api;
})(typeof self !== 'undefined' ? self : this);
