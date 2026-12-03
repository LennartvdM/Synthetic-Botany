// A tree or two to hang leaves on. Not a page of the sketchbook: a bench for the foliage work.
(function () {
  const { tree } = Trees7, mesh = Fantastic.mesh;
  const level = Object.assign((x, y, z) => y, { level: true });
  const q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
  const seed = q && q.get('seed') ? +q.get('seed') : 1;
  // sprout dials off the query, so the wood can be swept from the harness the way the foliage already is
  const w = {};
  for (const k of ['share', 'fall', 'reach', 'twig', 'tall', 'strands', 'every', 'spread', 'kink', 'up', 'first', 'wander'])
    if (q && q.get(k) !== null) w[k] = +q.get(k);
  // ...and the dials of the growing itself (how the strands lie once the lines are given), which sprout does
  // not set: `g_twist=2` and so on. These are the trunk's.
  const g = {};
  for (const k of ['twist', 'wind', 'fill', 'taut', 'stiff', 'swell', 'hug', 'kink', 'weave', 'snake', 'collar', 'flare', 'tip', 'sinew'])
    if (q && q.get('g_' + k) !== null) g[k] = +q.get('g_' + k);
  if (q && q.get('g_mixed') !== null) g.mixed = !!+q.get('g_mixed');
  for (const k of ['foot', 'roots', 'feet', 'uneven', 'bout', 'set', 'range', 'lengths', 'dome', 'domeR', 'domeH', 'wide', 'high', 'sag', 'plumb', 'taper', 'perch', 'whorl', 'tier', 'take', 'age', 'helix', 'helixF']) if (q && q.get(k) !== null) w[k] = +q.get(k);
  // `habit`: A KIND OF TRUNK. Four ways for the wood to carry itself, each only settings the wood already had,
  // laid under whatever the query gives. They are described by what they do to the wood, nothing more:
  //   stout      a broad foot and a short heavy trunk, wound hard, parting low into few thick limbs
  //   pole       a slender trunk that goes up a long way before it parts, its limbs steep and held in
  //   spreading  a short trunk parting early into long limbs that run out nearly level, wider than tall
  //   forked     no leader: the trunk divides into two or three near-equal stems, and they again
  const HABITS = {
    stout: { w: { foot: 0.27, tall: 0.75, first: 0.3, share: 0.42, up: 0.3, spread: 1.35, strands: 44, every: 0.09, range: 0.6, domeR: 0.95, domeH: 1.6 }, g: { twist: 3 } },
    pole: { w: { foot: 0.16, tall: 1.5, first: 0.6, share: 0.25, up: 0.85, spread: 0.8, strands: 30, domeR: 0.6, domeH: 2.0 }, g: { twist: 1 } },
    spreading: { w: { foot: 0.21, tall: 0.6, first: 0.25, share: 0.38, up: 0.08, spread: 1.5, reach: 1.7, lengths: 1, wide: 1.35, domeR: 1.5, domeH: 1.45 }, g: { twist: 1.5 } },
    // for dry ground: what stores water is thick and what loses it is little. A swollen foot, a trunk barely
    // taller than it is wide, and a few short limbs that stop almost as soon as they start.
    stub: { w: { foot: 0.3, tall: 0.75, first: 0.6, share: 0.4, up: 0.5, spread: 1.1, strands: 26, every: 0.12, reach: 0.5, twig: 0.3, range: 0.4, lengths: 0.6, roots: 0.25, feet: 5, perch: 0.7, taper: 0.1, domeR: 0.65, domeH: 1.3 }, g: { twist: 2.5 } },
    // for cold: snow must slide off and the sun is low. One straight leader the whole height; many slight side
    // shoots from near the ground to the top, leaving it pointed a little downward; each would run long, and is
    // stopped by a narrow tall dome, so the low ones are the long ones.
    spire: { w: { foot: 0.16, tall: 1.8, first: 0.1, share: 0.1, up: 0, sag: 1.4, plumb: 2, spread: 1.45, strands: 48, every: 0.035, range: 2.5, reach: 1.0, twig: 0.55, fall: 0.6, lengths: 0.4, kink: 0.3, wander: 0.2, roots: 0.3, feet: 5, domeR: 0.62, domeH: 2.15, high: 2.0 }, g: { twist: 1 } },
    // WHORLED: one upright leader giving off its branches in rings, the lower rings older and longer, all of
    // them borne down. Made as an attempt at a tree for cold, which it is not; kept because, with the `shelves`
    // canopy, it is a good tree of its own.
    whorled: { w: { foot: 0.17, tall: 1.85, first: 0.1, whorl: 5, tier: 0.15, take: 0.045, age: 0.9, up: 0, sag: 1.1, plumb: 2.5, spread: 1.4, strands: 56, every: 0.05, range: 1.5, reach: 0.9, twig: 0.35, fall: 0.6, lengths: 0.3, kink: 0.25, wander: 0.15, roots: 0.3, feet: 5, domeR: 0.75, domeH: 2.15, high: 2.0 }, g: { twist: 0.8 } },
    // MAST: a straight leader the whole height, a few short limbs only at the top. A pole to hang skirts on.
    mast: { w: { foot: 0.07, tall: 1.9, first: 0.85, share: 0.2, up: 0.6, plumb: 2.5, spread: 0.9, strands: 18, every: 0.12, reach: 0.4, twig: 0.3, range: 0.5, lengths: 0.3, kink: 0.2, wander: 0.1, roots: 0.06, feet: 4, taper: 0.8, domeR: 0.4, domeH: 2.1, high: 2.0, helix: 2.0, helixF: 0.9 }, g: { twist: 0.8 }, t: { tube: 1, ridges: 3, ridge: 0.6, wob: 0.2, flare: 0.5, slim: 1.3, cut: 0.16 } },
    // FORK: a mast that gives off one smaller leader about halfway. A third of what the trunk carries leaves at its first
    // fork (`share` 0.3, no ranks), and runs shorter for being lighter (`fall` 0.7); nothing forks again (`every` far longer
    // than the tree). With no corners
    // (`kink` 0) both halves are steered only by being drawn upright, the one that left by `up`, the one that went on by
    // `plumb` and a little of `up`: they lean apart at the fork and come back upward, standing a little apart.
    fork: { w: { foot: 0.085, tall: 1.9, first: 0.42, share: 0.3, range: 0, up: 2.6, plumb: 2.2, spread: 1.6, strands: 24, every: 6, reach: 1.45, twig: 0.12, fall: 0.7, kink: 0, wander: 0.08, roots: 0.06, feet: 4, taper: 0.8, dome: 0, wide: 0.95, high: 2.0 }, g: { twist: 0.8 }, t: { tube: 1, ridges: 3, ridge: 0.6, wob: 0.2, flare: 0.5, slim: 1.3, cut: 0.16, fork: 1, leadcut: 0.26 } },
    forked: { w: { foot: 0.2, tall: 1.0, first: 0.3, share: 0.5, up: 0.55, spread: 0.9, strands: 36, every: 0.14, range: 0, domeR: 0.9 }, g: { twist: 0.8 } } };
  const habit = q && q.get('habit');
  if (habit) { if (!HABITS[habit]) throw new Error('foliage bench: no such habit: ' + habit + ' (' + Object.keys(HABITS).join(', ') + ')');
    for (const k in HABITS[habit].w) if (w[k] === undefined) w[k] = HABITS[habit].w[k]; for (const k in HABITS[habit].g) if (g[k] === undefined) g[k] = HABITS[habit].g[k]; }
  // `company`: how close the tree's neighbours stand, 0 alone to 1 in a close stand. The foliage reads the
  // same number off the query. Here it is the wood's share of it: in a stand the trunk forks higher, its
  // limbs go up more than out, and they spread less. (The wood is grown inside a box of fixed height, so a
  // crowded tree is not taller here; it is the same height with more of it trunk. Height is the scene's.)
  const company = q && q.get('company') !== null ? +q.get('company') : 0.35;
  if (w.first === undefined) w.first = 0.25 + 0.3 * company;
  if (w.up === undefined) w.up = 0.4 + 0.25 * company;
  if (w.spread === undefined) w.spread = 1.3 - 0.3 * company;
  // THIS BENCH'S WOOD: forks drawn over a range of sizes (`range`), on more and finer strands so that there
  // are sizes to draw, closer together, the small ones short and the large ones long, and the trunk's bundle
  // wound two turns about its line. `range=0&strands=18&every=0.1&fall=0.5&twig=0.22&reach=1.15&g_twist=0.5`
  // (with `lengths=0&dome=0` besides) gives back the wood every sheet before this was drawn on. Nothing outside this bench is changed.
  for (const [k, v] of [['range', 1], ['strands', 40], ['every', 0.06], ['fall', 0.6], ['twig', 0.1], ['reach', 1.3], ['lengths', 1.5], ['dome', 1]]) if (w[k] === undefined) w[k] = v;
  if (g.twist === undefined) g.twist = 2;
  // ...and company presses on the dome: the room a tree's neighbours leave it is narrower the closer they
  // stand. Unchanged at this bench's own default (0.35), wider alone, a little over half as wide at 1.
  if (w.domeR === undefined) w.domeR = 1.05 * Math.max(0.5, 1 - 0.7 * (company - 0.35));
  // THE GROUND THE TREE STANDS ON: `ground=slope` and so on. A ground is the place, not an organism: a function
  // of a point that is how far outside the ground it is, made here of tilted planes and faceted stones. These
  // are the sites of sketchbook page 11, where trees were first grown on ground that is not level; the tree's
  // shoots keep off the rock and its roots are walked over the surface (see trees.js).
  const Hy = Math.hypot, un = (a) => { const l = Hy(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const rngG = (sd) => { let a = (sd * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const under = (n, at) => { const u = un(n), d = u[0] * at[0] + u[1] * at[1] + u[2] * at[2]; return (x, y, z) => u[0] * x + u[1] * y + u[2] * z - d; };
  const rock = (c, R, sd, squash = [1, 1, 1]) => { const r = rngG(sd), P = []; for (let i = 0; i < 12; i++) { const y = 1 - 2 * (i + 0.5) / 12, rad = Math.sqrt(1 - y * y), a = i * 2.39996 + 6.28 * r(), u = un([rad * Math.cos(a) + 0.5 * (r() - 0.5), y + 0.5 * (r() - 0.5), rad * Math.sin(a) + 0.5 * (r() - 0.5)]); P.push([u[0] / squash[0], u[1] / squash[1], u[2] / squash[2], R * (0.72 + 0.28 * r())]); }
    return (x, y, z) => { let d = -9; for (const p of P) d = Math.max(d, (p[0] * (x - c[0]) + p[1] * (y - c[1]) + p[2] * (z - c[2]) - p[3]) / Hy(p[0], p[1], p[2])); return d; }; };
  const both = (a, b) => (x, y, z) => Math.max(a(x, y, z), b(x, y, z)), all = (...fs) => (x, y, z) => { let d = 9; for (const f of fs) d = Math.min(d, f(x, y, z)); return d; };
  const cut = (a, b) => (x, y, z) => Math.max(a(x, y, z), -b(x, y, z));
  const groove = (a, b, R) => (x, y, z) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [x - a[0], y - a[1], z - a[2]], t = Math.max(0, Math.min(1, (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]))); return Hy(v[0] - d[0] * t, v[1] - d[1] * t, v[2] - d[2] * t) - R; };
  const bowl = (c, R, squash = [1, 1, 1]) => (x, y, z) => Hy((x - c[0]) / squash[0], (y - c[1]) / squash[1], (z - c[2]) / squash[2]) - R;
  // name: [the ground, where on it the tree stands, anything the growing needs told]
  const GROUNDS = {
    level: [level, [0, 0]],
    slope: [all(under([0.38, 1, 0.1], [0, 0.42, 0]), rock([0.42, 0.3, 0.3], 0.24, 3), rock([-0.5, 0.62, -0.35], 0.2, 5)), [0, 0]],
    cliff: [all(both(under([0, 1, 0.05], [0, 0.62, 0]), under([1, 0.18, 0], [0.14, 0.3, 0])), under([-0.08, 1, 0], [0, 0.07, 0]), rock([0.55, 0.1, -0.4], 0.2, 7)), [-0.04, 0.02]],
    boulder: [all(under([0.05, 1, -0.05], [0, 0.1, 0]), rock([0, 0.32, 0], 0.4, 11, [1.1, 0.85, 1])), [0.03, 0.02]],
    cleft: [all(under([0, 1, 0.06], [0, 0.08, 0]), rock([-0.5, 0.3, 0.02], 0.36, 13, [1, 1.1, 1.2]), rock([0.5, 0.28, -0.04], 0.36, 17, [1, 1.05, 1.2])), [0, 0]],
    bank: [cut(all(under([0.1, 1, 0.3], [0, 0.46, 0]), rock([0.55, 0.12, -0.5], 0.18, 19)), bowl([0.2, 0.18, 0.34], 0.52, [1, 0.75, 1])), [-0.1, -0.06]],
    stone: [(() => { const soil = under([0.03, 1, 0.02], [0, 0.3, 0]), st = rock([0.33, 0.4, -0.12], 0.31, 29, [1.2, 0.85, 1]), gg = all(soil, st); gg.soft = (x, y, z) => (st(x, y, z) < 0.05 ? 0 : 1); return gg; })(), [-0.18, 0.12], { bury: 2.1 }],
    cracked: [cut(all(under([0.05, 1, 0.04], [0, 0.34, 0]), rock([0.6, 0.18, 0.5], 0.22, 23)), all(groove([-0.95, 0.335, -0.3], [0.85, 0.30, 0.2], 0.036), groove([-0.25, 0.335, -0.9], [0.2, 0.315, 0.85], 0.027), groove([0.1, 0.33, -0.1], [0.75, 0.33, -0.75], 0.031))), [-0.2, 0.2]] };
  const gname = (q && q.get('ground')) || 'level', GR = GROUNDS[gname];
  if (!GR) throw new Error('foliage bench: no such ground: ' + gname + ' (' + Object.keys(GROUNDS).join(', ') + ')');
  const S = [['foliage s' + seed + (gname === 'level' ? '' : ' ' + gname), tree(Object.assign({ seed }, Trees.sprout(Object.assign({ share: 0.35, seed, ground: GR[0], site: GR[1] }, w)), g, GR[2] || {}))]];
  // `tube`: THE PINES' CHEAT FOR WOOD, as the skirts are their cheat for leaves. A slim stem wound out of
  // strands frays: its strands are about one cell of the mesh across, and winding them parts them into ribbons.
  // So for a stem that is only a pole the bundle is read for its line and nothing else (the middle of the
  // trunk's strands, height by height, following the leader and not the limbs) and the stem is drawn as one
  // tapering tube round that line: ridges running round it in a slow spiral (`t_spin` turns up the height),
  // standing proud toward the foot as buttresses, a few knots, the foot flared. The limbs are dropped; the
  // skirts hide where they would be. Put in by hand, so it is a cheat, and only the pines use it.
  const T = Object.assign({ tube: 0, ridges: 4, spin: 1.5, ridge: 0.4, flare: 0.8, knots: 7, taper: 0.97, wob: 0.15, slim: 0.9, cut: 0, fork: 0, crotch: 0.6, leadcut: 0 }, (habit && HABITS[habit].t) || {});
  for (const k of ['tube', 'ridges', 'spin', 'ridge', 'flare', 'knots', 'taper', 'wob', 'slim', 'cut', 'fork', 'crotch', 'leadcut']) if (q && q.get('t_' + k) !== null) T[k] = +q.get('t_' + k);
  // `t_fork`: THE TUBE, BRANCHED. The same cheat, for wood that the habit has made divide: the strands are sorted by the limb
  // they end on, one line read off each sort height by height, and where those lines part (more than `crotch` of the trunk's
  // girth apart and widening) the trunk ends and each goes on as a leader of its own. The tubes round the lines are joined by a
  // smooth minimum, so the crotch is one surface, not tubes crossing. Handed on as `t.axes` (axes[0] is the trunk and the leader
  // that went on; `t.axis` is that same line), so the canopy can hang a crown on each.
  if (T.tube && T.fork) forkTube();
  function forkTube() {
    const f0 = S[0][1], t = f0.tree, R0 = f0.recipe ? f0.recipe.trunk[0][3] : 0.08, gr = GR[0].level ? null : GR[0], TAU = 2 * Math.PI, rt = rngG(seed * 31 + 7);
    const cnt = {}; for (const s of t.strands) if (!s.loop) cnt[s.limb] = (cnt[s.limb] || 0) + 1;
    const nS = Object.values(cnt).reduce((a, b) => a + b, 0), gid = Object.keys(cnt).map(Number).filter((l) => cnt[l] >= 0.2 * nS).sort((a, b) => a - b);   // (the trunk's own, -1, first)
    const pts = gid.map(() => []), all = []; for (const s of t.strands) if (!s.loop) { const g = gid.indexOf(s.limb); for (let i = s.root; i < s.K; i++) { const p = [s.X[i * 3], s.X[i * 3 + 1], s.X[i * 3 + 2], s.rho[i] * s.rho[i]]; all.push(p); if (g >= 0) pts[g].push(p); } }
    let foot = 9; for (const p of all) if (Math.hypot(p[0] - GR[1][0], p[2] - GR[1][1]) < 0.15) foot = Math.min(foot, p[1]);
    const read = (P) => { const L = []; let c = [GR[1][0], GR[1][1]];
      for (let h = foot; h < 2.2; h += 0.03) { let x = 0, z = 0, m = 0; const near = Math.max(0.08, 2.5 * R0 * (1 - 0.6 * (h - foot)));
        for (const p of P) if (Math.abs(p[1] - h) < 0.025 && Math.hypot(p[0] - c[0], p[2] - c[1]) < near) { x += p[0] * p[3]; z += p[2] * p[3]; m += p[3]; }
        if (!m) { if (L.some(Boolean)) break; L.push(null); continue; } c = [x / m, z / m]; L.push([c[0], h, c[1]]); } return L; };   // (a sort whose strands start higher holds no place below them)
    const lines = pts.map(read), trunkAll = read(all);
    // where the sorts part: the lowest height above which the two lines stay more than `crotch` of the trunk's girth apart
    const n = Math.min(...lines.map((l) => l.length)); let iF = n - 1;
    if (lines.length > 1) for (let i = n - 1; i >= 0; i--) { const a = lines[0][i], b = lines[1][i]; if (!a || !b || Math.hypot(a[0] - b[0], a[2] - b[2]) < T.crotch * 2 * R0) { iF = i; break; } }
    const trunk = trunkAll.slice(0, iF + 1);
    let gy = 1.5; while (gy > -0.5 && GR[0](trunk[0][0], gy, trunk[0][2]) > 0) gy -= 0.005;
    for (let h = trunk[0][1] - 0.03; h > gy - 0.06; h -= 0.03) trunk.unshift([trunk[0][0], h, trunk[0][2]]);
    foot = gy; const C = trunk[trunk.length - 1];
    const ease = (L, fixed) => { for (let pass = 0; pass < 4; pass++) for (let i = fixed; i < L.length - 1; i++) for (const k of [0, 2]) L[i][k] = (L[i - 1][k] + 2 * L[i][k] + L[i + 1][k]) / 4; return L; };
    ease(trunk, 1);
    // each leader: from the crotch on along its own sort's line (a few steps eased in, so it leaves the crotch smoothly)
    const leads = lines.map((l) => ease([C.slice()].concat(l.slice(iF + 2).map((p) => p.slice())), 1));
    const top = Math.max(...leads.map((l) => l[l.length - 1][1])), span = top - foot || 1, ph = TAU * rt(), ph2 = TAU * rt();
    const Rt = (h) => { const u = Math.max(0, (h - foot) / span); return Math.max(0.012, R0 * Math.pow(Math.max(0, 1 - T.taper * u), T.slim)) * (1 + T.wob * Math.sin(7 * u + ph2) * Math.sin(3.1 * u + ph)) * (1 + T.flare * Math.exp(-Math.max(0, h - foot) / 0.12)); };
    const RF = Rt(C[1]);
    // a leader's girth: its sort's share of the trunk's at the crotch (the pipes' rule: sections add), tapering along its own length to a point
    const tubes = [{ L: trunk, rad: (h, v) => Rt(h) }].concat(leads.map((l, g) => { const sh = cnt[gid[g]] / gid.reduce((a, q) => a + cnt[q], 0), r0 = RF * Math.sqrt(sh) * 1.12, ltop = l[l.length - 1][1];
      const lc = T.leadcut || T.cut; return { L: lc ? l.filter((p, i) => i < 2 || p[1] <= ltop - lc) : l, r0, rad: (h, v) => Math.max(0.012, r0 * Math.pow(Math.max(0, 1 - T.taper * v), T.slim)) }; }));
    for (const tb of tubes) { tb.acc = [0]; for (let i = 1; i < tb.L.length; i++) tb.acc.push(tb.acc[i - 1] + Hy(tb.L[i][0] - tb.L[i - 1][0], tb.L[i][1] - tb.L[i - 1][1], tb.L[i][2] - tb.L[i - 1][2])); tb.len = tb.acc[tb.acc.length - 1] || 1;
      tb.lo = [9, 9, 9]; tb.hi = [-9, -9, -9]; for (const p of tb.L) for (let k = 0; k < 3; k++) { tb.lo[k] = Math.min(tb.lo[k], p[k]); tb.hi[k] = Math.max(tb.hi[k], p[k]); } }
    const knots = []; for (let i = 0; i < T.knots; i++) { const u = 0.22 + 0.65 * rt(), j = Math.min(trunk.length - 1, Math.round(u * (trunk.length - 1))), a = TAU * rt(), R = Rt(trunk[j][1]); knots.push([trunk[j][0] + Math.cos(a) * R * 0.9, trunk[j][1], trunk[j][2] + Math.sin(a) * R * 0.9, R * (0.22 + 0.18 * rt())]); }
    const kF = T.crotch * RF;   // (how far round the crotch the surfaces are blended)
    const one = (tb, x, y, z) => { const out = Math.max(tb.lo[0] - x, x - tb.hi[0], tb.lo[2] - z, z - tb.hi[2], tb.lo[1] - 0.1 - y, y - tb.hi[1] - 0.05); if (out > 0.3) return out;
      let best = 9, bq = null, bv = 0; for (let i = 0; i < tb.L.length - 1; i++) { const a = tb.L[i], b = tb.L[i + 1], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [x - a[0], y - a[1], z - a[2]], s = Math.max(0, Math.min(1, (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1)));
        const e = Hy(v[0] - d[0] * s, v[1] - d[1] * s, v[2] - d[2] * s); if (e < best) { best = e; bq = [a[0] + d[0] * s, a[1] + d[1] * s, a[2] + d[2] * s]; bv = (tb.acc[i] + s * (tb.acc[i + 1] - tb.acc[i])) / tb.len; } }
      const u = Math.max(0, (bq[1] - foot) / span), th = Math.atan2(z - bq[2], x - bq[0]), R = tb.rad(bq[1], bv);
      const amp = (T.ridge + 0.6 * T.flare * Math.exp(-Math.max(0, bq[1] - foot) / 0.15)) * (0.75 + 0.25 * Math.sin(2 * th + 4 * u + ph));
      return best - R * (1 + amp * (Math.pow(0.5 + 0.5 * Math.cos(T.ridges * th + TAU * T.spin * u + ph), 1.5) - 0.35)); };
    const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
    const wood = (x, y, z) => { let d = one(tubes[0], x, y, z); for (let i = 1; i < tubes.length; i++) d = smin(d, one(tubes[i], x, y, z), kF);
      for (const k of knots) { const kd = Hy(x - k[0], (y - k[1]) * 0.6, z - k[2]) - k[3], hh = Math.max(0, Math.min(1, 0.5 + 0.5 * (kd - d) / 0.02)); d = d * hh + kd * (1 - hh) - 0.02 * hh * (1 - hh); }
      return d; };
    const F = gr ? (x, y, z) => Math.min(wood(x, y, z), gr(x, y, z)) : wood;
    const A0 = trunk.concat(leads[0].slice(1)).map((p) => p.slice());
    const mid = A0[Math.floor(A0.length / 2)], Lb = f0.layerAt(mid[0], mid[1], mid[2]);   // (the bark's layer, read where the proto reads it: halfway up the leader's whole line)
    Object.assign(F, f0, { layerAt: (x, y, z) => (gr && gr(x, y, z) < wood(x, y, z) ? 5 : Lb) });
    t.axis = A0;   // (the leader: the trunk and the half that went on)
    t.axes = [{ line: A0, r0: Rt(foot), parent: -1, at: 0 }].concat(leads.slice(1).map((l, g) => ({ line: l.map((p) => p.slice()), r0: tubes[g + 2].r0, parent: 0, at: trunk.length - 1 })));
    t.forkAt = trunk.length - 1;
    S[0][1] = F; }
  if (T.tube && !T.fork) {
    const f0 = S[0][1], t = f0.tree, R0 = f0.recipe ? f0.recipe.trunk[0][3] : 0.08, gr = GR[0].level ? null : GR[0], TAU = 2 * Math.PI, rt = rngG(seed * 31 + 7);
    const pts = []; for (const s of t.strands) if (!s.loop) for (let i = s.root; i < s.K; i++) pts.push([s.X[i * 3], s.X[i * 3 + 1], s.X[i * 3 + 2], s.rho[i] * s.rho[i]]);
    let foot = 9; for (const p of pts) if (Math.hypot(p[0] - GR[1][0], p[2] - GR[1][1]) < 0.15) foot = Math.min(foot, p[1]);
    const line = []; let c = [GR[1][0], GR[1][1]];
    for (let h = foot; h < 2.2; h += 0.03) { let x = 0, z = 0, m = 0; const near = Math.max(0.06, 2.5 * R0 * (1 - 0.6 * (h - foot)));
      for (const p of pts) if (Math.abs(p[1] - h) < 0.025 && Math.hypot(p[0] - c[0], p[2] - c[1]) < near) { x += p[0] * p[3]; z += p[2] * p[3]; m += p[3]; }
      if (!m) break; c = [x / m, z / m]; line.push([c[0], h, c[1]]); }
    // (the line is read off the wood above its roots; it is carried on down to the ground, so the foot stands in it)
    let gy = 1.5; while (gy > -0.5 && GR[0](line[0][0], gy, line[0][2]) > 0) gy -= 0.005;
    for (let h = line[0][1] - 0.03; h > gy - 0.06; h -= 0.03) line.unshift([line[0][0], h, line[0][2]]);
    foot = gy;
    for (let pass = 0; pass < 3; pass++) for (let i = 1; i < line.length - 1; i++) for (const k of [0, 2]) line[i][k] = (line[i - 1][k] + 2 * line[i][k] + line[i + 1][k]) / 4;
    const top = line[line.length - 1][1], span = top - foot || 1, ph = TAU * rt(), ph2 = TAU * rt();
    const rad = (h) => { const u = Math.max(0, (h - foot) / span); return Math.max(0.012, R0 * Math.pow(Math.max(0, 1 - T.taper * u), T.slim))   /* (never thinner than the mesh can hold) */ * (1 + T.wob * Math.sin(7 * u + ph2) * Math.sin(3.1 * u + ph)) * (1 + T.flare * Math.exp(-Math.max(0, h - foot) / 0.12)); };
    // (`cut`: the wood is drawn only to this far below the line's top: a leader is hidden in its foliage, and where the foliage
    // is painted, a drawn leader would show through it. The crown still hangs on the whole line.)
    const wl = T.cut ? line.filter((p) => p[1] <= top - T.cut) : line, wtop = wl[wl.length - 1][1];
    const knots = []; for (let i = 0; i < T.knots; i++) { const u = 0.22 + 0.65 * rt(), j = Math.min(line.length - 1, Math.round(u * (line.length - 1))), a = TAU * rt(), R = rad(line[j][1]); knots.push([line[j][0] + Math.cos(a) * R * 0.9, line[j][1], line[j][2] + Math.sin(a) * R * 0.9, R * (0.22 + 0.18 * rt())]); }
    const lo = [9, 9], hi = [-9, -9]; for (const p of line) { lo[0] = Math.min(lo[0], p[0]); lo[1] = Math.min(lo[1], p[2]); hi[0] = Math.max(hi[0], p[0]); hi[1] = Math.max(hi[1], p[2]); }
    const wood = (x, y, z) => {
      const out = Math.max(lo[0] - x, x - hi[0], lo[1] - z, z - hi[1], foot - 0.1 - y, y - wtop - 0.05); if (out > 0.35) return out;
      let best = 9, bq = null; for (let i = 0; i < wl.length - 1; i++) { const a = wl[i], b = wl[i + 1], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [x - a[0], y - a[1], z - a[2]], s = Math.max(0, Math.min(1, (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2])));
        const e = Hy(v[0] - d[0] * s, v[1] - d[1] * s, v[2] - d[2] * s); if (e < best) { best = e; bq = [a[0] + d[0] * s, a[1] + d[1] * s, a[2] + d[2] * s]; } }
      const u = Math.max(0, (bq[1] - foot) / span), th = Math.atan2(z - bq[2], x - bq[0]), R = rad(bq[1]);
      const amp = (T.ridge + 0.6 * T.flare * Math.exp(-Math.max(0, bq[1] - foot) / 0.15)) * (0.75 + 0.25 * Math.sin(2 * th + 4 * u + ph));
      let d = best - R * (1 + amp * (Math.pow(0.5 + 0.5 * Math.cos(T.ridges * th + TAU * T.spin * u + ph), 1.5) - 0.35));
      for (const k of knots) { const kd = Hy(x - k[0], (y - k[1]) * 0.6, z - k[2]) - k[3], hh = Math.max(0, Math.min(1, 0.5 + 0.5 * (kd - d) / 0.02)); d = d * hh + kd * (1 - hh) - 0.02 * hh * (1 - hh); }
      return d; };
    const F = gr ? (x, y, z) => Math.min(wood(x, y, z), gr(x, y, z)) : wood;
    const mid = line[Math.floor(line.length / 2)], L = f0.layerAt(mid[0], mid[1], mid[2]);   // (the bark's own layer, read off the grown stem)
    Object.assign(F, f0, { layerAt: (x, y, z) => (gr && gr(x, y, z) < wood(x, y, z) ? 5 : L) });
    t.axis = line.map((p) => p.slice());   // (the skirts are hung on this same line, so crown and stem cannot part)
    S[0][1] = F; }
  window.Fantastic = { fields: S.map((s) => s[1]), names: S.map((s) => s[0]), orbs: S.map((s) => s[1].orb), counts: S.map((s) => s[1].count),
    build: (i) => { const g = mesh(S[i][1], S[i][0], 0.011, 2.05), n = g.pos.length / 3; g.layer = new Uint8Array(n);
      for (let k = 0; k < n; k++) g.layer[k] = S[i][1].layerAt(g.pos[k * 3] - g.nrm[k * 3] * 0.004, g.pos[k * 3 + 1] - g.nrm[k * 3 + 1] * 0.004, g.pos[k * 3 + 2] - g.nrm[k * 3 + 2] * 0.004); return g; },
    mesh, kit: Fantastic.kit };
  window.__grown = S.map((s) => s[1].tree);
  window.__made = S.map((s) => (s[1].recipe && s[1].recipe.made) || null);
  window.__R0 = S.map((s) => s[1].recipe ? s[1].recipe.trunk[0][3] : 0.2);
})();
