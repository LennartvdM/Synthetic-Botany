// TERRAIN. A piece of land, 2 x `L` metres square, of two materials: rock and earth. Nowhere is the ground kept as
// one height for each place: every place in plan has a column, and a column holds any number of open stretches one
// above another, each with rock under it, rock or sky over it, and its own depth of earth. So there can be ground on
// a shelf of rock and ground again under that shelf.
//
//   THE LAND BEFORE. Hills: a smooth surface made of two long waves (`base`, `relief`, `hills`). Everything under it
//     is earth, except where there is rock.
//   THE ROCK. Layers lying in the hills one above another (`layers`, the lowest starting at `first`, each `thick`, with
//     `gap` of earth between one and the next), each tilted a little (`dip`). A layer is missing from part of the land
//     (`lens`: how much) and ends bluntly there (`blunt`). Then the whole is folded by a few shears, as the cliff is
//     (`order`, `steep`, `wave`): up and down by where a place lies in plan, sideways by how high it lies. To ask
//     whether a place is rock, the shears are undone, last first. Under everything there is rock (the lowest 3 m), and
//     no rock comes nearer the hills' surface than `cover`. FOLDED WITH THE HILLS (`fold`, off unless asked for): before the shears the rock
//     is lifted and lowered by the hills' own two waves, that share of them, so a layer arches over a hill as the ground does.
//     There are no feather edges: where a layer is less than
//     `least` through it is not there, and rock less than three boxes of the grid through, or joined to nothing, is gone.
//     NOT ALL ALIKE (off unless asked for). `layers` 0: as many layers as the hills hold. `skew` over 0: thicknesses, gaps and
//     benches are drawn by ratio with most near the low end of their range, so a few are large. `swell`: a layer thins and
//     thickens along itself, by up to that share, never to under `thinnest`. `clear`: a layer stands back from the one below
//     by what the earth between them needs to come to rest, besides its bench. `tread`: a bench is as wide as the face under it is
//     high, times a ratio, and the valley's floor goes by the lowest face. `hollow`: a face is eaten back from its foot by a share
//     of its own height, under the lip left at its top. `beds`: a layer is a pile of beds of differing softness, and the hollow goes
//     bed by bed, each eaten by its softness times the rock over it: level roofs, and ledges part way up.
//     THE FACE NEED NOT BE A FLAT WALL (all off unless asked for; set out where they are written, below): `joints` and `uneven`,
//     `fray`, `gully`, `lean` come of a rule of the rock. `ramp`, `steps` and `bends` are put there because a way up or a turn
//     was wanted: they are choices laid on the face, not things that came out of anything.
//   THE VALLEY. A line wanders across the land (`wander`). The land is taken away from it down to `floor`, but each
//     layer only as far as its own FACE: the lowest `bed` from the line, each one over it a `bench` further still, more
//     in some stretches and less in others (`along`), now and then not at all, so that it stands over the one below.
//     A face is square to its layer (it is set in the unfolded rock, so the folds lean it in and out). The earth goes
//     further than the rock: everything over a layer's top is gone as far as the face of the next layer up, and `under`
//     beyond that, in under its lip. So the height of the valley's sides is carried by the faces of the layers, and
//     between one face and the next the ground is the top of a layer.
//     (Before this the valley was one smooth trough, `deep` and `wide`, cut less wide in rock than in earth by `hard`:
//     that left layers 3 to 6 m thick standing 20 m out as rounded tongues. Retracted; see LOG.)
//   THE EARTH SETTLES. Earth stands no steeper than `rest`. Where its surface is steeper toward a neighbouring column,
//     it runs that way: onto whatever open stretch of that column lies at that height, a shelf, the ground under a
//     shelf, or down a drop. It cannot pass through rock, and it cannot hang.
//   SOME COMES BACK (`back`, metres, on every place open to the sky). Then it settles again. On a shelf it stays as
//     far as the shelf holds it; over the shelf's edge it falls to the next one down and runs in under the lip.
//
// What is drawn: one surface round rock and earth together, found on the grid (`d`), with the land's four sides cut
// straight so that the inside can be seen. Rock grey; earth one green where it is gentle enough to stand on
// (`walk`, degrees), a darker one where it lies steeper, up to its rest, and tan where it is steeper still. The colours are a way of looking, nothing more.
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const G = node ? require('../029-rocks/geology.js') : root.Geology;
  const { rng } = G, rad = Math.PI / 180, TAU = 2 * Math.PI;
  const DEF = { L: 80, top: 72, d: 1, base: 42, relief: 8, hills: [70, 150], layers: 4, first: 4, gap: [4, 7], thick: [7, 11], skew: 0, swell: 0, thinnest: 6, clear: 0, tread: 0, hollow: 0, beds: 0, joints: 0, uneven: 0, master: 0, fold: 0, fray: 0, gully: 0, lean: 0, ramp: 0, steps: 0, bends: [90, 160], lens: 0.3, blunt: 0.15, least: 4, cover: 1.5, dip: 0.05, order: 'yzyx', steep: 0.2, wave: [30, 80],
    floor: 5, bed: [8, 16], bench: [10, 24], along: [40, 90], under: [3, 9], wander: 14, rest: 33, back: 0.4, sweeps: 3000, walk: 28 };

  function Build(spec, seed) { const P = Object.assign({}, DEF, spec || {}), q = rng(seed * 1973 + 41), pick = (r) => r[0] + (r[1] - r[0]) * q(), L = P.L, d = P.d, nx = Math.round(2 * L / d), nz = nx, ny = Math.round(P.top / d), t0 = Date.now();
    const plan = (r) => { const l = pick(r), th = q() * TAU; return [TAU / l * Math.cos(th), TAU / l * Math.sin(th), q() * TAU]; }, wv = (w, x, z) => Math.sin(w[0] * x + w[1] * z + w[2]);
    // the hills
    const h1 = plan(P.hills), h2 = plan([P.hills[0] * 0.5, P.hills[1] * 0.5]), S0 = (x, z) => P.base + P.relief * (0.65 * wv(h1, x, z) + 0.35 * wv(h2, x, z));
    // the shears: [axis, a, b, phase, amount]
    const sh = []; for (const ch of P.order) { const a = 'xyz'.indexOf(ch); if (a < 0) continue; const l = pick(P.wave); if (a === 1) { const w = plan([l, l]); sh.push([1, w[0], w[1], w[2], (0.7 + 0.6 * q()) * P.steep * l / TAU]); } else sh.push([a, TAU / l, (q() < 0.5 ? -1 : 1) * TAU / pick([60, 140]), q() * TAU, (0.7 + 0.6 * q()) * P.steep * l / TAU]); }
    const unfold = (x, y, z) => { for (let k = sh.length - 1; k >= 0; k--) { const s = sh[k]; if (s[0] === 1) y -= s[4] * Math.sin(s[1] * x + s[2] * z + s[3]); else if (s[0] === 2) z -= s[4] * Math.sin(s[1] * y + s[2] * x + s[3]); else x -= s[4] * Math.sin(s[1] * y + s[2] * z + s[3]); } if (P.fold) y -= P.fold * (S0(x, z) - P.base); return [x, y, z]; };
    // the layers: [middle, half thickness, dip along x, dip along z, its lens, its bench, how the bench runs along, its undercut, how that runs along]
    // (`skew` 0: a thickness, a gap or a bench is drawn evenly from its range. Over 0: by ratio, and the more `skew` the more of them near the low end, so a few are large and most are not. `layers` 0: as many as the hills hold.)
    const draw = (r) => (P.skew > 0 ? r[0] * Math.pow(r[1] / r[0], Math.pow(q(), P.skew)) : pick(r));
    // (`clear` over 0: a layer stands back from the one below by its bench AND by what the earth between the two needs to come to rest, the gap run out at `rest`, `clear` of that (1: all). Without it a tall gap over a narrow bench pours over the face below and buries it.)
    // (`tread` [least, most]: width goes by height. A bench is that many times the thickness of the layer it lies on, and the floor's half width half as many times the lowest layer's; where in its range, by the same chance that drew it before.)
    const ly = []; { let b = P.first, gp = 0; for (let j = 0; P.layers ? j < P.layers : b < P.base + P.relief * (1 - Math.min(1, P.fold)); j++) { const t = draw(P.thick); ly.push([b + t / 2, t / 2, P.dip * (2 * q() - 1), P.dip * (2 * q() - 1), plan([60, 140]), j ? draw(P.bench) : pick(P.bed), plan(P.along), pick(P.under), plan(P.along), P.clear * gp / Math.tan(P.rest * rad)]); gp = draw(P.gap); b += t + gp; }
      if (P.tread) for (let j = ly.length - 1; j >= 0; j--) { const r = j ? P.bench : P.bed, u = (ly[j][5] - r[0]) / (r[1] - r[0]), k = P.tread[0] + (P.tread[1] - P.tread[0]) * u; ly[j][5] = j ? k * 2 * ly[j - 1][1] : 0.5 * k * 2 * ly[0][1]; } }
    const cutAt = 2 * P.lens - 1, lastBench0 = draw(P.bench), lastBench = P.tread ? (P.tread[0] + (P.tread[1] - P.tread[0]) * (lastBench0 - P.bench[0]) / (P.bench[1] - P.bench[0])) * 2 * ly[ly.length - 1][1] : lastBench0, lastAlong = plan(P.along);
    // the valley's line, and how far from it a place lies
    const vl = pick(P.bends), vp = q() * TAU, away = (x, z) => Math.abs(z - P.wander * Math.sin(TAU * x / vl + vp));
    // a layer is not the same thickness all along (`swell`: by how much of itself it thins, at most, but not to under `thinnest`): half its thickness here
    const sw = ly.map(() => plan([50, 120])), half = (k, x, z) => (P.swell > 0 ? Math.max(Math.min(ly[k][1], P.thinnest / 2), ly[k][1] * (1 - P.swell * (0.5 + 0.5 * wv(sw[k], x, z)))) : ly[k][1]);
    // HOLLOWED FROM THE FOOT (`hollow`: how deep, as a share of the layer's own thickness; 0: not). A face is eaten back most at its foot and less and less
    // toward its top, where the lip is left standing; in some stretches along the valley and not in others. So a tall face has a deep hollow under a far lip.
    // IN BEDS (`beds` [least, most]: how thick a bed is; 0: not, and the hollow is the smooth one above). A layer is a pile of beds, each of its own softness.
    // A bed is eaten back by its softness times `hollow` times the rock that lies over it in its own layer: a roof reaches no further than there is rock
    // in it to carry it. So the top bed is never eaten, a soft bed under a harder one is a hollow with a level roof, and a hard bed under a softer one is a
    // ledge part way up the face. A layer too thin for two beds is one bed, and keeps its face. (Each layer's beds: [from, to, softness, rock over it].)
    const bd = ly.map((l, k) => { if (!P.beds) return null; const qb = rng(seed * 6151 + 97 * k + 13), Tk = 2 * l[1], o = []; let y = 0; while (y < Tk - 1e-6) { let b = P.beds[0] * Math.pow(P.beds[1] / P.beds[0], qb()); if (Tk - y - b < P.beds[0]) b = Tk - y; o.push([y / Tk, (y + b) / Tk, qb(), Tk - y - b]); y += b; } return o; });
    const hw = ly.map(() => plan(P.along)), eaten = (k, u) => { if (!(P.hollow > 0)) return 0; const l = ly[k], h = half(k, u[0], u[2]), t = Math.max(0, Math.min(1, (u[1] - l[0] - l[2] * u[0] - l[3] * u[2] + h) / (2 * h))), a = Math.max(0, wv(hw[k], u[0], u[2]));
      if (bd[k]) { for (const b of bd[k]) if (t < b[1] || b[1] >= 1) return P.hollow * b[2] * b[3] * a; return 0; } return P.hollow * 2 * l[1] * a * (1 - t) * (1 - t); };
    // how far from the line layer `k` breaks off, here: the floor's half width, and a bench for every layer under it. (`k` = the number of layers: where the earth over the last one stands.)
    const face = (k, x, z) => { let D = ly[0][5] * (0.75 + 0.25 * wv(ly[0][6], x, z)); for (let j = 1; j <= k; j++) D += j < ly.length ? ly[j][5] * Math.max(-0.15, 0.35 + 0.75 * wv(ly[j][6], x, z)) + ly[j][9] * (0.8 + 0.3 * wv(ly[j][6], x, z)) : lastBench * (0.6 + 0.4 * wv(lastAlong, x, z)); return D; };
    // the level of a place: how many layers' tops lie under it (by the unfolded place)
    const level = (u) => { let k = 0; while (k < ly.length && u[1] > ly[k][0] + ly[k][2] * u[0] + ly[k][3] * u[2] + half(k, u[0], u[2])) k++; return k; };
    // THE FACE IS NOT A FLAT WALL (each of these off unless asked for; with all off the land is what it was, box for box). Each says where a layer's face stands,
    // by the place in the unfolded rock: how far behind the plain face it is (`fr`), and how high above the layer's foot (`h` of `H`).
    //   `joints` (a share of the face's height): the rock is crossed by two sets of upright planes, that far apart. A block between them is there whole or gone whole,
    //     by where its middle lies: so the face runs along the planes, in flat stretches that meet at corners.
    //   `uneven` (0 to 0.9; needs `joints`): each plane is moved from its even place by up to half that share of the spacing, so blocks are of differing widths.
    //   `master` [how many times further apart the second set is; degrees] (needs `joints`): the first set is the master joints, lying within
    //     that many degrees of the valley's run (a valley follows its master joints), and the cross joints are that many times further apart.
    //   `fray` (a share of the face's height; needs `joints`): each block holds out or gives way by its own chance, by up to that far before or behind the face:
    //     so blocks are missing from the face, and blocks stand in front of it.
    //   `gully` [how far back, as a share of the face's height; the slope of its floor in degrees; how far apart, in face heights]: at places along a face a notch
    //     goes back into it, pointed in plan, its floor rising from the face's foot at that slope.
    //   `lean` (degrees): the face stands back by that much as it rises.
    //   `ramp` [degrees; width as a share of the face's height]: a ledge that wide climbs the face at that slope, from its foot to its top and down again, along the valley.
    //   `steps` [how many; how wide a tread is for a riser's height]: the face is that many risers, each standing back from the one below by a tread.
    //   (`bends`: how long the valley line's wave is; with `wander` it says how the valley winds.)
    const shaped = P.joints > 0 || P.gully || P.lean > 0 || P.ramp || P.steps, q2 = rng(seed * 7001 + 3), MA = P.master || [1, 20], jA0 = q2(), jA = P.master ? Math.PI / 2 + (2 * jA0 - 1) * MA[1] * rad : jA0 * Math.PI, jB = jA + (60 + 30 * q2()) * rad, J1 = [Math.cos(jA), Math.sin(jA)], J2 = [Math.cos(jB), Math.sin(jB)], jDet = J1[0] * J2[1] - J1[1] * J2[0];
    const hsh = (a, b, c, e) => { let n = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1274126177) + Math.imul(e, 1103515245) + Math.imul(seed, 974711)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; return (n >>> 0) / 4294967296; };
    const lineAt = (x) => P.wander * Math.sin(TAU * x / vl + vp), kept = new Map();
    const pl = (k, a, i) => i + P.uneven * (hsh(k, a, i, 41) - 0.5), cell = (k, a, p) => { let i = Math.floor(p); if (P.uneven > 0) { if (p < pl(k, a, i)) i--; else if (p >= pl(k, a, i + 1)) i++; } return i; };
    const jointed = (k, x, z) => { const b = Math.max(4, P.joints * 2 * ly[k][1]), b2 = MA[0] * b, p1 = (J1[0] * x + J1[1] * z) / b, p2 = (J2[0] * x + J2[1] * z) / b2, i = cell(k, 1, p1), j = cell(k, 2, p2), a1 = pl(k, 1, i), a2 = pl(k, 2, j), w1 = (pl(k, 1, i + 1) - a1) * b, w2 = (pl(k, 2, j + 1) - a2) * b2, f1 = (p1 - a1) * b, f2 = (p2 - a2) * b2;
      const is = (i2, j2) => { const key = (k * 8192 + i2 + 4096) * 8192 + j2 + 4096; let v = kept.get(key); if (v === undefined) { const c1 = 0.5 * (pl(k, 1, i2) + pl(k, 1, i2 + 1)) * b, c2 = 0.5 * (pl(k, 2, j2) + pl(k, 2, j2 + 1)) * b2, cx = (c1 * J2[1] - c2 * J1[1]) / jDet, cz = (c2 * J1[0] - c1 * J2[0]) / jDet; v = away(cx, cz) - face(k, cx, cz) - P.fray * 2 * ly[k][1] * (2 * hsh(k, i2, j2, 11) - 1) > 0 ? 1 : 0; kept.set(key, v); } return v; };
      const me = is(i, j); let m = 1e9; if (is(i - 1, j) !== me) m = Math.min(m, f1); if (is(i + 1, j) !== me) m = Math.min(m, w1 - f1); if (is(i, j - 1) !== me) m = Math.min(m, f2); if (is(i, j + 1) !== me) m = Math.min(m, w2 - f2);
      if (m > 1e8) { for (const [a, c] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) if (is(i + a, j + c) !== me) m = Math.min(m, Math.hypot(a < 0 ? f1 : w1 - f1, c < 0 ? f2 : w2 - f2)); }
      if (m > 1e8) m = Math.max((1 - P.uneven) * b + Math.min(f1, w1 - f1, f2, w2 - f2), Math.abs(away(x, z) - face(k, x, z))); return me ? m : -m; };
    const tanL = Math.tan(P.lean * rad), cosL = Math.cos(P.lean * rad), GU = P.gully || [0, 30, 2.5], tanG = Math.tan(GU[1] * rad), cosG = Math.cos(GU[1] * rad), RA = P.ramp || [18, 0.3], ST = P.steps || [0, 1];
    // the notch of a gully here: how far back it goes at this place along the face (0: none here)
    const notch = (k, s, side, H) => { const g = GU[2] * H, c = Math.floor(s / g); let N = 0; for (let a = c - 1; a <= c + 1; a++) { if (hsh(k, a, side, 23) > 0.75) continue; const at = (a + 0.2 + 0.6 * hsh(k, a, side, 29)) * g, D = GU[0] * H * (0.5 + 0.5 * hsh(k, a, side, 31)), w = Math.min(0.5 * D, 0.45 * g); N = Math.max(N, D * (1 - Math.abs(s - at) / w)); } return N; };
    // the height of the climbing ledge here
    const ledge = (k, s, side, H) => { const run = 1.25 * H / Math.tan(RA[0] * rad), p = s / (2 * run) + hsh(k, side, 0, 37), f = p - Math.floor(p); return H * Math.max(0, Math.min(1, 1.25 * (1 - Math.abs(2 * f - 1)) - 0.125)); };
    // where a place stands to the face of layer `k`: [how far behind the plain or jointed face, how high over the layer's foot, the layer's thickness here, which side of the line]
    const stand = (k, u, aw) => { const l = ly[k], hf = half(k, u[0], u[2]); return [P.joints > 0 ? jointed(k, u[0], u[2]) : aw - face(k, u[0], u[2]), Math.max(0, Math.min(2 * hf, u[1] - l[0] - l[2] * u[0] - l[3] * u[2] + hf)), 2 * hf, u[2] >= lineAt(u[0]) ? 1 : 0]; };
    // rock behind the face of layer `k`: positive inside, by about how far
    const wallAt = (k, u, aw) => { if (!shaped) return aw - face(k, u[0], u[2]) - eaten(k, u); const [fr, h, H, side] = stand(k, u, aw), e = eaten(k, u); let v;
      if (P.steps) { const n = ST[0], W = ST[1] * H / n; v = -1e9; for (let m = 0; m < n; m++) v = Math.max(v, Math.min(fr - m * W - e, m === n - 1 ? 1e9 : (m + 1) * H / n - h)); } else v = (fr - h * tanL) * cosL - e;
      if (P.gully) { const N = notch(k, u[0], side, H); if (N > 0) v = Math.min(v, Math.max(fr - N, (fr * tanG - h) * cosG)); }
      if (P.ramp) v = Math.min(v, Math.max(fr - Math.max(3.5, RA[1] * H), ledge(k, u[0], side, H) - h)); return v; };
    // and the earth before it: is this place in front of the face of layer `k`, or in under its lip
    const frontOf = (k, u, aw, und) => { const [fr, h, H, side] = stand(k, u, aw), set = P.steps ? Math.min(ST[0] - 1, Math.floor(h / H * ST[0])) * ST[1] * H / ST[0] : h * tanL; if (fr - set < Math.max(und, eaten(k, u))) return true;
      if (P.gully) { const N = notch(k, u[0], side, H); if (fr < N && h > fr * tanG) return true; } return !!P.ramp && fr < Math.max(3.5, RA[1] * H) && h > ledge(k, u[0], side, H); };
    // is the earth gone from here? Above the floor, and nearer the line than the face of the layer over it and that layer's undercut besides.
    const gone = (x, y, z) => { if (y <= P.floor) return false; const u = unfold(x, y, z), k = level(u); if (shaped && k < ly.length) return frontOf(k, u, away(u[0], u[2]), ly[k][7] * (0.5 + 0.5 * wv(ly[k][8], u[0], u[2]))); return away(u[0], u[2]) < face(k, u[0], u[2]) + (k < ly.length ? Math.max(ly[k][7] * (0.5 + 0.5 * wv(ly[k][8], u[0], u[2])), eaten(k, u)) : 0); };
    // rock: positive inside, by about how far
    const rockAt = (x, y, z) => { let r = 3 - y; const cap = S0(x, z) - P.cover - y; if (cap <= r) return r; const u = unfold(x, y, z), aw = away(u[0], u[2]);
      for (let k = 0; k < ly.length; k++) { const l = ly[k], w = Math.max(0, Math.min(1, (wv(l[4], u[0], u[2]) - cutAt) / P.blunt)); const th = half(k, u[0], u[2]) * w * w * (3 - 2 * w), dy = u[1] - l[0] - l[2] * u[0] - l[3] * u[2]; let v = th - Math.abs(dy); if (v <= r) continue;
        // no feather edges: where the layer, between its bottom and its top or the hill's surface if that is lower, is less than `least` through, it is not there
        v = Math.min(v, cap, Math.min(2 * th, th + dy + cap) - P.least, Math.max(wallAt(k, u, aw), P.floor - y)); if (v > r) r = v; } return r; };

    // THE COLUMNS. Rock is asked for at the middle of every box of the grid; each column's open stretches follow from it.
    const RV = new Float32Array(nx * nz * ny), cs = new Int32Array(nx * nz + 1), Fa = [], Ca = [], Ha = [], col = [];
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const c = i * nz + k, x = -L + (i + 0.5) * d, z = -L + (k + 0.5) * d, o = c * ny;
      for (let j = 0; j < ny; j++) { const y = (j + 0.5) * d; RV[o + j] = rockAt(x, y, z); } }
    // NOTHING THIN. Rock less than three boxes of the grid through, any way, is gone: a skin or a feather edge of rock does not last.
    let thin = 0; { const N = nx * nz * ny, sx = nz * ny, sz = ny, er = new Uint8Array(N), R = (i, k, j) => i < 0 || i >= nx || k < 0 || k >= nz || j < 0 || j >= ny || RV[(i * nz + k) * ny + j] > 0;
      for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) if (R(i, k, j) && R(i - 1, k, j) && R(i + 1, k, j) && R(i, k - 1, j) && R(i, k + 1, j) && R(i, k, j - 1) && R(i, k, j + 1)) er[(i * nz + k) * ny + j] = 1;
      const E = (i, k, j) => i < 0 || i >= nx || k < 0 || k >= nz || j < 0 || j >= ny || er[(i * nz + k) * ny + j] === 1;
      for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) { const v = (i * nz + k) * ny + j; if (!(RV[v] > 0)) continue; let ok = false; for (let a = -1; a <= 1 && !ok; a++) for (let b = -1; b <= 1 && !ok; b++) for (let c = -1; c <= 1 && !ok; c++) if (E(i + a, k + b, j + c)) ok = true; if (!ok) { er[v] = 2; thin++; } }
      for (let v = 0; v < N; v++) if (er[v] === 2) RV[v] = -0.5; }
    // NOTHING HANGS IN THE AIR. Rock that is not joined to the ground under the land, through rock or through earth that was not taken, is gone as well.
    let hung = 0; { const N = nx * nz * ny, seen = new Uint8Array(N), st = new Int32Array(N); let n = 0; const solid = (v) => { if (RV[v] > 0) return true; const c = (v / ny) | 0, j = v - c * ny, i = (c / nz) | 0, k = c - i * nz, x = -L + (i + 0.5) * d, z = -L + (k + 0.5) * d, y = (j + 0.5) * d; return y < S0(x, z) && !gone(x, y, z); };
      for (let c = 0; c < nx * nz; c++) { seen[c * ny] = 1; st[n++] = c * ny; } const sx = nz * ny, sz = ny;
      while (n) { const v = st[--n], c = (v / ny) | 0, j = v - c * ny, i = (c / nz) | 0, k = c - i * nz; for (let a = 0; a < 6; a++) { if ((a === 0 && i === 0) || (a === 1 && i === nx - 1) || (a === 2 && k === 0) || (a === 3 && k === nz - 1) || (a === 4 && j === 0) || (a === 5 && j === ny - 1)) continue; const w = v + [-sx, sx, -sz, sz, -1, 1][a]; if (seen[w]) continue; seen[w] = 1; if (solid(w)) st[n++] = w; } }
      for (let v = 0; v < N; v++) if (RV[v] > 0 && !seen[v]) { RV[v] = -0.5; hung++; } }
    let F, C, H, NS; const columns = () => { Fa.length = Ca.length = Ha.length = col.length = 0;
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const c = i * nz + k, x = -L + (i + 0.5) * d, z = -L + (k + 0.5) * d, s0 = S0(x, z), o = c * ny; cs[c] = Fa.length;
      for (let j = 0; j < ny; j++) { if (RV[o + j] > 0) continue; let j1 = j; while (j1 < ny && RV[o + j1] <= 0) j1++;
        const F = j === 0 ? 0 : (j - 0.5 + RV[o + j - 1] / (RV[o + j - 1] - RV[o + j])) * d, C = j1 >= ny ? 1e9 : (j1 - 0.5 + RV[o + j1 - 1] / (RV[o + j1 - 1] - RV[o + j1])) * d;
        let e = Math.min(C, s0); for (let y = (Math.floor(F / d) + 0.5) * d; y < e; y += d) if (y > F && gone(x, y, z)) { e = y - 0.5 * d; break; } Fa.push(F); Ca.push(C); Ha.push(Math.max(0, e - F)); col.push(c); j = j1; } }
    cs[nx * nz] = Fa.length; F = Float64Array.from(Fa); C = Float64Array.from(Ca); H = Float64Array.from(Ha); NS = F.length; }; columns();
    const siteAt = (c, y) => { for (let t = cs[c]; t < cs[c + 1]; t++) if (y >= F[t] && y < C[t]) return t; return -1; };

    // SETTLING. Each stretch in turn: toward whichever neighbour its surface stands steepest over, more than `rest` allows, it gives up most of the surplus.
    const tanR = Math.tan(P.rest * rad), NB = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]], ND = NB.map((v) => d * Math.hypot(v[0], v[1]));
    const settle = () => { let n = 0; for (; n < P.sweeps; n++) { let moved = 0; for (let u = 0; u < NS; u++) { const s = n & 1 ? NS - 1 - u : u; if (H[s] < 1e-4) continue; const c = col[s], i = (c / nz) | 0, k = c - i * nz, si = F[s] + H[s]; let best = -1, be = 0.02;
          for (let a = 0; a < 8; a++) { const i2 = i + NB[a][0], k2 = k + NB[a][1]; if (i2 < 0 || i2 >= nx || k2 < 0 || k2 >= nz) continue; const c2 = i2 * nz + k2; for (let t = cs[c2]; t < cs[c2 + 1]; t++) { if (C[t] <= F[s] + 1e-3 || F[t] >= si - 1e-3) continue; const e = si - F[t] - H[t] - tanR * ND[a]; if (e > be && C[t] - F[t] - H[t] > 1e-3) { be = e; best = t; } } }
          if (best < 0) continue; const m = Math.min(H[s], 0.4 * be, C[best] - F[best] - H[best]); H[s] -= m; H[best] += m; moved += m; } if (moved < 0.5) break; } return n; };
    const vol = () => { let v = 0; for (let s = 0; s < NS; s++) v += H[s]; return v * d * d; };
    // AND NOTHING IS LEFT HANGING. Rock that was joined to the ground only through earth is asked again once the earth has come to rest: if the earth has gone from it,
    // so that it is joined to the ground neither through rock nor through earth as it now lies, it is gone too, and the earth is laid and settled afresh without it. Until nothing is.
    // (Before this the earth was asked only as it lay at first, and a piece it then ran out from under stayed where it was, in the air.)
    const left = () => { const N = nx * nz * ny, sx = nz * ny, sz = ny, seen = new Uint8Array(N), st = new Int32Array(N), ea = new Uint8Array(N); let n = 0, m = 0;
      for (let c = 0; c < nx * nz; c++) { let t = cs[c]; for (let j = 0; j < ny; j++) { const y = (j + 0.5) * d; while (t < cs[c + 1] - 1 && y >= C[t]) t++; if (t < cs[c + 1] && y >= F[t] && y < F[t] + H[t]) ea[c * ny + j] = 1; } }
      for (let c = 0; c < nx * nz; c++) { seen[c * ny] = 1; st[n++] = c * ny; }
      while (n) { const v = st[--n], c = (v / ny) | 0, j = v - c * ny, i = (c / nz) | 0, k = c - i * nz; for (let a = 0; a < 6; a++) { if ((a === 0 && i === 0) || (a === 1 && i === nx - 1) || (a === 2 && k === 0) || (a === 3 && k === nz - 1) || (a === 4 && j === 0) || (a === 5 && j === ny - 1)) continue; const w = v + [-sx, sx, -sz, sz, -1, 1][a]; if (seen[w]) continue; seen[w] = 1; if (RV[w] > 0 || ea[w]) st[n++] = w; } }
      for (let v = 0; v < N; v++) if (RV[v] > 0 && !seen[v]) { RV[v] = -0.5; m++; } return m; };
    let v0, n1, n2, hungLater = 0; for (;;) { v0 = vol(); n1 = settle(); if (P.back > 0) for (let c = 0; c < nx * nz; c++) { const t = cs[c + 1] - 1; if (t >= cs[c] && C[t] > 1e8) H[t] += P.back; } n2 = P.back > 0 ? settle() : 0; const m = left(); if (!m) break; hungLater += m; columns(); }

    // WHAT CAME OF IT, counted by area in plan. Ground: earth at least 0.2 deep, no steeper than `walk`, with 2 m clear over it.
    // "on a shelf": such ground with 2 m of air somewhere under it in the same column. "under rock": such ground with rock over it.
    const slopeOf = (s) => { const c = col[s], i = (c / nz) | 0, k = c - i * nz, si = F[s] + H[s]; let g = 0; for (let a = 0; a < 4; a++) { const i2 = i + NB[a][0], k2 = k + NB[a][1]; if (i2 < 0 || i2 >= nx || k2 < 0 || k2 >= nz) continue; const t = siteAt(i2 * nz + k2, Math.min(si, C[s]) - 1e-3); if (t < 0) continue; g = Math.max(g, Math.abs(si - F[t] - H[t]) / d); } return g; };
    const tanW = Math.tan(P.walk * rad); let ground = 0, onShelf = 0, underRock = 0, both = 0, bare = 0; for (let s = 0; s < NS; s++) { if (C[s] - F[s] - H[s] < 2) continue; if (H[s] < 0.2) { if (C[s] > 1e8) bare++; continue; } if (slopeOf(s) > tanW) continue; ground++; let sh2 = false; for (let t = cs[col[s]]; t < s; t++) if (C[t] - F[t] - H[t] >= 2) sh2 = true; const ur = C[s] < 1e8; if (sh2) onShelf++; if (ur) underRock++; if (sh2 && ur) both++; }
    const a2 = d * d, stat = { columns: nx * nz, stretches: NS, thin, hung, hungLater, earthBefore: Math.round(v0), earth: Math.round(vol()), sweeps: [n1, n2], ground: Math.round(ground * a2), onShelf: Math.round(onShelf * a2), underRock: Math.round(underRock * a2), shelfUnderRock: Math.round(both * a2), bareRockTop: Math.round(bare * a2), ms: Date.now() - t0 };
    return { P, nx, ny, nz, d, RV, cs, F, C, H, col, siteAt, S0, rockAt, gone, layers: ly.map((l) => [+(l[0] - l[1]).toFixed(1), +(2 * l[1]).toFixed(1), +l[5].toFixed(1)]), beds: bd.map((o) => o && o.map((b) => [+(b[1] - b[0]).toFixed(2), +b[2].toFixed(2), +b[3].toFixed(1)])), line: (x) => P.wander * Math.sin(TAU * x / vl + vp), stat }; }

  const earthCol = (P, ny) => (ny > Math.cos(P.walk * rad) ? [0.5, 0.6, 0.36] : ny > Math.cos((P.rest + 4) * rad) ? [0.43, 0.5, 0.31] : [0.66, 0.56, 0.42]);
  // THE SURFACE. One closed surface round all that is rock or earth: a point in every box of the grid the surface passes through,
  // set where the surface crosses the box's edges, and a four-sided face across every edge of the grid that has ground at one end and air at the other.
  function mesh(T) { const { P, nx, ny, nz, d, RV, cs, F, H } = T, L = P.L, NX = nx + 2, NY = ny + 1, NZ = nz + 2, V = new Float32Array(NX * NY * NZ).fill(-1), E = new Uint8Array(NX * NY * NZ);
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const c = i * nz + k; let t = cs[c]; for (let j = 0; j < ny; j++) { const y = (j + 0.5) * d, r = RV[c * ny + j], q = ((i + 1) * NZ + k + 1) * NY + j; if (r > 0) { V[q] = Math.min(2, r); continue; } while (t < cs[c + 1] - 1 && y >= T.C[t]) t++; const e = F[t] + H[t] - y; V[q] = Math.max(-2, Math.min(2, Math.max(r, e))); if (e > 0) E[q] = 1; } }
    const id = (a, b, c) => (a * NZ + c) * NY + b, cell = new Int32Array(NX * NY * NZ).fill(-1), pos = [], mat = [], idx = [], EDG = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (let a = 0; a < NX - 1; a++) for (let c = 0; c < NZ - 1; c++) for (let b = 0; b < NY - 1; b++) { const v = [], e = []; let ns = 0, ne = 0; for (let n = 0; n < 8; n++) { const q = id(a + (n & 1), b + ((n >> 1) & 1), c + ((n >> 2) & 1)); v.push(V[q]); if (V[q] > 0) { ns++; if (E[q]) ne++; } } if (ns === 0 || ns === 8) continue;
      let px = 0, py = 0, pz = 0, m = 0; for (const [u, w] of EDG) { if ((v[u] > 0) === (v[w] > 0)) continue; const t = v[u] / (v[u] - v[w]); px += (u & 1) + t * ((w & 1) - (u & 1)); py += ((u >> 1) & 1) + t * (((w >> 1) & 1) - ((u >> 1) & 1)); pz += ((u >> 2) & 1) + t * (((w >> 2) & 1) - ((u >> 2) & 1)); m++; }
      cell[id(a, b, c)] = pos.length / 3; const X = -L + (a - 0.5 + px / m) * d, Y = (b + 0.5 + py / m) * d, Z = -L + (c - 0.5 + pz / m) * d; pos.push(X, Y, Z);
      // earth or rock at this point: earth if the column it stands in has earth there, at least 0.15 deep, and the point is not over it (a point on the underside of a shelf is rock)
      const ci = Math.max(0, Math.min(nx - 1, Math.floor((X + L) / d))), ck = Math.max(0, Math.min(nz - 1, Math.floor((Z + L) / d))); let t = T.siteAt(ci * nz + ck, Y); if (t < 0) t = T.siteAt(ci * nz + ck, Y + 0.5 * d); mat.push(t >= 0 && H[t] > 0.15 && Y < F[t] + H[t] + 0.8 * d ? 1 : 0); }
    const quad = (p, q2, r, s, flip) => { if (p < 0 || q2 < 0 || r < 0 || s < 0) return; if (flip) idx.push(p, s, r, p, r, q2); else idx.push(p, q2, r, p, r, s); };
    for (let a = 0; a < NX - 1; a++) for (let c = 0; c < NZ - 1; c++) for (let b = 0; b < NY - 1; b++) { const s0 = V[id(a, b, c)] > 0;
      if (b > 0 && c > 0 && s0 !== (V[id(a + 1, b, c)] > 0)) quad(cell[id(a, b - 1, c - 1)], cell[id(a, b, c - 1)], cell[id(a, b, c)], cell[id(a, b - 1, c)], !s0);
      if (a > 0 && c > 0 && s0 !== (V[id(a, b + 1, c)] > 0)) quad(cell[id(a - 1, b, c - 1)], cell[id(a - 1, b, c)], cell[id(a, b, c)], cell[id(a, b, c - 1)], !s0);
      if (a > 0 && b > 0 && s0 !== (V[id(a, b, c + 1)] > 0)) quad(cell[id(a - 1, b - 1, c)], cell[id(a, b - 1, c)], cell[id(a, b, c)], cell[id(a - 1, b, c)], !s0); }
    const P3 = new Float32Array(pos), N3 = new Float32Array(pos.length); for (let t = 0; t < idx.length; t += 3) { const A = idx[t] * 3, B = idx[t + 1] * 3, Cc = idx[t + 2] * 3, ux = P3[B] - P3[A], uy = P3[B + 1] - P3[A + 1], uz = P3[B + 2] - P3[A + 2], wx = P3[Cc] - P3[A], wy = P3[Cc + 1] - P3[A + 1], wz = P3[Cc + 2] - P3[A + 2], n = [uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx]; for (const o of [A, B, Cc]) { N3[o] += n[0]; N3[o + 1] += n[1]; N3[o + 2] += n[2]; } }
    const col = new Float32Array(pos.length), cw = Math.cos(P.walk * rad); for (let v = 0; v < pos.length; v += 3) { const l = Math.hypot(N3[v], N3[v + 1], N3[v + 2]) || 1; N3[v] /= l; N3[v + 1] /= l; N3[v + 2] /= l; const c = mat[v / 3] ? earthCol(P, N3[v + 1]) : [0.37, 0.385, 0.42]; col[v] = c[0]; col[v + 1] = c[1]; col[v + 2] = c[2]; }
    return { name: 'terrain', pos: P3, nrm: N3, col, idx: new Uint32Array(idx), mat }; }

  // THE ROCKS (`rocks`). The land's rock is handed to the cliff's own builder (029-rocks/mass.js) as its envelope: bodies fitted
  // inside it, opened along their borders. The builder works at its own size; `scale` is how many metres one of its metres is
  // here, so at 2.5 its bodies are two and a half times a cliff's. Bodies are made only near the open: in rock no more than
  // `skin` metres from the air (earth is not air), and in air or earth no more than `near` from rock. A body stands if it is
  // held or holds on to one that is: held are those where the earth was not taken, and those at the land's four sides, where
  // the rock goes on.
  // Two things happen to standing bodies afterwards, both off unless asked for: at a lip a body breaks and the half toward the open
  // is set down below (`shed`), and bodies under thin earth come up through it (`heave`). See below, where each is done.
  // `spots`: the builder is also given every thin place near the open to try a body at (see NONE PASSED OVER).
  function rocks(T, R0, seed) { const R = Object.assign({ scale: 2.5, skin: 6, near: 5, inset: 3, spots: 0, shed: 0, shedAlong: [25, 60], keep: 1.5, far: 4, stop: 22, sink: [0.2, 0.45], heave: 0, heaveAlong: [15, 40], thinEarth: 1, light: 2.5, proud: [0.3, 0.6], lean: 25 }, R0), s = R.scale, L = T.P.L, d = T.d, { nx, ny, nz } = T, zref = L - 2 * s, M = node ? require('../029-rocks/mass.js') : root.Mass, t0 = Date.now();
    // how far every box of the grid is from open air, and from rock (counted along the grid)
    const N = nx * nz * ny, BIG = 1e4, dA = new Float32Array(N).fill(BIG), dR = new Float32Array(N).fill(BIG);
    for (let c = 0; c < nx * nz; c++) { let t = T.cs[c]; for (let j = 0; j < ny; j++) { const y = (j + 0.5) * d, v = c * ny + j; if (T.RV[v] > 0) { dR[v] = 0; continue; } while (t < T.cs[c + 1] - 1 && y >= T.C[t]) t++; if (y >= T.F[t] + T.H[t]) dA[v] = 0; } }
    const sweep = (D) => { const sx = nz * ny, sz = ny; for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) { const v = (i * nz + k) * ny + j; let m = D[v]; if (i && D[v - sx] + d < m) m = D[v - sx] + d; if (k && D[v - sz] + d < m) m = D[v - sz] + d; if (j && D[v - 1] + d < m) m = D[v - 1] + d; D[v] = m; }
      for (let i = nx - 1; i >= 0; i--) for (let k = nz - 1; k >= 0; k--) for (let j = ny - 1; j >= 0; j--) { const v = (i * nz + k) * ny + j; let m = D[v]; if (i < nx - 1 && D[v + sx] + d < m) m = D[v + sx] + d; if (k < nz - 1 && D[v + sz] + d < m) m = D[v + sz] + d; if (j < ny - 1 && D[v + 1] + d < m) m = D[v + 1] + d; D[v] = m; } }; sweep(dA); sweep(dR);
    const toW = (p) => [s * p[0], s * p[1], zref + s * p[2]], cellOf = (wx, wy, wz) => { const i = Math.floor((wx + L) / d), j = Math.floor(wy / d), k = Math.floor((wz + L) / d); return i < 0 || i >= nx || j < 0 || j >= ny || k < 0 || k >= nz ? -1 : (i * nz + k) * ny + j; }, g = (x, y, z) => { const wx = s * x, wy = s * y, wz = zref + s * z, r = T.rockAt(wx, wy, wz); if (r > 0) { const v = cellOf(wx, wy, wz); if (v >= 0 && T.RV[v] === -0.5) return 0.5 / s; } return -r / s; };
    const k3 = Math.sqrt(1 / 3), DIR14 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [k3, k3, k3], [k3, k3, -k3], [k3, -k3, k3], [k3, -k3, -k3], [-k3, k3, k3], [-k3, k3, -k3], [-k3, -k3, k3], [-k3, -k3, -k3]];
    const near = (x, y, z) => { const x0 = x, y0 = y, z0 = z, h = 0.04; for (let it = 0; it < 8; it++) { const v = g(x, y, z); if (Math.abs(v) < 0.005) break; const dx = (g(x + h, y, z) - v) / h, dy = (g(x, y + h, z) - v) / h, dz = (g(x, y, z + h) - v) / h, m = dx * dx + dy * dy + dz * dz; if (m < 1e-9) break; const st = Math.max(-1, Math.min(1, v / Math.sqrt(m))) / Math.sqrt(m); x -= dx * st; y -= dy * st; z -= dz * st; } if (Math.abs(g(x, y, z)) < 0.02) return [x, Math.max(0, y), z];
      // (Deep in a layer hardly thicker than `least` the measure of the rock is level, and stepping down it finds nothing. Then: the nearest way out of the rock along fourteen straight lines.
      // Before this such a layer took no bodies at all, and stood as bare dark rock.)
      const ins = g(x0, y0, z0) < 0; let bd = 3.2, best = null; for (const dv of DIR14) { let a = 0.1; for (; a < bd; a += 0.1) if ((g(x0 + dv[0] * a, y0 + dv[1] * a, z0 + dv[2] * a) < 0) !== ins) break; if (a >= bd) continue; let lo = a - 0.1, hi = a; for (let it = 0; it < 5; it++) { const md = 0.5 * (lo + hi); if ((g(x0 + dv[0] * md, y0 + dv[1] * md, z0 + dv[2] * md) < 0) !== ins) hi = md; else lo = md; } bd = hi; best = [x0 + dv[0] * hi, Math.max(0, y0 + dv[1] * hi), z0 + dv[2] * hi]; }
      return best || [x, Math.max(0, y), z]; };
    const skip = (x, y, z) => { const i = Math.floor((s * x + L) / d), j = Math.floor(s * y / d), k = Math.floor((zref + s * z + L) / d); if (i < 0 || i >= nx || j < 0 || j >= ny || k < 0 || k >= nz) return true; const v = (i * nz + k) * ny + j; return dA[v] > R.skin || (g(x, y, z) >= 0 && dR[v] > R.near); };
    const env = { P: { H: T.P.top / s - 1.2, deep: 2 * L / s - 2 }, g, rock: (x, y, z) => g(x, y, z) < 0, near, skip, ymax: T.P.top / s - 1.2, zmax: 0.5, field: true, held: (c, fs, x) => { const w = toW(x); return !T.gone(w[0], w[1] - 0.5, w[2]) || fs.some((f) => f.nb === -1 || f.nb === -2 || f.nb === -3 || f.nb === -4); } };
    // WHAT A LIP LETS GO (`shed`: the share of the land where lips are shedding, in stretches `shedAlong` long). There, a body of a lip with open air
    // straight under it BREAKS, along a plane through its middle that faces the nearest way out of the rock. The half toward the open goes, and is set down below.
    // The other half stays where it was: its broken side is the scar. (Before this the whole body went, and left a hole with nothing behind it.)
    const qs = rng(seed * 911 + 7), pw = (r) => { const l = r[0] + (r[1] - r[0]) * qs(), th = qs() * 6.2832; return [6.2832 / l * Math.cos(th), 6.2832 / l * Math.sin(th), qs() * 6.2832]; }, wS = pw(R.shedAlong), wS2 = pw([R.shedAlong[0] * 0.4, R.shedAlong[1] * 0.4]), wH = pw(R.heaveAlong), wH2 = pw([R.heaveAlong[0] * 0.4, R.heaveAlong[1] * 0.4]);
    const patch = (w1, w2, share, x, z) => 0.7 * Math.sin(w1[0] * x + w1[1] * z + w1[2]) + 0.3 * Math.sin(w2[0] * x + w2[1] * z + w2[2]) > Math.cos(Math.PI * share);
    const span = (b) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const f of b.faces) for (const p of f.pts) for (let a = 0; a < 3; a++) { if (p[a] < lo[a]) lo[a] = p[a]; if (p[a] > hi[a]) hi[a] = p[a]; } return [lo, hi]; };
    // NONE PASSED OVER (`spots`). The builder is given every other box of the grid that is rock one box in from the open air, in no order, to try a body at.
    if (R.spots) env.spots = () => { const o = [], qp = rng(seed * 131 + 5); for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) { if ((i + j + k) & 1) continue; const v = (i * nz + k) * ny + j; if (T.RV[v] > 0 && dA[v] === 2 * d) o.push([(-L + (i + 0.5) * d) / s, (j + 0.5) * d / s, (-L + (k + 0.5) * d - zref) / s]); }
      for (let a = o.length - 1; a > 0; a--) { const b = Math.floor(qp() * (a + 1)), t = o[a]; o[a] = o[b]; o[b] = t; } return o; };
    { const q = rng(seed * 577 + 3), W = L / s; let n = 0; for (let a = 0; a < 40000; a++) if (!skip(-W + 2 * W * q(), -0.6 + (T.P.top / s + 0.6) * q(), -env.P.deep + (env.P.deep + 2) * q())) n++; env.share = n / 40000; }
    const B = M.Build(Object.assign({ W: L / s, split: 0, airMax: 1.2, under: { env } }, R.mass || {}), seed), pos = [], nrm = [], col = [], idx = []; let nv = 0;
    // a face that lies wholly inside the land, every corner of it more than a box of the grid from the open air, is not drawn
    const under = (w) => { const v = cellOf(w[0], w[1], w[2]); return v >= 0 && dA[v] > 1.5 * d; };
    // WHAT COMES UP (`heave`: the share of the land where it happens, in patches `heaveAlong` across). A standing body with no more than
    // `thinEarth` of earth over its top and open sky over that may come up through it, the lighter the likelier (`light`: a body that size
    // comes up half the time): it stands `proud` of its own height out of the ground, leaning by up to `lean` degrees.
    // WHAT WAS LET GO is set down: it falls straight to the ground under it and goes on down the steepest way while that is steeper than
    // `stop` degrees, for `far` times its own size at most, so the heavy ones go furthest. It lies turned over, sunk in by `sink` of its
    // height. A body smaller than `keep` metres is not set down: it has gone to pieces.
    const { cs, F, C, H } = T, qd = rng(seed * 353 + 11), moved = [], rot = (ax, an) => { const c = Math.cos(an), sn = Math.sin(an), t = 1 - c, [x, y, z] = ax; return [[t * x * x + c, t * x * y - sn * z, t * x * z + sn * y], [t * x * y + sn * z, t * y * y + c, t * y * z - sn * x], [t * x * z - sn * y, t * y * z + sn * x, t * z * z + c]]; }, mul = (m, p) => [m[0][0] * p[0] + m[0][1] * p[1] + m[0][2] * p[2], m[1][0] * p[0] + m[1][1] * p[1] + m[1][2] * p[2], m[2][0] * p[0] + m[2][1] * p[1] + m[2][2] * p[2]];
    const below = (c, y) => { let best = -1; for (let t = cs[c]; t < cs[c + 1]; t++) { const sf = F[t] + H[t]; if (sf <= y + 0.5 && C[t] > sf + 0.5 && (best < 0 || sf > F[best] + H[best])) best = t; } return best; }, NB8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    let nShed = 0, nDown = 0, nSmall = 0, nUp = 0, farthest = 0;
    const put = (b, M, at, ymin) => { const c0 = toW(b.c), fs = b.faces.map((f) => ({ n: mul(M, f.n), pts: f.pts.map((p) => { const w = toW(p); return mul(M, [w[0] - c0[0], w[1] - c0[1], w[2] - c0[2]]); }) })); let lo = 1e9, hi = -1e9; for (const f of fs) for (const p of f.pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; } const dy = ymin(hi - lo) - lo; moved.push({ b, fs: fs.map((f) => ({ n: f.n, pts: f.pts.map((p) => [p[0] + at[0], p[1] + dy, p[2] + at[1]]) })) }); };
    const setDown = (b) => { nShed++; const [lo, hi] = span(b), size = s * Math.cbrt((hi[0] - lo[0]) * (hi[1] - lo[1]) * (hi[2] - lo[2])); if (size < R.keep) { nSmall++; return; }
      const w = toW([b.c[0], lo[1], b.c[2]]); let i = Math.floor((w[0] + L) / d), k = Math.floor((w[2] + L) / d); if (i < 0 || i >= nx || k < 0 || k >= nz) return; let t = below(i * nz + k, w[1]); if (t < 0) return; let gy = F[t] + H[t], run = R.far * size * (0.3 + 0.7 * qd()), went = 0; const tanS = Math.tan(R.stop * Math.PI / 180);
      for (let n = 0; n < 300; n++) { let bt = -1, bs = tanS, bi = 0, bk = 0, bd = 0; for (const [a, c] of NB8) { const i2 = i + a, k2 = k + c; if (i2 < 0 || i2 >= nx || k2 < 0 || k2 >= nz) continue; const dd = d * Math.hypot(a, c); for (let t2 = cs[i2 * nz + k2]; t2 < cs[i2 * nz + k2 + 1]; t2++) { const sf = F[t2] + H[t2]; if (sf >= gy || C[t2] <= gy + 0.5) continue; const sl = (gy - sf) / dd; if (sl > bs) { bs = sl; bt = t2; bi = i2; bk = k2; bd = dd; } } }
        if (bt < 0 || (run <= 0 && bs < 1.2)) break; i = bi; k = bk; t = bt; gy = F[t] + H[t]; run -= bd; went += bd; }
      if (went > farthest) farthest = went; const ax = [2 * qd() - 1, 2 * qd() - 1, 2 * qd() - 1], al = Math.hypot(ax[0], ax[1], ax[2]) || 1, sk = R.sink[0] + (R.sink[1] - R.sink[0]) * qd();
      put(b, rot(ax.map((v) => v / al), Math.PI * qd()), [-L + (i + 0.2 + 0.6 * qd()) * d, -L + (k + 0.2 + 0.6 * qd()) * d], (h) => gy - sk * h); nDown++; };
    const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    // the part of a many-sided face on the near side of a plane (n . p <= c); and of a whole body: its faces so cut, closed by one more across the cut
    const clip = (pts, n, c) => { const o = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], da = dot3(n, a) - c, db = dot3(n, b) - c; if (da <= 0) o.push(a); if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db); o.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), a[2] + t * (b[2] - a[2])]); } } return o; };
    const part = (faces, n, c) => { const out = [], ring = []; for (const f of faces) { const p = clip(f.pts, n, c); if (p.length >= 3) out.push({ n: f.n, pts: p, nb: f.nb }); for (const q of p) if (Math.abs(dot3(n, q) - c) < 1e-6 && !ring.some((r) => Math.hypot(r[0] - q[0], r[1] - q[1], r[2] - q[2]) < 1e-5)) ring.push(q); }
      if (ring.length < 3) return out; const m = [0, 0, 0]; for (const q of ring) for (let a = 0; a < 3; a++) m[a] += q[a] / ring.length; let e1 = Math.abs(n[1]) < 0.9 ? [n[2], 0, -n[0]] : [0, n[2], -n[1]]; const el = Math.hypot(e1[0], e1[1], e1[2]); e1 = e1.map((v) => v / el); const e2 = [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]];
      const ang = (q) => Math.atan2((q[0] - m[0]) * e2[0] + (q[1] - m[1]) * e2[1] + (q[2] - m[2]) * e2[2], (q[0] - m[0]) * e1[0] + (q[1] - m[1]) * e1[1] + (q[2] - m[2]) * e1[2]); ring.sort((a, b) => ang(a) - ang(b)); out.push({ n, pts: ring, nb: -9 }); return out; };
    const broke = []; if (R.shed > 0) for (const b of B.live) { if (b.air || b.fell || b.held) continue; const w = toW([b.c[0], span(b)[0][1], b.c[2]]); if (!patch(wS, wS2, R.shed, w[0], w[2])) continue; const v1 = cellOf(w[0], w[1] - 0.75, w[2]), v2 = cellOf(w[0], w[1] - 2.5, w[2]); if (!(v1 >= 0 && v2 >= 0 && dA[v1] === 0 && dA[v2] === 0)) continue;
      const p = near(b.c[0], b.c[1], b.c[2]), sg = g(b.c[0], b.c[1], b.c[2]) < 0 ? 1 : -1; let n = [sg * (p[0] - b.c[0]), sg * (p[1] - b.c[1]), sg * (p[2] - b.c[2])]; const nl = Math.hypot(n[0], n[1], n[2]); n = nl > 1e-3 ? n.map((v) => v / nl) : [0, -1, 0];
      const c = dot3(n, b.c), stay = part(b.faces, n, c), go = part(b.faces, [-n[0], -n[1], -n[2]], -c); if (stay.length < 4 || go.length < 4) continue; b.broke = { n, c, stay, go }; broke.push(b); }
    for (const b of B.live) if (!b.air && b.fell >= 3) setDown(b);
    for (const b of broke) { const m = [0, 0, 0]; let k = 0; for (const f of b.broke.go) for (const q of f.pts) { m[0] += q[0]; m[1] += q[1]; m[2] += q[2]; k++; } setDown({ c: m.map((v) => v / k), faces: b.broke.go, tone: b.tone }); }
    if (R.heave > 0) for (const b of B.live) { if (b.fell || b.broke) continue; const [lo, hi] = span(b), size = s * Math.cbrt((hi[0] - lo[0]) * (hi[1] - lo[1]) * (hi[2] - lo[2])), w = toW([b.c[0], hi[1], b.c[2]]); if (!patch(wH, wH2, R.heave, w[0], w[2])) continue;
      const i = Math.floor((w[0] + L) / d), k = Math.floor((w[2] + L) / d); if (i < 0 || i >= nx || k < 0 || k >= nz) continue; const c = i * nz + k, t = cs[c + 1] - 1; if (t < cs[c] || C[t] < 1e8) continue; const sf = F[t] + H[t], e = sf - w[1]; if (e > R.thinEarth || e < -0.5 || F[t] > w[1] + 1) continue;
      const u1 = qd(), u2 = qd(), u3 = qd(), u4 = qd(); if (u1 > (1 - Math.max(0, e) / R.thinEarth) / (1 + (size / R.light) * (size / R.light))) continue; const th = 6.2832 * u2, c0 = toW(b.c);
      put(b, rot([Math.cos(th), 0, Math.sin(th)], R.lean * Math.PI / 180 * u3), [c0[0], c0[2]], (h) => sf + (R.proud[0] + (R.proud[1] - R.proud[0]) * u4) * h - h); b.cameUp = 1; nUp++; }
    const shedBy = (k) => k >= 0 && B.bodies[k] && B.bodies[k].fell >= 3;
    // (But not a face that looks into a BITE: where the bodies of the air reach into the land's smooth rock, the rock is open there though the grid calls it rock. A body
    // of the air is open if its middle lies in open air, or if it borders one that is open; a face toward an open one, with a corner well inside the smooth rock, is drawn.
    // Before this such faces were left out, and the dark surface behind showed through a hole the shape of the face.)
    const openB = new Set(); { const st = []; for (const b of B.live) { if (!b.fell) continue; const w = toW(b.c), v = cellOf(w[0], w[1], w[2]); if (v >= 0 && dA[v] === 0) { openB.add(b.id); st.push(b); } } while (st.length) { const b = st.pop(); for (const f of b.faces) { const o = f.nb >= 0 ? B.bodies[f.nb] : null; if (o && o.fell && !openB.has(o.id)) { openB.add(o.id); st.push(o); } } } }
    const bitten = (f) => f.nb >= 0 && openB.has(f.nb) && f.pts.some((p) => { const w = toW(p); return T.rockAt(w[0], w[1], w[2]) > 0.6; });
    // (Nothing of a body is drawn lower than the land's own cut sides begin, one box of the grid up: the builder's own floor lies under that, and bodies showed below the land.)
    const yb = d / s, base = (pts) => pts.some((p) => p[1] < yb) ? clip(pts, [0, -1, 0], -yb) : pts;
    let buried = 0; for (const { b, g: f0 } of B.shown) { if (f0.nb < 0 && f0.nb >= -4) continue; if (b.cameUp || b.broke) continue; const bp = base(f0.pts); if (bp.length < 3) continue; const f = bp === f0.pts ? f0 : { n: f0.n, nb: f0.nb, pts: bp }; if (!shedBy(f.nb) && f.pts.every((p) => under(toW(p))) && !bitten(f)) { buried += f.pts.length - 2; continue; } const v = b.tone, v0 = nv; for (const p of f.pts) { const w = toW(p); pos.push(w[0], w[1], w[2]); nrm.push(f.n[0], f.n[1], f.n[2]); col.push(0.37 * v, 0.385 * v, 0.42 * v); nv++; } for (let i = 1; i < f.pts.length - 1; i++) idx.push(v0, v0 + i, v0 + i + 1); }
    // a broken body: the half that stayed, and the walls of its neighbours where the half that went has left them bare
    const emit = (wp, n, v) => { const v0 = nv; for (const w of wp) { pos.push(w[0], w[1], w[2]); nrm.push(n[0], n[1], n[2]); col.push(0.37 * v, 0.385 * v, 0.42 * v); nv++; } for (let i = 1; i < wp.length - 1; i++) idx.push(v0, v0 + i, v0 + i + 1); };
    for (const b of broke) { const { n, c, stay } = b.broke; for (const f of stay) { if (f.nb < 0 && f.nb >= -4) continue; const bp = base(f.pts); if (bp.length >= 3) emit(bp.map(toW), f.n, b.tone); }
      for (const f of b.faces) { const o = f.nb >= 0 ? B.bodies[f.nb] : null; if (!o || o.fell || o.air || o.broke || o.cameUp) continue; const wall = o.faces.find((h) => h.nb === b.id); if (!wall) continue; const pts = base(clip(wall.pts, [-n[0], -n[1], -n[2]], -c)); if (pts.length < 3) continue; emit(pts.map(toW), wall.n, o.tone); } }
    for (const { b, fs } of moved) for (const f of fs) { const v = b.tone, v0 = nv; for (const w of f.pts) { pos.push(w[0], w[1], w[2]); nrm.push(f.n[0], f.n[1], f.n[2]); col.push(0.37 * v, 0.385 * v, 0.42 * v); nv++; } for (let i = 1; i < f.pts.length - 1; i++) idx.push(v0, v0 + i, v0 + i + 1); }
    // the halves that went, each as its span, the planes of its sides and the plane it broke along (in the land's own measure): the dark surface behind the bodies is kept out of them
    const went = broke.map((b) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], pl = (n, q) => { const w = toW(q); return [n[0], n[1], n[2], n[0] * w[0] + n[1] * w[1] + n[2] * w[2]]; }; for (const f of b.broke.go) for (const q of f.pts) { const w = toW(q); for (let a = 0; a < 3; a++) { if (w[a] < lo[a]) lo[a] = w[a]; if (w[a] > hi[a]) hi[a] = w[a]; } } return { lo, hi, f: b.broke.go.map((f) => pl(f.n, f.pts[0])), cut: [b.broke.n[0], b.broke.n[1], b.broke.n[2], s * b.broke.c + b.broke.n[2] * zref] }; });
    return { R, went, mesh: { name: 'rocks', pos: new Float32Array(pos), nrm: new Float32Array(nrm), col: new Float32Array(col), idx: new Uint32Array(idx) }, stat: { share: +env.share.toFixed(3), centres: B.stat.centres, notSet: B.stat.notSet, filled: B.stat.filled, spotted: B.stat.spotted, standing: B.stat.standing, fellBy: B.stat.fellBy, held: B.stat.hill, shed: nShed, setDown: nDown, tooSmall: nSmall, farthest: +farthest.toFixed(1), cameUp: nUp, tris: idx.length / 3, buried, ms: Date.now() - t0 } }; }

  function scene(o) { const T = Build(o.terrain === true ? {} : o.terrain, o.seed || 1), m = mesh(T), L = T.P.L, meshes = [m]; T.stat.tris = m.idx.length / 3;
    if (o.rocks) { const K = rocks(T, o.rocks === true ? {} : o.rocks, o.seed || 1), e = 0.6; meshes.push(K.mesh); T.stat.rocks = K.stat;
      // BEHIND THE BODIES. The land's own smooth rock is drawn back into the rock by up to `inset` metres and darkened: it is what shows wherever a gap between bodies goes right through.
      // It goes back only as long as that takes it deeper into the rock, so in a thin lip it stops at the middle. (Not on the land's four cut sides.)
      // Where it would lie in the place of a half that went, it is put just behind the plane that half broke along, so that the broken side is what is seen.
      // A face of the surface with earth at any corner is drawn twice: once where it is, as earth all over, so the earth ends in an edge of its own over the bodies; and once dark, from that edge back to the drawn-back rock, so nothing is left open between the two.
      const inWent = (x, y, z) => { for (const b of K.went) { if (x < b.lo[0] || x > b.hi[0] || y < b.lo[1] || y > b.hi[1] || z < b.lo[2] || z > b.hi[2]) continue; let inn = true; for (const f of b.f) if (f[0] * x + f[1] * y + f[2] * z > f[3] + 0.3) { inn = false; break; } if (inn) return b; } return null; };
      const nv0 = m.mat.length, twin = new Int32Array(nv0).fill(-1), ap = [], an = [], ac = [], more = [], cw = Math.cos(T.P.walk * Math.PI / 180), idx = m.idx, DK = [0.17, 0.178, 0.2]; let nv = nv0;
      const copy = (v, c) => { if (twin[v] < 0) { twin[v] = nv++; const q = v * 3; ap.push(m.pos[q], m.pos[q + 1], m.pos[q + 2]); an.push(m.nrm[q], m.nrm[q + 1], m.nrm[q + 2]); ac.push(c[0], c[1], c[2]); } return twin[v]; };
      for (let t = 0; t < idx.length; t += 3) { const tri = [idx[t], idx[t + 1], idx[t + 2]], ne = m.mat[tri[0]] + m.mat[tri[1]] + m.mat[tri[2]]; if (ne === 0 || ne === 3) continue;
        for (let c = 0; c < 3; c++) { const v = tri[c]; if (m.mat[v]) more.push(copy(v, DK)); else { more.push(v); idx[t + c] = copy(v, earthCol(T.P, m.nrm[v * 3 + 1])); } } }
      for (let v = 0; v < nv0; v++) { if (m.mat[v]) continue; const q = v * 3; let x = m.pos[q], y = m.pos[q + 1], z = m.pos[q + 2]; if (Math.abs(x) > L - e || Math.abs(z) > L - e || y < e) continue; m.col[q] = DK[0]; m.col[q + 1] = DK[1]; m.col[q + 2] = DK[2];
        let r = T.rockAt(x, y, z); for (let a = 0; a < K.R.inset; a += 0.5) { const x2 = x - 0.5 * m.nrm[q], y2 = y - 0.5 * m.nrm[q + 1], z2 = z - 0.5 * m.nrm[q + 2], r2 = T.rockAt(x2, y2, z2); if (r2 < r + 0.1) break; x = x2; y = y2; z = z2; r = r2; }
        const gh = inWent(x, y, z); if (gh) { const e = gh.cut[0] * x + gh.cut[1] * y + gh.cut[2] * z - gh.cut[3] + 0.3; x -= e * gh.cut[0]; y -= e * gh.cut[1]; z -= e * gh.cut[2]; } m.pos[q] = x; m.pos[q + 1] = y; m.pos[q + 2] = z; }
      const join = (A, B, Ty) => { const o = new Ty(A.length + B.length); o.set(A); o.set(B, A.length); return o; }; m.pos = join(m.pos, ap, Float32Array); m.nrm = join(m.nrm, an, Float32Array); m.col = join(m.col, ac, Float32Array); m.idx = join(m.idx, more, Uint32Array); }
    return { stage: { xmin: -L, xmax: L, zmin: -L, zmax: L, Show: () => 0 }, terrain: T.stat, meshes, ymin: 0, ymax: T.P.top * 0.8, span: 0.5 * Math.hypot(2 * L, T.P.top, 2 * L) + 2, look: [0, 0, 0], noGround: true, boulders: { L: [], worst: () => 0, passes: 0 } }; }

  const api = { Build, mesh, rocks, scene };
  if (node) module.exports = api; else root.Terrain = api;
})(typeof self !== 'undefined' ? self : this);
