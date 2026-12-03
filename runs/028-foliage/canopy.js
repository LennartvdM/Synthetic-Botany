// A CANOPY, seated on a tree that has already grown. It adds no wood.
//
//   read     what the tree offers: its thin wood, its foot, its height
//   seat     where masses sit: places on the thin wood, each as far from the others as can be found
//   size     how large each is: by the room it has, by how near the trunk it is, by what stands over it
//   fan      lesser masses standing off each, stepping down in size outward
//   (or, for `skirts`, none of the above: a stack of skirts is put round the leader; see skirts())
//   pieces   what a mass is made of. Always a few large BULBS; what breaks them is the `body`:
//              cups     no bulb is drawn; each is an assembly of pleated cups opening outward
//              bites    hollows scooped out of the bulbs, a hollow tongue on the rim of each, loose tongues
//              blades   whole bulbs, with pointed hollow-flanked blades standing out of them
//   emit     every piece is one patch of surface, made by one routine, which also lays the sheet on it
//
// Two things hold everywhere, by construction and not by tuning:
//   - A LEAF IS ONE SIZE. A patch's texture coordinates are distances along its own surface. Nothing about
//     how large the patch is enters into it. (See leafsheet.js.)
//   - SIZES ARE DRAWN, AND REPORTED. Every size passes through one draw, and `stat` in what is returned
//     gives the spread of the masses and of the pieces every time, whatever was changed.
//
// Settings are grouped, and a setting that does not exist is an error, not a silent new one.
(function (root) {
  'use strict';
  const H = Math.hypot, TAU = Math.PI * 2, GOLD = 2.399963, UP = [0, 1, 0];
  const add = (a, b, k) => [a[0] + b[0] * (k === undefined ? 1 : k), a[1] + b[1] * (k === undefined ? 1 : k), a[2] + b[2] * (k === undefined ? 1 : k)];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (v) => { const l = H(v[0], v[1], v[2]) || 1e-9; return [v[0] / l, v[1] / l, v[2] / l]; };
  const dist = (a, b) => H(a[0] - b[0], a[1] - b[1], a[2] - b[2]), flat = (a, b) => H(a[0] - b[0], a[2] - b[2]);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const rng = (s) => { let a = (s * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const across = (n) => unit(cross(n, Math.abs(n[1]) < 0.9 ? UP : [1, 0, 0]));          // any unit vector square to n
  const local = (F, v) => [F[0][0] * v[0] + F[1][0] * v[1] + F[2][0] * v[2], F[0][1] * v[0] + F[1][1] * v[1] + F[2][1] * v[2], F[0][2] * v[0] + F[1][2] * v[1] + F[2][2] * v[2]];
  const turnY = (v, ang, lift) => { const c = Math.cos(ang), s = Math.sin(ang); return unit([v[0] * c - v[2] * s, v[1] + lift, v[0] * s + v[2] * c]); };
  const quant = (a, f) => a.length ? a[Math.min(a.length - 1, Math.floor(a.length * f))] : 0;

  const DEFAULTS = {
    cut: 'cups', seed: 1, R0: 0.2, leafless: false,
    body: 'cups',           // what breaks the bulbs: cups, bites or blades (a cut sets this; see CUTS)
    company: 0.35,          // how close the neighbours stand, 0 alone to 1 a close stand: raises the lowest seat
    seat: { thin: 0.36,     // wood may bear where what stands together is under this share of the trunk's girth
      near: 0.15,           // ...counting the strands that pass within this of the place
      gap: 0.16,            // seats are taken until none is further than this from one taken (share of height)
      proud: 0.12,          // the last stretch of a limb is left bare, so its point stands out of the foliage
      low: 0.38, crowd: 0.35 },   // nothing sits below `low` of the tree's height, plus `crowd` of it at company 1
    size: { room: 1.6,      // a mass is this many times the distance to its nearest neighbour: they overlap
      least: 0.2, most: 1.0,
      over: 1.45,           // and none is more than this many times the middle mass of its own tree
      central: 2.2,         // the middle of the draw is this much larger at the trunk than at the crown's edge
      uneven: 1,            // how wide every draw of a size is (0: none)
      convex: 1 },          // ...narrowed by this for what is convex: a smooth bulb at twice the size takes over
    shade: { reach: 0.9, side: 0.6,   // a mass shades what is under it, less the further under (side light)
      lesser: 0.5, drop: 0.9,         // a part-shaded seat bears a lesser mass; one shaded nearly wholly, none
      dim: 0.18 },                    // and what is under others is this much darker
    fan: { n: 1, spread: 0.6, second: 0.7, third: 0.45 },   // lesser masses off each, and their share of it
    mass: { count: [7, 5, 3],          // how much a mass of each step is made of
      wide: 0.6, deep: 0.75, tall: 0.55, sit: 0.1 },        // the low loaf its bulbs are set over, in its own sizes
    bulb: { share: 0.42, size: 0.8, long: 1.25, tall: 0.85, deep: 0.94, skirt: 1.75, proud: 0.55, wobble: 0.12, facets: 20 },
    cups: { n: 11, span: 2.2, sunk: 0.3, wide: 0.62, deep: 0.6, pleat: 0.13, notch: 0.4, facets: 16,
      up: 0,                // how far a cup's mouth is turned to the sky (or, negative, to the ground)
      again: 0, brood: 3, step: 0.6, lobed: 0.45 },   // a cup bears about `brood` smaller cups on its lip, and they theirs, up to `again` deep
    bites: { n: 6, wide: 0.62, deep: 0.5, floor: 0.45, lip: 0.65 },
    tongues: { n: 0.5, size: 0.5, long: 0.6, bow: 0.7, root: 0.22, facets: 9,
      chain: 1, second: 0.85, step: 0.58, swing: 1 },   // off a tongue's end another, `chain` long, each a `step` of the last, turned aside by `swing`
    blades: { n: 1.2, wide: 0.5, long: 1.5, flat: 0.55, bend: 0.5, facets: 12,
      side: 2, again: 1, step: 0.58, splay: 1 },        // off a blade's flanks `side` smaller blades, and off theirs, `again` deep
    lean: { up: 0.55, out: 0.45 },   // which way what stands on a bulb leans: to the sky, out of the mass (negative up: it hangs)
    skirts: { n: 13, low: 0.18, top: 0.97,   // how many, and from what share of the tree's height to what
      wide: 0.38, shrink: 1.1,  // the lowest one's reach as a share of the height, and how fast they narrow upward
      point: 0.92, thin: 0.2,   // how near nothing the top one is (1: nothing), and how many fewer fronds it has
      drop: 0.65, steep: 2.2,    // how far a skirt's rim falls against its reach, and how much more so toward the top
      uneven: 0.7, tilt: 0.12, jitter: 0.2, scallop: 0.18, wave: 0.07, soft: 0.5, facets: 30,
      fill: 1, clumps: 3,     // under 1, a skirt is not a ring but about `clumps` arcs covering this share of it
      miss: 0,              // the chance a tier is simply not there
      lee: 0,               // weather from one side: higher up, what is left is on the other side, and less of it
      inner: 0,             // a clump starts this share of its reach out from the trunk: bare wood inward, needles at the ends
      layers: 1,            // a clump is this many layers, each smaller and a little above the last: a tuft and not a fan
      fronds: 0, frond: 0.18, // a tier is this many separate fronds, each a long narrow strip this wide (of its length), drooping
      frondLayers: 1,       // each frond this many stacked layers, a little shorter and higher each: a frond with thickness
      reachVar: 0.25,       // how unevenly long fronds are: from 1/(1+this) to (1+this) of the tier's reach
      saw: 0, sawN: 6,      // a frond's edges cut into this many teeth a side, this deep (each tooth its own depth)
      hang: 0.45,           // how far a frond's edges hang below its middle, against their distance from it
      cards: 0, cross: 0,   // a frond is a card wearing one whole painted branch; and a second card crossed through it, upright
      shingle: 0, steepS: 1.0, cup: 0.25,   // ...or a card hanging steeply from the trunk like a scale, this steep, cupped round it
      clump: 0,             // with `grain`: how unevenly the shingles lie. A few broad swellings and hollows laid over the
                            // cone (more shingles, and longer, in a swelling; few or none in a hollow), the gaps between
                            // tiers drawn uneven, and each tier's shingles drawn together toward two or three places on its
                            // ring. Nought: spread evenly, as before.
      grade: [0.58, 1.14],  // a shingle's value from its root to its tip: dark where it is tucked under the tier above, light
                            // where it hangs out into the open. Value only; the hue is the tree's. [1, 1]: one value, as before.
      pitch: null,          // with shingles: THE BOUGHS' GESTURE. [lowest, highest]: how far below level a bough leaves the stem at the
                            // foot of the crown, and at its top (negative: above level, reaching up). Null: every one hangs at `steepS`.
      sweep: [0.6, -0.35],  // ...and how far it turns back toward level by its tip, lowest and highest: the low boughs sag and lift
                            // at their ends, the top ones reach up and arch over
      flag: 0,              // boughs this much longer on one side of the tree than the other
      boughs: 5,            // with `pitch`: about this many boughs to a tier
      every: 0.03, least: 0.22, drape: 0.95, bunch: 0, bu: { size: 0.6, pow: 0.45, n: 11, lo: -0.4, out: 0.35, sink: 0.35, wide: 1.25, root: 0.5, sag: 0.4, up: 0.7, under: 0.72, apart: 0.35, most: 230, ball: 0, ballR: 0.55, skin: 0.5, hang: 0.55, cap: 0.97, low: -0.45, core: 0, flat: 0.8, lumps: 0.12, len: 1, lobes: 0, lobe: 0.45, nolin: 0, coreShade: 0.95 }, crossed: 0, table: 0, aprons: 0, thick: 0, layers: 1, solo: 0, mound: 0, md: { hull: 1, pad: 0.35, bare: 0.45, allSpires: 0, ring: 0.6, out: 0.35, skin: 0.25, face: 0.8, step: 0.22, len: 0.7, n: 4, belly: 1.6, fwd: 0.4, lift: -0.5, low: -0.1, sag: 0.08, flick: 1.6, wide: 1.25, root: 0.45, from: 0.35, spire: 0.24, sw: 0.55, pass: 10, share: 0.27, push: 0.5, give: 0.15 }, candles: 0, cd: { n: 130, core: 60, coreR: 0.5, coreS: 0.5, low: 0.1, wide: 0.13, cap: 0.2, base: 0.1, over: 0.02, taper: 0.15, rise: 1, len: 0.13, fat: 0.4, neck: 0.3, tm: 0.85, vary: 0.35, big: 0.15, bigK: 1.6, proud: 0.3, tilt: 0.4, bend: 0.25, sheets: 3, teeth: 1, paint: 0.15, soft: 0.75, back: 0.6, org: 1, orgDn: 0.08, azj: 0.5, pick: 10, group: 3.5, fan: 0.6, lean: 0.1, form: 1, dome: 0.5, tdeep: 0.15, grade: [0.55, 1.2], top: 5, topK: 1.4, topS: 1, topUp: 0.3, topSink: 0.45 }, flutes: 0, fl: { fork: 0, forkMain: 0, forkWide: 0.6, forkLow: 0, forkFlutes: 0, forkCover: 0, forkFlute: 0, trunkWide: 1, trunkOver: 0, share: 0.27, len: 0.3, wide: 0.3, fold: 1.1, sag: 0.35, up: 0.6, curl: 0.8, lin: 0.35, paint: 0.3, coarse: 1, scallop: 0.2, teeth: 0, thin: 0.35, follow: 1, shape: 0, belly: 2, spire: 0.25, crown: 0, folds: 6, valley: 0.35, shells: 3, cross: 0, notch: 0.55, rake: 0.6, flick: 0.5, vary: 0.45, pleat: 0.4, storey: 0, brush: 0, bristle: 0.8, per: 12, bwide: 0.55, bsag: 0.5, bup: 0.8, root: 0.28, crossW: 1.1, cap: 0, riseW: 1.2, crossDn: 0.15, crossUp: 0, stack: 1, stackDn: 0.12 }, pads: 0, pd: { size: 0.17, rings: 4, n: 6, dome: 0.28, sag: 0.12, up: 0.2, fold: 0.35, wide: 1.9, out: 0.3, crown: 0.6, root: 0.12, lift: 0.06 }, para: { on: 0, tiers: 6, n: 16, under: 0.25, drop: 0.02, cap: 0.06, wide: 0.3, over: 1.35, sag: 0.4, up: 0.5, fw: 1, lump: 0.3, belly: 2, upper: 1.3, aspect: 0, floor: 1, soft: 0.1, leader: 0 }, strip: [1.24, 0.62], sag: [0.9, 0.75, 1.1], lift: 0.3, under: 1,          // ...and a shingle every so far along a bough's line, a share of the tree's height: close enough that they
      // WEEPING (`weep`, see skirts): whorls of long pendant tassels hung along the leader by its own length, so a leader that
      // nods over is clothed round its crook. `wp`: tassels to a whorl (`n`), whorls every `every` of the height along the stem,
      // the run out from the stem before falling (`reach` at the lowest whorl, `top` at the highest, `bell`: how the run grows
      // downward), how far each falls as a share of its root's height over the ground (`hang`), rising off the stem (`lift`),
      // drifting out as it falls (`drift`), kicked out over its last `kz` (`kick`); width (`wide`, times `fl.wide`), teeth (`tm`,
      // times the hand's), root width (`root`); the drooping terminal: crossed sheets `tip` of the height long, `tipw` wide, or (`tipn`) that many tassels leaving the
      // leader's end along it; `thin`: how much fewer to a whorl at the top. `cap`: the most a tassel may climb as it leaves the
      // stem (its first direction's rise), so where the leader lies over, its tassels drape from it and do not stand above it.
      // CURTAINS (`part`): a whorl's tassels are drawn in toward `parts` partings, the same for the whole tree and turning
      // `twist` of a turn up it, and those that fall in the `gap` between two curtains are left out, so the cloak hangs in folds; and each curtain
      // runs out its own way, `fold` (as a log-spread) further or nearer, so the folds stand at different depths. `young`: the share of the
      // leader's length at its top that is fresh shoot, bearing half as many tassels and half as long, so a crook stands clear.
      weep: 0, wp: { n: 7, every: 0.035, reach: 0.2, top: 0.05, bell: 1.4, hang: [0.4, 0.75], htop: 0, lift: 0.4, drift: 0.12, kick: 0.5, kz: 0.25, wide: 0.4, tm: 2, root: 0.5, tip: 0.13, tipw: 0.05, tipn: 0, thin: 0.4, cap: 1, part: 0, gap: 0, parts: 5, twist: 0.6, fold: 0, young: 0 },
                            // overlap and the bough is one fringed mass
      wood: null,           // ...and no wood drawn along it. A single-stemmed pine has no limbs apart from its boughs: the bough is
                            // the foliage. (A tone here, against the leaves' own, draws the line as a thin limb; that was tried, and read
                            // as sticks with washing on them.)
      bud: 0,               // with `grain`: close the tip with a few short shingles held steeply against the leader
      turn: 0.4,            // how far a shingle may be turned about its own length (radians either way, half this): turned
                            // cards are seldom all edge-on at the outline, where flat ones smear into streaks
      longest: 0.42,        // with `grain`: no shingle longer than this share of the tree's height. Its painting grows with it,
                            // so a big one wears big leaves, and that is what looks wrong, not the count.
      grain: 0, cover: 2,   // with shingles: `grain` is how long a shingle is, a share of the tree's height at the foot of the
                            // crown (a little less toward the top), and `cover` how many shingles deep the cone lies. The
                            // counts follow: tiers spaced by how far a shingle hangs, as many to a tier as fill its ring
                            // `cover` times. A shingle longer than its tier's reach hangs steeper, so the outline keeps its
                            // width. Nought: `n` tiers of `fronds`, each shingle as long as its tier reaches, as before.
      sprays: 0, sprayLen: 0.45, ribShare: 0.5,   // sprays off each frond's rib, their length against the frond's, and how wide the rib is then
      flare: 1,             // above 1, a frond is narrow at the trunk and widest out toward its end, a fan
      // WIND (with `flutes`): one steady wind from one side, `s` strong (0: none), blowing toward the tree's own wind (`tree.wind`,
      // from its habit) or else toward `az`. It is stronger higher up. What faces into it goes without: a flute's length is cut by
      // `starve` times the exposure times how squarely it faces upwind, and one cut to under a fifth is not grown at all; what
      // faces away grows on, `lee` times longer. Every flute is combed downwind (`comb`: its root turned toward the wind's way;
      // `stream`: its length bent further that way toward its tip) and lifted from hanging toward level (`lift`). The spire is
      // sheared over downwind (`shear`) and pressed down (`flat`), its sheets longer to the lee and shorter to the wind.
      wind: { s: 0, az: 0, lee: 1, starve: 1.2, comb: 0.8, stream: 0.5, lift: 0.6, shear: 0.6, flat: 0.35 },
      follow: 0 },          // with 1, clumps are set at the ends of the tree's own branches near that height, where it has any
    tone: { tint: [1, 1, 1],    // the colour of the whole canopy, against the sheet's own
      alt: [1, 1, 1], vary: 0,   // ...and each tree is moved toward `alt` by up to `vary`, at random, so no two are one colour
      tip: 0,               // a frond is lighter toward its tip by this much
      fleck: [1, 1, 1],     // the tint of what is too fine to wear leaves
      pad: 0.3,             // light along the top of a mass, dark under its skirts
      soft: 0.7 },          // how far a hollow piece is lit by where it sits in its mass and not by its own tilt
    sheet: { tile: 0.6, px: 1024, leaf: 0.045, broad: 0.34, cover: 2.0, lobes: 3.5, notch: 0.62, blunt: 0.88, gloss: 0.6, sheen: 0.12,
      cards: { kind: 'spray', needles: 0, solid: 0 }, // what is painted for cards: 'spray' (whole branches) or 'shingle' (hanging fans); see leafsheet.js
      rim: 2.5,             // how many leaf-lengths in from a patch's edge the leaves thin out
      comb: 0,              // leaves combed along a piece, this far off its axis (see leafsheet.js); 0 is any way
      tuft: 1, fan: 0.6,    // each place a clump of this many long needles fanned this wide (1: single leaves)
      bend: 0, root: 0,     // ...each needle curved this much, and this much darker at its root than at its tip
      fine: 0 }             // a piece narrower than this many leaf-lengths wears no leaves: it is toned as one thing, root to tip
  };
  // A CUT is a kind of tree: what it changes from the above. Three differ in what breaks the bulbs; one is cups
  // that bear cups; two more are cups and bites with their tongues run on in chains, hanging and standing.
  const CUTS = {
    cups: { body: 'cups', tongues: { n: 0.3, second: 0.7 } },
    bites: { body: 'bites', size: { convex: 0.35 } },
    blades: { body: 'blades', size: { convex: 0.35 }, tongues: { n: 0 } },
    nested: { body: 'cups', cups: { n: 3, again: 3, brood: 3, step: 0.62, deep: 1.1, wide: 0.42, up: 0.5 }, tongues: { n: 0 }, sheet: { fine: 0.7 }, tone: { fleck: [1.25, 1.1, 0.95] } },
    // SHELVES: leaves narrowed to needles on the sheet itself, laid in flat shelves along every branch from near
    // the ground, mouths up, darker; nothing of a mass's own shape is left but the shelf. (Goes with `whorled`.)
    skirts: { body: 'skirts', sheet: { leaf: 0.05, broad: 0.07, lobes: 0, notch: 0, blunt: 0.25, cover: 3.2 }, tone: { tint: [0.68, 0.82, 0.78] } },
    // RAGGED: the same skirts, broken by weather. Tiers are a few clumps with sky and trunk between, some tiers are
    // gone, the bare trunk shows below, and higher up what is left is on the lee side.
    // FRONDS: tiers of separate drooping fronds with a combed sheet laid along each.
    // The skirt cheat again, made of separate parts.
    fronds: { body: 'skirts', skirts: { n: 46, fronds: 4.5, frond: 0.42, frondLayers: 1, sprays: 7, sprayLen: 0.42, ribShare: 0.45, reachVar: 0.6, flare: 1.6, uneven: 1, low: 0.3, top: 0.96, wide: 0.24, shrink: 0.8, drop: 0.5, steep: 0.8, miss: 0.04, lee: 0.2, inner: 0.03, jitter: 0.3 },
      sheet: { leaf: 0.06, broad: 0.07, lobes: 0, notch: 0, blunt: 0.05, cover: 3.0, comb: 0.6, rim: 0.9, tile: 0.6 },
      tone: { tint: [0.68, 0.82, 0.78] } },   // (the skirts' colour; colour is not being worked on yet)
    // TIERED: few big broad fronds with sawtooth edges, in clear tiers with the trunk showing between them.
    // A few dozen pieces where `fronds` has well over a thousand; the trunk carries the tree.
    tiered: { body: 'skirts', skirts: { n: 10, fronds: 5, frond: 0.6, frondLayers: 1, saw: 0.45, sawN: 8, hang: 0.8, reachVar: 0.3, flare: 1.3, uneven: 0.35, low: 0.3, top: 0.98, wide: 0.27, shrink: 0.9, drop: 0.45, steep: 0.8, miss: 0.05, lee: 0.15, inner: 0.02, jitter: 0.25 },
      sheet: { leaf: 0.12, broad: 0.022, lobes: 0, notch: 0, blunt: 0, cover: 2.4, comb: 0.4, tuft: 5, fan: 0.85, bend: 0.18, root: 70, rim: 2.4, tile: 0.8 }, tone: { tint: [0.68, 0.82, 0.78] } },
    // PAINTED: each frond a card wearing a whole painted branch, crossed by a second; tiers on a straight trunk.
    // SHINGLED: broad fans hanging steeply from the trunk, overlapping tier over tier like scales.
    shingled: { body: 'skirts', skirts: { grain: 0.6, cover: 1.8, clump: 0.55, turn: 1.1, cup: 0.4, bud: 1, pitch: [0.55, -0.15], drape: 0.3, crossed: 1, flag: 0.12, boughs: 7, every: 0.048, least: 0.3, n: 27, fronds: 13, cards: 1, shingle: 1, steepS: 1.0, reachVar: 0.15, uneven: 0.25, low: 0.33, top: 0.92, point: 0.78, thin: 0, wide: 0.23, shrink: 1.0, drop: 0.5, steep: 0.6, miss: 0.03, lee: 0.1, inner: 0.02, jitter: 0.2 },
      sheet: { cards: { kind: 'shingle', needles: 1 } }, tone: { tint: [0.68, 0.82, 0.78] } },
    // APRONS: the same tree in few pieces. A tier is two to four broad lobes of one surface each, wearing a painted fringe of sprays.
    aprons: { body: 'skirts', skirts: { grain: 0.6, cover: 1.9, clump: 0.55, turn: 1.1, cup: 0.4, bud: 1, aprons: 3, thick: 0.13, layers: 4, under: 0, pitch: [0.55, -0.15], drape: 0.3, crossed: 1, flag: 0.12, boughs: 7, every: 0.048, least: 0.3, n: 27, fronds: 13, cards: 1, shingle: 1, steepS: 1.0, reachVar: 0.15, uneven: 0.25, low: 0.33, top: 0.92, point: 0.78, thin: 0, wide: 0.28, shrink: 1.0, drop: 0.5, steep: 0.6, miss: 0.03, lee: 0.1, inner: 0.02, jitter: 0.2 },
      sheet: { cards: { kind: 'fringe', needles: 1 } }, tone: { tint: [0.68, 0.82, 0.78] } },
    // ONE FLUTE, alone, to be looked at: a folded wedge (see `flute` in skirts)
    // FLUTES: the same tree built of folded wedges, a whorl of them to a tier, all toothed from the one hand
    pagodas: { body: 'skirts', skirts: { grain: 0.6, cover: 2.1, clump: 0.55, bud: 1, flutes: 7, grade: [0.58, 1.14], fl: { teeth: 5, scallop: 0, wide: 0.38, thin: 0, shape: 1, crown: 0.11, cross: 3 }, pitch: [0.55, -0.15], flag: 0.12, reachVar: 0.15, uneven: 0.25, low: 0.33, top: 0.92, point: 0.78, wide: 0.19, shrink: 1.0, lee: 0.1 },
      sheet: { cards: { kind: 'fringe', needles: 1, solid: 0.5 } }, tone: { tint: [0.68, 0.82, 0.78] } },
    // PROTO PINE, pinned 2026-12-03 (branch proto-pine): a frozen copy of `pagodas`, grown on habit=mast.
    // Do not edit. Variations get their own cut and start from a copy of this one.
    proto: { body: 'skirts', skirts: { grain: 0.6, cover: 2.1, clump: 0.55, bud: 1, flutes: 7, grade: [0.58, 1.14], fl: { teeth: 5, scallop: 0, wide: 0.38, thin: 0, shape: 1, crown: 0.11, cross: 3 }, pitch: [0.55, -0.15], flag: 0.12, reachVar: 0.15, uneven: 0.25, low: 0.33, top: 0.92, point: 0.78, wide: 0.19, shrink: 1.0, lee: 0.1 },
      sheet: { cards: { kind: 'fringe', needles: 1, solid: 0.5 } }, tone: { tint: [0.68, 0.82, 0.78] } },
    // ROOTED (pines/proto, round 4): the proto's canopy on habit=proto, whose wood is grown and drawn as it grew, roots and all,
    // its line read off the strands. The same flutes and spire; the spire's tip stands higher (`crossUp`) over the grown leader's
    // top, which is thicker than the tube's point was.
    rooted: { body: 'skirts', skirts: { grain: 0.6, cover: 2.1, clump: 0.55, bud: 1, flutes: 7, grade: [0.58, 1.14], fl: { teeth: 5, scallop: 0, wide: 0.38, thin: 0, shape: 1, crown: 0.11, cross: 3, crossUp: 0.06 }, pitch: [0.55, -0.15], flag: 0.12, reachVar: 0.15, uneven: 0.25, low: 0.33, top: 0.92, point: 0.78, wide: 0.19, shrink: 1.0, lee: 0.1 },
      sheet: { cards: { kind: 'fringe', needles: 1, solid: 0.5 } }, tone: { tint: [0.68, 0.82, 0.78] } },
    // WINDSWEPT: the proto in one steady wind. Grow it on `habit=windswept`, whose wood leans and dog-legs in the same wind;
    // the flutes read that wind off the tree. (The proto's random `flag` is off: the wind makes the asymmetry.)
    windswept: { body: 'skirts', skirts: { grain: 0.6, cover: 1.4, clump: 0.55, bud: 1, flutes: 7, grade: [0.58, 1.14], fl: { teeth: 5, scallop: 0, wide: 0.38, thin: 0, shape: 1, crown: 0.11, cross: 3 }, pitch: [0.55, -0.15], flag: 0, reachVar: 0.15, uneven: 0.25, low: 0.33, top: 0.92, point: 0.78, wide: 0.19, shrink: 1.0, lee: 0.1, wind: { s: 1, lee: 0.75, shear: 0.45, flat: 0.25 } },
      sheet: { cards: { kind: 'fringe', needles: 1, solid: 0.5 } }, tone: { tint: [0.68, 0.82, 0.78] } },
    // PADS (branch pines/pads): the proto's flutes, gathered off the stem into a few flat pads, one at the end of each limb and
    // a smaller one on the leader's tip. Grown on habit=pads, whose limbs are drawn as tubes and handed on as `t.axes`.
    pads: { body: 'skirts', skirts: { grain: 0.6, cover: 2.1, clump: 0.55, bud: 1, flutes: 7, pads: 1, grade: [0.58, 1.14], fl: { teeth: 5, scallop: 0, wide: 0.38, thin: 0, shape: 1, crown: 0.11, cross: 3 }, pitch: [0.55, -0.15], flag: 0.12, reachVar: 0.15, uneven: 0.25, low: 0.33, top: 0.92, point: 0.78, wide: 0.19, shrink: 1.0, lee: 0.1 },
      sheet: { cards: { kind: 'fringe', needles: 1, solid: 0.5 } }, tone: { tint: [0.68, 0.82, 0.78] } },
    // TIERS: the proto's foliage put up in a few flat storeys with bare stem between (see `fl.storey`), grown on habit=tiers.
    tiers: { body: 'skirts', skirts: { grain: 0.6, cover: 2.1, clump: 0.55, bud: 1, flutes: 7, grade: [0.58, 1.14], fl: { teeth: 5, scallop: 0, wide: 0.38, thin: 0, shape: 1, cross: 3, fold: 0.6, belly: 1.3,
      storey: { gap: 0.15, grow: 0.25, vary: 0.3, miss: 0.25, lop: 0.5, sag: 0.25, up: -0.4, shelves: 3, step: 0.02, inset: 0.22, many: 1.3, wd: 1.25, tuft: 0.07, wood: 1, weak: 0.35 }, crown: 0.07, follow: 0.5 }, pitch: [0.55, -0.15], flag: 0.12, reachVar: 0.15, uneven: 0.25, low: 0.3, top: 0.92, point: 0.78, wide: 0.24, shrink: 1.0, lee: 0.1 },
      sheet: { cards: { kind: 'fringe', needles: 1, solid: 0.5 } }, tone: { tint: [0.68, 0.82, 0.78] } },
    // BRUSHES (pines/brushes): grown on habit=brushes. No tiers and no spire: the trunk and its crooked limbs stand bare, and
    // every limb's and twig's end carries a brush, a ball or short cylinder of short flutes radiating from it (`fl.brush`).
    brushes: { body: 'skirts', skirts: { grain: 0.6, cover: 2.1, clump: 0.55, bud: 1, flutes: 7, grade: [0.58, 1.14], fl: { teeth: 5, scallop: 0, wide: 0.38, thin: 0, shape: 1, crown: 0.11, cross: 3, brush: 0.1, bristle: 0.35, per: 26, bwide: 0.45, bsag: 0.15, bup: 0.25, paint: 0.06, lin: 0 }, pitch: [0.55, -0.15], flag: 0.12, reachVar: 0.15, uneven: 0.25, low: 0.33, top: 0.92, point: 0.78, wide: 0.19, shrink: 1.0, lee: 0.1 },
      sheet: { cards: { kind: 'fringe', needles: 1, solid: 0.5 } }, tone: { tint: [0.68, 0.82, 0.78] } },
    // PARASOL (branch pines/parasol): the proto's flutes, hung not up a stem but as one wide, flat-bottomed, gently domed
    // parasol over the limbs of a tree that parts only at its top. Grow on habit=parasol. See `para` and variants/parasol.md.
    parasol: { body: 'skirts', skirts: { grain: 0.6, cover: 2.1, clump: 0.55, bud: 1, flutes: 7, grade: [0.58, 1.14], fl: { teeth: 5, scallop: 0, wide: 0.38, thin: 0, shape: 1, crown: 0.11, cross: 3, fold: 0.25 }, para: { on: 1, sag: 0.15, upper: 9, n: 22, aspect: 3.2, under: 0.2, floor: 2, lump: 0.8, leader: 1 }, pitch: [0.55, -0.15], flag: 0.12, reachVar: 0.15, uneven: 0.25, low: 0.33, top: 0.92, point: 0.78, wide: 0.19, shrink: 1.0, lee: 0.1 },
      sheet: { cards: { kind: 'fringe', needles: 1, solid: 0.5 } }, tone: { tint: [0.68, 0.82, 0.78] } },
    // WEEPING (branch pines/weeping): the proto's hand and painting, but the whorls are long pendant tassels hung along a
    // leader that nods over under its own load (grow on habit=weeping)
    weeping: { body: 'skirts', skirts: { grain: 0.6, cover: 2.1, clump: 0.55, bud: 1, flutes: 7, weep: 1, wp: { n: 11, cap: 0.3, part: 0.8, gap: 0.45, parts: 5, fold: 0.45, young: 0.25, every: 0.035, wide: 0.32, htop: 0.85, top: 0.03, reach: 0.26, bell: 2, tip: 0.12, tipn: 4, thin: 0.35, hang: [0.55, 0.95] }, grade: [0.58, 1.14], fl: { teeth: 5, scallop: 0, wide: 0.38, thin: 0, shape: 1, crown: 0.11, cross: 3 }, pitch: [0.55, -0.15], flag: 0.12, reachVar: 0.15, uneven: 0.25, low: 0.2, top: 0.92, point: 0.78, wide: 0.19, shrink: 1.0, lee: 0.1 },
      sheet: { cards: { kind: 'fringe', needles: 1, solid: 0.5 } }, tone: { tint: [0.68, 0.82, 0.78] } },
    // ANCIENT: the proto's flutes, whorled flat into pads on the ends of an old tree's limbs (habit=ancient), meeting as a table.
    ancient: { body: 'skirts', skirts: { grain: 0.6, cover: 2.1, clump: 0.55, bud: 1, flutes: 7, grade: [0.58, 1.14], fl: { teeth: 5, scallop: 0, wide: 0.38, thin: 0, shape: 1, crown: 0.11, cross: 3 }, pitch: [0.55, -0.15], flag: 0.12, reachVar: 0.15, uneven: 0.25, low: 0.33, top: 0.92, point: 0.78, wide: 0.19, shrink: 1.0, lee: 0.1,
      table: { n: 9, tiers: 4, reach: 0.32, most: 0.5, meet: 1.25, tilt: 0.25, rise: 0.035, drop: 0.03, grow: 0.3, sag: [0.12, 0.7], up: 0.7, wide: 1.25, under: 0.45 } },
      sheet: { cards: { kind: 'fringe', needles: 1, solid: 0.5 } }, tone: { tint: [0.68, 0.82, 0.78] } },
    // CHUBBY (pines/chubby): the proto made squat and toy-like. Few fat whorls with deep shadowed undersides, a short spire,
    // grown on habit=chubby (a short, very thick tube with a buttressed foot).
    chubby: { body: 'skirts', skirts: { grain: 0.6, cover: 0.8, clump: 0, bud: 1, flutes: 11, grade: [0.58, 1.14], fl: { teeth: 5, scallop: 0, wide: 0.38, fold: 1.2, lin: 0.9, sag: 0.3, up: 0.35, curl: 0.4, root: 0.5, thin: 0, shape: 1, crown: 0.12, cross: 3, crossW: 0.55, crossDn: 1.5, cap: 0.12, riseW: 0.4, stack: 3 }, pitch: [0.55, -0.15], flag: 0.12, reachVar: 0.08, uneven: 0.1, low: 0.2, top: 0.92, point: 0.78, wide: 0.34, shrink: 1.0, lee: 0.1 },
      sheet: { cards: { kind: 'fringe', needles: 1, solid: 0.5 } }, tone: { tint: [0.68, 0.82, 0.78] } },
    // DOME: the proto's flutes and hand, gathered into rounded bunches, one at the end of every limb of a wood that parts low
    // into a fan of limbs (grow it on habit=dome, which hands the limbs on as `t.axes`)
    dome: { body: 'skirts', skirts: { grain: 0.6, cover: 2.1, clump: 0.55, bud: 1, flutes: 7, bunch: 1, bu: { ball: 1, core: 0.65, coreShade: 0.55, lobes: 4, nolin: 1, skin: 0.65, len: 1.15, hang: 0.6, n: 24, most: 420, apart: 0.45, size: 0.66 }, grade: [0.58, 1.14], fl: { teeth: 5, scallop: 0, wide: 0.38, thin: 0, shape: 1, crown: 0.11, cross: 3 }, pitch: [0.55, -0.15], flag: 0.12, reachVar: 0.15, uneven: 0.25, low: 0.33, top: 0.92, point: 0.78, wide: 0.19, shrink: 1.0, lee: 0.1 },
      sheet: { cards: { kind: 'fringe', needles: 1, solid: 0.5 } }, tone: { tint: [0.68, 0.82, 0.78] } },
    // CANDLES (pines/candles): the proto with its whorls of hanging flutes replaced by a column of rising tufts (see `candles` in skirts)
    candles: { body: 'skirts', skirts: { cd: { topSink: 1.1, cap: 0.14 }, candles: 1, grain: 0.6, cover: 2.1, clump: 0.55, bud: 1, flutes: 7, grade: [0.58, 1.14], fl: { teeth: 5, scallop: 0, wide: 0.38, thin: 0, shape: 1, crown: 0.11, cross: 3 }, pitch: [0.55, -0.15], flag: 0.12, reachVar: 0.15, uneven: 0.25, low: 0.33, top: 0.92, point: 0.78, wide: 0.19, shrink: 1.0, lee: 0.1 },
      sheet: { cards: { kind: 'fringe', needles: 1, solid: 0.5 } }, tone: { tint: [0.68, 0.82, 0.78] } },
    // FORK: the proto on wood that parts once, halfway, into two leaders (habit=fork), a crown on each. See forkCrowns().
    fork: { body: 'skirts', skirts: { grain: 0.6, cover: 2.1, clump: 0.55, bud: 1, flutes: 7, grade: [0.58, 1.14], fl: { teeth: 5, scallop: 0, wide: 0.38, thin: 0, shape: 1, crown: 0.11, cross: 3, fork: 1, forkMain: 1, forkWide: 0.55, forkLow: 0.02, forkFlutes: 5, forkCover: 1.7, forkFlute: 0.5, trunkWide: 1, trunkOver: 0 }, pitch: [0.55, -0.15], flag: 0.12, reachVar: 0.15, uneven: 0.25, low: 0.33, top: 0.92, point: 0.78, wide: 0.19, shrink: 1.0, lee: 0.1 },
      sheet: { cards: { kind: 'fringe', needles: 1, solid: 0.5 } }, tone: { tint: [0.68, 0.82, 0.78] } },
    // MOUND: no one trunk. Several stems from one foot sprawl out and up (habit=mound), each clothed along its length in short,
    // upturned flutes, longest along its middle, so the stems' coats run together into one low cushion; each stem's end stands
    // up as a small spire of crossed sheets. Flutes of two stems that grow into each other push each other aside (`md`).
    mound: { body: 'skirts', skirts: { grain: 0.6, cover: 2.1, clump: 0.55, bud: 1, mound: 1, flutes: 7, grade: [0.58, 1.14], fl: { teeth: 5, scallop: 0, wide: 0.38, thin: 0, shape: 1, crown: 0.11, cross: 3 }, pitch: [0.55, -0.15], flag: 0.12, reachVar: 0.15, uneven: 0.25, low: 0.33, top: 0.92, point: 0.78, wide: 0.19, shrink: 1.0, lee: 0.1 },
      sheet: { cards: { kind: 'fringe', needles: 1, solid: 0.5 } }, tone: { tint: [0.68, 0.82, 0.78] } },
    pagoda1: { body: 'skirts', skirts: { solo: 1, grade: [0.58, 1.14], fl: { teeth: 5, scallop: 0 } }, sheet: { cards: { kind: 'fringe', needles: 1, solid: 0.5 } }, tone: { tint: [0.68, 0.82, 0.78] } },
    painted: { body: 'skirts', skirts: { n: 12, fronds: 5, cards: 1, cross: 1, reachVar: 0.35, uneven: 0.4, low: 0.3, top: 0.99, wide: 0.29, shrink: 0.9, drop: 0.55, steep: 0.8, hang: 0.25, miss: 0.04, lee: 0.15, inner: 0.02, jitter: 0.25 },
      tone: { tint: [0.68, 0.82, 0.78] } },
    ragged: { body: 'skirts', skirts: { n: 16, fill: 0.45, clumps: 5, miss: 0.12, lee: 0.5, low: 0.25, drop: 0.4, steep: 1.5, inner: 0.45, shrink: 1.0, scallop: 0.3, wave: 0.12, tilt: 0.25, jitter: 0.4, layers: 3 },
      sheet: { leaf: 0.05, broad: 0.07, lobes: 0, notch: 0, blunt: 0.25, cover: 3.2 }, tone: { tint: [0.6, 0.74, 0.7] } },
    shelves: { body: 'cups', company: 0, seat: { low: 0.06, gap: 0.075, proud: 0.03 }, size: { room: 1.4, most: 0.42, least: 0.14, central: 1, convex: 0.5 },
      shade: { lesser: 0.25, drop: 2 }, fan: { n: 1, spread: 0.4 }, mass: { wide: 0.9, tall: 0.25 }, cups: { n: 6, deep: 0.25, wide: 0.9, up: 1.2, span: 1.3, pleat: 0.25 },
      tongues: { n: 0 }, lean: { up: -0.3, out: 0.6 }, sheet: { leaf: 0.05, broad: 0.07, lobes: 0, notch: 0, blunt: 0.25, cover: 3.2 }, tone: { tint: [0.68, 0.82, 0.78] } },
    hanging: { body: 'cups', cups: { n: 5 }, tongues: { n: 2.2, chain: 7, step: 0.9, second: 1, size: 0.28, swing: 0.35 }, lean: { up: -1.1, out: 0.15 } },
    standing: { body: 'bites', size: { convex: 0.35 }, bites: { n: 3, lip: 1 }, tongues: { n: 1.5, chain: 6, step: 0.85, second: 1, size: 0.45, swing: 0.3 }, lean: { up: 1.6, out: 0.1 } } };

  function settle(opt) {
    const lay = (base, over, where) => { const out = Array.isArray(base) ? base.slice() : Object.assign({}, base);
      for (const k of Object.keys(over || {})) {
        if (!(k in base)) throw new Error('canopy: no such setting: ' + where + k);
        const group = base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]);
        if (group && !(over[k] && typeof over[k] === 'object')) throw new Error('canopy: ' + where + k + ' is a group of settings');
        out[k] = group ? lay(base[k], over[k], where + k + '.') : over[k]; }
      return out; };
    const cut = (opt && opt.cut) || DEFAULTS.cut;
    if (!CUTS[cut]) throw new Error('canopy: no such cut: ' + cut);
    return lay(lay(DEFAULTS, CUTS[cut], ''), opt, '');
  }

  // WHAT THE TREE OFFERS
  function read(tree, o) {
    const S = tree.strands.filter((s) => !s.loop), at = (s, k) => [s.X[k * 3], s.X[k * 3 + 1], s.X[k * 3 + 2]];
    const foot = [0, 0, 0], leaves = []; let top = -Infinity, n = 0, far = 1e-9;
    for (const s of S) { for (let k = 0; k < s.K; k++) top = Math.max(top, s.X[k * 3 + 1]);
      if (s.root < s.K) { const p = at(s, s.root); leaves.push(p[1]); foot[0] += p[0]; foot[2] += p[2]; n++; } }   // (a strand that is all root never leaves the ground)
    leaves.sort((a, b) => a - b); foot[0] /= Math.max(1, n); foot[2] /= Math.max(1, n); foot[1] = quant(leaves, 0.15);
    // HOW MUCH WOOD STANDS TOGETHER at a place: the strands that pass within `near` of it, as one girth. (Not
    // the girth of the strand the place is on: a tree is many fine strands, and each of them is thin even
    // in the middle of the trunk.)
    const near2 = o.seat.near * o.seat.near, girth = (p) => { let a = 0;
      for (const s of S) { let best = near2, bk = -1; for (let k = 0; k < s.K; k += 2) { const dx = s.X[k * 3] - p[0], dy = s.X[k * 3 + 1] - p[1], dz = s.X[k * 3 + 2] - p[2], d = dx * dx + dy * dy + dz * dz; if (d < best) { best = d; bk = k; } }
        if (bk >= 0) a += s.rho[bk] * s.rho[bk]; } return Math.sqrt(a); };
    const thin = [];
    for (const s of S) { const left = []; let acc = 0, first = -1;
      for (let k = s.K - 1; k >= Math.max(s.root, 1); k--) { left[k] = acc; acc += dist(at(s, k), at(s, k - 1)); far = Math.max(far, dist(at(s, k), foot)); }
      const ok = []; for (let k = Math.max(s.root, 2); k < s.K; k += 2) if (girth(at(s, k)) <= o.seat.thin * o.R0) { ok.push(k); if (first < 0) first = k; }
      if (!ok.length) continue;
      const bare = Math.min(o.seat.proud, 0.5 * left[first]);   // the last stretch of a limb bears nothing, so its point stands out
      for (const k of ok) if (left[k] >= bare) thin.push({ p: at(s, k), d: unit(sub(at(s, k), at(s, k - 1))) }); }
    return { foot, top, height: top - foot[1], far, thin };
  }
  // the front the clock sweeps: where the tree stands and how far it reaches
  function front(tree) { const W = read(tree, DEFAULTS); return { foot: W.foot, scale: W.far }; }

  // WHERE MASSES SIT: the highest place first, then always the place furthest from every one taken
  function seat(W, o) {
    const lowest = W.foot[1] + W.height * (o.seat.low + o.seat.crowd * o.company), pool = W.thin.filter((t) => t.p[1] >= lowest), seats = [];
    if (!pool.length) return seats;
    const near = pool.map(() => Infinity); let pick = pool.reduce((b, t, i) => (t.p[1] > pool[b].p[1] ? i : b), 0);
    while (seats.length < 48) { seats.push(pool[pick]); let best = -1, bd = 0;
      pool.forEach((t, i) => { near[i] = Math.min(near[i], dist(t.p, pool[pick].p)); if (near[i] > bd) { bd = near[i]; best = i; } });
      if (best < 0 || bd < o.seat.gap * W.height) break; pick = best; }
    return seats;
  }

  // HOW LARGE EACH IS
  function size(seats, W, o, draw) {
    const room = (m, all) => { let d = Infinity; for (const q of all) if (q !== m) d = Math.min(d, dist(q.p, m.p)); return isFinite(d) ? d : o.size.most; };
    let ms = seats.map((s) => ({ p: s.p, d: s.d, step: 0 }));
    for (const m of ms) m.size = clamp(o.size.room * room(m, ms), o.size.least, o.size.most);
    // what stands over a place: every mass above it, less the further above (light comes in under from the side)
    const cover = (q, me) => { let c = 0; for (const m of ms) { if (m === me) continue; const dy = m.p[1] - q[1], r = 0.75 * m.size; if (dy <= 0.3 * r) continue;
      const rr = o.shade.reach * r - o.shade.side * dy; if (rr > 0) c += Math.max(0, 1 - flat(q, m.p) / rr); } return Math.min(1, c); };
    for (const m of ms) m.cover = cover(m.p, m);
    ms = ms.filter((m) => m.cover < o.shade.drop || ms.length <= 3);
    const reach = Math.max(1e-6, ...ms.map((m) => flat(m.p, W.foot) + m.size)), central = (q) => Math.pow(o.size.central, 0.5 - Math.min(1, flat(q, W.foot) / reach));
    for (const m of ms) m.size = clamp(m.size * (1 - o.shade.lesser * m.cover) * central(m.p) * draw.convex(0.6, 1.5), o.size.least, o.size.most * 1.35);
    const middle = quant(ms.map((m) => m.size).sort((a, b) => a - b), 0.5);
    for (const m of ms) m.size = Math.min(m.size, o.size.over * middle);
    return { masses: ms, cover, central };
  }

  // LESSER MASSES standing off each, outward, touching it; and off some of those, one smaller again
  function fan(Z, W, o, r, draw) {
    const all = [], inside = (q, me) => Z.masses.some((b) => b !== me && dist(q, b.p) < 0.75 * b.size);
    for (const m of Z.masses) {
      const out = unit([m.p[0] - W.foot[0], 0, m.p[2] - W.foot[2]]), base = unit([m.d[0] * 0.5 + out[0] * 0.6, m.d[1] * 0.3 + 0.1, m.d[2] * 0.5 + out[2] * 0.6]);
      const c = add(m.p, base, 0.12 * m.size); all.push({ c, dir: base, size: m.size, step: 0, dim: 1 - o.shade.dim * Z.cover(c, m) });
      const n = Math.max(0, o.fan.n + (o.size.uneven > 0 ? (r() < 0.3 ? 1 : 0) - (r() < 0.3 ? 1 : 0) : 0));
      for (let f = 0; f < n; f++) {
        const d2 = turnY(base, (n === 1 ? r() - 0.5 : (f / (n - 1) - 0.5) * 2) * o.fan.spread + (r() - 0.5) * 0.3, (r() - 0.4) * 0.22);
        const c2 = add(c, d2, m.size * (0.7 + 0.35 * r()) * draw.any(0.85, 1.2)); if (inside(c2, m)) continue;
        const s2 = m.size * Math.min(1.1, o.fan.second * draw.convex(0.55, 1.4)) * Z.central(c2) / Z.central(m.p);
        all.push({ c: c2, dir: d2, size: s2, step: 1, dim: 1 - o.shade.dim * Z.cover(c2, m) });
        const d3 = turnY(d2, (r() < 0.5 ? -1 : 1) * (0.55 + 0.35 * r()), 0.12), c3 = add(c2, d3, s2 * (0.75 + 0.3 * r()));
        if (inside(c3, m) || (o.size.uneven > 0 && r() < 0.25)) continue;
        all.push({ c: c3, dir: d3, size: m.size * Math.min(0.9, o.fan.third * draw.convex(0.5, 1.6)) * Z.central(c3) / Z.central(m.p), step: 2, dim: 1 - o.shade.dim * Z.cover(c3, m) });
      }
    }
    return all;
  }

  // ROUND PIECES ARE TURNED, NOT SQUEEZED. A bulb, a cup and a blade are each a line swept round an axis: su
  // goes round (and closes on itself), sv runs from the pole to the open end or back. They were once a square
  // squeezed onto a disc, on which nothing runs truly round or truly along, and the sheet of leaves laid by
  // those directions was dragged out of shape by up to nine times. A turned piece says which end its pole is
  // at (`pole`: 0 where sv is least, 1 where it is most) and `emit` unrolls it flat, as a cone unrolls.
  // WHAT A MASS IS MADE OF. Each piece is { at(su, sv), ref(P), nu, soft, half, anchor, lit }.
  function pieces(M, W, o, r, draw) {
    const out = [], count = o.mass.count[M.step], f0 = H(M.dir[0], M.dir[2]), a0 = r() * TAU;
    const lg = f0 > 0.2 ? [M.dir[0] / f0, 0, M.dir[2] / f0] : [Math.cos(a0), 0, Math.sin(a0)], F = [lg, UP, cross(lg, UP)];
    const A = o.mass.wide * M.size, B = A * o.mass.deep, V = o.mass.tall * M.size, mean = Math.cbrt(A * B * V), c = add(M.c, UP, o.mass.sit * M.size);
    M.mid = c; M.tall = V; M.org = add(c, UP, -1.2 * V);
    const outward = (q) => unit([q[0] - c[0], 0, q[2] - c[2]]);

    // a few BULBS over the loaf: one leads, and each after it is less
    const bulbs = [], nb = clamp(Math.round(count * o.bulb.share * draw.convex(0.55, 1.7)), 1, 5), ph0 = r() * TAU; let lead = draw.convex(1.0, 1.45);
    for (let i = 0; i < nb; i++) {
      const cs = nb === 1 ? 0.92 : 1 - (1 - Math.cos(1.65)) * (i + 0.3 + 0.4 * r()) / nb, sn = Math.sqrt(Math.max(0, 1 - cs * cs)), az = ph0 + i * GOLD + (r() - 0.5) * 0.5;
      const dl = [sn * Math.cos(az), cs, sn * Math.sin(az)], e = [dl[0] * A, dl[1] * V, dl[2] * B], el = H(e[0], e[1], e[2]);
      const big = Math.min(lead, 1.4), R = o.bulb.size * mean * big * (0.9 + 0.2 * r()); lead *= draw.convex(0.5, 0.92);
      const up = local(F, unit([dl[0] / A, dl[1] / V, dl[2] / B])), side = across(up), tw = (r() - 0.5) * 1.2, s2 = cross(side, up);
      const s1 = unit(add([side[0] * Math.cos(tw), side[1] * Math.cos(tw), side[2] * Math.cos(tw)], s2, Math.sin(tw)));
      bulbs.push({ c: add(c, local(F, e), nb === 1 ? 0.15 : Math.max(0.1, (el - R * o.bulb.proud) / el)), F: [s1, up, cross(s1, up)], rad: [R * o.bulb.long, R * o.bulb.tall, R * o.bulb.long * o.bulb.deep], R, big, bites: [] });
    }
    const within = (q, skip) => bulbs.some((b) => { if (b === skip) return false; const v = sub(q, b.c), x = dot(v, b.F[0]) / b.rad[0], y = dot(v, b.F[1]) / b.rad[1], z = dot(v, b.F[2]) / b.rad[2]; return x * x + y * y + z * z < 0.72; });
    // a place on a bulb's surface that is not inside another bulb: where it is, and which way is out of it
    const on = (b, lo, hi, far) => { for (let t = 0; t < 4; t++) { const th = lo + (hi - lo) * r(), fi = r() * TAU, dl = [Math.sin(th) * Math.cos(fi), Math.cos(th), Math.sin(th) * Math.sin(fi)];
      const e = [dl[0] * b.rad[0], dl[1] * b.rad[1], dl[2] * b.rad[2]], w = local(b.F, e); if (within(add(b.c, w), b)) continue;
      return { q: add(b.c, w, far), n: local(b.F, unit([dl[0] / b.rad[0], dl[1] / b.rad[1], dl[2] / b.rad[2]])), dl, e }; } return null; };

    const bulbPiece = (b) => { const ph2 = r() * TAU, ph3 = r() * TAU;
      return { kind: 'bulb', nu: o.bulb.facets, soft: 0.15, half: b.rad[0], anchor: b.c, lit: true, turned: true, pole: 0, rims: [0, 0, 0, 1], ref: (P) => sub(P, b.c),
        at: (su, sv) => { const t = (sv + 1) / 2, th = t * o.bulb.skirt, hx = Math.cos(su * Math.PI), hz = Math.sin(su * Math.PI), e = [hx * Math.sin(th) * b.rad[0], Math.cos(th) * b.rad[1], hz * Math.sin(th) * b.rad[2]], el = H(e[0], e[1], e[2]), w = [e[0] / el, e[1] / el, e[2] / el];
          let R = el * (1 + o.bulb.wobble * Math.sin(2.3 * hx * t + ph2) * Math.sin(1.9 * hz * t + ph3));
          // BITES: a ball set just outside the surface takes out of the bulb whatever of it lies inside the ball
          for (const bt of b.bites) { const bb = dot(w, bt.q), dd = bt.r * bt.r - dot(bt.q, bt.q) + bb * bb; if (dd > 0) { const t1 = bb - Math.sqrt(dd); if (t1 < R) R = Math.max(t1, o.bites.floor * el); } }
          return add(b.c, local(b.F, w), R); } }; };
    // a CUP: its floor at `at`, opening along `ax`, its lip pleated
    const cupPiece = (at0, ax, wide, deep) => { const tiny = wide < o.sheet.fine * o.sheet.leaf, pleat = tiny ? o.cups.lobed : o.cups.pleat;   // (too fine for leaves: its lip is lobed instead)
      const s1 = across(ax), s2 = cross(s1, ax), pleats = tiny ? 5 + Math.floor(r() * 3) : 6 + Math.floor(r() * 4), ph = r() * TAU, ph2 = r() * TAU, eye = add(at0, ax, 1.6 * deep);
      // its wall rises as the square of how far out it has got; its lip is pleated in and out, and CUT, some
      // places standing the wall's full height and the places between them `notch` of it lower, so that the
      // lip is not one level line (which is what a cup with its leaves laid truly turned out to have)
      return { kind: 'cup', nu: o.cups.facets, soft: o.tone.soft, half: wide, anchor: at0, lit: true, turned: true, pole: 0, rims: [0, 0, 0, 1], ref: (P) => sub(eye, P), along: (su, sv) => (sv + 1) / 2,
        at: (su, sv) => { const t = (sv + 1) / 2, an = su * Math.PI, wd = Math.sqrt(t) * (1 + pleat * Math.cos(pleats * an + ph) * t) * wide, hh = t * deep * (1 - o.cups.notch * (0.5 + 0.5 * Math.cos(Math.round(pleats * 0.6) * an + ph2)) * t * t);
          return add(add(add(at0, s1, Math.cos(an) * wd), s2, Math.sin(an) * wd), ax, hh); } }; };
    // a TONGUE: an open trough rooted at `q`, growing along `g`, its hollow turned toward `face`
    const tonguePiece = (q, g, face, sz) => { let ou = sub(face, [g[0] * dot(face, g), g[1] * dot(face, g), g[2] * dot(face, g)]); if (H(ou[0], ou[1], ou[2]) < 0.05) ou = across(g);
      ou = unit(ou); const uc = cross(g, ou), half = 0.62 * sz, tall = half * o.tongues.long, deep = -o.tongues.bow * tall * (0.72 + 0.56 * r()), p = add(q, g, half * (1 - 2 * o.tongues.root)), ph2 = r() * TAU, ph3 = r() * TAU;
      return { kind: 'tongue', nu: o.tongues.facets, soft: o.tone.soft, half, anchor: q, lit: false, ref: () => ou, along: (su) => (su + 1) / 2, p, g, ou, uc, sz,
        at: (su, sv) => add(add(add(p, g, half * su), uc, tall * sv), ou, 0.1 * sz + deep * ((1 - sv * sv) * (1 - 0.35 * su * su) + 0.18 * Math.sin(2.3 * su + ph2) * Math.sin(1.9 * sv + ph3))) }; };
    // a BLADE: wide where it leaves the bulb and drawn in as the square of what is left of its length, so its
    // flanks are hollow; flattened, and bent a little. Its pole is its point; only its foot is a rim.
    const bladePiece = (q, g, hint, wide, long) => { let s1 = sub(hint, [g[0] * dot(hint, g), g[1] * dot(hint, g), g[2] * dot(hint, g)]); if (H(s1[0], s1[1], s1[2]) < 0.05) s1 = across(g);
      s1 = unit(s1); const s2 = cross(s1, g), bend = (r() - 0.35) * o.blades.bend;
      return { kind: 'blade', nu: o.blades.facets, soft: 0.15, half: wide, anchor: q, lit: true, turned: true, pole: 1, rims: [0, 0, 1, 0], along: (su, sv) => (sv + 1) / 2, q, g, s1, s2, wide, long, bend,
        ref: (P) => { const v = sub(P, q); return add(v, g, -dot(v, g)); },
        at: (su, sv) => { const t = (sv + 1) / 2, w = (1 - t) * (1 - t) * wide, an = su * Math.PI;
          return add(add(add(q, s1, Math.cos(an) * w), s2, Math.sin(an) * w * o.blades.flat + bend * t * t * long), g, t * long); } }; };
    const lean = (n, q) => { const ow = outward(q); return unit([n[0] + ow[0] * o.lean.out + (r() - 0.5) * 0.5, n[1] + o.lean.up + (r() - 0.5) * 0.3, n[2] + ow[2] * o.lean.out + (r() - 0.5) * 0.5]); };
    // ...and off its end another, smaller, turned aside; and off that one's; for as long as `chain` allows
    const tongueAt = (q, g, face, sz, link) => { const t = tonguePiece(q, g, face, sz); out.push(t);
      if ((link || 0) >= o.tongues.chain || r() >= o.tongues.second) return;
      const sd = r() < 0.5 ? 1 : -1, q2 = add(add(t.p, t.g, 0.62 * sz * 0.45), t.uc, sd * 0.25 * sz);
      const g2 = unit(add(add(add(t.g, t.uc, sd * (0.4 + 0.5 * r()) * o.tongues.swing), t.ou, (r() - 0.3) * 0.5 * o.tongues.swing), UP, 0.15 + 0.5 * (o.lean.up - 0.55)));
      tongueAt(q2, g2, t.ou, sz * o.tongues.step * (0.85 + 0.3 * r()), (link || 0) + 1); };
    // a CUP, and on its lip its brood, and on theirs. Never evenly: how many a cup bears is drawn, some places
    // on its lip are left bare, each of the brood is its own share of its parent, and how deep the bearing
    // goes is set for each cup when it is made (`deepest`), no deeper than its mass allows.
    const cupAt = (at0, ax, wide, deep, depth, deepest) => { const c0 = cupPiece(at0, ax, wide, deep); if (depth) c0.nu = Math.max(7, o.cups.facets - 3 * depth); out.push(c0);
      if (depth >= deepest) return; const s1 = across(ax), s2 = cross(s1, ax), ph = r() * TAU, n = Math.max(1, Math.round(o.cups.brood * draw.any(0.5, 1.7)));
      for (let i = 0; i < n; i++) { if (r() < 0.2 * o.size.uneven) continue;
        const an = ph + i * TAU / n + (r() - 0.5) * 0.6, side = add([s1[0] * Math.cos(an), s1[1] * Math.cos(an), s1[2] * Math.cos(an)], s2, Math.sin(an));
        const a2 = unit(add(add([ax[0] * 0.6, ax[1] * 0.6, ax[2] * 0.6], side, 0.9), UP, o.cups.up)), k = o.cups.step * draw.any(0.65, 1.4);
        cupAt(add(add(add(at0, ax, deep * 0.9), side, wide * 0.85), a2, -0.15 * deep * k), a2, wide * k, deep * k, depth + 1, deepest - (r() < 0.3 * o.size.uneven ? 1 : 0)); } };
    // HOW DEEP THIS MASS GOES: shallow near the trunk, deeper toward the crown's edge, and not reliably either.
    // So the coarse is inward and the fine outward, in patches: large shapes with smaller ones percolating
    // out of them, which was asked for at the very start of this run.
    const outness = clamp(flat(M.c, W.foot) / (0.55 * W.far), 0, 1), massDeep = o.cups.again ? clamp(Math.round(o.cups.again * (0.1 + 0.8 * outness + 0.7 * (r() - 0.5) * o.size.uneven)), 0, o.cups.again) : 0;
    // a blade, and off its flanks smaller ones, and off theirs
    const bladeAt = (q, g, hint, wide, long, depth) => { const B1 = bladePiece(q, g, hint, wide, long); B1.nu = Math.max(6, o.blades.facets - 3 * depth); out.push(B1);
      if (depth >= o.blades.again) return; const many = o.blades.side > 2;
      for (let m = 0; m < o.blades.side; m++) { const hf = many ? 0.15 + 0.7 * (m + 0.5 * r()) / o.blades.side : 0.25 + 0.4 * r(), sd = (m % 2 ? -1 : 1) * (many ? 1 : (r() < 0.5 ? 1 : -1)), wAt = Math.pow(1 - hf, 2) * wide * 0.6;
        const q2 = add(add(add(q, g, hf * long), B1.s1, sd * wAt), B1.s2, B1.bend * hf * hf * long);
        const g2 = unit(add(add([g[0] * 0.8, g[1] * 0.8 + 0.1, g[2] * 0.8], B1.s1, sd * (0.6 + 0.4 * r()) * o.blades.splay), B1.s2, (r() - 0.4) * 0.5));
        bladeAt(q2, g2, B1.s2, wide * 0.5, long * o.blades.step * (0.8 + 0.4 * r()) * (many ? 1 - 0.6 * hf : 1), depth + 1); } };

    for (const b of bulbs) {
      if (o.body === 'cups') {
        // fewer cups on a small bulb, so that a small thing is a sprig of a few and not a ball of specks
        const n = Math.max(3, Math.round(o.cups.n * draw.any(0.6, 1.4) * Math.min(1, Math.pow(o.cups.wide * b.R / (2 * o.sheet.leaf), 2)))), ph = r() * TAU;
        for (let i = 0; i < n; i++) { const th = Math.acos(1 - (1 - Math.cos(o.cups.span)) * (i + 0.5) / n), fi = ph + i * GOLD;
          const dl = unit([Math.sin(th) * Math.cos(fi) + (r() - 0.5) * 0.25, Math.cos(th) + (r() - 0.5) * 0.25, Math.sin(th) * Math.sin(fi) + (r() - 0.5) * 0.25]);
          const e = [dl[0] * b.rad[0], dl[1] * b.rad[1], dl[2] * b.rad[2]], sc = Math.min((0.8 + 0.4 * r()) * draw.any(0.6, 1.5), 1.4 / b.big);
          cupAt(add(b.c, local(b.F, e), o.cups.sunk), unit(add(local(b.F, unit(e)), UP, o.cups.up)), o.cups.wide * b.R * sc, o.cups.deep * b.R * sc, 0, massDeep - (r() < 0.3 * o.size.uneven ? 1 : 0)); }
        continue; }
      if (o.body === 'bites') for (let i = 0; i < o.bites.n; i++) { const th = 0.15 + 1.5 * r(), fi = r() * TAU, dl = [Math.sin(th) * Math.cos(fi), Math.cos(th), Math.sin(th) * Math.sin(fi)];
        const e = [dl[0] * b.rad[0], dl[1] * b.rad[1], dl[2] * b.rad[2]], ln = H(e[0], e[1], e[2]), rb = o.bites.wide * b.R * (0.7 + 0.6 * r()) * draw.any(0.65, 1.4), k = (ln + rb * (1 - o.bites.deep)) / ln;
        b.bites.push({ q: [e[0] * k, e[1] * k, e[2] * k], r: rb });
        if (r() >= o.bites.lip) continue;
        // a LIP: a tongue standing on the bite's rim, on its upper and outer side, hollow turned back to the bite
        const n = local(b.F, unit([dl[0] / b.rad[0], dl[1] / b.rad[1], dl[2] / b.rad[2]])), sp = add(b.c, local(b.F, e)), ow = outward(sp), want = [ow[0] * 0.5 + (r() - 0.5) * 0.6, 0.7 + (r() - 0.5) * 0.4, ow[2] * 0.5 + (r() - 0.5) * 0.6];
        let ta = add(want, n, -dot(want, n)); if (H(ta[0], ta[1], ta[2]) < 0.05) ta = across(n); ta = unit(ta);
        const rq = add(add(sp, ta, rb * 0.85), n, -rb * 0.15); if (within(rq, b)) continue;
        tongueAt(rq, unit(add(add([n[0] * 0.8, n[1] * 0.8 + 0.15, n[2] * 0.8], ta, 0.7), UP, 0)), add(n, ta, -0.9), 1.15 * rb / 0.62 * (0.85 + 0.3 * r()) * draw.any(0.7, 1.4), 0); }
      out.push(bulbPiece(b));
    }
    // loose TONGUES rooted in the bulbs, leaning up and out
    for (let i = 0, n = Math.round(count * o.tongues.n); i < n; i++) { const b = bulbs[i % nb], s = on(b, 0.2, 1.7, 0.95); if (!s) continue;
      tongueAt(s.q, lean(s.n, s.q), add(add(s.n, outward(s.q), 0.5), UP, 0.4), o.tongues.size * M.size * (0.78 + 0.44 * r()) * Math.min(draw.any(0.6, 1.5), 1.4), 0); }
    // BLADES standing out of the bulbs, and smaller ones off their flanks
    if (o.body === 'blades') for (let i = 0, n = Math.round(count * o.blades.n); i < n; i++) { const b = bulbs[i % nb], s = on(b, 0.15, 1.65, 0.8); if (!s) continue;
      const g = lean(s.n, s.q); bladeAt(s.q, g, cross(g, s.n[1] > 0.8 ? outward(s.q) : UP), o.blades.wide * b.R * (0.8 + 0.4 * r()) * draw.any(0.7, 1.35), o.blades.long * b.R * (0.75 + 0.6 * r()) * draw.any(0.5, 1.7), 0); }
    return out;
  }

  // ONE PATCH OF SURFACE. Whatever the piece, this is the only place geometry is written.
  function emit(G, pc, M, W, o, r) {
    const NU = pc.nu, NV = pc.nv || Math.max(3, Math.round(NU * 0.8)), P = [], base = G.pos.length / 3;
    // (a turned piece closes on itself: the column before its first is its last but one)
    const id = (iu, iv) => (pc.turned && pc.closed !== false ? (iu < 0 ? iu + NU - 1 : iu > NU - 1 ? iu - (NU - 1) : iu) : clamp(iu, 0, NU - 1)) * NV + clamp(iv, 0, NV - 1);
    for (let iu = 0; iu < NU; iu++) for (let iv = 0; iv < NV; iv++) P.push(pc.at(iu / (NU - 1) * 2 - 1, iv / (NV - 1) * 2 - 1));
    // how far along the surface each point is, across and up, in the world's own units
    const ua = new Float32Array(NU * NV), va = new Float32Array(NU * NV), ul = new Float32Array(NV), vl = new Float32Array(NU);
    for (let iv = 0; iv < NV; iv++) { let acc = 0; for (let iu = 0; iu < NU; iu++) { if (iu) acc += dist(P[id(iu - 1, iv)], P[id(iu, iv)]); ua[id(iu, iv)] = acc; } ul[iv] = acc; }
    for (let iu = 0; iu < NU; iu++) { let acc = 0; for (let iv = 0; iv < NV; iv++) { if (iv) acc += dist(P[id(iu, iv - 1)], P[id(iu, iv)]); va[id(iu, iv)] = acc; } vl[iu] = acc; }
    // the rim thins out over a leaf or so, but never over more than a third of a small patch
    const eat = Math.min(o.sheet.rim * o.sheet.leaf, 0.3 * Math.min(Math.max(...ul), Math.max(...vl)));
    // UNROLLED, AS A CONE UNROLLS. On a turned piece a point is so far from the pole along the surface (`s`) and
    // so far round (`an`). Flat, it goes that far from a centre, and round it by `an` times `fold`: the share
    // of a full turn the piece takes up when it is laid flat. For a true cone that is exact, every leaf its
    // own shape. For anything else `fold` is the piece's average of (how far round a ring is) over (how far
    // round it would be flat), weighed by the ring's area, and a leaf is out by how far its ring is from that.
    let fold = 1;
    if (pc.turned) { let num = 0, den = 0; for (let iv = 0; iv < NV; iv++) { let sm = 0; for (let iu = 0; iu < NU; iu++) sm += pc.pole ? vl[iu] - va[id(iu, iv)] : va[id(iu, iv)]; sm /= NU;
        sm += pc.poleAt || 0; if (sm < 1e-6) continue; const w = ul[iv] * sm; num += w * Math.min(1, ul[iv] / (2 * Math.PI * sm)); den += w; } fold = den ? clamp(num / den, 0.03, 1) : 1; }
    // (`env`: [rows, share]. The eave the painting is laid in from is not wholly each row's own but `share` of it and the rest the
    // envelope of the eave over `rows` rows either side (the points of its teeth), so a toothed eave's slanting flanks do not drag
    // the painting's edge along them, and a notch shows the fringe a little way in rather than its tips)
    let EV = null; if (pc.eave && pc.env) { const [w, sh] = pc.env; EV = new Float32Array(NV); for (let iv = 0; iv < NV; iv++) { let m = 0; for (let j = Math.max(0, iv - w); j <= Math.min(NV - 1, iv + w); j++) m = Math.max(m, ul[j]); EV[iv] = sh * ul[iv] + (1 - sh) * m; } }
    const R = pc.rims || [1, 1, 1, 1];   // which of the patch's four edges are open rims: where su is least, most, and sv likewise
    // (an `align`ed piece lays the sheet square to itself, across and along, its middle on the sheet's middle,
    // so a combed sheet runs along it with its rib down the piece's middle)
    const tw = pc.align ? 0 : r() * TAU, ct = Math.cos(tw), st = Math.sin(tw), ou = pc.align ? 0.5 : r(), ov = r(), shade = M.dim * (0.94 + 0.12 * r()) * (pc.shade || 1);
    const birth = dist(pc.anchor, W.foot) / W.far * 0.82 + 0.1, ax = unit(sub(P[id(NU - 1, NV >> 1)], P[id(0, NV >> 1)]));
    for (let iu = 0; iu < NU; iu++) for (let iv = 0; iv < NV; iv++) { const k = id(iu, iv), p = P[k];
      let n = unit(cross(sub(P[id(iu + 1, iv)], P[id(iu - 1, iv)]), sub(P[id(iu, iv + 1)], P[id(iu, iv - 1)])));
      if (dot(n, pc.ref(p)) < 0) n = [-n[0], -n[1], -n[2]];
      n = unit(mix(n, unit(sub(p, M.org)), pc.soft));
      if (pc.card !== undefined) { const t = iv / (NV - 1), cu = pc.flip ? 1 - iu / (NU - 1) : iu / (NU - 1), g = pc.grid || 4, col = pc.card % g, row = Math.floor(pc.card / g), e = 0.004;
        const n0 = unit(cross(sub(P[id(iu + 1, iv)], P[id(iu - 1, iv)]), sub(P[id(iu, iv + 1)], P[id(iu, iv - 1)]))), nn = dot(n0, pc.ref(p)) < 0 ? [-n0[0], -n0[1], -n0[2]] : n0, nd = unit(mix(nn, unit(sub(p, M.org)), pc.soft)), tt = pc.grade ? shade * (pc.grade[0] + (pc.grade[1] - pc.grade[0]) * Math.pow(t, 1.2)) : shade * (1 + o.tone.pad * clamp((p[1] - M.mid[1]) / (1.4 * M.tall), -1, 1)), C = Z0.tint;
        G.pos.push(p[0], p[1], p[2]); G.nrm.push(nd[0], nd[1], nd[2]); if (pc.uvAt) { const q = pc.uvAt(iu / (NU - 1) * 2 - 1, iv / (NV - 1) * 2 - 1); G.uv.push(q[0], q[1]); } else if (pc.eave && pc.mat) G.uv.push(pc.eave[0] + Math.max(1, Math.round(Math.max(...ul) / pc.eave[1])) * iu / (NU - 1), deepV(pc.mat + va[k] / pc.eave[2]));   /* (a closed body painted all over with the mat: round it a whole number of the painting's widths (at its widest), so its two ends meet without a seam, and up each meridian by its length on the surface from the pole, turning through the mat (see deepV)) */ else if (pc.eave) G.uv.push(pc.eave[0] + va[id(0, iv)] / pc.eave[1], deepV(((EV ? EV[iv] : ul[iv]) - ua[k]) / pc.eave[2]));   /* (an eave: so far along the piece, and so far in from its eave, in the world's units, both measured on the surface itself. Along is read off the piece's first column, its ridge or stem, so a whole row across is one place along; each column's own length (which on a toothed or wavering eave is far longer than the ridge's) drew the rows apart into a shear) */ else if (pc.strip) G.uv.push(pc.strip[0] + cu * (pc.ring ? Math.max(1, Math.round(ul[NV - 1] / pc.strip[1])) : ul[NV - 1] / pc.strip[1]), clamp((vl[iu] - va[k]) / pc.strip[2], 0.003, 0.997));   /* (a strip: so far round its rim, and so far in from its rim, both in the world's units: the fringe is one size on every piece and its ragged edge is the piece's edge) */ else if (pc.grid) G.uv.push((col + e + cu * (1 - 2 * e)) / g, 1 - (row + e + t * (1 - 2 * e)) / g); else G.uv.push((col + e + cu * (1 - 2 * e)) / 4, 1 - (row + 1) / 2 + (e + t * (1 - 2 * e)) / 2); G.rim.push(pc.both ? 2 : 1); G.tin.push(tt * C[0], tt * C[1], tt * C[2]);
        G.bir.push(birth); G.piv.push(pc.anchor[0], pc.anchor[1], pc.anchor[2]); G.axs.push(ax[0], ax[1], ax[2]); continue; }
      const sP = (pc.pole ? vl[iu] - va[k] : va[k]) + (pc.poleAt || 0), an = (iu / (NU - 1) * 2 - 1) * Math.PI * fold, u = pc.turned ? sP * Math.cos(an) : pc.align ? ua[k] - ua[id(NU >> 1, iv)] : ua[k] - ul[iv] / 2, v = pc.turned ? sP * Math.sin(an) : pc.align ? va[id(NU >> 1, iv)] - vl[NU >> 1] / 2 : va[k] - vl[iu] / 2, pad =   // (an aligned strip is laid by distance from and along its middle, so a cut edge neither shears nor drags the sheet)
         1 + o.tone.pad * clamp((p[1] - M.mid[1]) / (1.4 * M.tall), -1, 1), t = shade * (pc.lit ? pad : Math.min(1, pad));
      G.pos.push(p[0], p[1], p[2]); G.nrm.push(n[0], n[1], n[2]); G.uv.push((u * ct - v * st) / o.sheet.tile + ou, (u * st + v * ct) / o.sheet.tile + ov);
      G.rim.push(pc.plain ? 1 : clamp(Math.min(R[0] ? ua[k] : 9, R[1] ? ul[iv] - ua[k] : 9, R[2] ? va[k] : 9, R[3] ? vl[iu] - va[k] : 9) / eat, 0, 1)); if (pc.plain) { const k = t * (0.8 + 0.35 * pc.along(iu / (NU - 1) * 2 - 1, iv / (NV - 1) * 2 - 1)), F = pc.wood || o.tone.fleck; G.tin.push(k * F[0], k * F[1], k * F[2]); } else { const tt = t * (pc.tip ? 1 + o.tone.tip * (pc.along(iu / (NU - 1) * 2 - 1, iv / (NV - 1) * 2 - 1) - 0.5) : 1), C = Z0.tint; G.tin.push(tt * C[0], tt * C[1], tt * C[2]); }
      G.bir.push(birth); G.piv.push(pc.anchor[0], pc.anchor[1], pc.anchor[2]); G.axs.push(ax[0], ax[1], ax[2]); }
    // wound to agree with the normals, tested on the middle facet
    const mu = NU >> 1, mv = NV >> 1, g = cross(sub(P[id(mu + 1, mv + 1)], P[id(mu, mv)]), sub(P[id(mu + 1, mv)], P[id(mu, mv)]));
    const k0 = (base + id(mu, mv)) * 3, flip = g[0] * G.nrm[k0] + g[1] * G.nrm[k0 + 1] + g[2] * G.nrm[k0 + 2] < 0;
    for (let iu = 0; iu < NU - 1; iu++) for (let iv = 0; iv < NV - 1; iv++) { const q = base + iu * NV + iv;
      if (flip) G.idx.push(q, q + NV, q + NV + 1, q, q + NV + 1, q + 1); else G.idx.push(q, q + NV + 1, q + NV, q, q + 1, q + NV + 1); }
    // HOW TRULY THE SHEET LIES. For each facet: a small square of the sheet becomes, on the surface, some
    // parallelogram. Its longer side over its shorter is how far a leaf there is pulled out of shape (1: not
    // at all), and its area against the square's is how far it is off its size. Kept by kind of piece and
    // weighed by area, so that `stat.sheet` says, every build, what the pictures would otherwise have to.
    if (!pc.plain && G.lie) { const T = (G.lie[pc.kind] = G.lie[pc.kind] || []);
      for (let iu = 0; iu < NU - 1; iu++) for (let iv = 0; iv < NV - 1; iv++) { const a = base + iu * NV + iv, b = a + NV + 1, c = a + NV;
        const e1 = [0, 1, 2].map((j) => G.pos[b * 3 + j] - G.pos[a * 3 + j]), e2 = [0, 1, 2].map((j) => G.pos[c * 3 + j] - G.pos[a * 3 + j]);
        const d1 = [G.uv[b * 2] - G.uv[a * 2], G.uv[b * 2 + 1] - G.uv[a * 2 + 1]], d2 = [G.uv[c * 2] - G.uv[a * 2], G.uv[c * 2 + 1] - G.uv[a * 2 + 1]], det = d1[0] * d2[1] - d1[1] * d2[0];
        const area = H(...cross(e1, e2)) / 2; if (Math.abs(det) < 1e-12 || area < 1e-10) continue;
        const pu = [0, 1, 2].map((j) => (e1[j] * d2[1] - e2[j] * d1[1]) / det), pv = [0, 1, 2].map((j) => (e2[j] * d1[0] - e1[j] * d2[0]) / det);
        const A = dot(pu, pu), B = dot(pu, pv), C = dot(pv, pv), m = (A + C) / 2, dd = Math.sqrt(Math.max(0, (A - C) * (A - C) / 4 + B * B)), hi = Math.sqrt(m + dd), lo = Math.sqrt(Math.max(1e-18, m - dd));
        T.push([hi / lo, Math.sqrt(hi * lo) / o.sheet.tile, area]); } }
    // HOW A CARD'S PAINTING LIES (read only; `uvstat` in what is returned, the page's `__uvstat`). The same, for a piece that
    // wears a painting, in the painting's own pixels (the fringe is 2048 across and 1024 up, so a square there is a square of
    // needles): per facet, the ratio of the two singular values of the painting-to-surface map (1: not pulled out of shape),
    // the shear (how far the painting's across and up stand off square on the surface, in degrees), the painting's pixels per
    // unit of the world (the geometric mean, and along each of across and up), and whether the facet lies wholly at the
    // painting's clamped top or foot (one row of it drawn out: streaks). Kept by `uvk`, the kind of piece.
    if (pc.card !== undefined && G.uvm) { const T = (G.uvm[pc.uvk || 'card'] = G.uvm[pc.uvk || 'card'] || []), PW = 2048, PH = 1024;
      for (let iu = 0; iu < NU - 1; iu++) for (let iv = 0; iv < NV - 1; iv++) for (const [a, b, c] of [[base + iu * NV + iv, base + (iu + 1) * NV + iv + 1, base + (iu + 1) * NV + iv], [base + iu * NV + iv, base + iu * NV + iv + 1, base + (iu + 1) * NV + iv + 1]]) {
        const e1 = [0, 1, 2].map((j) => G.pos[b * 3 + j] - G.pos[a * 3 + j]), e2 = [0, 1, 2].map((j) => G.pos[c * 3 + j] - G.pos[a * 3 + j]);
        const d1 = [(G.uv[b * 2] - G.uv[a * 2]) * PW, (G.uv[b * 2 + 1] - G.uv[a * 2 + 1]) * PH], d2 = [(G.uv[c * 2] - G.uv[a * 2]) * PW, (G.uv[c * 2 + 1] - G.uv[a * 2 + 1]) * PH], det = d1[0] * d2[1] - d1[1] * d2[0];
        const area = H(...cross(e1, e2)) / 2; if (area < 1e-10) continue;
        const vs = [a, b, c].map((q) => G.uv[q * 2 + 1]), clampd = vs.every((v) => v > 0.996) || vs.every((v) => v < 0.004) ? 1 : 0;
        if (Math.abs(det) < 1e-9) { T.push([99, 90, 0, 0, 0, area, clampd]); continue; }   // (the painting collapsed to a line or a point over the facet)
        const pu = [0, 1, 2].map((j) => (e1[j] * d2[1] - e2[j] * d1[1]) / det), pv = [0, 1, 2].map((j) => (e2[j] * d1[0] - e1[j] * d2[0]) / det);
        const A = dot(pu, pu), B = dot(pu, pv), C = dot(pv, pv), m = (A + C) / 2, dd = Math.sqrt(Math.max(0, (A - C) * (A - C) / 4 + B * B)), hi = Math.sqrt(m + dd), lo = Math.sqrt(Math.max(1e-18, m - dd));
        T.push([Math.min(99, hi / lo), Math.abs(90 - Math.acos(clamp(B / Math.sqrt(A * C), -1, 1)) * 180 / Math.PI), 1 / Math.sqrt(hi * lo), 1 / Math.sqrt(A), 1 / Math.sqrt(C), area, clampd]); } }
  }

  // SKIRTS: A CHEAT, ON PURPOSE. Everything above grows foliage out of where the wood is. A tree for the cold
  // is not found that way (`whorled` and `shelves` are what came of trying), so it is not grown: it is PUT.
  // A stack of drooping skirts round the leader, each a cone of needles from the trunk to a ragged rim, the
  // lowest widest and the rest narrowing to the top. All this reads of the tree is how tall it is and where its
  // leader stands at each height. It breaks the rule this run started from (no shape is put in) and is meant to.
  const Z0 = { tint: [1, 1, 1] };   // what is chosen once for a whole tree
  // THE FRINGE IS TWICE AS WIDE AS IT IS TALL (2048 by 1024; see `fringe` in leafsheet.js). A piece that wears it in from an eave
  // (`paint`: how deep, in the world's units, the painting's height reaches) lays one width of it along `FA` times that, so a
  // square of the painting is a square on the piece. (It was `strip[0]`, 1.24, the aprons' own: right for their 0.62-deep
  // strips, but on a flute painted 0.3 deep it drew every needle out 2.1 times along the eave, 4.1 on candles' 0.15, 10 on brushes' 0.06.)
  const FA = 2;
  // DEEPER THAN THE PAINTING. The fringe does not tile up (its foot is the ragged edge, its top `solid` share a closed mat); a
  // piece deeper than `paint` from its eave was clamped at the painting's top row, which then ran on as one row of pixels drawn
  // out into streaks. Past MAT[1] the way in now turns and runs back and forth through the closed mat, between MAT[0] and
  // MAT[1], at the same scale, so a deep piece is mat all the way and still one size in the world.
  const MAT = [0.55, 0.997], deepV = (v) => { if (v <= MAT[1]) return Math.max(0.003, v); const w = MAT[1] - MAT[0], x = (v - MAT[1]) / w, m = x % 2; return m < 1 ? MAT[1] - m * w : MAT[0] + (m - 1) * w; };
  // A FORKED TREE'S CROWNS (`fl.fork`, on a tree whose wood hands on `axes`: see `t_fork` in foliage.js). The whorls are walked
  // once per crown, by the same rules as for one stem. Below the fork they belong to the trunk: the tree's whole outline, cut
  // off where the trunk ends. Above it each leader carries a crown of its own, from `forkLow` of the height under the fork to its
  // own tip and spire, on an outline `forkWide` wide. Where the two crowns meet they navigate each other: a flute running toward
  // the other leader is cut short at the plane halfway between them, overshooting it by at most `share` of its length, and one
  // with less than a quarter of its length left is not grown.
  function forkCrowns(tree, W, o, r) {
    const k = o.skirts, A = tree.axes, iF = A[1].at, Fy = A[0].line[iF][1], H = W.height, hand = {}, out = []; out.tiers = 0;
    const lines = [A[0].line].concat(A.slice(1).map((a) => A[0].line.slice(0, a.at + 1).concat(a.line.slice(1))));
    const at = (L, h) => { let i = 0; while (i < L.length - 2 && L[i + 1][1] < h) i++; const a = L[i], b = L[i + 1], u = clamp((h - a[1]) / ((b[1] - a[1]) || 1), 0, 1); return [a[0] + (b[0] - a[0]) * u, h, a[2] + (b[2] - a[2]) * u]; };
    const pass = (axis, ko, extra) => { const sub = Object.assign(Object.create(tree), { axis, axes: null }, extra), so = Object.assign({}, o, { skirts: Object.assign({}, k, ko, { fl: Object.assign({}, k.fl, ko.fl || {}, { fork: 0, hand: hand.h, handOut: hand }) }) });
      const got = skirts(sub, W, so, r); for (const pc of got) out.push(pc); out.tiers += got.tiers || 0; };
    // (`forkMain`: the first line is a main stem, not one of two equals: it carries the whole tree's crown, foot to spire, as the
    // proto's stem does, and only the lines that leave it get crowns of their own. The room between two crowns is then shared by
    // their widths, not halved: a crown `forkWide` as wide as the main one gets that share of the gap.)
    const main = k.fl.forkMain, wOf = (j) => (main && j === 0 ? 1 : k.fl.forkWide || 0.6);
    if (!main) pass(A[0].line, { wide: k.wide * (k.fl.trunkWide || 1) }, { __below: Fy + (k.fl.trunkOver || 0) * H });
    lines.forEach((L, j) => { const others = lines.map((O, q) => [O, q]).filter(([, q]) => q !== j);
      const avoid = (c, d, len) => { let lim = len; for (const [O, q0] of others) { const q = at(O, c[1]), n = [q[0] - c[0], 0, q[2] - c[2]], g = Math.hypot(n[0], n[2]); if (g < 1e-3) continue;
          const cs = (d[0] * n[0] + d[2] * n[2]) / g; if (cs <= 0.05) continue; lim = Math.min(lim, g * wOf(j) / (wOf(j) + wOf(q0)) / cs + (k.fl.share || 0.27) * len); }
        return lim < 0.25 * len ? 0 : lim; };
      if (main && j === 0) return pass(L, {}, { __avoid: avoid });
      pass(L, { low: (Fy - W.foot[1]) / H - (k.fl.forkLow || 0), wide: k.wide * (k.fl.forkWide || 0.6), flutes: k.fl.forkFlutes || k.flutes, cover: k.fl.forkCover || k.cover, fl: Object.assign(k.fl.forkFlute ? { wide: k.fl.forkFlute } : {}, main ? { crown: k.fl.crown * clamp((L[L.length - 1][1] - Fy) / ((1 - k.low) * H), 0.25, 1) } : {}) }   /* (with `forkMain`, a side crown's spire is as much shorter as the crown is) */, { __avoid: avoid }); });
    return out; }

  function skirts(tree, W, o, r) {
    if (o.skirts.fl && o.skirts.fl.fork && tree.axes && tree.axes.length > 1) return forkCrowns(tree, W, o, r);
    const S = tree.strands.filter((s) => !s.loop), k = o.skirts, out = [];
    const centre = (h) => { let w = 0, x = 0, z = 0;
      // (where the stem was drawn as a tube, its own line, so the crown stays on the stem all the way up)
      if (tree.axis) { const A = tree.axis; let i = 0; while (i < A.length - 2 && A[i + 1][1] < h) i++; const a = A[i], b = A[i + 1], u = clamp((h - a[1]) / ((b[1] - a[1]) || 1), 0, 1); return [a[0] + (b[0] - a[0]) * u, h, a[2] + (b[2] - a[2]) * u]; }
      for (const s of S) for (let i = s.root; i < s.K; i++) { if (Math.abs(s.X[i * 3 + 1] - h) > 0.05) continue; const m = s.rho[i] * s.rho[i]; w += m; x += s.X[i * 3] * m; z += s.X[i * 3 + 2] * m; }
      return w ? [x / w, h, z / w] : [W.foot[0], h, W.foot[2]]; };
    const y0 = W.foot[1] + W.height * k.low, y1 = W.foot[1] + W.height * k.top, lee = r() * TAU;
    const WN = k.wind.s ? (() => { const az = tree.wind ? tree.wind.az : k.wind.az; return { s: k.wind.s, az, d: [Math.cos(az), 0, Math.sin(az)] }; })() : null;   // (the wind: which way it blows, and how hard)
    // (with `grain`: the tiers are walked up from the lowest, each a shingle's hang over `cover` above the last)
    const reachAt = (f) => k.wide * W.height * Math.pow(1 - k.point * f, k.shrink), lenAt = (f) => Math.min(k.grain * W.height * (1 - 0.75 * f), k.longest * W.height, 0.8 * (y0 + (y1 - y0) * f - W.foot[1]), k.pitch ? 1.2 * reachAt(f) / Math.max(0.35, Math.cos(pitchAt(f) - 0.5 * sweepAt(f))) : 9);   // (never hanging to the ground; and a bough with a pitch no longer than carries it to its tier's reach, so the outline stays a cone)
    const pitchAt = (f) => k.pitch[0] + (k.pitch[1] - k.pitch[0]) * Math.pow(f, 1.2), sweepAt = (f) => k.sweep[0] + (k.sweep[1] - k.sweep[0]) * f;
    const hangOf = (f) => { const L = lenAt(f), R = reachAt(f); if (k.pitch) return 0.55 * L;   /* (a level bough still takes up the height of its tent and its leaves) */ return L * Math.sin(Math.max(k.steepS, Math.acos(clamp(R / L, 0, 1)))); };
    const fs = []; if (k.grain) for (let f = 0; f <= 1 && fs.length < 200; f += Math.max(0.01, hangOf(f) / k.cover / (y1 - y0)) * (1 + k.uneven * (r() - 0.5)) * (k.clump ? Math.exp(0.7 * k.clump * (2 * r() - 1)) : 1)) fs.push(f);
    // (the swellings and hollows: broad blobs over height and the way round, each raising or lowering the vigour there)
    const blobs = []; if (k.grain && k.clump) for (let b = 0; b < 8; b++) blobs.push([r(), r() * TAU, b % 2 ? -1 : 1, 0.06 + 0.08 * r(), 0.5 + 0.7 * r()]);
    const vig = (f, az) => { let v = 0; for (const [bf, ba, sg, wf, wa] of blobs) { const da = Math.atan2(Math.sin(az - ba), Math.cos(az - ba)); v += sg * Math.exp(-((f - bf) * (f - bf)) / (wf * wf) - (da * da) / (wa * wa)); } return v; };
    if (k.grain && k.bud) fs.push(1);
    out.tiers = k.grain ? fs.length : k.n;
    // APRONS (`aprons`): FEW PIECES, EACH A WHOLE SIDE OF A TIER. Not a bough of many shingles: one surface that leaves the
    // stem all along a third or so of the way round, runs out and down (`sag`: how far below level at the foot of the crown, its
    // middle, its top), lifts toward its rim (`lift`), is longest at its middle and draws back to the stem at its two ends, so
    // it is a lobe; its rim wanders in and out and up and down in a few slow waves. It wears a strip: a fringe of sprays painted
    // once, laid on by distance from the rim, so needles are one size on a long apron and a short one. The vigour that was in
    // the number of pieces is in the painting and in the rim's line.
    // A FLUTE: A FOLDED WEDGE, LIKE THE CORNER OF A PAGODA ROOF. A ridge leaves the stem along `out1`, sags (`sag`) and sweeps
    // up again toward its end (`up`). From it two roof planes fall away to either side (`fold`: how steeply, as a slope), dishing
    // a little (they drop fast off the ridge and flatten toward the eave), and their eaves draw in from `wide` of the length each
    // side at the stem to nothing at the tip, so from above it is a wedge and from the side a thick root tapering to an upturned
    // point; near the tip the eaves curl up too (`curl`). Under it a darker lining (`lin`: how far below the ridge, as a share of
    // the width there), so it has a body and from below shows a dark hollow. Each plane wears the fringe by distance in from its
    // eave (`paint`: how deep the painting reaches, in the world's units), so its eave is ragged needles; and nothing is quite
    // straight (`coarse`): the ridge wanders, the eaves run in and out, one side is wider than the other.
    // TEETH: THE EAVE MADE OF CORNERS (`fl.teeth`). An eave cut by noise goes soft; this one is cut by the same fold the flute is
    // made of. Along each side the eave is a run of teeth, and each tooth is a small roof's corner: a crease runs out from near
    // the ridge, raked toward the flute's tip (`rake`), to a point that flicks up (`flick`), and between one tooth and the next a
    // notch is cut back toward the ridge (`notch`, as a share of the width there). The surface rises along each crease and sinks
    // between (`pleat`), so the teeth are folds and not a sawn edge. Teeth differ in size (`vary`), biggest near the stem, and a
    // big tooth has a deep notch beside it. A TREE'S HAND: all of this is drawn once for the whole tree, and each flute draws its
    // teeth within it, so the flutes of one tree are of one family and two trees differ.
    const HAND = k.fl.hand ? k.fl.hand : k.fl.teeth ? { teeth: k.fl.teeth * Math.exp(0.35 * (2 * r() - 1)), notch: clamp(k.fl.notch * (0.7 + 0.6 * r()), 0.1, 0.9), rake: k.fl.rake * (0.5 + r()), flick: k.fl.flick * (0.5 + r()), vary: k.fl.vary * (0.5 + r()), skew: 0.5 + 0.35 * r(), pleat: k.fl.pleat * (0.6 + 0.8 * r()) } : null;
    if (HAND && typeof window !== 'undefined') window.__hand = HAND;
    if (k.fl.handOut) k.fl.handOut.h = HAND;   // (`fork`: the crowns of one tree share its one hand)
    const flute = (base, out1, L, shade, f, M, q) => { const F = k.fl, Ff = F.fold * (q && q.fold || 1), U = q && q.U || [0, 1, 0], wq = F.wide * (q && q.wide || 1), rq = q && q.root || 0.28, side = unit(cross(out1, U)), C = F.coarse, lean = Math.exp(0.25 * C * (2 * r() - 1)), yaw = 0.15 * C * (r() - 0.5);
      const o1 = unit([out1[0] + side[0] * yaw, out1[1] + side[1] * yaw, out1[2] + side[2] * yaw]), s1 = unit(cross(o1, U)), wob = [r() * TAU, r() * TAU, r() * TAU, r() * TAU], sag = F.sag * (0.8 + 0.4 * r()) * (q && q.sag || 1), up = F.up * (0.7 + 0.6 * r()) * (q && q.up !== undefined ? q.up : 1);
      const PQ = q && q.path ? q.path : null;   // (`path`: the weeping tassels' own line and frame, see `weep`; absent for every other flute)
      const ridgeW = (t) => { const kick = Math.max(0, (t - 0.55) / 0.45), d = L * (-sag * t + 0.4 * up * kick * kick) +   /* (down from the stem nearly straight, then flicked up over its last part, as a roof's corner is) */ 0.02 * C * L * Math.sin(2.5 * TAU * t + wob[0]), sw = 0.04 * C * L * Math.sin(1.5 * TAU * t + wob[1]) * t;
        const pt = [base[0] + o1[0] * L * t + s1[0] * sw + U[0] * d, base[1] + o1[1] * L * t + s1[1] * sw + U[1] * d, base[2] + o1[2] * L * t + s1[2] * sw + U[2] * d];   // (U: the flute's own up, the stem's way at its root)
        return q && q.comb ? add(pt, q.comb, L * Math.pow(t, 1.5)) : pt; };   // (`comb`, with wind: the flute bent downwind the more the further out along it)
      const ridge = PQ ? (t) => { const p = PQ.at(t), fr = PQ.frame(t), d = 0.02 * C * L * Math.sin(2.5 * TAU * t + wob[0]), sw = 0.04 * C * L * Math.sin(1.5 * TAU * t + wob[1]) * t;
        return [p[0] + fr.s[0] * sw + fr.u[0] * d, p[1] + fr.s[1] * sw + fr.u[1] * d, p[2] + fr.s[2] * sw + fr.u[2] * d]; } : ridgeW;
      const widthAt = (t, sd) => wq * L * Math.pow(1 - t, 0.55) * Math.min(1, rq + 3.2 * t) * (sd > 0 ? lean : 1 / lean) * (1 + 0.14 * C * Math.sin((3 + sd) * TAU * t / 2 + wob[2 + (sd > 0 ? 1 : 0)])) * (1 - F.scallop * C * Math.pow(Math.abs(Math.sin((5.5 + sd) * Math.PI * t + wob[2])), 0.6));   // (`scallop`: the eave cut back in a few broad bays, so it is a run of tufts, not a line)
      const lay = (sd) => { if (!HAND) return null; const n = Math.max(2, Math.round(HAND.teeth * (q && q.tm || 1) * (0.8 + 0.4 * r()))), sz = [];
        for (let j = 0; j < n; j++) sz.push(Math.exp(HAND.vary * (2 * r() - 1)) * (1 - 0.4 * j / n));
        const tot = sz.reduce((a, b) => a + b, 0), b0 = 0.05 + 0.04 * r(), B = [b0]; for (const z of sz) B.push(B[B.length - 1] + (1 - b0) * z / tot);
        const mean = tot / n, nb = B.map((_, j) => j === 0 ? 0.3 * HAND.notch : clamp(HAND.notch * (0.6 + 0.8 * r()) * Math.sqrt(Math.max(sz[j - 1], sz[Math.min(j, n - 1)]) / mean), 0.1, 0.92));
        const up = sz.map(() => clamp(HAND.skew + 0.15 * (r() - 0.5), 0.3, 0.9));
        return { n, B, nb, up, sp: (1 - b0) / n,
          at: (t) => { if (t < B[0]) return { tri: 1, dep: 0 }; let j = 0; while (j < n - 1 && t >= B[j + 1]) j++; const u = clamp((t - B[j]) / (B[j + 1] - B[j]), 0, 1), p = up[j];
            return { tri: u < p ? Math.pow(u / p, 1.4) : Math.pow((1 - u) / (1 - p), 1.4), dep: u < p ? nb[j] : nb[j + 1] }; } }; };
      const TT = { '-1': lay(-1), '1': lay(1) };
      for (const sd of [-1, 1]) for (const lining of [0, 1]) { if (lining && (!F.lin || (q && q.nolin))) continue; const T = lining ? null : TT[sd], u0 = r(), lcut = TT[sd] ? 1 - 0.85 * HAND.notch : 1;   // (the lining has no teeth: it lies inside the notches, smooth)
        out.push([{ kind: 'card', uvk: lining ? 'lining' : T ? 'flute' : 'flute-plain', card: 0, eave: [r(), FA * F.paint, F.paint], grade: k.grade, nu: T ? 8 : 7, nv: T ? 64 : 15,
          // (with teeth, the painting is laid straight: along by the length, in by the share of the way from the row's own eave, so its ragged edge follows every tooth and notch and is not dragged in and out with them)
          // (laid by the eave's own measure, on the surface (see emit). It was along by the nominal length t·L and in by the width as seen from above, (1 - sx)·width, which on planes falling at `fold` is 1.3 to 1.6 times short, and cut at t where the tooth is cut at a raked t)
          uvAt: null, env: T ? [Math.max(2, Math.round(32 / T.n)), F.envS === undefined ? 0.5 : F.envS] : null, soft: q && q.soft !== undefined ? q.soft : q && q.ball && !lining ? 0.85 : 0.1, half: 0.5 * L, anchor: base, lit: true, shade: shade * (lining ? 0.6 : 1), rims: [0, 0, 0, 0], plain: false,
          // (`q.ball`: a flute that is a scale on a ball is lit as the ball's skin, from its middle, so the ball has a lit top and a shaded side)
          ref: PQ ? (pt) => PQ.ref(pt, sd, lining) : lining ? () => [-U[0], -U[1], -U[2]] : q && q.ball ? (pt) => sub(pt, q.ball) : () => [s1[0] * sd * 0.6 + U[0], s1[1] * sd * 0.6 + U[1], s1[2] * sd * 0.6 + U[2]],
          at: (su, sv) => { const t = (sv + 1) / 2, sx = (su + 1) / 2, w = widthAt(t, sd) * (lining ? 0.8 * lcut : 1), R0 = ridge(t), x = sx * w, fr = PQ ? PQ.frame(t) : null, S1 = fr ? fr.s : s1, UU = fr ? fr.u : U;   // (su runs from the ridge to the eave)
            let drop = Ff * w * Math.pow(sx, 0.8) * (lining ? 0.75 : 1) - F.curl * Ff * w * sx * sx * Math.max(0, (t - 0.55) / 0.45) ** 2, xx = x;
            if (T) { const tq = T.at(Math.min(1, t + HAND.rake * T.sp * (1 - sx))), cut = 1 - tq.dep * (1 - tq.tri);   // (the tooth pattern raked: a crease meets the eave at its point and the ridge a little nearer the stem)
              xx = x * cut; drop = drop * cut - HAND.pleat * Ff * w * sx * (tq.tri - 0.5) * (lining ? 0.5 : 1) - (lining ? 0 : HAND.flick * w * Math.pow(tq.tri, 3) * Math.pow(sx, 3)); }
            if (lining) drop += F.lin * widthAt(t, sd) * (0.6 + 0.4 * Math.sin(Math.PI * Math.min(1, t + 0.2)));
            return [R0[0] + S1[0] * sd * xx - UU[0] * drop, R0[1] + S1[1] * sd * xx - UU[1] * drop, R0[2] + S1[2] * sd * xx - UU[2] * drop]; } }, M]); }
      return ridge(0.5); };
    // CANDLES (`candles`): a narrow column clothed in rising tufts, not in hanging whorls. A TUFT is a flute turned up: a short
    // bunch leaving the inside of the column up and out (`cd.tilt` from the stem's way, less toward the top), thin at its foot
    // (`neck`) and fattest two thirds of the way out (`tm`), rounding off to a blunt tip. It is `sheets` crossed sheets through its
    // own axis, each wearing the fringe in from both its edges (`paint`, in the world's units), and each edge toothed by the
    // tree's HAND with the teeth raked toward the tip, so a tuft's sides are a run of small upward points. Tufts are set by
    // where their TIPS fall: on the column's outline (`wide`, closing round over the top `cap`, rounding in at the foot `base`),
    // so the outline is the tips, each tuft's root buried in the column. Sizes are drawn unevenly (`vary`), and a few
    // (`big`) much larger (`bigK`), standing proud of the outline by `proud` of their excess. The top is a cluster of `top`
    // tufts standing from the leader's end, nearly upright.
    if (k.candles) { const C = k.cd, Hh = W.height, ht0 = tree.axis ? tree.axis[tree.axis.length - 1][1] : y1, ya = W.foot[1] + Hh * C.low, Rc = C.wide * Hh, hz = ht0 + C.over * Hh, dH = 0.04 * Hh;
      const col = (h) => { const d = clamp((hz - h) / (C.cap * Hh), 0, 1), b = clamp((h - ya) / (C.base * Hh), 0, 1); return Rc * Math.sqrt(1 - (1 - d) * (1 - d)) * (0.5 + 0.5 * Math.sqrt(b)) * (1 - C.taper * clamp((h - ya) / (hz - ya), 0, 1)); };
      const upAt = (h) => { const a = Math.min(h, ht0 - 2 * dH) - dH, tg = unit(sub(centre(a + 2 * dH), centre(a))), fw = k.fl.follow; return unit([tg[0] * fw, 1 - fw + tg[1] * fw, tg[2] * fw]); };
      // (the edge's teeth: as a flute's eave, drawn within the tree's hand, raked toward the tip so the points stand up)
      const teethOf = () => { if (!HAND) return () => 1; const n = Math.max(2, Math.round(C.teeth * HAND.teeth * (0.8 + 0.4 * r()))), B = [0.12 + 0.1 * r()], sz = [];
        for (let j = 0; j < n; j++) sz.push(Math.exp(HAND.vary * (2 * r() - 1))); const tot = sz.reduce((a, b) => a + b, 0); for (const z of sz) B.push(B[B.length - 1] + (1 - B[0]) * z / tot);
        const nb = sz.map(() => clamp(HAND.notch * (0.6 + 0.8 * r()), 0.1, 0.85)), pk = sz.map(() => clamp(0.55 + 0.5 * (HAND.skew - 0.5) + 0.15 * (r() - 0.5), 0.45, 0.9));
        return (t) => { if (t < B[0]) return 1; let j = 0; while (j < n - 1 && t >= B[j + 1]) j++; const u = clamp((t - B[j]) / (B[j + 1] - B[j]), 0, 1), p = pk[j], tri = u < p ? Math.pow(u / p, 1.2) : Math.pow((1 - u) / (1 - p), 0.8); return 1 - nb[j] * (1 - tri); }; };
      const tuft = (B0, D, L, shade, U, stem) => { const e1 = unit(cross(D, Math.abs(D[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), e2 = cross(D, e1), ph = r() * TAU, Wt = C.fat * L * Math.exp(0.15 * (2 * r() - 1)), tm = C.tm;
        const hw = (t) => Wt * (C.neck + (1 - C.neck) * Math.min(1, Math.pow(t / tm, 0.8))) * (t > tm ? Math.sqrt(Math.max(0, 1 - Math.pow((t - tm) / (1 - tm), 2))) : 1);
        const ax = (t) => [B0[0] + L * (D[0] * t + C.bend * U[0] * t * t), B0[1] + L * (D[1] * t + C.bend * U[1] * t * t), B0[2] + L * (D[2] * t + C.bend * U[2] * t * t)];
        const org = ax(0.15), M = { dim: 1, mid: ax(0.6), tall: 0.5 * L + 0.05, org: C.org && stem ? add(add(org, sub(org, ax(0.8)), C.back), sub(stem, add(org, sub(org, ax(0.8)), C.back)), C.org) : add(org, sub(org, ax(0.8)), C.back) };   // (lit from a centre behind its root: it reads as one round bunch facing out and up)
        for (let i = 0; i < C.sheets; i++) { const a = ph + i * Math.PI / C.sheets, sd = [Math.cos(a) * e1[0] + Math.sin(a) * e2[0], Math.cos(a) * e1[1] + Math.sin(a) * e2[1], Math.cos(a) * e1[2] + Math.sin(a) * e2[2]], TL = teethOf(), TR = teethOf(), u0 = r();
          const wAt = (su, t) => hw(t) * (su < 0 ? TL(t) : TR(t));
          // (`form` 1: A TUFT TIPPED, NOT EDGED. Its top is a dome (`dome`: how far its corners fall short of its middle) cut across into
          // the hand's teeth (`tdeep`: how deep a notch, as a share of the length), so the points stand up at its end; its sides run
          // straight from the neck, untoothed. The fringe is painted down its length from that toothed top, so the sprays run root
          // to tip and end in the points, and a tuft reads as one bunch combed upward, not as rings round its outline.)
          if (C.form) { const TA = teethOf(), top = (su) => (1 - C.dome * su * su) * (1 - C.tdeep * (1 - TA(0.08 + 0.92 * (0.5 + 0.5 * su))) / Math.max(0.1, HAND ? HAND.notch : 0.5)), wd = (t) => Wt * (C.neck + (1 - C.neck) * Math.min(1, Math.pow(t / tm, 0.8)));
            out.push([{ kind: 'card', uvk: 'tuft', card: 0, eave: [u0, FA * C.paint, C.paint], grade: C.grade, nu: 17, nv: 14, soft: C.soft, both: 1, half: 0.5 * L, anchor: B0, lit: true, shade: shade * (0.95 + 0.1 * r()), rims: [0, 0, 0, 0], plain: false,
              uvAt: (su, sv) => { const T = top(su), t = (sv + 1) / 2 * T; return [u0 + su * wd(t) / (FA * C.paint), deepV((T - t) * L / C.paint)]; }, ref: (pt) => sub(pt, M.org),
              at: (su, sv) => { const t = (sv + 1) / 2 * top(su); return add(ax(t), sd, su * wd(t)); } }, M]); continue; }
          out.push([{ kind: 'card', uvk: 'tuft-edged', card: 0, eave: [u0, FA * C.paint, C.paint], grade: C.grade, nu: 9, nv: 22, soft: C.soft, both: 1, half: 0.5 * L, anchor: B0, lit: true, shade: shade * (0.95 + 0.1 * r()), rims: [0, 0, 0, 0], plain: false,
            uvAt: (su, sv) => { const t = (sv + 1) / 2; return [u0 + t * L / (FA * C.paint), deepV((1 - Math.abs(su)) * wAt(su, t) / C.paint)]; }, ref: (pt) => sub(pt, M.org),
            at: (su, sv) => { const t = (sv + 1) / 2; return add(ax(t), sd, su * wAt(su, t)); } }, M]); } };
      // (`core`: as many again, shorter and darker, their tips only `coreR` of the way out: the inside of the column, so its gaps show shade and not the stem)
      const N = Math.round(C.n), NC = Math.round(C.core), sizes = [];
      // (`pick` above 1: each tuft's place on the column is the best of `pick` random tries, the one farthest from those already set
      // (on the column's surface, around and up), so tufts spread evenly without lying on any spiral or ring)
      const placed = [[], []], pickAt = (inner) => { let best = null, bd = -1; for (let c = 0; c < C.pick; c++) { const u = r(), az = r() * TAU, hh = ya + (hz - ya) * u, Rr = Math.max(0.3 * Rc, col(hh));
          let d = 9; for (const q of placed[inner ? 1 : 0]) { const da = Math.atan2(Math.sin(az - q[1]), Math.cos(az - q[1])) * Rr, dh = hh - q[0]; d = Math.min(d, da * da + dh * dh); }
          if (d > bd) { bd = d; best = [hh, az, u]; } } placed[inner ? 1 : 0].push(best); return best; };
      // (`group` above 0: TUFTS IN BUNCHES. A surface tuft no longer stands alone: about n/`group` places are spread over the column
      // and at each a shoot carries a bunch of 2 to 2*`group` tufts from one foot. The first is set as a lone tuft is, its tip on the
      // outline; the rest leave the same foot fanned round it (`fan`, radians round the stem's way), leaning further out and shorter,
      // so a bunch is one fan-shaped mass grown from one root, and the gaps fall between bunches, not between every tuft)
      const NG = C.group ? Math.max(1, Math.round(N / C.group)) : 0, NS = C.group ? NG : N;
      for (let i = 0; i < NS + NC; i++) { const inner = i >= NS, ii = inner ? i - NS : i, NN = inner ? NC : NS; const pk = C.pick > 1 ? pickAt(inner) : null, u = pk ? pk[2] : (ii + 0.5 + 0.8 * (r() - 0.5)) / NN, h = pk ? pk[0] : ya + (hz - ya) * Math.pow(u, C.rise), az = pk ? pk[1] : C.azj > 6 ? r() * TAU : ii * GOLD + (inner ? 1.3 : 0) + C.azj * (r() - 0.5), c = centre(Math.min(h, ht0)), U = upAt(h), R = col(h) * (inner ? C.coreR : 1);
        let s = Math.exp(C.vary * (r() + r() + r() - 1.5) * 1.4); if (inner) s *= 0.8; else if (r() < C.big) s *= C.bigK * (0.85 + 0.3 * r());
        const top = clamp(1 - (hz - h) / (C.cap * Hh), 0, 1), tl = C.tilt * (1 - 0.6 * top) * (0.8 + 0.4 * r()), h0 = [Math.cos(az), 0, Math.sin(az)], rad = unit(add(h0, U, -dot(h0, U)));
        const D = unit(add(U, rad, Math.tan(tl))), L = C.len * Hh * s * (1 - 0.35 * top), tipR = R * (1 + C.proud * Math.max(0, s - 1)) * (0.9 + 0.15 * r());
        const tip = add(add(c, rad, tipR), U, 0), B0 = add(tip, D, -L), rb = dot(sub(B0, c), rad), base = rb < 0 ? add(B0, rad, -rb) : B0;   // (a root may not cross the stem: it is moved out onto it)
        const og = centre(Math.min(h, ht0) - (C.orgDn < 0 ? 0.5 * C.cap * Hh * C.org : C.orgDn * Hh));
        if (!inner) sizes.push(s); tuft(base, D, L, inner ? C.coreS : 1, U, og);
        if (C.group && !inner) { const k = 1 + Math.floor(r() * (2 * C.group - 1)), side = unit(cross(U, rad));
          for (let j = 0; j < k; j++) { const sg = j % 2 ? 1 : -1, fa = sg * C.fan * (0.5 + 0.5 * r()) * (1 + 0.4 * Math.floor(j / 2)), tj = Math.min(1.2, tl + C.lean * (0.5 + r())), dir = unit(add(rad, side, Math.tan(fa)));
            const Dj = unit(add(U, dir, Math.tan(tj))), Lj = L * (0.55 + 0.3 * r()) * Math.pow(0.9, Math.floor(j / 2)); tuft(add(base, D, -0.08 * L), Dj, Lj, 0.97, U, og); } } }
      if (tree.axis) { const A = tree.axis[tree.axis.length - 1], U = upAt(ht0), a0 = r() * TAU;
        for (let j = 0; j < C.top; j++) { const az = a0 + (j + 0.4 * (r() - 0.5)) * TAU / C.top, h0 = [Math.cos(az), 0, Math.sin(az)], rad = unit(add(h0, U, -dot(h0, U))), tl = (j === 0 ? 0.05 : 0.25 + 0.3 * r());
          const D = unit(add(U, rad, Math.tan(tl))), L = C.len * Hh * C.topK * (0.8 + 0.4 * r()) * (j === 0 ? 1.15 : 1); tuft(add(add(A, U, -C.topSink * L), rad, j === 0 ? 0 : 0.01 * Hh), D, L, C.topS, U, C.org ? (C.orgDn < 0 ? centre(ht0 - 0.5 * C.cap * Hh * C.org) : add(A, U, C.topUp * L)) : null); } }
      if (typeof window !== 'undefined') window.__candles = { n: N, sizes };
      out.tiers = N; return out; }
    if (k.solo) { const h = y0 + (y1 - y0) * 0.45, c = centre(h), az = -0.6, out1 = [Math.cos(az), 0, Math.sin(az)], L = k.fl.len * W.height, Rr = reachAt(0.45);
      const M = { dim: 1, mid: [c[0], h - 0.25 * Rr, c[2]], tall: 0.5 * Rr + 0.05, org: [c[0], h - 1.5 * Rr, c[2]] };
      const mid = flute([c[0] + out1[0] * 0.03, h, c[2] + out1[2] * 0.03], out1, L, 1, 0.45, M);
      if (typeof window !== 'undefined') window.__flute = { mid, L, base: [c[0], h, c[2]], out: out1 };
      out.tiers = 1; return out; }
    // TABLE (`table`, with `flutes`; ancient's, called `pads` on its branch): A TABLE OF PADS ON THE LIMBS' ENDS, for a tree whose wood is read as several lines (`tree.axes`).
    // At the end of every line that ends (a limb, or the leader) the flutes are whorled flat: `table.tiers` whorls stacked one under
    // the other, the top one lying nearly level and flicking up at its points, each lower one longer, hanging more and darker, so a
    // pad is a low dome with a ragged hem. A pad's reach is `table.reach` of the tree's height, longer where its neighbours are far
    // (`table.meet`: toward half the way to the nearest other pad), so pads meet and the crown reads as one table.
    if (k.table && k.flutes && tree.axes) { const P = k.table, Hh = W.height, AX = tree.axes, ends = [];
      AX.forEach((A, ai) => { const n = A.line.length, kids = AX.filter((B) => B.parent === ai && B.at > 0.7 * (n - 1)).length; if (!kids || ai === 0) ends.push(ai); });
      const tips = ends.map((ai) => AX[ai].line[AX[ai].line.length - 1]), base = AX[0].line[0];
      for (let e = 0; e < ends.length; e++) { const A = AX[ends[e]], c = tips[e], L0 = A.line, pv = L0[Math.max(0, L0.length - 4)];
        let near = 9; tips.forEach((q, j) => { if (j !== e) near = Math.min(near, Math.hypot(q[0] - c[0], q[2] - c[2])); });
        const Rp = Math.max(P.reach * Hh, Math.min(P.most * Hh, P.meet * 0.6 * near)) * (0.85 + 0.3 * r());
        // (the pad faces up, turned a little toward the way its limb was going)
        const go = [c[0] - pv[0], 0, c[2] - pv[2]], gl = Math.hypot(go[0], go[2]) || 1, U = unit([P.tilt * go[0] / gl, 1, P.tilt * go[2] / gl]);
        const M = { dim: 1, mid: [c[0], c[1] - 0.3 * Rp, c[2]], tall: 0.5 * Rp + 0.05, org: [c[0], c[1] - 1.4 * Rp, c[2]] };
        for (let ti = 0; ti < P.tiers; ti++) { const lo = ti / Math.max(1, P.tiers - 1), nF = Math.max(4, Math.round(P.n * (0.85 + 0.3 * r()) * (1 + 0.3 * lo))), ph0 = r() * TAU, hb = c[1] + P.rise * Hh - P.drop * Hh * ti;
          for (let a = 0; a < nF; a++) { const az = ph0 + (a + 0.6 * (r() - 0.5)) * TAU / nF, h0 = [Math.cos(az), 0, Math.sin(az)], out1 = unit(add(h0, U, -dot(h0, U))), L = Rp * (1 + P.grow * lo) * (1 + k.reachVar * (2 * r() - 1));
            flute([c[0] + out1[0] * 0.02, hb, c[2] + out1[2] * 0.02], out1, L, (0.95 + 0.15 * r()) * (1 - (P.under || 0.22) * lo), 0.5, M, { sag: P.sag[0] + (P.sag[1] - P.sag[0]) * lo, up: P.up * (1 - 0.6 * lo), U, wide: P.wide, root: 0.5 }); } } }
      out.tiers = ends.length * P.tiers; return out; }
    // WEEPING (`weep`): THE WHORLS HANG. Walked along the leader by its own length, not by height, so a leader that has nodded
    // over (habit=weeping) is still clothed past its crook. Each whorl is a ring of tassels round the stem, square to it where
    // they leave. A tassel is a flute on a line of its own: it leaves the stem rising a little along it, runs out its shoulder
    // (`reach`), longer low down, and falls, drifting out a little, and over its last part kicks out. It is folded square to
    // that line (its ridge outward, its planes falling back toward the stem), toothed by the tree's hand. Its length is a share
    // of how high its root stands, less toward the top (`htop`), so the curtains are layered and the lowest make a hem near the ground. A CHEAT, as the
    // skirts are: the tassels' lines are drawn, not grown.
    if (k.weep && k.flutes && tree.axis) { const P = k.wp, Hh = W.height, A = tree.axis, gy = W.foot[1], SA = [0];
      for (let i = 1; i < A.length; i++) SA.push(SA[i - 1] + dist(A[i], A[i - 1]));
      const Ls = SA[SA.length - 1], at = (s) => { s = clamp(s, 0, Ls); let i = 0; while (i < A.length - 2 && SA[i + 1] < s) i++; const u = clamp((s - SA[i]) / ((SA[i + 1] - SA[i]) || 1), 0, 1); return [0, 1, 2].map((j) => A[i][j] + (A[i + 1][j] - A[i][j]) * u); };
      const tan = (s) => unit(sub(at(Math.min(Ls, s + 0.03 * Hh)), at(Math.max(0, s - 0.03 * Hh)))), onArc = (s) => s <= Ls ? at(s) : add(at(Ls), tan(Ls), s - Ls);
      let s0 = 0; for (let i = 0; i < A.length && A[i][1] < y0; i++) s0 = SA[i];
      const Hx = P.tip * Hh, sEnd = P.tipn ? Ls - 0.02 * Hh : Ls - 0.75 * Hx, Y = [0, 1, 0];
      const tassel = (base, rho, tau, L, sh) => { const N = 24, pts = [base], tg = [], oh0 = [rho[0], 0, rho[2]], oh = Math.hypot(oh0[0], oh0[2]) > 0.2 ? unit(oh0) : unit(add(oh0, tau, 0.5)), ps = unit(cross(tau, rho));
        let v0 = unit(add(rho, tau, P.lift)); if (v0[1] > P.cap) v0 = unit([v0[0], P.cap * Math.hypot(v0[0], v0[2]) / Math.sqrt(Math.max(1e-4, 1 - P.cap * P.cap)), v0[2]]); const dn = unit([oh[0] * P.drift, -1, oh[2] * P.drift]);
        for (let i = 0; i < N; i++) { const sg = (i + 0.5) / N, w = 1 - Math.exp(-sg * L / Math.max(0.01, sh)); let v = unit([0, 1, 2].map((j) => v0[j] * (1 - w) + dn[j] * w));
          if (sg > 1 - P.kz) { const m = P.kick * Math.pow((sg - 1 + P.kz) / P.kz, 2); v = unit([0, 1, 2].map((j) => v[j] * (1 - m) + oh[j] * m)); }
          tg.push(v); pts.push(add(pts[i], v, L / N)); }
        const frame = (t) => { const x = clamp(t * N - 0.5, 0, N - 1), i = Math.min(N - 2, Math.floor(x)), u = x - i, T = unit([0, 1, 2].map((j) => tg[i][j] * (1 - u) + tg[i + 1][j] * u)), S = unit(add(ps, T, -dot(ps, T))); return { s: S, u: cross(T, S) }; };
        return { pts, low: Math.min(...pts.map((p) => p[1])), at: (t) => { const x = clamp(t, 0, 1) * N, i = Math.min(N - 1, Math.floor(x)), u = x - i; return [0, 1, 2].map((j) => pts[i][j] * (1 - u) + pts[i + 1][j] * u); }, frame,
          ref: (pt, sd, lining) => { let bj = 0, bd = 9; for (let j = 0; j <= N; j++) { const d = dist(pt, pts[j]); if (d < bd) { bd = d; bj = j; } } const fr = frame(bj / N);
            return lining ? [-fr.u[0], -fr.u[1], -fr.u[2]] : add(fr.u, fr.s, sd * 0.6); } }; };
      let tiers = 0; const pPh = r() * TAU, pW = TAU / P.parts, pR = []; for (let j = 0; j < P.parts; j++) pR.push(Math.exp(P.fold * (2 * r() - 1)));
      for (let s = s0; s < sEnd; s += P.every * Hh * (1 + k.uneven * (r() - 0.5)) * (k.clump ? Math.exp(0.5 * k.clump * (2 * r() - 1)) : 1)) { tiers++;
        const g = (s - s0) / Math.max(1e-3, sEnd - s0), c = at(s), tau = tan(s), e1 = unit(cross(tau, Math.abs(tau[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), e2 = cross(tau, e1);
        const yg = P.young && g > 1 - P.young ? 0.5 : 1, reach = Hh * (P.top + (P.reach - P.top) * Math.pow(1 - g, P.bell)), nF = Math.max(3, Math.round(P.n * (0.8 + 0.4 * r()) * (1 - P.thin * g) * yg)), ph0 = r() * TAU;
        const M = { dim: 0.82 + 0.18 * g, mid: [c[0], c[1] - 0.25 * reach, c[2]], tall: 0.5 * reach + 0.05, org: [c[0], c[1] - 1.5 * reach, c[2]] };
        for (let a = 0; a < nF; a++) { let az = ph0 + (a + 0.6 * (r() - 0.5)) * TAU / nF;
          if (P.part) { const c0 = pPh + P.twist * TAU * g, k0 = Math.round((az - c0) / pW), dl = az - c0 - k0 * pW, x = Math.abs(dl) / (0.5 * pW);   // (x: 0 on a curtain's middle, 1 midway between two)
            if (x > 1 - P.gap && r() < 0.85) continue; az = c0 + k0 * pW + dl * (1 - 0.5 * P.part); }
          const kq = P.part ? ((Math.round((az - pPh - P.twist * TAU * g) / pW) % P.parts) + P.parts) % P.parts : 0, rho = add(e1, e2, 0).map((_, j) => Math.cos(az) * e1[j] + Math.sin(az) * e2[j]), vv = k.clump ? vig(g, az) : 0;
          if (vv < 0 && g <= 0.8 && r() < Math.min(0.4, -vv * k.clump)) continue;
          const base = add(c, rho, 0.015), sh = reach * (P.part ? pR[kq] : 1) * (0.75 + 0.5 * r()) * Math.exp(0.15 * k.clump * vv), lam = (P.hang[0] + (P.hang[1] - P.hang[0]) * r()) * (1 - P.htop * Math.pow(g, 1.5));
          let L = Math.max(0.06 * Hh, yg * (lam * (base[1] - gy) + 0.8 * sh)), pq = tassel(base, rho, tau, L, sh);
          for (let it = 0; it < 3 && pq.low < gy + 0.03 * Hh; it++) { L *= clamp((base[1] - gy - 0.03 * Hh) / Math.max(0.01, base[1] - pq.low), 0.3, 0.97); pq = tassel(base, rho, tau, L, sh); }
          flute(base, rho, L, 0.9 + 0.2 * r(), g, M, { U: tau, path: pq, wide: P.wide, tm: P.tm * clamp(L / (0.25 * Hh), 0.6, 1.6), root: P.root }); } }
      // the terminal, as tassels (`tipn`): a bunch leaving the leader's very end along its own way, splayed a little, so a leader
      // that hangs ends in a hanging tassel and one that stands ends in a tuft
      if (P.tipn) { const c = at(Ls), tau = tan(Ls), e1 = unit(cross(tau, Math.abs(tau[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), e2 = cross(tau, e1), ph0 = r() * TAU, M = { dim: 1, mid: [c[0], c[1] - 0.05 * Hh, c[2]], tall: 0.1 * Hh + 0.05, org: [c[0], c[1] - 0.3 * Hh, c[2]] };
        for (let a = 0; a < P.tipn; a++) { const az = ph0 + (a + 0.4 * (r() - 0.5)) * TAU / P.tipn, rho = unit([0, 1, 2].map((j) => tau[j] + 0.45 * (Math.cos(az) * e1[j] + Math.sin(az) * e2[j]))), L = P.tip * Hh * (0.75 + 0.5 * r());
          flute(c, rho, L, 0.9 + 0.2 * r(), 1, M, { U: tau, path: tassel(c, rho, tau, L, 0.3 * L), wide: P.wide, tm: P.tm * 0.8, root: P.root }); } }
      // the terminal: the proto's crossed sheets, but laid along the leader's own bent line past its end, so they nod with it
      else { const t1 = tan(s0), t2 = tan(Ls); let nb = cross(t1, t2); nb = Math.hypot(...nb) > 0.05 ? unit(nb) : unit(cross(t2, Math.abs(t2[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]));
        const top = 0.03 * Hh, Wf = P.tipw * Hh, ph = r() * TAU, M = { dim: 1, mid: onArc(Ls + top - 0.5 * Hx), tall: 0.5 * Hx + 0.05, org: onArc(Ls + top - 0.6 * Hx) };
        for (let i = 0; i < k.fl.cross; i++) { const a = ph + i * Math.PI / k.fl.cross, dAt = (sa) => { const m = unit(cross(tan(Math.min(Ls, sa)), nb)); return [0, 1, 2].map((j) => Math.cos(a) * nb[j] + Math.sin(a) * m[j]); };
          for (const sd of [-1, 1]) { const u0 = r(), wv = Math.exp(0.2 * k.fl.coarse * (2 * r() - 1)), hw = (t) => Wf * wv * Math.pow(t, 0.85);
            out.push([{ kind: 'card', uvk: 'spire-weep', card: 0, eave: [u0, FA * k.fl.paint, k.fl.paint], grade: k.grade, nu: 6, nv: 16, soft: 0.92, both: 1, half: 0.5 * Hx, anchor: onArc(Ls + top), lit: true, shade: 0.9, rims: [0, 0, 0, 0], plain: false,
              /* (laid by the eave's own measure, on the surface: see emit) */ ref: (pt) => sub(pt, M.org),
              at: (su, sv) => { const t = (sv + 1) / 2, sx = (su + 1) / 2, sa = Ls + top - t * Hx; return add(onArc(sa), dAt(sa), sd * sx * hw(t)); } }, M]); } } }
      out.tiers = tiers + 1; return out; }
    // A MOUND OF STEMS (`mound`, with `tree.axes`): the flutes are walked along every stem, not up one leader. Along a stem,
    // stations every `md.step` of its length; at each a ring of `md.n` short flutes round the stem, leaning toward its tip (`fwd`)
    // and up (`lift`), never further down than `low`, so a stem lying low is clothed on its top and sides. A flute's length is
    // read off the stem's own outline, as a pine's is off its crown's: longest a little behind the middle, closing toward the
    // tip (`belly`), and kept clear of the ground. Each is short and fat (`wide`, `root`), barely sagging and flicked up at the
    // end (`sag`, `flick`), so it is upturned. THE STEMS NAVIGATE EACH OTHER: all flutes are laid out first, each as a body round
    // its ridge; then over `pass` rounds every pair from two different stems that overlap by more than `share` of their reach is
    // pushed apart, BOTH moved, turned away from each other (`push`) and shortened a little (`give`). Then they are made.
    // Each stem's tip stands as a short spire (`spire`, of the stem's length) of the same crossed sheets as the proto's top.
    if (k.mound && tree.axes) { const md = k.md, AX = tree.axes, Up = UP, F = [];
      const lenOf = (A) => { const s = [0]; for (let i = 1; i < A.length; i++) s.push(s[i - 1] + H(A[i][0] - A[i - 1][0], A[i][1] - A[i - 1][1], A[i][2] - A[i - 1][2])); return s; };
      const along = (A, S, x) => { let i = 0; while (i < A.length - 2 && S[i + 1] < x) i++; const u = clamp((x - S[i]) / ((S[i + 1] - S[i]) || 1), 0, 1); return [add(A[i], sub(A[i + 1], A[i]), u), unit(sub(A[i + 1], A[i]))]; };
      // (the mound's middle, low: every piece is lit as the skin of one round body about it)
      let cx = 0, cz = 0, cn = 0, top = W.foot[1], far = 0; for (const a of AX) for (const p of a.line) { cx += p[0]; cz += p[2]; cn++; top = Math.max(top, p[1]); }
      cx /= cn; cz /= cn; for (const a of AX) for (const p of a.line) far = Math.max(far, H(p[0] - cx, p[2] - cz));
      const gy = W.foot[1], org = [cx, gy - 0.4 * far, cz], Hm = top - gy;
      // THE SKIN (\`hull\`): how far the wood reaches from the mound's middle, way by way. Over a fan of ways, the farthest point of
      // any stem within a cone of each, then eased among neighbours, so it is one rounded, slightly lumpy outline read off the
      // stems themselves. A flute's length is then what carries its tip to that outline, and a little past (\`pad\`).
      const WAYS = []; for (let i = 0; i < 160; i++) { const y = 1 - (i + 0.5) / 160, rr = Math.sqrt(1 - y * y), a = i * GOLD; WAYS.push([rr * Math.cos(a), y, rr * Math.sin(a)]); }
      const reachE = WAYS.map((w) => { let m = 0; for (const a of AX) for (const p of a.line) { const v = sub(p, org), l = H(v[0], v[1], v[2]); if (dot(v, w) > 0.9 * l) m = Math.max(m, l); } return m; });
      for (let ps = 0; ps < 3; ps++) { const c2 = reachE.slice(); WAYS.forEach((w, i) => { let sw = 0, sv = 0; WAYS.forEach((u, j) => { const d = dot(w, u); if (d > 0.8) { const g = (d - 0.8) / 0.2; sw += g; sv += g * c2[j]; } }); reachE[i] = sw ? sv / sw : c2[i]; }); }
      const skin = (dir) => { let sw = 0, sv = 0; WAYS.forEach((u, j) => { const d = dot(dir, u); if (d > 0.85) { const g = (d - 0.85) / 0.15; sw += g * g; sv += g * g * reachE[j]; } }); return sw ? sv / sw : 0; };
      // (a body is a stem from the foot with all that grew from it: a shoot gives way to other stems, not to its own)
      const stemOf = (i) => { while (AX[i].parent > 0) i = AX[i].parent; return i; };
      AX.forEach((a, ai) => { const A = a.line, S = lenOf(A), Ls = S[S.length - 1], sp = md.spire * Ls, end = Ls - md.bare * sp;   // (`bare`: how much of a stem's end, as a share of its spire, wears no flutes)
        // (a shoot is clothed from `from` of its own length; the leader from where the first shoot leaves it)
        const s0 = ai === 0 ? S[Math.min(S.length - 1, Math.max(0, ...AX.filter((b) => b.parent === 0).map((b) => b.at)))] : a.parent > 0 ? 0.3 * md.step * Hm : md.from * Ls;
        for (let x = s0; x < end; x += md.step * Hm * (0.8 + 0.4 * r())) { const [c, tg] = along(A, S, x), d = clamp((Ls - x) / Ls, 0, 1);
          const pr = (1 - Math.pow(1 - d, md.belly)) * Math.sqrt(Math.min(1, d / 0.3)), e1 = unit(cross(tg, Math.abs(tg[1]) < 0.9 ? Up : [1, 0, 0])), e2 = cross(tg, e1), ph = r() * TAU, nF = Math.max(3, Math.round(md.n * (0.8 + 0.4 * r())));
          const nm = unit(sub(c, org));   // (the mound's outward way here)
          for (let j = 0; j < nF; j++) { const az = ph + (j + 0.6 * (r() - 0.5)) * TAU / nF, rd = add(e1.map((v) => v * Math.cos(az)), e2, Math.sin(az));
            if (md.skin && dot(rd, nm) < -md.skin) continue;   // (\`skin\`: a flute that would point into the mound is not grown)
            const v = add(add(rd.map((w) => w * md.ring), tg, md.fwd), Up, md.lift), vt = add(v, nm, -dot(v, nm)), lt = H(vt[0], vt[1], vt[2]);
            // (\`ring\`: how much the flutes splay round the stem. The flute is laid along the mound's skin, \`out\` tilting it off it, so the flutes lie as one carpet and their flicked ends stand up from it)
            let o = unit(add(vt, nm, md.out * lt + 1e-3)); if (o[1] < md.low) o = unit([o[0], md.low, o[2]]);
            let L = md.len * Hm * Math.max(0.35, pr) * (1 + 0.25 * (2 * r() - 1));
            if (md.hull) { const v0 = sub(c, org), d0 = H(v0[0], v0[1], v0[2]), want = skin(unit(v0)) + md.pad * Hm - d0, Lh = want / Math.max(0.35, dot(o, nm)); L = clamp(L + md.hull * (Lh - L), 0.4 * L, 1.4 * L); } if (o[1] < 0) L = Math.min(L, 0.9 * (c[1] - gy) / -o[1] + 0.02);
            if (L < 0.03 * Hm) continue;
            F.push({ ai, body: stemOf(ai), c, o, L, nm, f: clamp((c[1] - gy) / (Hm || 1), 0, 1) }); } } });
      // (navigation: the flutes of different stems give way to each other)
      // (a flute's body, taken at two places along it: its half-width there, the eave drawing in toward the tip as the flute's does, and as much again for the fall of its planes)
      const body = (q) => [0.45, 0.85].map((t) => [add(q.c, q.o, t * q.L), 1.6 * md.wide * k.fl.wide * q.L * Math.pow(1 - t, 0.55) * Math.min(1, md.root + 3.2 * t)]);
      let moved = 0; const byPass = []; for (let ps = 0; ps <= md.pass; ps++) { const m0 = moved; for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) { const a = F[i], b = F[j]; if (a.body === b.body) continue;
        let best = 9, va = null, reach = 0;
        for (const [p, rp] of body(a)) for (const [q, rq] of body(b)) { const dd = H(p[0] - q[0], p[1] - q[1], p[2] - q[2]), rr = (rp + rq) * (1 - md.share); if (dd - rr < best - reach) { best = dd; reach = rr; va = sub(p, q); } }
        if (best >= reach) continue; if (ps === md.pass) { moved++; continue; }   /* (the last round only counts what still overlaps) */ const n = unit(best > 1e-6 ? va : cross(a.o, Up)), dp = md.push * (reach - best) / reach;
        a.o = unit(add(a.o, n, dp)); b.o = unit(add(b.o, n, -dp)); a.L *= 1 - md.give * dp; b.L *= 1 - md.give * dp; moved++; } byPass.push(moved - m0); }
      out.moved = moved;
      // (a flute's own up is the mound's outward way, \`face\` 1, or the sky's, 0: its planes fall away toward the mound, so they shingle a skin)
      for (const q of F) { const uw = unit(add(Up.map((v) => v * (1 - md.face)), q.nm, md.face)), U0 = sub(uw, q.o.map((v) => v * dot(uw, q.o))), U = H(U0[0], U0[1], U0[2]) > 0.2 ? unit(U0) : unit(cross(q.o, cross(Up, q.o).some((v) => Math.abs(v) > 0.1) ? cross(Up, q.o) : [1, 0, 0]));
        const M = { dim: 0.8 + 0.2 * q.f, mid: add(q.c, Up, -0.1 * q.L), tall: 0.5 * q.L + 0.05, org };
        flute(q.c, q.o, q.L, 0.9 + 0.2 * r(), q.f, M, { sag: md.sag / Math.max(0.05, k.fl.sag), up: md.flick, U, wide: md.wide, root: md.root }); }
      // (the spires: crossed sheets standing on each stem's end, along the stem's last direction turned toward the sky)
      AX.forEach((a) => { if (a.parent > 0 && !md.allSpires) return; const A = a.line, S = lenOf(A), Ls = S[S.length - 1], Hx = md.spire * Ls * (0.85 + 0.3 * r()), tip = A[A.length - 1], tg = unit(sub(tip, A[Math.max(0, A.length - 4)]));
        const U = unit(add(tg, Up, 1.2)), e1 = unit(cross(U, Math.abs(U[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), e2 = cross(U, e1), foot = add(tip, U, -0.55 * Hx), Wf = md.sw * Hx, ph = r() * TAU;
        const M = { dim: 1, mid: add(foot, U, 0.5 * Hx), tall: 0.5 * Hx + 0.05, org: add(foot, U, 0.4 * Hx) };
        for (let i = 0; i < k.fl.cross; i++) { const g = ph + i * Math.PI / k.fl.cross, d = add(e1.map((v) => v * Math.cos(g)), e2, Math.sin(g));
          for (const sd of [-1, 1]) { const u0 = r(), wv = Math.exp(0.2 * k.fl.coarse * (2 * r() - 1)), hw = (t) => Wf * wv * Math.pow(t, 0.85);
            out.push([{ kind: 'card', uvk: 'spire-mound', card: 0, eave: [u0, FA * k.fl.paint, k.fl.paint], grade: k.grade, nu: 6, nv: 12, soft: 0.92, both: 1, half: 0.5 * Hx, anchor: add(foot, U, Hx), lit: true, shade: 0.9, rims: [0, 0, 0, 0], plain: false,
              /* (laid by the eave's own measure, on the surface: see emit) */ ref: (pt) => sub(pt, M.org),
              at: (su, sv) => { const t = (sv + 1) / 2, sx = (su + 1) / 2; return add(add(foot, U, Hx * (1 - t)), d, sd * sx * hw(t)); } }, M]); } } });
      if (typeof window !== 'undefined') window.__mound = { flutes: F.length, byPass, stems: AX.length };
      out.tiers = F.length; return out; }
    // FLUTES ON A TREE (`flutes`): tiers walked up the stem as the aprons are, each a whorl of about `flutes` folded wedges
    // round the stem, longest at the foot and drawing in to the top so the outline is a cone. The low ones droop, the high ones
    // run nearly level and flick up; a whorl leaves gaps the next one down shows through. Every flute's teeth come from the one
    // HAND, so the tree's eaves are all of one cut.
    // THE OUTLINE CLOSES FAST AT THE TOP (`fl.shape`). A flute's length is read off the crown's outline at its own distance
    // below the stem's tip, not off its place in the run of tiers (which stopped short of the tip with flutes a fifth of their
    // full length, and a ring of fixed ones over them, so the top was broad and blunt). The outline keeps its sides nearly
    // straight low down and pinches in over its top part: as a share of the widest, 1 - (1 - d)^`belly`, narrowed again within
    // `spire` of the top, where d is the depth below the tip as a share of the crown's height. `shape` 0 is the old straight taper.
    // BRUSHES (`fl.brush`: a brush's reach, as a share of the tree's height; 0, none, the proto's way). With limbs drawn as
    // tubes (`tree.axes`), the tiers and the spire give way: the foliage is only at the ends of the wood. At each axis's end a
    // brush: about `per` short flutes radiating from the twig, spread evenly over a sphere, the ones that point forward rooted
    // at the very tip and the ones that point sideways or back rooted further back along the twig, `bristle` of the reach at
    // most, so a brush is a ball (`bristle` 0) or a short bottle (more). Each flute is toothed by the tree's hand.
    if (k.flutes && k.fl.brush && tree.axes) { const Hh = W.height, F = k.fl, AX = tree.axes, R0a = AX[0].r0 || 0.05; let nb = 0;
      const back = (Ln, s) => { let i = Ln.length - 1, p = Ln[i]; while (i > 0) { const q = Ln[i - 1], d = dist(p, q); if (d >= s) return add(p, unit(sub(q, p)), s); s -= d; p = q; i--; } return p; };
      for (const a of AX) { const Ln = a.line; if (Ln.length < 2) continue; const tip = Ln[Ln.length - 1], D = unit(sub(tip, back(Ln, 0.06 * Hh))), e1 = across(D), e2 = cross(D, e1);
        const Rb = F.brush * Hh * (0.8 + 0.4 * r()) * clamp(Math.pow((a.r0 || R0a) / R0a, 0.2), 0.75, 1.1), span = F.bristle * Rb, n = Math.max(6, Math.round(F.per * (0.85 + 0.3 * r()))), ph = r() * TAU, mid = back(Ln, 0.4 * span);
        const M = { dim: 1, mid, tall: Rb + 0.05, org: add(mid, UP, -1.4 * Rb) };   // (lit as one round body, from inside it)
        for (let i = 0; i < n; i++) { const z = 1 - 2 * (i + 0.5) / n, sq = Math.sqrt(Math.max(0, 1 - z * z)), fi = ph + i * GOLD + 0.4 * (r() - 0.5);
          const dir = unit([z * D[0] + sq * (Math.cos(fi) * e1[0] + Math.sin(fi) * e2[0]), z * D[1] + sq * (Math.cos(fi) * e1[1] + Math.sin(fi) * e2[1]), z * D[2] + sq * (Math.cos(fi) * e1[2] + Math.sin(fi) * e2[2])]);
          const base = back(Ln, span * (1 - (z + 1) / 2) * (0.8 + 0.4 * r())), up0 = sub(UP, [dir[0] * dir[1], dir[1] * dir[1], dir[2] * dir[1]]), U = H(up0[0], up0[1], up0[2]) > 0.2 ? unit(up0) : across(dir);
          flute(add(base, dir, 0.006 * Hh), dir, Rb * (0.85 + 0.3 * r()), 0.9 + 0.2 * r(), 1, M, { U, sag: F.bsag, up: F.bup, wide: F.bwide / F.wide, root: 0.55 }); }
        nb++; }
      out.tiers = nb; return out; }
    // A PARASOL (`para.on`, on a tree that hands on `axes`): no whorls up the stem, which stays bare. The flutes are laid in
    // `tiers` level tiers over the limbs, from an underside a little under the lower limb tips (`under`: which share of the tips
    // it is drawn at) up to a little over the highest (`cap`). A tier's reach is the parasol's outline at its height: the whole
    // radius (`over` times the tips' own spread, at least `wide` of the height) at the underside, drawing in as 1 - f^`belly`
    // toward the top, so it is a lens with a flat base. Each flute leaves from the limb nearest the place it starts from and
    // runs out level, nearly flat (`sag`, and the cut's low `fold`) to the outline, so the lowest tier is one flat, toothed
    // disc and its eaves are the hem. The swellings and hollows of the proto's crown make the top lumpy (`lump`).
    // The outline is put in (as the proto's `prof` is): a cheat, in the skirts' licence.
    if (k.flutes && k.para.on && tree.axes) { const P = k.para, Hh = W.height, AX = tree.axes, lp = [], tips = [], kids = new Set();
      for (let a = 1; a < AX.length; a++) kids.add(AX[a].parent);
      let fork = 9; for (let a = 1; a < AX.length; a++) fork = Math.min(fork, AX[a].line[0][1]);
      for (let a = 0; a < AX.length; a++) { for (const p of AX[a].line) if (a > 0 || p[1] >= fork) lp.push(p); if (!kids.has(a) || (a === 0 && P.leader)) tips.push(AX[a].line[AX[a].line.length - 1]); }   // (`leader`: the leader's own tip counts as a tip, so a leader that goes on past its limbs ends inside the parasol, not through it)
      const cx = tips.reduce((v, p) => v + p[0], 0) / tips.length, cz = tips.reduce((v, p) => v + p[2], 0) / tips.length, ty = tips.map((p) => p[1]).sort((a, b) => a - b);
      const yb = quant(ty, P.under) - P.drop * Hh, ytop = ty[ty.length - 1] + P.cap * Hh, D = Math.max(0.05 * Hh, ytop - yb);
      let Rt = 0; for (const p of tips) Rt = Math.max(Rt, Math.hypot(p[0] - cx, p[2] - cz));
      const Rp = Math.max(P.wide * Hh, P.over * Rt, 0.5 * P.aspect * D), M = { dim: 1, mid: [cx, yb + 0.4 * D, cz], tall: 0.5 * D + 0.05, org: [cx, yb - Rp, cz] };
      const near = (q) => { let b = lp[0], bd = 9; for (const p of lp) { const d = Math.hypot(p[0] - q[0], 2 * (p[1] - q[1]), p[2] - q[2]); if (d < bd) { bd = d; b = p; } } return b; };
      const nT = Math.max(2, Math.round(P.tiers));
      // (`floor`: the underside is laid this many times over at one height, each turned, so its flutes close up from below)
      const nFl = Math.max(1, Math.round(P.floor));
      for (let i = 1 - nFl; i < nT; i++) { const f = Math.max(0, i) / nT, h = yb + D * f * (1 + 0.15 * k.uneven * (r() - 0.5)) + (i < 0 ? 0.004 * Hh * i : 0), Rf = Rp * Math.pow(Math.max(0, 1 - Math.pow(f, P.belly)), 0.5), nF = Math.max(4, Math.round(P.n * Math.pow(Rf / Rp, 0.7))), ph0 = r() * TAU;
        for (let a = 0; a < nF; a++) { const az = ph0 + (a + 0.6 * (r() - 0.5)) * TAU / nF, dir = [Math.cos(az), 0, Math.sin(az)], vv = k.clump ? vig(0.3 + 0.6 * f, az) : 0;
          if (i > 0 && vv < 0 && r() < Math.min(0.5, -vv * P.lump * 2)) continue;
          const reach = Rf * (1 + k.reachVar * (2 * r() - 1)) * Math.exp(P.lump * 0.5 * vv), hb = h + (i > 0 ? P.lump * 0.08 * Hh * vv * (0.5 + r()) : 0), src = near([cx + dir[0] * 0.3 * reach, hb, cz + dir[2] * 0.3 * reach]);
          const base = [src[0], hb, src[2]], o = [cx + dir[0] * reach, hb, cz + dir[2] * reach], ov = [o[0] - base[0], 0, o[2] - base[2]], L = Math.max(0.35 * reach, Math.hypot(ov[0], ov[2]));
          flute(base, Math.hypot(ov[0], ov[2]) > 1e-3 ? unit(ov) : dir, L, 0.9 + 0.2 * r(), Math.min(1, 0.4 + 0.6 * f), M, { sag: P.sag * (0.8 + 0.4 * r()) * (i > 0 ? P.upper : 1), up: P.up * (0.7 + 0.6 * r()), U: [0, 1, 0], wide: P.fw, root: 0.35, soft: P.soft }); } }
      out.tiers = nT; if (typeof window !== 'undefined') window.__para = { yb: +yb.toFixed(3), ytop: +ytop.toFixed(3), Rp: +Rp.toFixed(3), tips: tips.length, axes: AX.length }; return out; }
    // BUNCHES (`bunch`, with `t.axes`): the foliage is not walked up a stem but sits where the wood ends. At the end of every
    // limb a rounded bunch of short flutes, each leaving a point a little inside the bunch's middle (`sink`) and running out
    // every way from straight up to a little below level (`lo`, as a sine), turned a little toward the way the limb was going
    // (`out`). A bunch's size goes with the girth of the limb it ends (`size` of the tree's height, by the limb's share of
    // the trunk's girth to `pow`), and a lesser bunch whose middle falls inside a greater (`apart`) is left out, so the
    // canopy is separate bunches with gaps and hollows between, not one skin. Flutes below level are darker (`under`).
    // Every flute is toothed by the tree's one HAND. (Placed: a bunch is a cheat, as the skirts are; where it goes is the wood's.)
    if (k.bunch && tree.axes) { const B = k.bu, Hh = W.height, A = tree.axes, R0 = A[0].r0, ends = [];
      const kids = A.map(() => 0); A.forEach((a) => { if (a.parent >= 0) kids[a.parent]++; });
      A.forEach((a, i) => { const L = a.line, m = L.length; if (m < 2) return; const tip = L[m - 1], d = unit(sub(tip, L[Math.max(0, m - 3)])), rr = a.rad ? a.rad[Math.max(0, m - 2)] : a.r0;
        const S0 = B.size * Hh * Math.pow(a.end || Math.max(a.r0, 1e-3) / R0, B.pow) * (0.8 + 0.4 * r());   // (`end`: the share of the strands the limb still carries at its end)
        ends.push({ c: add(add(tip, d, 0.25 * S0), [0, 1, 0], 0.15 * S0), S: S0, d, i, rr }); });
      ends.sort((a, b) => b.S - a.S); const kept = [];
      for (const e of ends) if (!kept.some((q) => dist(q.c, e.c) < B.apart * (q.S + e.S))) kept.push(e);
      const want = kept.reduce((v, e) => v + Math.round(clamp(B.n * Math.pow(e.S / (0.2 * Hh), 0.8), 5, 2 * B.n)), 0), thin = Math.min(1, B.most / Math.max(1, want));
      const ylo = Math.min(...kept.map((e) => e.c[1])), yhi = Math.max(...kept.map((e) => e.c[1]));
      for (const e of kept) { const nF = Math.max(4, Math.round(thin * clamp(B.n * Math.pow(e.S / (0.2 * Hh), 0.8), 5, 2 * B.n))), lift = (e.c[1] - ylo) / Math.max(1e-3, yhi - ylo);
        const ho = unit([e.d[0], 0, e.d[2]]), ph = r() * TAU;
        const M = { dim: 0.8 + 0.2 * lift, mid: e.c, tall: 0.5 * e.S + 0.05, org: add(e.c, [0, 1, 0], -1.5 * e.S) };
        // (`ball`: THE BUNCH AS A SHINGLED BALL. Not flutes radiating from a middle, whose tips stand out as spikes, but flutes laid
        // over a ball of radius `ballR` of the bunch's size like scales on a dome: each rooted on the ball (`skin` of its radius
        // out), from `cap` (a sine) near the top down to `low`, running out and down along the surface (`hang`: how much down,
        // against out), its own up the ball's normal there, so its two planes wrap the ball and its toothed eave lies on the
        // next row down. The ball's top is lit and its underside, the lowest row, is in the lining's shade.)
        if (B.ball) { const R = B.ballR * e.S;
          // (`lobes`: NOT ONE BALL BUT A CLUMP. A few bulges (`lobes` of them, each up to `lobe` of the radius) pushed out in
          // random directions above the bunch's middle, the underside drawn in flat, and the whole squashed and drawn out along
          // the limb by a share of its own. The core and the scales both follow this shape, so the bunch's outline is lumpy and
          // every bunch is its own shape. Nought: the plain ball.)
          const LB = []; for (let i = 0; i < B.lobes; i++) LB.push([unit([2 * r() - 1, 0.2 + 0.9 * r(), 2 * r() - 1]), B.lobe * (0.5 + 0.5 * r())]);
          const sq = B.lobes ? 0.75 + 0.25 * r() : 1, st = B.lobes ? 1 + 0.35 * r() : 1;
          const shp = (n) => { let k = 1; for (const [Ld, A] of LB) k += A * Math.pow(Math.max(0, dot(n, Ld)), 3); if (B.lobes && n[1] < 0) k *= 1 - 0.35 * Math.min(1, -n[1]); return k; };
          const place = (n, rr) => { const kk = shp(n) * rr, al = dot([n[0], 0, n[2]], ho) * (st - 1); return [n[0] * kk + ho[0] * al * kk, n[1] * kk * sq, n[2] * kk + ho[2] * al * kk]; };
          // (`core`: and under the scales a closed body, so the ball is a mass and not a heap of flakes: one surface round the
          // bunch's middle, `core` of the ball's radius, `flat` as tall as wide, its skin heaved in a few broad lumps (`lumps`),
          // painted all over with the needle mat and lit as a round body from its middle: the top lit, the underside in shade.)
          if (B.core) { const Rc = B.core * R, u0 = r(), lp = [r() * TAU, r() * TAU, r() * TAU], cc = add(e.c, [0, 1, 0], -0.1 * R), org = add(cc, [0, 1, 0], -0.25 * Rc);
            const at = (su, sv) => { const a = Math.PI * (su + 1), p = 0.04 + 0.92 * Math.PI * (sv + 1) / 2, k = 1 + B.lumps * Math.sin(3 * a + lp[0]) * Math.sin(2.5 * p + lp[1]) + 0.6 * B.lumps * Math.sin(5 * a + 3 * p + lp[2]);
              if (B.lobes) { const w = place([Math.sin(p) * Math.cos(a), Math.cos(p), Math.sin(p) * Math.sin(a)], Rc * k); return [cc[0] + w[0], cc[1] + B.flat * w[1], cc[2] + w[2]]; }
              return [cc[0] + Rc * k * Math.sin(p) * Math.cos(a), cc[1] + B.flat * Rc * k * Math.cos(p), cc[2] + Rc * k * Math.sin(p) * Math.sin(a)]; };
            out.push([{ kind: 'card', uvk: 'core', card: 0, eave: [u0, FA * k.fl.paint, k.fl.paint], grade: k.grade, nu: 16, nv: 10, soft: 0.9, both: 1, half: Rc, anchor: cc, lit: true, shade: B.coreShade, rims: [0, 0, 0, 0], plain: false,
              mat: 0.72, ref: (pt) => sub(pt, org), at }, M]); }   // (painted across as well as round, so the mat is not drawn out into stripes; it was up by a fixed quarter of the painting pole to pole, whatever the core's size, and round by a width that did not close)
          for (let j = 0; j < nF; j++) { const sy = B.cap - (B.cap - B.low) * Math.pow((j + 0.5) / nF, 0.85) + 0.06 * (r() - 0.5), rad = Math.sqrt(Math.max(0, 1 - sy * sy)), az = ph + j * 2.39996;
            const nn = unit([rad * Math.cos(az) + 0.15 * ho[0], sy, rad * Math.sin(az) + 0.15 * ho[2]]), t0 = [nn[1] * nn[0], nn[1] * nn[1] - 1, nn[1] * nn[2]], tl = Math.hypot(t0[0], t0[1], t0[2]);
            const tg = tl > 0.12 ? [t0[0] / tl, t0[1] / tl, t0[2] / tl] : unit([Math.cos(az), -0.3, Math.sin(az)]), d0 = unit(add(nn, tg, B.hang / (1 - B.hang + 1e-3)));
            const U = unit(add(nn, d0, -dot(nn, d0))), L = B.len * R * (0.8 + 0.25 * r()) * (1 - 0.15 * Math.max(0, sy)) * (B.lobes ? Math.sqrt(shp(nn)) : 1), base = B.lobes ? add(e.c, place(nn, B.skin * R), 1) : add(e.c, nn, B.skin * R);
            flute(base, d0, L, (sy < 0 ? B.under : 0.88 + 0.12 * sy + 0.08 * r()), 0.5, M, { U, sag: B.sag * (0.5 + 0.5 * r()), up: 0.25 * B.up, wide: B.wide, root: B.root, ball: add(e.c, [0, 1, 0], -0.3 * R), nolin: B.nolin }); }
          continue; }
        for (let j = 0; j < nF; j++) { const sy = 1 - (1 - B.lo) * (j + 0.5) / nF + 0.08 * (r() - 0.5), rad = Math.sqrt(Math.max(0, 1 - sy * sy)), az = ph + j * 2.39996;   // (spread evenly over the bunch, from the top down)
          const d0 = unit([rad * Math.cos(az) + B.out * ho[0], sy, rad * Math.sin(az) + B.out * ho[2]]);
          const U0 = sub([0, 1, 0], [d0[0] * d0[1], d0[1] * d0[1], d0[2] * d0[1]]), U = Math.hypot(U0[0], U0[1], U0[2]) > 0.15 ? unit(U0) : unit([-ho[0], 0.2, -ho[2]]);
          const L = e.S * (0.85 + 0.35 * r()) * (1 - 0.2 * Math.max(0, d0[1])), base = add(e.c, d0, -B.sink * L);
          flute(base, d0, L, (d0[1] < 0 ? B.under : 0.9 + 0.15 * r()), 0.5, M, { U, sag: B.sag * (0.7 + 0.6 * r()), up: B.up, wide: B.wide, root: B.root }); } }
      out.tiers = kept.length; return out; }
    if (k.flutes) { const Hh = W.height, ht0 = tree.axis ? tree.axis[tree.axis.length - 1][1] : y1, dH = 0.04 * Hh, sp = k.fl.shape, Hp = sp && k.fl.crown ? k.fl.crown * Hh : 0, Y1 = sp ? ht0 - (Hp ? (0.33 * (k.fl.shells - 1) + 0.5) * Hp : 0.035 * Hh) : y1, Rb = 1.15 * k.wide * Hh;
      const prof = (h) => { const d = clamp((ht0 - h) / Math.max(0.1 * Hh, ht0 - y0), 0, 1); return (1 - Math.pow(1 - d, k.fl.belly)) * Math.sqrt(Math.min(1, d / k.fl.spire)); };
      const tf = [], LF = (f) => sp ? clamp(Rb * prof(y0 + (Y1 - y0) * f), 0.03 * Hh, 1.3 * k.fl.len * Hh) : clamp(1.15 * reachAt(f), 0.08 * Hh, 1.3 * k.fl.len * Hh);
      for (let f = 0; f < 1 && tf.length < 80; f += Math.max(sp ? 0.022 : 0.03, 0.42 * LF(f) / k.cover / (Y1 - y0)) * (1 + k.uneven * (r() - 0.5)) * (k.clump ? Math.exp(0.5 * k.clump * (2 * r() - 1)) : 1)) tf.push(f);
      // (`cap`: where the last whorl fell well short of the spire's foot, a closing whorl is set just under it, so no bare leader shows)
      if (k.fl.cap && tf.length && tf[tf.length - 1] < 1 - k.fl.cap) tf.push(1 - 0.5 * k.fl.cap);
      // (each whorl is set square to the stem where it leaves it, not to the world: `fl.follow` 1 is wholly the stem's way, 0 level)
      const upAt = (h) => { const a = Math.min(h, ht0 - 2 * dH) - dH, tg = unit(sub(centre(a + 2 * dH), centre(a))), fw = k.fl.follow; return unit([tg[0] * fw, 1 - fw + tg[1] * fw, tg[2] * fw]); };
      // PADS (`pads`, with `t.axes`): NO TIERS ON THE STEM. The stem is bare; each limb that leaves it ends in a pad, and the
      // leader's tip in a smaller one (`pd.crown` of the size). A pad is a rosette of flutes laid nearly flat round the limb's end,
      // their roots close round it and their tips out: `pd.rings` rings, the outer of about `pd.n` flutes and each ring inward
      // fewer, shorter, and set a little higher (`pd.dome` of the pad's reach), turned half a flute, so each ring lies over the
      // roots of the one outside it like tiles and the top is a low dome. The flutes barely sag (`pd.sag`), flick up at their
      // tips (`pd.up`), their planes fall less steeply (`pd.fold` of the flute's own) and are wider (`pd.wide`), so the pad is
      // broad and shallow; their toothed eaves make its ragged rim, and their dark linings its underside. A pad reaches further
      // on the side away from the stem (`pd.out`), so it is carried out at the end of its limb, not centred on the trunk.
      if (k.pads && tree.axes) { const P = k.pd, ax = tree.axes;
        const pad = (E, azL, Rp, shade, top) => { const C = add(E, UP, P.lift * Rp), M = { dim: 1, mid: add(C, UP, -0.05 * Rp), tall: 0.3 * Rp + 0.03, org: add(C, UP, -1.4 * Rp) }, ph0 = r() * TAU;
          for (let i = 0; i < P.rings; i++) { const q = i / Math.max(1, P.rings - 1), n = Math.max(3, Math.round(P.n * (1 - 0.3 * i) * (0.85 + 0.3 * r()))), ph = ph0 + i * Math.PI / n;
            for (let a = 0; a < n; a++) { const az = ph + (a + 0.5 * (r() - 0.5)) * TAU / n, o1 = [Math.cos(az), 0, Math.sin(az)], fw = 1 + P.out * Math.cos(az - azL) * (top ? 0.3 : 1);
              const L = Rp * (1 - 0.64 * q) * fw * (0.85 + 0.3 * r()), b = add(add(C, o1, P.root * Rp * (1 - 0.5 * q)), UP, P.dome * Rp * Math.sqrt(q) + 0.01 * Rp * (r() - 0.5));   // (the rise is quickest over the outer rings: a low dome, not a cone)
              flute(b, o1, L, shade * (0.92 + 0.16 * r()) * (1 + 0.05 * i), 1, M, { U: UP, sag: P.sag * (1 - 0.3 * q) / k.fl.sag, up: (P.up * (1 + 0.5 * q)) / k.fl.up, wide: P.wide, root: 0.5, fold: P.fold }); } } };
        for (let i = 1; i < ax.length; i++) { const ln = ax[i].line, E = ln[ln.length - 1], B = ln[0], reach = flat(E, B), Rp = P.size * Hh * clamp(Math.sqrt(reach / (0.25 * Hh)), 0.6, 1.25) * (0.85 + 0.3 * r());
          pad(E, Math.atan2(E[2] - B[2], E[0] - B[0]), Rp, 0.95, false); }
        const A = ax[0].line, T0 = ax[0].top !== undefined ? centre(ax[0].top) : A[A.length - 1]; pad(T0, 0, P.crown * P.size * Hh, 1, true);   // (on the drawn stem's end, where it has one)
        out.tiers = ax.length; return out; }
      const one = (f, hb, az, L, sg, upq, shade, wd, rt, ex) => { const c = centre(Math.min(hb, ht0)), U = upAt(hb), h0 = ex ? add([Math.cos(az), 0, Math.sin(az)], WN.d, k.wind.comb * ex) : [Math.cos(az), 0, Math.sin(az)], out1 = unit(add(h0, U, -dot(h0, U))), Rr = reachAt(Math.min(1, f));   // (`ex`, with wind: how exposed; the root is turned downwind by it)
        if (tree.__avoid) { L = tree.__avoid(c, out1, L); if (!L) return; }   // (`fork`: a flute does not pass through the other crown)
        const M = { dim: 0.82 + 0.18 * Math.min(1, f), mid: [c[0], hb - 0.25 * Rr, c[2]], tall: 0.5 * Rr + 0.05, org: [c[0], hb - 1.5 * Rr, c[2]] };
        const off = 0.03 * clamp(L / (0.1 * Hh), 0.25, 1);   // (a small flute near the top starts on the thin leader, not off it)
        flute([c[0] + out1[0] * off, hb, c[2] + out1[2] * off], out1, L, shade, f, M, { sag: sg, up: upq, U, wide: wd, root: rt, comb: ex ? [WN.d[0] * k.wind.stream * ex, 0, WN.d[2] * k.wind.stream * ex] : null });
        // (`stack`: THE SKIRT IN LAYERS. The flute drawn again under itself, each copy set down the stem by `stackDn` of its length,
        // a little shorter, drooping more and darker, so a tier is a thick rim of eaves one under another going into shadow)
        for (let j = 1; j < k.fl.stack && f < 0.95; j++) { const dn = k.fl.stackDn * L * j, Lj = L * (1 - 0.1 * j);
          flute([c[0] + out1[0] * off - U[0] * dn, hb - U[1] * dn, c[2] + out1[2] * off - U[2] * dn], out1, Lj, shade * (1 - 0.25 * j), f, M, { sag: sg * (1 + 0.25 * j), up: upq * 0.7, U, wide: wd * (1 + 0.1 * j), root: rt }); } };
      // STOREYS (`fl.storey`, off by default): not tiers packed a shingle's hang apart but a few platforms with bare stem between.
      // ONE RULE places them: the leader puts up a storey, grows on a stretch, and puts up the next; each stretch is `gap` of the
      // tree's height, longer by `grow` with height, and as long again as the year was vigorous. A year's vigour (`vary`) also sets
      // its platform's reach; a weak year puts up none (`miss`), and a storey may be pushed to one side (`lop`). Each storey is one
      // whorl laid out flat (`sag`, small) whose rims droop a little (`up` < 0), with `shelves` rosettes stacked close over it,
      // each shorter and turned half a flute, so it reads as layered shelves and not a skirt.
      const storeys = () => { const ST = k.fl.storey, Hs = []; let h = y0, n = 0;
        // (`wood`: the storeys are not walked by a rule here but read off the grown wood, at the rings of limbs the leader put out
        // (`whorl` in the sprout). A ring's limbs, by their girth, set its platform's reach; the side they lean to, weighed the same
        // way, is the side it is pushed to; a ring much weaker than the rest puts up no storey. `t.axes` limbs off the leader.)
        const AX = ST.wood && tree.axes ? tree.axes.filter((a) => a.parent === 0 && a.line.length > 1) : [];
        if (AX.length) { const A0 = tree.axes[0].line, rings = [];
          for (const a of AX.map((a) => ({ h: A0[a.at][1], w: a.r0 * a.r0, d: [a.line[a.line.length - 1][0] - a.line[0][0], a.line[a.line.length - 1][2] - a.line[0][2]] })).sort((p, q) => p.h - q.h)) {
            const g = rings[rings.length - 1]; if (g && a.h - g.h < 0.06 * Hh) { g.w += a.w; g.n++; const l = Math.hypot(a.d[0], a.d[1]) || 1; g.x += a.w * a.d[0] / l; g.z += a.w * a.d[1] / l; }
            else { const l = Math.hypot(a.d[0], a.d[1]) || 1; rings.push({ h: a.h, w: a.w, n: 1, x: a.w * a.d[0] / l, z: a.w * a.d[1] / l }); } }
          const use = rings.filter((g) => g.h > W.foot[1] + 0.15 * Hh && g.h < Y1 - 0.03 * Hh), mw = use.reduce((a, g) => a + g.w, 0) / Math.max(1, use.length);
          for (const g of use) { if (g.w < ST.weak * mw) continue; const f = clamp((g.h - y0) / Math.max(0.01, Y1 - y0), 0, 1);
            Hs.push([g.h, f, clamp(Math.sqrt(g.w / mw), 0.7, 1.25), 1, Math.atan2(g.z, g.x), clamp(1.5 * Math.hypot(g.x, g.z) / g.w, 0, 1.3)]); }
          n = 99; }
        while (h < Y1 - 0.03 * Hh && n < 14) { const f = (h - y0) / Math.max(0.01, Y1 - y0), v = Math.exp(ST.vary * (2 * r() - 1)); Hs.push([h, f, v, r(), r() * TAU, r()]); n++;
          h += ST.gap * Hh * (1 + ST.grow * f) * Math.sqrt(v); }
        // (the leader's latest whorl: a small tuft just under the spire, rising, so the top is not bare stem; `tuft` its reach, a share of the height)
        if (ST.tuft && Hs.length && Y1 - Hs[Hs.length - 1][0] > 0.06 * Hh) Hs.push([Y1, 1, 1, 1, 0, 0, 1]);
        let made = 0;
        Hs.forEach(([h, f, v, pm, ld, lr, tu], i) => { if (i > 0 && i < Hs.length - 1 && pm < ST.miss) return; made++;
          const lop = ST.lop * lr * lr, Lb = tu ? ST.tuft * Hh : Rb * prof(h) * Math.min(1.25, v);
          for (let s = 0; s < ST.shelves; s++) { const hs = h + s * ST.step * Hh, Ls = Lb * (1 - ST.inset * s), nF = Math.max(4, Math.round(k.flutes * ST.many * (0.85 + 0.3 * r()) * clamp(Math.sqrt(Ls / (0.6 * Rb)), 0.6, 1) * (1 - 0.25 * s))), ph0 = r() * TAU;
            for (let a = 0; a < nF; a++) { const az = ph0 + (a + 0.5 * s + 0.4 * (r() - 0.5)) * TAU / nF, hb = hs + (r() - 0.5) * 0.008 * Hh;
              const L = Math.min(0.8 * (hb - W.foot[1]) / Math.max(0.35, k.fl.sag * ST.sag + 0.35), Ls * (1 + lop * Math.cos(az - ld)) * (1 + k.reachVar * (2 * r() - 1)));
              if (L < 0.025 * Hh) continue;
              one(f, hb, az, L, tu ? -0.4 : ST.sag * (0.7 + 0.6 * r()) * (1 + 0.6 * s), tu ? 0.5 : ST.up, (0.92 + 0.16 * r()) * (1 + 0.05 * s), ST.wd, 0.3); } } });
        return made; };
      const nSt = k.fl.storey ? storeys() : 0;
      if (!k.fl.storey) for (const f of tf) { if (tree.__below && y0 + (Y1 - y0) * f > tree.__below) continue; const h = y0 + (Y1 - y0) * f, tv = k.clump ? clamp(Math.exp(1.2 * k.clump * (r() + r() + r() - 1.5)), f > 0.8 ? 1 : f < 0.2 ? 0.9 : 0.75, 1.8) : 1;
        const nF = Math.max(3, Math.round(k.flutes * tv * (0.8 + 0.4 * r()) * (1 - k.fl.thin * f) * (sp ? clamp(Math.sqrt(LF(f) / (0.6 * Rb)), 0.65, 1) : 1))),   /* (with `shape`, a small whorl near the top has fewer flutes: as many as it needs to close round the stem) */ ph0 = r() * TAU, sg = 1.5 - 0.9 * f;
        for (let a = 0; a < nF; a++) { const az = ph0 + (a + 0.6 * (r() - 0.5)) * TAU / nF, vv = k.clump ? vig(f, az) : 0;
          if (vv < 0 && f <= 0.8 && r() < Math.min(0.5, -vv * k.clump) * clamp(f / 0.2, 0.25, 1)) continue;
          // (with wind: how exposed this height is, and what that does to a flute facing this way: long to the lee, starved to the wind, and none at all where starved past a fifth)
          let ex = 0, wf = 1; if (WN) { ex = WN.s * (0.45 + 0.55 * f); const cw = Math.cos(az - WN.az); wf = (1 + k.wind.lee * ex * Math.max(0, cw)) * Math.max(0, 1 + k.wind.starve * ex * Math.min(0, cw)); if (wf < 0.2) continue; }
          const hb = h + (r() - 0.5) * 0.04 * Hh * (1 - 0.5 * f), lw = sp ? clamp(1 - (Y1 - hb) / ((Hp ? 0.15 : 0.2) * Math.max(0.1 * Hh, ht0 - y0)), 0, 1) : 0, sgi = sg * (0.8 + 0.4 * r()) * (1 - lw) - 1.5 * lw;   // (`lw`: over the top fifth the flutes turn from hanging off the leader to rising along it, so they clothe it and do not stand out from it)
          const L = Math.min(0.8 * (hb - W.foot[1]) / Math.max(0.35, k.fl.sag * sgi + 0.35), LF(f) * (1 + k.flag * Math.cos(az - lee)) * Math.exp(0.15 * k.clump * vv) * (1 + k.reachVar * (2 * r() - 1)) * wf);
          one(f, hb, az, L, ex ? sgi * (1 - k.wind.lift * Math.min(1, ex)) : sgi, (0.6 + 0.8 * f) * (1 - lw), 0.9 + 0.2 * r(), 1 + k.fl.riseW * lw, k.fl.root + 0.6 * lw, ex); } }
      // THE PINNACLE (`fl.crown`: its height, as a share of the tree's). The top is not stem with flutes on it but the year's
      // fresh growth: one closed piece standing round the leader's tip, radially folded. Its folds (`folds`, as many again as the
      // hand's teeth say) run down from a sharp point and widen (radius `cr` of its height at the foot); between each two the
      // surface is set in to a valley (`valley`), so its cross-section is a coarse star. Its foot is toothed as a flute's eave is:
      // each ridge ends in a point, flicked out and up, and the rim is cut up toward each valley, by the hand's notch and flick.
      // Below it the flutes are the growth of years before: rising and close under it, opening and hanging as they get older.
      const pinnacle = () => { const U = upAt(ht0), e1 = unit(cross(U, Math.abs(U[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), e2 = cross(U, e1), A = tree.axis[tree.axis.length - 1];
        // (a point `dn` along the leader from its tip: above the tip straight on along U, below it on the stem itself, so the pinnacle bends with the leader)
        const onStem = (dn) => dn >= 0 ? add(A, U, dn) : centre(A[1] + dn);
        const n = clamp(Math.round(k.fl.folds * (HAND ? HAND.teeth / k.fl.teeth : 1) * (0.85 + 0.3 * r())), 4, 9), ph0 = r() * TAU, nc = HAND ? 0.5 * HAND.notch : 0.25, fk = HAND ? HAND.flick : 0.25;
        // (`shells`: the pinnacle is the last few years' shoots wrapped round the leader, each a closed folded cone with its own toothed foot, set into the one above and turned half a fold)
        for (let i = 0; i < k.fl.shells; i++) { const top = 0.03 * Hh - 0.33 * i * Hp, hs = Hp * (0.5 + 0.12 * i), Rf = Math.max(0.25 * hs, 0.9 * Rb * prof(A[1] + top - hs)), ph = ph0 + i * Math.PI / n, PH = [], RJ = [], HJ = [];
          for (let j = 0; j < n; j++) { PH.push(ph + (j + 0.35 * (r() - 0.5)) * TAU / n); RJ.push(Rf * Math.exp(0.25 * k.fl.coarse * (2 * r() - 1))); HJ.push(hs * (0.85 + 0.3 * r())); }
          const apex = onStem(top), M = { dim: 1, mid: onStem(top - 0.5 * hs), tall: 0.5 * hs + 0.05, org: onStem(top - 2 * hs) };
          for (let j = 0; j < n; j++) for (const sd of [-1, 1]) { const nb = (j + sd + n) % n, pn = PH[nb] + (sd > 0 && j === n - 1 ? TAU : 0) - (sd < 0 && j === 0 ? TAU : 0), pv = PH[j] + 0.5 * (pn - PH[j]);
            const Rv = 0.5 * (RJ[j] + RJ[nb]) * (1 - k.fl.valley), Hv = 0.5 * (HJ[j] + HJ[nb]), u0 = r(), arc = 0.7 * RJ[j] * Math.abs(pv - PH[j]), pm = 0.5 * (PH[j] + pv);
            const geo = (su, sv) => { const t = (sv + 1) / 2, sx = (su + 1) / 2, te = 1 - nc * Math.pow(sx, 1.5), tt = t * te, Hs = HJ[j] + (Hv - HJ[j]) * sx, ag = PH[j] + (pv - PH[j]) * sx, kk = Math.pow(1 - sx, 3) * Math.pow(Math.max(0, (tt - 0.7) / 0.3), 2);
              return { t, sx, te, tt, Hs, ag, rr: (RJ[j] + (Rv - RJ[j]) * sx) * Math.pow(tt, 0.7) * (1 + 0.5 * fk * kk), lift: 0.15 * fk * Hs * kk }; };
            out.push([{ kind: 'card', uvk: 'pinnacle', card: 0, eave: [u0, FA * k.fl.paint, k.fl.paint], grade: k.grade, nu: 10, nv: 20, soft: 0.1, half: 0.5 * hs, anchor: apex, lit: true, shade: (0.95 + 0.1 * r()) * (1 - 0.06 * i), rims: [0, 0, 0, 0], plain: false,
              uvAt: (su, sv) => { const g = geo(su, sv); return [u0 + g.sx * arc / (FA * k.fl.paint), clamp(0.85 * (1 - g.t), 0.003, 0.997)]; },   // (painted up from its toothed foot: open fringe at the foot, closing to the needle mat near its top, which the shell above covers)
              ref: () => [Math.cos(pm) * e1[0] + Math.sin(pm) * e2[0] + 0.3 * U[0], Math.cos(pm) * e1[1] + Math.sin(pm) * e2[1] + 0.3 * U[1], Math.cos(pm) * e1[2] + Math.sin(pm) * e2[2] + 0.3 * U[2]],
              at: (su, sv) => { const g = geo(su, sv), c = Math.cos(g.ag) * g.rr, sn = Math.sin(g.ag) * g.rr, o = onStem(top - g.Hs * g.tt + g.lift);
                return [o[0] + e1[0] * c + e2[0] * sn, o[1] + e1[1] * c + e2[1] * sn, o[2] + e1[2] * c + e2[2] * sn]; } }, M]); } } };
      // CROSSED SHEETS (`fl.cross`: how many). The old way: the pinnacle is flat sheets standing through the leader at even
      // angles, not a built cone. Each sheet is two halves either side of the leader, and each half is an eave: nothing at the
      // tip, widening to the foot along the crown's outline, and wearing the same ragged fringe as the flutes, painted in from its
      // outer edge, so its edge is that same mess. Every height is centred on the stem, so the sheets bend with it.
      const crossed = () => { const U = upAt(ht0), e1 = unit(cross(U, Math.abs(U[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), e2 = cross(U, e1), A = tree.axis[tree.axis.length - 1];
        const onStem = (dn) => dn >= 0 ? add(A, U, dn) : centre(A[1] + dn), top = (0.035 + (k.fl.crossUp || 0)) * Hh,   /* (`crossUp`: the tip stood that much higher over the wood's end, for a stem whose own grown top is thick; 0, the proto's) */ footDn = Y1 - ht0 - k.fl.crossDn * Hp, Hx = top - footDn, Wf = k.fl.crossW * Rb * prof(ht0 + footDn), ph = r() * TAU;
        const M = { dim: 1, mid: onStem(top - 0.5 * Hx), tall: 0.5 * Hx + 0.05, org: onStem(top - 0.6 * Hx) };   // (lit from a centre inside the spire: its sheets face out sideways as the crown's flanks do, not up into the light, which washed them pale)
        for (let i = 0; i < k.fl.cross; i++) { const a = ph + i * Math.PI / k.fl.cross, d = [Math.cos(a) * e1[0] + Math.sin(a) * e2[0], Math.cos(a) * e1[1] + Math.sin(a) * e2[1], Math.cos(a) * e1[2] + Math.sin(a) * e2[2]];
          for (const sd of [-1, 1]) { const u0 = r(), cw = WN ? sd * dot(d, WN.d) : 0, ww = WN ? (1 + k.wind.lee * WN.s * Math.max(0, cw)) * Math.max(0.15, 1 + k.wind.starve * WN.s * Math.min(0, cw)) : 1, wv = Math.exp(0.2 * k.fl.coarse * (2 * r() - 1)) * ww, hw = (t) => Wf * wv * Math.pow(t, 0.85);   // (t: 0 at the tip, 1 at the foot; with wind, a half is longer to the lee and shorter to the wind)
            out.push([{ kind: 'card', uvk: 'spire', card: 0, eave: [u0, FA * k.fl.paint, k.fl.paint], grade: k.grade, nu: 6, nv: 16, soft: 0.92, both: 1, half: 0.5 * Hx, anchor: onStem(top), lit: true, shade: 0.9, rims: [0, 0, 0, 0], plain: false,
              /* (laid by the eave's own measure, on the surface: see emit) */ ref: (pt) => sub(pt, M.org),
              at: (su, sv) => { const t = (sv + 1) / 2, sx = (su + 1) / 2, p = add(onStem(top - t * Hx), d, sd * sx * hw(t));
                if (!WN) return p; const b = (1 - t) * (1 - t) * Hx * WN.s; return [p[0] + WN.d[0] * k.wind.shear * b, p[1] - k.wind.flat * b, p[2] + WN.d[2] * k.wind.shear * b]; } }, M]); } } };   // (with wind: the spire bent over downwind and pressed down, the more toward its tip)
      if (Hp && tree.axis && !tree.__below) { if (k.fl.cross) crossed(); else pinnacle(); }
      // (the tip: a few short flutes hanging steeply from just over the stem's end, and a ring of longer ones under them)
      else if (k.bud && tree.axis) { const ht = tree.axis[tree.axis.length - 1][1], a0 = r() * TAU;
        for (let a = 0; a < 4; a++) one(1, ht + 0.01 * Hh, a0 + a * TAU / 4 + 0.3 * (r() - 0.5), (sp ? 0.055 : 0.11) * Hh, 3.2, 0.3, 1);
        for (let a = 0; a < 5; a++) one(0.97, ht - 0.05 * Hh, a0 + (a + 0.5) * TAU / 5, sp ? Math.max(0.06 * Hh, Rb * prof(ht - 0.05 * Hh)) : 0.15 * Hh, 2.2, 0.6, 0.95); }
      out.tiers = (k.fl.storey ? nSt : tf.length) + 1; return out; }
    if (k.aprons) { const Hh = W.height, [Uref, Lref] = k.strip, sagAt = (f) => (f < 0.5 ? k.sag[0] + (k.sag[1] - k.sag[0]) * f * 2 : k.sag[1] + (k.sag[2] - k.sag[1]) * (f * 2 - 1));
      const LA = (f) => clamp(1.1 * reachAt(f) / Math.cos(Math.max(0, sagAt(f) - 0.3 * k.lift * (1 - f))), 0.1 * Hh, Lref), tf = [];
      for (let f = 0; f < 1 && tf.length < 60; f += Math.max(0.03, 0.5 * LA(f) / k.cover / (y1 - y0)) * (1 + k.uneven * (r() - 0.5)) * (k.clump ? Math.exp(0.5 * k.clump * (2 * r() - 1)) : 1)) tf.push(f);
      const apron = (f, hb, az, wA, L, p0, dp, ring, shade, rin0) => { const cb = centre(hb), n1 = 2 + Math.floor(3 * r()), q1 = r() * TAU, n2 = 5 + Math.floor(4 * r()), q2 = r() * TAU, q3 = r() * TAU, wv = 0.07 * Hh * (ring ? 0.4 : 1) * Math.min(1, L / (0.25 * Hh)), rin = rin0 === undefined ? 0.03 : rin0, Rr = reachAt(f), drop = 0.5 * Rr;
        const M = { dim: 0.82 + 0.18 * f, mid: [cb[0], hb - 0.5 * drop, cb[2]], tall: drop + 0.05, org: [cb[0], hb - 1.5 * Rr, cb[2]] };
        // THICK, NOT A SHEET (`thick`, `layers`). A bough of needles is a body: the apron is a lit top, a dark underside set in
        // beneath it, and layers between, each wearing the fringe, so its rim is ragged at every depth and seen edge-on it is a
        // wedge, not a line. The underside is set in along the inward normal of the arc, so it stays under even where the apron
        // hangs steep; it is thickest at the middle of its length and its width and thins toward the stem, its ends and its rim.
        const NL = ring || f >= 1 ? 1 : Math.max(1, k.layers || 1),   /* (the tip's lobes hang nearly plumb from the stem's end: set in, they would pass through it) */ T0 = (k.thick || 0) * Hh * Math.min(1, L / (0.2 * Hh));
        for (let ly = 0; ly < NL; ly++) { const lay = NL > 1 ? ly / (NL - 1) : 0, under = lay > 0.99;
          out.push([{ kind: 'card', uvk: 'apron', card: 0, strip: [r(), Uref, Lref], ring, grade: k.grade, nu: ring ? 15 : Math.max(8, Math.round(wA / TAU * 24) + 1), nv: 6, soft: k.soft, half: 0.5 * L, anchor: cb, lit: true, shade: shade * (1 - 0.38 * lay), rims: [0, 0, 0, 0], plain: false,
            ref: (pt) => [pt[0] - cb[0], under ? -0.5 : 0.35 - 0.3 * lay, pt[2] - cb[2]],
            at: (su, sv) => { const t = (sv + 1) / 2, th = az + su * wA / 2, lobe = ring ? 1 : 1 - 0.96 * Math.pow(Math.abs(su), 2.6),   /* (down to almost nothing at its two ends: no straight cut edge, all of its free edge is rim) */ Lc = L * lobe * (1 + 0.16 * Math.sin(n1 * th + q1) + 0.08 * Math.sin(n2 * th + q2)) * (1 - 0.07 * lay);
              const ph = p0 + dp * t, a = Math.abs(dp) < 1e-3 ? Lc * t * Math.cos(p0) : Lc * (Math.sin(ph) - Math.sin(p0)) / dp, d = Math.abs(dp) < 1e-3 ? -Lc * t * Math.sin(p0) : Lc * (Math.cos(ph) - Math.cos(p0)) / dp;
              const tk = lay * T0 * (0.35 + 0.65 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.15 + 0.85 * t)), 0.6)) * (1 - 0.6 * su * su), ni = -Math.sin(ph) * tk, nd = -Math.cos(ph) * tk;   // (in, and down, off the arc)
              return [cb[0] + Math.cos(th) * (rin + a + ni), hb + d + nd - wv * t * Math.sin(n1 * th + q3) - (ring ? 0 : 0.25 * k.cup * Lc * su * su * t), cb[2] + Math.sin(th) * (rin + a + ni)]; } }, M]); } };
      for (const f of tf) { const h = y0 + (y1 - y0) * f, tv = k.clump ? clamp(Math.exp(1.2 * k.clump * (r() + r() + r() - 1.5)), f > 0.8 ? 1 : f < 0.2 ? 0.9 : 0.75, 1.8) : 1;
        const nA = Math.max(2, Math.round(k.aprons * tv * (0.8 + 0.4 * r())) - (f > 0.75 ? 1 : 0)), ph0 = r() * TAU;
        for (let a = 0; a < nA; a++) { const az = ph0 + (a + 0.5 * (r() - 0.5)) * TAU / nA, vv = k.clump ? vig(f, az) : 0;
          if (vv < 0 && f <= 0.8 && r() < Math.min(0.6, -vv * k.clump * 1.2) * clamp(f / 0.2, 0.25, 1)) continue;
          const hb = h + (r() - 0.5) * 0.06 * Hh * (1 - 0.5 * f), p0 = sagAt(f) + 0.2 * (r() - 0.5), dp = -k.lift * (1 - f) * (0.6 + 0.8 * r());
          const L = Math.min(Lref, 0.85 * (hb - W.foot[1]) / Math.max(0.3, Math.sin(Math.max(0.05, p0))), LA(f) * (1 + k.flag * Math.cos(az - lee)) * Math.exp(0.15 * k.clump * vv) * (1 + k.reachVar * (2 * r() - 1)));
          apron(f, hb, az, TAU / nA * (1.2 + 0.5 * r()), L, p0, dp, false, 0.9 + 0.2 * r());
          // (`under`: and beneath it, turned part of the way to its neighbour, a shorter one hanging steeper and darker: the tier has a body, not an edge)
          if (k.under) apron(f, hb - 0.035 * Hh, az + (0.35 + 0.3 * r()) * TAU / nA, TAU / nA * (0.9 + 0.4 * r()), 0.8 * L, p0 + 0.3, 0.5 * dp, false, 0.78 + 0.1 * r()); } }
      // (the tip: one closed apron hanging steeply from just over the stem's end)
      if (k.bud && tree.axis) { const ht = tree.axis[tree.axis.length - 1][1], a0 = r() * TAU; for (let a = 0; a < 5; a++) apron(1, ht + (a < 3 ? 0.03 : -0.03) * Hh, a0 + a * TAU / 3 + (a < 3 ? 0 : 1), TAU / 3 * (1.2 + 0.4 * r()), (a < 3 ? 0.17 : 0.2) * Hh, 1.3 - (a < 3 ? 0 : 0.15), 0, false, 1, a < 3 ? 0 : 0.015); }   // (the tip: three narrow lobes hanging steeply from just over the stem's end, and two longer under them)
      out.tiers = tf.length + 1; return out; }
    for (let i = 0; i < out.tiers; i++) {
      const f = k.grain ? fs[i] : clamp((i + k.uneven * (r() - 0.5)) / Math.max(1, k.n - 1), 0, 1), budAt = k.grain && k.bud && i === out.tiers - 1, h = budAt && tree.axis ? tree.axis[tree.axis.length - 1][1] + 0.02 : y0 + (y1 - y0) * f;   // (the bud sits on the very tip of the stem, over it)
      const bud = !!budAt;
      if (r() < k.miss && !bud) continue;
      const R = (bud ? 0.45 : 1) * k.wide * W.height * Math.pow(1 - k.point * f, k.shrink) * (1 + k.jitter * (2 * r() - 1)), drop = R * k.drop * (1 + k.steep * f * f);   // (steeper toward the top, so it comes to a point and not to a stack of discs)
      const c = centre(h), M = { dim: 0.82 + 0.18 * f, mid: [c[0], h - 0.5 * drop, c[2]], tall: drop + 0.05, org: [c[0], h - 1.5 * R, c[2]] };
      // FRONDS: the tier as separate drooping fronds round the trunk, each its own strip, with sky between.
      const Lg = k.grain ? lenAt(f) * (bud ? 0.7 : 1) : 0;   // (with `grain`, as many to the tier as fill a ring at six tenths of its reach `cover` times; a shingle is as wide as it is long)
      const spots = k.grain && k.clump ? [0, 1, 2].slice(0, 2 + (r() < 0.5 ? 1 : 0)).map(() => r() * TAU) : null;   // (where on this tier's ring its shingles gather)
      // (and how strong this tier is, drawn for each: some full and long, some thin and short; a gap through the whole tree reads where a ring's gap would be hidden behind the far side)
      const tv = spots ? clamp(Math.exp(0.6 * k.clump * (r() + r() + r() - 1.5) * 2), f > 0.8 ? 1 : f < 0.2 ? 0.9 : 0.75, 1.8) : 1;   // (the top is never thinned: a tree keeps its tip)
      if (k.fronds > 0) { const nF = k.grain ? bud ? 13 : k.pitch ? Math.max(3, Math.round(k.boughs * tv * (0.75 + 0.5 * r()))) : Math.max(3, Math.round(k.cover * (1 + 0.3 * k.clump) * tv * TAU * 0.6 * R / Lg * (0.8 + 0.4 * r()))) : Math.max(k.fronds < 4 ? 1 : 4, Math.round(k.fronds * (0.75 + 0.5 * r()) * (1 - k.thin * f))), ph0 = r() * TAU;
        // ONE FROND: a strip from `base` out along `out1`, `L` long and `wF` at its widest, falling `dF` by its end;
        // returns where its rib is a share `t` of the way along, so sprays can be hung off it.
        // A CARD: the frond's path, a card as wide as the painted branch is (half its length), wearing one of the
        // eight; and with `cross`, a second through it standing upright, so it has a body seen end-on.
        // A SHINGLE: a broad card hanging from the trunk, steeply down and out, cupped a little round it, wearing
        // one of sixteen hanging fans with its top at the trunk.
        // A BOUGH WITH A GESTURE (`pitch`): A LIMB, AND SHINGLES HUNG FROM IT. The limb leaves the stem at its tier's
        // pitch and turns steadily toward level along its length, an arc, drawn as thin dark wood. The shingles are not
        // bent to that arc (a card laid level is seen edge-on, and one reaching up shows its underside): they hang
        // from the limb, down and outward, to both sides of it and off its tip, facing out as they did off the stem.
        let budN = 0;   // (the tip: short shingles meeting just over the stem's end, and longer ones a little below them, turn about)
        const bough = (base, out1, L, shade) => { const side = [-out1[2], 0, out1[0]], p0 = (bud ? -1.25 : pitchAt(f)) + 0.35 * (r() - 0.5), dp = -(bud ? -0.3 : sweepAt(f)) * (0.6 + 0.8 * r()), yaw = (r() - 0.5) * 0.35;
          const o1 = unit([out1[0] + side[0] * yaw, 0, out1[2] + side[2] * yaw]), s1 = [-o1[2], 0, o1[0]], bend = (r() - 0.5) * 0.25 * L;
          // (along the arc: out and down by the integral of its heading, which turns evenly from p0 by dp; and a little sideways)
          const along = (t) => { const ph = p0 + dp * t, a = Math.abs(dp) < 1e-3 ? L * t * Math.cos(p0) : L * (Math.sin(ph) - Math.sin(p0)) / dp, d = Math.abs(dp) < 1e-3 ? -L * t * Math.sin(p0) : L * (Math.cos(ph) - Math.cos(p0)) / dp;
            return [base[0] + o1[0] * a + s1[0] * bend * t * t, base[1] + d, base[2] + o1[2] * a + s1[2] * bend * t * t]; };
          const spine = []; for (let q = 0; q <= 8; q++) spine.push(along(q / 8));
          const r0 = 0.007 + 0.022 * L, nearest = (pt) => { let b = spine[0], bd = 9; for (const q of spine) { const d = dist(q, pt); if (d < bd) { bd = d; b = q; } } return b; };
          if (k.wood) out.push([{ kind: 'limb', wood: k.wood, plain: true, nu: 6, nv: 9, soft: 0, half: r0, anchor: c, lit: false, shade: 1, rims: [0, 0, 0, 0], along: () => 0.5, ref: (pt) => { const q = nearest(pt); return [pt[0] - q[0], pt[1] - q[1] + 1e-4, pt[2] - q[2]]; },
            at: (su, sv) => { const t = (sv + 1) / 2, q = along(t), ph = p0 + dp * t, an = Math.PI * su, rr = r0 * (1 - 0.8 * t), up = [o1[0] * Math.sin(ph), Math.cos(ph), o1[2] * Math.sin(ph)];
              return [q[0] + (s1[0] * Math.cos(an) + up[0] * Math.sin(an)) * rr, q[1] + up[1] * Math.sin(an) * rr, q[2] + (s1[2] * Math.cos(an) + up[2] * Math.sin(an)) * rr]; } }, M]);
          // the hangers: more on a long limb than a short one, alternately to either side and at last off the tip,
          // all much of a size (their leaves are painted on them, so a small one would wear small leaves)
          const nH = bud ? 1 : Math.max(1, Math.round(L / (k.every * W.height) * (0.8 + 0.4 * r())));
          // (from close by the stem to the tip; every third lies forward along the line and is the bough's back, the others fall
          // to either side of it and are its flanks; each droops at least a little, even where the line itself climbs)
          for (let q = 0; q <= nH; q++) { const tip = q === nH, t = tip ? 1 : 0.1 + 0.85 * (q + 0.3 + 0.4 * r()) / nH, at = along(t), fwd = tip || q % 3 === 1, sd = fwd ? 0 : q % 3 ? 1 : -1;
            const dir = fwd ? unit([o1[0] + s1[0] * 0.3 * (r() - 0.5), 0, o1[2] + s1[2] * 0.3 * (r() - 0.5)]) : unit([o1[0] + s1[0] * sd * (0.6 + 0.7 * r()), 0, o1[2] + s1[2] * sd * (0.6 + 0.7 * r())]);
            const Ls = Math.min(0.85 * (at[1] - W.foot[1]), clamp(L * (0.6 + 0.3 * r()), k.least * (1 - 0.25 * f) * W.height, k.longest * 0.9 * W.height) * (bud ? 0.6 : 1) * (0.82 + 0.18 * (1 - t)));   // (a little smaller toward the top of the tree and the end of the bough, never by much: the leaves are painted on)
            if (Ls < 0.1 * W.height) continue;   // (no room under it: a bough that has sagged nearly to the ground carries nothing there)
            const dr = k.drape + (1 - k.drape) * f * f, sh2 = shade * (0.86 + 0.2 * t), stF = Math.max(dr, p0 + dp * t + 0.3) + 0.2 * r();   // (toward the top of the tree they hang steeper, whatever the boughs do: laid level there they make a flat head, hanging they make a point)
            // (`drape`: the least any hangs below level. `crossed`: one lying along the bough is two, rolled either way about its own length, so that seen from the side it is not an edge)
            if (fwd && k.crossed) { const tw0 = 0.5 + 0.3 * r(); hang(at, dir, Ls, sh2, stF, tw0); hang(at, dir, Ls, sh2 * 0.94, stF, -tw0); }
            else hang(at, dir, Ls, sh2, fwd ? stF : Math.min(1.0, dr + 0.3) + 0.3 * r()); } };
        const shingle = (base, out1, L, shade) => (k.pitch && bud ? (budN++ % 2 ? hang([base[0], base[1] + 0.03 * W.height, base[2]], out1, (0.17 + 0.03 * r()) * W.height, shade, 1.2 + 0.15 * r()) : hang([base[0], base[1] - 0.04 * W.height, base[2]], out1, (0.21 + 0.04 * r()) * W.height, shade, 1.0 + 0.2 * r())) : k.pitch ? bough(base, out1, L, shade) : hang(base, out1, L, shade, Math.min(bud ? 1.38 : 1.15, Math.max(k.steepS, k.grain ? Math.acos(clamp(R / L, 0, 1)) : 0) * (0.8 + 0.4 * r()))));
        const hang = (base, out1, L, shade, st, roll) => { const side = [-out1[2], 0, out1[0]], yaw = (r() - 0.5) * 0.3, dirv = unit([out1[0] * Math.cos(st) + side[0] * yaw, -Math.sin(st), out1[2] * Math.cos(st) + side[2] * yaw]), w = 0.5 * L * (0.9 + 0.25 * r()), cell = Math.floor(r() * 25), tw = roll !== undefined ? roll : (r() - 0.5) * k.turn, flip = r() < 0.5;
          // (and not a smooth shell: ruffled across its width in one to two and a half waves, deeper toward its foot, and hanging lower on one side)
          const nrm = unit([side[1] * dirv[2] - side[2] * dirv[1], side[2] * dirv[0] - side[0] * dirv[2], side[0] * dirv[1] - side[1] * dirv[0]]), fq = 1 + 1.5 * r(), rph = r() * TAU, ramp = L * (0.05 + 0.07 * r()), skew = L * 0.14 * (2 * r() - 1);   // (a little play in how steep, which way, and how turned)
          out.push([{ kind: 'card', card: cell, grid: 5, flip, grade: k.grade, nu: 9, nv: 7, soft: k.soft, half: w, anchor: c, lit: true, shade, rims: [0, 0, 0, 0], plain: false, ref: () => out1,
            at: (su, sv) => { const t = (sv + 1) / 2, x = su * w * (0.35 + 0.65 * t), bow = k.cup * L * (su * su) * t, sag = 0.08 * L * Math.sin(Math.PI * t) + skew * su * t, ru = ramp * t * Math.sin(TAU * fq * su * 0.5 + rph);
              return [base[0] + dirv[0] * L * t + side[0] * x * Math.cos(tw) - out1[0] * bow + nrm[0] * ru, base[1] + dirv[1] * L * t + x * Math.sin(tw) - sag + nrm[1] * ru, base[2] + dirv[2] * L * t + side[2] * x * Math.cos(tw) - out1[2] * bow + nrm[2] * ru]; } }, M]); };
        const card = (base, out1, L, dF, shade) => { if (k.shingle) return shingle(base, out1, L, shade); const side = [-out1[2], 0, out1[0]], curl = (r() - 0.5) * 0.25 * L, cell = Math.floor(r() * 8), w = (cell % 2 ? 0.32 : 0.24) * L * (0.85 + 0.3 * r()), tw = (r() - 0.5) * 0.4;
          const at0 = (t) => [base[0] + out1[0] * L * t + side[0] * curl * t * t, base[1] - dF * Math.pow(t, 1.5) + 0.05 * L * Math.sin(Math.PI * t), base[2] + out1[2] * L * t + side[2] * curl * t * t];
          for (let m = 0; m < (k.cross ? 2 : 1); m++) { const ax = m ? [0, 1, 0] : [side[0] * Math.cos(tw), Math.sin(tw), side[2] * Math.cos(tw)], cl = m ? (cell + 2) % 8 : cell;
            out.push([{ kind: 'card', card: cl, nu: 5, nv: 9, soft: k.soft, half: w, anchor: c, lit: true, shade: shade * (m ? 0.92 : 1), rims: [0, 0, 0, 0], plain: false, ref: () => (m ? side : UP),
              at: (su, sv) => { const t = (sv + 1) / 2, p0 = at0(t), x = su * w * (m ? 0.45 : 1); return [p0[0] + ax[0] * x, p0[1] + ax[1] * x - (m ? 0 : Math.abs(x) * k.hang), p0[2] + ax[2] * x]; } }, M]); } };
        const frond = (base, out1, L, wF, dF, layers, shade) => { if (k.cards) { card(base, out1, L, dF, shade); return (t) => base; } const side = [-out1[2], 0, out1[0]], twist = (r() - 0.5) * 0.5, curl = (r() - 0.5) * 0.25 * L, jp = r() * 100, jag = (n) => { const v = Math.sin(n * 12.9898 + jp) * 43758.5453; return v - Math.floor(v); };
          const at0 = (t) => [base[0] + out1[0] * L * t + side[0] * curl * t * t, base[1] - dF * Math.pow(t, 1.5) + 0.06 * L * Math.sin(Math.PI * t), base[2] + out1[2] * L * t + side[2] * curl * t * t];
          for (let Lf = 0; Lf < layers; Lf++) { const sh = 1 - 0.18 * Lf, up = 0.12 * dF * Lf;
            out.push([{ kind: 'frond', nu: 7, nv: k.saw ? Math.max(18, 5 * k.sawN) : 18, soft: k.soft, half: wF, anchor: c, lit: true, align: true, tip: true, shade, rims: [1, 1, 0, 1], plain: false,
              along: (su, sv) => (sv + 1) / 2, ref: () => UP,
              at: (su, sv) => { const t = (sv + 1) / 2, p0 = at0(t * sh), w = sh * wF * Math.pow(Math.sin(Math.PI * Math.min(0.97, 0.12 + 0.88 * Math.pow(t, k.flare))), 0.55) * (1 - 0.25 * t) * (1 - k.saw * ((k.sawN * t + (su > 0 ? 0.5 : 0)) % 1) * (0.35 + 0.65 * jag(Math.floor(k.sawN * t + (su > 0 ? 0.5 : 0)) + (su > 0 ? 50 : 0))) * Math.min(1, 2 * t)), x = su * w;   // (`saw`: the edge cut back in teeth, `sawN` to a side)
                return [p0[0] + side[0] * x * Math.cos(twist), p0[1] + up - Math.abs(x) * k.hang + x * Math.sin(twist), p0[2] + side[2] * x * Math.cos(twist)]; } }, M]); }
          return at0; };
        for (let a = 0; a < nF; a++) { if (r() < k.miss * 0.6 || (k.lee && r() < k.lee * f * 0.6 * (1 + Math.cos(ph0 + a * TAU / nF - lee)))) continue;
          let az = ph0 + (a + 0.6 * (r() - 0.5)) * TAU / nF;
          if (spots) { let near = 9; for (const sp of spots) { const da = Math.atan2(Math.sin(sp - az), Math.cos(sp - az)); if (Math.abs(da) < Math.abs(near)) near = da; } az += Math.min(0.8, 0.5 * k.clump) * near; }
          const vv = spots ? vig(f, az) : 0; if (spots && vv < 0 && f <= 0.8 && r() < Math.min(0.75, -vv * k.clump * 1.4) * clamp(f / 0.2, 0.25, 1)) continue;   // (a hollow thins, it does not clear; and least at the foot of the crown, which is its fullest part)
          const out1 = [Math.cos(az), 0, Math.sin(az)], side = [-out1[2], 0, out1[0]];
          const L = Math.min(k.grain ? Math.min(0.85 * (h - W.foot[1]), k.longest * W.height) : 9, k.grain && k.pitch ? 1.25 * Lg : 9,   /* (no bough far out beyond its tier: its last shingles would hang in the air by themselves) */ (k.grain ? Lg : R) * (1 + k.flag * Math.cos(az - lee)) * (spots ? Math.pow(tv, 0.2) * Math.exp(0.15 * k.clump * vv) : 1) * Math.exp((2 * r() - 1) * Math.log(1 + k.reachVar)) * (1 + 0.15 * k.jitter * (2 * r() - 1))), rin = 0.03 + k.inner * L * 0.4, dF = drop * (0.7 + 0.6 * r()), sh0 = 0.9 + 0.2 * r();
          // SPRAYS: a frond is a rib carrying smaller drooping sprays off both sides, which is what gives it a
          // feathered edge and depth; without them it is a paddle. The rib itself is then narrower.
          const nS = k.sprays > 0 ? Math.round(k.sprays * (0.7 + 0.6 * r())) : 0, wMain = k.frond * L * (0.8 + 0.4 * r()) * (nS ? k.ribShare : 1);
          const hb = k.pitch && !bud ? h + (r() - 0.5) * 0.045 * W.height * (1 - 0.6 * f) : h, cb = k.pitch && !bud ? centre(hb) : c;   // (a whorl's limbs do not all leave at one height)
          const rib = frond([cb[0] + out1[0] * rin, hb, cb[2] + out1[2] * rin], out1, L, wMain, dF, k.frondLayers || 1, sh0);
          for (let q = 0; q < nS; q++) { const t0 = 0.22 + 0.7 * (q + 0.5 * r()) / nS, sd = q % 2 ? 1 : -1, b = rib(t0), sw = 0.55 + 0.35 * r();
            const o2 = unit([out1[0] + side[0] * sd * sw, -0.35 - 0.3 * r(), out1[2] + side[2] * sd * sw]), Ls = L * k.sprayLen * (1.1 - 0.6 * t0) * (0.75 + 0.5 * r());
            const o2h = unit([o2[0], 0, o2[2]]); frond(b, o2h, Ls, k.frond * Ls * 0.9, Ls * (0.45 + 0.3 * r()), 1, sh0 * (0.88 + 0.12 * t0)); } }
        continue; }
      // a whole ring, or BROKEN: a few arcs, each its own reach and droop, the windward side thinning with height
      const full = k.fill >= 1, nA = full ? 1 : Math.max(1, Math.round(k.clumps * (0.6 + 0.8 * r()))), share = full ? 1 : clamp(k.fill * (1 - 0.6 * k.lee * f) * (0.7 + 0.6 * r()), 0.08, 1);
      // (following the wood: the thin places near this height, out from the trunk, give where clumps are and how far they reach)
      const ends = full || !k.follow ? [] : W.thin.filter((t) => Math.abs(t.p[1] - h) < 0.5 * (y1 - y0) / Math.max(1, k.n - 1) + 0.03 && flat(t.p, c) > 0.25 * R);
      for (let a = 0; a < nA; a++) {
        const end = ends.length ? ends[Math.floor(r() * ends.length)] : null, width = full ? TAU : TAU * share / nA * (0.5 + r());
        const mid0 = end ? Math.atan2(end.p[2] - c[2], end.p[0] - c[0]) : full || !(r() < k.lee * (0.3 + f)) ? r() * TAU : lee + (r() - 0.5) * 1.4;
        const Ra = full ? R : end ? Math.max(0.6 * R, 1.08 * flat(end.p, c)) : R * (0.7 + 0.5 * r()), dA = full ? drop : drop * (0.75 + 0.6 * r());
        const rin0 = full ? 0.02 : 0.02 + k.inner * Ra * (0.7 + 0.6 * r());
        for (let L = 0; L < (full ? 1 : k.layers); L++) {
          const RL = Ra * (1 - 0.16 * L), rin = Math.min(rin0 + 0.1 * Ra * L, 0.8 * RL), wL = width * (1 - 0.15 * L), mL = mid0 + (r() - 0.5) * 0.25 * width, hL = h + 0.18 * dA * L;
          const ph = r() * TAU, ph2 = r() * TAU, lobes = 7 + Math.floor(r() * 5), tilt = k.tilt * (2 * r() - 1), tdir = r() * TAU;
          out.push([{ kind: 'skirt', nu: full ? k.facets : Math.max(6, Math.round(k.facets * wL / TAU) + 3), nv: full ? 0 : 16, soft: k.soft, half: RL, anchor: c, lit: true,
            turned: true, closed: full, pole: 0, poleAt: rin, rims: full ? [0, 0, 0, 1] : [1, 1, rin > 0.05 ? 1 : 0, 1], plain: false,
            ref: (P) => [P[0] - c[0], RL, P[2] - c[2]],
            at: (su, sv) => { const t = (sv + 1) / 2, an = mL + su * wL / 2, rr = (rin + (RL - rin) * t) * (1 + k.scallop * Math.cos(lobes * an + ph) * t * t);
              return [c[0] + Math.cos(an) * rr, hL - dA * Math.pow(t, 1.4) + k.wave * RL * Math.sin(3 * an + ph2) * t * t + tilt * rr * Math.cos(an - tdir), c[2] + Math.sin(an) * rr]; } }, M]);
        }
      }
    }
    return out;
  }

  function build(tree, opt) {
    const o = settle(opt), r = rng(o.seed * 7919 + 13), W = read(tree, o);
    { const m = o.tone.vary * r(); Z0.tint = o.tone.tint.map((v, i) => v + (o.tone.alt[i] - v) * m); }
    // EVERY SIZE IS DRAWN HERE: evenly in ratio between two bounds, as often halved as doubled. `uneven`
    // opens the bounds or shuts them; what is convex is drawn through bounds narrowed again by `convex`.
    const pull = (lo, hi, k) => Math.pow(lo * Math.pow(hi / lo, r()), k), draw = { any: (lo, hi) => pull(lo, hi, o.size.uneven), convex: (lo, hi) => pull(lo, hi, o.size.uneven * o.size.convex) };
    // two meshes: what wears the sheet of leaves, and what is too fine to and is toned as one thing instead
    const fresh = () => ({ pos: [], nrm: [], uv: [], rim: [], tin: [], bir: [], piv: [], axs: [], idx: [] }), G = Object.assign(fresh(), { lie: {} }), Gp = fresh(), Gc = Object.assign(fresh(), { uvm: {} }), halves = []; let masses = [], seats = [];
    let tiersMade = 0;
    if (!o.leafless && o.body === 'skirts') { const sk = skirts(tree, W, o, r); tiersMade = sk.tiers; for (const [pc, M] of sk) { if (!pc.wood) halves.push(pc.half); emit(pc.card !== undefined ? Gc : pc.plain ? Gp : G, pc, M, W, o, r); } }
    else if (!o.leafless) { seats = seat(W, o); masses = fan(size(seats, W, o, draw), W, o, r, draw);
      for (const M of masses) for (const pc of pieces(M, W, o, r, draw)) { halves.push(pc.half); pc.plain = !!pc.along && pc.half < o.sheet.fine * o.sheet.leaf; emit(pc.plain ? Gp : G, pc, M, W, o, r); } }
    const ms = masses.filter((m) => m.step === 0).map((m) => m.size).sort((a, b) => a - b); halves.sort((a, b) => a - b);
    const f2 = (v) => +v.toFixed(3), mid = quant(halves, 0.5);
    // by kind of piece, weighed by area: [a leaf's pull out of shape at the middle, at the ninetieth part; its size at the middle]
    const lie = {}; for (const kind of Object.keys(G.lie)) { const T = G.lie[kind], all = T.reduce((a, t) => a + t[2], 0), at = (col, f) => { const srt = T.slice().sort((x, y) => x[col] - y[col]); let acc = 0; for (const t of srt) { acc += t[2]; if (acc >= f * all) return t[col]; } return 0; };
      lie[kind] = [+at(0, 0.5).toFixed(2), +at(0, 0.9).toFixed(2), +at(1, 0.5).toFixed(2)]; }
    // (the painting's lie on the cards, by kind of piece, weighed by area: stretch and shear at the middle and the ninetieth part,
    // pixels per world unit at the tenth part, middle and ninetieth, along across and up at the middle, and the share of area clamped)
    const uvstat = {}; for (const kind of Object.keys(Gc.uvm)) { const T = Gc.uvm[kind], all = T.reduce((a, t) => a + t[5], 0) || 1, at = (col, f) => { const srt = T.slice().sort((x, y) => x[col] - y[col]); let acc = 0; for (const t of srt) { acc += t[5]; if (acc >= f * all) return t[col]; } return 0; };
      const r2 = (v) => +v.toFixed(2), r0 = (v) => Math.round(v);
      uvstat[kind] = { n: T.length, stretch: [r2(at(0, 0.5)), r2(at(0, 0.9))], shear: [r0(at(1, 0.5)), r0(at(1, 0.9))], px: [r0(at(2, 0.1)), r0(at(2, 0.5)), r0(at(2, 0.9))], pxU: r0(at(3, 0.5)), pxV: r0(at(4, 0.5)), clamped: r2(T.reduce((a, t) => a + t[5] * t[6], 0) / all) }; }
    const typed = (g) => ({ pos: new Float32Array(g.pos), nrm: new Float32Array(g.nrm), uv: new Float32Array(g.uv), rim: new Float32Array(g.rim), tin: new Float32Array(g.tin),
      bir: new Float32Array(g.bir), piv: new Float32Array(g.piv), axs: new Float32Array(g.axs), idx: new Uint32Array(g.idx) });
    return { settings: o, mesh: typed(G), plain: typed(Gp), cards: typed(Gc), uvstat,
      // the spread of sizes, every time: masses least / middle / most, and pieces middle / ninetieth / most
      stat: { sheet: lie, seats: seats.length, masses: ms.length, lesser: masses.length - ms.length, pieces: halves.length, vertices: (G.pos.length + Gp.pos.length) / 3,
        mass: [f2(ms[0] || 0), f2(quant(ms, 0.5)), f2(ms[ms.length - 1] || 0)], piece: [f2(mid), f2(quant(halves, 0.9)), f2(halves[halves.length - 1] || 0)],
        spread: mid ? f2((halves[halves.length - 1] || 0) / mid) : 0, tiers: tiersMade } };
  }

  root.Canopy = { build, front, DEFAULTS, CUTS };
})(typeof window !== 'undefined' ? window : globalThis);
