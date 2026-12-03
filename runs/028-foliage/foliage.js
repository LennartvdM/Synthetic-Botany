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
  for (const k of ['foot', 'roots', 'feet', 'uneven', 'bout', 'set', 'range', 'lengths', 'dome', 'domeR', 'domeH', 'wide', 'high', 'sag', 'plumb', 'taper', 'perch', 'whorl', 'tier', 'take', 'age', 'helix', 'helixF', 'wind', 'windAz', 'windH', 'windDie', 'lean']) if (q && q.get(k) !== null) w[k] = +q.get(k);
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
    // WINDSWEPT: the mast in one steady wind (`wind`, blowing toward `windAz`, radians; -0.6 is to the right as the eye camera
    // sees it). The wind pushes the growing leader over, harder the higher it is, so the stem leans and bows downwind; where
    // it leans too far its top dies and the bud below stands up again (`windDie`), so the stem has a dog-leg. The canopy is told
    // the same wind (`tree.wind`), so a single direction makes the whole tree's asymmetry.
    windswept: { w: { foot: 0.07, tall: 1.9, first: 0.85, share: 0.2, up: 0.6, spread: 0.9, strands: 18, every: 0.12, reach: 0.4, twig: 0.3, range: 0.5, lengths: 0.3, kink: 0, wander: 0.1, roots: 0.06, feet: 4, taper: 0.8, domeR: 1.2, domeH: 2.1, high: 2.0, helix: 0.6, helixF: 0.9, wind: 2.2, windAz: -0.6, windH: 0.6, windDie: 0.6, plumb: 1.0 }, g: { twist: 0.8 }, t: { tube: 1, ridges: 3, ridge: 0.6, wob: 0.2, flare: 0.5, slim: 1.3, cut: 0.16 } },
    // PADS: a tall clean stem that parts, from a little under half its height up, into a handful of long limbs running out
    // nearly level, one at a time (no rings, no spurs), each going off toward the side most open. Its stem is drawn as the
    // mast's is, and its limbs as tubes too (`t_limbs`), read off the grown wood; see `limbs` below.
    pads: { w: { foot: 0.08, tall: 1.9, first: 0.48, share: 0.2, up: 0.05, plumb: 2.5, spread: 1.45, strands: 28, every: 0.05, reach: 0.75, twig: 0.3, range: 0, lengths: 0.3, kink: 0, wander: 0.1, roots: 0.06, feet: 4, taper: 0.8, domeR: 0.9, domeH: 2.1, high: 2.0, helix: 2.0, helixF: 0.9 }, g: { twist: 0.8 }, t: { tube: 1, ridges: 3, ridge: 0.6, wob: 0.2, flare: 0.5, slim: 1.0, cut: 0.06, limbs: 1 } },
    // TIERS: the mast, for a pine of storeys with bare stem between, where the stem shows: deeper ridges, more knots, and drawn
    // further up into the small spire.
    tiers: { w: { foot: 0.07, tall: 1.9, first: 0.85, share: 0.2, up: 0.6, plumb: 2.5, spread: 0.9, strands: 18, every: 0.12, reach: 0.4, twig: 0.3, range: 0.5, lengths: 0.3, kink: 0.2, wander: 0.1, roots: 0.06, feet: 4, taper: 0.8, domeR: 0.4, domeH: 2.1, high: 2.0, helix: 2.0, helixF: 0.9 }, g: { twist: 0.8 }, t: { tube: 1, ridges: 4, ridge: 0.9, spin: 0.8, knots: 12, wob: 0.2, flare: 0.5, slim: 1.3, cut: 0.1 } },
    // BRUSHES: a crooked trunk parting at a third of its height into a few long limbs, each running straight a while and
    // then turning a hard corner (`kink`, `wander` high, long `bout`s), so they zig-zag out and up; few strands, so few
    // forks. With `t.limbs` the limbs are drawn too, as tubes round the grown lines, and handed on as `t.axes`.
    brushes: { w: { foot: 0.07, tall: 1.6, first: 0.25, share: 0.3, up: 0.5, plumb: 0.6, spread: 1.0, strands: 40, every: 0.16, reach: 1.1, twig: 0.25, range: 0, lengths: 0.5, kink: 1.1, wander: 0.6, bout: 0.22, roots: 0.06, feet: 4, taper: 0.7, domeR: 0.9, domeH: 2.1, high: 2.0 }, g: { twist: 0.8 }, t: { tube: 1, ridges: 3, ridge: 0.5, wob: 0.2, flare: 0.5, slim: 1.1, cut: 0, forks: 3 } },
    // PARASOL: a tall bare pole that parts only near the top, into near-even forks (`share` 0.45) whose side shoots right
    // themselves hard (`sag` below nought lifts them) under a low ceiling (`high`), so they flare out, turn up and stop at
    // about one height: a fan of upward-forking limbs with their tips in a broad, nearly level spread. With `t.limbs` the tube
    // draws those limbs too, read off the grown wood, and hands them on as `t.axes`.
    parasol: { w: { foot: 0.05, tall: 2.4, first: 0.48, share: 0.45, up: 0.3, sag: -3, plumb: 2.5, spread: 1.3, strands: 30, every: 0.09, reach: 1.4, twig: 0.3, fall: 0.5, range: 0, lengths: 0.3, kink: 0, wander: 0.12, roots: 0.06, feet: 4, taper: 0.8, domeR: 1.2, domeH: 2.05, high: 2.0 }, g: { twist: 0.8 }, t: { tube: 1, ridges: 3, ridge: 0.5, wob: 0.15, flare: 0.6, slim: 1.0, taper: 0.6, cut: 0, spray: 1 } },
    // WEEPING: the mast's wood, but its drawn leader is pliant (`t.nod`): it bends under what it carries, see the tube below.
    weeping: { w: { foot: 0.07, tall: 1.9, first: 0.85, share: 0.2, up: 0.6, plumb: 2.5, spread: 0.9, strands: 18, every: 0.12, reach: 0.4, twig: 0.3, range: 0.5, lengths: 0.3, kink: 0.2, wander: 0.1, roots: 0.06, feet: 4, taper: 0.8, domeR: 0.4, domeH: 2.1, high: 2.0, helix: 2.0, helixF: 0.9 }, g: { twist: 0.8 }, t: { tube: 1, ridges: 3, ridge: 0.6, wob: 0.2, flare: 0.5, slim: 1.3, cut: 0.2, nod: 220, load: 3, stiff: 0.03, soft: 0.24, hard: 400, nudge: 0.25 } },
    // ANCIENT: a short, very thick trunk, set out leaning and righting itself, that divides all at once a third to halfway up into
    // a ring of four heavy limbs and what is left of the leader; they wind out and up until the room's ceiling (`high`) stops them,
    // so their ends come to lie at much one height. Drawn as tubes round lines read off the grown wood (`t_boughs`), wound hard.
    ancient: { w: { foot: 0.3, perch: 0.8, tall: 1.5, first: 0.2, lean: 0.3, whorl: 4, tier: 9, take: 0.2, age: 0, up: 1.0, spread: 1.2, strands: 40, every: 0.14, range: 0, lengths: 0, reach: 1.4, twig: 0.4, fall: 0.5, kink: 0, wander: 0.5, wide: 0.95, high: 1.35, domeR: 1.4, domeH: 2.0, taper: 0.5, roots: 0.2, feet: 6 }, g: { twist: 3 },
      t: { tube: 1, boughs: 1, ridges: 6, spin: 2.0, ridge: 0.6, flare: 0.7, knots: 12, wob: 0.25, slim: 1, cut: 0.12, girth: 0.75, plates: 1 } },
    // CHUBBY: the mast's wood, read as a short, very thick tube with a big flared, buttressed foot (pines/chubby). The tube is
    // the cheat it is for every pine; `fat` swells its radius, `flareH` carries the flare further up, `spur` stands the ridges
    // out at the foot as buttresses running onto the ground.
    chubby: { w: { foot: 0.07, tall: 1.9, first: 0.85, share: 0.2, up: 0.6, plumb: 2.5, spread: 0.9, strands: 18, every: 0.12, reach: 0.4, twig: 0.3, range: 0.5, lengths: 0.3, kink: 0.2, wander: 0.1, roots: 0.06, feet: 4, taper: 0.8, domeR: 0.4, domeH: 2.1, high: 2.0, helix: 2.0, helixF: 0.9 }, g: { twist: 0.8 }, t: { tube: 1, ridges: 5, ridge: 0.5, wob: 0.2, flare: 0.4, flareH: 0.15, fat: 2.2, slim: 1.6, taper: 0.97, spur: 1.6, cut: 0.3 } },
    // DOME: a short trunk that parts low, all at once, into a ring of limbs (`whorl` 6, each taking `take` of the strands)
    // that run up and out and fork again, held in a low wide dome; the leader goes on only as one more, thinner limb. Its
    // wood is drawn as branching tubes, one round every line the sprout grew (`t_axes`).
    dome: { w: { foot: 0.075, tall: 0.55, first: 0.18, whorl: 6, take: 0.15, tier: 3, share: 0.45, up: 0.35, spread: 0.85, strands: 40, every: 0.1, range: 0, lengths: 0, fall: 0.6, twig: 0.3, reach: 1.15, kink: 0.35, wander: 0.2, roots: 0.3, feet: 5, domeR: 0.92, domeH: 0.95, wide: 0.98, plumb: 1 }, g: { twist: 1.5 }, t: { tube: 1, axes: 1, ridges: 4, ridge: 0.22, flare: 0.35, wob: 0.04 } },
    // FORK: a mast that gives off one smaller leader about halfway. A third of what the trunk carries leaves at its first
    // fork (`share` 0.3, no ranks), and runs shorter for being lighter (`fall` 0.7); nothing forks again (`every` far longer
    // than the tree). With no corners
    // (`kink` 0) both halves are steered only by being drawn upright, the one that left by `up`, the one that went on by
    // `plumb` and a little of `up`: they lean apart at the fork and come back upward, standing a little apart.
    fork: { w: { foot: 0.085, tall: 1.9, first: 0.42, share: 0.3, range: 0, up: 2.6, plumb: 2.2, spread: 1.6, strands: 24, every: 6, reach: 1.45, twig: 0.12, fall: 0.7, kink: 0, wander: 0.08, roots: 0.06, feet: 4, taper: 0.8, dome: 0, wide: 0.95, high: 2.0 }, g: { twist: 0.8 }, t: { tube: 1, ridges: 3, ridge: 0.6, wob: 0.2, flare: 0.5, slim: 1.3, cut: 0.16, fork: 1, leadcut: 0.26 } },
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
  // (three ways to draw limbs as tubes, one per habit that wanted them: `limbs` 0/1, pads' limbs read off the wood beside the
  // leader; `forks` n, every limb to n forks deep on the sprout's own lines (brushes); `spray` 0/1, the limbs a parasol's top parts
  // into, snapped to the strands, to `depth` forks)
  const T = Object.assign({ tube: 0, ridges: 4, spin: 1.5, ridge: 0.4, flare: 0.8, knots: 7, taper: 0.97, wob: 0.15, slim: 0.9, cut: 0, fat: 1, flareH: 0.12, spur: 0, stems: 0, sub: 0, axes: 0, blend: 0.035, fork: 0, crotch: 0.6, leadcut: 0, limbs: 0, limbR: 0.95, limbTip: 0.45, limbMin: 0.15, forks: 0, ltaper: 0.65, spray: 0, depth: 4, nod: 0, load: 3, stiff: 0.08, soft: 0.3, hard: 400, nudge: 0.25, boughs: 0, girth: 1, plates: 0 }, (habit && HABITS[habit].t) || {});
  for (const k of ['tube', 'ridges', 'spin', 'ridge', 'flare', 'knots', 'taper', 'wob', 'slim', 'cut', 'fat', 'flareH', 'spur', 'stems', 'sub', 'axes', 'blend', 'fork', 'crotch', 'leadcut', 'limbs', 'limbR', 'limbTip', 'limbMin', 'forks', 'ltaper', 'spray', 'depth', 'nod', 'load', 'stiff', 'soft', 'hard', 'nudge', 'boughs', 'girth', 'plates']) if (q && q.get('t_' + k) !== null) T[k] = +q.get('t_' + k);
  // (`t_plates`: the page wears the plated bark on the wood; see foliage.html)
  window.__bark = T.plates ? { plates: T.plates } : null;
  if (typeof window !== 'undefined') window.__tube = !!T.tube;   // (the page draws a tube's wood in the pines' dark bark)
  // `t_fork`: THE TUBE, BRANCHED. The same cheat, for wood that the habit has made divide: the strands are sorted by the limb
  // they end on, one line read off each sort height by height, and where those lines part (more than `crotch` of the trunk's
  // girth apart and widening) the trunk ends and each goes on as a leader of its own. The tubes round the lines are joined by a
  // smooth minimum, so the crotch is one surface, not tubes crossing. Handed on as `t.axes` (axes[0] is the trunk and the leader
  // that went on; `t.axis` is that same line), so the canopy can hang a crown on each.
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
  if (T.tube && T.fork) forkTube();
  else if (T.tube && T.boughs) limbTubes();
  // `axes`: SEVERAL STEMS. The same cheat, for a tree whose wood forks: not one line read off the strands but every line the
  // sprout grew (the trunk and each limb, as the wood was grown round them), each drawn as a tube whose girth is the share of
  // the strands it carries (a fork's two sides are as thick together as the stem they left), joined smoothly where one leaves
  // another. Handed on as `t.axes` ({ line, r0, parent, at }; [0] is the leader) and `t.axis` (the leader's line).
  else if (T.tube && T.axes) {
    const f0 = S[0][1], t = f0.tree, rc = f0.recipe, R0 = rc.trunk[0][3], n = rc.strands, gr = GR[0].level ? null : GR[0], TAU = 2 * Math.PI, rt = rngG(seed * 31 + 7);
    const AX = [], near = (L, p) => { let bi = 0, bd = 9; L.forEach((q, i) => { const d = Hy(q[0] - p[0], q[1] - p[1], q[2] - p[2]); if (d < bd) { bd = d; bi = i; } }); return bi; };
    const tl = rc.trunk.map((p) => [p[0], p[1], p[2]]);
    let gy = tl[0][1]; while (gy > -0.5 && GR[0](tl[0][0], gy, tl[0][2]) > 0) gy -= 0.005;
    for (let h = tl[0][1] - 0.04; h > gy - 0.06; h -= 0.04) tl.unshift([tl[0][0], h, tl[0][2]]);
    AX.push({ line: tl, r0: R0, parent: -1, at: 0, count: n, kids: [] });
    const walk = (ls, pi) => { for (const l of ls) { const P = AX[pi], at = near(P.line, l.from), line = [P.line[at].slice()].concat(l.path.map((p) => p.slice()));
      if (line.length < 2) continue; const i = AX.length; AX.push({ line, r0: R0 * Math.sqrt(l.count / n), parent: pi, at, count: l.count, kids: [] }); P.kids.push(i); walk(l.limbs, i); } };
    walk(rc.limbs, 0);
    // (the girth along each: what it still carries there, so it steps down past every limb that leaves it, and tapers to its end)
    for (const a of AX) { const left = a.line.map(() => a.count); for (const ki of a.kids) for (let j = AX[ki].at + 1; j < left.length; j++) left[j] -= AX[ki].count;
      a.rad = a.line.map((p, j) => Math.max(0.009, R0 * Math.sqrt(Math.max(1, left[j]) / n) * (1 - 0.45 * j / a.line.length))); a.end = Math.sqrt(Math.max(1, left[left.length - 1]) / n); }
    const foot = gy, top = Math.max(...AX[0].line.map((p) => p[1])), ph = TAU * rt(), ph2 = TAU * rt();
    const segs = []; for (const a of AX) for (let j = 0; j < a.line.length - 1; j++) { const p = a.line[j], q = a.line[j + 1], r = 2 * Math.max(a.rad[j], a.rad[j + 1]) * (1 + T.flare);
      segs.push({ p, q, ra: a.rad[j], rb: a.rad[j + 1], lead: a === AX[0], ax: a, lo: [Math.min(p[0], q[0]) - r - 0.06, Math.min(p[1], q[1]) - r - 0.06, Math.min(p[2], q[2]) - r - 0.06], hi: [Math.max(p[0], q[0]) + r + 0.06, Math.max(p[1], q[1]) + r + 0.06, Math.max(p[2], q[2]) + r + 0.06] }); }
    const kb = T.blend, smin = (a, b) => { const hh = Math.max(0, Math.min(1, 0.5 + 0.5 * (b - a) / kb)); return b + (a - b) * hh - kb * hh * (1 - hh); };
    // (the segments of one line join by the plain least, so the tube runs smooth along itself; only where one line leaves
    // another are they blended, so a limb's foot swells into what it leaves and nothing beads at every joint)
    const wood = (x, y, z) => { let d = 0.4, own = 0.4, cur = null;
      for (const sg of segs) { if (sg.ax !== cur) { d = smin(d, own); own = 0.4; cur = sg.ax; } if (x < sg.lo[0] || y < sg.lo[1] || z < sg.lo[2] || x > sg.hi[0] || y > sg.hi[1] || z > sg.hi[2]) continue;
        const a = sg.p, b = sg.q, e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [x - a[0], y - a[1], z - a[2]], s = Math.max(0, Math.min(1, (v[0] * e[0] + v[1] * e[1] + v[2] * e[2]) / (e[0] * e[0] + e[1] * e[1] + e[2] * e[2] || 1)));
        const cx = a[0] + e[0] * s, cy = a[1] + e[1] * s, cz = a[2] + e[2] * s, dd = Hy(x - cx, y - cy, z - cz); let R = sg.ra + (sg.rb - sg.ra) * s;
        R *= 1 + T.wob * Math.sin(4 * cy + 3 * cx + ph2) * Math.sin(3 * cz + ph);
        if (sg.lead) { const u = Math.max(0, cy - foot), th = Math.atan2(z - cz, x - cx), fl = Math.exp(-u / 0.12); R *= (1 + T.flare * fl) * (1 + (T.ridge + 0.8 * T.flare * fl) * (Math.pow(0.5 + 0.5 * Math.cos(T.ridges * th + TAU * T.spin * u + ph), 1.5) - 0.35)); }
        own = Math.min(own, dd - R); }
      return smin(d, own); };
    const F = gr ? (x, y, z) => Math.min(wood(x, y, z), gr(x, y, z)) : wood;
    // (the bark's own layer, read off a grown strand near the trunk's middle; the tube's own line may lie off the wood)
    let L = 0, bd = 9; const mid = AX[0].line[Math.floor(AX[0].line.length / 3)];
    for (const st of t.strands) if (!st.loop) for (let i = st.root; i < st.K; i += 2) { const dd = Hy(st.X[i * 3] - mid[0], st.X[i * 3 + 1] - mid[1], st.X[i * 3 + 2] - mid[2]); if (dd < bd) { bd = dd; L = [st.X[i * 3], st.X[i * 3 + 1], st.X[i * 3 + 2]]; } }
    L = f0.layerAt(L[0], L[1], L[2]);
    Object.assign(F, f0, { layerAt: (x, y, z) => (gr && gr(x, y, z) < wood(x, y, z) ? 5 : L) });
    t.axes = AX.map((a) => ({ line: a.line.map((p) => p.slice()), r0: a.r0, parent: a.parent, at: a.at, rad: a.rad.slice(), end: a.end }));
    t.axis = t.axes[0].line.map((p) => p.slice());
    S[0][1] = F; }
  else if (T.tube && T.stems) stems();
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
    const rad = (h) => { const u = Math.max(0, (h - foot) / span); return Math.max(0.012, T.fat * R0 * Math.pow(Math.max(0, 1 - T.taper * u), T.slim))   /* (never thinner than the mesh can hold) */ * (1 + T.wob * Math.sin(7 * u + ph2) * Math.sin(3.1 * u + ph)) * (1 + T.flare * Math.exp(-Math.max(0, h - foot) / T.flareH)); };
    // (`cut`: the wood is drawn only to this far below the line's top: a leader is hidden in its foliage, and where the foliage
    // is painted, a drawn leader would show through it. The crown still hangs on the whole line.)
    // THE LEADER NODS (`nod`): the line as read is taken as a pliant rod fixed at its foot, and bent under what it carries.
    // Each point's weight is its wood (radius squared) and, over the crown, the foliage it bears (`load`); its stiffness is its
    // radius to the fourth, never less than `stiff` of the foot's. The bend at each point is the moment of the weight above it
    // about that point, over its stiffness, times `nod`, in the plane the line already leans in; found by relaxing, since the
    // bending moves the weight out. Where the leader is thin the bend gathers, so its top hooks over; once a part hangs, it
    // adds no more moment, so it hangs and does not curl. `HQ`: each point's height before bending, by which the wood is still
    // tapered. (The rod is a rule; that the bend is drawn and not grown is the tube's cheat carried on.)
    let HQ = null, L0 = null;
    if (T.nod) { const n = line.length; HQ = line.map((p) => p[1]); L0 = line.map((p) => p.slice());
      const lean = [line[n - 1][0] - line[Math.floor(0.4 * n)][0], line[n - 1][2] - line[Math.floor(0.4 * n)][2]], ll = Math.hypot(lean[0], lean[1]), az = ll > 0.01 ? Math.atan2(lean[1], lean[0]) : TAU * rt();
      const bd = [Math.cos(az), 0, Math.sin(az)], ax = un([bd[2], 0, -bd[0]]);   // (rotating about `ax` by a positive angle carries up toward bd and on down)
      const D0 = [], len = [], wt = [], EI = [];
      for (let i = 0; i < n - 1; i++) { const d = [line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1], line[i + 1][2] - line[i][2]], l = Hy(d[0], d[1], d[2]) || 1e-6; D0.push([d[0] / l, d[1] / l, d[2] / l]); len.push(l);
        const u = Math.max(0, (HQ[i] - foot) / span), rr = Math.pow(Math.max(0, 1 - T.taper * u), T.slim); wt.push(l * (rr * rr + (u > 0.3 ? T.load * 0.05 : 0))); const xs = Math.max(0, Math.min(1, (u - 1 + 2 * T.soft) / (1.5 * T.soft))); EI.push(Math.max(T.stiff, Math.pow(rr, 4)) * Math.pow(T.hard, 1 - xs * xs * (3 - 2 * xs))); }   // (older wood `hard` times stiffer, easing into the fresh top's softness, so the bend gathers smoothly and does not hinge)
      const rot = (v, a) => { const c = Math.cos(a), s = Math.sin(a), k = ax, kv = k[0] * v[0] + k[1] * v[1] + k[2] * v[2], kx = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]];
        return [0, 1, 2].map((j) => v[j] * c + kx[j] * s + k[j] * kv * (1 - c)); };
      let phi = new Array(n - 1).fill(0), X = line.map((p) => p.slice());
      for (let it = 0; it < 80; it++) { X = [line[0].slice()]; for (let i = 0; i < n - 1; i++) { const d = rot(D0[i], phi[i]); X.push([X[i][0] + d[0] * len[i], X[i][1] + d[1] * len[i], X[i][2] + d[2] * len[i]]); }
        const hx = X.map((p) => p[0] * bd[0] + p[2] * bd[2]), tgt = []; let acc = 0;
        for (let i = 0; i < n - 1; i++) { let m = 0; for (let j = i; j < n - 1; j++) m += wt[j] * (0.5 * (hx[j] + hx[j + 1]) - hx[i]); const uq = Math.max(0, (HQ[i] - foot) / span); acc += (T.nod * Math.max(0, m) / EI[i] + (uq > 1 - T.soft ? T.nudge / (T.soft * span) : 0)) * len[i]; tgt.push(Math.min(2.7, acc)); }
        phi = phi.map((p, i) => 0.7 * p + 0.3 * tgt[i]); }
      for (let i = 0; i < n; i++) line[i] = X[i]; }
    const wl = T.cut ? (HQ ? line.filter((p, i) => HQ[i] <= top - T.cut) : line.filter((p) => p[1] <= top - T.cut)) : line, wtop = HQ ? Math.max(...wl.map((p) => p[1])) : wl[wl.length - 1][1];
    const knots = []; for (let i = 0; i < T.knots; i++) { const u = 0.22 + 0.65 * rt(), j = Math.min(line.length - 1, Math.round(u * (line.length - 1))), a = TAU * rt(), R = rad(HQ ? HQ[j] : line[j][1]); knots.push([line[j][0] + Math.cos(a) * R * 0.9, line[j][1], line[j][2] + Math.sin(a) * R * 0.9, R * (0.22 + 0.18 * rt())]); }
    const lo = [9, 9], hi = [-9, -9]; for (const p of line) { lo[0] = Math.min(lo[0], p[0]); lo[1] = Math.min(lo[1], p[2]); hi[0] = Math.max(hi[0], p[0]); hi[1] = Math.max(hi[1], p[2]); }
    // `limbs`: THE LIMBS AS TUBES TOO, READ OFF THE GROWN WOOD. Each limb that leaves the leader is followed out along the
    // line it was sprouted on, but its middle is read off the strands: at each step, the middle of the strands' points that lie
    // in a thin slice square to the limb near that step. Read only where it is clear of the leader's strands; the foot is the
    // leader's own line at the height it leaves. Drawn as a plain tube, `limbR` of the stem's girth where it leaves, thinning
    // to `limbTip` of that at its end, joined to the stem with a fillet. Nought: none, as before.
    const LB = [];
    if (T.limbs && f0.recipe && f0.recipe.limbs) { const Ntot = f0.recipe.strands || 18;
      for (const L of f0.recipe.limbs) { const P = L.path; if (!P || P.length < 3) continue;
        let j0 = 0, bd = 9; for (let j = 0; j < line.length; j++) { const d = Hy(line[j][0] - L.from[0], line[j][1] - L.from[1], line[j][2] - L.from[2]); if (d < bd) { bd = d; j0 = j; } }
        if (line[j0][1] > top - T.cut - 0.02) continue;   // (one leaving above where the stem is drawn would hang in the air: the crown's pad stands there)
        const Rs = rad(line[j0][1]), ln = [line[j0].slice()];
        for (let i = 0; i < P.length; i++) { const g0 = P[i], dv = un([P[Math.min(P.length - 1, i + 1)][0] - P[Math.max(0, i - 1)][0], P[Math.min(P.length - 1, i + 1)][1] - P[Math.max(0, i - 1)][1], P[Math.min(P.length - 1, i + 1)][2] - P[Math.max(0, i - 1)][2]]);
          if (Hy(g0[0] - line[j0][0], g0[1] - line[j0][1], g0[2] - line[j0][2]) < 2.5 * Rs) continue;   // (still among the leader's strands)
          let x = 0, y = 0, z = 0, m = 0; const win = Math.max(0.05, 2.5 * Rs);
          for (const p of pts) { const dx = p[0] - g0[0], dy = p[1] - g0[1], dz = p[2] - g0[2]; if (Math.abs(dx * dv[0] + dy * dv[1] + dz * dv[2]) > 0.02 || Hy(dx, dy, dz) > win) continue; x += p[0] * p[3]; y += p[1] * p[3]; z += p[2] * p[3]; m += p[3]; }
          ln.push(m ? [x / m, y / m, z / m] : g0.slice()); }
        if (ln.length < 4 || Math.hypot(ln[ln.length - 1][0] - ln[0][0], ln[ln.length - 1][2] - ln[0][2]) < T.limbMin) continue;   // (one that hangs down beside the stem instead of running out from it is not drawn: `limbMin`)
        for (let pass = 0; pass < 6; pass++) for (let i = 1; i < ln.length - 1; i++) for (let c = 0; c < 3; c++) ln[i][c] = (ln[i - 1][c] + 2 * ln[i][c] + ln[i + 1][c]) / 4;
        const r0 = Math.max(0.012, T.limbR * Rs * Math.pow((L.count || 1) / Math.max(1, 0.2 * Ntot), 0.25));
        LB.push({ line: ln, r0, parent: 0, at: j0, count: L.count || 1 }); } }
    for (const b of LB) for (const p of b.line) { lo[0] = Math.min(lo[0], p[0] - 0.05); lo[1] = Math.min(lo[1], p[2] - 0.05); hi[0] = Math.max(hi[0], p[0] + 0.05); hi[1] = Math.max(hi[1], p[2] + 0.05); }
    const limbD = (x, y, z) => { let dd = 9; for (const b of LB) { const n = b.line.length; for (let i = 0; i < n - 1; i++) { const a = b.line[i], c = b.line[i + 1], d = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], v = [x - a[0], y - a[1], z - a[2]], dl = d[0] * d[0] + d[1] * d[1] + d[2] * d[2], s = Math.max(0, Math.min(1, (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / dl));
          const R = Math.max(0.011, b.r0 * (1 - (1 - T.limbTip) * (i + s) / (n - 1))); dd = Math.min(dd, Hy(v[0] - d[0] * s, v[1] - d[1] * s, v[2] - d[2] * s) - R); } } return dd; };
    let mR = 0; for (const p of line) mR = Math.max(mR, 2 * rad(p[1]) * (1 + T.spur));   // (the widest the tube gets, ridges and spurs and all: further out than this, the box is near enough)
    const wood0 = (x, y, z) => {
      const out = Math.max(lo[0] - x, x - hi[0], lo[1] - z, z - hi[1], foot - 0.1 - y, y - wtop - 0.05); if (out > Math.max(0.35, mR + 0.1)) return out;
      let best = 9, bq = null, bh = 0; for (let i = 0; i < wl.length - 1; i++) { const a = wl[i], b = wl[i + 1], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [x - a[0], y - a[1], z - a[2]], s = Math.max(0, Math.min(1, (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2])));
        const e = Hy(v[0] - d[0] * s, v[1] - d[1] * s, v[2] - d[2] * s); if (e < best) { best = e; bq = [a[0] + d[0] * s, a[1] + d[1] * s, a[2] + d[2] * s]; if (HQ) bh = HQ[i] + (HQ[i + 1] - HQ[i]) * s; } }
      const hb = HQ ? bh : bq[1];   // (with a nodding leader, the height the wood had before it bent)
      const u = Math.max(0, (hb - foot) / span), th = Math.atan2(z - bq[2], x - bq[0]), R = rad(hb);
      const amp = (T.ridge + 0.6 * T.flare * Math.exp(-Math.max(0, hb - foot) / 0.15)) * (0.75 + 0.25 * Math.sin(2 * th + 4 * u + ph));
      let d = best - R * (1 + amp * (Math.pow(0.5 + 0.5 * Math.cos(T.ridges * th + TAU * T.spin * u + ph), 1.5) - 0.35));
      // (`spur`: BUTTRESSES. Near the ground the ridges stand out as sharp spurs running out over the ground and sinking into it,
      // longest at the very foot. The rings are the ridges' own, so a spur carries on up the trunk as a ridge.)
      if (T.spur) { const hf = Math.max(0, y - foot), ring = Math.pow(0.5 + 0.5 * Math.cos(T.ridges * th + TAU * T.spin * u + ph), 8), sv = 0.7 + 0.3 * Math.sin(3 * th + ph2);
        d -= R * T.spur * ring * sv * Math.exp(-hf / (0.35 * T.flareH)); }
      for (const k of knots) { const kd = Hy(x - k[0], (y - k[1]) * 0.6, z - k[2]) - k[3], hh = Math.max(0, Math.min(1, 0.5 + 0.5 * (kd - d) / 0.02)); d = d * hh + kd * (1 - hh) - 0.02 * hh * (1 - hh); }
      return d; };
    // (the stem's own distance, as before, when there are no limbs; with them, the nearer of the two, filleted where they meet)
    const wood = LB.length ? (x, y, z) => { const a = wood0(x, y, z); if (a > 0.3) return Math.min(a, limbD(x, y, z)); const b = limbD(x, y, z), kf = 0.025, hh = Math.max(0, Math.min(1, 0.5 + 0.5 * (b - a) / kf)); return b * (1 - hh) + a * hh - kf * hh * (1 - hh); } : wood0;
    // `forks`: THE LIMBS TOO, AS TUBES (0: none, the proto's way). The sprout's own grown lines for every limb down to this
    // many forks from the trunk, each drawn as a tube tapering from its share of the trunk's girth (`ltaper`: how much thinner by
    // its end), fused to what it leaves. The lines are the growth rule's, not placed: their corners are the sprout's `kink`.
    let wood2 = wood, axes = null;
    if (T.forks && f0.recipe && f0.recipe.limbs) {
      const rec = f0.recipe, nS = rec.strands || 1, Rn = rec.trunk[0][3], near = (Lp, p) => { let b = 0, bd = 9; Lp.forEach((q, i) => { const d = Hy(q[0] - p[0], q[1] - p[1], q[2] - p[2]); if (d < bd) { bd = d; b = i; } }); return b; };
      axes = [{ line: line.map((p) => p.slice()), r0: rad(line[0][1]), parent: -1, at: 0, rad: (i) => rad(line[i][1]) }];
      const walk = (Ls, par, depth) => { for (const l of Ls) { if (!l.path || l.path.length < 2) continue; const P = axes[par], at = near(P.line, l.from), ln = [P.line[at].slice()].concat(l.path.map((p) => p.slice()));
        const r0 = Math.min(0.85 * P.rad(at), Math.max(0.014, Rn * Math.sqrt(l.count / nS))), n = ln.length, me = { line: ln, r0, parent: par, at, rad: (i) => Math.max(0.012, r0 * (1 - T.ltaper * i / Math.max(1, n - 1))) };
        axes.push(me); if (depth < T.forks) walk(l.limbs || [], axes.length - 1, depth + 1); } };
      walk(rec.limbs, 0, 1);
      const segs = axes.slice(1).map((a) => { const lo2 = [9, 9, 9], hi2 = [-9, -9, -9]; for (const p of a.line) for (let e = 0; e < 3; e++) { lo2[e] = Math.min(lo2[e], p[e]); hi2[e] = Math.max(hi2[e], p[e]); } return { a, lo2, hi2 }; });
      const limbD = (x, y, z) => { let dm = 9; for (const { a, lo2, hi2 } of segs) { const ob = Math.max(lo2[0] - x, x - hi2[0], lo2[1] - y, y - hi2[1], lo2[2] - z, z - hi2[2]) - a.r0; if (ob > 0.05) { dm = Math.min(dm, ob); continue; }
        const Ln = a.line; for (let i = 0; i < Ln.length - 1; i++) { const p = Ln[i], q = Ln[i + 1], d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [x - p[0], y - p[1], z - p[2]], s = Math.max(0, Math.min(1, (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1)));
          dm = Math.min(dm, Hy(v[0] - d[0] * s, v[1] - d[1] * s, v[2] - d[2] * s) - (a.rad(i) + (a.rad(i + 1) - a.rad(i)) * s)); } } return dm; };
      const kS = 0.025; wood2 = (x, y, z) => { const a = wood(x, y, z), b = limbD(x, y, z), h = Math.max(0, kS - Math.abs(a - b)) / kS; return Math.min(a, b) - h * h * kS * 0.25; };   // (fused where a limb leaves)
      }
    // `t_spray`: THE LIMBS TOO, as tubes, for a tree whose wood parts at the top (`parasol`). Each limb's line is the one the
    // sprout grew, pulled at every point to the middle of the grown strands round it, so it is read off the wood. A limb whose
    // tip ends below where it left is a hanging twig and is left out, with all it bears; past `t_depth` forks nothing is drawn.
    // Its girth goes as the square root of the strands it carries, from the stem's girth where it leaves, thinning to its tip.
    // They are handed on as `t.axes`: [0] the leader (t.axis), then every limb, each with its parent and where on it it leaves.
    const paxes = [{ line: line.map((p) => p.slice()), r0: rad(line[0][1]), parent: -1, at: 0 }], segs = [];
    if (T.spray && f0.recipe && f0.recipe.limbs) {
      const nS = f0.recipe.strands || 30, nearest = (L, p) => { let b = 0, bd = 9; for (let i = 0; i < L.length; i++) { const d = Hy(L[i][0] - p[0], L[i][1] - p[1], L[i][2] - p[2]); if (d < bd) { bd = d; b = i; } } return b; };
      const snap = (p, R) => { let x = 0, y = 0, z = 0, m = 0; for (const q of pts) { const d = Hy(q[0] - p[0], q[1] - p[1], q[2] - p[2]); if (d < R) { const wq = q[3] * (1 - d / R); x += q[0] * wq; y += q[1] * wq; z += q[2] * wq; m += wq; } } return m ? [x / m, y / m, z / m] : p.slice(); };
      const add = (Ls, pi, depth) => { for (const l of Ls) { if (depth > T.depth || l.path.length < 2) continue; const tip = l.path[l.path.length - 1]; if (tip[1] < l.from[1] - 0.05) continue;
        const P = paxes[pi].line, at = nearest(P, l.from), rp = pi === 0 ? rad(P[at][1]) : paxes[pi].r0 * (1 - 0.65 * at / Math.max(1, P.length - 1)), r0 = Math.max(0.012, Math.min(0.9 * rp, 1.25 * rad(P[at][1]) * Math.sqrt(l.count / nS) * (pi === 0 ? 1.6 : 1)));
        const ln = [P[at].slice()]; for (let i = 0; i < l.path.length; i += 2) ln.push(snap(l.path[i], 0.05)); if (l.path.length % 2 === 0) ln.push(snap(tip, 0.05));
        for (let pass = 0; pass < 2; pass++) for (let i = 1; i < ln.length - 1; i++) for (const k of [0, 1, 2]) ln[i][k] = (ln[i - 1][k] + 2 * ln[i][k] + ln[i + 1][k]) / 4;
        paxes.push({ line: ln, r0, parent: pi, at }); add(l.limbs || [], paxes.length - 1, depth + 1); } };
      add(f0.recipe.limbs, 0, 1);
      for (let a = 1; a < paxes.length; a++) { const ln = paxes[a].line, r0 = paxes[a].r0; for (let i = 0; i < ln.length - 1; i++) { const u0 = i / (ln.length - 1), u1 = (i + 1) / (ln.length - 1);
        segs.push([ln[i], ln[i + 1], Math.max(0.01, r0 * (1 - 0.65 * u0)), Math.max(0.01, r0 * (1 - 0.65 * u1))]); } } }
    const sl = [9, 9, 9], sh = [-9, -9, -9]; for (const g of segs) for (const p of [g[0], g[1]]) for (let k = 0; k < 3; k++) { sl[k] = Math.min(sl[k], p[k]); sh[k] = Math.max(sh[k], p[k]); }
    const limbsAt = (x, y, z) => { const out = Math.max(sl[0] - x, x - sh[0], sl[1] - y, y - sh[1], sl[2] - z, z - sh[2]); if (out > 0.15) return out; let d = 9;
      for (const [a, b, ra, rb] of segs) { if (Math.abs(y - a[1]) > 0.2 && Math.abs(y - b[1]) > 0.2 && (y - a[1]) * (y - b[1]) > 0) continue; const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [x - a[0], y - a[1], z - a[2]], s = Math.max(0, Math.min(1, (v[0] * e[0] + v[1] * e[1] + v[2] * e[2]) / (e[0] * e[0] + e[1] * e[1] + e[2] * e[2] || 1)));
        const dd = Hy(v[0] - e[0] * s, v[1] - e[1] * s, v[2] - e[2] * s) - (ra + (rb - ra) * s); if (dd < d) d = dd; } return d; };
    const woodS = wood2, woodL = segs.length ? (x, y, z) => { const a = woodS(x, y, z), b = limbsAt(x, y, z), k = 0.012, hh = Math.max(0, Math.min(1, 0.5 + 0.5 * (b - a) / k)); return b * (1 - hh) + a * hh - k * hh * (1 - hh); } : woodS;
    const F = gr ? (x, y, z) => Math.min(woodL(x, y, z), gr(x, y, z)) : woodL;
    const mid = (L0 || line)[Math.floor(line.length / 2)], L = f0.layerAt(mid[0], mid[1], mid[2]);   // (the bark's own layer, read off the grown stem)
    Object.assign(F, f0, { layerAt: (x, y, z) => (gr && gr(x, y, z) < woodL(x, y, z) ? 5 : L) });
    t.axis = line.map((p) => p.slice());   // (the skirts are hung on this same line, so crown and stem cannot part)
    // (`t.axes`, with limbs: the leader first, then each limb, foot to tip, with where on the leader it leaves)
    if (LB.length) t.axes = [{ line: t.axis.map((p) => p.slice()), r0: rad(line[0][1]), parent: -1, at: 0, top: wtop }].concat(LB.map((b) => ({ line: b.line.map((p) => p.slice()), r0: b.r0, parent: b.parent, at: b.at, count: b.count })));
    if (axes) t.axes = axes.map((a) => ({ line: a.line, r0: a.r0, parent: a.parent, at: a.at }));   // (axes[0] is the leader, the same line as t.axis)
    if (segs.length) t.axes = paxes;
    if (HQ && !t.axes) t.axes = [{ line: t.axis, r0: R0, parent: -1, at: 0 }];   // (one stem: the leader alone, in the names the variations share)
    S[0][1] = F; }
  // `t_boughs` (ancient's; `t_limbs` on its branch): THE TUBE CHEAT WITH LIMBS. As the `tube` above, but the leader is not the only line: the trunk's line and every
  // heavy limb's line (carrying at least `boughs` x 8% of the strands) are read off the grown wood, each point of the line the sprout
  // gave moved to the weighted middle of the grown strands round it, and each is drawn as a tube of its own, as thick as the share
  // of the strands it carries, wound with ridges that spiral round its own length, the tubes melted into one another where they
  // part. Put in by hand, as the tube is: a cheat. The lines are handed on as `t.axes` ({ line, r0, parent, at }; [0] the trunk and
  // leader) and `t.axis` is the trunk's.
  function limbTubes() {
    const f0 = S[0][1], t = f0.tree, rec = f0.recipe, n = rec.strands, R0 = rec.trunk[0][3] * T.girth, gr = GR[0].level ? null : GR[0], TAU = 2 * Math.PI, rt = rngG(seed * 31 + 7);
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const pts = []; for (const s of t.strands) if (!s.loop) for (let i = s.root; i < s.K; i++) pts.push([s.X[i * 3], s.X[i * 3 + 1], s.X[i * 3 + 2], s.rho[i] * s.rho[i]]);
    const read = (P, near) => P.map((p) => { let x = 0, y = 0, z = 0, m = 0; for (const q of pts) if (Math.abs(q[1] - p[1]) < near && Hy(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < near) { x += q[0] * q[3]; y += q[1] * q[3]; z += q[2] * q[3]; m += q[3]; } return m ? [x / m, y / m, z / m] : p.slice(0, 3); });
    const smooth = (L, keep0) => { for (let pass = 0; pass < 3; pass++) for (let i = keep0 ? 1 : 1; i < L.length - 1; i++) for (const k of [0, 1, 2]) L[i][k] = (L[i - 1][k] + 2 * L[i][k] + L[i + 1][k]) / 4; return L; };
    // (finer: a point between every two, so a limb's bends are drawn round, not as corners)
    const finer = (L) => { const o = [L[0]]; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i]; o.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], b); } return o; };
    // the trunk: what it carries at each point, the strands not yet gone out along a limb
    const tp = rec.trunk.map((p) => p.slice(0, 3)), tc = tp.map(() => n), LT = tp.length - 1;
    for (const l of rec.limbs) { const i0 = Math.round(l.at * LT); for (let i = i0 + 1; i < tc.length; i++) tc[i] -= l.count; }
    let trunk = smooth(read(tp, 0.9 * R0));
    let gy = 1.5; while (gy > -0.5 && GR[0](trunk[0][0], gy, trunk[0][2]) > 0) gy -= 0.005;
    const foot = gy; let cc = tc.slice(); for (let h = trunk[0][1] - 0.04; h > gy - 0.06; h -= 0.04) { trunk.unshift([trunk[0][0], h, trunk[0][2]]); cc.unshift(n); }
    trunk = finer(trunk); cc = finer(cc.map((c) => [c, 0, 0])).map((c) => c[0]);
    const axes = [{ line: trunk, r0: R0, parent: -1, at: 0, cnt: cc }];
    const add = (Ls, par) => { for (const l of Ls) { if (l.count < Math.max(3, T.boughs * 0.08 * n)) continue; const P = axes[par].line; let at = 0, bd = 9; P.forEach((p, i) => { const d = Hy(p[0] - l.from[0], p[1] - l.from[1], p[2] - l.from[2]); if (d < bd) { bd = d; at = i; } });
      const own = smooth(read([l.from].concat(l.path), 0.9 * R0 * Math.sqrt(l.count / n))); own[0] = P[at].slice(); const line = finer(own), r0 = R0 * Math.pow(l.count / n, 0.5) * 1.15;
      // (a limb carries fewer strands past each of its own forks)
      const c = line.map(() => l.count); for (const k of l.limbs) { const i0 = Math.round(k.at * (line.length - 1)); for (let i = i0 + 1; i < c.length; i++) c[i] -= k.count; }
      axes.push({ line, r0, parent: par, at, cnt: c }); add(l.limbs, axes.length - 1); } };
    add(rec.limbs, 0);
    // each line's frames, carried along it without spinning, so a ridge can wind round a limb as it winds round the trunk
    for (const A of axes) { const L = A.line; let N = null; A.fr = L.map((p, i) => { const Tg = (() => { const d = sub(L[Math.min(L.length - 1, i + 1)], L[Math.max(0, i - 1)]), l = Hy(...d) || 1; return [d[0] / l, d[1] / l, d[2] / l]; })();
        const seedN = N || (Math.abs(Tg[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]); let v = sub(seedN, Tg.map((x) => x * dt(seedN, Tg))); const lv = Hy(...v) || 1; N = [v[0] / lv, v[1] / lv, v[2] / lv]; return [Tg, N, crs(Tg, N)]; });
      let acc = 0; A.s = L.map((p, i) => (acc += i ? Hy(...sub(p, L[i - 1])) : 0)); A.len = acc || 1;
      // (`cut`: the wood is drawn only to this far short of a line's end; the end is under its pad, and a drawn end would stand through it)
      A.draw = L.length; if (T.cut) { let k = L.length - 1; while (k > 2 && A.len - A.s[k] < T.cut) k--; A.draw = k + 1; }
      const lo = [9, 9, 9], hi = [-9, -9, -9]; for (const p of L) for (const k of [0, 1, 2]) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
      A.lo = lo; A.hi = hi; A.ph = TAU * rt(); A.ph2 = TAU * rt(); }
    // radius along a line: as thick as the share of the strands it carries, drawn in to half toward its end; the trunk's foot flared
    const radOf = (A, i, u) => { const R = R0 * Math.sqrt(Math.max(1, A.cnt[Math.min(A.cnt.length - 1, i)]) / n) * (A.parent < 0 ? 1 : 1.1);
      return Math.max(0.012, R * (1 - 0.6 * Math.pow(u, 1.2)) * (1 + T.wob * Math.sin(7 * u + A.ph2) * Math.sin(3.1 * u + A.ph))); };
    const knots = []; for (let i = 0; i < T.knots; i++) { const A = axes[Math.floor(rt() * axes.length)], j = Math.floor((0.15 + 0.7 * rt()) * (A.line.length - 1)), a = TAU * rt(), F = A.fr[j], R = radOf(A, j, A.s[j] / A.len), dir = [F[1][0] * Math.cos(a) + F[2][0] * Math.sin(a), F[1][1] * Math.cos(a) + F[2][1] * Math.sin(a), F[1][2] * Math.cos(a) + F[2][2] * Math.sin(a)];
      knots.push([A.line[j][0] + dir[0] * R * 0.85, A.line[j][1] + dir[1] * R * 0.85, A.line[j][2] + dir[2] * R * 0.85, R * (0.25 + 0.2 * rt())]); }
    const one = (A, x, y, z) => { const L = A.line; let best = 9, bi = 0, bs = 0, bq = null;
      for (let i = 0; i < A.draw - 1; i++) { const a = L[i], b = L[i + 1], d = sub(b, a), v = [x - a[0], y - a[1], z - a[2]], s = Math.max(0, Math.min(1, dt(v, d) / (dt(d, d) || 1))), e = Hy(v[0] - d[0] * s, v[1] - d[1] * s, v[2] - d[2] * s); if (e < best) { best = e; bi = i; bs = s; bq = [a[0] + d[0] * s, a[1] + d[1] * s, a[2] + d[2] * s]; } }
      const F = A.fr[bi], v = [x - bq[0], y - bq[1], z - bq[2]], th = Math.atan2(dt(v, F[2]), dt(v, F[1])), u = (A.s[bi] + bs * (A.s[bi + 1] - A.s[bi])) / A.len, R = radOf(A, bi, u);
      const low = A.parent < 0 ? Math.exp(-Math.max(0, bq[1] - foot) / 0.1) : 0, amp = (T.ridge + 0.4 * T.flare * low) * (0.75 + 0.25 * Math.sin(2 * th + 4 * u + A.ph));
      // (the ridges wind `spin` turns up the trunk's length, and as many again along a limb, as the grain of an old tree is wound)
      return best - R * (1 + T.flare * low) * (1 + amp * (Math.pow(0.5 + 0.5 * Math.cos(T.ridges * th + TAU * T.spin * u * A.len + A.ph), 1.5) - 0.35)); };
    const lo = [9, 9], hi = [-9, -9]; for (const A of axes) { lo[0] = Math.min(lo[0], A.lo[0]); lo[1] = Math.min(lo[1], A.lo[2]); hi[0] = Math.max(hi[0], A.hi[0]); hi[1] = Math.max(hi[1], A.hi[2]); }
    let ytop = -9; for (const A of axes) ytop = Math.max(ytop, A.hi[1]);
    const KS = 0.05;   // (how broadly one tube melts into the next where they part)
    const wood = (x, y, z) => { const out = Math.max(lo[0] - x, x - hi[0], lo[1] - z, z - hi[1], foot - 0.1 - y, y - ytop - 0.05) - 2.2 * R0; if (out > 0.3) return out;
      let d = 9; for (const A of axes) { const m = 0.6 * R0 + 0.1, bx = Math.max(A.lo[0] - m - x, x - A.hi[0] - m, A.lo[1] - m - y, y - A.hi[1] - m, A.lo[2] - m - z, z - A.hi[2] - m); if (bx > d + KS) continue;
        const e = one(A, x, y, z); if (e - d < KS) { const hh = Math.max(0, Math.min(1, 0.5 + 0.5 * (e - d) / KS)); d = e * (1 - hh) + d * hh - KS * hh * (1 - hh); } else d = Math.min(d, e); }
      for (const k of knots) { const kd = Hy(x - k[0], y - k[1], z - k[2]) - k[3], hh = Math.max(0, Math.min(1, 0.5 + 0.5 * (kd - d) / 0.02)); d = d * hh + kd * (1 - hh) - 0.02 * hh * (1 - hh); }
      return d; };
    const F = gr ? (x, y, z) => Math.min(wood(x, y, z), gr(x, y, z)) : wood;
    const mid = trunk[Math.floor(trunk.length / 3)], Lb = f0.layerAt(mid[0], mid[1], mid[2]);
    Object.assign(F, f0, { layerAt: (x, y, z) => (gr && gr(x, y, z) < wood(x, y, z) ? 5 : Lb) });
    t.axes = axes.map((A) => ({ line: A.line.map((p) => p.slice()), r0: A.r0, parent: A.parent, at: A.at }));
    t.axis = t.axes[0].line;
    S[0][1] = F; }
  // (the wind the wood grew in, handed on to the canopy, so leaves and wood answer the one direction)
  if (w.wind) S[0][1].tree.wind = { az: w.windAz || 0, s: w.wind };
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
