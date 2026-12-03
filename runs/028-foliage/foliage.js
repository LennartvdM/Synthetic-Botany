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
  const T = Object.assign({ tube: 0, ridges: 4, spin: 1.5, ridge: 0.4, flare: 0.8, knots: 7, taper: 0.97, wob: 0.15, slim: 0.9, cut: 0, grown: 0 }, (habit && HABITS[habit].t) || {});
  for (const k of ['tube', 'ridges', 'spin', 'ridge', 'flare', 'knots', 'taper', 'wob', 'slim', 'cut', 'grown']) if (q && q.get('t_' + k) !== null) T[k] = +q.get('t_' + k);
  if (T.tube) {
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
    // `grown`: THE MAST'S OWN TUBE, ON MORE OF THE WOOD (0: the leader only, the proto's way; n: every limb down to n forks from the
    // trunk). Where the mast's wood has been grown to fork (its sprout dials, from the query), each limb's line is read off the
    // grown strands as the leader's is: every point of the sprout's line pulled to the strand-weighted middle of the wood within
    // reach of it (and not eased after: the elbows are the wood's). Each is drawn with the stem's own skin: its girth the stem's `rad()` where it leaves, times the
    // share of the strands it carries, thinning toward its end; the same ridges in the same spiral, the same wobble. Joined to
    // what it leaves by a smooth minimum, so a crotch is one surface. Handed on as `t.axes` ({ line, r0, parent, at }; [0] is
    // the leader, the same line as `t.axis`).
    let wood2 = wood, axes = null;
    if (T.grown && f0.recipe && f0.recipe.limbs) {
      const rec = f0.recipe, nS = rec.strands || 1, near = (Lp, p) => { let b = 0, bd = 9; Lp.forEach((q, i) => { const d = Hy(q[0] - p[0], q[1] - p[1], q[2] - p[2]); if (d < bd) { bd = d; b = i; } }); return b; };
      const onWood = (p) => { let x = 0, y = 0, z = 0, m = 0; for (const q of pts) { const d = Hy(q[0] - p[0], q[1] - p[1], q[2] - p[2]); if (d < 0.05) { const wq = q[3] * (1 - d / 0.05); x += q[0] * wq; y += q[1] * wq; z += q[2] * wq; m += wq; } } return m ? [x / m, y / m, z / m] : p.slice(); };
      axes = [{ line: line.map((p) => p.slice()), r0: rad(line[0][1]), parent: -1, at: 0, R: (i) => rad(line[i][1]) }];
      const walk = (Ls, par, depth) => { for (const l of Ls) { if (!l.path || l.path.length < 2) continue; const P = axes[par], at = near(P.line, l.from);
        const ln = [P.line[at].slice()].concat(l.path.map(onWood));
        const r0 = Math.min(0.85 * P.R(at), Math.max(0.016, rad(ln[0][1]) * Math.sqrt(l.count / nS) / Math.sqrt(0.5))), n = ln.length;
        axes.push({ line: ln, r0, parent: par, at, R: (i) => Math.max(0.016, r0 * (1 - 0.55 * i / Math.max(1, n - 1))) }); if (depth < T.grown) walk(l.limbs || [], axes.length - 1, depth + 1); } };
      walk(rec.limbs, 0, 1);
      const segs = axes.slice(1).map((a) => { const lo2 = [9, 9, 9], hi2 = [-9, -9, -9]; for (const p of a.line) for (let e = 0; e < 3; e++) { lo2[e] = Math.min(lo2[e], p[e]); hi2[e] = Math.max(hi2[e], p[e]); } return { a, lo2, hi2 }; });
      // (the stem's skin on a limb: the same ridge formula as `wood` above, by the height of the nearest point on the limb's own line)
      const limbD = (x, y, z) => { let dm = 9; for (const { a, lo2, hi2 } of segs) { const ob = Math.max(lo2[0] - x, x - hi2[0], lo2[1] - y, y - hi2[1], lo2[2] - z, z - hi2[2]) - 1.6 * a.r0; if (ob > 0.05) { dm = Math.min(dm, ob); continue; }
        const Ln = a.line; let best = 9, bq = null, bR = 0; for (let i = 0; i < Ln.length - 1; i++) { const p = Ln[i], q = Ln[i + 1], d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [x - p[0], y - p[1], z - p[2]], s = Math.max(0, Math.min(1, (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1)));
          const e = Hy(v[0] - d[0] * s, v[1] - d[1] * s, v[2] - d[2] * s), Ri = a.R(i) + (a.R(i + 1) - a.R(i)) * s; if (e - Ri < best - bR || !bq) { best = e; bR = Ri; bq = [p[0] + d[0] * s, p[1] + d[1] * s, p[2] + d[2] * s]; } }
        const u = Math.max(0, (bq[1] - foot) / span), th = Math.atan2(z - bq[2], x - bq[0]), R = bR * (1 + T.wob * Math.sin(7 * u + ph2) * Math.sin(3.1 * u + ph));
        const amp = T.ridge * (0.75 + 0.25 * Math.sin(2 * th + 4 * u + ph));
        dm = Math.min(dm, best - R * (1 + amp * (Math.pow(0.5 + 0.5 * Math.cos(T.ridges * th + TAU * T.spin * u + ph), 1.5) - 0.35))); } return dm; };
      const kS = 0.03; wood2 = (x, y, z) => { const a = wood(x, y, z), b = limbD(x, y, z), h = Math.max(0, kS - Math.abs(a - b)) / kS; return Math.min(a, b) - h * h * kS * 0.25; };   // (fused where a limb leaves)
    }
    const F = gr ? (x, y, z) => Math.min(wood2(x, y, z), gr(x, y, z)) : wood2;
    const mid = line[Math.floor(line.length / 2)], L = f0.layerAt(mid[0], mid[1], mid[2]);   // (the bark's own layer, read off the grown stem)
    Object.assign(F, f0, { layerAt: (x, y, z) => (gr && gr(x, y, z) < wood2(x, y, z) ? 5 : L) });
    t.axis = line.map((p) => p.slice());   // (the skirts are hung on this same line, so crown and stem cannot part)
    if (axes) t.axes = axes.map((a) => ({ line: a.line, r0: a.r0, parent: a.parent, at: a.at }));   // (axes[0] is the leader, the same line as t.axis)
    S[0][1] = F; }
  window.Fantastic = { fields: S.map((s) => s[1]), names: S.map((s) => s[0]), orbs: S.map((s) => s[1].orb), counts: S.map((s) => s[1].count),
    build: (i) => { const g = mesh(S[i][1], S[i][0], 0.011, 2.05), n = g.pos.length / 3; g.layer = new Uint8Array(n);
      for (let k = 0; k < n; k++) g.layer[k] = S[i][1].layerAt(g.pos[k * 3] - g.nrm[k * 3] * 0.004, g.pos[k * 3 + 1] - g.nrm[k * 3 + 1] * 0.004, g.pos[k * 3 + 2] - g.nrm[k * 3 + 2] * 0.004); return g; },
    mesh, kit: Fantastic.kit };
  window.__grown = S.map((s) => s[1].tree);
  window.__made = S.map((s) => (s[1].recipe && s[1].recipe.made) || null);
  window.__R0 = S.map((s) => s[1].recipe ? s[1].recipe.trunk[0][3] : 0.2);
})();
