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
    forked: { w: { foot: 0.2, tall: 1.0, first: 0.3, share: 0.5, up: 0.55, spread: 0.9, strands: 36, every: 0.14, range: 0, domeR: 0.9 }, g: { twist: 0.8 } },
    // MOUND: no one trunk. A short foot gives off a single ring of stems low down (`whorl` with a `tier` too long for a second
    // ring), each taking about a sixth of the strands; the leader goes on as one more, short stem. `kink` 0 lets `up` act all
    // along a shoot, so a stem leaves nearly level (`spread`) and bends up toward its end. The room is wide and low (`domeR`,
    // `domeH`), and `wide` keeps the wood inside the mesher's box. The stems are read off the grown strands as lines and drawn
    // as tubes (`t_stems`), as the mast's one stem is.
    mound: { w: { foot: 0.2, tall: 0.35, first: 0.1, whorl: 5, tier: 3, take: 0.17, share: 0.3, kink: 0, up: 1.2, spread: 1.6, strands: 40, every: 0.16, range: 0, reach: 1.6, fall: 0.3, wander: 0.5, domeR: 1.25, domeH: 0.85, wide: 0.95, perch: 0.6, roots: 0.3, feet: 5 }, g: { twist: 1.2 },
      t: { tube: 1, stems: 1, sub: 1, ridges: 3, ridge: 0.45, wob: 0.25, flare: 0.25, slim: 0.8, taper: 0.9, cut: 0.15, fat: 1.05 } } };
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
  const T = Object.assign({ tube: 0, ridges: 4, spin: 1.5, ridge: 0.4, flare: 0.8, knots: 7, taper: 0.97, wob: 0.15, slim: 0.9, cut: 0, stems: 0, fat: 1, sub: 0 }, (habit && HABITS[habit].t) || {});
  for (const k of ['tube', 'ridges', 'spin', 'ridge', 'flare', 'knots', 'taper', 'wob', 'slim', 'cut', 'stems', 'fat', 'sub']) if (q && q.get('t_' + k) !== null) T[k] = +q.get('t_' + k);
  if (T.tube && T.stems) stems();
  else if (T.tube) {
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
  // `t_stems`: SEVERAL STEMS, READ OFF THE GROWN WOOD. The sprout's own lines say which ways the wood went: the leader, and each
  // shoot that left it. Along each such way the line is read off the grown strands: at every step, the middle of the strand
  // points near it (weighted by their girth), so the line is where the wood settled, not where it was asked to go. The leader is
  // `t.axis` and `t.axes[0]`; each shoot is `t.axes[i]` with `parent` 0 and `at` the index on the leader where it leaves. Each
  // is drawn as a tapering ridged tube, as the mast's stem is, its girth from the strands it carries; the tubes are joined
  // smoothly, so the forks are one wood. Drawn by hand round read lines, so a cheat, as the mast's tube is.
  function stems() {
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const f0 = S[0][1], t = f0.tree, P = f0.recipe, n = P.strands, R0 = P.trunk[0][3] * 0.8, gr = GR[0].level ? null : GR[0], TAU = 2 * Math.PI, rt = rngG(seed * 31 + 7);
    const pts = []; for (const s of t.strands) if (!s.loop) for (let i = s.root; i < s.K; i++) pts.push([s.X[i * 3], s.X[i * 3 + 1], s.X[i * 3 + 2], s.rho[i] * s.rho[i]]);
    const resample = (G, st) => { const out = [G[0].slice()]; let carry = 0; for (let i = 1; i < G.length; i++) { const a = G[i - 1], b = G[i], L = Hy(b[0] - a[0], b[1] - a[1], b[2] - a[2]); let u = st - carry;
      while (u <= L) { const f = u / L; out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]); u += st; } carry = L - (u - st); } return out; };
    // (read: each guide point moved to the middle of the strand points within `near` of it, and of the line so far)
    const read = (G, near) => { const line = []; let prev = null;
      let off = [0, 0, 0]; for (const g0 of resample(G, 0.03)) { const c = [0, 0, 0]; let m = 0;
        // (searched round the guide moved by as much as the line has already drifted off it, so the line follows the strands and is not pulled back to the guide)
        const gq = [g0[0] + 0.8 * off[0], g0[1] + 0.8 * off[1], g0[2] + 0.8 * off[2]];
        for (const p of pts) { const d = Hy(p[0] - gq[0], p[1] - gq[1], p[2] - gq[2]); if (d < near) { const w = p[3] * (1 - d / near); c[0] += p[0] * w; c[1] += p[1] * w; c[2] += p[2] * w; m += w; } }
        if (!m) { if (line.length > 3) break; line.push(g0.slice()); continue; }
        const q = [c[0] / m, c[1] / m, c[2] / m]; line.push(q); prev = q; off = [q[0] - g0[0], q[1] - g0[1], q[2] - g0[2]]; }
      for (let pass = 0; pass < 3; pass++) for (let i = 1; i < line.length - 1; i++) for (let k = 0; k < 3; k++) line[i][k] = (line[i - 1][k] + 2 * line[i][k] + line[i + 1][k]) / 4;
      return line; };
    const lead = P.trunk.map((p) => [p[0], p[1], p[2]]), kids = P.limbs.filter((l) => l.count >= 2 && l.path.length >= 3);
    const axes = [{ line: read(lead, 0.07), r0: R0, parent: -1, at: 0, n: n - kids.reduce((a, l) => a + l.count, 0) }];
    // (the leader carried down to the ground, so the foot stands in it)
    { const L = axes[0].line; let gy = 1.5; while (gy > -0.5 && GR[0](L[0][0], gy, L[0][2]) > 0) gy -= 0.005; for (let h = L[0][1] - 0.03; h > gy - 0.06; h -= 0.03) L.unshift([L[0][0], h, L[0][2]]); axes.foot = gy; }
    for (const l of kids) { const A = axes[0].line; let at = 0, bd = 9; for (let i = 0; i < A.length; i++) { const d = Hy(A[i][0] - l.from[0], A[i][1] - l.from[1], A[i][2] - l.from[2]); if (d < bd) { bd = d; at = i; } }
      const line = read([A[at]].concat(l.path), 0.07); if (line.length < 4) continue; line[0] = A[at].slice();
      axes.push({ line, r0: T.fat * R0 * Math.sqrt(l.count / n), parent: 0, at, n: l.count });
      // (\`t_sub\`: the shoots that leave a stem are read too, each with that stem as its parent)
      if (T.sub) { const pi = axes.length - 1, B = line; for (const m of l.limbs) { if (m.path.length < 3) continue; let ja = 0, jd = 9; for (let i = 0; i < B.length; i++) { const d = Hy(B[i][0] - m.from[0], B[i][1] - m.from[1], B[i][2] - m.from[2]); if (d < jd) { jd = d; ja = i; } }
        const ln = read([B[ja]].concat(m.path), 0.05); if (ln.length < 4) continue; ln[0] = B[ja].slice(); axes.push({ line: ln, r0: T.fat * R0 * Math.sqrt(m.count / n), parent: pi, at: ja, n: m.count }); } } }
    // (girth along each: the leader is the whole foot up to where the first shoot leaves, then what is left in it)
    const atFirst = Math.min(...axes.filter((a) => a.parent === 0).map((a) => a.at).concat([axes[0].line.length - 1])), foot = axes.foot;
    const lens = axes.map((a) => { const s = [0]; for (let i = 1; i < a.line.length; i++) s.push(s[i - 1] + Hy(a.line[i][0] - a.line[i - 1][0], a.line[i][1] - a.line[i - 1][1], a.line[i][2] - a.line[i - 1][2])); return s; });
    const rad = (ai, i) => { const a = axes[ai], s = lens[ai], u = s[i] / (s[s.length - 1] || 1); let R = a.r0;
      if (ai === 0) { const rl = R0 * Math.sqrt(Math.max(1, a.n) / n), k = clamp((i - atFirst) / 6, 0, 1); R = R0 + (rl - R0) * k; }
      return Math.max(0.012, R * Math.pow(Math.max(0, 1 - T.taper * u), T.slim)) * (1 + T.wob * Math.sin(9 * u + ai) * Math.sin(3.7 * u + 2 * ai)) * (ai === 0 ? 1 + T.flare * Math.exp(-Math.max(0, a.line[i][1] - foot) / 0.12) : 1); };
    // (segments, each with its girth at both ends, drawn only to `cut` short of each tip; hashed into cells so the wood is quick to ask)
    const segs = []; axes.forEach((a, ai) => { const s = lens[ai], end = s[s.length - 1] - T.cut, ph = TAU * rt();
      for (let i = 0; i < a.line.length - 1 && s[i + 1] <= end; i++) segs.push({ a: a.line[i], b: a.line[i + 1], ra: rad(ai, i), rb: rad(ai, i + 1), u0: s[i], u1: s[i + 1], ph, ai }); });
    const CS = 0.1, cell = new Map(), key = (i, j, k) => i + ',' + j + ',' + k;
    for (const g of segs) { const m = 1.8 * Math.max(g.ra, g.rb) + CS; for (let i = Math.floor((Math.min(g.a[0], g.b[0]) - m) / CS); i <= Math.floor((Math.max(g.a[0], g.b[0]) + m) / CS); i++)
      for (let j = Math.floor((Math.min(g.a[1], g.b[1]) - m) / CS); j <= Math.floor((Math.max(g.a[1], g.b[1]) + m) / CS); j++) for (let k = Math.floor((Math.min(g.a[2], g.b[2]) - m) / CS); k <= Math.floor((Math.max(g.a[2], g.b[2]) + m) / CS); k++) {
        const kk = key(i, j, k); if (!cell.has(kk)) cell.set(kk, []); cell.get(kk).push(g); } }
    const smin = (a, b, k) => { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h); };
    const wood = (x, y, z) => { const L = cell.get(key(Math.floor(x / CS), Math.floor(y / CS), Math.floor(z / CS))); if (!L) return CS;
      const per = new Map(); for (const g of L) { const d = [g.b[0] - g.a[0], g.b[1] - g.a[1], g.b[2] - g.a[2]], v = [x - g.a[0], y - g.a[1], z - g.a[2]], dd = d[0] * d[0] + d[1] * d[1] + d[2] * d[2], s = clamp((v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / (dd || 1), 0, 1);
        const e = [v[0] - d[0] * s, v[1] - d[1] * s, v[2] - d[2] * s], dist = Hy(e[0], e[1], e[2]), R = g.ra + (g.rb - g.ra) * s, u = g.u0 + (g.u1 - g.u0) * s;
        // (ridges round each stem, turning slowly along it, standing proud low down)
        const side = un(Math.abs(d[1]) < 0.9 * Math.sqrt(dd) ? [d[2], 0, -d[0]] : [1, 0, 0]), up2 = un([d[1] * side[2] - d[2] * side[1], d[2] * side[0] - d[0] * side[2], d[0] * side[1] - d[1] * side[0]]), th = Math.atan2(e[0] * up2[0] + e[1] * up2[1] + e[2] * up2[2], e[0] * side[0] + e[1] * side[1] + e[2] * side[2]);
        const amp = T.ridge * 0.7, f = dist - R * (1 + amp * (Math.pow(0.5 + 0.5 * Math.cos(T.ridges * th + TAU * 1.2 * u + g.ph), 1.5) - 0.35));
        const o = per.get(g.ai); if (o === undefined || f < o) per.set(g.ai, f); }
      let d = CS; for (const f of per.values()) d = d === CS ? f : smin(d, f, 0.05); return Math.min(d, CS); };
    const F = gr ? (x, y, z) => Math.min(wood(x, y, z), gr(x, y, z)) : wood;
    const mid = axes[0].line[Math.min(axes[0].line.length - 1, 3)], Lb = f0.layerAt(mid[0], mid[1], mid[2]);
    Object.assign(F, f0, { layerAt: (x, y, z) => (gr && gr(x, y, z) < wood(x, y, z) ? 5 : Lb) });
    t.axis = axes[0].line.map((p) => p.slice());
    t.axes = axes.map((a) => ({ line: a.line.map((p) => p.slice()), r0: a.r0, parent: a.parent, at: a.at }));
    S[0][1] = F; }
  window.Fantastic = { fields: S.map((s) => s[1]), names: S.map((s) => s[0]), orbs: S.map((s) => s[1].orb), counts: S.map((s) => s[1].count),
    build: (i) => { const g = mesh(S[i][1], S[i][0], 0.011, 2.05), n = g.pos.length / 3; g.layer = new Uint8Array(n);
      for (let k = 0; k < n; k++) g.layer[k] = S[i][1].layerAt(g.pos[k * 3] - g.nrm[k * 3] * 0.004, g.pos[k * 3 + 1] - g.nrm[k * 3 + 1] * 0.004, g.pos[k * 3 + 2] - g.nrm[k * 3 + 2] * 0.004); return g; },
    mesh, kit: Fantastic.kit };
  window.__grown = S.map((s) => s[1].tree);
  window.__made = S.map((s) => (s[1].recipe && s[1].recipe.made) || null);
  window.__R0 = S.map((s) => s[1].recipe ? s[1].recipe.trunk[0][3] : 0.2);
})();
