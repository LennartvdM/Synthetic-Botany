// SEDIMENT. What comes off a cliff and gathers on it, as a deposit: first where it lies and how deep, then its
// surface. (It takes the place of the loose stones of debris.js, which lay on the rock like garnish: each one a
// separate thing with no weight, balancing in stacks. Here nothing balances. The deposit is a filled body of ground
// that has settled, and what is drawn of it is its surface, broken into facets the way the cliff's face is.)
//
//   WHERE IT COMES FROM. Off the standing rock, anywhere the bare face is too steep to hold it (steeper than `rest`)
//     and the weather can get at it (from there the way is clear straight out to the front, or straight up, or between
//     the two). Every such place alike. `amount` of it comes off in all.
//   WHERE IT SETTLES. Each little of it drops to whatever is under it, the ground, rock, or what has already settled,
//     and goes on to the side for as long as the surface beside it lies lower than `rest` allows. So it fills from the
//     bottom: a crack is filled before anything lies beside it, a shelf carries a bank against its back wall, and no
//     surface of it stands steeper than `rest`. What a place cannot hold runs over to the next place down.
//     (Kept as depths over a level grid, `grid` wide; under an overhang a square has more than one floor, each with
//     its own depth. A square is open at a height if it is open there at its middle or `wide` of the way out to any
//     corner, so a cleft narrower than a square is still a way down and not a row of pits. `unit`: how much depth
//     one little adds.)
//   WHAT IS DRAWN OF IT: ONE BODY, AND THE LARGE PIECES IN IT. Debris comes in every size, so most of it is too fine
//     to be a thing of its own. (Dividing the deposit into separate stones was tried first, then a skin of facets
//     over it; both read as pebbles. They are kept as `stones: true` and `skin: true`, described at the end.)
//     - THE BODY. The settled top of the deposit, as one surface: a point over every square that holds any, evened
//       out with what is beside it (`even`). Over bare rock at the same level it thins to nothing, and where it is
//       thinner than `thin` it is drawn lower, down to `edge` under the rock where there is none, so its border is
//       where it comes out of the rock and not the border of the squares. Against rock that stands higher it runs
//       level into it. Beside a drop there is none: it has gone over. Shaded smooth (`soft`), a little lighter than
//       the rock (`mtone`).
//     - THE PIECES, many small and few large (`pieces`, `grade`). Only the largest `keep` of them by number are
//       made; the rest are part of the soft body. They are set one after another, each where no slab lies over the
//       surface yet, until `cover` of what shows of the deposit lies under one, or `misses` in a row found no
//       place. One that would hide less bare surface than `gain` of its own breadth is not made: it would be
//       mostly in the rock or over others. (With `keep: 1`, one smaller than
//       `shard` is under the surface and only raises it, by `lump` of its size.) Each is a block of its
//       own: six sides, each leaning off square by up to `block`, then `clip` of its eight edges that are not
//       underneath cut back across the corner by `chamfer` (and `facets` less six corners knocked off at random,
//       none as set; `block: false`: the room of one centre among `facets` others about it, which gives plates
//       and blades);
//       a little longer (`long`) than broad (`broad`) than thick (`thick`), each its own proportions. Thin flat
//       pieces were tried first: stuck in the body at a slant they stand up as blades and the deposit is all
//       edges. Set where the deposit is at least `hold` of its thickness deep,
//       lying in the surface at a slant (`tilt`, `roll`), its middle between a little over the surface and a
//       little under it (`sunk`), and not out over a drop. Slabs go through each other, through the body and into
//       the rock under it freely: the body is what they are stuck in, and it takes up whatever does not fit.
//       (`clear`, if set, keeps them apart as before.)
//     - NOTHING FACES DOWN (`cap`, as set). A deposit has no need of undersides. A block is a cap: a top, `sides`
//       sides sloping in from upright by `lean` (which is what clips its edges; `clip` cuts corners as well, none
//       as set), `reach` of its size out from its middle, and no underside: it goes `root` of its thickness into
//       the body. A side that would lean out over the surface is stood upright, and the surface a cap is set to
//       is taken no steeper than `rest`. About ten triangles a block. (`cap: false`: the boxes before, tilted,
//       with undersides.) With caps the soft surface can be left out altogether (`body: false`): each cap then
//       goes down to the rock under the deposit. Or only its border ring (`rim: false`).
//     - KEPT LIGHT. The body is mostly under the blocks, so it is made coarse: the squares are `grid` 0.18 wide
//       (they were 0.06), for the settling and the surface alike. And what cannot be seen is not made (`cull`): a
//       triangle of the surface with all three corners inside one block, and a side of a block that lies wholly
//       under the surface or in the rock.
//     - AS A FOAM (as set: `foam: true`, `body: false`; the blocks over a soft surface before it are `foam: false, body: true, classes: null`). The top of the deposit is itself the rocks: no soft surface, and the
//       pieces are not blocks set down apart but the rooms of centres set over the settled surface, each cut against
//       those beside it. A centre is no nearer another than `pack` of the mean of their two sizes. Each piece has a
//       top of its own, `lift` of its size over the surface and tipped; toward each centre beside it a side that
//       starts `groove` under the surface (over it, if less than nothing) on the line between them, leaning in by `flank`; so two
//       pieces meet in a cleft, not a gap. Where the seam lies between two is such that three pieces' seams meet in one
//       point (`share: 'power'`; `'ratio'` was first, and left openings). Where no neighbour is in a direction, a side `alone` of its size
//       away. A piece goes only `keel` of its size under the surface (its sides lean, so further down it would spread and
//       come out of the deposit's side as a blade). Nothing faces down, nothing is settled or stacked: where the pieces are is where the deposit settled.
//       `keep` sets how small the pieces go, and with it the cost: about fourteen triangles a piece.
//       SIZES IN CLASSES (`classes: [[size, share], ...]`, largest first): each size is set until its share of what
//       shows lies under it, then the next; `jitter` (in doublings, either way) spreads each class. With no classes
//       the sizes come off the one curve (`pieces`, `keep`) in no order, and a large one set late finds no room.
//       A FEW TALLER (`tall` of the pieces, their tops `tallBy` of their size up, sides steeper, `tallFlank`).
//   LOOKING. The pile on the ground is not drawn unless asked (`floor`, or `sedimentFloor` on a scene), so that what
//     has gathered on the rock is easy to see. With it goes what lies on rock lower than the top of that pile within
//     `near` of it: a foot of rock the pile has buried. That is a way of looking: it all settled the same.
//   AS A SKIN (`skin: true`, set aside: close up it read as packed pebbles). Only the surface of the deposit is
//     made, as the border between two sets of centres, the way the cliff hugs its fold layer:
//     - one layer of centres just under the settled surface, many small and few large (`size`, `alpha`, `fill`,
//       `apart`), largest first, each `depth` of its size under the surface, and a large one only where the deposit
//       is deep enough for it (`fit`);
//     - over each of them `caps` centres in the air, as far over the surface as it is under, spread about it
//       (`spread`). `caps: 1` puts one straight over it and its top is a single flat plate.
//     Every centre takes the room nearer to it than to any other. The room of the centres underneath, where it
//     faces the air, is the skin: each piece shows a faceted cap, and where two pieces meet there is a crease, not
//     a gap. `rise` and `lift` set how far a piece sits over the settled surface and how much that differs from
//     piece to piece. Where the ground falls away beside a piece, a centre is put in that air (`guard`), so the skin
//     ends at the edge. Deposit thinner than `thin` gets no skin. All one tone (`tone`), barely varied (`vary`).
//     A piece with no other piece against it is left out (`strays`).
//   AS SEPARATE STONES (`stones: true`, rejected). Centres through the whole deposit and the air over it, each only
//     where its piece lies wholly in or wholly out (`fit`); the pieces in the deposit are stones, flatter than wide
//     (`flat`), cut off flat at the rock (`sink`), with wedges opened between them (`gape`, `bite`).
// Works on a cliff built `under` a fold layer (there the rock's own measure is the world's).
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const G = node ? require('./geology.js') : root.Geology;
  const { rng } = G, rad = Math.PI / 180, PI = Math.PI;
  const DEF = { amount: 12, rest: 38, grid: 0.18, wide: 0.7, unit: 0.02, near: 0.3, parcel: 4, moves: 600, size: [0.03, 0.22], alpha: 2.2, fill: 0.9, apart: 0.8, fit: 0.7, flat: 0.6, grain: 'flat', air: 1.5, box: 2, sink: 0.15, gape: 22, bite: [0.35, 0.8], strays: false, floor: false, stones: false, skin: false, pieces: [0.06, 0.7], grade: 1, shard: 0.07, keep: 0.1, cover: 0.9, gain: 0.3, misses: 20, hold: 0.3, clear: 0, lump: 0.8, long: [1, 1.4], thick: [0.6, 0.9], broad: [0.75, 1.1], tilt: 20, roll: 15, sunk: [-0.2, 0.4], block: 0.35, facets: 6, clip: 0, chamfer: [0.1, 0.3], cull: true, rim: true, body: false, soil: null, bvar: [0.94, 1.1], top: 0, foot: 0, footAt: 0.2, seam: 0, seamAt: 0.15, grainOn: 'all', cap: true, sides: [4, 5], lean: [8, 45], reach: [0.45, 0.65], root: 0.8, foam: true, pack: 0.75, groove: -0.08, lift: [0.1, 0.25], out: 1, alone: 0.75, flank: [20, 45], share: 'power', keel: 0.3, classes: [[0.5, 0.35], [0.3, 0.35], [0.17, 0.3]], jitter: 0, tall: 0.15, tallBy: [0.45, 0.7], tallFlank: [8, 20], crack: 0, crackTip: [0, 90], crackUp: [0.35, 0.65], crackSlip: [0.14, 0.22], crackSkew: 30, crackThin: 0.12, crackScale: [0.95, 1.05], crackOff: 0.15, crackMark: false, even: 2, lip: 0.12, edge: 0.03, soft: true, mtone: 1.08, thin: 0.06, rough: 0, rise: 0.1, skinLift: 0.15, depth: 0.4, caps: 7, spread: 1, guard: 1.3, tone: 1, vary: 0.02 };
  const k3 = Math.sqrt(1 / 3), DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [k3, k3, k3], [k3, k3, -k3], [k3, -k3, k3], [k3, -k3, -k3], [-k3, k3, k3], [-k3, k3, -k3], [-k3, -k3, k3], [-k3, -k3, -k3]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  // a solid's faces with their areas and outward normals
  const finish = (raw) => { let c = [0, 0, 0], m = 0; for (const g of raw) for (const p of g.pts) { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; m++; } c = c.map((v) => v / m); const faces = [];
    for (const g of raw) { const p = g.pts; let n = [0, 0, 0]; for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length]; n[0] += (u[1] - v[1]) * (u[2] + v[2]); n[1] += (u[2] - v[2]) * (u[0] + v[0]); n[2] += (u[0] - v[0]) * (u[1] + v[1]); }
      const l = Math.hypot(n[0], n[1], n[2]); if (l < 2e-9) continue; n = n.map((v) => v / l); let pts = p; if (dot(n, sub(p[0], c)) < 0) { n = n.map((v) => -v); pts = p.slice().reverse(); } faces.push({ pts, nb: g.nb, n, area: l / 2 }); } return { faces, c }; };

  function Build(B, spec, seed) { const P = Object.assign({}, DEF, spec || {}), q = rng(seed * 577 + 13), M = B.P, W = M.W, cut = (node ? require('./mass.js') : root.Mass).cut;
    const t0 = Date.now(), tanR = Math.tan(P.rest * rad), cosR = Math.cos(P.rest * rad), d = P.grid, rmax = P.size[1], ground = (z) => (z < M.hill ? M.H : 0);
    // the standing rock, each body as its walls, looked up through a coarse grid
    const rocks = B.live.filter((b) => !b.fell).map((b) => { const pl = []; let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const g of b.faces) { pl.push(g.n[0], g.n[1], g.n[2], g.n[0] * g.pts[0][0] + g.n[1] * g.pts[0][1] + g.n[2] * g.pts[0][2]); for (const p of g.pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; } } return { pl, lo, hi }; });
    const gh = 0.5, rm = 0.8, g0 = [0, 1, 2].map((i) => Math.min(...rocks.map((r) => r.lo[i])) - rm - gh), gn = [0, 1, 2].map((i) => Math.ceil((Math.max(...rocks.map((r) => r.hi[i])) + rm + gh - g0[i]) / gh) + 1), bins = new Map(), cell = (i, j, k) => (k * gn[1] + j) * gn[0] + i;
    for (const r of rocks) { const a = [0, 1, 2].map((i) => Math.floor((r.lo[i] - rm - g0[i]) / gh)), b = [0, 1, 2].map((i) => Math.floor((r.hi[i] + rm - g0[i]) / gh)); for (let i = a[0]; i <= b[0]; i++) for (let j = a[1]; j <= b[1]; j++) for (let k = a[2]; k <= b[2]; k++) { const c = cell(i, j, k); if (!bins.has(c)) bins.set(c, []); bins.get(c).push(r); } }
    const nearRocks = (x, y, z) => { const i = Math.floor((x - g0[0]) / gh), j = Math.floor((y - g0[1]) / gh), k = Math.floor((z - g0[2]) / gh); if (i < 0 || j < 0 || k < 0 || i >= gn[0] || j >= gn[1] || k >= gn[2]) return null; return bins.get(cell(i, j, k)) || null; };
    const inRock = (x, y, z) => { const L = nearRocks(x, y, z); if (!L) return false; for (const o of L) { if (x < o.lo[0] || x > o.hi[0] || y < o.lo[1] || y > o.hi[1] || z < o.lo[2] || z > o.hi[2]) continue; const pl = o.pl; let out = false; for (let i = 0; i < pl.length; i += 4) if (pl[i] * x + pl[i + 1] * y + pl[i + 2] * z > pl[i + 3]) { out = true; break; } if (!out) return true; } return false; };
    // can the weather get at a place: a clear way out to the front, or up, or between the two
    const top = Math.max(...rocks.map((r) => r.hi[1])), fro = Math.max(...rocks.map((r) => r.hi[2])), ways = [[0, 1], [1, 0], [0.7071, 0.7071]];
    const bare = (x, y, z) => { for (const [dy, dz] of ways) { let ok = true; for (let t = 0.15; ok; t += 0.15) { const yy = y + dy * t, zz = z + dz * t; if (yy > top || zz > fro) break; if (inRock(x, yy, zz) || (zz < M.hill && yy < M.H)) ok = false; } if (ok) return true; } return false; };

    // THE FLOORS. Over every square of a level grid, what is rock and what is open, going up: each open stretch has a
    // floor `F` (the top of the rock or ground under it) and a roof `C` (the underside of the rock over it, if any).
    const zA = M.hill - 1.5, zB = fro + 2.5, nx = Math.ceil(2 * W / d), nz = Math.ceil((zB - zA) / d), clr = 2 * P.unit, cs = new Int32Array(nx * nz + 1), Fa = [], Ca = [], La = [], sc = [];
    { const bw = 0.5, bx = Math.ceil(2 * W / bw) + 1, bz = Math.ceil((zB - zA) / bw) + 1, b2 = new Array(bx * bz); for (const r of rocks) for (let i = Math.max(0, Math.floor((r.lo[0] + W) / bw)); i <= Math.min(bx - 1, Math.floor((r.hi[0] + W) / bw)); i++) for (let k = Math.max(0, Math.floor((r.lo[2] - zA) / bw)); k <= Math.min(bz - 1, Math.floor((r.hi[2] - zA) / bw)); k++) (b2[k * bx + i] || (b2[k * bx + i] = [])).push(r);
      const upright = (x, z, gr) => { const iv = [[-1e9, gr]]; for (const o of b2[Math.min(bz - 1, Math.max(0, Math.floor((z - zA) / bw))) * bx + Math.min(bx - 1, Math.max(0, Math.floor((x + W) / bw)))] || []) { if (x < o.lo[0] || x > o.hi[0] || z < o.lo[2] || z > o.hi[2]) continue; const pl = o.pl; let a = -1e9, b = 1e9, ok = true; for (let j = 0; j < pl.length && ok; j += 4) { const e = pl[j + 3] - pl[j] * x - pl[j + 2] * z, ny = pl[j + 1]; if (Math.abs(ny) < 1e-9) { if (e < 0) ok = false; } else if (ny > 0) b = Math.min(b, e / ny); else a = Math.max(a, e / ny); } if (ok && b > a + 1e-6) iv.push([a, b]); }
        iv.sort((p, r) => p[0] - r[0]); const L = []; let cur = iv[0].slice(); for (let j = 1; j < iv.length; j++) { if (iv[j][0] <= cur[1] + clr) cur[1] = Math.max(cur[1], iv[j][1]); else { L.push(cur); cur = iv[j].slice(); } } L.push(cur); return L; };
      const both = (A, Bv) => { const L = []; let a = 0, b = 0; while (a < A.length && b < Bv.length) { const l = Math.max(A[a][0], Bv[b][0]), h = Math.min(A[a][1], Bv[b][1]); if (h > l + 1e-6) L.push([l, h]); if (A[a][1] < Bv[b][1]) a++; else b++; } return L; };
      for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { const x = -W + (i + 0.5) * d, z = zA + (k + 0.5) * d, gr = ground(z), e = P.wide * d / 2; let L = upright(x, z, gr); if (e > 0) for (const [a, b] of [[-e, -e], [e, -e], [-e, e], [e, e]]) L = both(L, upright(x + a, z + b, gr));
        for (let j = 0; j < L.length; j++) { Fa.push(L[j][1]); Ca.push(j + 1 < L.length ? L[j + 1][0] : 1e9); La.push(j === 0 && L[0][1] <= gr + 1e-6 ? 1 : 0); sc.push(k * nx + i); } cs[k * nx + i + 1] = Fa.length; } }
    const F = Float64Array.from(Fa), C = Float64Array.from(Ca), FL = Uint8Array.from(La), H = new Float64Array(F.length), NS = F.length;
    const siteOf = (c, y) => { let t = cs[c]; const te = cs[c + 1] - 1; while (t < te && y >= C[t]) t++; return t; };   // the open stretch a height belongs to (with the rock under it)

    // SETTLING. A little at a time: onto the floor under where it came off, then on to whichever side lies lowest, for as long as that is lower than `rest` allows.
    const NB = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]], ND = [d, d, d, d, d * Math.SQRT2, d * Math.SQRT2, d * Math.SQRT2, d * Math.SQRT2], un = P.unit;
    const stat = { came: 0, onRock: 0, onFloor: 0, noRoom: 0, shutIn: 0 }; let gone = 0;
    const settle = (i, k, s) => { for (let m = 0; m < P.moves; m++) { const si = F[s] + H[s], o = (q() * 8) | 0; let best = -2, bs = tanR, bi = 0, bk = 0;
        for (let e = 0; e < 8; e++) { const a = (e + o) & 7, i2 = i + NB[a][0], k2 = k + NB[a][1]; if (i2 < 0 || i2 >= nx) continue;
          if (k2 < 0 || k2 >= nz) { const sl = (si - (k2 < 0 ? M.H : 0)) / ND[a]; if (sl > bs) { bs = sl; best = -1; } continue; }   // off the edge of what is kept: the ground goes on there
          const t = siteOf(k2 * nx + i2, si + 0.5 * un), st = F[t] + H[t]; if (C[t] - Math.max(si, st) < un) continue; const sl = (si - st) / ND[a]; if (sl > bs) { bs = sl; best = t; bi = i2; bk = k2; } }
        if (best === -1) { gone++; return; } if (best === -2) { if (C[s] - si >= un) H[s] += un; else stat.noRoom++; return; } s = best; i = bi; k = bk; }
      if (C[s] - F[s] - H[s] >= un) H[s] += un; };
    // the bare faces too steep to hold anything, by area
    const src = [], cum = []; let area = 0; for (const { g } of B.shown) { if (!g.open || g.nb === -3 || g.nb === -4 || g.n[1] >= cosR) continue; area += g.area; src.push(g); cum.push(area); }
    const parcels = Math.round(P.amount / (d * d * un * P.parcel));
    for (let s = 0, tries = 0; s < parcels && tries < 8 * parcels && src.length; tries++) { let lo = 0, hi = src.length - 1; const t = q() * area; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < t) lo = m + 1; else hi = m; } const g = src[lo], pts = g.pts;
      let x, y, z; { const tr = []; let ta = 0; for (let i = 1; i < pts.length - 1; i++) { const A = pts[0], Bp = pts[i], Cp = pts[i + 1], e1 = sub(Bp, A), e2 = sub(Cp, A); ta += Math.hypot(e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]); tr.push(ta); }
        const tt = q() * ta; let i = 0; while (tr[i] < tt) i++; let c1 = q(), c2 = q(); if (c1 + c2 > 1) { c1 = 1 - c1; c2 = 1 - c2; } const A = pts[0], Bp = pts[i + 1], Cp = pts[i + 2]; x = A[0] + c1 * (Bp[0] - A[0]) + c2 * (Cp[0] - A[0]); y = A[1] + c1 * (Bp[1] - A[1]) + c2 * (Cp[1] - A[1]); z = A[2] + c1 * (Bp[2] - A[2]) + c2 * (Cp[2] - A[2]); }
      let ok = false, ci = 0, ck = 0, st = 0; for (let k = 1; k <= 4 && !ok; k++) { const e = d * k, px = x + g.n[0] * e, py = y + g.n[1] * e, pz = z + g.n[2] * e; ci = Math.floor((px + W) / d); ck = Math.floor((pz - zA) / d); if (ci < 0 || ci >= nx || ck < 0 || ck >= nz || inRock(px, py, pz)) continue; st = siteOf(ck * nx + ci, py); if (py < F[st] + H[st]) continue; x = px; y = py; z = pz; ok = true; }
      if (!ok) { stat.noRoom++; continue; } if (!bare(x, y, z)) { stat.shutIn++; continue; } s++; stat.came++; for (let u = 0; u < P.parcel; u++) settle(ci, ck, st); }
    { let vr = 0, vf = 0; for (let s = 0; s < NS; s++) if (FL[s]) vf += H[s]; else vr += H[s]; stat.onRock = +(vr * d * d).toFixed(2); stat.onFloor = +((vf + gone * un) * d * d).toFixed(2); stat.came = +(stat.came * P.parcel * un * d * d).toFixed(2); stat.steep = +area.toFixed(1); }
    // THE FLOOR'S PILE: what settled on the ground, and with it what settled on rock that lies lower than the top of the pile on the ground within `near` of it (a foot of rock the pile has buried).
    const PF = new Uint8Array(NS); { const nc = Math.ceil(P.near / d), top = new Float64Array(nx * nz).fill(-1e9); for (let s = 0; s < NS; s++) if (FL[s] && H[s] >= un) { PF[s] = 1; const c = sc[s], i = c % nx, k = (c - i) / nx, tp = F[s] + H[s]; for (let a = -nc; a <= nc; a++) for (let b = -nc; b <= nc; b++) { const i2 = i + a, k2 = k + b; if (i2 < 0 || i2 >= nx || k2 < 0 || k2 >= nz || a * a + b * b > nc * nc) continue; if (tp > top[k2 * nx + i2]) top[k2 * nx + i2] = tp; } }
      for (let s = 0; s < NS; s++) if (!FL[s] && H[s] >= un && F[s] < top[sc[s]] && s === cs[sc[s]]) PF[s] = 1; }
    const tSettle = Date.now() - t0;

    // THE MASS (unless `stones` or `skin`). The deposit as one body: its settled top drawn as a single soft surface, and
    // the pieces in it by size. A piece smaller than `shard` is under the surface and only raises it (`lump`); a larger
    // one is a slab of its own, lying in the surface at a slant, part of it out.
    if (!P.stones && !P.skin) { const hm = Math.max(un, P.thin), inD = new Uint8Array(NS), top = new Float64Array(NS), sitesD = [];
      for (let s = 0; s < NS; s++) { top[s] = F[s] + H[s]; if (H[s] >= un && (P.floor || !PF[s])) { inD[s] = 1; sitesD.push(s); } }
      const hid = (t) => PF[t] && !P.floor, level = (s, t) => t >= 0 && !inD[t] && !hid(t) && Math.abs(top[t] - top[s]) <= 3 * d && C[t] - Math.max(top[s], top[t]) >= un;
      const over = (s, i2, k2) => (i2 < 0 || i2 >= nx || k2 < 0 || k2 >= nz ? -1 : siteOf(k2 * nx + i2, top[s] + 0.5 * un)), same = (s, t) => t >= 0 && inD[t] && Math.abs(top[t] - top[s]) <= 3 * d;
      // evened out: each height drawn part way to the mean of those beside it, bare rock at the same level among them, so the deposit thins out to nothing over it
      // beside a drop (or beside the pile on the ground when that is not drawn) there is none: it has gone over
      const pin = new Uint8Array(NS); for (const s of sitesD) { const c = sc[s], i = c % nx, k = (c - i) / nx; for (let e = 0; e < 8 && !pin[s]; e++) { const t = over(s, i + NB[e][0], k + NB[e][1]); if (t < 0 || (!same(s, t) && (hid(t) || (!level(s, t) && top[t] < top[s] - 3 * d)))) pin[s] = 1; } }
      let y = Float64Array.from(top); for (const s of sitesD) if (pin[s]) y[s] = F[s];
      for (let p = 0; p < P.even; p++) { const y2 = Float64Array.from(y); for (const s of sitesD) { if (pin[s]) continue; const c = sc[s], i = c % nx, k = (c - i) / nx; let a = 0, n = 0; for (let e = 0; e < 4; e++) { const t = over(s, i + NB[e][0], k + NB[e][1]); if (same(s, t)) { a += y[t]; n++; } else if (level(s, t)) { a += top[t]; n++; } } if (n) y2[s] = Math.max(F[s], 0.5 * y[s] + 0.5 * a / n); } y = y2; }
      // where it is thinner than `thin` it is drawn lower, down to `edge` under the rock where there is none: its border is then where it comes out of the rock, not the border of the squares
      const dy = (s) => { const h = y[s] - F[s], w = Math.min(1, h / hm); return y[s] - P.edge * (1 - w) + bump[s] * w; };
      const slopeAt = (s, di, dk) => { const c = sc[s], i = c % nx, k = (c - i) / nx, a = over(s, i + di, k + dk), b = over(s, i - di, k - dk), ya = same(s, a) ? y[a] : null, yb = same(s, b) ? y[b] : null; return ya !== null && yb !== null ? (ya - yb) / (2 * d) : ya !== null ? (ya - y[s]) / d : yb !== null ? (y[s] - yb) / d : 0; };
      // the pieces, many small and few large, largest first
      // Only the largest `keep` of them by number are made; the rest are part of the soft body. They are set one after another, each where no slab lies over the surface yet, until `cover` of what shows of the deposit lies under one.
      const k0 = Math.pow(P.pieces[0] / P.pieces[1], P.grade), szc = P.classes, cum = []; if (szc) { let a = 0; for (const c of szc) { a += c[1]; cum.push(a); } } let ci = 0; const draw = szc ? () => szc[ci][0] * Math.pow(2, P.jitter * (2 * q() - 1)) : () => P.pieces[0] * Math.pow(1 - (1 - P.keep + P.keep * q()) * (1 - k0), -1 / P.grade);
      const shows = new Uint8Array(NS), covd = new Uint8Array(NS), bare = []; for (const s of sitesD) { const h = y[s] - F[s]; if (!pin[s] && h - P.edge * (1 - Math.min(1, h / hm)) > 0) { shows[s] = 1; bare.push(s); } } const showN = bare.length; let cov = 0, miss = 0, drawn = 0;
      const bump = new Float64Array(NS), slabs = [], cells = [], fseeds = [], rg = (v) => (Array.isArray(v) ? v[0] + (v[1] - v[0]) * q() : v); let lumps = 0, notSet = 0;
      if (showN) while (cov < P.cover * showN && miss < P.misses && drawn < 20000 && bare.length) { const r = draw(); drawn++; if (r < P.shard) { const s = sitesD[(q() * sitesD.length) | 0], c = sc[s], i = c % nx, k = (c - i) / nx, x = (i + q()) * d, z = (k + q()) * d, R = 1.5 * r, m = Math.ceil(R / d); lumps++;
          for (let a = -m; a <= m; a++) for (let b = -m; b <= m; b++) { const t = over(s, i + a, k + b); if (t < 0 || !inD[t] || Math.abs(top[t] - top[s]) > 2 * r + 3 * d) continue; const e = Math.hypot((i + a + 0.5) * d - x, (k + b + 0.5) * d - z) / R; if (e < 1) bump[t] += P.lump * r * (1 - e * e) * (1 - e * e); } continue; }
        let ok = false; for (let tr = 0; tr < 30 && !ok && bare.length; tr++) { const bi = (q() * bare.length) | 0, s = bare[bi]; if (covd[s]) { bare[bi] = bare[bare.length - 1]; bare.pop(); tr--; continue; } const L = rg(P.long) * r, Tk = rg(P.thick) * r, Br = rg(P.broad) * r; if (y[s] - F[s] < Math.max(hm, P.hold * Tk)) continue; const c = sc[s], i = c % nx, k = (c - i) / nx, x0 = [-W + (i + q()) * d, y[s], zA + (k + q()) * d]; if (inRock(x0[0], x0[1] - 0.01, x0[2])) continue;
          let sx = slopeAt(s, 1, 0), sz = slopeAt(s, 0, 1); if (P.cap) { const sl = Math.hypot(sx, sz); if (sl > tanR) { sx *= tanR / sl; sz *= tanR / sl; } } const ph = q() * 2 * PI, cp = Math.cos(ph), sp = Math.sin(ph); let n = [-sx, 1, -sz], t1 = [cp, sx * cp + sz * sp, sp]; const nl = Math.hypot(n[0], n[1], n[2]), tl = Math.hypot(t1[0], t1[1], t1[2]); n = n.map((v) => v / nl); t1 = t1.map((v) => v / tl);
          // AS A FOAM: only a centre is set here, no nearer another than `pack` of the mean of their two sizes; what lies within `pack` of its size is under it. The pieces are cut after, each against those beside it.
          if (P.foam) { let near = false; for (const o of fseeds) { const m = 0.5 * P.pack * (o.r + r); if ((o.x[0] - x0[0]) ** 2 + (o.x[1] - x0[1]) ** 2 + (o.x[2] - x0[2]) ** 2 < m * m) { near = true; break; } } if (near) continue;
            const cr = P.pack * r, m = Math.ceil(cr / d), fresh = []; let nf = 0; for (let a = -m; a <= m; a++) for (let b = -m; b <= m; b++) { const t = over(s, i + a, k + b); if (t < 0 || !inD[t] || covd[t] || Math.abs(y[t] - y[s]) > cr + 3 * d) continue; if (Math.hypot(-W + (i + a + 0.5) * d - x0[0], zA + (k + b + 0.5) * d - x0[2]) < cr) { fresh.push(t); if (shows[t]) nf++; } }
            if (nf * d * d < P.gain * r * r) continue; for (const t of fresh) covd[t] = 1; cov += nf; fseeds.push({ x: x0, n, t1, r, s, id: fseeds.length, k: ci }); ok = true; continue; }
          const b0 = [n[1] * t1[2] - n[2] * t1[1], n[2] * t1[0] - n[0] * t1[2], n[0] * t1[1] - n[1] * t1[0]], th = P.tilt * rad * (2 * q() - 1), ro = P.roll * rad * (2 * q() - 1), sink = P.sunk[0] + (P.sunk[1] - P.sunk[0]) * q();
          const ax = [0, 1, 2].map((j) => Math.cos(th) * t1[j] + Math.sin(th) * n[j]), n1 = [0, 1, 2].map((j) => -Math.sin(th) * t1[j] + Math.cos(th) * n[j]), up = [0, 1, 2].map((j) => Math.cos(ro) * n1[j] + Math.sin(ro) * b0[j]), sd = [0, 1, 2].map((j) => -Math.sin(ro) * n1[j] + Math.cos(ro) * b0[j]);
          const ce = [0, 1, 2].map((j) => x0[j] - n[j] * sink * Tk);
          // not out over a drop: the ground under both its ends is not far below
          let held = true; for (const e of [-0.7, 0.7]) { const px = ce[0] + e * L * ax[0], pz = ce[2] + e * L * ax[2], i2 = Math.floor((px + W) / d), k2 = Math.floor((pz - zA) / d), t = over(s, i2, k2); if (t < 0 || top[t] < x0[1] - 0.5 * L - 0.05) held = false; } if (!held) continue;
          let clear = true; if (P.clear > 0) for (const o of slabs) { const m = P.clear * (o.r + r); if ((o.ce[0] - ce[0]) ** 2 + (o.ce[1] - ce[1]) ** 2 + (o.ce[2] - ce[2]) ** 2 < m * m) { clear = false; break; } } if (!clear) continue;
          // its shape: the room of one centre among `facets` others about it, drawn out long and flat
          let Fn;
          if (P.cap) {
            // A CAP: nothing of it faces down. A top, `sides` sides sloping in from upright by `lean` (one that would lean out over
            // the surface is stood upright), `clip` corners between top and side cut back, and no underside: it goes `root` of its thickness into the body.
            if (up[1] < 0.1) continue; const G = 4 * Math.max(L, Tk, Br), Cw = (a, b, c) => [(2 * a - 1) * G, (2 * b - 1) * G, (2 * c - 1) * G];
            let f = [{ pts: [Cw(0, 0, 1), Cw(1, 0, 1), Cw(1, 1, 1), Cw(0, 1, 1)], nb: -1 }, { pts: [Cw(0, 0, 0), Cw(1, 0, 0), Cw(1, 1, 0), Cw(0, 1, 0)], nb: -1 }, { pts: [Cw(0, 0, 0), Cw(0, 1, 0), Cw(0, 1, 1), Cw(0, 0, 1)], nb: -1 }, { pts: [Cw(1, 0, 0), Cw(1, 1, 0), Cw(1, 1, 1), Cw(1, 0, 1)], nb: -1 }, { pts: [Cw(0, 1, 0), Cw(1, 1, 0), Cw(1, 1, 1), Cw(0, 1, 1)], nb: -1 }, { pts: [Cw(0, 0, 0), Cw(1, 0, 0), Cw(1, 0, 1), Cw(0, 0, 1)], nb: -1 }];
            f = cut(f, up, Tk * (0.6 + 0.3 * q()), 0); f = cut(f, [-n[0], -n[1], -n[2]], Math.max(P.root * Tk, P.body ? 0 : y[s] - F[s] + 0.05) - sink * Tk, -9);
            const ns = Math.round(rg(P.sides)), stand = (v) => { if (v[1] < 0) v[1] = 0; const l = Math.hypot(v[0], v[1], v[2]) || 1; return v.map((e) => e / l); };
            for (let j = 0; j < ns; j++) { const ph2 = 2 * PI * (j + 0.5 + 0.5 * (q() - 0.5)) / ns, c2 = Math.cos(ph2), s2 = Math.sin(ph2), dr = [0, 1, 2].map((e) => c2 * ax[e] + s2 * sd[e]), rho = rg(P.reach) / Math.hypot(c2 / L, s2 / Br), le = rg(P.lean) * rad, nn = stand([0, 1, 2].map((e) => Math.cos(le) * dr[e] + Math.sin(le) * up[e])); f = cut(f, nn, rho * dot(nn, dr), 1 + j); }
            for (let c = 0, nc = Math.round(rg(P.clip)); c < nc && f.length >= 4; c++) { const ph2 = 2 * PI * q(), w = 0.6 + 0.8 * q(), nn = stand([0, 1, 2].map((e) => up[e] + w * (Math.cos(ph2) * ax[e] + Math.sin(ph2) * sd[e]))); let sup = -1e9; for (const fc of f) for (const pt of fc.pts) sup = Math.max(sup, dot(nn, pt)); f = cut(f, nn, sup - rg(P.chamfer) * r, 20 + c); }
            if (f.length < 4 || f.some((fc) => fc.nb === -1)) continue;
            Fn = finish(f.map((fc) => ({ nb: fc.nb, pts: fc.pts.map((pt) => [pt[0] + ce[0], pt[1] + ce[1], pt[2] + ce[2]]) })));
          } else {
          const g = 1.4, Cn = (a, b, c) => [(2 * a - 1) * g, (2 * b - 1) * g, (2 * c - 1) * g];
          let f = [{ pts: [Cn(0, 0, 1), Cn(1, 0, 1), Cn(1, 1, 1), Cn(0, 1, 1)], nb: -1 }, { pts: [Cn(0, 0, 0), Cn(1, 0, 0), Cn(1, 1, 0), Cn(0, 1, 0)], nb: -1 }, { pts: [Cn(0, 0, 0), Cn(0, 1, 0), Cn(0, 1, 1), Cn(0, 0, 1)], nb: -1 }, { pts: [Cn(1, 0, 0), Cn(1, 1, 0), Cn(1, 1, 1), Cn(1, 0, 1)], nb: -1 }, { pts: [Cn(0, 1, 0), Cn(1, 1, 0), Cn(1, 1, 1), Cn(0, 1, 1)], nb: -1 }, { pts: [Cn(0, 0, 0), Cn(1, 0, 0), Cn(1, 0, 1), Cn(0, 0, 1)], nb: -1 }];
          for (let j = 0; j < P.facets && f.length >= 4; j++) { const u = 2 * q() - 1, an = q() * 2 * PI, h = Math.sqrt(1 - u * u); let nn = [h * Math.cos(an), u, h * Math.sin(an)], off = 0.45 + 0.5 * q();
            if (P.block !== false) { if (j < 6) { nn = [DIRS[j][0] + P.block * nn[0], DIRS[j][1] + P.block * nn[1], DIRS[j][2] + P.block * nn[2]]; const l = Math.hypot(nn[0], nn[1], nn[2]); nn = nn.map((v) => v / l); off = 0.6 + 0.3 * q(); } else off = 0.75 + 0.2 * q(); } f = cut(f, nn, off, j); }
          // its edges clipped: `clip` of the eight edges that are not underneath, each cut back by `chamfer` across the corner
          if (P.block !== false) { const used = new Set(), nc = Math.round(rg(P.clip)); for (let c = 0, tr = 0; c < nc && tr < 40 && f.length >= 4; tr++) { const tp = q() < 0.5, a = tp ? 1 : 0, b = tp ? (q() < 0.5 ? 0 : 2) : 2, sa = tp ? 1 : (q() < 0.5 ? 1 : -1), sb = q() < 0.5 ? 1 : -1, key = a + ',' + b + ',' + sa + ',' + sb; if (used.has(key)) continue; used.add(key); c++;
              let nn = [P.block * (q() - 0.5), P.block * (q() - 0.5), P.block * (q() - 0.5)]; nn[a] += sa; nn[b] += sb; const l = Math.hypot(nn[0], nn[1], nn[2]); nn = nn.map((v) => v / l); let sup = -1e9; for (const fc of f) for (const pt of fc.pts) sup = Math.max(sup, nn[0] * pt[0] + nn[1] * pt[1] + nn[2] * pt[2]); f = cut(f, nn, sup - rg(P.chamfer), 20 + c); } }
          if (f.length < 4) continue;
          let far = 0; for (const fc of f) for (const p of fc.pts) far = Math.max(far, Math.hypot(p[0], p[1], p[2]));
          Fn = finish(f.map((fc) => ({ nb: fc.nb, pts: fc.pts.map((p) => [0, 1, 2].map((j) => ce[j] + (p[0] * L * ax[j] + p[1] * Tk * up[j] + p[2] * Br * sd[j]) / far)) }))); }
          if (Fn.faces.length < 4) continue;
          ok = true; const sl = { ce, r, id: slabs.length, c: PF[s] ? 3 : 2, x: ce }; slabs.push(sl); cells.push({ s: sl, faces: Fn.faces });
          // what of the surface now lies under it: every square whose upright line runs through the slab over the surface
          let xa = 1e9, xb = -1e9, za = 1e9, zb = -1e9; const fresh = []; let nf = 0; for (const g of Fn.faces) for (const pt of g.pts) { if (pt[0] < xa) xa = pt[0]; if (pt[0] > xb) xb = pt[0]; if (pt[2] < za) za = pt[2]; if (pt[2] > zb) zb = pt[2]; }
          for (let i2 = Math.floor((xa + W) / d); i2 <= Math.floor((xb + W) / d); i2++) for (let k2 = Math.floor((za - zA) / d); k2 <= Math.floor((zb - zA) / d); k2++) { const t = over(s, i2, k2); if (t < 0 || !inD[t] || covd[t]) continue; const px = -W + (i2 + 0.5) * d, pz = zA + (k2 + 0.5) * d; let lo = -1e9, hi = 1e9;
            for (const g of Fn.faces) { const e = dot(g.n, g.pts[0]) - g.n[0] * px - g.n[2] * pz; if (g.n[1] > 1e-9) hi = Math.min(hi, e / g.n[1]); else if (g.n[1] < -1e-9) lo = Math.max(lo, e / g.n[1]); else if (e < 0) { hi = -1e9; break; } }
            if (hi > lo && hi > y[t] + 0.005) { fresh.push(t); if (shows[t]) nf++; } }
          // a piece that would hide less than `gain` of its own breadth of bare surface is not made: it is mostly in the rock or over others
          if (nf * d * d < P.gain * r * r) { slabs.pop(); cells.pop(); ok = false; continue; } for (const t of fresh) covd[t] = 1; cov += nf; } if (ok) miss = 0; else { miss++; notSet++; } if (szc && ci < szc.length - 1 && (miss >= P.misses || cov >= cum[ci] / cum[cum.length - 1] * P.cover * showN)) { ci++; miss = 0; } }
      // THE FOAM (`foam`). Each centre's piece is the room it has among those beside it: a top of its own, lifted `lift` of its size over the settled surface and
      // tipped (`tilt`, `roll`), and toward each centre beside it a side that starts `groove` under the surface on the line between the two, nearer the smaller
      // of them, and leans in by `flank`. Two pieces side by side so meet in a cleft, not a gap. Those within `out` of their two sizes count as beside it; where none is that near within fifty degrees of a direction, a side `alone` of its size away.
      // No underside, and no soft surface is needed under it (`body: false`): the tops are the surface.
      let cracked = 0; const crackAt = []; if (P.foam) { const stand = (v) => { if (v[1] < 0) v[1] = 0; const l = Math.hypot(v[0], v[1], v[2]) || 1; return v.map((e) => e / l); };
        for (const a of fseeds) { const r = a.r, n = a.n, t1 = a.t1, s = a.s, b0 = [n[1] * t1[2] - n[2] * t1[1], n[2] * t1[0] - n[0] * t1[2], n[0] * t1[1] - n[1] * t1[0]], th = Math.tan(P.tilt * rad * (2 * q() - 1)), ro = Math.tan(P.roll * rad * (2 * q() - 1));
          const up = stand([0, 1, 2].map((e) => n[e] + th * t1[e] + ro * b0[e])); if (up[1] < 0.1) continue; const G = 4 * r, Cw = (u, v, w) => [(2 * u - 1) * G, (2 * v - 1) * G, (2 * w - 1) * G];
          let f = [{ pts: [Cw(0, 0, 1), Cw(1, 0, 1), Cw(1, 1, 1), Cw(0, 1, 1)], nb: -1 }, { pts: [Cw(0, 0, 0), Cw(1, 0, 0), Cw(1, 1, 0), Cw(0, 1, 0)], nb: -1 }, { pts: [Cw(0, 0, 0), Cw(0, 1, 0), Cw(0, 1, 1), Cw(0, 0, 1)], nb: -1 }, { pts: [Cw(1, 0, 0), Cw(1, 1, 0), Cw(1, 1, 1), Cw(1, 0, 1)], nb: -1 }, { pts: [Cw(0, 1, 0), Cw(1, 1, 0), Cw(1, 1, 1), Cw(0, 1, 1)], nb: -1 }, { pts: [Cw(0, 0, 0), Cw(1, 0, 0), Cw(1, 0, 1), Cw(0, 0, 1)], nb: -1 }];
          const isTall = q() < P.tall, fl = isTall ? P.tallFlank : P.flank; hTop = rg(isTall ? P.tallBy : P.lift) * r; a.tall = isTall; f = cut(f, up, hTop, 0); f = cut(f, [-n[0], -n[1], -n[2]], P.keel ? Math.max(P.keel, P.groove + 0.1) * r : Math.max(P.root * r, P.body ? 0 : Math.min(y[s] - F[s] + 0.05, 2 * r)), -9);
          const beside = []; for (const b of fseeds) { if (b === a || f.length < 4) continue; const v = sub(b.x, a.x), D = Math.hypot(v[0], v[1], v[2]); if (D > P.out * (a.r + b.r)) continue; const vn = dot(v, n); if (Math.abs(vn) > 0.7 * D) continue; let dr = [0, 1, 2].map((e) => v[e] - vn * n[e]); const dl = Math.hypot(dr[0], dr[1], dr[2]); dr = dr.map((e) => e / dl);
            const t = P.share === 'power' ? Math.min(0.95, Math.max(0.05, 0.5 + P.pack * P.pack * (a.r * a.r - b.r * b.r) / (2 * D * D))) : a.r / (a.r + b.r), g = P.groove * Math.min(a.r, b.r), le = rg(fl) * rad, nn = stand([0, 1, 2].map((e) => Math.cos(le) * dr[e] + Math.sin(le) * n[e])); f = cut(f, nn, dot(nn, [0, 1, 2].map((e) => t * v[e] - g * n[e])), 1 + b.id); if (P.share === 'power' || t * D < 1.3 * P.alone * r) beside.push(dr); }
          const later = []; for (let j = 0; j < 6; j++) { const ph2 = 2 * PI * (j + q()) / 6, c2 = Math.cos(ph2), s2 = Math.sin(ph2), dr = [0, 1, 2].map((e) => c2 * t1[e] + s2 * b0[e]), le = rg(P.flank) * rad, nn = stand([0, 1, 2].map((e) => Math.cos(le) * dr[e] + Math.sin(le) * n[e])), off = dot(nn, [0, 1, 2].map((e) => P.alone * r * dr[e] - P.groove * r * n[e]));
            if (beside.some((o) => dot(o, dr) > 0.64)) later.push([nn, off, 5000 + j]); else if (f.length >= 4) f = cut(f, nn, off, 5000 + j); }
          for (const o of later) if (f.length >= 4 && f.some((fc) => fc.nb === -1)) f = cut(f, o[0], o[1], o[2]);
          if (f.length < 4 || f.some((fc) => fc.nb === -1)) { notSet++; continue; }
          // CUT IN TWO (`crack` of the largest pieces): one flat cut through the piece at any angle (`crackTip`, degrees between the cut and the piece's top: 0 a cut
          // level with the top, 90 one straight down through it), through a point part way up what shows of the piece (`crackUp`) and near its middle (`crackOff`).
          // The half over the cut is slid along the cut by `crackSlip` of the size, up or down the cut's slope and up to `crackSkew` degrees aside, and made a little larger or
          // smaller about the middle of the cut face (`crackScale`). It is not turned and it does not leave the cut: the two faces stay against each other with
          // no gap, and what shows is a ledge on one side and an overhang on the other. A cut that would take off less than `crackThin` of the size is not made. `crackMark` colours the cut pieces so they can be found: a way of looking.
          let parts = [f]; const qc = rng(seed * 7919 + a.id * 131 + 17);
          if (P.crack && (szc ? a.k === 0 : r >= 0.8 * P.pieces[1]) && qc() < P.crack) { const rc = (v) => v[0] + (v[1] - v[0]) * qc(), ut = dot(t1, up); let tp = [0, 1, 2].map((e) => t1[e] - ut * up[e]); const tl2 = Math.hypot(tp[0], tp[1], tp[2]); tp = tp.map((e) => e / tl2);
            const bp = [up[1] * tp[2] - up[2] * tp[1], up[2] * tp[0] - up[0] * tp[2], up[0] * tp[1] - up[1] * tp[0]], ph = qc() * 2 * PI, c = [0, 1, 2].map((e) => Math.cos(ph) * tp[e] + Math.sin(ph) * bp[e]), along = [0, 1, 2].map((e) => -Math.sin(ph) * tp[e] + Math.cos(ph) * bp[e]);
            const tip = rc(P.crackTip) * rad, nc = [0, 1, 2].map((e) => Math.cos(tip) * up[e] + Math.sin(tip) * c[e]), wv = [nc[1] * along[2] - nc[2] * along[1], nc[2] * along[0] - nc[0] * along[2], nc[0] * along[1] - nc[1] * along[0]];
            const gl = -P.groove * r, hh = gl + rc(P.crackUp) * (hTop - gl), e0 = P.crackOff * r * (2 * qc() - 1), q0 = [0, 1, 2].map((e) => e0 * c[e] + hh * up[e]), o0 = dot(nc, q0);
            const fa = cut(f, nc, o0, 9000), fb = cut(f, nc.map((e) => -e), -o0, 9001), cap = fb.find((fc) => fc.nb === 9001);
            let thick = 0; for (const fc of fb) for (const pt of fc.pts) thick = Math.max(thick, dot(nc, pt) - o0);
            if (fa.length >= 4 && fb.length >= 4 && cap && thick >= P.crackThin * r) { let cb = [0, 0, 0]; for (const pt of cap.pts) { cb[0] += pt[0]; cb[1] += pt[1]; cb[2] += pt[2]; } cb = cb.map((v) => v / cap.pts.length);
              const sc2 = rc(P.crackScale), sl2 = rc(P.crackSlip) * r, ps = (qc() < 0.5 ? 0 : PI) + P.crackSkew * rad * (2 * qc() - 1), dl = [0, 1, 2].map((e) => sl2 * (Math.cos(ps) * wv[e] + Math.sin(ps) * along[e]));
              crackAt.push([+(a.x[0]).toFixed(2), +(a.x[1]).toFixed(2), +(a.x[2]).toFixed(2), +r.toFixed(2), a.tall ? 1 : 0, Math.round(tip / rad)]); parts = [fa, fb.map((fc) => ({ nb: fc.nb, pts: fc.pts.map((pt) => [0, 1, 2].map((e) => cb[e] + sc2 * (pt[e] - cb[e]) + dl[e])) }))]; cracked++; } }
          for (const g of parts) { const Fn = finish(g.map((fc) => ({ nb: fc.nb, pts: fc.pts.map((pt) => [pt[0] + a.x[0], pt[1] + a.x[1], pt[2] + a.x[2]]) }))); if (Fn.faces.length < 4) { notSet++; continue; }
            const sl = { ce: a.x, r, id: slabs.length, c: PF[s] ? 3 : 2, x: a.x }; slabs.push(sl); cells.push({ s: sl, faces: Fn.faces, cut: parts.length > 1 }); } } }
      // the surface: a point over each square that holds deposit, and one square further out a point just under what is there
      const vx = [], vy = [], vz = [], vD = new Int32Array(NS).fill(-1), rim = new Map(), rims = [];
      for (const s of sitesD) { const c = sc[s], i = c % nx, k = (c - i) / nx; vD[s] = vx.length; vx.push(-W + (i + 0.5) * d); vy.push(dy(s)); vz.push(zA + (k + 0.5) * d); }
      const at = (s, i2, k2) => { const t = over(s, i2, k2); if (t < 0) return -1; if (same(s, t)) return vD[t]; if (!P.rim) return -1; let L = rim.get(t); if (!L) { L = []; rim.set(t, L); } let r = L.find((o) => Math.abs(o.sum / o.n - y[s]) <= 4 * d); if (!r) { r = { v: vx.length, t, lowF: 1e9, sum: 0, n: 0 }; L.push(r); rims.push(r); vx.push(-W + (i2 + 0.5) * d); vy.push(0); vz.push(zA + (k2 + 0.5) * d); } r.lowF = Math.min(r.lowF, Math.max(F[s], y[s] - P.lip)); r.sum += y[s]; r.n++; return r.v; };
      const quads = [], seen = new Set();
      for (let k = 0; k < nz - 1; k++) for (let i = 0; i < nx - 1; i++) { const cc = [[i, k], [i + 1, k], [i + 1, k + 1], [i, k + 1]]; for (let a = 0; a < 4; a++) { const c = cc[a][1] * nx + cc[a][0]; for (let s = cs[c]; s < cs[c + 1]; s++) { if (!inD[s]) continue; const v = [0, 0, 0, 0]; let bad = false; for (let b = 0; b < 4; b++) { v[b] = b === a ? vD[s] : at(s, cc[b][0], cc[b][1]); if (v[b] < 0) bad = true; } if (bad) continue; const key = v.slice().sort((p, r) => p - r).join(','); if (seen.has(key)) continue; seen.add(key); quads.push(v); } } }
      for (const r of rims) vy[r.v] = hid(r.t) ? r.lowF - P.edge : Math.max(Math.min(top[r.t] - P.edge, r.sum / r.n), r.lowF - P.edge);
      const out = new Uint8Array(vx.length); for (const s of sitesD) if (vy[vD[s]] > F[s] + 1e-4) out[vD[s]] = 1;
      const pos = [], nrm = [], col = [], aux = [], idx = [], tone = P.soil || [0.37 * P.mtone, 0.385 * P.mtone, 0.42 * P.mtone]; let tris = 0;
      // LOOK. `soil`: the colour of the fine stuff. `seam`: the soft surface darker where it is thin, which is along its border with the rock. `bvar`: how far blocks differ in value.
      // `top`: a block's upward faces taken that far toward `soil`. `foot`: a block darker toward where it goes into the surface. `aux` says which points take the grain of the fine stuff, if the viewer draws one.
      const vsh = new Float32Array(vx.length).fill(1 - P.seam); for (const s of sitesD) vsh[vD[s]] = 1 - P.seam * (1 - Math.min(1, Math.max(0, y[s] - F[s]) / P.seamAt));
      const tl = []; if (P.body) for (const v of quads) { if (!(out[v[0]] || out[v[1]] || out[v[2]] || out[v[3]])) continue; if (Math.abs(vy[v[0]] - vy[v[2]]) <= Math.abs(vy[v[1]] - vy[v[3]])) tl.push([v[0], v[1], v[2]], [v[0], v[2], v[3]]); else tl.push([v[0], v[1], v[3]], [v[1], v[2], v[3]]); }
      const fn = tl.map((t) => { const a = [vx[t[1]] - vx[t[0]], vy[t[1]] - vy[t[0]], vz[t[1]] - vz[t[0]]], b = [vx[t[2]] - vx[t[0]], vy[t[2]] - vy[t[0]], vz[t[2]] - vz[t[0]]]; let n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; if (n[1] < 0) { n = n.map((v) => -v); const w = t[1]; t[1] = t[2]; t[2] = w; } return n; });
      // what cannot be seen is not made: a triangle of the surface with all three corners inside one block, and a side of a block that is all under the surface or in the rock
      let culled = 0; const dead = new Uint8Array(tl.length); if (P.cull) { const inB = new Array(vx.length); cells.forEach((cl, bi) => { let xa = 1e9, xb = -1e9, za = 1e9, zb = -1e9; const pl = cl.faces.map((g) => [g.n[0], g.n[1], g.n[2], dot(g.n, g.pts[0]) - 0.01]); for (const g of cl.faces) for (const pt of g.pts) { if (pt[0] < xa) xa = pt[0]; if (pt[0] > xb) xb = pt[0]; if (pt[2] < za) za = pt[2]; if (pt[2] > zb) zb = pt[2]; }
          for (let v = 0; v < vx.length; v++) { if (vx[v] < xa || vx[v] > xb || vz[v] < za || vz[v] > zb) continue; let ins = true; for (const e of pl) if (e[0] * vx[v] + e[1] * vy[v] + e[2] * vz[v] > e[3]) { ins = false; break; } if (ins) (inB[v] || (inB[v] = [])).push(bi); } });
        // with caps a corner inside any block will do: what a gap between two of them could show is the rock under the deposit
        for (let j = tl.length - 1; j >= 0; j--) { const t = tl[j], A = inB[t[0]], Bv = inB[t[1]], Cv = inB[t[2]]; if (A && Bv && Cv && (P.cull === 'any' || A.some((b) => Bv.includes(b) && Cv.includes(b)))) { dead[j] = 1; culled++; } } }
      const sunkPt = (px, py, pz) => { if (inRock(px, py, pz)) return true; const i = Math.floor((px + W) / d), k = Math.floor((pz - zA) / d); if (i < 0 || i >= nx || k < 0 || k >= nz) return false; const t = siteOf(k * nx + i, py); return P.body && inD[t] && shows[t] && py < y[t] - 0.6 * d; };
      const sunkFace = (g) => { const n = g.pts.length; let cx = 0, cy = 0, cz = 0; for (let j = 0; j < n; j++) { const a = g.pts[j], b = g.pts[(j + 1) % n]; if (!sunkPt(a[0], a[1], a[2]) || !sunkPt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)) return false; cx += a[0] / n; cy += a[1] / n; cz += a[2] / n; } return sunkPt(cx, cy, cz); };
      if (P.soft) { const vn = new Float64Array(vx.length * 3), use = new Int32Array(vx.length).fill(-1); tl.forEach((t, j) => { for (const v of t) { vn[3 * v] += fn[j][0]; vn[3 * v + 1] += fn[j][1]; vn[3 * v + 2] += fn[j][2]; } });
        tl.forEach((t, j) => { if (dead[j]) return; for (const v of t) { if (use[v] < 0) { use[v] = pos.length / 3; const l = Math.hypot(vn[3 * v], vn[3 * v + 1], vn[3 * v + 2]) || 1; pos.push(vx[v], vy[v], vz[v]); nrm.push(vn[3 * v] / l, vn[3 * v + 1] / l, vn[3 * v + 2] / l); col.push(tone[0] * vsh[v], tone[1] * vsh[v], tone[2] * vsh[v]); aux.push(1); } idx.push(use[v]); } tris++; }); }
      else tl.forEach((t, j) => { if (dead[j]) return; const l = Math.hypot(fn[j][0], fn[j][1], fn[j][2]) || 1, v0 = pos.length / 3; for (const v of t) { pos.push(vx[v], vy[v], vz[v]); nrm.push(fn[j][0] / l, fn[j][1] / l, fn[j][2] / l); col.push(tone[0] * vsh[v], tone[1] * vsh[v], tone[2] * vsh[v]); aux.push(1); } idx.push(v0, v0 + 1, v0 + 2); tris++; });
      const mt = tris; let down = 0; for (const c of cells) { if (c.s.c === 3 && !P.floor) continue; const v = P.bvar[0] + (P.bvar[1] - P.bvar[0]) * rng(seed * 9173 + c.s.id * 31 + 5)(), tn = P.crackMark && c.cut ? [0.66 * v, 0.36 * v, 0.28 * v] : [0.37 * v, 0.385 * v, 0.42 * v], ba = P.grainOn === 'all' ? 1 : 0;
        const footOf = (pt) => { if (!P.foot) return 1; const i = Math.floor((pt[0] + W) / d), k = Math.floor((pt[2] - zA) / d); if (i < 0 || i >= nx || k < 0 || k >= nz) return 1; const t = siteOf(k * nx + i, pt[1]), h = pt[1] - (inD[t] ? y[t] : top[t]); return 1 - P.foot * (1 - Math.min(1, Math.max(0, h / P.footAt))); }; for (const g of c.faces) { if (g.nb === -9) continue; if (g.n[1] < -1e-6) down++; if (P.cull && sunkFace(g)) { culled++; continue; } const v0 = pos.length / 3; const tb = P.top * Math.min(1, Math.max(0, (g.n[1] - 0.55) / 0.3)), fc = [0, 1, 2].map((e) => tn[e] + tb * (tone[e] - tn[e])); for (const p of g.pts) { const ft = footOf(p); pos.push(p[0], p[1], p[2]); nrm.push(g.n[0], g.n[1], g.n[2]); col.push(fc[0] * ft, fc[1] * ft, fc[2] * ft); aux.push(ba); } for (let j = 1; j < g.pts.length - 1; j++) { idx.push(v0, v0 + j, v0 + j + 1); tris++; } } }
      // how much of what shows has no piece over it at all: squares whose upright line meets no piece near the surface
      let open = 0; if (P.foam) for (const t of sitesD) { if (!shows[t]) continue; const c = sc[t], i = c % nx, k = (c - i) / nx, px = -W + (i + 0.5) * d, pz = zA + (k + 0.5) * d; let hit = false; for (const cl of cells) { let lo = -1e9, hi = 1e9; for (const g of cl.faces) { const e = dot(g.n, g.pts[0]) - g.n[0] * px - g.n[2] * pz; if (g.n[1] > 1e-9) hi = Math.min(hi, e / g.n[1]); else if (g.n[1] < -1e-9) lo = Math.max(lo, e / g.n[1]); else if (e < 0) { hi = -1e9; break; } } if (hi > lo && hi > y[t] - 0.5 && lo < y[t] + 0.5) { hit = true; break; } } if (!hit) open++; }
      stat.open = open; stat.cracked = cracked; stat.crackAt = crackAt;
      Object.assign(stat, { squares: sitesD.length, shows: showN, under: showN ? +(cov / showN).toFixed(2) : 0, lumps, slabs: slabs.length, notSet, surfaceTris: mt, tris, culled, down, msSettle: tSettle, ms: Date.now() - t0 });
      const cls = (x, yy, z) => { const i = Math.floor((x + W) / d), k = Math.floor((z - zA) / d); if (i < 0 || i >= nx || k < 0 || k >= nz) return yy > ground(z) ? 1 : 4; const t = siteOf(k * nx + i, yy); if (yy > (inD[t] ? y[t] + bump[t] : top[t])) return 1; if (!inD[t]) return 4; return PF[t] ? 3 : 2; };
      return { P, stat, mesh: () => ({ name: 'sediment', pos: new Float32Array(pos), nrm: new Float32Array(nrm), col: new Float32Array(col), aux: new Float32Array(aux), idx: new Uint32Array(idx) }), cells, seeds: [], cls, inRock }; }

    const hmin = P.stones ? un : Math.max(un, P.thin);
    // what is at a place, by the grid: 1 open air, 2 sediment whose floor is rock, 3 sediment whose floor is the ground, 4 rock or ground
    const cls = (x, y, z) => { const i = Math.floor((x + W) / d), k = Math.floor((z - zA) / d); if (i < 0 || i >= nx || k < 0 || k >= nz) return y > ground(z) ? 1 : 4; const t = siteOf(k * nx + i, y); if (y > F[t] + H[t]) return 1; if (H[t] < hmin) return 4; return PF[t] ? 3 : 2; };
    // THE CENTRES. Through the sediment that is to be drawn, and through whatever is within `air` large pieces of it.
    const Sg = P.grain === 'cliff' ? [1, M.tall, M.thin] : P.stones ? [1, P.flat, 1] : [1, 1, 1], ct = P.grain === 'cliff' ? Math.cos(M.tilt * rad) : 1, sn = P.grain === 'cliff' ? Math.sin(M.tilt * rad) : 0, R = [[ct, -sn, 0], [sn, ct, 0], [0, 0, 1]];
    const toX = (u) => [0, 1, 2].map((i) => R[i][0] * Sg[0] * u[0] + R[i][1] * Sg[1] * u[1] + R[i][2] * Sg[2] * u[2]), toU = (x) => [0, 1, 2].map((j) => (R[0][j] * x[0] + R[1][j] * x[1] + R[2][j] * x[2]) / Sg[j]);
    const mg = P.air * rmax, mv = mg * Math.max(Sg[1], 0.5), mc = Math.ceil(mg / d), lo = new Float64Array(NS).fill(1e9), hi = new Float64Array(NS).fill(-1e9), drawn = (s) => H[s] >= hmin && (P.floor || !PF[s]);
    for (let s = 0; s < NS; s++) { if (!drawn(s)) continue; const c = sc[s], i = c % nx, k = (c - i) / nx, tp = F[s] + H[s]; for (let a = -mc; a <= mc; a++) for (let b = -mc; b <= mc; b++) { if (a * a + b * b > mc * mc) continue; const i2 = i + a, k2 = k + b; if (i2 < 0 || i2 >= nx || k2 < 0 || k2 >= nz) continue; const t = siteOf(k2 * nx + i2, tp); const bt = P.stones ? F[s] - mg : tp - mv; if (bt < lo[t]) lo[t] = bt; if (tp + (P.stones ? mg : mv) > hi[t]) hi[t] = tp + (P.stones ? mg : mv); } }
    const rs = [], wc = [], ws = []; let vol = 0; for (let s = 0; s < NS; s++) { if (hi[s] < lo[s]) continue; lo[s] = P.stones || H[s] < hmin ? Math.max(lo[s], F[s]) : Math.max(Math.min(lo[s], F[s] + H[s] - mv), s > cs[sc[s]] ? C[s - 1] : -1e9); hi[s] = Math.min(hi[s], C[s]); if (hi[s] <= lo[s]) continue; vol += hi[s] - lo[s]; wc.push(vol); ws.push(s); }
    const volU = vol * d * d / (Sg[0] * Sg[1] * Sg[2]), k0 = Math.pow(P.size[0] / rmax, P.alpha); for (let v = 0; v < P.fill * volU;) { const r = P.size[0] * Math.pow(1 - q() * (1 - k0), -1 / P.alpha); rs.push(r); v += 4 / 3 * PI * r * r * r; } rs.sort((a, b) => b - a);
    const hb = 0.25, hash = new Map(), hk = (i, j, k) => (i + 4096) + (j + 4096) * 8192 + (k + 4096) * 67108864, seeds = []; let failed = 0;
    const clear = (u, r) => { const i0 = Math.floor(u[0] / hb), j0 = Math.floor(u[1] / hb), k0 = Math.floor(u[2] / hb); for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) for (let k = k0 - 1; k <= k0 + 1; k++) { const L = hash.get(hk(i, j, k)); if (!L) continue; for (const s of L) { if (!P.stones && s.c === 1) continue; const m = P.apart * s.r + 0.3 * r, a = u[0] - s.u[0], b = u[1] - s.u[1], c = u[2] - s.u[2]; if (a * a + b * b + c * c < m * m) return false; } } return true; };
    if (P.stones && ws.length) for (const r of rs) { let ok = false; for (let k = 0; k < 30 && !ok; k++) { let a = 0, b = ws.length - 1; const t = q() * vol; while (a < b) { const m = (a + b) >> 1; if (wc[m] < t) a = m + 1; else b = m; } const s = ws[a], c = sc[s], i = c % nx, kk = (c - i) / nx;
        const x = [-W + (i + q()) * d, lo[s] + q() * (hi[s] - lo[s]), zA + (kk + q()) * d], c0 = cls(x[0], x[1], x[2]); if (c0 === 4 || (P.stones && inRock(x[0], x[1], x[2]))) continue; const u = toU(x), h = P.fit * r; let whole = true;
        for (const e of DIRS) { const p = toX([u[0] + e[0] * h, u[1] + e[1] * h, u[2] + e[2] * h]), c1 = cls(p[0], p[1], p[2]); if (c0 === 1 ? (c1 === 2 || c1 === 3) : c1 === 1) { whole = false; break; } } if (!whole || !clear(u, r)) continue;
        ok = true; const sd = { u, x, r, w: r * r, uu: dot(u, u), c: c0, id: seeds.length }; seeds.push(sd); const key = hk(Math.floor(u[0] / hb), Math.floor(u[1] / hb), Math.floor(u[2] / hb)); if (!hash.has(key)) hash.set(key, []); hash.get(key).push(sd); } if (!ok) failed++; }
    // THE SKIN (unless `stones`). One layer of centres just under the settled surface, each with a twin as far over it,
    // so the wall between the two lies on the surface there. `rough`: how far each pair leans off the surface's own
    // upright; `lift`: how far it sits over or under the surface, of its size; `depth`: how far apart the two are.
    if (!P.stones) { const sites = []; for (let s = 0; s < NS; s++) if (H[s] >= hmin && hi[s] > -1e8) sites.push(s);
      const put = (sd) => { sd.id = seeds.length; sd.w = sd.r * sd.r; sd.uu = dot(sd.u, sd.u); seeds.push(sd); const key = hk(Math.floor(sd.u[0] / hb), Math.floor(sd.u[1] / hb), Math.floor(sd.u[2] / hb)); if (!hash.has(key)) hash.set(key, []); hash.get(key).push(sd); };
      const ra = []; for (let a = 0; a < P.fill * sites.length * d * d;) { const r = P.size[0] * Math.pow(1 - q() * (1 - k0), -1 / P.alpha); ra.push(r); a += PI * r * r; } ra.sort((a, b) => b - a);
      if (sites.length) for (const r of ra) { let ok = false; for (let k = 0; k < 30 && !ok; k++) { const s = sites[(q() * sites.length) | 0], c = sc[s], i = c % nx, kk = (c - i) / nx, y = F[s] + H[s]; if (P.fit * r > H[s]) continue;
          const slope = (di, dk) => { let hp = null, hm = null, dp = 0, dm = 0; for (const e of [2, 1]) for (const sg of [1, -1]) { if ((sg > 0 ? hp : hm) !== null) continue; const i2 = i + sg * di * e, k2 = kk + sg * dk * e; if (i2 < 0 || i2 >= nx || k2 < 0 || k2 >= nz) continue; const t = siteOf(k2 * nx + i2, y), v = F[t] + H[t]; if (Math.abs(v - y) > 2 * e * d * tanR) continue; if (sg > 0) { hp = v; dp = e * d; } else { hm = v; dm = e * d; } }
            return hp !== null && hm !== null ? (hp - hm) / (dp + dm) : hp !== null ? (hp - y) / dp : hm !== null ? (y - hm) / dm : 0; };
          let n = [-slope(1, 0) + P.rough * (2 * q() - 1), 1 + P.rough * (2 * q() - 1), -slope(0, 1) + P.rough * (2 * q() - 1)]; const nl = Math.hypot(n[0], n[1], n[2]); n = n.map((v) => v / nl);
          const x0 = [-W + (i + q()) * d, y + r * (P.rise + P.skinLift * (2 * q() - 1)), zA + (kk + q()) * d], an = toU(n).map((v, j) => v * Sg[j] * Sg[j]); let m = toX(an); const ml = Math.hypot(m[0], m[1], m[2]); m = m.map((v) => v / ml);
          const dl = P.depth * r, xu = [x0[0] - dl * m[0], x0[1] - dl * m[1], x0[2] - dl * m[2]], u = toU(xu); if (!clear(u, r)) continue; ok = true;
          put({ u, x: xu, r, c: PF[s] ? 3 : 2 }); const rf = Math.abs(m[0]) < 0.9 ? [1, 0, 0] : [0, 0, 1], dm = dot(rf, m); let t1 = [rf[0] - dm * m[0], rf[1] - dm * m[1], rf[2] - dm * m[2]]; const tl = Math.hypot(t1[0], t1[1], t1[2]); t1 = t1.map((v) => v / tl); const t2 = [m[1] * t1[2] - m[2] * t1[1], m[2] * t1[0] - m[0] * t1[2], m[0] * t1[1] - m[1] * t1[0]], a0 = q() * 2 * PI;
          for (let j = 0; j < P.caps; j++) { const an = a0 + (j + q()) * 2 * PI / P.caps, ro = P.caps > 1 ? P.spread * r * Math.sqrt(q()) : 0, ca = ro * Math.cos(an), sa = ro * Math.sin(an), xa = [x0[0] + dl * m[0] + ca * t1[0] + sa * t2[0], x0[1] + dl * m[1] + ca * t1[1] + sa * t2[1], x0[2] + dl * m[2] + ca * t1[2] + sa * t2[2]]; put({ u: toU(xa), x: xa, r, c: 1 }); }
          // where the ground falls away beside it, or under it, a centre in that air: the skin ends at the edge and does not stand out over it
          const gd = P.guard * r, open = (p) => cls(p[0], p[1] - 1.2 * r, p[2]) === 1 && !inRock(p[0], p[1], p[2]) && !inRock(p[0], p[1] - 1.2 * r, p[2]);
          for (let e = 0; e < 8; e++) { const pg = [xu[0] + gd * Math.cos(e * PI / 4), xu[1], xu[2] + gd * Math.sin(e * PI / 4)]; if (open(pg)) put({ u: toU(pg), x: pg, r, c: 1 }); }
          { const pg = [xu[0], xu[1] - gd, xu[2]]; if (cls(pg[0], pg[1], pg[2]) === 1 && !inRock(pg[0], pg[1], pg[2])) put({ u: toU(pg), x: pg, r, c: 1 }); } } if (!ok) failed++; } }
    const tSeed = Date.now() - t0 - tSettle;

    // THE STONES. Each centre in the drawn sediment takes its room from its neighbours, is cut off at the rock, and opens against the stones beside it.
    const built = (s) => s.c === 2 || (s.c === 3 && P.floor), cells = [], rmaxw = rmax * rmax;
    for (const s of seeds) { if (!built(s)) continue; const L = P.box * s.r, u = s.u, Cn = (a, b, c) => [u[0] + (2 * a - 1) * L, u[1] + (2 * b - 1) * L, u[2] + (2 * c - 1) * L];
      let f = [{ pts: [Cn(0, 0, 1), Cn(1, 0, 1), Cn(1, 1, 1), Cn(0, 1, 1)], nb: -1 }, { pts: [Cn(0, 0, 0), Cn(1, 0, 0), Cn(1, 1, 0), Cn(0, 1, 0)], nb: -1 }, { pts: [Cn(0, 0, 0), Cn(0, 1, 0), Cn(0, 1, 1), Cn(0, 0, 1)], nb: -1 }, { pts: [Cn(1, 0, 0), Cn(1, 1, 0), Cn(1, 1, 1), Cn(1, 0, 1)], nb: -1 }, { pts: [Cn(0, 1, 0), Cn(1, 1, 0), Cn(1, 1, 1), Cn(0, 1, 1)], nb: -1 }, { pts: [Cn(0, 0, 0), Cn(1, 0, 0), Cn(1, 0, 1), Cn(0, 0, 1)], nb: -1 }];
      let rho = L * Math.sqrt(3); const Dm = rho + Math.sqrt(rho * rho + Math.max(0, rmaxw - s.w)), nbn = Math.ceil(Dm / hb), i0 = Math.floor(u[0] / hb), j0 = Math.floor(u[1] / hb), kk0 = Math.floor(u[2] / hb), cand = [];
      for (let i = i0 - nbn; i <= i0 + nbn; i++) for (let j = j0 - nbn; j <= j0 + nbn; j++) for (let k = kk0 - nbn; k <= kk0 + nbn; k++) { const Lh = hash.get(hk(i, j, k)); if (!Lh) continue; for (const t of Lh) { if (t === s) continue; const D2 = (t.u[0] - u[0]) ** 2 + (t.u[1] - u[1]) ** 2 + (t.u[2] - u[2]) ** 2, w = (D2 + s.w - t.w) / (2 * Math.sqrt(D2)); if (w < rho) cand.push([w, t]); } }
      if (!P.stones && !cand.some((o) => o[1].c === 1 || (o[1].c === 3 && !P.floor))) continue;
      cand.sort((a, b) => a[0] - b[0]);
      for (const [w, t] of cand) { if (w > rho) break; const f2 = cut(f, [2 * (t.u[0] - u[0]), 2 * (t.u[1] - u[1]), 2 * (t.u[2] - u[2])], t.uu - s.uu - t.w + s.w, t.id); if (f2 === f) continue; f = f2; if (f.length < 4) break; rho = 0; for (const g of f) for (const p of g.pts) { const e = Math.hypot(p[0] - u[0], p[1] - u[1], p[2] - u[2]); if (e > rho) rho = e; } }
      if (f.length < 4) continue; f = f.map((g) => ({ pts: g.pts.map(toX), nb: g.nb }));
      // off at the rock: at the face of that rock which lies furthest between the stone's centre and the rock
      const x = s.x, near = P.stones ? nearRocks(x[0], x[1], x[2]) || [] : []; let dead = false;
      for (const o of near) { const pl = o.pl; let bd = -1e9, bj = -1; for (let j = 0; j < pl.length; j += 4) { const e = pl[j] * x[0] + pl[j + 1] * x[1] + pl[j + 2] * x[2] - pl[j + 3]; if (e > bd) { bd = e; bj = j; } } if (bd <= 0) { dead = true; break; }
        let f2 = f; for (let j = 0; j < pl.length && f2.length >= 4; j += 4) f2 = cut(f2, [pl[j], pl[j + 1], pl[j + 2]], pl[j + 3], -9); if (f2.length < 4) continue;
        f = cut(f, [-pl[bj], -pl[bj + 1], -pl[bj + 2]], -(pl[bj + 3] - Math.min(P.sink * s.r, 0.8 * bd)), -7); if (f.length < 4) break; }
      if (dead || f.length < 4) continue; if (P.stones) { f = cut(f, [0, -1, 0], -(ground(x[2]) - P.sink * s.r), -8); if (f.length < 4) continue; }
      cells.push({ s, raw: f }); }
    // open: a side with nothing drawn against it. A stone with no open side is buried and is not drawn.
    const isOpen = (nb) => nb === -1 || (nb >= 0 && !built(seeds[nb])), key = (p) => Math.round(p[0] * 1e5) + ',' + Math.round(p[1] * 1e5) + ',' + Math.round(p[2] * 1e5), ek = (a, b) => { const p = key(a), r = key(b); return p < r ? p + '|' + r : r + '|' + p; };
    let wedges = 0, buried = 0; const out = [];
    for (const c of cells) { let Fn = finish(c.raw); if (Fn.faces.length < 4) continue; if (!Fn.faces.some((g) => isOpen(g.nb))) { buried++; c.buried = true; c.faces = Fn.faces; continue; }
      if (P.stones && P.gape > 0) { const em = new Map(); for (const g of Fn.faces) for (let i = 0; i < g.pts.length; i++) { const k = ek(g.pts[i], g.pts[(i + 1) % g.pts.length]); if (!em.has(k)) em.set(k, []); em.get(k).push(g); } const cuts = [];
        for (const g of Fn.faces) { if (g.nb < 0 || isOpen(g.nb)) continue; const ex = []; let m = [0, 0, 0]; for (let i = 0; i < g.pts.length; i++) { const a = g.pts[i], b = g.pts[(i + 1) % g.pts.length]; if (em.get(ek(a, b)).some((o) => o !== g && isOpen(o.nb))) { ex.push(a, b); m = [m[0] + a[0] + b[0], m[1] + a[1] + b[1], m[2] + a[2] + b[2]]; } } if (!ex.length) continue;
          const cg = [0, 1, 2].map((i) => g.pts.reduce((o, p) => o + p[i], 0) / g.pts.length), n = g.n; let e = sub(m.map((v) => v / ex.length), cg); const dn = dot(e, n); e = [e[0] - dn * n[0], e[1] - dn * n[1], e[2] - dn * n[2]]; const el = Math.hypot(e[0], e[1], e[2]); if (el < 0.05 * c.s.r) continue; e = e.map((v) => v / el);
          const sOut = Math.max(...ex.map((p) => dot(e, p))), sMin = Math.min(...g.pts.map((p) => dot(e, p))); if (sOut - sMin < 0.15 * c.s.r) continue; const a0 = Math.min(c.s.id, g.nb), a1 = Math.max(c.s.id, g.nb), r = rng(seed * 1297 + a0 * 3571 + a1 * 31 + (c.s.id < g.nb ? 5 : 11));
          const bite = P.bite[0] + (P.bite[1] - P.bite[0]) * r(), a = P.gape * (0.4 + 0.6 * r()) * rad, sh = sOut - bite * (sOut - sMin), h = [0, 1, 2].map((i) => cg[i] + (sh - dot(e, cg)) * e[i]), n2 = [0, 1, 2].map((i) => Math.cos(a) * n[i] + Math.sin(a) * e[i]); cuts.push({ n: n2, c: dot(n2, h), j: g.nb }); }
        if (cuts.length) { let f = Fn.faces.map((g) => ({ pts: g.pts, nb: g.nb })); for (const k of cuts) { const f2 = cut(f, k.n, k.c, -100 - k.j); if (f2 !== f && f2.length >= 4) { f = f2; wedges++; } } Fn = finish(f); } }
      c.faces = Fn.faces; out.push(c); }
    // a stone with no other stone against it is not a deposit: it is left out (`strays`: kept)
    let strays = 0; const shown = P.strays ? out : out.filter((c) => { if (c.faces.some((g) => g.nb >= 0 && built(seeds[g.nb]) || g.nb <= -100)) return true; strays++; c.stray = true; return false; });
    // the picture: open sides and the sides of the wedges
    const pos = [], nrm = [], col = [], idx = []; let nv = 0, tris = 0;
    const isShown = new Set(shown.map((c) => c.s.id)), inAir = (g) => { const m = [0, 0, 0]; for (const p of g.pts) { m[0] += p[0]; m[1] += p[1]; m[2] += p[2]; } const k = 1 / g.pts.length; return cls(m[0] * k, m[1] * k, m[2] * k) === 1 && !inRock(m[0] * k, m[1] * k, m[2] * k); };
    for (const c of shown) { const rv = rng(seed * 9173 + c.s.id * 31 + 5)(), v = P.stones ? 0.92 + 0.22 * rv : P.tone * (1 - P.vary + 2 * P.vary * rv), tone = [0.37 * v, 0.385 * v, 0.42 * v]; for (const g of c.faces) { if (P.stones ? !(isOpen(g.nb) || g.nb <= -100) : g.nb >= 0 && isOpen(g.nb) ? false : g.nb >= 0 && isShown.has(g.nb) ? true : !inAir(g)) continue; const v0 = nv; for (const p of g.pts) { pos.push(p[0], p[1], p[2]); nrm.push(g.n[0], g.n[1], g.n[2]); col.push(tone[0], tone[1], tone[2]); nv++; } for (let i = 1; i < g.pts.length - 1; i++) { idx.push(v0, v0 + i, v0 + i + 1); tris++; } } }
    Object.assign(stat, { centres: seeds.length, notSet: failed, stones: cells.length, buried, strays, drawn: shown.length, wedges, tris, msSettle: tSettle, msCentres: tSeed, ms: Date.now() - t0 });
    const mesh = () => ({ name: 'sediment', pos: new Float32Array(pos), nrm: new Float32Array(nrm), col: new Float32Array(col), idx: new Uint32Array(idx) });
    return { P, stat, mesh, cells, seeds, cls, inRock }; }

  const api = { Build };
  if (node) module.exports = api; else root.Sediment = api;
})(typeof self !== 'undefined' ? self : this);
