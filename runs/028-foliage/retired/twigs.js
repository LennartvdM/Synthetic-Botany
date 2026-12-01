// Branchlets, and the foliage that sits on them.
//
// The meshed branches are the CORE. Everything finer than them is flat: a branchlet is a ribbon, two-dimensional
// in section, that sprouts from a core branch, forks a couple of times, droops under itself and carries sprigs
// along its length. That is where the geometry budget goes -- a tree cannot afford tubes at this scale, and does
// not need them, because a twig seen against the sky is an edge and a silhouette, not a cylinder.
//
// This is the level that was missing. Plumes hung straight off the core tips floated free of the wood, because
// there was nothing between a thick horn and a leaf.
//
//   Twigs.build(tree, { from, every, len, fork, droop, sprigs, size, seed, R0 })
//
// Returns { stem, leaf }, each { pos, nrm, uv, col, idx, count }. Stems are untextured ribbons; leaves sample the
// sprig atlas. Wind rides in the colour channels of both -- R along the branchlet from its base, G a per-piece
// flutter, B a phase -- so a branchlet and the sprigs on it can sway together.
(function () {
  const H = Math.hypot;
  const unit = (v) => { const l = H(v[0], v[1], v[2]) || 1e-9; return [v[0] / l, v[1] / l, v[2] / l]; };
  const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const rng = (s) => { let x = s >>> 0 || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 100000) / 100000; }; };

  // The growth front. A sphere swelling from the foot of the tree: everything the clock drives reads its own
  // place from this, so the wood and the foliage share one front rather than each having its own.
  function front(tree) {
    const foot = [0, Infinity, 0]; let n = 0;
    for (const s of tree.strands) for (let k = 0; k < s.K; k++) {
      foot[0] += s.X[k * 3]; foot[2] += s.X[k * 3 + 2]; foot[1] = Math.min(foot[1], s.X[k * 3 + 1]); n++;
    }
    foot[0] /= Math.max(1, n); foot[2] /= Math.max(1, n);
    let scale = 1e-9;
    for (const s of tree.strands) for (let k = 0; k < s.K; k++)
      scale = Math.max(scale, H(s.X[k * 3] - foot[0], s.X[k * 3 + 1] - foot[1], s.X[k * 3 + 2] - foot[2]));
    return { foot, scale };
  }

  function build(tree, opt) {
    // THREE WAYS OF BREAKING A BULB, kept side by side because each makes a tree of its own. All three have
    // the same body: a few large smooth bulbs to a mass. They differ in what is concave.
    //   bites    hollows scooped out of the bulbs, a hollow tongue standing on the rim of each, and smaller
    //            tongues off the ends of those, some of them clear of everything
    //   blades   the bulbs left whole, and pointed blades with hollow flanks standing out of them, with
    //            smaller ones off their sides
    //   cups     no body: each bulb is an assembly of pleated cups set round its middle and opening outward,
    //            lips crossing, so the whole of it is hollows
    //   carved   (the first reading of that, kept: one solid bulb with hollows cut over the whole of it)
    const CUTS = {
      bites: { convexU: 0.35, spkN: 0, bites: 6, biteSpiral: 0, biteR: 0.62, biteDeep: 0.5, lipP: 0.65, lipS: 1.15, tongN: 0.5, tong2: 0.85 },
      blades: { convexU: 0.35, spkN: 1.2, spk2: 2, bites: 0, lipP: 0, tongN: 0 },
      cups: { cups: 11, spkN: 0, bites: 0, lipP: 0, tongN: 0.3, tong2: 0.7 },
      carved: { spkN: 0, bites: 14, biteSpiral: 1, biteR: 1.0, biteDeep: 0.4, biteFloor: 0.4, lipP: 0, tongN: 0.3, tong2: 0.7 } };
    const o = Object.assign({ cut: 'bites', from: 0.45, every: 0.045, len: 0.04, fork: 2, droop: 0.9, sag: 0.8, rise: 0.5, seg: 6,
      lean: 1.25, out: 0.4, hold: 0.55, wander: 0.1,
      orders: 3, kids: 2, shrink: 0.56, open: 1.5, distal: 2.0, sprout: 0.2, inner: 0.5,
      core: 1.4, cores: 1, bend: 0, ride: 0.4, long: 0.6, cant: 1.1, bow: 0.9, dish: 0.35, facets: 9, facets0: 28, ribs: 7, lobe: 0, pocket: 0.6, fine: 0, wob: 0.18, scallop: 0, bulbs: 12, bulb: 6.2, gens: 1, spawn: 10, taper: 0.7, reach: 0.6, flare: 0.7, fan: 1, grand: 1, fill: 0.59, lay: 1.3, round: 0.95, seek0: 0.2, bow0: 0.4, blush: 0.5, seek: 0.7, perk: 0.6, coreOn: 0, mid: null,
      sprigs: 0, size: 0.098, wide: 0.0082, seed: 23, R0: 0.2,
      node: 1, turn: 0, vigour: 0.8, pitch: 1.4, splay: 0.4, fall: 0.35, lie: 0, norm: 0.7, dome: 1, sink: 0.25, ghost: 1, bough: 1.4, share: 3, forkAt: 0.55, impale: 1, nBig: 7, nMed: 5, nSmall: 3, nIn: 4, pitchM: 1.6, innerM: 0.7, clearT: 1.6, shed: 0.5, sit: 0.1, massW: 0.6, massB: 0.75, massH: 0.55, skirt: 2.55, spread: 1.65, puff: 1, puffs: 1.3, puffL: 1.25, puffH: 0.85, puffF: 0.45, proud: 0.55, wobP: 0.12, knobs: 4, knobR: 0.5, slender: 80, tipSolid: 1, onCore: 1, ext: 0.5, massS: 1, massK: 2.1, massMin: 0.2, massMax: 1.0, allLimbs: 1, join: 0.1, forks: 2, fanA: 0.6, sec: 0.7, ter: 0.45, ont: 1, bulbN: 0.42, bulbR: 0.8, bulbF: 0.1, spkN: 0, spk2: 2, spkR: 0.5, spkL: 1.5, spkFlat: 0.55, spkBend: 0.5, spkF: 0.72, cups: 0, yield: 1, gap: 0.03, seamT: 0.3, cupSpan: 2.2, cupIn: 0.3, cupR: 0.62, cupD: 0.6, cupFlute: 0.13, cupF: 0.55, tongN: 0.4, tong2: 0.7, bites: 6, biteR: 0.62, biteDeep: 0.5, biteFloor: 0.45, lipP: 0.55, lipS: 1.3, tongS: 0.5, bowT: 0.7, root: 0.22, tUp: 0.55, tOut: 0.45, uneven: 1, convexU: 1, central: 2.2, overMass: 1.45, overPart: 1.4, cupMin: 0.08, tongMin: 0.2, padT: 0.3, coverT: 0.18, kink: 0.035, stout: 0.09, worth: 3.5, cellN: 4, cellE0: 2.7, cellQ: 0.797, biteSpiral: 0, company: 0.35, tiers: 1, secondary: 0, seatGap: 0.16, shadeDrop: 0.9, shadeSmall: 0.5, sprouts: 6, low: 0.55, droopB: 0.45, sinkLo: 0.35, openT: 1.7, sideLight: 0.6, stand: 0.25, riseB: 0.16, leafless: 0, elbow: 0.09, part: 0.5, elbowK: 0.45, collar: 0.3, shadeK: 0.9, reachMax: 0.6, ragged: 0.3, fanMax: 0.5, frail: 100000, cropU: 0.75, rootQ: 0.3, sinkM: 1.2, seekM: 0.12, cantM: 0.3, belly: 0, lump: 0, body: 0, bodyF: 0.35, coreM: 0.82, lumpR: 0.44, embed: 0.3, fluteOn: 1, domeB: 0.15, tipLen: 1.3, taper2: 0.58, tuft: 2, hide: 0.75, crest: 0.62, brow: 0.45, light: 1.3, rim: 0.4, vary: 0.12, bunch: 0.6, prune: 0.3, wave: 0.72, tier: 0.14, shade: 0.8, curve: 1.1, span: 1.6, tuck: 0.26, sky: 0.56, skew: 1.3 }, CUTS[(opt && opt.cut) || 'bites'] || {}, opt);
    const r = rng(o.seed * 374761393), rv = rng(o.seed * 2654435761 + 17);

    // where a branchlet may sprout: along a core branch, once the wood is thin enough to carry one
    const seats = [];
    for (const s of tree.strands) {
      if (s.loop) continue; let since = 1e9, gap = o.every;
      // `vigour`: how unevenly limbs carry foliage. Drawn once per strand, so one limb is thick with it and
      // its neighbour thin. Spread evenly over every branch end the crown averages into one smooth dome;
      // the references lobe, because each limb pushes a bulge of its own and the gaps between them are as
      // much the silhouette as the bulges are.
      const vig = Math.pow(0.12 + 0.88 * rv(), o.vigour);
      for (let k = Math.max(s.root, 1); k < s.K; k++) {
        const rho = s.rho[k]; if (rho > o.from * o.R0) { since = 1e9; continue; }
        const p = [s.X[k * 3], s.X[k * 3 + 1], s.X[k * 3 + 2]];
        const step = H(p[0] - s.X[k * 3 - 3], p[1] - s.X[k * 3 - 2], p[2] - s.X[k * 3 - 1]);
        // `bunch`: the chance the next gap is a short one, so branchlets come in clusters with bare wood
        // between rather than at a constant interval, which is a comb and not a branch.
        // It was off for a round, because at `every` 0.03 the gaps were ALREADY at the strand's own sample
        // spacing: a gap shorter than that is not shorter, so the short gap could not shorten, only the long
        // one could lengthen, and the dial thinned the crown by a quarter instead of clustering it. Moving the
        // seats apart to bare the prime branches is what made it usable again -- at 0.038 there is room below
        // the mean for a short gap to be short.
        // Before that it was a heavy-tailed gap, which did not cluster either: powering a uniform draw by 3
        // gives a tail of only 2.2x the mean.
        // drawn ONCE when a seat is taken and held until the next, not redrawn every step: redrawn, the seat
        // fires on the smallest of a dozen draws and the dial reads as "more seats" whatever its shape.
        since += step; if (since < gap) continue;
        since = 0; gap = o.bunch ? (r() < o.bunch ? o.every * 0.2 : o.every * (1 + 1.7 * o.bunch)) : o.every;
        // Where along the branch. A tree carries its fine wood at the ends, not evenly down its length;
        // without this every branch is furred along its whole run and the tree is a hairy hand. But pushed
        // too far the other way -- `distal` 3.5, seats only in the last fifth -- the foliage sits BEYOND the
        // branch and the branch stops at it: a lollipop. A plume should start halfway into its branch and the
        // branch should end halfway into the plume, which means seats back along the wood, not only at its
        // tip. What bares the prime branches is `prune`, `bunch` and `every`, not this.
        const tipness = (k - s.root) / Math.max(1, s.K - 1 - s.root);
        if (r() > Math.pow(tipness, o.distal) * vig) continue;
        const q = [s.X[k * 3 - 3], s.X[k * 3 - 2], s.X[k * 3 - 1]];
        seats.push({ p, rho, s, k, d: unit([p[0] - q[0], p[1] - q[1], p[2] - q[2]]), o: s.O[k] || [0, 1, 0],
          grow: Math.min(1, (1 - rho / (o.from * o.R0)) * 1.3 + 0.25) });
      }
    }
    // the middle of the canopy: cards turn their faces away from it. On a whole tree the seats give it; a bench
    // that grows one branchlet has to say where the rest of the tree would have been, or every card faces up.
    const mid = o.mid ? o.mid.slice() : [0, 0, 0];
    if (!o.mid) for (const s of seats) for (let i = 0; i < 3; i++) mid[i] += s.p[i] / Math.max(1, seats.length);

    // How far out each seat is from the foot of the tree. Nothing in the form depends on it: it is the order in
    // which the foliage is DUE, for a growth that unfolds rather than appearing all at once. A spherical front
    // from the foot travels up and out, which is the order a tree's own growth would take if it took no time.
    // Measured from the foot over ALL the wood, not over the seats: the wood then occupies the first part of
    // the front and the foliage the last, and one clock drives both. Normalised over the seats alone the
    // foliage fills the whole clock and a tree with growing wood would finish its trunk and its leaves at once.
    {
      const F = front(tree);
      for (const st of seats) st.far = H(st.p[0] - F.foot[0], st.p[1] - F.foot[1], st.p[2] - F.foot[2]) / F.scale;
    }

    // How ENCLOSED each seat is by the rest of the foliage. This is the coherent half of the shading, and the
    // baked cells cannot supply it: every card carries the same ball of shade wherever it ends up, so two
    // cards side by side give two dark middles with a LIGHT seam between them -- and that seam is a crevice,
    // the one place that should be darkest. Shading that belongs to the card fights the volume.
    //
    // Depth from the crown's middle was tried first and does almost nothing, because `rim` has already culled
    // the inner seats: the crown IS a shell, and a shell-depth term on a shell is flat. What reads as volume
    // is local crowding -- a clump dark through its core and lighter at its edge, and darkest of all where two
    // clumps meet, which is what makes them read as two clumps and not one wall.
    if (seats.length > 2) {
      const rad = Math.max(1e-4, o.len * o.span), inv = 1 / rad, grid = new Map();
      const key = (p) => (Math.floor(p[0] * inv) * 73856093 ^ Math.floor(p[1] * inv) * 19349663 ^ Math.floor(p[2] * inv) * 83492791);
      seats.forEach((st, i) => { const k = key(st.p); const g = grid.get(k); if (g) g.push(i); else grid.set(k, [i]); });
      const dens = new Float64Array(seats.length);
      for (let i = 0; i < seats.length; i++) {
        const p = seats[i].p;
        for (let ax = -1; ax <= 1; ax++) for (let ay = -1; ay <= 1; ay++) for (let az = -1; az <= 1; az++) {
          const g = grid.get(key([p[0] + ax * rad, p[1] + ay * rad, p[2] + az * rad]));
          if (!g) continue;
          for (const j of g) {
            if (j === i) continue;
            const q = H(p[0] - seats[j].p[0], p[1] - seats[j].p[1], p[2] - seats[j].p[2]);
            if (q < rad) { const w = 1 - q * inv; dens[i] += w * w; }
          }
        }
      }
      // Stretched between two quantiles, not divided by one. Divided by a high quantile the least crowded
      // piece still comes out part-shaded, so the whole canopy darkens together and the spread stays narrow --
      // which is a canopy that is dimmer, not one with form in it. Between the quartile and the ninetieth, the
      // open quarter is fully lit and only the crowded end goes dark.
      const sorted = Array.from(dens).sort((x, y) => x - y), at = (q) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))];
      const lo = at(0.25), hi = Math.max(lo + 1e-6, at(0.9));
      for (let i = 0; i < seats.length; i++) seats[i].occ = Math.max(0, Math.min(1, (dens[i] - lo) / (hi - lo)));
    }

    // And the cue a canopy cannot do without, which needs no sun to know: down is down. The underside of a
    // crown is dark and its top is lit, and every piece in the tree agrees about which way that runs -- which
    // is what makes the whole mass read as one solid rather than as a swarm of separately shaded cards.
    let cy0 = Infinity, cy1 = -Infinity;
    for (const st of seats) { cy0 = Math.min(cy0, st.p[1]); cy1 = Math.max(cy1, st.p[1]); }
    const span2 = Math.max(1e-6, cy1 - cy0);
    const sky = (y) => 1 + o.sky * (Math.pow(Math.max(0, Math.min(1, (y - cy0) / span2)), o.skew) - 0.5);

    // Where the light is. Nothing above asks how deep in the crown a seat sits -- only how thick its wood is and
    // how near the end of its branch -- so wood thin enough at the bottom of the tree is furred like wood at the
    // top, and a tree carries foliage down to its root plate where it would long since have shed it.
    // `light` is how much of that falls to height within the crown, `rim` how much to distance from its middle.
    // Both read the crown the seats themselves describe, so nothing is placed: the shape of the lit region comes
    // out of where the wood went.
    if ((o.light || o.rim) && seats.length > 2) {
      let y0 = Infinity, y1 = -Infinity, rmax = 1e-9;
      for (const s of seats) {
        y0 = Math.min(y0, s.p[1]); y1 = Math.max(y1, s.p[1]);
        rmax = Math.max(rmax, H(s.p[0] - mid[0], 0, s.p[2] - mid[2]));
      }
      const keep = [];
      for (const s of seats) {
        const up = (s.p[1] - y0) / Math.max(1e-9, y1 - y0);
        const out = H(s.p[0] - mid[0], 0, s.p[2] - mid[2]) / rmax;
        const p = Math.pow(0.08 + 0.92 * up, o.light) * Math.pow(0.12 + 0.88 * out, o.rim);
        if (r() < p) keep.push(s);
      }
      seats.length = 0; for (const s of keep) seats.push(s);
    }

    // grow one branchlet: a drooping path that forks. returns a list of segments as {a,b,t0,t1,wa,wb}
    const paths = [];
    const grow = (p0, d0, L, depth, t0, far, occ) => {
      let p = p0.slice(), d = d0.slice();
      const n = o.seg, pts = [p.slice()];
      for (let i = 1; i <= n; i++) {
        const u = i / n;
        // it holds the line it set out on -- `hold` pulls back toward d0 every step -- so a branchlet reads as a
        // continuation of its branch and not as a wire stuck into it. Only droop and a little noise bend it.
        // Weight. `droop` pulls the branchlet down harder the further out it gets, and `sag` is how much of
        // that is carried by the WHOLE system rather than only its own stem: a child of a drooping branchlet
        // starts from a direction that is already falling, so the outer parts of a system hang well below the
        // twig that holds them. Without it everything radiates out and up, the crown's underside ends flat,
        // and a canopy reads as a cap set on a trunk rather than a mass hung off it.
        // `rise` turns the last of a branchlet back up, which is what the end of a real one does and what
        // keeps a drooping crown from reading as a wilted one.
        const pull = o.droop * (u * u * (1 + o.sag * depth) - o.rise * Math.pow(u, 6));
        d = unit([0, 1, 2].map((c) => d[c] + o.hold * (d0[c] - d[c]) + (r() - 0.5) * o.wander - (c === 1 ? pull * 0.9 : 0)));
        p = [p[0] + d[0] * L / n, p[1] + d[1] * L / n, p[2] + d[2] * L / n];
        pts.push(p.slice());
      }
      paths.push({ pts, t0, t1: t0 + 1, depth, L, far, occ });
      // The hierarchy. Each order is shorter than its parent and there are more of them, and they leave at a wider
      // angle, so the thing opens out toward its end instead of running on as one wire. That is the burst: little
      // at the base of a branchlet and a spray at the end of it.
      if (depth + 1 < o.orders) {
        const kids = depth === 0 ? o.kids : Math.max(1, o.kids - (r() < 0.35 ? 1 : 0));
        for (let c = 0; c < kids; c++) {
          // `sprout`: how far along its parent the earliest child may leave. Held late, every order leaves in
          // the outer half of the one before it, and the leaves end up in the last quarter of the system with
          // bare wire behind them -- a stick with a tuft on the end.
          const at = Math.max(1, Math.round(n * (o.sprout + (0.95 - o.sprout) * r())));
          const dd = unit([pts[Math.min(n, at)][0] - pts[at - 1][0], pts[Math.min(n, at)][1] - pts[at - 1][1], pts[Math.min(n, at)][2] - pts[at - 1][2]]);
          const side = unit(cross3(dd, Math.abs(dd[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
          const ph = (c / kids) * Math.PI * 2 + r() * 1.1;
          const wide = o.out * o.open * (0.7 + 0.6 * r());
          const away = unit([0, 1, 2].map((i) => dd[i] * 1.0 + (side[i] * Math.cos(ph) + cross3(dd, side)[i] * Math.sin(ph)) * wide));
          grow(pts[at], away, L * o.shrink * (0.85 + 0.3 * r()), depth + 1, t0 + at / n, far, occ);
        }
      }
    };
    for (const s of seats) {
      if (r() > s.grow) continue;
      const side = unit(cross3(s.d, s.o));
      const ph = r() * Math.PI * 2;
      // along the branch first, out from it second: the trajectory of the core branch is what a branchlet obeys
      const out = unit([0, 1, 2].map((i) => s.d[i] * o.lean * (0.8 + 0.5 * r())
        + (s.o[i] * Math.cos(ph) + side[i] * Math.sin(ph)) * o.out * (0.6 + 0.8 * r())));
      grow(s.p, out, o.len * (0.7 + 0.6 * r()), 0, 0, s.far || 0, s.occ || 0);
    }
    if (!paths.length) return { stem: null, leaf: null, twigs: 0, sprigs: 0 };

    // stems: a flat ribbon per path, its plane turned to face out of the canopy so a twig reads as an edge
    // Two ribbons crossed at right angles, not one. A card may be flat because a leaf is flat; a twig is a line,
    // and a single ribbon seen edge-on is a hairline. A limb's worth of them edge-on at once is a hatched smear
    // across the canopy, which is what the close views kept showing.
    let sv = 0, si = 0;
    for (const pa of paths) sv += pa.pts.length * 4, si += (pa.pts.length - 1) * 12;
    const sp = new Float32Array(sv * 3), sn = new Float32Array(sv * 3), su = new Float32Array(sv * 2), sc = new Float32Array(sv * 3), st = new Float32Array(sv * 3), sidx = new Uint32Array(si);
    // when each piece is due, what it swings from, and what it swings about
    const sb = new Float32Array(sv), svp = new Float32Array(sv * 3), sax = new Float32Array(sv * 3);
    // `wave` is how much of the order comes from the front travelling out of the tree and how much from the
    // branchlet's own inside-out. All of the first and none of the second is a tree that blinks on in rings.
    // `tier` holds the two sheets back behind the wood that carries them, so a branchlet draws itself first and
    // clothes itself after, rather than everything arriving at once in the same place.
    const due = (far, local, off) => far * o.wave + Math.min(1, local) * (1 - o.wave) + (off || 0) * o.tier;
    // `tuck`: how much darker a piece is for sitting INBOARD on its branchlet. This is the cue that was
    // missing. The tier split cannot carry the depth, because at this density the blocker is mostly hidden
    // behind the garnish and darkening it moves few pixels; what the eye sees is fronds, and they were all one
    // value. Every branchlet now runs dark at its inside to lit at its tips, and since every branchlet obeys
    // the same rule the clumps read as clumps -- a lit rim over a dark core, all of them turned the same way
    // out of the mass, which is what makes the combination read as volume rather than as scatter.
    // CENTRED on 1, not falling from it. A term that can only multiply down can only dim: it takes the lit
    // parts with it and the spread NARROWS, which is the opposite of shading. Measured on the renders, every
    // one-sided version lowered both the mean and the standard deviation against no shading at all. Centred,
    // the exposed pieces lift above 1 and the enclosed ones sink below, and the contrast is built rather than
    // spent. `lift` in the atlas drops the whole leaf palette to leave headroom for the lifting.
    const tuck = (local) => 1 + o.tuck * (Math.min(1, local) - 0.5);
    let a = 0, b = 0;
    const leafAt = [];
    for (const pa of paths) {
      // `vary`: one tone per branchlet, carried by its stem, its plumes and its sprigs alike. A canopy built
      // from one texture is one value everywhere however many cards are in it; a tone per branchlet gives it the
      // patchiness a crown has, and costs a vertex attribute rather than a second texture.
      const base = a, N = pa.pts.length, flut = r(), phase = r();
      const piv = pa.pts[0]; let ax0 = null;
      // centred, not one-sided: a tone drawn from [1 - vary, 1] only ever darkens, so the crown goes dimmer
      // rather than patchier, and a measure of its spread comes back saying the values narrowed.
      // the crown's own shade, times the branchlet's own tone. Every piece in a crowded part of the crown is
      // dark and every piece standing clear of its neighbours is lit, whatever its texture says, so the cards
      // reinforce one another into a mass instead of each reading as its own little ball.
      pa.tone = 1 + o.vary * (r() - 0.5);
      const away = unit([pa.pts[0][0] - mid[0], pa.pts[0][1] - mid[1] + 0.05, pa.pts[0][2] - mid[2]]);
      for (let i = 0; i < N; i++) {
        const u = i / (N - 1);
        const t = unit(i < N - 1 ? [pa.pts[i + 1][0] - pa.pts[i][0], pa.pts[i + 1][1] - pa.pts[i][1], pa.pts[i + 1][2] - pa.pts[i][2]]
                                 : [pa.pts[i][0] - pa.pts[i - 1][0], pa.pts[i][1] - pa.pts[i - 1][1], pa.pts[i][2] - pa.pts[i - 1][2]]);
        let n = unit([0, 1, 2].map((j) => away[j] - t[j] * (away[0] * t[0] + away[1] * t[1] + away[2] * t[2])));
        const across = unit(cross3(t, n));
        const w = o.wide * (1 - 0.72 * u) * (pa.depth ? 0.6 : 1);
        if (!ax0) ax0 = across.slice();
        for (let pl = 0; pl < 2; pl++) {
          const ax = pl ? n : across, nm = pl ? across : n;
          for (let e = 0; e < 2; e++) {
            const sx = e ? 1 : -1;
            sp[a * 3] = pa.pts[i][0] + ax[0] * w * sx; sp[a * 3 + 1] = pa.pts[i][1] + ax[1] * w * sx; sp[a * 3 + 2] = pa.pts[i][2] + ax[2] * w * sx;
            sn[a * 3] = nm[0]; sn[a * 3 + 1] = nm[1]; sn[a * 3 + 2] = nm[2];
            su[a * 2] = e; su[a * 2 + 1] = u;
            sc[a * 3] = pa.t0 * 0.3 + u * 0.7; sc[a * 3 + 1] = flut; sc[a * 3 + 2] = phase;
            st[a * 3] = st[a * 3 + 1] = st[a * 3 + 2] = pa.tone * tuck((pa.t0 + u) / 2.2) * sky(pa.pts[i][1]);
            // a stem's own vertices are due in order along it, so it draws itself outward from its base rather
            // than appearing whole
            sb[a] = due(pa.far || 0, (pa.t0 + u) / 2.2);
            for (let j = 0; j < 3; j++) { svp[a * 3 + j] = piv[j]; sax[a * 3 + j] = (ax0 || across)[j]; }
            a++;
          }
        }
        if (i < N - 1) for (let pl = 0; pl < 2; pl++) {
          const q = base + i * 4 + pl * 2, q2 = base + (i + 1) * 4 + pl * 2;
          sidx[b++] = q; sidx[b++] = q + 1; sidx[b++] = q2;
          sidx[b++] = q + 1; sidx[b++] = q2 + 1; sidx[b++] = q2; }
        // sprigs sit along the branchlet, not at its tip, and alternate sides as leaves do
        // leaves ride the outer orders. An inner branchlet is structure; the mass belongs at the ends of it.
        // the garnish thins with the crown too, or the plumes prune alone and the sprigs keep it solid
        const share = (pa.depth >= o.orders - 1 ? 1 : pa.depth === 0 ? o.inner : 0.45) * (1 - 0.55 * o.prune);
        // leaves sit at nodes along a twig, not evenly down every millimetre of it. `node` is how many steps
        // apart the nodes are, `turn` how far round the twig each node is turned from the last: 0 leaves it to
        // chance, 0.5 puts the leaves in two ranks, 0.382 winds them up the twig as most plants do.
        if (i > 0 && i % o.node === 0) { const nd = i / o.node;
          for (let c = 0; c < o.sprigs; c++) if (r() < 0.5 * share * o.node) {
            const roll = o.turn ? (nd * o.turn + c / o.sprigs) * Math.PI * 2 : r() * Math.PI * 2;
            leafAt.push({ p: pa.pts[i], t, n, away, u, flut, phase, roll, tone: pa.tone, far: pa.far || 0, t0: pa.t0,
            side: (c + i) % 2 ? 1 : -1, small: pa.depth < o.orders - 1 });
          } }
      }
    }

    // TIER ONE: the core. A few big cards with the dense plume cell, sitting inside each branchlet system where
    // its wood is thickest. They are the mass -- they block, they hold the silhouette, they give the canopy a
    // solid middle. Nothing finer can do that job: a sparse sprig blown up only reads as a bigger sparse sprig.
    // THE CANOPY AS A CASCADE: a few large crude bulbs that ARE the body of it, and smaller shapes thrown
    // outward from each to break the edge up. The ramification belongs here, in space, where there is room
    // for it -- not inside a 512-pixel cell, which is where it has been living and where it never had the
    // room to be more than a fringe.
    //
    //   bulbs   how many big shapes carry the canopy
    //   gens    how many generations of smaller shapes come off each
    //   spawn   how many children a shape throws
    //   taper   how much smaller each generation is
    //   reach   how far a child sits from its parent, in parent radii
    //
    // A shape's generation also chooses its plume: cell 0 is drawn dense and fine for the bulbs, cell 3
    // sparse and coarse for the specks, with the leaf the same size in the world throughout.
    const coreAt = [];
    let nbUsed = 0;
    if (seats.length) {
      // the bulbs' seats, by furthest-point sampling, so they spread over the crown instead of clumping
      // wherever the wood happens to be thickest
      const NB = Math.max(1, Math.min(o.bulbs, seats.length));
      const pick = [Math.floor(rv() * seats.length)];
      while (pick.length < NB) {
        let best = 0, bd = -1;
        for (let i = 0; i < seats.length; i++) {
          let dm = Infinity;
          for (const j of pick) dm = Math.min(dm, H(seats[i].p[0] - seats[j].p[0], seats[i].p[1] - seats[j].p[1], seats[i].p[2] - seats[j].p[2]));
          if (dm > bd) { bd = dm; best = i; }
        }
        pick.push(best);
      }
      // The bulbs sit AT the sampled seats, pushed a little outward from the crown's middle by `flare`.
      //
      // They sat at the middle of the group of seats that joined each one, which sounds better and is
      // worse: the centroid of a group pulls inward, and six centroids of six groups that tile a crown
      // all land near that crown's own middle. Every bulb ended up stacked in the same place, which undid
      // the furthest-point sampling on the line after it was done. The sampled seat is already spread by
      // construction; nothing further is needed but to move it out to where the canopy's surface is.
      const ctr = [0, 0, 0];
      for (const st of seats) for (let i = 0; i < 3; i++) ctr[i] += st.p[i] / seats.length;
      let crownR = 1e-6;
      for (const st of seats) crownR = Math.max(crownR, H(st.p[0] - ctr[0], st.p[1] - ctr[1], st.p[2] - ctr[2]));
      const hub = pick.map((i) => [0, 1, 2].map((j) => ctr[j] + (seats[i].p[j] - ctr[j]) * o.flare));
      // SIZED FROM ITS OWN NEIGHBOURHOOD, so the canopy dilates the BRANCHES rather than filling a sphere.
      //
      // crownR / sqrt(N) is a global number: it asks how big a shape must be to tile a crown of that radius
      // and takes no account of where the wood runs. Shapes near a thick cluster of branches come out the
      // same size as one on a limb reaching into open air, the canopy fills the crown's bounding volume, and
      // the result is a ball with the wood somewhere inside it.
      //
      // The distance to the nearest other shape is a local number. Where branches crowd it is small and the
      // shapes are small; along a limb on its own it is large and the shape is large. Every shape covers its
      // own patch of branch and reaches a bit past it, so the canopy is the wood dilated -- and because the
      // branches fan outward and down, what that dilation makes is a wide dome rather than a ball.
      const rad = hub.map((h, k) => {
        let dn = Infinity;
        for (let j = 0; j < hub.length; j++) if (j !== k)
          dn = Math.min(dn, H(h[0] - hub[j][0], h[1] - hub[j][1], h[2] - hub[j][2]));
        return isFinite(dn) && dn > 1e-6 ? dn * 0.5 : crownR / Math.sqrt(NB);
      });

      const grow2 = (p, size, gen, seat, hubI) => {
        const away = unit([p[0] - mid[0], p[1] - mid[1] + 0.05, p[2] - mid[2]]);
        // A bulb is ROUND and does not chase the sky. `long` 0.6 makes a card two-thirds as tall as it is
        // wide, and `seek` turns its face up; six of those are six horizontal plates stacked through each
        // other, which is what the first cascade drew. The specks keep both, since a speck IS a leaf spray
        // and a leaf spray is held to the light; a bulb is a volume and has no business being a plate.
        // `fan`: how far the canopy spreads ACROSS, measured from the crown's own middle and applied to the
        // horizontal offset only. Height is left exactly as it is, because the two are separate complaints
        // and a single size dial answers neither: shrinking a card pulls the crown in and down together.
        // Below 1 the canopy draws in over the wood; above 1 it reaches past it. It moves the shape, it does
        // not squash it, so a card keeps its proportions and a leaf keeps its own.
        const pf = [ctr[0] + (p[0] - ctr[0]) * o.fan, p[1], ctr[2] + (p[2] - ctr[2]) * o.fan];
        const f = gen / Math.max(1, o.gens);
        coreAt.push({ p: pf, t: seat.d, away, u: 0.5, L: size, size, cell: Math.min(3, gen),
          asp: o.round + (o.long - o.round) * f, sk: o.seek0 + (o.seek - o.seek0) * f,
          bw: o.bow0 + (o.bow - o.bow0) * f, f, hub: hubI, seat,
          tone: 1, far: seat.far || 0, t0: 0 });
        if (gen >= o.gens) return;
        const n = Math.max(1, Math.round(o.spawn * (1 + 0.6 * (r() - 0.5))));
        for (let c = 0; c < n; c++) {
          // thrown outward, with a wide jitter: a child that only goes straight out makes a starburst
          const a = r() * Math.PI * 2, z = 0.15 + 0.85 * r();
          const sp = Math.sqrt(1 - z * z), side = unit(cross3(away, Math.abs(away[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
          const up2 = cross3(away, side);
          const dir = unit([0, 1, 2].map((i) => away[i] * z + (side[i] * Math.cos(a) + up2[i] * Math.sin(a)) * sp));
          const step = size * o.reach * (0.7 + 0.6 * r());
          grow2([p[0] + dir[0] * step, p[1] + dir[1] * step, p[2] + dir[2] * step], size * o.taper, gen + 1, seat, hubI);
        }
      };
      nbUsed = hub.length;
      for (let k = 0; k < hub.length; k++) {
        const seat = seats[pick[k]];
        grow2(hub[k], Math.max(0.12, rad[k] * o.bulb), 0, seat, k);  // rad is crownR/sqrt(NB)
      }
    }

    // A SPOON, not a sheet.
    //
    // The sub-plume in the references is a deep curved shell -- a spoon, or a flute -- and several of them
    // nest into one plume. A flat card cannot be that at any size, and three faults that would not go away
    // are all the same fault: a flat card has no silhouette edge-on, flat cards stack parallel so the ones
    // behind pay for nothing, and a flat card has one normal so its shading has to be painted on. A shell
    // has a silhouette from every angle, shells nest instead of stacking, and a shell's normal turns across
    // its own surface, which is shading that is there rather than drawn.
    //
    //   `bow`    how deep the shell is, as a fraction of its size. 0 is the old flat card.
    //   `dish`   0 a flute, curved across and straight along; 1 a spoon, curved both ways.
    //   `facets` how many vertices across. The whole cost of this: 4 vertices become `facets` squared-ish.
    // Allocation is sized for the BIGGEST shell any card can ask for, because a bulb and a speck no longer
    // carry the same mesh. A bulb is the thing being looked at and can afford vertices; a speck is a few
    // leaves at the edge of the crown and cannot justify them. `facets0` is the bulb's, `facets` the
    // speck's, and the generations run between.
    const MU = Math.max(2, Math.round(Math.max(o.facets0, o.facets)));
    const MV = Math.max(2, Math.round(Math.max(o.facets0, o.facets) * 0.8));
    const CV = MU * MV, CI = (MU - 1) * (MV - 1) * 6;

    // `grand`: the finished canopy made larger or smaller WITHOUT MOVING IT. Every drawn shell's place is
    // scaled from the canopy's own centre of gravity and its size by the same factor, and its facing is left
    // alone, so what comes out is the same canopy at another size, hanging where it hung.
    //
    // The first version scaled the hubs from a point low in the crown, and the canopy went up as it grew: a
    // cloud over a tree. Anchoring at the crown's middle would not have held it either, because a shell rides
    // above its seat by `perk` of its OWN size, so larger shells sit higher whatever the hubs do. The centre
    // has to be taken from where the shells actually are, lift included, and the scaling done after the
    // cascade rather than before it.
    //
    // It is a LINEAR factor. Twice the canopy to the eye is twice its area, which is the square root of two.
    const cog = [0, 0, 0], stat = {};
    { let n = 0;
      for (const C of coreAt) { if (o.ghost && C.cell === 0 && !C.body) continue;
        cog[0] += C.p[0]; cog[1] += C.p[1] + o.perk * C.size; cog[2] += C.p[2]; n++; }
      if (n) for (let i = 0; i < 3; i++) cog[i] /= n;
      // the canopy and the wood, each as a few plain lengths, taken BEFORE any scaling: what there is to
      // choose from when deciding what "large against the wood" should mean
      { let r2 = 0, hs = 0, m = 0;
        for (const C of coreAt) { if (o.ghost && C.cell === 0 && !C.body) continue;
          r2 += (C.p[0] - cog[0]) ** 2 + (C.p[1] + o.perk * C.size - cog[1]) ** 2 + (C.p[2] - cog[2]) ** 2; hs += 0.62 * C.size; m++; }
        stat.canopyR = m ? Math.sqrt(r2 / m) + hs / m : 0;
        let y0 = Infinity, y1 = -Infinity, ax = 0, az = 0, sr = 0, lo = Infinity, hi = -Infinity;
        for (const st of tree.strands) for (let k = 0; k < st.K; k++) { const y = st.X[k * 3 + 1]; y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        for (const st of seats) { ax += st.p[0] / seats.length; az += st.p[2] / seats.length; lo = Math.min(lo, st.p[1]); hi = Math.max(hi, st.p[1]); }
        for (const st of seats) sr = Math.max(sr, H(st.p[0] - ax, st.p[2] - az, 0));
        stat.woodH = y1 - y0; stat.limbR = sr; stat.crownH = hi - lo; stat.trunkH = lo - y0;
        // HOW LARGE, DECIDED AGAINST THE WOOD rather than by a factor. One factor does not suit two trees: a
        // canopy that was already big against its wood is drowned by the factor that suits a small one.
        // `fill` is the canopy's radius as a fraction of the wood's height, and the tree is brought to it.
        // `grand` multiplies whatever that decides, so it remains a plain "larger" on top.
        //
        // There was a second term, a clearance under the canopy, taken from its LOWEST shell. It capped the
        // one tree that looked right and passed the one whose canopy pours to the ground, because a single
        // stray flute beside a trunk sets a minimum and a mass of foliage hanging low does not. A minimum
        // over shapes describes one shape. It is gone rather than left as a dial that says the wrong thing.
        let k = o.grand;
        if (o.fill > 0 && stat.canopyR > 1e-6) k *= o.fill * stat.woodH / stat.canopyR;
        stat.k = k; }
      // `lay`: how far the canopy lies down. The shells' places are stretched across by it and drawn in by it
      // in height, about the same centre of gravity, so the canopy changes its proportions without changing
      // where it hangs or, roughly, how much of it there is -- wider by the factor, lower by the same. The
      // shells themselves are not squashed: each keeps its own size and shape, only their arrangement lies
      // flatter, the way a crown spreads by its boughs reaching out and not by its leaves stretching.
      const kh = stat.k * o.lay, kv = stat.k / o.lay;
      if (n && (stat.k !== 1 || o.lay !== 1)) for (const C of coreAt) {
        C.p[0] = cog[0] + (C.p[0] - cog[0]) * kh; C.p[2] = cog[2] + (C.p[2] - cog[2]) * kh;
        // in height it is the shell's lifted centre that is placed, since that is what the centre of gravity
        // was taken from; with `lay` at 1 this is the plain similarity it was
        C.p[1] = cog[1] + (C.p[1] + o.perk * C.size - cog[1]) * kv - o.perk * C.size * stat.k;
        C.size *= stat.k; C.L *= stat.k;
      }
      // how wide the canopy is against how tall, as the spread of its shells about their middle
      { let h2 = 0, v2 = 0, m = 0;
        for (const C of coreAt) { if (o.ghost && C.cell === 0 && !C.body) continue;
          h2 += ((C.p[0] - cog[0]) ** 2 + (C.p[2] - cog[2]) ** 2) / 2; v2 += (C.p[1] + o.perk * C.size - cog[1]) ** 2; m++; }
        stat.across = m ? Math.sqrt(h2 / m) : 0; stat.up = m ? Math.sqrt(v2 / m) : 0;
        stat.shape = stat.up > 1e-6 ? stat.across / stat.up : 0; } }

    // THE BOUGHS, AND THE FOLIAGE HUNG ON THEM.
    //
    // The clusters say where the masses of the canopy go and how large they are; that is the distribution
    // and it is kept. What changes is what a cluster is made of. It was a ball of flutes round a point with
    // a limb drawn up to it afterwards: foliage at the END of wood, and bare wood behind it. A tree's wood
    // runs THROUGH its foliage. So the limbs are built first, to the clusters and on past them to a tip, and
    // the flutes are hung along the limbs:
    //
    //   - large ones skewered round the middle of the cluster, the limb passing under their crests;
    //   - middling ones further out along it;
    //   - small ones at the tip and a little beyond, where a shoot thins.
    //
    // Sizes step down by the atlas's own `taper`, and each step takes the cell drawn for it, so a leaf is the
    // same size on a large flute and a small one and only the flute changes. That is the percolation that
    // was asked for at the start of all this, with something at last to percolate along: big inward, small
    // outward, down the wood.
    //
    // The limbs themselves: one bough to each gathering of clusters that lie the same side of the tree,
    // forking partway into a branch for each, thick by the pipe rule (a parent's cross-section is the sum of
    // its children's), rooted where the tree is thick enough to bear it. The first stretch of a bough is left
    // bare, so the wood shows where it leaves the trunk.
    //
    // (History, briefly, because each of these was drawn and looked at: a limb per cluster as thick as its
    // seat was a spray of wires; a stout limb per cluster was a dozen spokes from one place, seen from the
    // ground; gathered by where they ROOT, almost none gathered, since each roots far out on its own shoot.)
    const bg = { pos: [], nrm: [], tin: [], piv: [], idx: [] }, dbg = { tc: [] };
    if (o.bough > 0) {
      const rb = rng(o.seed * 40503 + 7);
      // THE TRUNK'S OWN COLOUR. The stem material is a dark, yellowish brown, right for a hairline twig seen
      // against the sky and wrong for a limb that continues the trunk: it read as a part attached. This is
      // the tint that takes that material's base (0x796d5f) to nine tenths of the clay's (0xe7e0d4), worked
      // in linear light per channel, so the limb is the trunk's wood, a little darker for being younger.
      const WOOD = [3.76, 4.22, 4.78];   // (a little warmer than the clay's own value: beside the trunk the drawn wood read cold)
      const tube = (pts, rad, sides, c0, c1) => {
        const base = bg.pos.length / 3, n = pts.length; let N = null;
        for (let i = 0; i < n; i++) {
          const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
          const T2 = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
          if (N) { const dn = N[0] * T2[0] + N[1] * T2[1] + N[2] * T2[2]; N = unit([N[0] - T2[0] * dn, N[1] - T2[1] * dn, N[2] - T2[2] * dn]); }
          else N = unit(cross3(T2, Math.abs(T2[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
          const B = cross3(T2, N), u = i / (n - 1), rr = rad(u), cc = c0 + (c1 - c0) * u;
          for (let k = 0; k < sides; k++) {
            const an = k / sides * Math.PI * 2, cs = Math.cos(an), sn2 = Math.sin(an);
            const nx = [N[0] * cs + B[0] * sn2, N[1] * cs + B[1] * sn2, N[2] * cs + B[2] * sn2];
            bg.pos.push(pts[i][0] + nx[0] * rr, pts[i][1] + nx[1] * rr, pts[i][2] + nx[2] * rr);
            bg.nrm.push(nx[0], nx[1], nx[2]); bg.tin.push(cc * WOOD[0], cc * WOOD[1], cc * WOOD[2]); bg.piv.push(pts[0][0], pts[0][1], pts[0][2]);
          }
        }
        for (let i = 0; i < n - 1; i++) for (let k = 0; k < sides; k++) {
          const a = base + i * sides + k, b = base + i * sides + (k + 1) % sides, c = a + sides, d = b + sides;
          bg.idx.push(a, c, b, b, c, d);
        }
      };
      const bez = (a, c, b, n) => { const out = [];
        for (let i = 0; i <= n; i++) { const t = i / n, w0 = (1 - t) * (1 - t), w1 = 2 * t * (1 - t), w2 = t * t;
          out.push([a[0] * w0 + c[0] * w1 + b[0] * w2, a[1] * w0 + c[1] * w1 + b[1] * w2, a[2] * w0 + c[2] * w1 + b[2] * w2]); }
        return out; };
      const mid2 = (C) => [C.p[0], C.p[1] + o.perk * C.size, C.p[2]];   // where a flute actually rides
      const ends = [];
      for (const G of coreAt) {
        if (G.cell !== 0 || !G.seat) continue;
        const kids = coreAt.filter((C) => C.hub === G.hub && C.cell > 0);
        if (!kids.length) continue;
        const e = [0, 0, 0]; let ms = 0;
        for (const C of kids) { const q = mid2(C); for (let i = 0; i < 3; i++) e[i] += q[i] / kids.length; ms += C.size / kids.length; }
        const st = G.seat.s, sp0 = G.seat.p, reach0 = H(e[0] - sp0[0], e[1] - sp0[1], e[2] - sp0[2]);
        const rt = Math.max(0.016, Math.min(0.05, 0.016 + 0.024 * reach0)) * o.bough;   // its own thickness, alone
        let R2 = 0; for (const C of kids) { const q = mid2(C); R2 += (Math.pow(q[0] - e[0], 2) + Math.pow(q[1] - e[1], 2) + Math.pow(q[2] - e[2], 2)) / kids.length; }
        ends.push({ e, ms, R: Math.sqrt(R2) + 0.45 * ms, hub: G.hub, seat: G.seat, far: G.far || 0, st, k: G.seat.k, rt });
      }
      // SHED. A cluster that has the crown over it stands in the crown's shade, and a tree does not keep
      // what it shades: the low inner limbs go first. `cover` is how much of a cluster lies under clusters
      // that are clear above it, and one covered by more than `shed` is let go, limb and all. Nothing says
      // where a cluster may be; each is asked only whether there is sky over it.
      for (const E of ends) { E.cover = 0;
        for (const F of ends) { if (F === E) continue;
          const dy = F.e[1] - E.e[1], dh = H(F.e[0] - E.e[0], 0, F.e[2] - E.e[2]);
          if (dy > 0.4 * (F.R + E.R)) E.cover += Math.max(0, 1 - dh / (F.R + E.R)); } }
      dbg.ends = ends.map((E) => ({ e: E.e.map((v) => +v.toFixed(2)), ms: +E.ms.toFixed(2), R: +E.R.toFixed(2), cover: +E.cover.toFixed(2) }));
      if (o.shed > 0 && !o.onCore) for (let i = ends.length - 1; i >= 0; i--) if (ends[i].cover > o.shed && ends.length > 3) ends.splice(i, 1);
      // ONE TREE, NOT TWO. Walked back from its seat until the wood was thick enough to bear it, a bough
      // rooted on the trunk, and the canopy was carried by a second set of limbs springing from the trunk's
      // top while the tree's own stood bare beside them, ending in points. A tree is one hierarchy: a branch
      // is the continuation of a limb, or leaves its side, and has no other place to come from. So a branch
      // now starts from its own limb, at the place nearest that limb's TIP where the limb is still as thick
      // as the branch -- the limb is the lower part of the branch -- and leaves along the limb's own line.
      const ys = seats.map((st) => st.p[1]).sort((a, b) => a - b), yLow = ys.length ? ys[Math.floor(ys.length * o.rootQ)] : 0;
      // A limb keeps its girth between forks and fines to a point only over its last stretch. So the walk
      // back from the tip stops where that fining stops -- where the wood is no thicker one step further
      // down -- and the branch is as thick as the limb is THERE, however much thicker it would like to be.
      // (Asked instead to go on until the wood was thick enough, it went back past the limb to the fork the
      // limb sprang from, and the second tree was still there.)
      const rootOf = (E, want) => { let k0 = E.st.K - 1; const rh = E.st.rho;
        while (k0 > E.st.root + 1 && rh[k0] < want && rh[k0 - 1] > rh[k0] * 1.03 && E.st.X[(k0 - 1) * 3 + 1] > yLow) k0--;
        const X = E.st.X; return { a: [X[k0 * 3], X[k0 * 3 + 1], X[k0 * 3 + 2]], rho: E.st.rho[k0], st: E.st, k: k0,
          d: unit([X[k0 * 3] - X[k0 * 3 - 3], X[k0 * 3 + 1] - X[k0 * 3 - 2], X[k0 * 3 + 2] - X[k0 * 3 - 1]]) }; };
      for (const E of ends) E.r = rootOf(E, E.rt);
      // GATHERED BY THE LIMB THEY GROW FROM. (They were gathered by which way they lay round the trunk, which
      // is how a second tree would be laid out.) Clusters seated on one limb share its continuation, which
      // forks to them; clusters on different limbs share nothing.
      const azi = (E) => Math.atan2(E.e[2] - cog[2], E.e[0] - cog[0]);
      ends.sort((x, y) => azi(x) - azi(y));
      const groups = [], byLimb = new Map();
      for (const E of ends) { let g = byLimb.get(E.st); if (!g) { g = { m: [] }; byLimb.set(E.st, g); groups.push(g); } g.m.push(E); }
      const limb = (a, d0, e, r0, r1, sway, sides, c0, c1) => {
        const L = H(e[0] - a[0], e[1] - a[1], e[2] - a[2]);
        if (L < 0.04) return [a, a, e];
        const c = [a[0] + d0[0] * L * 0.42, a[1] + d0[1] * L * 0.42 + L * 0.1, a[2] + d0[2] * L * 0.42];
        const pts = bez(a, c, e, 10);
        // not quite straight: two slow sways across it, nothing at either end
        const ax = unit([e[0] - a[0], e[1] - a[1], e[2] - a[2]]), s1 = unit(cross3(ax, Math.abs(ax[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), s2 = cross3(ax, s1);
        const f1 = rb() * 6.283, f2 = rb() * 6.283, amp = sway * L;
        for (let i = 1; i < pts.length - 1; i++) { const t = i / (pts.length - 1), env = Math.sin(Math.PI * t);
          const w1 = Math.sin(t * 7.1 + f1) * amp * env, w2 = Math.sin(t * 4.3 + f2) * amp * env;
          for (let j = 0; j < 3; j++) pts[i][j] += s1[j] * w1 + s2[j] * w2; }
        tube(pts, (u) => r0 + (r1 - r0) * u, sides, c0, c1);
        return pts;
      };
      // A BRANCH THAT PARTS FROM THE TRUNK. It leaves running nearly WITH the wood it leaves, turns out through
      // an elbow, and arrives going the way it will carry on: two directions, one at each end, and the curve
      // between them. Thick where it joins, in a collar, and its own girth beyond.
      const elbowLimb = (a, d0, e, d1, r0, r1, sides, c0, c1) => { const L = H(e[0] - a[0], e[1] - a[1], e[2] - a[2]), k0 = Math.min(L * o.elbowK, o.elbow * stat.woodH * 1.5), k1 = L * 0.38, pts = [];
        const p1 = [a[0] + d0[0] * k0, a[1] + d0[1] * k0, a[2] + d0[2] * k0], p2 = [e[0] - d1[0] * k1, e[1] - d1[1] * k1, e[2] - d1[2] * k1];
        for (let i = 0; i <= 24; i++) { const t = i / 24, m = 1 - t, b0 = m * m * m, b1 = 3 * m * m * t, b2 = 3 * m * t * t, b3 = t * t * t;
          pts.push([a[0] * b0 + p1[0] * b1 + p2[0] * b2 + e[0] * b3, a[1] * b0 + p1[1] * b1 + p2[1] * b2 + e[1] * b3, a[2] * b0 + p1[2] * b1 + p2[2] * b2 + e[2] * b3]); }
        // KINKED. A branch is not one sweep: it is stretches between the places it once forked or was cut
        // back to, and it turns a little at each. Two or three such places past the elbow, the branch set
        // off to one side at each and the other at the next, straight between; nothing at either end.
        if (o.kink > 0) { const ax = unit([e[0] - a[0], e[1] - a[1], e[2] - a[2]]), sd = unit(cross3(ax, [0, 1, 0])), up2 = cross3(sd, ax);
          const nK = 2 + (rb() < 0.5 ? 1 : 0), nodes = [[0.28, 0, 0]]; let sg = rb() < 0.5 ? 1 : -1;
          for (let q = 0; q < nK; q++) { const tq = 0.4 + 0.5 * (q + 0.25 + 0.5 * rb()) / nK, am = o.kink * L * (0.5 + rb()); nodes.push([tq, sg * am, (rb() - 0.35) * am * 0.9]); sg = -sg; }
          nodes.push([1, 0, 0]);
          for (let i = 1; i < pts.length - 1; i++) { const t = i / (pts.length - 1); if (t <= nodes[0][0]) continue;
            let q = 1; while (q < nodes.length - 1 && nodes[q][0] < t) q++;
            const n0 = nodes[q - 1], n1 = nodes[q], f = (t - n0[0]) / Math.max(1e-6, n1[0] - n0[0]), ds = n0[1] + (n1[1] - n0[1]) * f, du2 = n0[2] + (n1[2] - n0[2]) * f;
            for (let j = 0; j < 3; j++) pts[i][j] += sd[j] * ds + up2[j] * du2; } }
        tube(pts, (u) => (r0 + (r1 - r0) * Math.pow(u, 0.7)) * (1 + o.collar * Math.pow(1 - u, 5)), sides, c0, c1);
        return pts; };
      const endDir = (pts) => unit([pts[pts.length - 1][0] - pts[pts.length - 3][0], pts[pts.length - 1][1] - pts[pts.length - 3][1], pts[pts.length - 1][2] - pts[pts.length - 3][2]]);
      // a point a given distance along a run of points, and the way the run is going there
      const along = (pts, sAt) => { let acc = 0;
        for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = H(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
          if (acc + l >= sAt || i === pts.length - 1) { const f = l > 1e-9 ? Math.max(0, (sAt - acc) / l) : 0;
            return { p: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f], d: unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]) }; }
          acc += l; }
        return { p: pts[0].slice(), d: [0, 1, 0] }; };
      const runLen = (pts) => { let acc = 0; for (let i = 1; i < pts.length; i++) acc += H(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); return acc; };
      const flutes = [];
      // A MASS IS A VOLUME, AND A VOLUME IS BUILT, NOT SHADED.
      //
      // Hung at random round a point on the wood and all turned to the sky, seven flutes were seven plates
      // stacked like washing. Laid over a dome and each turned out of it they were a fan of open hoods: an
      // outside drawn round nothing. Light cannot model what is not there.
      //
      // First try at a body: ONE surface, the envelope of a loaf and a handful of balls set over it. It was
      // a volume, and plain light did model it, which nothing before it had managed. But it came out a low
      // rumpled pad, its one texture cell stretched over three times the surface the cell was drawn for, and
      // with the flutes laid back over it the flutes were all that could be seen. (`body`, kept, off.)
      //
      // So the atom changes. A flute is an open trough; a PUFF is a closed cap: the same patch drawn down
      // over two thirds of an egg, its crown turned OUT of the mass and its open rim buried IN it. A mass is
      // a cluster of puffs set over a low loaf standing on the wood -- long the way the limb runs, narrower
      // across, lower than either. Where two puffs meet they cut each other in a crease; where one stands
      // clear it shows a round flank. A puff is about the surface a flute was, so it takes the same cell and
      // its leaves are the size they were.
      //
      // The smallest masses, at the tips, stay flutes: a shoot's end is loose, and the stepping from closed
      // to open is the percolation.
      const GOLD = 2.399963;
      let padDim = 1;
      // UNEVEN ON PURPOSE. Every tier had been one recipe: a mass, two branch masses at one fixed share of it,
      // two twig masses at another, and the bulbs of a mass within a fifth of each other. A thing repeated at
      // one size reads as made. `vr(lo, hi)` is a size drawn between two bounds, evenly in RATIO (as often
      // halved as doubled), and `uneven` opens the bounds (1) or shuts them (0, everything as it was).
      const vr = (lo, hi) => Math.pow(lo * Math.pow(hi / lo, rb()), o.uneven);
      // ...but not the same for everything. A hollow form at twice the size is still a broken edge; a smooth
      // bulb at twice the size is a bigger balloon, and one of them takes over the tree. So what is CONVEX
      // (how large a mass is, how many bulbs it has, how far one leads the rest) is drawn through `vrB`,
      // whose bounds are narrowed by `convexU`; the kinds whose bulbs are smooth set that low, and the cups,
      // which have no convex surface at all, leave it at 1.
      const vrB = (lo, hi) => Math.pow(lo * Math.pow(hi / lo, rb()), o.uneven * o.convexU);
      const massAt = (run, sAt, n, size, cell, E, solid) => {
        if (o.leafless) return;
        const at = along(run, Math.max(0, Math.min(runLen(run), sAt)));
        const fl0 = H(at.d[0], 0, at.d[2]), a0 = rb() * 6.283;
        const lg = fl0 > 0.2 ? [at.d[0] / fl0, 0, at.d[2] / fl0] : [Math.cos(a0), 0, Math.sin(a0)], up = [0, 1, 0], cr = cross3(lg, up);
        const A = o.massW * size, B = A * o.massB, V = o.massH * size, M = Math.cbrt(A * B * V);
        const c = [at.p[0], at.p[1] + o.sit * size, at.p[2]];
        const toW = (e) => [lg[0] * e[0] + up[0] * e[1] + cr[0] * e[2], lg[1] * e[0] + up[1] * e[1] + cr[1] * e[2], lg[2] * e[0] + up[2] * e[1] + cr[2] * e[2]];
        // LARGE CONVEX, SMALL CONCAVE.
        //
        // A mass had become a dozen small rounded puffs with knobs on them: every form in it convex and every
        // form small, which is a boll of cotton whatever is done to its size. The two jobs had been given to
        // one shape. They are two shapes:
        //
        //   BULBS    few and large. One to three smooth eggs to a mass, each most of the mass across, cutting
        //            one another. They are the volume and nothing else. No knobs.
        //   TONGUES  what breaks the outline. An open trough rooted in a bulb's surface and standing out of
        //            it, leaning up and away, its HOLLOW turned outward so that what shows is a sharp rim and
        //            the shadow inside it. Then smaller tongues out of the ends of those. Convex gives the
        //            body; concave, percolating out of it and stepping down, gives the edge.
        //
        // The tongue is the flute, come back as the thing it was first asked to be.
        if (solid && o.ont) {
          const f0 = flutes.length;
          const bulbs = [], nb = Math.max(1, Math.min(5, Math.round(n * o.bulbN * vrB(0.55, 1.7)))), ph0 = rb() * 6.283, cl = Math.cos(o.spread);
          let lead = vrB(1.0, 1.45);
          const massCups = [];
          for (let n2 = 0; n2 < nb; n2++) {
            const cs = nb === 1 ? 0.92 : 1 - (1 - cl) * (n2 + 0.3 + 0.4 * rb()) / nb, sn = Math.sqrt(Math.max(0, 1 - cs * cs)), az = ph0 + n2 * GOLD + (rb() - 0.5) * 0.5;
            const d = [sn * Math.cos(az), cs, sn * Math.sin(az)], e = [d[0] * A, d[1] * V, d[2] * B], el = H(e[0], e[1], e[2]);
            const fB = o.overPart > 0 ? Math.min(lead, o.overPart) : lead, lr = o.bulbR * M * fB * (0.9 + 0.2 * rb()), qs = nb === 1 ? 0.15 : Math.max(0.1, (el - lr * o.proud) / el); lead *= vrB(0.5, 0.92);
            const bcell = Math.max(0, Math.min(3, cell - 1 + Math.round(Math.log(1 / Math.max(0.2, fB)) / Math.log(1 / o.taper2))));
            const nw = toW(unit([d[0] / A, d[1] / V, d[2] / B])), ew = toW(e);
            const lv = unit(cross3(nw, Math.abs(nw[1]) < 0.95 ? [0, 1, 0] : lg)), cv2 = cross3(lv, nw), tw = (rb() - 0.5) * 1.2;
            const pl = [0, 1, 2].map((k) => lv[k] * Math.cos(tw) + cv2[k] * Math.sin(tw)), pc = cross3(pl, nw);
            const q = [c[0] + ew[0] * qs, c[1] + ew[1] * qs, c[2] + ew[2] * qs], rad = [lr * o.puffL, lr * o.puffH, lr * o.puffL * o.long * 1.25];
            const bites = [], lips = [];
            const bph = rb() * 6.283;
            for (let bt = 0; bt < o.bites; bt++) { const th = o.biteSpiral ? Math.acos(1 - (1 - Math.cos(2.4)) * (bt + 0.5) / o.bites) : 0.15 + 1.5 * rb(), fi = o.biteSpiral ? bph + bt * GOLD : rb() * 6.283, dl = [Math.sin(th) * Math.cos(fi), Math.cos(th), Math.sin(th) * Math.sin(fi)];
              const el2 = [dl[0] * rad[0], dl[1] * rad[1], dl[2] * rad[2]], ln = H(el2[0], el2[1], el2[2]), rbt = o.biteR * lr * (0.7 + 0.6 * rb()) * vr(0.65, 1.4), far3 = (ln + rbt * (1 - o.biteDeep)) / ln;
              bites.push({ q: [el2[0] * far3, el2[1] * far3, el2[2] * far3], r: rbt }); lips.push({ dl, el2, rbt }); }
            bulbs.push({ c: q, fr: [pl, nw, pc], rad, lips, lr });
            // A BALL OF CUPS. No body at all: cups set round the bulb's middle, each opening straight out, their
            // lips crossing. What is seen from anywhere is a few hollows and the pleated rims between them.
            // NOTHING SMALLER THAN A FEW LEAVES ACROSS. Half the cups in a tree were under the size at which a
            // leaf at its true size still fits on one, and wore shrunken leaves. A cup is never drawn smaller
            // than `cupMin`; where a bulb's cups would be, it has FEWER of them at that size, about as much
            // surface as before. A small bulb is then a sprig of three or four cups and not a ball of nine.
            const few = Math.min(1, Math.pow(o.cupR * lr / o.cupMin, 2));
            if (o.cups > 0) { const nCup = Math.max(3, Math.round(Math.max(4, o.cups * vr(0.6, 1.4)) * few)), cph = rb() * 6.283, w3 = (v) => [pl[0] * v[0] + nw[0] * v[1] + pc[0] * v[2], pl[1] * v[0] + nw[1] * v[1] + pc[1] * v[2], pl[2] * v[0] + nw[2] * v[1] + pc[2] * v[2]];
              for (let cu = 0; cu < nCup; cu++) { const th = Math.acos(1 - (1 - Math.cos(o.cupSpan)) * (cu + 0.5) / nCup), fi = cph + cu * GOLD;
                const dl = unit([Math.sin(th) * Math.cos(fi) + (rb() - 0.5) * 0.25, Math.cos(th) + (rb() - 0.5) * 0.25, Math.sin(th) * Math.sin(fi) + (rb() - 0.5) * 0.25]);
                const el2 = [dl[0] * rad[0], dl[1] * rad[1], dl[2] * rad[2]], ax1 = w3(unit(el2)), eW = w3(el2), sc0 = (0.8 + 0.4 * rb()) * vr(0.6, 1.5), sc = Math.max(o.cupMin / (o.cupR * lr), o.overPart > 0 ? Math.min(sc0, o.overPart / fB) : sc0);
                (dbg.cupR = dbg.cupR || []).push(o.cupR * lr * sc);
                const a0 = unit(cross3(ax1, Math.abs(ax1[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), a2 = cross3(a0, ax1);
                const bc = [q[0] + eW[0] * o.cupIn, q[1] + eW[1] * o.cupIn, q[2] + eW[2] * o.cupIn];
                const dp = o.cupD * lr * sc, cupE = { body: true, cup: true, pleats: 6 + Math.floor(rb() * 4), flute: o.cupFlute, ph: rb() * 6.283, p: bc, c: bc, fr: [a0, ax1, a2], rad: [o.cupR * lr * sc, dp, o.cupR * lr * sc], lumps: [],
                  seed: [bc[0] + ax1[0] * dp * 0.6, bc[1] + ax1[1] * dp * 0.6, bc[2] + ax1[2] * dp * 0.6], sibs: massCups,
                  t: a0, away: ax1, u: 0.5, L: lr, size: lr, cell: Math.max(0, Math.min(3, cell + Math.round(Math.log(1 / Math.max(0.2, fB * sc)) / Math.log(1 / o.taper2)))), f: o.cupF, hub: E.hub, seat: E.seat, tone: 1, far: E.far, t0: 0 };
                massCups.push(cupE); flutes.push(cupE); }
              continue; }
            flutes.push({ body: true, p: q, c: q, fr: [pl, nw, pc], rad, lumps: [], bites, t: pl, away: nw, u: 0.5, L: lr, size: lr, cell: bcell,
              f: o.bulbF, hub: E.hub, seat: E.seat, tone: 1, far: E.far, t0: 0 });
          }
          const inBulb = (q, skip) => bulbs.some((b) => { if (b === skip) return false; const v = [q[0] - b.c[0], q[1] - b.c[1], q[2] - b.c[2]];
            const x = (v[0] * b.fr[0][0] + v[1] * b.fr[0][1] + v[2] * b.fr[0][2]) / b.rad[0], y = (v[0] * b.fr[1][0] + v[1] * b.fr[1][1] + v[2] * b.fr[1][2]) / b.rad[1], z = (v[0] * b.fr[2][0] + v[1] * b.fr[2][1] + v[2] * b.fr[2][2]) / b.rad[2];
            return x * x + y * y + z * z < 0.72; });
          // one tongue: rooted at `q`, growing along `g`, its hollow turned toward `face`
          const tongue = (q, g, face, sz0, cl2) => { const sz = Math.max(o.tongMin, sz0); let ou = [face[0] - g[0] * (face[0] * g[0] + face[1] * g[1] + face[2] * g[2]), face[1] - g[1] * (face[0] * g[0] + face[1] * g[1] + face[2] * g[2]), face[2] - g[2] * (face[0] * g[0] + face[1] * g[1] + face[2] * g[2])];
            if (H(ou[0], ou[1], ou[2]) < 0.05) ou = cross3(g, Math.abs(g[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]);
            ou = unit(ou); const uc = cross3(g, ou), half = 0.62 * sz;
            const p = [q[0] + g[0] * half * (1 - 2 * o.root), q[1] + g[1] * half * (1 - 2 * o.root), q[2] + g[2] * half * (1 - 2 * o.root)];
            const T = { p, fr3: [g, uc, ou], t: g, away: ou, u: 0.5, L: sz, size: sz, cell: cl2, asp: o.long, bw: -o.bowT, f: 1, hub: E.hub, seat: E.seat, tone: 1, far: E.far, t0: 0 };
            flutes.push(T); return { p, g, ou, uc, sz, half }; };
          // BLADES, rooted in the bulbs: each stands out of a bulb's surface, leaning up and away from the
          // mass's middle, its flat turned outward; and out of each one's flank, smaller ones, turned aside.
          { const cm0 = [c[0], c[1] - 0.3 * V, c[2]], nS = Math.round(n * o.spkN);
            const blade = (q, g, wideHint, Rb, L, cl2, fq) => { let F0 = [wideHint[0] - g[0] * (wideHint[0] * g[0] + wideHint[1] * g[1] + wideHint[2] * g[2]), wideHint[1] - g[1] * (wideHint[0] * g[0] + wideHint[1] * g[1] + wideHint[2] * g[2]), wideHint[2] - g[2] * (wideHint[0] * g[0] + wideHint[1] * g[1] + wideHint[2] * g[2])];
              if (H(F0[0], F0[1], F0[2]) < 0.05) F0 = cross3(g, Math.abs(g[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]);
              F0 = unit(F0); const F2 = cross3(F0, g), bend = (rb() - 0.35) * o.spkBend;
              flutes.push({ body: true, spike: true, bend, p: q, c: q, fr: [F0, g, F2], rad: [Rb, L, Rb * o.spkFlat], lumps: [], t: g, away: F2, u: 0.5, L, size: L, cell: cl2,
                f: fq, hub: E.hub, seat: E.seat, tone: 1, far: E.far, t0: 0 });
              return { q, g, F0, F2, Rb, L, bend }; };
            for (let n2 = 0; n2 < nS; n2++) { const b = bulbs[n2 % nb]; let q = null, nrm = null;
              for (let tr = 0; tr < 4 && !q; tr++) { const th = 0.15 + 1.5 * rb(), fi = rb() * 6.283, dl = [Math.sin(th) * Math.cos(fi), Math.cos(th), Math.sin(th) * Math.sin(fi)];
                const el2 = [dl[0] * b.rad[0], dl[1] * b.rad[1], dl[2] * b.rad[2]], nl = unit([dl[0] / b.rad[0], dl[1] / b.rad[1], dl[2] / b.rad[2]]);
                const w2 = (v) => [b.fr[0][0] * v[0] + b.fr[1][0] * v[1] + b.fr[2][0] * v[2], b.fr[0][1] * v[0] + b.fr[1][1] * v[1] + b.fr[2][1] * v[2], b.fr[0][2] * v[0] + b.fr[1][2] * v[1] + b.fr[2][2] * v[2]];
                const ew2 = w2(el2), qq = [b.c[0] + ew2[0] * 0.8, b.c[1] + ew2[1] * 0.8, b.c[2] + ew2[2] * 0.8];
                if (!inBulb([b.c[0] + ew2[0], b.c[1] + ew2[1], b.c[2] + ew2[2]], b)) { q = qq; nrm = w2(nl); } }
              if (!q) continue;
              const lr0 = b.rad[1] / o.puffH, ow = unit([q[0] - cm0[0], 0, q[2] - cm0[2]]), jt = [rb() - 0.5, rb() - 0.5, rb() - 0.5];
              const g = unit([nrm[0] + ow[0] * o.tOut + jt[0] * 0.5, nrm[1] + o.tUp + jt[1] * 0.3, nrm[2] + ow[2] * o.tOut + jt[2] * 0.5]);
              const B1 = blade(q, g, cross3(g, nrm[1] > 0.8 ? ow : [0, 1, 0]), o.spkR * lr0 * (0.8 + 0.4 * rb()) * vr(0.7, 1.35), o.spkL * lr0 * (0.75 + 0.6 * rb()) * vr(0.5, 1.7), Math.min(3, cell + 1), o.spkF);
              for (let m2 = 0; m2 < o.spk2; m2++) { const hf = 0.25 + 0.4 * rb(), sd = (m2 % 2 ? -1 : 1) * (rb() < 0.5 ? 1 : -1), wAt = Math.pow(1 - hf, 2) * B1.Rb * 0.6;
                const bq = [B1.q[0] + B1.g[0] * hf * B1.L + B1.F0[0] * sd * wAt + B1.F2[0] * B1.bend * hf * hf * B1.L, B1.q[1] + B1.g[1] * hf * B1.L + B1.F0[1] * sd * wAt + B1.F2[1] * B1.bend * hf * hf * B1.L, B1.q[2] + B1.g[2] * hf * B1.L + B1.F0[2] * sd * wAt + B1.F2[2] * B1.bend * hf * hf * B1.L];
                const g2 = unit([B1.g[0] * 0.8 + B1.F0[0] * sd * (0.6 + 0.4 * rb()) + B1.F2[0] * (rb() - 0.4) * 0.5, B1.g[1] * 0.8 + B1.F0[1] * sd * (0.6 + 0.4 * rb()) + B1.F2[1] * (rb() - 0.4) * 0.5 + 0.1, B1.g[2] * 0.8 + B1.F0[2] * sd * (0.6 + 0.4 * rb()) + B1.F2[2] * (rb() - 0.4) * 0.5]);
                blade(bq, g2, B1.F2, B1.Rb * 0.5, B1.L * o.taper2 * (0.8 + 0.4 * rb()), Math.min(3, cell + 2), Math.min(1, o.spkF + 0.12)); }
            } }
          const cm = [c[0], c[1] - 0.3 * V, c[2]], t1 = Math.round(n * o.tongN);
          const second = (T1g, sz) => { const t2n = sz * o.taper2 < 0.8 * o.tongMin ? 0 : o.tong2 <= 1 ? (rb() < o.tong2 ? 1 : 0) : Math.round(o.tong2);
            for (let m2 = 0; m2 < t2n; m2++) { const sd = (m2 % 2 ? -1 : 1) * (rb() < 0.5 ? 1 : -1), bq = [T1g.p[0] + T1g.g[0] * T1g.half * 0.45 + T1g.uc[0] * sd * 0.25 * sz, T1g.p[1] + T1g.g[1] * T1g.half * 0.45 + T1g.uc[1] * sd * 0.25 * sz, T1g.p[2] + T1g.g[2] * T1g.half * 0.45 + T1g.uc[2] * sd * 0.25 * sz];
              const g2 = unit([T1g.g[0] + T1g.uc[0] * sd * (0.4 + 0.5 * rb()) + T1g.ou[0] * (rb() - 0.3) * 0.5, T1g.g[1] + T1g.uc[1] * sd * (0.4 + 0.5 * rb()) + T1g.ou[1] * (rb() - 0.3) * 0.5 + 0.15, T1g.g[2] + T1g.uc[2] * sd * (0.4 + 0.5 * rb()) + T1g.ou[2] * (rb() - 0.3) * 0.5]);
              tongue(bq, g2, T1g.ou, sz * o.taper2 * (0.85 + 0.3 * rb()), Math.min(3, cell + 2)); } };
          // A LIP on each bite: a hollow tongue standing on the bite's rim, on its upper and outer side, its
          // hollow turned back toward the bite, so the scoop does not stop at the bulb's surface but carries
          // on out of it.
          for (const b of bulbs) { const w2 = (v) => [b.fr[0][0] * v[0] + b.fr[1][0] * v[1] + b.fr[2][0] * v[2], b.fr[0][1] * v[0] + b.fr[1][1] * v[1] + b.fr[2][1] * v[2], b.fr[0][2] * v[0] + b.fr[1][2] * v[1] + b.fr[2][2] * v[2]];
            for (const lp of b.lips) { if (rb() >= o.lipP) continue;
              const nW = w2(unit([lp.dl[0] / b.rad[0], lp.dl[1] / b.rad[1], lp.dl[2] / b.rad[2]])), eW = w2(lp.el2), sp = [b.c[0] + eW[0], b.c[1] + eW[1], b.c[2] + eW[2]];
              const ow = unit([sp[0] - cm[0], 0, sp[2] - cm[2]]), want = [ow[0] * 0.5 + (rb() - 0.5) * 0.6, 0.7 + (rb() - 0.5) * 0.4, ow[2] * 0.5 + (rb() - 0.5) * 0.6], dn = want[0] * nW[0] + want[1] * nW[1] + want[2] * nW[2];
              let ta = [want[0] - nW[0] * dn, want[1] - nW[1] * dn, want[2] - nW[2] * dn]; if (H(ta[0], ta[1], ta[2]) < 0.05) ta = cross3(nW, [1, 0, 0]); ta = unit(ta);
              const rq = [sp[0] + ta[0] * lp.rbt * 0.85 - nW[0] * lp.rbt * 0.15, sp[1] + ta[1] * lp.rbt * 0.85 - nW[1] * lp.rbt * 0.15, sp[2] + ta[2] * lp.rbt * 0.85 - nW[2] * lp.rbt * 0.15];
              if (inBulb(rq, b)) continue;
              const g = unit([nW[0] * 0.8 + ta[0] * 0.7, nW[1] * 0.8 + ta[1] * 0.7 + 0.15, nW[2] * 0.8 + ta[2] * 0.7]), sz = o.lipS * lp.rbt / 0.62 * (0.85 + 0.3 * rb()) * vr(0.7, 1.4);
              const T1g = tongue(rq, g, [nW[0] - ta[0] * 0.9, nW[1] - ta[1] * 0.9, nW[2] - ta[2] * 0.9], sz, Math.min(3, cell + 1)); second(T1g, sz); } }
          for (let n2 = 0; n2 < t1; n2++) { const b = bulbs[n2 % nb]; let q = null, nrm = null;
            for (let tr = 0; tr < 4 && !q; tr++) { const th = 0.2 + 1.5 * rb(), fi = rb() * 6.283, dl = [Math.sin(th) * Math.cos(fi), Math.cos(th), Math.sin(th) * Math.sin(fi)];
              const el2 = [dl[0] * b.rad[0], dl[1] * b.rad[1], dl[2] * b.rad[2]], nl = unit([dl[0] / b.rad[0], dl[1] / b.rad[1], dl[2] / b.rad[2]]);
              const w2 = (v) => [b.fr[0][0] * v[0] + b.fr[1][0] * v[1] + b.fr[2][0] * v[2], b.fr[0][1] * v[0] + b.fr[1][1] * v[1] + b.fr[2][1] * v[2], b.fr[0][2] * v[0] + b.fr[1][2] * v[1] + b.fr[2][2] * v[2]];
              const ew2 = w2(el2), qq = [b.c[0] + ew2[0] * 0.95, b.c[1] + ew2[1] * 0.95, b.c[2] + ew2[2] * 0.95];
              if (!inBulb(qq, b)) { q = qq; nrm = w2(nl); } }
            if (!q) continue;
            const ow = unit([q[0] - cm[0], 0, q[2] - cm[2]]), jt = [rb() - 0.5, rb() - 0.5, rb() - 0.5];
            const g = unit([nrm[0] + ow[0] * o.tOut + jt[0] * 0.5, nrm[1] + o.tUp + jt[1] * 0.3, nrm[2] + ow[2] * o.tOut + jt[2] * 0.5]);
            const tq = (0.78 + 0.44 * rb()) * vr(0.6, 1.5), sz = o.tongS * size * (o.overPart > 0 ? Math.min(tq, o.overPart) : tq), T1g = tongue(q, g, [nrm[0] + ow[0] * 0.5, nrm[1] + 0.4, nrm[2] + ow[2] * 0.5], sz, Math.min(3, cell + 1));
            second(T1g, sz);
          }
          // every piece of this mass knows the mass it is part of: where its middle is and how tall it stands,
          // and how much of the crown stands over it
          for (let i = f0; i < flutes.length; i++) { flutes[i].mc = c; flutes[i].mV = V; flutes[i].tone = (flutes[i].tone || 1) * padDim; }
          return;
        }
        const ph = rb() * 6.283, cosLo = Math.cos(o.spread), lumps = [], nn2 = solid ? Math.round(n * o.puffs) : n;
        for (let n2 = 0; n2 < nn2; n2++) {
          const cs = 1 - (1 - cosLo) * (n2 + 0.3 + 0.4 * rb()) / nn2, sn = Math.sqrt(Math.max(0, 1 - cs * cs)), az = ph + n2 * GOLD + (rb() - 0.5) * 0.5;
          const d = [sn * Math.cos(az), cs, sn * Math.sin(az)], e = [d[0] * A, d[1] * V, d[2] * B], el = H(e[0], e[1], e[2]);
          const lr = o.lumpR * M * (0.62 + 0.76 * rb()), qs = Math.max(0.15, (el - lr * o.proud) / el);
          const nw = toW(unit([d[0] / A, d[1] / V, d[2] / B])), ew = toW(e);
          lumps.push({ q: [e[0] * qs, e[1] * qs, e[2] * qs], r: lr });
          if (solid && o.puff > 0) {
            // its crown out of the mass; its long side level, across the way out, and turned a little
            const lv = unit(cross3(nw, Math.abs(nw[1]) < 0.95 ? [0, 1, 0] : lg)), cv2 = cross3(lv, nw), tw = (rb() - 0.5) * 1.2;
            const pl = [0, 1, 2].map((k) => lv[k] * Math.cos(tw) + cv2[k] * Math.sin(tw)), pc = cross3(pl, nw);
            const q = [c[0] + ew[0] * qs, c[1] + ew[1] * qs, c[2] + ew[2] * qs];
            // ...and a puff is not a ball either: a few knobs stand on it, and its surface is whatever lies
            // furthest out, the egg or a knob. The same rule the mass is made by, one step down.
            const prad = [lr * o.puffL, lr * o.puffH, lr * o.puffL * o.long * 1.25], knobs = [];
            for (let kn = 0; kn < o.knobs; kn++) { const kt = 0.3 + 1.3 * rb(), ka = rb() * 6.283, kd = [Math.sin(kt) * Math.cos(ka), Math.cos(kt), Math.sin(kt) * Math.sin(ka)];
              const ke = [kd[0] * prad[0], kd[1] * prad[1], kd[2] * prad[2]], kl = H(ke[0], ke[1], ke[2]), kr = o.knobR * lr * (0.7 + 0.6 * rb()), ks = (1.1 * kl - kr) / kl;
              knobs.push({ q: [ke[0] * ks, ke[1] * ks, ke[2] * ks], r: kr }); }
            flutes.push({ body: true, p: q, c: q, fr: [pl, nw, pc], rad: prad, lumps: knobs, t: pl, away: nw, u: 0.5, L: lr, size: lr, cell,
              f: o.puffF, hub: E.hub, seat: E.seat, tone: Math.min(1.12, 1 + o.belly * (cs - 0.45)), far: E.far, t0: 0 });
            continue;
          }
          if (rb() >= o.fluteOn) continue;
          const sz = size * (0.88 + 0.24 * rb()), sink = solid ? o.embed * sz : 0;
          const p = [c[0] + ew[0] * 1.08 - nw[0] * sink, c[1] + ew[1] * 1.08 - nw[1] * sink - o.perk * sz, c[2] + ew[2] * 1.08 - nw[2] * sink];
          flutes.push({ p, t: at.d, away: nw, u: 0.5, L: sz, size: sz, cell,
            asp: o.long, sk: o.seekM, ct: o.cantM, bw: o.bow, f: 1, hub: E.hub, seat: E.seat, org: [c[0], c[1] - o.sinkM * V, c[2]],
            tone: Math.min(1.12, 1 + o.belly * (cs - 0.45)), far: E.far, t0: 0 });
        }
        if (solid && o.body > 0) flutes.push({ body: true, p: c, c, fr: [lg, up, cr], rad: [A, V, B], lumps, t: lg, away: up, u: 0.5, L: size, size, cell: Math.max(0, cell - 1),
          f: o.bodyF, hub: E.hub, seat: E.seat, tone: 1, far: E.far, t0: 0 });
      };
      // A BRANCH DRESSED: `run` is its points from where it starts, through the middle of its cluster, to its
      // tip; `sE` is how far along the middle is; `bare` is how much of its start carries nothing.
      //   - the cluster's own mass, where the cluster was laid out;
      //   - back along the wood from there, a further mass every `pitch` sizes for as long as the reach
      //     lasts, so a long limb is not a long bare one with everything at its end;
      //   - outward, a middling mass between the middle and the tip and a small one at the tip.
      const dress = (run, sE, E, bare) => {
        const s0 = E.ms, Lr = runLen(run), T1 = o.taper2;
        massAt(run, sE, o.nBig, s0, 1, E, true);
        for (let sA = sE - o.pitchM * s0, n2 = 0; sA > bare + 0.2 * s0 && n2 < 4; sA -= o.pitchM * s0, n2++) massAt(run, sA, o.nIn, s0 * o.innerM, 1, E, true);
        massAt(run, sE + 0.58 * (Lr - sE), o.nMed, s0 * T1, 2, E, true);
        massAt(run, Lr - 0.06 * s0, o.nSmall, s0 * T1 * T1, 3, E, o.tipSolid > 0);
      };
      // and on past the cluster to a tip: levelled out and drooping a little, as the end of a bough does
      const tipOf = (pts, E, r) => { const d = endDir(pts), fl = unit([d[0], d[1] * 0.35 - 0.12, d[2]]), l = o.tipLen * E.ms;
        const T = [E.e[0] + fl[0] * l, E.e[1] + fl[1] * l, E.e[2] + fl[2] * l];
        return limb(E.e, d, T, r, Math.max(0.004, r * 0.3), 0.05, 5, 0.9, 0.84); };
      // THE FOLIAGE BELONGS TO THE CORE.
      //
      // Up to here the canopy was laid out as a cloud of clusters, sized and widened and lifted as a thing
      // of its own, and wood was then sent out to reach it. Rooting that wood on the tree's own limbs made
      // it one tree in its joints and left it two in its shape: a trunk and limbs with nothing on them, and
      // above them everything that is foliage, on stalks. The limbs are the tree. So:
      //
      //   - a limb that was given a cluster carries that cluster's mass ON ITS OWN END, the wood running up
      //     into it from underneath and stopping inside it;
      //   - the limb is carried on by a continuation no longer than `ext` of the limb itself, leaving along
      //     the limb's line and levelling outward, and that carries only the smaller masses: a middling one
      //     and, at its end, a small one;
      //   - a second cluster seated further back on the same limb sits where it was seated, smaller.
      //
      // The clusters still say WHICH limbs bear foliage and HOW LARGE its masses are. They no longer say
      // where it is. Where it is, is where the wood is.
      if (o.onCore) {
        const T1 = o.taper2, ax0 = [0, 0]; let nA = 0;
        for (const st of seats) { ax0[0] += st.p[0]; ax0[1] += st.p[2]; nA++; }
        if (nA) { ax0[0] /= nA; ax0[1] /= nA; }
        if (o.tiers) {
          // BRANCHES ALL THE WAY UP THE TRUNK, AND EACH REACHING FOR ITS OWN SKY.
          //
          // Every layout so far has put foliage only on what stands above the trunk's fork, and has DROPPED
          // any limb with crown over it ("a tree does not keep what it shades"). Both are wrong, and wrong
          // together: the trunk came out bare to the fork with a tuft on top. A tree is organised the other
          // way. Branches leave the trunk at many heights, the lowest included, and all of them bear. And a
          // shaded branch is not lost; it grows on until it is out from under what stands over it. The brief
          // has had this all along -- an edge that goes without when other bodies are ahead of it grows on
          // its open side only -- and it is what makes a crown a crude cone: each branch has to reach past
          // everything above it, so the lower it leaves the trunk the further out it must go.
          //
          //   - candidates are every end of the core's limbs, and `sprouts` branches leaving the trunk's own
          //     side between `low` of the way up it and its fork, turned round it by the golden angle;
          //   - taken from the top down, each is run OUTWARD from where it starts until the place it has got
          //     to has no foliage standing over it, and there it bears. A limb's end already in the open
          //     bears where it is. One that cannot get clear within `reachMax` bears nothing;
          //   - `ragged` makes the reach uneven, so the cone is crude and has gaps in it.
          const dist3 = (a, b) => H(a[0] - b[0], a[1] - b[1], a[2] - b[2]), up3 = [0, 1, 0];
          const cellOf = (ratio) => Math.max(1, Math.min(3, 1 + Math.round(Math.log(ratio) / Math.log(T1))));
          const turnY = (v, ang, lift2) => { const ca = Math.cos(ang), sa = Math.sin(ang); return unit([v[0] * ca - v[2] * sa, v[1] + lift2, v[0] * sa + v[2] * ca]); };
          const thinLen = (R) => { const st = R.st, X = st.X; let k1 = R.k, L = 0; while (k1 > st.root + 1 && st.rho[k1 - 1] <= o.from * o.R0) k1--;
            for (let k2 = k1 + 1; k2 <= R.k; k2++) L += H(X[k2 * 3] - X[k2 * 3 - 3], X[k2 * 3 + 1] - X[k2 * 3 - 2], X[k2 * 3 + 2] - X[k2 * 3 - 1]);
            return { L, y: X[k1 * 3 + 1] }; };
          const cand = [];
          // the ends of the core's limbs (strands of one horn that end a finger apart count once, the stouter)
          { const last = new Map(); for (const se of seats) { const c0 = last.get(se.s); if (!c0 || se.k > c0.k) last.set(se.s, se); }
            const one = []; let hi = 0;
            for (const [st, se] of last) { const E0 = { st, seat: se, hub: 1000 + hi++, far: 0, k: se.k, rt: 0.035 * o.bough }, R = rootOf(E0, E0.rt), tl = thinLen(R);
              one.push({ kind: 0, a: R.a, d: R.d, r0: Math.max(0.005, Math.min(E0.rt, R.rho * 0.9)), E0, len: tl.L, yFork: tl.y }); }
            one.sort((x, y) => y.r0 - x.r0); const jd = o.join * stat.woodH;
            for (const x of one) if (!cand.some((c) => dist3(c.a, x.a) < jd)) cand.push(x); }
          // the trunk: where it stands at a height, and how thick
          // (the ground is where the LOWEST strand leaves it. A strand that forked off another starts at its
          // fork, not at the ground, so the mean of where strands start is a height halfway up the tree: taken
          // as the ground, it put every trunk branch at one height just under the fork.)
          // (...and not the very lowest either: on one seed a single strand left the ground a third of a unit
          // below the rest and everything measured from it sat low. The sixth-lowest part of them.)
          const g0 = []; for (const st of tree.strands) { if (st.loop) continue; const v = st.X[st.root * 3 + 1]; if (v !== undefined && isFinite(v)) g0.push(v); } g0.sort((x, y) => x - y);   // (a strand that is all root never leaves the ground and has no such place)
          const yG = g0.length ? g0[Math.floor(g0.length * 0.15)] : 0; dbg.ground = g0.map((v) => +v.toFixed(2));
          const fk = cand.map((c) => c.yFork).sort((x, y) => x - y), yF = fk.length ? fk[fk.length >> 1] : yG + 1;
          const trunkAt = (h) => { let w = 0, cx = 0, cz = 0, r = 0;
            for (const st of tree.strands) { if (st.loop) continue; for (let k = st.root; k < st.K; k++) { if (Math.abs(st.X[k * 3 + 1] - h) > 0.05 || st.rho[k] < (h < yF ? 0.35 : 0.12) * o.R0) continue;
              const m = st.rho[k] * st.rho[k]; w += m; cx += st.X[k * 3] * m; cz += st.X[k * 3 + 2] * m; r = Math.max(r, st.rho[k]); } }
            return w ? { c: [cx / w, h, cz / w], r } : null; };
          // where the trunk's SURFACE is, at a height, on one side: the furthest that any of its strands reaches
          // that way. (A strand's own girth is not the trunk's; the trunk is several of them side by side. A
          // branch footed by one strand's girth began deep inside the trunk, made its bend in there, and came
          // out through the bark already level -- a peg.)
          const surfAt = (tk2, h, out) => { let m = tk2.r * 0.6;
            for (const st of tree.strands) { if (st.loop) continue; for (let k = st.root; k < st.K; k++) { if (Math.abs(st.X[k * 3 + 1] - h) > 0.05) continue;
              const pr = (st.X[k * 3] - tk2.c[0]) * out[0] + (st.X[k * 3 + 2] - tk2.c[2]) * out[2]; if (pr + st.rho[k] > m && pr > -st.rho[k]) m = pr + st.rho[k]; } }
            return m; };
          // HOW MUCH COMPANY THE TREE HAS. A tree standing alone has light from every side down to the ground,
          // and keeps branches low. In a stand its neighbours take the light from the sides: what is low goes
          // without and is not kept, the trunk runs bare to where the light begins, and the crown is on top
          // and has less room to spread, because the room is the neighbours'. `company` is that, 0 alone to
          // 1 in a close stand, and it moves three things together:
          //   - how high the lowest branch may leave (and no branch FOOTS lower than a little under that; they
          //     had been footing at the root flare, a quarter of a tree's height below where they turned out);
          //   - which of the core's own low limbs still bear;
          //   - how far anything may reach.
          // The branches now leave the tree anywhere from that height up to near the top of its limbs, off the
          // outer face of whatever wood stands there, and not only off the trunk below the fork, where the
          // whole band was a hand tall.
          // WHERE THE TRUNK ENDS, MEASURED. What had been called the fork was the middle height at which the
          // limbs thin, and that is a hand above the root collar; a band measured on it put the lowest branch
          // back by the roots. The trunk is the stretch over which the tree's wood stays in one bundle. So:
          // going up from the ground, how widely the wood stands about its own middle at each height; the
          // narrowest place is the trunk's waist (below it the roots flare, above it the limbs part), and the
          // trunk ends where the wood first stands `openT` times as wide as at the waist.
          const spreadAt = (h) => { let w = 0, cx = 0, cz = 0, q = 0;
            for (const st of tree.strands) { if (st.loop) continue; for (let k = st.root; k < st.K; k++) { if (Math.abs(st.X[k * 3 + 1] - h) > 0.04) continue; const m = st.rho[k] * st.rho[k]; w += m; cx += st.X[k * 3] * m; cz += st.X[k * 3 + 2] * m; } }
            if (!w) return null; cx /= w; cz /= w;
            for (const st of tree.strands) { if (st.loop) continue; for (let k = st.root; k < st.K; k++) { if (Math.abs(st.X[k * 3 + 1] - h) > 0.04) continue; const m = st.rho[k] * st.rho[k]; q += m * (Math.pow(st.X[k * 3] - cx, 2) + Math.pow(st.X[k * 3 + 2] - cz, 2) + st.rho[k] * st.rho[k]); } }
            return Math.sqrt(q / w); };
          let yT = yF; { const prof = []; for (let h = yG + 0.08; h < yG + 0.9 * stat.woodH; h += 0.04) { const sp = spreadAt(h); if (sp !== null) prof.push([h, sp]); }
            if (prof.length > 3) { let wi = 0; for (let i = 1; i < prof.length; i++) if (prof[i][1] < prof[wi][1] && prof[i][0] < yG + 0.5 * stat.woodH) wi = i;
              yT = prof[prof.length - 1][0]; for (let i = wi + 1; i < prof.length; i++) if (prof[i][1] > o.openT * prof[wi][1]) { yT = prof[i][0]; break; }
              dbg.trunk = [+prof[wi][0].toFixed(2), +prof[wi][1].toFixed(3), +yT.toFixed(2)]; } }
          const ends0 = cand.map((c) => c.a[1]).sort((x, y) => x - y), hTop = ends0.length ? ends0[ends0.length >> 1] : yF + 0.5;
          // THE TRUNK RUNS UP INTO THE CROWN. Measured from the ground to the tops of the limbs, the lowest
          // height a branch might leave at came out above the fork at every setting: nothing left the trunk
          // itself, every branch rose as it went, and the crown sat on the trunk like a cap whatever the
          // trunk's length. Two changes. The band is measured on the TRUNK: its foot is `low` of the way up
          // the trunk when the tree is alone and near the fork in a close stand, so there are always branches
          // off the trunk's own upper part. And a branch does not rise as it goes: the lower it leaves, the
          // more it arches over and DOWN (`droopB`), as the old low branches of a tree do, so its pad hangs
          // beside the trunk and below where it parted. Nothing sinks under `sinkLo` of the way down from the
          // band's foot to the ground.
          const lowF = o.low + (0.95 - o.low) * o.company, hLo = yG + (yT - yG) * lowF, hHi = Math.max(hLo + 0.02, yG + (hTop - yG) * 0.85), footLo = yG + (hLo - yG) * 0.8, floorY = hLo - o.sinkLo * (hLo - yG);
          for (let i = cand.length - 1; i >= 0; i--) if (cand[i].a[1] < hLo - 0.1 * (hTop - yG)) { cand.splice(i, 1); stat.shadedOut = (stat.shadedOut || 0) + 1; }
          const nSp = Math.max(1, Math.round(o.sprouts * Math.min(1, (hHi - hLo) / (0.5 * (hTop - yG)))));
          dbg.light = [+yG.toFixed(2), +yF.toFixed(2), +hTop.toFixed(2), +hLo.toFixed(2), +hHi.toFixed(2), nSp];
          // NO WOOD IS ADDED. Everything from the first boughs to the kinked and collared branches of the last
          // few entries was wood DRAWN onto a tree that was GROWN: smooth tubes of one gauge beside limbs that
          // twist, fork and fine to a point with their grain along them. Better proportioned each time and
          // never the same material, and where the two met, the tree read as mended. The wood that is there
          // is the tree. So the canopy is seated on it and on nothing else: at the ends of its limbs, as
          // before, and at places ALONG its limbs, taken furthest-from-the-rest first until none is further
          // than `seatGap` from one already taken. A place that is shaded does not reach for the light, having
          // nothing to reach with; it bears nothing. The lesser masses of a fan stand off the main one by
          // about its own size, touching it, with no wood drawn to them at all.
          // (`secondary: 1` gives the drawn branches back.)
          if (!o.secondary) { const taken = cand.map((c) => c.a), pool = seats.filter((se) => se.p[1] >= hLo - 0.1 * (hTop - yG)), gapW = o.seatGap * stat.woodH; let hi2 = 0;
            while (pool.length && cand.length < 48) { let bi = -1, bd = 0;
              pool.forEach((se, i3) => { let dm = Infinity; for (const q of taken) dm = Math.min(dm, dist3(q, se.p)); if (dm > bd) { bd = dm; bi = i3; } });
              if (bi < 0 || bd < gapW) break; const se = pool.splice(bi, 1)[0]; taken.push(se.p);
              cand.push({ kind: 2, a: se.p, d: se.d, r0: Math.max(0.005, se.rho), E0: { hub: 3000 + hi2++, seat: se, far: 0 }, len: thinLen({ st: se.s, k: se.k }).L }); } }
          const az0 = rb() * 6.283;
          for (let i2 = 0; i2 < (o.secondary ? nSp : 0); i2++) { const h = hLo + (hHi - hLo) * Math.pow((i2 + 0.5 + 0.4 * (rb() - 0.5)) / nSp, 1.5), tk = trunkAt(h);   // more of them low in the band
            if (!tk) continue; const az = az0 + i2 * GOLD, out = [Math.cos(az), 0, Math.sin(az)];
            // it parts from the trunk `elbow` below where it turns out, at a narrow angle to the trunk's own line
            const h0 = Math.max(footLo, h - o.elbow * stat.woodH), t0 = trunkAt(h0) || tk, tU = trunkAt(h0 + 0.1) || tk, tD = trunkAt(Math.max(yG + 0.02, h0 - 0.06)) || t0;
            let tg = [tU.c[0] - tD.c[0], tU.c[1] - tD.c[1], tU.c[2] - tD.c[2]]; tg = H(tg[0], tg[1], tg[2]) > 1e-4 ? unit(tg) : [0, 1, 0];
            const sf0 = surfAt(t0, h0, out) * 0.8, sfH = surfAt(tk, h, out);
            const ca = Math.cos(o.part), sa = Math.sin(o.part), foot = { p: [t0.c[0] + out[0] * sf0, h0, t0.c[2] + out[2] * sf0], d: unit([tg[0] * ca + out[0] * sa, tg[1] * ca, tg[2] * ca + out[2] * sa]) };
            cand.push({ kind: 1, a: [tk.c[0] + out[0] * tk.r * 0.3, h, tk.c[2] + out[2] * tk.r * 0.3], d: unit([out[0], 0.3, out[2]]), out, r0: Math.max(0.02, Math.min(0.06, tk.r * 0.3)) * o.bough / 1.4,
              E0: { hub: 2000 + i2, seat: null, far: 0 }, len: 0, tmin: sfH + o.stand, foot }); }
          dbg.tiers = [cand.filter((c) => !c.kind).length, cand.filter((c) => c.kind).length, seats.length];
          cand.sort((x, y) => y.a[1] - x.a[1]);
          // (light does not only fall straight down. The further a place is BELOW a pad, the more comes in under
          // the pad from the side, so the shade a pad casts narrows with the drop, by `sideLight` of it. Cast
          // straight down, the crown shaded the whole of the trunk's upper part and every branch off it had to
          // reach clean past the crown or was not grown: one or two a tree survived.)
          const placed = [], covered = (q) => placed.some((m) => { const dy = m.p[1] - q[1]; return dy > 0.3 * m.rc && H(q[0] - m.p[0], 0, q[2] - m.p[2]) < o.shadeK * m.rc - o.sideLight * dy; });
          for (const c of cand) {
            const ov = c.kind === 1 ? c.out : unit([c.a[0] - ax0[0], 0, c.a[2] - ax0[1]]);
            const hn = Math.max(0, Math.min(1, (c.a[1] - hLo) / Math.max(1e-6, hTop - hLo)));
            const dO = unit([c.d[0] * 0.3 + ov[0] * 0.8, o.riseB - o.droopB * (1 - hn), c.d[2] * 0.3 + ov[2] * 0.8]), at2 = (t) => [c.a[0] + dO[0] * t, Math.max(Math.min(c.a[1], floorY), c.a[1] + dO[1] * t), c.a[2] + dO[2] * t];
            let t = c.kind === 1 ? c.tmin : 0, ok = false; const tMax = o.secondary ? o.reachMax * stat.woodH * (1 - 0.5 * o.company) : 0;
            // SHADE IS NOT ALL OR NOTHING. With nothing to reach with, a shaded place bore nothing, and half the
            // places on a tree were shaded: five to eight masses a tree, all on top. A place in part shade
            // bears a LESSER mass, by how much of it is shaded; only one shaded nearly altogether bears none.
            c.dimS = 1;
            if (!o.secondary) { const q0 = at2(0); let sh = 0;
              for (const m of placed) { const dy = m.p[1] - q0[1]; if (dy <= 0.3 * m.rc) continue; const rr2 = o.shadeK * m.rc - o.sideLight * dy; if (rr2 > 0) sh += Math.max(0, 1 - H(q0[0] - m.p[0], 0, q0[2] - m.p[2]) / rr2); }
              sh = Math.min(1, sh); ok = sh < o.shadeDrop; c.dimS = 1 - o.shadeSmall * sh; t = 0; }
            else for (; t <= tMax; t += 0.04) if (!covered(at2(t))) { ok = true; break; }
            if (!ok) { stat.shaded = (stat.shaded || 0) + 1; continue; }
            t = Math.min(tMax, t * (1 + o.ragged * (rb() - 0.35)) + (c.kind ? 0.1 * rb() : 0));
            // a reach too long for the wood that would make it is not made (a limb's end a hair thick, shaded,
            // was sending that hair a unit out to find the sky)
            (dbg.slender = dbg.slender || []).push(+(t / c.r0).toFixed(0));
            if (t / c.r0 > o.slender) { stat.frail = (stat.frail || 0) + 1; continue; }
            c.t = t; c.p = at2(t); c.dO = dO; c.Ll = Math.min(o.fanMax * stat.woodH, c.kind === 1 ? t : c.len);
            let dn = Infinity; for (const m of placed) dn = Math.min(dn, dist3(m.p, c.p));
            c.s0 = Math.max(o.massMin, Math.min(o.massMax, o.massK * (isFinite(dn) ? dn : o.massMax)));
            c.rc = 0.75 * c.s0 + 0.3 * o.ext * c.Ll; placed.push(c);
          }
          // sized again by the room each has now that all are placed
          for (const c of placed) { let dn = Infinity; for (const m of placed) if (m !== c) dn = Math.min(dn, dist3(m.p, c.p));
            c.s0 = Math.max(o.massMin, Math.min(o.massMax, o.massK * (isFinite(dn) ? dn : o.massMax))); }
          // A LONG REACH FOR A SCRAP IS NOT MADE. Placed last and lowest, a branch could run a unit out and
          // find room there for only the least mass there is: a rod with a tuft on it. One whose reach is more
          // than `worth` times the mass it would bear is not grown, and the rest are sized again without it.
          if (o.worth > 0) { const n0 = placed.length;
            for (let i = placed.length - 1; i >= 0; i--) if (placed[i].t > o.worth * placed[i].s0 && placed.length > 3) placed.splice(i, 1);
            stat.unworthy = n0 - placed.length;
            for (const c of placed) { let dn = Infinity; for (const m of placed) if (m !== c) dn = Math.min(dn, dist3(m.p, c.p));
              c.s0 = Math.max(o.massMin, Math.min(o.massMax, o.massK * (isFinite(dn) ? dn : o.massMax))); } }
          const coverAt = (q, me) => { let cv = 0; for (const m of placed) { if (m === me) continue; const dy = m.p[1] - q[1]; if (dy > 0.25 * m.rc) cv += Math.max(0, 1 - H(q[0] - m.p[0], 0, q[2] - m.p[2]) / (1.2 * m.rc)); } return Math.min(1, cv); };
          // MORE TOWARD THE MIDDLE. What stands near the trunk is nearest what the tree has to give, and is
          // larger for it; out at the ends, smaller. Not a rule each one obeys: the middle of each one's draw
          // is moved, `central` times as large at the trunk as at the furthest reach, and the draw is made
          // as before.
          let dMax = 1e-6; for (const c of placed) dMax = Math.max(dMax, H(c.p[0] - ax0[0], 0, c.p[2] - ax0[1]) + o.ext * c.Ll);
          const cent = (q) => Math.pow(o.central, 0.5 - Math.min(1, H(q[0] - ax0[0], 0, q[2] - ax0[1]) / dMax));
          for (const c of placed) c.s0 = Math.max(o.massMin, Math.min(o.massMax * 1.35, c.s0 * (c.dimS || 1) * cent(c.p) * vrB(0.6, 1.5)));
          // NOTHING FAR OUT OF ITS OWN TREE'S RANGE. The draws multiply: a mass drawn large, times being near
          // the trunk, times a bulb that leads its mass, times a cup drawn large among its bulb's. Each is a
          // modest spread and the product is not: one cup came out over a unit across on a tree two units
          // tall, a sheet standing in front of the trunk. Unevenness is wanted BETWEEN things of a kind, not
          // one thing of another order. So a mass is no more than `overMass` times the middle mass of its own
          // tree, and a bulb with its cup no more than `overPart` times what its mass would ordinarily give.
          if (o.overMass > 0) { const sv = placed.map((c) => c.s0).sort((a, b) => a - b), med = sv[sv.length >> 1];
            for (const c of placed) c.s0 = Math.min(c.s0, o.overMass * med); }
          dbg.mass = placed.map((c) => [c.kind, +c.a[1].toFixed(2), +H(c.p[0] - ax0[0], 0, c.p[2] - ax0[1]).toFixed(2), +c.s0.toFixed(2)]);
          dbg.sizes = placed.map((c) => +c.s0.toFixed(2)); dbg.reach = placed.map((c) => [c.kind, +c.a[1].toFixed(2), +c.t.toFixed(2)]);
          const inOther = (q, me) => placed.some((b) => b !== me && dist3(q, b.p) < 0.75 * b.s0);
          for (const c of placed) { const s0 = c.s0, E0 = c.E0;
            // its own wood out to where it bears, if it had to reach
            let dEnd = c.d;
            // AS THICK AS WHAT IT CARRIES. A branch from the trunk was a rod of one gauge whatever hung on it.
            // Its thickness now follows the mass it bears (a branch's cross-section is the sum of what it
            // feeds), tapering to half by the time it gets there.
            if (c.foot) { c.r0 = Math.min(Math.max(c.r0, Math.min(0.065, o.stout * s0)), Math.max(0.012, c.t / 9));   // and no thicker than a ninth of its own length: a short one was a stub as thick as it was long
              // ...and its foot sunk into the trunk by most of its own girth, so that what shows at the joint is
              // a swelling of the trunk's side and not a pipe laid against it
              const sink = c.r0 * 1.15 * (1 + o.collar) * 0.75; c.foot.p = [c.foot.p[0] - c.out[0] * sink, c.foot.p[1], c.foot.p[2] - c.out[2] * sink]; }
            if (c.t > 0.05) { const stem = c.foot ? elbowLimb(c.foot.p, c.foot.d, c.p, c.dO, c.r0 * 1.15, Math.max(0.006, c.r0 * 0.6), 10, 0.97, 0.93)
              : limb(c.a, c.d, c.p, c.r0, Math.max(0.006, c.r0 * 0.7), 0.07, 7, 1.0, 0.92); dEnd = endDir(stem); }
            const r0 = c.t > 0.05 ? c.r0 * (c.foot ? 0.6 : 0.7) : c.r0, Lx = o.ext * Math.max(c.Ll, 0.3), base = unit([dEnd[0] * 0.5 + c.dO[0] * 0.6, dEnd[1] * 0.3 + 0.1, dEnd[2] * 0.5 + c.dO[2] * 0.6]);
            const off0 = o.secondary ? 0.2 * Lx : 0.12 * s0, c0 = [c.p[0] + base[0] * off0, c.p[1] + base[1] * off0, c.p[2] + base[2] * off0];
            padDim = 1 - o.coverT * coverAt(c0, c);
            massAt([[c0[0] - base[0] * 0.05, c0[1] - base[1] * 0.05, c0[2] - base[2] * 0.05], [c0[0] + base[0] * 0.05, c0[1] + base[1] * 0.05, c0[2] + base[2] * 0.05]], 0.05, o.nBig, s0, 1, E0, true);
            // how many a fan has, how long each is, and how much each carries, all drawn afresh
            const nF = Math.max(1, o.forks + (o.uneven > 0 ? (rb() < 0.3 ? 1 : 0) - (rb() < 0.3 ? 1 : 0) : 0));
            for (let f = 0; f < nF; f++) {
              const ang = (nF === 1 ? (rb() - 0.5) * o.fanA : (f / (nF - 1) - 0.5) * 2 * o.fanA) + (rb() - 0.5) * 0.3;
              const d2 = turnY(base, ang, (rb() - 0.4) * 0.22), Ls = Lx * (0.8 + 0.35 * rb()) * vr(0.65, 1.3), secR = Math.min(1.1, o.sec * vrB(0.55, 1.4)), terR = Math.min(0.9, o.ter * vrB(0.5, 1.6));
              if (!o.secondary) { const stand = s0 * (0.7 + 0.35 * rb()) * vr(0.85, 1.2), T = [c0[0] + d2[0] * stand, c0[1] + d2[1] * stand, c0[2] + d2[2] * stand];
                if (inOther(T, c)) { stat.gave = (stat.gave || 0) + 1; continue; }
                const two = (q, dd) => [[q[0] - dd[0] * 0.05, q[1] - dd[1] * 0.05, q[2] - dd[2] * 0.05], [q[0] + dd[0] * 0.05, q[1] + dd[1] * 0.05, q[2] + dd[2] * 0.05]];
                const s1 = s0 * secR * cent(T) / cent(c.p); padDim = 1 - o.coverT * coverAt(T, c); massAt(two(T, d2), 0.05, o.nMed, s1, cellOf(secR), E0, true);
                const d3 = turnY(d2, (rb() < 0.5 ? -1 : 1) * (0.55 + 0.35 * rb()), 0.12), st3 = s1 * (0.75 + 0.3 * rb()), T3 = [T[0] + d3[0] * st3, T[1] + d3[1] * st3, T[2] + d3[2] * st3];
                if (inOther(T3, c) || (o.uneven > 0 && rb() < 0.25)) continue;
                padDim = 1 - o.coverT * coverAt(T3, c); massAt(two(T3, d3), 0.05, o.nSmall, s0 * terR * cent(T3) / cent(c.p), cellOf(terR), E0, o.tipSolid > 0); continue; }
              const T = [c.p[0] + d2[0] * Ls, c.p[1] + d2[1] * Ls, c.p[2] + d2[2] * Ls];
              if (inOther(T, c)) { stat.gave = (stat.gave || 0) + 1; continue; }
              const r1 = r0 * 0.75, br = limb(c.p, dEnd, T, r1, Math.max(0.004, r1 * 0.45), 0.06, 6, 1.0, 0.9), Lb = runLen(br);
              padDim = 1 - o.coverT * coverAt(T, c);
              massAt(br, 0.94 * Lb, o.nMed, s0 * secR * cent(T) / cent(c.p), cellOf(secR), E0, true);
              const at6 = along(br, 0.55 * Lb), d3 = turnY(at6.d, (rb() < 0.5 ? -1 : 1) * (0.55 + 0.35 * rb()), 0.12), L3 = Ls * 0.5;
              const T3 = [at6.p[0] + d3[0] * L3, at6.p[1] + d3[1] * L3, at6.p[2] + d3[2] * L3];
              if (inOther(T3, c) || (o.uneven > 0 && rb() < 0.25)) continue;
              const tw = limb(at6.p, at6.d, T3, r1 * 0.5, 0.004, 0.05, 5, 0.95, 0.85);
              padDim = 1 - o.coverT * coverAt(T3, c);
              massAt(tw, runLen(tw), o.nSmall, s0 * terR * cent(T3) / cent(c.p), cellOf(terR), E0, o.tipSolid > 0);
            }
          }
          stat.masses = placed.length;
        } else {
        let L2 = groups.map((g) => { const E0 = g.m.reduce((b, x) => (x.ms > b.ms ? x : b), g.m[0]), want = Math.max(...g.m.map((x) => x.rt)), R = rootOf(E0, want);
          return { E0, R, r0: Math.max(0.005, Math.min(want, R.rho * 0.9)), cap: o.massS * 1.25 * E0.ms, tips: [R] }; });
        const dist3 = (a, b) => H(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
        // EVERY LIMB, NOT A SAMPLE OF THEM. Which limbs bore foliage had been decided by the cloud: a dozen
        // seats picked to be far apart, each one's limb then favoured. That left several of the core's
        // largest limbs bare for no reason the tree could give. So every limb that has thin wood at all is a
        // candidate, and two things thin them, both of them about the wood:
        //
        //   `join`   limb ends that stand within this of one another (as a share of the tree's height) hold
        //            up ONE mass between them. A horn is often several strands ending a finger apart, and
        //            limbs that fork late end side by side; each wearing its own mass made a head of small
        //            ones. One mass on several limbs is also what a mass on a tree is.
        //   `shed`   as before: an end with the crown over it bears nothing.
        if (o.allLimbs) {
          const last = new Map(); for (const se of seats) { const c0 = last.get(se.s); if (!c0 || se.k > c0.k) last.set(se.s, se); }
          const one = []; let hi = 0;
          for (const [st, se] of last) { const E0 = { st, seat: se, hub: 1000 + hi++, far: 0, k: se.k, rt: 0.035 * o.bough }, R = rootOf(E0, E0.rt);
            one.push({ E0, R, r0: Math.max(0.005, Math.min(E0.rt, R.rho * 0.9)) }); }
          const par = one.map((_, i2) => i2), find = (i2) => (par[i2] === i2 ? i2 : (par[i2] = find(par[i2]))), jd = o.join * stat.woodH;
          for (let a = 0; a < one.length; a++) for (let b = a + 1; b < one.length; b++) if (dist3(one[a].R.a, one[b].R.a) < jd) par[find(a)] = find(b);
          const bag = new Map(); one.forEach((x, i2) => { const r2 = find(i2); if (!bag.has(r2)) bag.set(r2, []); bag.get(r2).push(x); });
          L2 = [...bag.values()].map((m) => { const c = [0, 0, 0], d = [0, 0, 0]; for (const x of m) for (let q = 0; q < 3; q++) { c[q] += x.R.a[q] / m.length; d[q] += x.R.d[q] / m.length; }
            const lead = m.reduce((b, x) => (x.r0 > b.r0 ? x : b), m[0]);
            // ...set on the member's end that stands nearest the middle of them, never on the middle itself:
            // the middle of several limb ends is a point in the air, and at a wide `join` it was a point on
            // the trunk, where a mass duly appeared
            const mid3 = m.reduce((b, x) => (dist3(x.R.a, c) < dist3(b.R.a, c) ? x : b), m[0]);
            return { E0: lead.E0, R: { a: mid3.R.a, d: mid3.R.d, rho: lead.R.rho }, r0: lead.r0, cap: o.massMax, tips: m.map((x) => x.R), lead }; });
          dbg.limbs = [one.length, L2.length];
        }
        // HOW LARGE, FROM WHERE IT IS. The clusters' sizes were sizes for the cloud, where a cluster's
        // neighbours had been spread a canopy's width apart. The ends of the core's limbs stand a hand apart,
        // and masses of the cloud's size set on them fused into one lump with the limbs poking into its
        // underside. So a mass is sized by its room: `massK` of the way to the nearest other mass, and never
        // more than `cap`.
        const sizeAll = () => { for (const a of L2) { let dn = Infinity; for (const b of L2) if (b !== a) dn = Math.min(dn, dist3(a.R.a, b.R.a));
          a.s0 = Math.max(o.massMin, Math.min(a.cap, o.massK * (isFinite(dn) ? dn : 1))); } };
        sizeAll();
        // SHED, asked of the limb's end: is there sky over it
        for (const a of L2) { a.cover = 0;
          for (const b of L2) { if (b === a) continue; const dy = b.R.a[1] - a.R.a[1], dh = H(b.R.a[0] - a.R.a[0], 0, b.R.a[2] - a.R.a[2]), rr2 = 0.75 * (a.s0 + b.s0);
            if (dy > 0.4 * rr2) a.cover += Math.max(0, 1 - dh / rr2); } }
        dbg.cover = L2.map((a) => +a.cover.toFixed(2));
        if (o.shed > 0) { L2 = L2.filter((a) => a.cover <= o.shed || L2.length <= 3); sizeAll(); }
        dbg.sizes = L2.map((a) => +a.s0.toFixed(2));
        for (const a of L2) { const E0 = a.E0, R = a.R, r0 = a.r0, s0 = a.s0;
          // a shoot too slight for the mass it would carry carries nothing
          (dbg.slender = dbg.slender || []).push(+(s0 / r0).toFixed(0));
          if (s0 / r0 > o.frail) { stat.frail = (stat.frail || 0) + 1; continue; }
          // THE SECONDARY BRANCHES. They were first a second tree: stalks rising from the middle to a cloud.
          // Then, put right too hard, a stub half a short limb long that ended inside its own limb's mass
          // and might as well not have been there. What they are FOR is to carry the tree outward from where
          // the core stops, and to carry the stepping-down of the foliage: so
          //
          //   - a limb forks at its end into a fan of `forks` branches. They leave along the limb's own line
          //     and turn OUTWARD, away from the trunk, a little above level -- not up. A branch is `ext` of
          //     its limb long, the limb measured along its own wood from where it thins to a limb at all;
          //   - each branch bears a middling mass at its end, standing clear of the limb's own;
          //   - each forks once more, partway, into a twig half its length with a small mass on it;
          //   - a branch that would end inside another limb's mass is not grown. It gives way.
          //
          // The limb's own mass sits a little out along the fan, so the limb enters its inner flank and the
          // branches leave through its outer one.
          const far2 = a.tips.reduce((b, x) => (H(x.a[0] - ax0[0], 0, x.a[2] - ax0[1]) > H(b.a[0] - ax0[0], 0, b.a[2] - ax0[1]) ? x : b), a.tips[0]);
          let Ll = 0; { const st = far2.st, X = st.X; let k1 = far2.k; while (k1 > st.root + 1 && st.rho[k1 - 1] <= o.from * o.R0) k1--;
            for (let k2 = k1 + 1; k2 <= far2.k; k2++) Ll += H(X[k2 * 3] - X[k2 * 3 - 3], X[k2 * 3 + 1] - X[k2 * 3 - 2], X[k2 * 3 + 2] - X[k2 * 3 - 1]); }
          (dbg.limbLen = dbg.limbLen || []).push(+Ll.toFixed(2));
          const ov = unit([R.a[0] - ax0[0], 0, R.a[2] - ax0[1]]);
          const base = unit([far2.d[0] * 0.5 + ov[0] * 0.6, far2.d[1] * 0.3 + 0.1, far2.d[2] * 0.5 + ov[2] * 0.6]), Lx = o.ext * Ll;
          const c0 = [R.a[0] + base[0] * 0.2 * Lx, R.a[1] + base[1] * 0.2 * Lx, R.a[2] + base[2] * 0.2 * Lx];
          massAt([[c0[0] - base[0] * 0.05, c0[1] - base[1] * 0.05, c0[2] - base[2] * 0.05], [c0[0] + base[0] * 0.05, c0[1] + base[1] * 0.05, c0[2] + base[2] * 0.05]], 0.05, o.nBig, s0, 1, E0, true);
          // (a mass takes the atlas cell drawn for the size nearest its own, so a leaf stays a leaf's size)
          const cellOf = (ratio) => Math.max(1, Math.min(3, 1 + Math.round(Math.log(ratio) / Math.log(T1))));
          const inOther = (q) => L2.some((b) => b !== a && dist3(q, b.R.a) < 0.75 * b.s0);
          const turnY = (v, ang, lift2) => { const ca = Math.cos(ang), sa = Math.sin(ang); return unit([v[0] * ca - v[2] * sa, v[1] + lift2, v[0] * sa + v[2] * ca]); };
          for (let f = 0; f < o.forks; f++) {
            const ang = (o.forks === 1 ? 0 : (f / (o.forks - 1) - 0.5) * 2 * o.fanA) + (rb() - 0.5) * 0.3;
            const d2 = turnY(base, ang, (rb() - 0.4) * 0.22), Ls = Lx * (0.8 + 0.35 * rb());
            const T = [far2.a[0] + d2[0] * Ls, far2.a[1] + d2[1] * Ls, far2.a[2] + d2[2] * Ls];
            if (inOther(T)) { stat.gave = (stat.gave || 0) + 1; continue; }
            const r1 = r0 * 0.75, br = limb(far2.a, far2.d, T, r1, Math.max(0.004, r1 * 0.45), 0.06, 6, 1.0, 0.9), Lb = runLen(br);
            massAt(br, 0.94 * Lb, o.nMed, s0 * o.sec, cellOf(o.sec), E0, true);
            const at6 = along(br, 0.55 * Lb), d3 = turnY(at6.d, (rb() < 0.5 ? -1 : 1) * (0.55 + 0.35 * rb()), 0.12), L3 = Ls * 0.5;
            const T3 = [at6.p[0] + d3[0] * L3, at6.p[1] + d3[1] * L3, at6.p[2] + d3[2] * L3];
            if (inOther(T3)) continue;
            const tw = limb(at6.p, at6.d, T3, r1 * 0.5, 0.004, 0.05, 5, 0.95, 0.85);
            massAt(tw, runLen(tw), o.nSmall, s0 * o.ter, cellOf(o.ter), E0, o.tipSolid > 0);
          }
        }
        stat.masses = L2.length;
        }
        // HOW MUCH FOLIAGE, measured on what is drawn: the spread of the puffs about their own middle, each
        // weighed by its face, against the height of the wood. (`canopyR` above is the cloud's, and the cloud
        // is no longer drawn.)
        { const m = [0, 0, 0]; let w = 0, r2 = 0, area = 0;
          for (const fl of flutes) { const ww = fl.size * fl.size; w += ww; area += ww; for (let q = 0; q < 3; q++) m[q] += fl.p[q] * ww; }
          if (w) { for (let q = 0; q < 3; q++) m[q] /= w;
            for (const fl of flutes) r2 += fl.size * fl.size * (Math.pow(fl.p[0] - m[0], 2) + Math.pow(fl.p[1] - m[1], 2) + Math.pow(fl.p[2] - m[2], 2));
            stat.crownR = Math.sqrt(r2 / w) / stat.woodH; stat.leafArea = area;
            // how far the foliage's middle stands off the trunk's axis, against the crown's own spread
            stat.lean = H(m[0] - ax0[0], 0, m[2] - ax0[1]) / Math.max(1e-6, Math.sqrt(r2 / w)); } }
      } else
      for (const g of groups) {
        // A shoot too thin for its reach carries nothing. (One cluster was seated on a sprout low on the trunk
        // and laid out a whole unit away: a hair, a unit long, with a mass on the end of it.)
        if (g.m.length === 1) { const E = g.m[0], r0 = Math.min(E.rt, E.r.rho * 0.9);
          const sl = H(E.e[0] - E.r.a[0], E.e[1] - E.r.a[1], E.e[2] - E.r.a[2]) / r0; (dbg.slender = dbg.slender || []).push(+sl.toFixed(0));
          if (sl > o.slender) { stat.frail = (stat.frail || 0) + 1; continue; }
          const br = limb(E.r.a, E.r.d, E.e, r0, r0 * 0.55, 0.05, 7, 1.0, 0.9), tp = tipOf(br, E, r0 * 0.55);
          dress(br.concat(tp.slice(1)), runLen(br), E, Math.max(0.3 * runLen(br), o.clearT * E.ms)); continue; }
        // the bough: as thick as all it feeds
        const rm = Math.min(0.08 * o.bough, Math.sqrt(g.m.reduce((v, x) => v + x.rt * x.rt, 0)));
        const mean = [0, 0, 0]; for (const x of g.m) for (let i = 0; i < 3; i++) mean[i] += x.e[i] / g.m.length;
        // rooted on whichever member's branch gets to wood thick enough nearest where the bough is going
        const cand = g.m.map((x) => rootOf(x, rm)), dm = (R2) => H(R2.a[0] - mean[0], R2.a[1] - mean[1], R2.a[2] - mean[2]);
        const ok = cand.filter((R2) => R2.rho >= rm * 0.8);
        const R = (ok.length ? ok : cand.slice().sort((x, y) => y.rho - x.rho).slice(0, 1)).reduce((b, x) => (dm(x) < dm(b) ? x : b));
        // the fork: a little over halfway, and lifted, since a bough rises before it spreads
        const F = [R.a[0] + (mean[0] - R.a[0]) * o.forkAt, R.a[1] + (mean[1] - R.a[1]) * o.forkAt + 0.04, R.a[2] + (mean[2] - R.a[2]) * o.forkAt];
        const r0 = Math.min(rm, R.rho * 0.92), rf = Math.max(r0 * 0.62, Math.max(...g.m.map((x) => x.rt)));
        const main = limb(R.a, R.d, F, r0, rf, 0.07, 8, 1.0, 0.95), mt = endDir(main), Lm = runLen(main);
        // the bough carries some too, back from the fork, and none within `clearT` sizes of where it leaves
        // the trunk: hung on its whole outer half they slid down and sat round the trunk's top like a collar
        const big = g.m.reduce((b, x) => (x.ms > b.ms ? x : b), g.m[0]), sm = big.ms * o.innerM;
        for (let sA = Lm - 0.6 * o.pitchM * sm, n2 = 0; sA > o.clearT * sm && n2 < 3; sA -= o.pitchM * sm, n2++) massAt(main, sA, o.nIn, sm, 1, big, true);
        for (const E of g.m) { const r1 = Math.min(E.rt, rf * 0.8);
          const br = limb(F, mt, E.e, r1, r1 * 0.55, 0.06, 6, 0.95, 0.88), tp = tipOf(br, E, r1 * 0.55);
          dress(br.concat(tp.slice(1)), runLen(br), E, 0); }
      }
      stat.limbs = groups.length; stat.ends = ends.length;
      // the flutes take the place of the ball each cluster was; the clusters themselves stay, undrawn, as
      // the places the canopy was laid out by
      if (o.impale) { for (let i = coreAt.length - 1; i >= 0; i--) if (coreAt[i].cell > 0) coreAt.splice(i, 1); for (const fl of flutes) coreAt.push(fl); }
      stat.flutes = flutes.length;
    }

    // HOW DEEP IN THE FOLIAGE each card sits, measured against the foliage itself.
    //
    // The crowding term read the SEATS, and seats sit on the wood: they say how much branch is nearby, not
    // how much leaf. The cards are what fill the canopy's volume, and they are what a card is buried in.
    // Measured against every card in the tree, a card at the mass's surface has few neighbours and one inside
    // it has many -- which is the difference between a flat field of leaves at one value, however many layers
    // deep it goes, and a mass with a lit outside and a dark middle.
    //
    // It is also why five times the cards changed nothing: each branchlet grows outward into empty air, so
    // more foliage makes the crown BIGGER rather than denser, and the sky measured through the render stayed
    // at a quarter whatever was poured on. Depth has to be read, not assumed from the count.
    const cloud = [];
    for (const C of coreAt) cloud.push(C.p);
    for (const L of leafAt) cloud.push(L.p);
    // THE NEIGHBOURHOOD IS A MULTIPLE OF A CARD, not of a branchlet. `o.len * o.span` is about a seventh of
    // a world unit, which was a sensible ball to count neighbours in when seven hundred small cards sat
    // shoulder to shoulder. The cascade's cards are a few tenths across and sit a card's width apart over a
    // crown some three units wide, so almost nothing has a neighbour inside that ball at all: `near` returns
    // near zero everywhere, both quantiles collapse onto each other, and the stretch between them turns what
    // is left into noise -- which is the grey mass sitting in the middle of every crown. Measured against the
    // cards' own size it keeps meaning whatever the population is.
    let shadeAt = () => 0;
    if (cloud.length > 8) {
      let msz = 0;
      for (const C of coreAt) msz += (C.size !== undefined ? C.size : o.core);
      msz = coreAt.length ? msz / coreAt.length : o.len;
      const rad = Math.max(1e-4, msz * o.span * 2.5), inv = 1 / rad, grid = new Map();
      const key = (x, y, z) => (Math.floor(x * inv) * 73856093 ^ Math.floor(y * inv) * 19349663 ^ Math.floor(z * inv) * 83492791);
      cloud.forEach((p, i) => { const k = key(p[0], p[1], p[2]); const g = grid.get(k); if (g) g.push(i); else grid.set(k, [i]); });
      const near = (p) => {
        let d = 0;
        for (let ax = -1; ax <= 1; ax++) for (let ay = -1; ay <= 1; ay++) for (let az = -1; az <= 1; az++) {
          const g = grid.get(key(p[0] + ax * rad, p[1] + ay * rad, p[2] + az * rad));
          if (!g) continue;
          for (const j of g) {
            const q = H(p[0] - cloud[j][0], p[1] - cloud[j][1], p[2] - cloud[j][2]);
            if (q < rad) { const w = 1 - q * inv; d += w * w; }
          }
        }
        return d;
      };
      // sampled, sorted, stretched between two quantiles, so the open quarter is fully lit and only the
      // buried end goes dark -- a scale read off this tree rather than a number carried in from another
      const step = Math.max(1, Math.floor(cloud.length / 900)), sam = [];
      for (let i = 0; i < cloud.length; i += step) sam.push(near(cloud[i]));
      sam.sort((a, b) => a - b);
      const at = (q) => sam[Math.min(sam.length - 1, Math.floor(sam.length * q))];
      const lo = at(0.25), hi = Math.max(lo + 1e-6, at(0.92));
      shadeAt = (p) => Math.max(0, Math.min(1, (near(p) - lo) / (hi - lo)));
    }
    const buried = (p) => 1 + o.shade * (0.5 - Math.pow(shadeAt(p), o.curve));

    const nC = coreAt.length, cp = new Float32Array(nC * CV * 3), cn = new Float32Array(nC * CV * 3), cuv = new Float32Array(nC * CV * 2), cc = new Float32Array(nC * CV * 3), ct = new Float32Array(nC * CV * 3), cidx = new Uint32Array(nC * CI);
    const cb = new Float32Array(nC * CV), cvp = new Float32Array(nC * CV * 3), cax = new Float32Array(nC * CV * 3);
    let cv = 0, ci = 0, cm = 0;
    // THE CANOPY'S OWN NORMAL. `dome` pulls each shell's shading normal off its own surface and onto the
    // direction out of the crown, taken from a point under the middle of the foliage so that it opens upward
    // and outward the way a dome's does.
    //
    // A shell lit by its own surface is lit by its TILT: one turned to the sun is bright, the one beside it
    // turned away is dark, and a canopy of two hundred shells at scattered tilts is two hundred unrelated
    // tones -- shards. `norm` already did this for the garnish, and when the garnish was switched off the
    // idea went with it; the shells have been shading as separate objects ever since, and `cant`, raised to
    // stop them stacking, spread their normals as widely as it spread their faces. Lit by where it SITS, a
    // shell on the sunward shoulder is bright and one on the far side is dim whichever way either is turned,
    // and the crown takes one gradient across the whole of it. What a shell's own form adds comes back
    // through `pocket`, which is baked and does not care about the light.
    const pOrg = [0, 0, 0];
    { let y0 = Infinity, y1 = -Infinity;
      for (const C of coreAt) { pOrg[0] += C.p[0] / coreAt.length; pOrg[2] += C.p[2] / coreAt.length; y0 = Math.min(y0, C.p[1]); y1 = Math.max(y1, C.p[1]); }
      pOrg[1] = coreAt.length ? y0 - o.sink * (y1 - y0) : 0; }
    // A line out of each cluster along its own NORTH -- the card's up axis, the direction its long side
    // points -- and a second along its face. Nothing in the tree depends on these; they are there to be
    // looked at, because every argument about `ride`, `seek`, `cant` and `perk` has been an argument about
    // which way these point, conducted by squinting at the foliage that hides them.
    const axp = new Float32Array(nC * 12), axc = new Float32Array(nC * 12);
    let ax = 0;
    for (const C of coreAt) {
      // `hide`: drop a cluster that is buried deeper than this in the foliage around it. A card inside the
      // mass is waste by definition -- the cards in front of it are opaque where they draw, so it pays for
      // itself in triangles and contributes no pixels. With the cards facing out of the canopy they stack
      // nearly parallel, which makes the occlusion total rather than partial.
      C.deep = shadeAt(C.p);
      C.bury = buried(C.p);
      // ABSOLUTE, in world units, not a multiple of the twig's length. Sized against the twig, a long reach
      // forces big cards and a small card forces a short reach -- which is exactly why the canopy had only
      // two settings, paltry and cloud, with nothing in between. It also meant no single atlas could match
      // every card, since a card on a third-order twig was a third the size of one on the first.
      const sz = (C.size !== undefined ? C.size : o.core) * (0.84 + 0.32 * r());
      const roll = r() * Math.PI * 2;
      const u0 = unit(cross3(C.t, C.away)), v0 = cross3(C.t, u0);
      const free = [0, 1, 2].map((i) => u0[i] * Math.cos(roll) + v0[i] * Math.sin(roll));
      // `ride`: how far the card's long axis is pulled onto the branchlet's own direction. At 0 it spins
      // freely and a plume is a disc stuck on a stick; at 1 the plume lies along the wood -- and at 1 it
      // OBEYS the wood, tracing whatever the twig does, so a drooping limb wears a hanging sausage of
      // foliage that curls down with it. The middle is the setting: enough to know where its branch goes,
      // not so much that it goes there too.
      const dt = C.t[0] * C.away[0] + C.t[1] * C.away[1] + C.t[2] * C.away[2];
      const flat = unit([0, 1, 2].map((i) => C.t[i] - C.away[i] * dt));
      const face = unit([0, 1, 2].map((i) => free[i] + (flat[i] - free[i]) * o.ride));
      // `cant`: how far a card is tilted off the direction out of the canopy. At 0 every card in the tier faces
      // the same way, and the tier is a pane of glass -- a mass from the front and a line from the side. Tilted,
      // the cards of one plume cross each other and the plume has a thickness. A plume is sheets, not a sheet.
      // `seek`: the cluster turns its face toward the SKY rather than merely out of the canopy. Leaves are
      // held to the light, and a plume that only obeys `away` and `ride` is a plume that obeys its branch --
      // it traces whatever the twig does, down and round with it, and a drooping limb wears a sausage.
      const sky0 = [0, 1, 0];
      const sk = C.sk !== undefined ? C.sk : o.seek;
      const aw = unit([0, 1, 2].map((i) => C.away[i] + (sky0[i] - C.away[i]) * sk));
      const per = unit(cross3(aw, face)), ang = (C.ct !== undefined ? C.ct : o.cant) * (r() - 0.5) * 2;
      const out = C.fr3 ? C.fr3[2] : unit([0, 1, 2].map((i) => aw[i] * Math.cos(ang) + per[i] * Math.sin(ang)));
      // the card stands across the view out of the canopy, turned a little so the two on a branchlet do not align
      const across = C.fr3 ? C.fr3[0] : unit(cross3(out, face)), upc = C.fr3 ? C.fr3[1] : unit(cross3(across, out));
      const flut = r(), phase = r();
      // the cull goes AFTER every draw, never before one. Skipping a card before it has taken its numbers
      // shifts the rng for every card behind it, so the render changes everywhere and the measurement says
      // nothing about what the cull itself cost. Culling 16% and culling 44% both moved the picture by about
      // the same amount, which is the signature of a shifted stream rather than of missing cards.
      // ...but never a bulb. The cull asks how buried a card is, and a bulb sits at the middle of its own
      // cascade with every one of its descendants around it, so it is by construction the most buried card
      // in the tree. Left to the cull it would take out exactly the shapes that carry the canopy and leave
      // the specks that were only meant to break their edge. The cull is for the generations that have a
      // card in front of them; generation zero has nothing in front of it that is not its own.
      if (C.cell > 0 && !C.body && C.deep > o.hide) continue;
      // `ghost`: the bulb itself is not drawn. It still stands where it stood and still throws its children,
      // so the cluster keeps its place and its extent, but the one shell big enough to read as a sheet -- and
      // big enough that each of its ribs is a blade the length of a limb -- is not there to be seen. Skipped
      // after the draws, like the cull, so nothing behind it shifts.
      if (o.ghost && C.cell === 0 && !C.body) continue;
      C.drawn = true;
      const base = cv;
      // the shell's depth, drawn once so the whole patch agrees, and signed: the hollow faces INTO the
      // canopy and the back of the spoon faces out, which is the side anything outside the tree can see.
      // `long` is the card's aspect and MUST match the atlas's `wide`, which pre-squashes the cell by the
      // same factor. They are one number seen twice; if they disagree every leaf is stretched by the
      // difference.
      // `perk`: and it sits ABOVE the twig that carries it rather than on it, which is the other half of
      // being held to the light, and what lifts a plume off a branch it would otherwise trace.
      const lift = C.fr3 ? [0, 0, 0] : [0, o.perk * sz, 0];
      const asp = C.asp !== undefined ? C.asp : o.long;
      const wide = sz * 0.62, tall = sz * 0.62 * asp;
      // the bow is scaled by the half-extent of the axis it curves ACROSS, not by the card's overall size.
      // Scaled by the size, a card made short in that axis keeps the same depth and rolls up into a tube --
      // at `long` 0.42 the depth came out twice the card's own height, and the crown filled with spikes.
      // ...and the SAME fault has a second face. The note above is about a card made short across the bowed
      // axis, which keeps its depth and rolls into a tube. Making generation zero round made its cards TALL,
      // and the depth went up with the height until a bulb was a half-cylinder as deep as it was wide. Seen
      // from outside, such a shell shows its rim as a straight line across the top with the surface falling
      // away under it and the texture crushed into the fold -- which is the flat top and the drips below it.
      // A deep spoon is right for a SPECK, which is a sub-plume and is meant to be a flute; a bulb is a
      // volume and wants a shallow shell, so the depth eases from `bow0` to `bow` outward like the rest.
      const bw = C.bw !== undefined ? C.bw : o.bow;
      const dr0 = 0.72 + 0.56 * r(), deep = C.body ? 0.3 * C.rad[1] : bw * tall * dr0;
      // A LUMPY SHELL, not a bent wedge. The patch was four by three vertices bowed once, which is a wedge
      // however it is turned, and at the size the cascade now uses a bulb is big enough on screen that
      // being a wedge is all anyone sees. Three rules, all of them functions of where you are on the patch
      // so nothing is placed:
      //
      //   `ribs`     how many ridges run out from the middle, as a cosine in the angle. Zero at the centre
      //              and zero at the rim, strongest halfway out, so the shell gains a set of radiating
      //              swells and the hollows between them without its edge or its middle moving.
      //   `lobe`     how deep those ridges are, against the shell's own depth.
      //   `wob`      a slow sway across the whole patch, at a phase drawn per card, so no two shells agree.
      //   `scallop`  the rim pushed in and out on the same angular count, which makes the OUTLINE lobed in
      //              geometry rather than only in the alpha. A shell with a scalloped rim keeps a broken
      //              silhouette when it turns edge-on, where an alpha cutout has none to keep.
      const NU = Math.max(2, Math.round(o.facets0 + (o.facets - o.facets0) * C.f));
      const NV = Math.max(2, Math.round(NU * 0.8));
      const ph1 = r() * Math.PI * 2, ph2 = r() * Math.PI * 2, ph3 = r() * Math.PI * 2;
      const grid = [], dep = [];
      // A BODY'S SURFACE. The patch's square is laid onto a disc without tearing (so the cell's ragged rim
      // lands on the body's skirt all the way round), the disc onto a cap of the loaf from its crown to a
      // little under its widest, and each point of the cap is pushed out along its own line from the middle
      // to the furthest thing on that line: the loaf's core, or a lump. An eighth-power mean in place of a
      // bare maximum, so two lumps meet in a crease and not in a cut.
      const bodyAt = !C.body ? null : (su, sv) => {
        let rr = 0, ph = 0;
        if (su !== 0 || sv !== 0) { if (Math.abs(su) > Math.abs(sv)) { rr = su; ph = (Math.PI / 4) * (sv / su); } else { rr = sv; ph = Math.PI / 2 - (Math.PI / 4) * (su / sv); } }
        const rho = Math.min(1, Math.abs(rr)), hx = rho > 1e-6 ? Math.cos(ph) * Math.sign(rr) : 0, hz = rho > 1e-6 ? Math.sin(ph) * Math.sign(rr) : 0;
        // A BLADE. The same patch drawn over a point instead of a dome: its middle is the tip, its rim the
        // foot, and between them the width falls away as the SQUARE of what is left of the height, so the
        // flanks are hollow -- wide where it leaves the bulb, drawn in fast, and fine for most of its length.
        // Flattened across, and bent a little the way it leans.
        // A CUP. The patch's middle is the cup's floor and its rim the cup's lip: out from the floor the wall
        // rises slowly and then steeply, and the lip is pleated, so many times round. It is drawn to be looked
        // INTO. Nothing closes it.
        if (C.cup) { const ang = Math.atan2(hz, hx), wd = Math.pow(rho, 0.85) * (1 + C.flute * Math.cos(C.pleats * ang + C.ph) * rho), hh = Math.pow(rho, 1.7), F0 = C.fr[0], F1 = C.fr[1], F2 = C.fr[2];
          const lx = hx * wd * C.rad[0], ly = hh * C.rad[1], lz = hz * wd * C.rad[2];
          const P = [C.c[0] + F0[0] * lx + F1[0] * ly + F2[0] * lz, C.c[1] + F0[1] * lx + F1[1] * ly + F2[1] * lz, C.c[2] + F0[2] * lx + F1[2] * ly + F2[2] * lz];
          // CUPS GIVE WAY TO EACH OTHER. Left alone they pass through one another, and a wall that runs on
          // through another wall is a thing no paper does. Where two bodies grow into each other, both are
          // moved: each cup owns what is nearer the middle of its own hollow than of any neighbour's, and a
          // wall that would cross into a neighbour's share is laid back against the boundary between them,
          // a hair short of it. Two cups then meet in one crease, pressed together, and neither is cut.
          let seam = 0;
          if (o.yield > 0 && C.sibs) { const gap = o.gap * C.rad[1];
            for (let pass = 0; pass < 2; pass++) for (const S of C.sibs) { if (S === C) continue;
              const nx = S.seed[0] - C.seed[0], ny = S.seed[1] - C.seed[1], nz = S.seed[2] - C.seed[2], L = H(nx, ny, nz); if (L < 1e-6) continue;
              const dist = ((P[0] - (S.seed[0] + C.seed[0]) / 2) * nx + (P[1] - (S.seed[1] + C.seed[1]) / 2) * ny + (P[2] - (S.seed[2] + C.seed[2]) / 2) * nz) / L + gap;
              if (dist > 0) { P[0] -= nx / L * dist; P[1] -= ny / L * dist; P[2] -= nz / L * dist; seam += dist; } } }
          P.seam = seam;
          return { d: 0, P }; }
        if (C.spike) { const wd = Math.pow(rho, 1.5), hh = 1 - Math.pow(rho, 0.75), F0 = C.fr[0], F1 = C.fr[1], F2 = C.fr[2];
          const lx = hx * wd * C.rad[0], ly = hh * C.rad[1], lz = hz * wd * C.rad[2] + C.bend * hh * hh * C.rad[1];
          return { d: 0, P: [C.c[0] + F0[0] * lx + F1[0] * ly + F2[0] * lz, C.c[1] + F0[1] * lx + F1[1] * ly + F2[1] * lz, C.c[2] + F0[2] * lx + F1[2] * ly + F2[2] * lz] }; }
        const th2 = rho * o.skirt, sn = Math.sin(th2), cs = Math.cos(th2);
        const e = [hx * sn * C.rad[0], cs * C.rad[1], hz * sn * C.rad[2]], el = H(e[0], e[1], e[2]), w = [e[0] / el, e[1] / el, e[2] / el];
        const core = (C.lumps.length ? o.coreM : 1) * el; let acc = Math.pow(core, 8);
        for (const L of C.lumps) { const b = w[0] * L.q[0] + w[1] * L.q[1] + w[2] * L.q[2], disc = L.r * L.r - (L.q[0] * L.q[0] + L.q[1] * L.q[1] + L.q[2] * L.q[2]) + b * b;
          if (disc > 0) { const tt = b + Math.sqrt(disc); if (tt > 0) acc += Math.pow(tt, 8); } }
        const F0 = C.fr[0], F1 = C.fr[1], F2 = C.fr[2];
        let R = Math.pow(acc, 1 / 8) * (1 + o.wobP * Math.sin(2.3 * su + ph2) * Math.sin(1.9 * sv + ph3));
        // BITES. A ball set just outside the surface takes out of the body whatever of it lies inside the
        // ball: along each line from the middle the surface is drawn back to where that line first meets a
        // bite. What is left is a hollow with a sharp rim, and where two hollows meet, a point. This is the
        // concave shape cut INTO the convex one, so that the bulb's own outline is arcs turned inward and not
        // one arc turned out.
        if (C.bites) for (const Bt of C.bites) { const b = w[0] * Bt.q[0] + w[1] * Bt.q[1] + w[2] * Bt.q[2], disc = Bt.r * Bt.r - (Bt.q[0] * Bt.q[0] + Bt.q[1] * Bt.q[1] + Bt.q[2] * Bt.q[2]) + b * b;
          if (disc > 0) { const t1 = b - Math.sqrt(disc); if (t1 < R) R = Math.max(t1, o.biteFloor * el); } }
        return { d: R - core, P: [C.c[0] + (F0[0] * w[0] + F1[0] * w[1] + F2[0] * w[2]) * R, C.c[1] + (F0[1] * w[0] + F1[1] * w[1] + F2[1] * w[2]) * R, C.c[2] + (F0[2] * w[0] + F1[2] * w[1] + F2[2] * w[2]) * R] };
      };
      for (let iu = 0; iu < NU; iu++) for (let iv = 0; iv < NV; iv++) {
        const su = (iu / (NU - 1)) * 2 - 1, sv = (iv / (NV - 1)) * 2 - 1;
        if (bodyAt) { const bp = bodyAt(su, sv); dep.push(bp.d); grid.push(bp.P); continue; }
        const rr = Math.min(1, H(su, sv, 0)), th = Math.atan2(sv, su);
        // zero at the rim, deepest in the middle. Across always; along only as far as `dish` asks, so at 0
        // it is a trough that can lie down a twig and at 1 a bowl.
        const dome = (1 - sv * sv) * (1 - o.dish * su * su);
        // two octaves: the ribs themselves, and a finer set at `fine` the amplitude and a frequency that is
        // not a multiple of theirs, so the two never line up into a regular flute and the swells come out
        // uneven the way a cluster of sub-plumes is uneven.
        const rib = (Math.cos(o.ribs * th + ph1)
                   + o.fine * Math.cos(Math.round(o.ribs * 2.4 + 1) * th + ph3)) * rr * (1 - rr) * 4;
        const wob = Math.sin(2.3 * su + ph2) * Math.sin(1.9 * sv + ph3);
        const d = deep * (dome + o.lobe * rib + o.wob * wob);
        const g = 1 + o.scallop * Math.cos(o.ribs * th + ph1);
        dep.push(d);
        grid.push([C.p[0] + lift[0] + across[0] * wide * su * g + upc[0] * tall * sv * g + out[0] * (sz * 0.1 + d),
                   C.p[1] + lift[1] + across[1] * wide * su * g + upc[1] * tall * sv * g + out[1] * (sz * 0.1 + d),
                   C.p[2] + lift[2] + across[2] * wide * su * g + upc[2] * tall * sv * g + out[2] * (sz * 0.1 + d)]);
      }
      const at2 = (iu, iv) => grid[Math.max(0, Math.min(NU - 1, iu)) * NV + Math.max(0, Math.min(NV - 1, iv))];
      // THE TEXTURE IS LAID BY ARC LENGTH, not by the patch's parameter. A curved patch covers more surface
      // than its chord does, and most of the excess is where the slope is steepest -- at the rim of a bowl.
      // Mapped by the parameter, a unit of texture is stretched over that excess, so every leaf near the rim
      // is pulled out of shape and the whole shell reads as distorted. Measured along the surface instead,
      // a leaf keeps its proportions wherever on the shell it falls.
      const du = [], dv = [];
      let uExt = 0;
      for (let iv = 0; iv < NV; iv++) { let acc = 0; const row = [0];
        for (let iu = 1; iu < NU; iu++) { const a = at2(iu - 1, iv), b = at2(iu, iv);
          acc += H(b[0] - a[0], b[1] - a[1], b[2] - a[2]); row.push(acc); }
        uExt = Math.max(uExt, acc); du.push(row.map((q) => q / (acc || 1))); }
      for (let iu = 0; iu < NU; iu++) { let acc = 0; const col = [0];
        for (let iv = 1; iv < NV; iv++) { const a = at2(iu, iv - 1), b = at2(iu, iv);
          acc += H(b[0] - a[0], b[1] - a[1], b[2] - a[2]); col.push(acc); }
        dv.push(col.map((q) => q / (acc || 1))); }
      const tc = Math.max(0, Math.min(o.cellN * o.cellN - 1, Math.round(Math.log(o.cellE0 / Math.max(1e-4, uExt / (C.body ? o.cropU : 1))) / Math.log(1 / o.cellQ))));
      if (dbg.tc) dbg.tc[tc] = (dbg.tc[tc] || 0) + 1;
      // the shell's own y range, for the gradient down it
      let gy0 = Infinity, gy1 = -Infinity;
      for (const P of grid) { gy0 = Math.min(gy0, P[1]); gy1 = Math.max(gy1, P[1]); }
      const gspan = Math.max(1e-6, gy1 - gy0);
      for (let iu = 0; iu < NU; iu++) for (let iv = 0; iv < NV; iv++) {
        const k = cv, P = grid[iu * NV + iv];
        // `pocket`: how deep this vertex sits against the ring of vertices around it -- a discrete Laplacian
        // of the shell's own displacement. Positive on a rib's crest, negative in the hollow between two.
        //
        // The ribs only showed when the light happened to fall across them, because nothing in the SHADING
        // knew where they were; the geometry had form the texture could not answer to, since a texture cell
        // is shared by every card and cannot know what the card it lands on is shaped like. Read off the
        // surface per vertex it costs nothing, points the right way for every shell in the tree at once,
        // and holds when the sun moves -- which is the whole argument for baking it rather than lighting it.
        const dc = dep[iu * NV + iv];
        const dn = (dep[Math.max(0, iu - 1) * NV + iv] + dep[Math.min(NU - 1, iu + 1) * NV + iv]
                  + dep[iu * NV + Math.max(0, iv - 1)] + dep[iu * NV + Math.min(NV - 1, iv + 1)]) / 4;
        const pk = 1 + o.pocket * Math.max(-1, Math.min(1, (dc - dn) / (Math.abs(deep) * 0.25 + 1e-6)));
        // the normal from the SURFACE, by difference against its neighbours, so it turns across the shell.
        // This is the shading the flat card had to have painted into its texture.
        const a1 = at2(iu + 1, iv), a2 = at2(iu - 1, iv), b1 = at2(iu, iv + 1), b2 = at2(iu, iv - 1);
        let nn = unit(cross3([a1[0] - a2[0], a1[1] - a2[1], a1[2] - a2[2]],
                             [b1[0] - b2[0], b1[1] - b2[1], b1[2] - b2[2]]));
        let oref = C.body ? [P[0] - C.c[0], P[1] - C.c[1], P[2] - C.c[2]] : out;
        if (C.cup) { const ax1 = C.fr[1], k6 = 1.6 * C.rad[1]; oref = [C.c[0] + ax1[0] * k6 - P[0], C.c[1] + ax1[1] * k6 - P[1], C.c[2] + ax1[2] * k6 - P[2]]; }
        if (C.spike) { const ax1 = C.fr[1], hgt = oref[0] * ax1[0] + oref[1] * ax1[1] + oref[2] * ax1[2]; oref = [oref[0] - ax1[0] * hgt * 0.9, oref[1] - ax1[1] * hgt * 0.9, oref[2] - ax1[2] * hgt * 0.9]; }
        if (nn[0] * oref[0] + nn[1] * oref[1] + nn[2] * oref[2] < 0) nn = nn.map((q) => -q);
        let px = unit([P[0] - pOrg[0], P[1] - pOrg[1], P[2] - pOrg[2]]);
        // `lump`: and out of its own MASS more than out of the crown, where it belongs to one. One gradient
        // across the whole crown made the crown a single lit thing with no parts; a crown is a few bodies,
        // and each wants a lit side and a dark side of its own.
        if (C.org && o.lump > 0) { const pm = unit([P[0] - C.org[0], P[1] - C.org[1], P[2] - C.org[2]]); px = unit([0, 1, 2].map((j) => px[j] + (pm[j] - px[j]) * o.lump)); }
// a body is lit by its own surface: it HAS one, which is the point of building it
        const dmix = C.body ? o.domeB : o.dome;
        const nd = unit([0, 1, 2].map((j) => nn[j] + (px[j] - nn[j]) * dmix));
        for (let i = 0; i < 3; i++) {
          cp[k * 3 + i] = P[i];
          cn[k * 3 + i] = nd[i];
          cc[k * 3 + i] = i === 0 ? C.u : i === 1 ? flut : phase;
          // `blush`: dark at the shell's own underside, light along its top. In the reference this is painted
          // into the cluster, and painted it can only ever point where the CARD points -- which is wherever
          // the twig happens to go, so it is right for one card in ten. Measured in world y per vertex it
          // points down for every shell in the tree, which is the only direction down ever is.
          // `padT`: A PAD HAS A TOP AND AN UNDERSIDE. Each piece is toned by how high it stands in the mass it
          // belongs to: light along the crown of the pad, dark under its skirts. The shell's own gradient
          // (`blush`) cannot do this; it lights the top of every cup alike, the ones under the pad included.
          ct[k * 3 + i] = (C.tone === undefined ? 1 : C.tone) * tuck((C.t0 + C.u) / 2.2) * sky(C.p[1]) * C.bury
            * (C.mc ? Math.min(C.body ? 2 : 1, 1 + o.padT * Math.max(-1, Math.min(1, (P[1] - C.mc[1]) / (1.4 * C.mV)))) : 1)   // (a loose tongue is darkened under a pad but never lit above one: they burnt out)
            * (1 + o.blush * ((P[1] - gy0) / gspan - 0.5)) * pk * (P.seam ? 1 - o.seamT * Math.min(1, P.seam / (0.5 * C.rad[0])) : 1);
          cvp[k * 3 + i] = C.p[i]; cax[k * 3 + i] = across[i];
        }
        // the sheet is four cells of 512 on 1024, and the texture is flipped, so the top row of the canvas
        // is the upper half in v. Held a little inside the cell: a uv on the boundary samples the
        // neighbouring plume once the texture is filtered, and that plume is a different density.
        const e = 0.002, fu = C.body ? 0.5 + (du[iv][iu] - 0.5) * o.cropU : du[iv][iu], fv = dv[iu][iv];
        // the cell drawn for a shape THIS WIDE IN THE WORLD, whatever it is part of, so that a leaf is one
        // size on everything (the sheet is `cellN` cells a side; these three must match the atlas's)
        cuv[k * 2] = (tc % o.cellN) / o.cellN + e + fu * (1 / o.cellN - 2 * e);
        cuv[k * 2 + 1] = (1 - (Math.floor(tc / o.cellN) + 1) / o.cellN) + e + fv * (1 / o.cellN - 2 * e);
        cb[k] = due(C.far, (C.t0 + C.u) / 2.2, 0.55);
        cv++;
      }
      // wound so the face looks OUT of the canopy. Wound the other way the shell still draws -- it is
      // double-sided -- but every pixel shades with its normal flipped, against the ground instead of the
      // sky, and the whole tier comes out grey.
      // (a body's patch is laid on by a different map and may come out wound the other way; it is tested, on
      // its middle facet against the line out from its centre, and turned if so)
      let turn = false;
      if (C.body) { const iu0 = (NU >> 1) + 2, iv0 = NV >> 1, m0 = at2(iu0, iv0), m1 = at2(iu0 + 1, iv0 + 1), m2 = at2(iu0 + 1, iv0);
        const fn = cross3([m1[0] - m0[0], m1[1] - m0[1], m1[2] - m0[2]], [m2[0] - m0[0], m2[1] - m0[1], m2[2] - m0[2]]);
        let rf = [m0[0] - C.c[0], m0[1] - C.c[1], m0[2] - C.c[2]];
        if (C.cup) { const ax1 = C.fr[1], k6 = 1.6 * C.rad[1]; rf = [C.c[0] + ax1[0] * k6 - m0[0], C.c[1] + ax1[1] * k6 - m0[1], C.c[2] + ax1[2] * k6 - m0[2]]; }
        turn = fn[0] * rf[0] + fn[1] * rf[1] + fn[2] * rf[2] < 0; }
      for (let iu = 0; iu < NU - 1; iu++) for (let iv = 0; iv < NV - 1; iv++) {
        const q = base + iu * NV + iv;
        if (turn) { cidx[ci++] = q; cidx[ci++] = q + NV; cidx[ci++] = q + NV + 1; cidx[ci++] = q; cidx[ci++] = q + NV + 1; cidx[ci++] = q + 1; continue; }
        cidx[ci++] = q; cidx[ci++] = q + NV + 1; cidx[ci++] = q + NV;
        cidx[ci++] = q; cidx[ci++] = q + 1; cidx[ci++] = q + NV + 1;
      }
      // north, then face
      const mark = (dir, col, k) => {
        for (let e = 0; e < 2; e++) for (let i = 0; i < 3; i++) {
          axp[(ax + e) * 3 + i] = C.p[i] + lift[i] + (e ? dir[i] * sz * k : 0);
          axc[(ax + e) * 3 + i] = col[i];
        }
        ax += 2;
      };
      mark(upc, [1.0, 0.72, 0.2], 1.5);
      mark(out, [0.3, 0.75, 1.0], 1.0);
      cm++;
    }

    const bn = bg.pos.length / 3;
    const bough = bn ? { pos: new Float32Array(bg.pos), nrm: new Float32Array(bg.nrm), uv: new Float32Array(bn * 2),
      col: new Float32Array(bn * 3), tin: new Float32Array(bg.tin), bir: new Float32Array(bn), piv: new Float32Array(bg.piv),
      axs: new Float32Array(bn * 3).fill(0).map((v, i) => (i % 3 === 1 ? 1 : 0)), idx: new Uint32Array(bg.idx) } : null;

    // TIER TWO: the garnish. Small sprigs on the branchlets, breaking the core's edge and giving it detail.
    // `tuft`: one card per sprig, or two crossed at right angles. One card is the cheap way and it disappears
    // edge-on, which is where a canopy shows its worst: the garnish thins out exactly on the branchlets whose
    // seats happen to face across the view, and the thinning moves as the camera does.
    const TU = Math.max(1, Math.round(o.tuft));
    const nL = leafAt.length, lp = new Float32Array(nL * TU * 12), ln = new Float32Array(nL * TU * 12), lu = new Float32Array(nL * TU * 8), lc = new Float32Array(nL * TU * 12), lt = new Float32Array(nL * TU * 12), lidx = new Uint32Array(nL * TU * 6);
    const lb = new Float32Array(nL * TU * 4), lvp = new Float32Array(nL * TU * 12), lax = new Float32Array(nL * TU * 12);
    let v = 0, ii = 0, made = 0;
    for (const L of leafAt) {
      // THE PINNACLES. The garnish is kept only where the foliage is at its lit surface -- few clusters
      // around it, and high in the crown -- instead of being scattered evenly through the mass. Scattered,
      // a lighter tier reads as blossom over the foliage rather than as the part of it the light reaches;
      // gathered on the crest it is what a canopy's top actually looks like. `crest` is how buried a sprig
      // may be before it is dropped, and `brow` how much of that is height rather than burial.
      const bz = shadeAt(L.p), up = Math.max(0, Math.min(1, (L.p[1] - cy0) / span2));
      if (bz * (1 - o.brow) + (1 - up) * o.brow > o.crest) continue;
      L.bury = buried(L.p);
      const sz = o.size * (0.62 + 0.7 * r()) * (L.small ? 0.78 : 1);
      const u0 = unit(cross3(L.t, L.n)), v0 = L.n;
      const face = [0, 1, 2].map((i) => u0[i] * Math.cos(L.roll) + v0[i] * Math.sin(L.roll));
      // where the sprig points: `pitch` along the twig it grew on, `splay` out from it, `fall` down under itself.
      const alongA = unit([0, 1, 2].map((i) => L.t[i] * o.pitch + face[i] * L.side * o.splay - (i === 1 ? o.fall : 0)));
      // which way its sheet is turned: at `lie` 0 it swings round to face out of the canopy, the flat billboard
      // of every game tree; at 1 it keeps the plane it is seated in, and shows its edge when the light is wrong.
      const outAx = unit(cross3(alongA, L.away));
      let ownAx = unit(cross3(alongA, face));
      if (ownAx[0] * outAx[0] + ownAx[1] * outAx[1] + ownAx[2] * outAx[2] < 0) ownAx = ownAx.map((q) => -q);
      const across = unit([0, 1, 2].map((i) => outAx[i] + (ownAx[i] - outAx[i]) * o.lie));
      let trueN = unit(cross3(alongA, across));
      if (trueN[0] * L.away[0] + trueN[1] * L.away[1] + trueN[2] * L.away[2] < 0) trueN = trueN.map((q) => -q);
      // mirrored on half the cards, so four drawn cells read as eight. A frond is not symmetric about its rib
      // -- its leaflets skip and lean -- so its mirror is a different frond for nothing.
      const cq0 = Math.floor(r() * 4), cq1 = (cq0 + 1 + Math.floor(r() * 3)) % 4, mir = r() < 0.5;
      for (let c = 0; c < TU; c++) {
        // the second card takes a DIFFERENT cell of the atlas. Two copies of one frond crossed at a right angle
        // read as an asterisk wherever the pair is seen edge-on, because their midribs meet at a point and their
        // leaflets answer each other exactly.
        const cq = c ? cq1 : cq0, cu = (cq & 1) * 0.5, cv = (cq >> 1) * 0.5;
        // the second card keeps the sprig's length and turns its width onto the sheet's own normal
        const wide = c === 0 ? across : trueN, nrm = c === 0 ? trueN : across.map((q) => -q);
        for (let w = 0; w < 4; w++) {
          const sx = (w === 0 || w === 3) ? -1 : 1, sy = (w < 2) ? 0 : 1, k = v;
          for (let i = 0; i < 3; i++) {
            lp[k * 3 + i] = L.p[i] + alongA[i] * sz * 1.7 * sy + wide[i] * sz * 0.85 * sx;
            ln[k * 3 + i] = unit([0, 1, 2].map((j) => nrm[j] + (L.away[j] - nrm[j]) * o.norm))[i];
            lc[k * 3 + i] = i === 0 ? L.u : i === 1 ? L.flut : L.phase;
            lt[k * 3 + i] = (L.tone === undefined ? 1 : L.tone) * tuck((L.t0 + L.u) / 2.2) * sky(L.p[1]) * L.bury;
            lvp[k * 3 + i] = L.p[i]; lax[k * 3 + i] = wide[i];
          }
          lu[k * 2] = cu + (((w === 0 || w === 3) !== mir) ? 0 : 0.5); lu[k * 2 + 1] = cv + (sy ? 0.5 : 0);
          lb[k] = due(L.far === undefined ? 0 : L.far, (L.t0 === undefined ? 0 : L.t0 + L.u) / 2.2, 1);
          v++;
        }
        const o4 = (made * TU + c) * 4;
        lidx[ii++] = o4; lidx[ii++] = o4 + 1; lidx[ii++] = o4 + 2;
        lidx[ii++] = o4; lidx[ii++] = o4 + 2; lidx[ii++] = o4 + 3;
      }
      made++;
    }
    return {
      stem: { pos: sp, nrm: sn, uv: su, col: sc, tin: st, bir: sb, piv: svp, axs: sax, idx: sidx.subarray(0, b) },
      bough,
      core: { pos: cp, nrm: cn, uv: cuv, col: cc, tin: ct, bir: cb, piv: cvp, axs: cax, idx: cidx.subarray(0, ci) },
      north: { pos: axp.subarray(0, ax * 3), col: axc.subarray(0, ax * 3) },
      leaf: { pos: lp, nrm: ln, uv: lu, col: lc, tin: lt, bir: lb, piv: lvp, axs: lax, idx: lidx.subarray(0, ii) },
      twigs: paths.length, sprigs: made, cores: cm, raw: coreAt.length, nb: nbUsed,
      stat, dbg,
      cog: (() => { let y = 0, n = 0, lo = Infinity;
        for (const st of seats) lo = Math.min(lo, st.p[1]);
        for (const C of coreAt) { if (o.ghost && C.cell === 0 && !C.body) continue; y += C.p[1] + o.perk * C.size; n++; }
        return n ? y / n - lo : 0; })(),
      // HOW FAR THE BRANCHLETS REACH PAST THE WOOD THEY GROW ON, as a fraction. The seats sit on the main
      // branches, so the furthest seat is the main branches' own reach; the furthest point of any branchlet
      // is the whole wooden silhouette. Measured across the trunk's axis, because the complaint is about
      // lateral reach and a branchlet that hangs straight down does not widen anything. Eyeballing this from
      // a render cannot work: the stems are one pixel wide and half of them are in shadow.
      // HOW FAR THE CANOPY REACHES PAST THE WOOD IT SITS ON. The seats are on the branches, so the furthest
      // seat from the trunk's foot is the wood's own reach; a card's furthest corner is the canopy's. This
      // is the number the eye was objecting to all along -- not the branchlets, which are a pixel wide, but
      // the mass hanging a long way beyond the last wood that could hold it.
      over: (() => {
        if (!seats.length || !coreAt.length) return 0;
        let bx = 0, by = 1e9, bz = 0;
        for (const st of seats) { bx += st.p[0] / seats.length; bz += st.p[2] / seats.length; by = Math.min(by, st.p[1]); }
        // ACROSS and UP kept apart. A single radius mixes them, and they are two different complaints with
        // two different answers: a canopy can sit correctly on its wood in height and still reach a long way
        // out past it, which one number averages away.
        const across = (q) => H(q[0] - bx, q[2] - bz, 0), up = (q) => q[1] - by;
        let wh = 0, wv = 0, fh = 0, fv = 0;
        for (const st of seats) { wh = Math.max(wh, across(st.p)); wv = Math.max(wv, up(st.p)); }
        for (const C of coreAt) {
          if (o.ghost && C.cell === 0 && !C.body) continue;   // not drawn, so not part of how far the canopy reaches
          const pad = (C.size || o.core) * 0.62;
          fh = Math.max(fh, across(C.p) + pad); fv = Math.max(fv, up(C.p) + pad);
        }
        return { h: wh > 1e-6 ? fh / wh : 0, v: wv > 1e-6 ? fv / wv : 0 };
      })(),
      ext: (() => {
        if (!seats.length || !paths.length) return 0;
        let cx = 0, cz = 0;
        for (const st of seats) { cx += st.p[0] / seats.length; cz += st.p[2] / seats.length; }
        let rs = 0, rt = 0;
        for (const st of seats) rs = Math.max(rs, H(st.p[0] - cx, st.p[2] - cz, 0));
        for (const pa of paths) for (const q of pa.pts || pa) {
          const v = q.p || q;
          if (v && v.length >= 3) rt = Math.max(rt, H(v[0] - cx, v[2] - cz, 0));
        }
        return rs > 1e-6 ? rt / rs : 0;
      })() };
  }
  window.Twigs = { build, front };
})();
