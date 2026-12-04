// CRAG. A semi-vertical cliff face as nothing but its segmentation, where a segment is a FACET, not a tile.
//
//   BLOCKS. The rock is blocks of every size, drawn from a long-tailed spread (`alpha`: lower = more of the face in a few
//     giants) and thrown at the face anywhere. A block may be as tall as the face.
//   SETS. Every block is bounded by the same few sets of planes, each with its own scatter: a FRONT turned `yaw` degrees
//     off the face, a SIDE where the front's near end turns into the hill, a steep DROP at its far end, a LEDGE on top
//     following the bedding `dip`, and an UNDERSIDE. So a block shows two or three faces, never one.
//   OUT FRONT. A block stands out further the bigger it is (`proud`), give or take (`rough`), the same for a small block as a big one. At every point of the face
//     you see whichever block stands furthest out there, and nothing else. Big blocks own their ground as broad faces;
//     small ones are seen only where no big one stands, so they gather in the seams.
//   FLOOR. So that nowhere is bare, one small block stands in every square of a grid (`grid`). By default it stands where
//     its size puts it, like any other; `gridAt` sets it at a depth of its own instead.
// The surface is cut exactly: each plane of each block is kept where it is the block's own lowest and no other block is
// higher. No noise, no wear, no rubble.
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const G = node ? require('./geology.js') : root.Geology;
  const { rng, Stage } = G, PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rad = PI / 180;
  // keep the side of a polygon where a*s + b*t <= c
  function clip(p, a, b, c) { const out = []; for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length], du = a * u[0] + b * u[1] - c, dv = a * v[0] + b * v[1] - c;
      if (du <= 0) out.push(u); if ((du < 0 && dv > 0) || (du > 0 && dv < 0)) { const t = du / (du - dv); out.push([u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]); } } return out; }
  const area = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; };
  const hull = (pts) => { const P2 = pts.slice().sort((x, y) => x[0] - y[0] || x[1] - y[1]), cr = (o, x, y) => (x[0] - o[0]) * (y[1] - o[1]) - (x[1] - o[1]) * (y[0] - o[0]), lo = [], up = [];
    for (const v of P2) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], v) <= 0) lo.pop(); lo.push(v); } for (let i = P2.length - 1; i >= 0; i--) { const v = P2[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], v) <= 0) up.pop(); up.push(v); } return lo.slice(0, -1).concat(up.slice(0, -1)); };
  const cornersOf = (h, a) => { let o = h.slice(), ch = true; const m = 0.12 * Math.sqrt(a); while (ch && o.length > 3) { ch = false; for (let i = 0; i < o.length; i++) { const u = o[(i + o.length - 1) % o.length], v = o[i], w = o[(i + 1) % o.length], e1 = [v[0] - u[0], v[1] - u[1]], e2 = [w[0] - v[0], w[1] - v[1]], l1 = Math.hypot(e1[0], e1[1]), l2 = Math.hypot(e2[0], e2[1]);
        if (l1 < m || Math.abs(e1[0] * e2[1] - e1[1] * e2[0]) < 0.17 * l1 * l2) { o.splice(i, 1); ch = true; break; } } }
    let sharp = 180; for (let i = 0; i < o.length; i++) { const u = o[(i + o.length - 1) % o.length], v = o[i], w = o[(i + 1) % o.length], e1 = [u[0] - v[0], u[1] - v[1]], e2 = [w[0] - v[0], w[1] - v[1]]; sharp = Math.min(sharp, Math.acos(clamp((e1[0] * e2[0] + e1[1] * e2[1]) / (Math.hypot(e1[0], e1[1]) * Math.hypot(e2[0], e2[1])), -1, 1)) / rad); } return [o.length, sharp]; };
  const KIND = ['front', 'side', 'drop', 'ledge', 'under'];

  function Build(spec, seed) {
    const P = Object.assign({ W: 6, H: 4.5, ang: 80, alpha: 1.0, amin: 0.15, amax: 0.3, cover: 3, grid: 0.7, tall: 0.7,
      yaw: 16, yawVar: 7, recede: 1.2, side: 2.2, sideVar: 0.5, drop: 9, lean: 4, leanVar: 7, dip: 3, dipVar: 2.5, pitchVar: 3, ledge: 4.5, under: 2.2,
      proud: 1.0, rough: 0.25, gridAt: null, press: 0, passes: 4, rival: 0.35, turn: 0, lift: 0.6, maxLift: 0.3, maxTurn: 30, chip: 0, chipSkew: 8, chipFall: [0.4, 2.5], crush: 0, kidMin: 0.05, kidMax: 0.25, kidTurn: 10, kidTries: 12, stand: 0.35, maxKids: 400, shatter: 0, aim: 'own', uneven: 0.8, minBreak: 0.1, breaks: 2, grain: 1.7, crack: 0.05, wall: 5, sink: 0.4, drag: 0.15, jostle: 0.06, skew: 12, point: 45, plain: 0.55, bodies: 3, bodyTilt: 10, bodyStep: 0.4, faultLean: 30, sort: 1, band: 0.7, bigFrom: 1.0, fit: 0, least: 0.3, stop: null, stopKeep: 0.5, layers: 0, shelf: 0.3, keep: [0.35, 0.7], threeFrom: 99, proudLayer: true, crease: 16, creases: 2, creaseAt: [0.25, 0.6], creaseMin: 0.03, creaseLeast: 4, creaseMax: 0.9, creaseClear: 0.1, creaseSides: true, creaseSkirt: false, creaseShow: 0.06, pack: true, share: 0.27, shareAll: 0.45, shove: 0.6, tries: 24, tuck: 0.06, sway: 8, bow: 8, slip: 4, held: false, swayLen: [1.2, 3], morph: 0, joints: 0.7, jointMin: 1.0, bendTurn: 6, fold: 0.07, taper: 0.06, jointSkew: 8, more: 0, cutDir: 'free', setVar: 5, cutAt: [0.2, 0.8], cut: [0.3, 4], deep: 1.6 }, spec);
    const q = rng(seed * 31 + 11), gs = () => Math.sqrt(-2 * Math.log(1 - q() * 0.999)) * Math.cos(2 * PI * q());
    const T0 = -0.4, T1 = (P.H + 0.15) / Math.sin(P.ang * rad), TT = T1 + 0.45, HH = T1 - T0, tot = 2 * P.W * HH, amx = P.amax * tot;
    const turn = q() < 0.5 ? -1 : 1, blocks = [], qc = rng(seed * 211 + 17), setDirs = [(qc() < 0.5 ? -1 : 1) * (10 + 20 * qc()), (qc() < 0.5 ? -1 : 1) * (5 + 15 * qc())];
    // OUTCROPS. The cliff is `bodies` bodies of rock, not one. `bodies` - 1 lines cross the face, each somewhere along it and
    // leaning up to `faultLean` either way off upright; the ground on each side of a line is a different body. A body has
    // one attitude that every block in it shares: how far its grain is turned in the face (`bodyTilt`), which way its
    // fronts face, and how far it stands forward or back (`bodyStep`). A block belongs to the body its middle is in, and
    // reaches over the line as far as it is long, so two bodies meet block against block, not along the line.
    const faults = [], bodyOf = new Map(), qo = rng(seed * 839 + 29), qz = rng(seed * 353 + 41), go = (r) => Math.sqrt(-2 * Math.log(1 - r() * 0.999)) * Math.cos(2 * PI * r());
    for (let i = 1; i < P.bodies; i++) { const al = clamp(P.faultLean * go(qo), -65, 65) * rad; faults.push({ s: -P.W + 2 * P.W * (i - 0.5 + 0.6 * (qo() - 0.5)) / (P.bodies - 1), t: (T0 + T1) / 2, n: [Math.cos(al), -Math.sin(al)] }); }
    const body = (s, t) => { let m = 0; faults.forEach((F, i) => { if ((s - F.s) * F.n[0] + (t - F.t) * F.n[1] > 0) m |= 1 << i; });
      if (!bodyOf.has(m)) { const r = rng(seed * 839 + m * 71 + 3); bodyOf.set(m, { id: m, turn: P.bodies > 1 ? (r() < 0.5 ? -1 : 1) : turn, rho: P.bodies > 1 ? clamp(P.bodyTilt * go(r), -25, 25) * rad : 0, step: P.bodies > 1 ? P.bodyStep * go(r) : 0, n: 0 }); } return bodyOf.get(m); };
    const make = (sc, tc, w, h, full, floor, at) => { const BD = body(sc, full ? (T0 + T1) / 2 : tc), turn = BD.turn; const a = w * h, g = clamp(Math.log(a / P.amin) / Math.log(amx / P.amin), 0, 1), d0 = at !== undefined ? at : (floor && P.gridAt !== null ? P.gridAt : P.proud * g) + P.rough * gs() + BD.step;
      const ka = clamp(-Math.tan((turn * P.yaw + P.yawVar * gs()) * rad), -P.recede / w, P.recede / w), kp = clamp(Math.tan(P.pitchVar * gs() * rad), -0.5 / h, 0.5 / h);
      const f = [ka, kp, d0 - ka * sc - kp * tc], sL = sc - w / 2, sR = sc + w / 2, tB = full ? T0 - 2 : tc - h / 2, tT = full ? T1 + 0.4 * q() : Math.min(tc + h / 2, T1 + 0.4 * q());
      const end = (s0, k) => { const ln = Math.tan((P.lean * turn + P.leanVar * gs()) * rad); return [f[0] + k, f[1] - k * ln, f[2] - k * (s0 - ln * tc)]; };   // k>0: falls away to the left of the line
      const kS = P.side * Math.exp(P.sideVar * gs()), near = ka < 0 ? -1 : 1;   // the side face is at the end the front turns away from
      const L = end(sL, near < 0 ? kS : P.drop), R = end(sR, near < 0 ? -P.drop : -kS);
      const ms = Math.tan((P.dip * turn + P.dipVar * gs()) * rad), ms2 = Math.tan((P.dip * turn + P.dipVar * gs()) * rad), kT = P.ledge * (0.7 + 0.6 * q()), kB = P.under * (0.7 + 0.6 * q());
      const top = [f[0] + kT * ms, f[1] - kT, f[2] + kT * (tT - ms * sc)], bot = [f[0] - kB * ms2, f[1] + kB, f[2] - kB * (tB - ms2 * sc)];
      const pl = [f, near < 0 ? L : R, near < 0 ? R : L, top, bot];
      // MORE FACES. A share of blocks (`more`) have one to three further planes: each starts on a line across the front at any
      // angle, `cutAt` of the way out from the block's middle to its edge, and beyond that line the front falls away, gently
      // or steeply (`cut`). So a front can have five corners or more, and a block more than five faces.
      if (P.more > 0 && g >= P.plain) { const q2 = rng(seed * 977 + blocks.length * 13 + 5); if (q2() < P.more) { const u = q2(), n = u < 0.6 ? 1 : u < 0.9 ? 2 : 3, lo = Math.max(tB, T0), tm = (lo + tT) / 2, hh = Math.max(0.2, (tT - lo) / 2), hw = w / 2, sz = Math.min(hw, hh);
          // `cutDir` 'set': the line follows one of two directions the whole cliff shares (`setDirs`: one a little off upright, one
          // a little off level, each block scattering `setVar` degrees) and must cross the front from one side to the OPPOSITE
          // side, between a quarter and three quarters of the way over; a line that would only take a corner is not made, since
          // a corner taken off is a three-cornered face. 'free': any angle, anywhere (kept as a record).
          if (P.cutDir === 'set') { for (let i = 0; i < n; i++) { const up = q2() < 0.5, al = ((up ? setDirs[0] : setDirs[1]) + P.setVar * (2 * q2() - 1)) * rad, nn2 = up ? [Math.cos(al), Math.sin(al)] : [-Math.sin(al), Math.cos(al)], off = (2 * q2() - 1) * 0.5 * (up ? hw * nn2[0] : hh * nn2[1]);
              const sgn = q2() < 0.5 ? -1 : 1, k = Math.exp(Math.log(P.cut[0]) + Math.log(P.cut[1] / P.cut[0]) * q2()), far = up ? Math.max(Math.abs((off - hh * nn2[1]) / nn2[0]), Math.abs((off + hh * nn2[1]) / nn2[0])) : Math.max(Math.abs((off - hw * nn2[0]) / nn2[1]), Math.abs((off + hw * nn2[0]) / nn2[1]));
              if (far > 0.85 * (up ? hw : hh)) continue;
              pl.push([f[0] - k * sgn * nn2[0], f[1] - k * sgn * nn2[1], f[2] + k * sgn * (off + nn2[0] * sc + nn2[1] * tm)]); } }
          else for (let i = 0; i < n; i++) { const ph = 2 * PI * q2(), cx = Math.cos(ph), cy = Math.sin(ph), c = (P.cutAt[0] + (P.cutAt[1] - P.cutAt[0]) * q2()) * (Math.abs(cx) + Math.abs(cy)), k = Math.exp(Math.log(P.cut[0]) + Math.log(P.cut[1] / P.cut[0]) * q2()) * sz;
            pl.push([f[0] - k * cx / hw, f[1] - k * cy / hh, f[2] + k * (c + cx * sc / hw + cy * tm / hh)]); } } }
      if (BD.rho) { const co = Math.cos(BD.rho), si = Math.sin(BD.rho), cs = sc, ct = (Math.max(tB, T0) + tT) / 2; for (let i = 0; i < pl.length; i++) { const p = pl[i], pc = p[0] * cs + p[1] * ct + p[2], a2 = p[0] * co - p[1] * si, b2 = p[0] * si + p[1] * co; pl[i] = [a2, b2, pc - a2 * cs - b2 * ct]; } }
      BD.n++; blocks.push({ id: blocks.length, floor: !!floor, g, body: BD.id, rho0: BD.rho, sc, tc, tB, tT, w, h, a, d0, full, pl, tone: 0.88 + 0.2 * q(), seen: 0, t0: 1e9, t1: -1e9 }); };
    const cand = [], packed = { thrown: 0, placed: 0, shrunk: 0, dropped: 0, tucked: 0 }; let nStopped = 0; for (let sum = 0; sum < P.cover * tot;) { const a = Math.min(amx, P.amin * Math.pow(1 - q() * 0.9999, -1 / P.alpha)), asp = Math.exp(P.tall * gs()); let w = Math.sqrt(a / asp), h = Math.sqrt(a * asp); const full = h >= 0.85 * HH;
      if (full) { h = HH; w = a / h; } w = Math.min(w, 1.8 * P.W); const s0 = -P.W + 2 * P.W * q(), t0 = T0 + HH * q();
      // SORTED. Where two bodies meet the rock is broken small; inside a body it is whole. Within `band` of a line between
      // bodies a block of `bigFrom` or more is not thrown, and further in a smaller one is not (`sort` is how strictly).
      if (P.sort > 0 && !(P.fit > 0) && faults.length) { const near = Math.min(...faults.map((F) => Math.abs((s0 - F.s) * F.n[0] + (t0 - F.t) * F.n[1]))) < P.band; if ((near ? a >= P.bigFrom : a < P.bigFrom) && qz() < P.sort) continue; }
      // FIT (tried, off, kept as a record: it fills the wall with middling blocks). In place of the two sorts above: a block is as large as its place allows. How far it reaches toward the nearest
      // line between bodies (half its width or height, as the line lies) may be no more than `fit` times how far its middle
      // is from that line, and no less than `least` times. So blocks stop at a meeting instead of lying over it, and they
      // are graded: small at the line, larger step by step away from it, largest in the middle of a body.
      if (P.fit > 0 && faults.length) { let dm = 1e9, r = 0; for (const F of faults) { const d = Math.abs((s0 - F.s) * F.n[0] + (t0 - F.t) * F.n[1]); if (d < dm) { dm = d; r = Math.abs(F.n[0]) * w / 2 + Math.abs(F.n[1]) * Math.min(h, HH) / 2; } } if (r > P.fit * dm || r < P.least * dm) continue; }
      // STOP. A large block belongs to its body and ends where the body does. If it would come nearer than `stop` to a line
      // between bodies (or over it), the side of it that faces the line is moved in until it does not: its upright side, or
      // its top or foot, whichever costs it less. It stays a block with its own four sides; nothing is cut along the line.
      // One that would lose more than half of itself is not thrown. Small blocks near the line are left alone. So the masses
      // of two bodies face each other across a strip of small rock that follows their meeting.
      let S = s0, T = t0, Wd = w, Hd = h, fl = full, A2 = a;
      if (P.stop !== null && faults.length && a >= P.bigFrom) { let L = S - Wd / 2, R = S + Wd / 2, Bt = fl ? T0 : T - Hd / 2, Tp = fl ? T1 : T + Hd / 2; const tm = fl ? (T0 + T1) / 2 : T; let ok = true;
        for (const F of faults) { const sd = (S - F.s) * F.n[0] + (tm - F.t) * F.n[1] >= 0 ? 1 : -1, m0 = sd * F.n[0], m1 = sd * F.n[1], e = (x, y) => m0 * (x - F.s) + m1 * (y - F.t);
          if (Math.min(e(L, Bt), e(R, Bt), e(L, Tp), e(R, Tp)) >= P.stop) continue;
          const opts = []; if (Math.abs(m0) > 1e-6) { const x = F.s + (P.stop - Math.min(m1 * (Bt - F.t), m1 * (Tp - F.t))) / m0; opts.push(m0 > 0 ? [Math.max(L, x), R, Bt, Tp] : [L, Math.min(R, x), Bt, Tp]); }
          if (Math.abs(m1) > 1e-6) { const y = F.t + (P.stop - Math.min(m0 * (L - F.s), m0 * (R - F.s))) / m1; opts.push(m1 > 0 ? [L, R, Math.max(Bt, y), Tp] : [L, R, Bt, Math.min(Tp, y)]); }
          const best = opts.map((o) => [o, (o[1] - o[0]) * (o[3] - o[2])]).filter((o) => o[0][1] > o[0][0] && o[0][3] > o[0][2]).sort((x, y) => y[1] - x[1])[0]; if (!best) { ok = false; break; } [L, R, Bt, Tp] = best[0]; }
        const A3 = (R - L) * (Tp - Bt); if (!ok || A3 < P.stopKeep * Math.min(a, Wd * (fl ? HH : Hd)) || A3 < P.bigFrom) continue;
        if (R - L < Wd - 1e-9 || Tp - Bt < (fl ? HH : Hd) - 1e-9) { S = (L + R) / 2; Wd = R - L; if (Tp - Bt < (fl ? HH : Hd) - 1e-9) { fl = false; T = (Bt + Tp) / 2; Hd = Tp - Bt; } A2 = Wd * Hd; nStopped++; } }
      if (P.pack) cand.push({ s: S, t: T, w: Wd, h: Hd, full: fl, a: A2 }); else make(S, T, Wd, Hd, fl); sum += A2; }
    // so that nowhere is bare: one small block in every square of a grid, jostled
    for (let s = -P.W; s < P.W; s += P.grid) for (let t = T0; t < T1; t += P.grid) { const gc = [s + P.grid * (0.2 + 0.6 * q()), t + P.grid * (0.2 + 0.6 * q()), P.grid * (0.9 + 0.5 * q()), P.grid * (0.9 + 0.5 * q())]; if (P.pack) cand.push({ s: gc[0], t: gc[1], w: gc[2], h: gc[3], full: false, a: 0, floor: true }); else make(gc[0], gc[1], gc[2], gc[3], false, true); }
    // PACK. Blocks do not pass through each other. Until now every block was thrown where it fell and the face was whatever
    // stood furthest out, so two blocks could cross in the middle of their fronts and leave an edge that belongs to neither.
    // Now the blocks are set one at a time, largest first. A block that would lie over one already there by more than
    // `share` of itself (about 27%; nor may all its neighbours together cover more than `shareAll` of it) is shoved out
    // of it the shortest way, again and again (`tries`); if that finds no room it is made smaller and tried again, and if
    // there is still none it is not set. Where it still lies over a neighbour it is tucked UNDER it: moved back until its
    // front is below the neighbour's all over the part they share (`tuck` clear). So wherever two blocks meet, one is in
    // front all along the meeting, and every edge seen is some block's own edge. Behind everything is one flat back.
    if (P.pack) { const mid = (T0 + T1) / 2, big = [[-99, -99], [99, -99], [99, 99], [-99, 99]];
      const inter = (A, Bq) => { let r = A; const sg = area(Bq) >= 0 ? 1 : -1; for (let i = 0; i < Bq.length && r.length >= 3; i++) { const u = Bq[i], v = Bq[(i + 1) % Bq.length], a = sg * (v[1] - u[1]), b = -sg * (v[0] - u[0]); r = clip(r, a, b, a * u[0] + b * u[1]); } return r.length >= 3 ? r : null; };
      const boxOf = (pp) => pp.reduce((o, v) => [Math.min(o[0], v[0]), Math.max(o[1], v[0]), Math.min(o[2], v[1]), Math.max(o[3], v[1])], [1e9, -1e9, 1e9, -1e9]);
      const mtv = (A, Bq) => { let best = 1e9, dir = null; for (const poly of [A, Bq]) for (let i = 0; i < poly.length; i++) { const u = poly[i], v = poly[(i + 1) % poly.length], l = Math.hypot(v[0] - u[0], v[1] - u[1]); if (l < 1e-9) continue; const n = [(v[1] - u[1]) / l, -(v[0] - u[0]) / l];
            let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const x of A) { const d = x[0] * n[0] + x[1] * n[1]; a0 = Math.min(a0, d); a1 = Math.max(a1, d); } for (const x of Bq) { const d = x[0] * n[0] + x[1] * n[1]; b0 = Math.min(b0, d); b1 = Math.max(b1, d); }
            const up = b1 - a0, dn = a1 - b0; if (up <= 0 || dn <= 0) return null; if (up < best) { best = up; dir = n; } if (dn < best) { best = dn; dir = [-n[0], -n[1]]; } } return dir ? [dir[0] * best, dir[1] * best] : null; };
      const rect = (c) => { const BD = body(c.s, c.full ? mid : c.t), lo = c.full ? T0 : Math.max(c.t - c.h / 2, T0), hi = c.full ? T1 : Math.min(c.t + c.h / 2, T1 + 0.2), ct = (lo + hi) / 2, co = Math.cos(BD.rho), si = Math.sin(BD.rho); if (hi - lo < 0.05) return null;
        return [[-c.w / 2, lo - ct], [c.w / 2, lo - ct], [c.w / 2, hi - ct], [-c.w / 2, hi - ct]].map((v) => [c.s + v[0] * co - v[1] * si, ct + v[0] * si + v[1] * co]); };
      const placed = [], apartB = (x, y) => x[1] < y[0] || x[0] > y[1] || x[3] < y[2] || x[2] > y[3];
      const fits = (R) => { const ar = Math.abs(area(R)), bx = boxOf(R); let worst = null, wf = 0, sum = 0; for (const A of placed) { if (apartB(bx, A.box)) continue; const I = inter(R, A.poly); if (!I) continue; const ia = Math.abs(area(I)), f = ia / Math.min(ar, A.ar); sum += ia / ar; if (f > wf) { wf = f; worst = A; } } return { wf, sum, worst }; };
      const place = (c) => { let ok = false, shr = 0; for (; shr < 5 && !ok; shr++) { for (let it = 0; it < P.tries; it++) { const R = rect(c); if (!R) break; const f = fits(R); if (f.wf <= P.share && f.sum <= P.shareAll) { ok = true; break; } const m = mtv(R, f.worst.poly); if (!m) break; c.s = clamp(c.s + P.shove * m[0], -P.W, P.W); c.t = clamp(c.t + P.shove * m[1], T0, T1); }
          if (!ok) { c.w *= 0.8; c.h = (c.full ? HH : c.h) * 0.8; if (c.full) { c.full = false; c.t = mid; } } }
        if (!ok || c.w * c.h < 0.5 * P.amin) { packed.dropped++; return; } if (shr > 1) packed.shrunk++;
        const n0 = blocks.length; make(c.s, c.t, c.w, c.h, c.full, !!c.floor); const b = blocks[n0], f = b.pl[0]; let r = big; for (let k = 1; k < b.pl.length && r.length >= 3; k++) { const o = b.pl[k]; r = clip(r, f[0] - o[0], f[1] - o[1], o[2] - f[2]); } if (r.length < 3) { blocks.pop(); packed.dropped++; return; }
        const top = !c.floor && b.g >= P.plain && P.layers > 0 && rng(seed * 701 + b.id * 23 + 13)() < P.layers ? 1.3 * P.shelf : 0, bx = boxOf(r); let ex = 0;
        // over the part it shares with each neighbour, how far it must move in depth to be wholly in front of it or wholly behind
        const bars = []; for (const A of placed) { if (apartB(bx, A.box)) continue; const I = inter(r, A.poly); if (!I || Math.abs(area(I)) < 1e-4) continue; const g = A.b.pl[0]; let mn = 1e9, mx = -1e9; for (const v of I) { const d = f[0] * v[0] + f[1] * v[1] + f[2] - (g[0] * v[0] + g[1] * v[1] + g[2]); mn = Math.min(mn, d); mx = Math.max(mx, d); }
          bars.push([-P.tuck - mx - top, P.tuck + A.top - mn]); }   // it may not stand between these two
        const free = (d) => bars.every((x) => d <= x[0] + 1e-9 || d >= x[1] - 1e-9); for (const d of [0].concat(...bars).sort((x, y) => Math.abs(x) - Math.abs(y))) if (free(d)) { ex = d; break; }
        if (ex !== 0) { for (const pp of b.pl) pp[2] += ex; b.d0 += ex; b.tucked = ex; packed.tucked++; } placed.push({ b, poly: r, box: bx, ar: Math.abs(area(r)), top }); packed.placed++; };
      packed.thrown = cand.length; cand.sort((x, y) => y.a - x.a); for (const c of cand) place(c);
      // CREASE. A large block gives where another bears on it, and it gives by folding, not by breaking. For each neighbour
      // it shares ground with (the largest meetings first, at most `creases` to a block) a line is laid across its front,
      // square to the way the neighbour lies and `creaseAt` of the way in from the meeting toward the far side. From that
      // line toward the neighbour the front is turned about the line by up to `crease` degrees: back, if the neighbour lies
      // on top of it; forward, if it lies over the neighbour. The whole block turns there, sides and top with the front, and
      // both sides of the line agree all along it, so there is no step and no gap: one body with a fold in it. The line is
      // square to the way from the block's middle to the meeting, so it mostly runs askew of the block's own sides; a second
      // fold may not cross the first inside the block, and what will show of the front on each side of a fold (its front
      // less the neighbours standing in front of it) must be at least `creaseShow` of the front and not come to a point. The turn is no more than the block's other neighbours allow (it may not
      // come through one that is in front of it, nor sink under one that is behind), nor more than `creaseMax` at its far
      // end; one of less than `creaseLeast` degrees is not made. A line that would only take a corner off is not laid.
      if (P.crease > 0) { const K = 6, dom0 = [[-P.W, T0], [P.W, T0], [P.W, T1], [-P.W, T1]], low0 = Math.max(-0.85, Math.min(...blocks.map((b) => b.d0)) - 0.25), lin = (c, v) => c.n[0] * v[0] + c.n[1] * v[1] - c.h;
        const F = (A, v) => { const f = A.b.pl[0]; let d = f[0] * v[0] + f[1] * v[1] + f[2]; for (const c of A.b.creases || []) d += c.s * c.k * Math.max(0, lin(c, v)); return d; };
        const minus = (polys, Q) => { const out = [], sg = area(Q) >= 0 ? 1 : -1; for (let p of polys) for (let i = 0; i < Q.length && p.length >= 3; i++) { const u = Q[i], v = Q[(i + 1) % Q.length], a = sg * (v[1] - u[1]), b2 = -sg * (v[0] - u[0]), c0 = a * u[0] + b2 * u[1], o = clip(p, -a, -b2, -c0); if (o.length >= 3 && Math.abs(area(o)) > 1e-6) out.push(o); p = clip(p, a, b2, c0); } return out; };
        const S = (b2, v) => { let mx = -1e9; for (const pl of b2.segs || [b2.pl]) { let mn = 1e9; for (const p of pl) mn = Math.min(mn, p[0] * v[0] + p[1] * v[1] + p[2]); mx = Math.max(mx, mn); } return mx; };
        const split = (polys, c) => { const out = []; for (const p of polys) for (const r of [clip(p, c.n[0], c.n[1], c.h), clip(p, -c.n[0], -c.n[1], -c.h)]) if (r.length >= 3 && Math.abs(area(r)) > 1e-6) out.push(r); return out; };
        const corners = (p) => p.filter((v, i) => { const u = p[(i + 1) % p.length]; return Math.hypot(u[0] - v[0], u[1] - v[1]) > 1e-4; }).length;
        for (const A of placed) { const b = A.b; if (b.floor || b.g < P.plain) continue; const r = rng(seed * 613 + b.id * 29 + 17), con = [];
          for (const C of placed) { if (C === A || apartB(A.box, C.box)) continue; const I = inter(A.poly, C.poly); if (!I) continue; const ia = Math.abs(area(I)); if (ia >= P.creaseMin * A.ar) con.push({ C, I, ia }); }
          con.sort((x, y) => y.ia - x.ia); b.creases = [];
          // what of its front will show: its front less the fronts of the neighbours that stand in front of it
          let show = [inter(A.poly, dom0)].filter(Boolean); for (const X of con.concat(placed.filter((C) => C !== A && !apartB(A.box, C.box) && !con.some((x) => x.C === C)).map((C) => ({ C, I: inter(A.poly, C.poly) })).filter((x) => x.I))) { let df = 0; for (const v of X.I) df += F(A, v) - F(X.C, v); if (df < 0) show = minus(show, X.C.poly); }
          for (const X of con) { if (b.creases.length >= P.creases) break; const reach = P.creaseAt[0] + (P.creaseAt[1] - P.creaseAt[0]) * r(), u = 0.6 + 0.8 * r(), m = mtv(A.poly, X.C.poly); if (!m) continue; const ml = Math.hypot(m[0], m[1]); if (ml < 1e-9) continue;
            const lay = (n) => { let a0 = 1e9, a1 = -1e9, hc = 1e9; for (const v of A.poly) { const d = n[0] * v[0] + n[1] * v[1]; a0 = Math.min(a0, d); a1 = Math.max(a1, d); } for (const v of X.I) hc = Math.min(hc, n[0] * v[0] + n[1] * v[1]);
              const c = { n, h: hc - reach * (hc - a0), far: 0, s: 0, k: 0 }; c.far = a1 - c.h; const was = b.creases.reduce((ps, cc) => split(ps, cc), [A.poly]), cells = split(was, c), lim = (b.creases.length ? 0.08 : 0.15) * A.ar;
              if (cells.length !== was.length + 1 || !cells.every((p) => corners(p) >= 4 && Math.abs(area(p)) >= lim)) return null;
              // and what shows of each part must be worth seeing and must not come to a point
              for (const p of cells) { const vs = show.map((q0) => inter(q0, p)).filter(Boolean), va = vs.reduce((o, q0) => o + Math.abs(area(q0)), 0); if (va < P.creaseShow * A.ar) return null; const hl = hull([].concat(...vs)), ha = Math.abs(area(hl)); if (va > 0.93 * ha && cornersOf(hl, ha)[1] < P.point) return null; }
              return c; };
            const cen = (p) => [p.reduce((o, v) => o + v[0], 0) / p.length, p.reduce((o, v) => o + v[1], 0) / p.length], gA = cen(A.poly), gI = cen(X.I), gl = Math.hypot(gI[0] - gA[0], gI[1] - gA[1]);
            let c = gl > 1e-6 ? lay([(gI[0] - gA[0]) / gl, (gI[1] - gA[1]) / gl]) : null; if (!c) c = lay([-m[0] / ml, -m[1] / ml]); if (!c) { const co = Math.cos(b.rho0), si = Math.sin(b.rho0), d1 = -(m[0] * co + m[1] * si), d2 = -(-m[0] * si + m[1] * co); c = lay(Math.abs(d1) >= Math.abs(d2) ? [Math.sign(d1) * co, Math.sign(d1) * si] : [-Math.sign(d2) * si, Math.sign(d2) * co]); } if (!c) continue;
            let df = 0; for (const v of X.I) df += F(A, v) - F(X.C, v); c.s = df > 0 ? 1 : -1;
            let k = Math.min(Math.tan(P.crease * u * rad), P.creaseMax / Math.max(c.far, 1e-6)); const near = clip(A.poly, -c.n[0], -c.n[1], -c.h);
            if (c.s < 0) for (const v of inter(near, dom0) || []) { const l = lin(c, v); if (l > 1e-6) k = Math.min(k, Math.max(0, F(A, v) - low0 - 0.05) / l); }
            for (const B of placed) { if (B === A || apartB(A.box, B.box)) continue; const I = inter(near, B.poly); if (!I) continue; let ps = [I]; for (const cc of b.creases.concat(B.b.creases || [])) ps = split(ps, cc);
              for (const p of ps) for (const v of p) { const l = lin(c, v); if (l < 1e-6) continue; const d = F(A, v) - F(B, v); if (c.s < 0 && d > 0) k = Math.min(k, Math.max(0, d - B.top - P.tuck / 2) / l); if (c.s > 0 && d < 0) k = Math.min(k, Math.max(0, -d - P.tuck / 2) / l); } }
            // nor may its front sink into, or come through, any part of a neighbour (its sloping sides too) that it now clears
            if (P.creaseClear > 0) { let nd = inter(near, dom0); if (c.s > 0 && P.creaseSkirt) { nd = clip(dom0, -c.n[0], -c.n[1], -c.h); for (const p of b.pl) if (nd.length >= 3) nd = clip(nd, -p[0], -p[1], p[2] - low0); if (nd.length < 3) nd = null; } if (nd) { const bx = boxOf(nd), pts = nd.slice(); for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const v = [bx[0] + (bx[1] - bx[0]) * (i + 0.5) / 7, bx[2] + (bx[3] - bx[2]) * (j + 0.5) / 7]; if (inter([[v[0] - 1e-3, v[1] - 1e-3], [v[0] + 1e-3, v[1] - 1e-3], [v[0], v[1] + 1e-3]], nd)) pts.push(v); }
                for (const v of pts) { const l = lin(c, v); if (l < 0.05) continue; const sa = S({ pl: b.pl }, v) + F(A, v) - (b.pl[0][0] * v[0] + b.pl[0][1] * v[1] + b.pl[0][2]); for (const B of placed) { if (B === A) continue; const sb = S(B.b, v); if (sb <= low0) continue; const d = c.s * (sb - sa); if (d > P.creaseClear) k = Math.min(k, Math.max(0, d - 0.04) / l); } } } }
            if (k < Math.tan(P.creaseLeast * rad)) continue; c.k = k; b.creases.push(c); }
          if (b.creases.length) { let cells = [A.poly]; for (const cc of b.creases) cells = split(cells, cc);
            b.segs = cells.map((p) => { const g = [p.reduce((o, v) => o + v[0], 0) / p.length, p.reduce((o, v) => o + v[1], 0) / p.length], on = b.creases.map((cc) => lin(cc, g) > 0), sh = [0, 0, 0];
              b.creases.forEach((cc, i) => { if (on[i]) { sh[0] += cc.s * cc.k * cc.n[0]; sh[1] += cc.s * cc.k * cc.n[1]; sh[2] -= cc.s * cc.k * cc.h; } });
              const body2 = b.pl.map((q0, j) => j === 0 || j >= 5 || P.creaseSides ? [q0[0] + sh[0], q0[1] + sh[1], q0[2] + sh[2]] : q0), f = body2[0]; return body2.concat(b.creases.map((cc, i) => { const sg = on[i] ? 1 : -1; return [f[0] + sg * K * cc.n[0], f[1] + sg * K * cc.n[1], f[2] - sg * K * cc.h]; })); }); b.creased = b.creases.length; } } }
      const low = Math.max(-0.85, Math.min(...blocks.map((b) => b.d0)) - 0.25);
      blocks.push({ id: blocks.length, floor: true, back: true, g: 0, body: blocks[0].body, rho0: 0, sc: 0, tc: mid, tB: T0, tT: TT, w: 2 * P.W, h: HH, a: 0.001, d0: low, full: false, pl: [[0, 0, low]], tone: 0.8, seen: 0, t0: 1e9, t1: -1e9 }); }
    // PRESS. Thrown blocks that crowd each other are moved by it. Two blocks whose ground overlaps, and that stand at about the
    // same depth (`rival`), part along the shorter way out of each other, the smaller giving more. The shove lands where they
    // overlap, off a block's middle, so it also TURNS the block in the face, ledge, sides and all; and each block's front
    // rises toward the contact (`lift`), so two that meet both tip up at the meeting; never by more
    // than `maxLift`, nor by more than half of what its gentlest side falls away, or the block would have no end.
    // Worked out for all pairs at once and applied together, `passes` times, so the order of the blocks does not matter.
    // The grid underneath is not moved.
    const Bs = blocks.filter((b) => !b.floor).map((b) => { const lo = Math.max(b.tB, T0), hi = Math.min(b.tT, TT); return { b, fall: Math.min(...b.pl.slice(1, 5).map((p) => Math.hypot(p[0], p[1]))), s: b.sc, t: (lo + hi) / 2, hw: b.w / 2, hh: Math.max(0.15, (hi - lo) / 2), ds: 0, dt: 0, rho: b.rho0, gs: 0, gt: 0, hits: [] }; });
    const meet = (X, Y) => { const xs = X.s + X.ds, xt = X.t + X.dt, ys = Y.s + Y.ds, yt = Y.t + Y.dt, l = Math.max(xs - X.hw, ys - Y.hw), r = Math.min(xs + X.hw, ys + Y.hw); if (r <= l) return null; const lo = Math.max(xt - X.hh, yt - Y.hh), hi = Math.min(xt + X.hh, yt + Y.hh); if (hi <= lo) return null;
      const wd = Math.exp(-Math.pow((X.b.d0 - Y.b.d0) / P.rival, 2)); if (wd < 0.02) return null; const aX = X.hw * X.hh, aY = Y.hw * Y.hh, alongS = r - l < hi - lo;
      return { xs, xt, ys, yt, alongS, pen: (alongS ? r - l : hi - lo) * wd, sg: (alongS ? xs - ys : xt - yt) >= 0 ? 1 : -1, cs: (l + r) / 2, ct: (lo + hi) / 2, shX: aY / (aX + aY), shY: aX / (aX + aY) }; };
    // what each intrusion will cost, measured as the blocks were thrown: how far in, and the smaller pays the larger share
    if (P.shatter > 0 || P.crush > 0 || P.chip > 0) for (let i = 0; i < Bs.length; i++) for (let j = i + 1; j < Bs.length; j++) { const c = meet(Bs[i], Bs[j]); if (!c) continue; Bs[i].hits.push({ o: Bs[j], c: c.pen * c.shX, pen: c.pen, i, j }); Bs[j].hits.push({ o: Bs[i], c: c.pen * c.shY, pen: c.pen, i, j }); }
    if (P.press > 0) { const B = Bs;
      for (let pass = 0; pass < P.passes; pass++) { const acc = B.map(() => [0, 0, 0, 0, 0]);
        for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const X = B[i], Y = B[j], c = meet(X, Y); if (!c) continue; const pen = c.pen * P.press * 0.5;
          const on = (Z, k, zs, zt, m) => { const F = c.alongS ? [m, 0] : [0, m], rr = [c.cs - zs, c.ct - zt], r2 = Math.max(rr[0] * rr[0] + rr[1] * rr[1], Math.pow(0.3 * Math.min(Z.hw, Z.hh), 2)), am = Math.abs(m);
            acc[k][0] += F[0]; acc[k][1] += F[1]; acc[k][2] += P.turn * (rr[0] * F[1] - rr[1] * F[0]) / (Z.hw * Z.hw + Z.hh * Z.hh); acc[k][3] += P.lift * am * rr[0] / r2; acc[k][4] += P.lift * am * rr[1] / r2; };
          on(X, i, c.xs, c.xt, c.sg * pen * c.shX); on(Y, j, c.ys, c.yt, -c.sg * pen * c.shY); }
        B.forEach((Z, k) => { const big = Z.b.g >= P.plain, m = 0.6 * Math.min(Z.hw, Z.hh), mt = big ? P.maxTurn * rad : 0, mg = big ? Math.min(0.5 / Math.max(Z.hw, Z.hh), P.maxLift, 0.5 * Z.fall) : 0; Z.ds += clamp(acc[k][0], -m, m); Z.dt += clamp(acc[k][1], -m, m); Z.rho = Z.b.rho0 + clamp(Z.rho - Z.b.rho0 + acc[k][2], -mt, mt); Z.gs += acc[k][3]; Z.gt += acc[k][4]; const gl = Math.hypot(Z.gs, Z.gt); if (gl > mg) { Z.gs *= mg / gl; Z.gt *= mg / gl; } }); }
      for (const Z of B) { const dr = Z.rho - Z.b.rho0, co = Math.cos(dr), si = Math.sin(dr); Z.b.moved = [Z.ds, Z.dt, dr / rad];
        Z.b.pl = Z.b.pl.map((p) => { const pc = p[0] * Z.s + p[1] * Z.t + p[2], a = p[0] * co - p[1] * si + Z.gs, b = p[0] * si + p[1] * co + Z.gt; return [a, b, pc - a * (Z.s + Z.ds) - b * (Z.t + Z.dt)]; }); } }
    // GIVE WAY. An intrusion costs the block its plain front, and nothing else: no piece is cut off and none is added. For
    // each of its `breaks` heaviest intrusions (heavy enough: `minBreak`), the block's front gains one to three further
    // faces along its own side that most faces the intruder. Each starts on a line along that side (give or take `chipSkew`
    // degrees), set in from where the intruder's edge now is by up to the cost (`chip`), and from the line the front falls
    // away toward the intruder (`chipFall`). The lines run from one side of the block to the opposite side, so the new
    // faces are four-cornered; two lines at slightly different angles leave a ridge between two such faces.
    if (P.chip > 0) for (const X of Bs) { const hits = X.hits.filter((h) => P.chip * h.c >= P.minBreak).sort((a, b) => b.c - a.c).slice(0, P.breaks); if (!hits.length) continue;
      const q5 = rng(seed * 733 + X.b.id * 11 + 1), cx = X.s + X.ds, ct = X.t + X.dt, rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
      for (const h of hits) { const Y = h.o; let nx = Y.s + Y.ds - cx, ny = Y.t + Y.dt - ct; const dist = Math.hypot(nx, ny); if (dist < 1e-6) continue; nx /= dist; ny /= dist;
        const ax = rot([1, 0], X.rho), ay = rot([0, 1], X.rho), dx = (nx * ax[0] + ny * ax[1]) / X.hw, dy = (nx * ay[0] + ny * ay[1]) / X.hh, alongS = Math.abs(dx) >= Math.abs(dy), n = alongS ? (dx >= 0 ? ax : [-ax[0], -ax[1]]) : (dy >= 0 ? ay : [-ay[0], -ay[1]]), supX = alongS ? X.hw : X.hh;
        const supY = Y.hw * Math.abs(nx) + Y.hh * Math.abs(ny), e = Math.min(P.chip * h.c, 0.5 * supX), D0 = Math.min(supX, dist - supY), m = 1 + (q5() < 0.5 ? 1 : 0) + (q5() < 0.2 ? 1 : 0);
        for (let i = 0; i < m; i++) { const n3 = rot(n, P.chipSkew * rad * (2 * q5() - 1)), D = Math.max(D0 - e * (0.3 + 0.7 * q5()), 0.2 * supX), k = Math.exp(Math.log(P.chipFall[0]) + Math.log(P.chipFall[1] / P.chipFall[0]) * q5()), f = X.b.pl[0];
          X.b.pl.push([f[0] - k * n3[0], f[1] - k * n3[1], f[2] + k * (D + n3[0] * cx + n3[1] * ct)]); } X.b.chipped = (X.b.chipped || 0) + m; } }
    // CRUSH (tried, off: the small blocks read as studs set along a seam). An intrusion costs, and the cost is paid in blocks, not in cuts. Nothing is divided. For each block's `breaks`
    // deepest intrusions, smaller blocks are thrown where the two now meet, more of them the deeper the intrusion and the
    // longer the meeting (`crush`). They are blocks like any other, of the same sets, turned as the smaller of the two is
    // turned (give or take `kidTurn`), no larger than `kidMax` of the smaller one's ground. Each must STRADDLE the line where one of
    // the two fronts gives way to the other, and stands out from that line by a share of its own size (`stand`): so at a step
    // it sits on the lower block against the higher one's side, and at a crossing of two fronts it sits over the crossing.
    if (P.crush > 0) { const env = (Z, x) => Math.min(...Z.b.pl.map((p) => p[0] * x[0] + p[1] * x[1] + p[2])), seenPair = new Set(), list = [];
      Bs.forEach((X, i) => { for (const h of X.hits.slice().sort((a, b) => b.pen - a.pen).slice(0, P.breaks)) { const k = h.i * 100000 + h.j; if (seenPair.has(k)) continue; seenPair.add(k); list.push(h); } });
      const jobs = []; let want = 0; for (const h of list) { const X = Bs[h.i], Y = Bs[h.j], xs = X.s + X.ds, xt = X.t + X.dt, ys = Y.s + Y.ds, yt = Y.t + Y.dt;
        // where they meet now: the ground they still share, or if they have parted, the gap between them
        let l = Math.max(xs - X.hw, ys - Y.hw), r = Math.min(xs + X.hw, ys + Y.hw), lo = Math.max(xt - X.hh, yt - Y.hh), hi = Math.min(xt + X.hh, yt + Y.hh); if (r < l) [l, r] = [r, l]; if (hi < lo) [lo, hi] = [hi, lo]; l = Math.max(l, -P.W); r = Math.min(r, P.W); lo = Math.max(lo, T0); hi = Math.min(hi, T1); if (r <= l || hi <= lo) continue;
        const small = X.hw * X.hh <= Y.hw * Y.hh ? X : Y, cap = P.kidMax * 4 * small.hw * small.hh; if (cap < 1.5 * P.kidMin) continue;
        const n = P.crush * h.pen * Math.min(Math.max(r - l, hi - lo), 3) / 0.5; jobs.push({ X, Y, small, l, r, lo, hi, cap, n }); want += n; }
      const scale = Math.min(1, P.maxKids / Math.max(want, 1e-9)), q4 = rng(seed * 419 + 23), g4 = () => Math.sqrt(-2 * Math.log(1 - q4() * 0.999)) * Math.cos(2 * PI * q4());
      for (const J of jobs) { const n = Math.min(8, Math.floor(J.n * scale + q4()));
        for (let i = 0; i < n; i++) { const a = Math.min(J.cap, P.kidMin * Math.pow(1 - q4() * 0.9999, -1 / P.alpha)), asp = Math.exp(0.5 * g4()), w = Math.sqrt(a / asp), h = Math.sqrt(a * asp), md = Math.min(w, h);
          // it must STRADDLE the line where one front gives way to the other: tried up to `kidTries` times, else it is not made
          let x = null, eX = 0, eY = 0; for (let tr = 0; tr < P.kidTries && !x; tr++) { const c = [J.l + (J.r - J.l) * q4(), J.lo + (J.hi - J.lo) * q4()], dl = (v) => env(J.X, v) - env(J.Y, v), d0 = dl(c), gx = (dl([c[0] + 0.05, c[1]]) - d0) / 0.05, gy = (dl([c[0], c[1] + 0.05]) - d0) / 0.05;
            if (Math.abs(d0) <= 0.45 * md * Math.hypot(gx, gy) && Math.max(env(J.X, c), env(J.Y, c)) > -0.6) { x = c; eX = env(J.X, c); eY = env(J.Y, c); } }
          if (!x) continue; const d = Math.max(eX, eY) + P.stand * md * (0.2 + 0.8 * q4());
          make(x[0], x[1], w, h, false, false, d); const b = blocks[blocks.length - 1], rho = J.small.rho + P.kidTurn * rad * (2 * q4() - 1), co = Math.cos(rho), si = Math.sin(rho); b.kid = true;
          b.pl = b.pl.map((p) => { const pc = p[0] * x[0] + p[1] * x[1] + p[2], aa = p[0] * co - p[1] * si, bb = p[0] * si + p[1] * co; return [aa, bb, pc - aa * x[0] - bb * x[1]]; }); } } }
    // SHATTER (retracted, off: it divides a block, and a divided block is cut polystyrene). An intrusion costs. For its `breaks` heaviest intrusions (if heavy enough: `minBreak`), a block loses a strip
    // along the side that faces the intruder, as deep as the cost (`shatter`). The strip is broken crosswise into two to five
    // FRAGMENTS (`grain`), each sunk a little (`sink`), tipped toward the intruder (`drag`) and jostled; between the block and
    // its fragments, and between fragment and fragment, a crack stands open (`crack` wide, its walls falling at `wall`).
    if (P.shatter > 0) for (const X of Bs) { const hits = X.hits.filter((h) => P.shatter * h.c >= P.minBreak).sort((a, b) => b.c - a.c).slice(0, P.breaks); if (!hits.length) continue;
      const q3 = rng(seed * 613 + X.b.id * 7 + 3), cx = X.s + X.ds, ct = X.t + X.dt, K = P.wall, hg = P.crack / 2, rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
      for (const h of hits) { const Y = h.o; let nx = Y.s + Y.ds - cx, ny = Y.t + Y.dt - ct; const dist = Math.hypot(nx, ny); if (dist < 1e-6) continue;
        // which way the strip faces: `aim` 'own' = the block's own side that most faces the intruder, so every break runs along the
        // block's own directions and no piece comes to a point; 'at' = straight at the intruder, turned by up to `skew` (kept as a record)
        let n, supX, supT0; if (P.aim === 'own') { const ax = rot([1, 0], X.rho), ay = rot([0, 1], X.rho), dx = (nx * ax[0] + ny * ax[1]) / X.hw, dy = (nx * ay[0] + ny * ay[1]) / X.hh; q3();
          if (Math.abs(dx) >= Math.abs(dy)) { n = dx >= 0 ? ax : [-ax[0], -ax[1]]; supX = X.hw; supT0 = X.hh; } else { n = dy >= 0 ? ay : [-ay[0], -ay[1]]; supX = X.hh; supT0 = X.hw; } }
        else { n = rot([nx / dist, ny / dist], P.skew * rad * (2 * q3() - 1)); supX = X.hw * Math.abs(n[0]) + X.hh * Math.abs(n[1]); supT0 = X.hw * Math.abs(n[1]) + X.hh * Math.abs(n[0]); }
        const tau = [-n[1], n[0]], dirY = [nx / dist, ny / dist], supY = Y.hw * Math.abs(dirY[0]) + Y.hh * Math.abs(dirY[1]);
        const e = Math.min(P.shatter * h.c, 0.6 * supX), D = Math.max(Math.min(supX, dist - supY) - e, 0.25 * supX), nc = n[0] * cx + n[1] * ct, supT = supT0;
        const nf = clamp(Math.round(2 * supT / (e * P.grain)), 2, 5), cuts = []; for (let i = 1; i < nf; i++) cuts.push({ u: -supT + 2 * supT * (i + P.uneven * (q3() - 0.5)) / nf, w: rot(tau, (P.aim === 'own' ? 0 : 1.5 * P.skew * rad) * (2 * q3() - 1)) });
        for (let i = 0; i < nf; i++) { const dd = -P.sink * e * (0.2 + 0.8 * q3()); let tg = [-n[0] * P.drag * q3() + P.jostle * (2 * q3() - 1), -n[1] * P.drag * q3() + P.jostle * (2 * q3() - 1)]; const tl = Math.hypot(tg[0], tg[1]), tm = 0.2 * X.fall; if (tl > tm) tg = [tg[0] * tm / tl, tg[1] * tm / tl];
          const um = ((i === 0 ? -supT : cuts[i - 1].u) + (i === nf - 1 ? supT : cuts[i].u)) / 2, x0 = [cx + n[0] * (D + e / 2) + tau[0] * um, ct + n[1] * (D + e / 2) + tau[1] * um];
          const pl = X.b.pl.map((p) => [p[0] + tg[0], p[1] + tg[1], p[2] + dd - tg[0] * x0[0] - tg[1] * x0[1]]), ff = pl[0];
          pl.push([ff[0] + K * n[0], ff[1] + K * n[1], ff[2] - K * (D + hg + nc)]);
          if (i > 0) { const c = cuts[i - 1]; pl.push([ff[0] + K * c.w[0], ff[1] + K * c.w[1], ff[2] - K * (c.w[0] * cx + c.w[1] * ct + c.u + hg)]); }
          if (i < nf - 1) { const c = cuts[i]; pl.push([ff[0] - K * c.w[0], ff[1] - K * c.w[1], ff[2] + K * (c.w[0] * cx + c.w[1] * ct + c.u - hg)]); }
          blocks.push({ id: blocks.length, floor: false, frag: true, of: X.b.id, sc: x0[0], tc: x0[1], w: 2 * supT / nf, h: e, a: 2 * supT * e / nf, d0: X.b.d0 + dd, full: false, pl, tone: X.b.tone * (0.93 + 0.1 * q3()), seen: 0, t0: 1e9, t1: -1e9, moved: X.b.moved }); }
        const f = X.b.pl[0]; X.b.pl.push([f[0] - K * n[0], f[1] - K * n[1], f[2] + K * (D - hg + nc)]); X.b.broken = (X.b.broken || 0) + 1; } }
    // MORPH. A block is not one rigid crate. A share of the longer blocks (`joints`) bend at one or two JOINTS across their
    // length. Beyond a joint the block is turned a little in the face (`bendTurn`), its front is folded a little about the
    // joint line (`fold`), and it is a little wider or narrower (`taper`); `morph` scales all three, 1 being subtle. The front
    // before a joint and the front after it agree all along the joint line, so the surface bends there without a step, a gap
    // or a crack: it is one body with a turn in it, not two pieces. (Made as two or three convex parts that end on the joint.)
    if (P.morph > 0) for (const Z of Bs) { const q6 = rng(seed * 557 + Z.b.id * 17 + 9), tall = Z.hh >= Z.hw, L = 2 * (tall ? Z.hh : Z.hw); if (q6() >= P.joints || L < P.jointMin || Z.b.g < P.plain) continue;
      const rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)], ax = rot(tall ? [0, 1] : [1, 0], Z.rho), tj = [-ax[1], ax[0]], c = [Z.s + Z.ds, Z.t + Z.dt], k = L >= 2.5 && q6() < 0.3 ? 2 : 1, K = 6;
      const segs = [{ base: Z.b.pl, walls: [] }]; let cur = Z.b.pl;
      for (let i = 0; i < k; i++) { const u = L * ((i + 1) / (k + 1) + 0.25 / (k + 1) * (2 * q6() - 1) - 0.5), H = [c[0] + ax[0] * u, c[1] + ax[1] * u], nj = rot(ax, P.jointSkew * rad * (2 * q6() - 1)), th = P.morph * P.bendTurn * rad * (2 * q6() - 1), ta = 1 + clamp(P.morph * P.taper * (2 * q6() - 1), -0.4, 0.4);
        const de = clamp(P.morph * P.fold * (2 * q6() - 1), -0.2 * Z.fall, 0.2 * Z.fall), f = cur[0], nH = nj[0] * H[0] + nj[1] * H[1], fB = [f[0] + de * nj[0], f[1] + de * nj[1], f[2] - de * nH];
        const next = cur.map((p, j) => { if (j === 0) return fB; const g = [p[0] - f[0], p[1] - f[1]], c0 = p[2] - f[2]; if (j >= 5) return [fB[0] + g[0], fB[1] + g[1], fB[2] + c0];   // further faces fold with the front and do not turn, so they too agree on the joint
          const sc2 = (1 / ta - 1) * (tj[0] * g[0] + tj[1] * g[1]), g2 = rot([g[0] + sc2 * tj[0], g[1] + sc2 * tj[1]], th); return [fB[0] + g2[0], fB[1] + g2[1], fB[2] + g[0] * H[0] + g[1] * H[1] + c0 - g2[0] * H[0] - g2[1] * H[1]]; });
        segs[segs.length - 1].walls.push([f[0] - K * nj[0], f[1] - K * nj[1], f[2] + K * nH]); segs.push({ base: next, walls: [[fB[0] + K * nj[0], fB[1] + K * nj[1], fB[2] - K * nH]] }); cur = next; }
      Z.b.segs = segs.map((g) => g.base.concat(g.walls)); Z.b.bent = k; }
    // LAYERS. A large block is not one slab with one front: part of its front has come away. A share (`layers`) of the large
    // blocks stand in two layers, the largest (area `threeFrom` or more) as often in three. The outer layer keeps the
    // block's own front but covers only `keep` of it: it ends on a line parallel to one of the block's own four sides, any
    // of them, with a wall that slopes as that side does. Behind it the block goes on, the same front set back by `shelf`.
    // Nothing is parted from anything: the block is one body with a step in its face.
    if (P.layers > 0) for (const b of blocks) { if (b.floor || b.g < P.plain || b.segs) continue; const r = rng(seed * 701 + b.id * 23 + 13); if (r() >= P.layers) continue;
      const n = b.a >= P.threeFrom && r() < 0.5 ? 3 : 2, f = b.pl[0], lo = Math.max(b.tB, T0), hv = b.tT - lo, segs = []; let back = 0, last = null;
      for (let k = 0; k < n; k++) { const pl = b.pl.map((p, j) => j === 0 ? [p[0], p[1], p[2] - back] : p);
        if (k < n - 1) { let i = 1 + Math.floor(4 * r()), fr = 1 - (P.keep[0] + (P.keep[1] - P.keep[0]) * r()); if (last && last[0] === i) fr = last[1] * (0.3 + 0.3 * r());
          const sp = b.pl[i], g = [sp[0] - f[0], sp[1] - f[1]], kap = Math.hypot(g[0], g[1]), D = (i === 4 ? lo - b.tB : 0) + fr * (i <= 2 ? b.w : hv);
          pl.push([sp[0], sp[1], sp[2] - back - kap * D]); last = [i, fr]; back += P.shelf * (0.7 + 0.6 * r()); }
        segs.push(pl); }
      // `proudLayer`: the block as thrown is the layer at the back, and the outer layers stand forward of it. (false: the
      // block as thrown is the outer layer and the rest is set back; that lets the corners of blocks behind it come through.)
      if (P.proudLayer) for (const pl of segs) for (let j = 0; j < pl.length; j++) if (j === 0 || j >= b.pl.length) pl[j] = [pl[j][0], pl[j][1], pl[j][2] + back];
      b.segs = segs; b.layered = n; }
    // what of each block can be seen: where it is still above the back of the rock
    const dom = [[-P.W, T0], [P.W, T0], [P.W, TT], [-P.W, TT]];
    const parts = []; for (const b of blocks) for (const pl of b.segs || [b.pl]) parts.push({ b, pl, pid: parts.length, a: b.a });
    for (const b of parts) { let r = dom; for (const p of b.pl) { r = clip(r, -p[0], -p[1], p[2] + P.deep); if (r.length < 3) break; } b.box = r.length < 3 ? null : r.reduce((o, v) => [Math.min(o[0], v[0]), Math.max(o[1], v[0]), Math.min(o[2], v[1]), Math.max(o[3], v[1])], [1e9, -1e9, 1e9, -1e9]); }
    const liveP = parts.filter((b) => b.box).sort((x, y) => y.a - x.a), live = blocks, pieces = [], E = 1e-7;
    const see = (LP, tally) => { const out = []; for (const pt of LP) for (let j = 0; j < pt.pl.length; j++) { const b = pt.b; const p = pt.pl[j]; let r = clip(dom, -p[0], -p[1], p[2] + P.deep);
      for (let k = 0; k < pt.pl.length && r.length >= 3; k++) if (k !== j) { const o = pt.pl[k]; r = clip(r, p[0] - o[0], p[1] - o[1], o[2] - p[2]); }
      if (r.length < 3 || area(r) < E) continue; let list = [r];
      for (const m of LP) { if (m === pt) continue; const next = [];
        for (const Q of list) { let s0 = 1e9, s1 = -1e9, t0 = 1e9, t1 = -1e9; for (const v of Q) { s0 = Math.min(s0, v[0]); s1 = Math.max(s1, v[0]); t0 = Math.min(t0, v[1]); t1 = Math.max(t1, v[1]); }
          if (s1 < m.box[0] || s0 > m.box[1] || t1 < m.box[2] || t0 > m.box[3]) { next.push(Q); continue; }
          let I = Q; for (let k = 0; k < m.pl.length && I.length >= 3; k++) { const o = m.pl[k]; I = clip(I, p[0] - o[0], p[1] - o[1], o[2] - p[2]); }   // where m is higher
          if (I.length < 3 || area(I) < E) { next.push(Q); continue; }
          let rem = Q; for (let k = 0; k < m.pl.length && rem.length >= 3; k++) { const o = m.pl[k], out = clip(rem, o[0] - p[0], o[1] - p[1], p[2] - o[2]); if (out.length >= 3 && area(out) > E) next.push(out); rem = clip(rem, p[0] - o[0], p[1] - o[1], o[2] - p[2]); } }
        list = next; if (!list.length) break; }
      for (const Q of list) { if (tally) { const a = area(Q); b.seen += a; for (const v of Q) { b.t0 = Math.min(b.t0, v[1]); b.t1 = Math.max(b.t1, v[1]); } } out.push({ b, j, p, Q, pt }); } } return out; };
    for (const c of see(liveP, true)) pieces.push(c);
    // each body by itself, as if the others were not there: what of it shows when the bodies are bent apart (`slip`)
    const apart = P.slip > 0 && faults.length ? [...bodyOf.values()].map((BD) => see(liveP.filter((pt) => pt.b.body === BD.id), false)) : null;
    // a block's own front, before any other block hides part of it: how many corners
    const own = (b) => { let r = [[-99, -99], [99, -99], [99, 99], [-99, 99]]; const p = b.pl[0]; for (let k = 1; k < b.pl.length && r.length >= 3; k++) { const o = b.pl[k]; r = clip(r, p[0] - o[0], p[1] - o[1], o[2] - p[2]); }
      const o = []; for (const v of r) if (!o.length || Math.hypot(v[0] - o[o.length - 1][0], v[1] - o[o.length - 1][1]) > 0.03) o.push(v); if (o.length > 1 && Math.hypot(o[0][0] - o[o.length - 1][0], o[0][1] - o[o.length - 1][1]) <= 0.03) o.pop(); return o.length; };
    // how many corners each face has AS SEEN: the pieces of one plane of one block taken together. If they fill their own
    // hull the face is convex and its corners are the hull's (near-straight corners and very short sides do not count).
    const faces = new Map(); for (const c of pieces) { const k = c.pt.pid * 32 + c.j; if (!faces.has(k)) faces.set(k, { pts: [], a: 0, b: c.b, j: c.j }); const f = faces.get(k); f.a += area(c.Q); for (const v of c.Q) f.pts.push(v); }
    const fc = { n: 0, a: 0, tri: 0, triA: 0, pt: 0, ptA: 0, kinds: [0, 0, 0, 0, 0, 0, 0] }; for (const f of faces.values()) { if (f.a < 0.03) continue; const h = hull(f.pts); if (h.length < 3) continue; const ha = Math.abs(area(h)); fc.n++; fc.a += f.a; const cv = f.a > 0.93 * ha, co = cornersOf(h, ha); f.tri = cv && co[0] === 3; f.pointed = cv && co[1] < P.point;
      if (f.tri) { fc.tri++; fc.triA += f.a; } if (f.pointed) { fc.pt++; fc.ptA += f.a; fc.kinds[f.b.frag ? 6 : Math.min(f.j, 5)]++; } }
    const vis = live.filter((b) => b.seen > 1e-4), by = vis.map((b) => b.seen).sort((x, y) => y - x), all = by.reduce((x, y) => x + y, 0);
    return { P, blocks, pieces, apart, packed, faces, T0, T1, TT, stat: { thrown: blocks.length, seen: vis.length, top3: +((by[0] + (by[1] || 0) + (by[2] || 0)) / all).toFixed(2), tall: vis.filter((b) => b.t1 - b.t0 >= 0.8 * HH).length,
      small: vis.filter((b) => b.seen < 0.5).length, smallShare: +(vis.filter((b) => b.seen < 0.5).reduce((x, b) => x + b.seen, 0) / all).toFixed(2), faces: fc.n, tri: fc.tri, triShare: +(fc.triA / fc.a).toFixed(3), pointed: fc.pt, pointedShare: +(fc.ptA / fc.a).toFixed(3), pointedBy: fc.kinds, bent: vis.filter((b) => b.bent).length, layered: vis.filter((b) => b.layered).length, creased: vis.filter((b) => b.creased).length, creases: vis.reduce((o, b) => o + (b.creased || 0), 0), chipped: vis.filter((b) => b.chipped).length, kids: blocks.filter((b) => b.kid).length, kidsSeen: vis.filter((b) => b.kid).length, kidShare: +(vis.filter((b) => b.kid).reduce((x, b) => x + b.seen, 0) / all).toFixed(2), broken: vis.filter((b) => b.broken).length, fragSeen: vis.filter((b) => b.frag).length, fragShare: +(vis.filter((b) => b.frag).reduce((x, b) => x + b.seen, 0) / all).toFixed(2), turned: (() => { const v = vis.filter((b) => b.moved).map((b) => Math.abs(b.moved[2])).sort((x, y) => x - y); return v.length ? [+v[v.length >> 1].toFixed(1), +v[Math.floor(v.length * 0.9)].toFixed(1)] : [0, 0]; })(), corners: [3, 4, 5, 6, 7].map((n) => vis.filter((b) => { const c = own(b); return n < 7 ? c === n : c >= 7; }).length), floorSeen: vis.filter((b) => b.floor).length, floorShare: +(vis.filter((b) => b.floor).reduce((x, b) => x + b.seen, 0) / all).toFixed(2), tris: pieces.reduce((x, c) => x + c.Q.length - 2, 0) } };
  }

  function scene(o) { const seed = o.seed || 1, B = Build(o.crag === true ? {} : o.crag, seed), P = B.P, th = P.ang * rad;
    const st = Stage({ front: 3, steps: [{ run: 2.5, rise: P.H, ang: P.ang }, { run: 3 }], W: P.W, roll: 0.03, wob: 0, back: 1.0 }, seed), z0 = st.zOf(st.R[0].p) + 0.15;
    const e2 = [0, Math.sin(th), -Math.cos(th)], nn = [0, Math.cos(th), Math.sin(th)], at = (v, d) => [v[0], e2[1] * v[1] + nn[1] * d, z0 + e2[2] * v[1] + nn[2] * d];
    // SWAY. Long before it broke, the rock swayed and sagged. The finished cliff is bent, all of it together, along two very
    // long folds. One lies in the face: along some direction, any, everything is turned a little more the further along it is,
    // so every line across the wall runs in one shallow arc, or a slow S, and `sway` is how many degrees the turn differs
    // from one end of the wall to the other. The other is in depth: along another direction the face swells out and sinks
    // in, by `bow` degrees of slope end to end. A fold is `swayLen` times the wall's diagonal long, so the wall holds a
    // third of a wave to nearly a whole one. Nothing is cut or moved against anything else; fronts become very slightly curved.
    const bent = P.sway > 0 || P.bow > 0, qs = rng(seed * 467 + 31), c0 = [0, (B.T0 + B.T1) / 2], Ld = Math.hypot(2 * P.W, B.T1 - B.T0);
    const mk = (deg, ph, lam, p0) => { const u = [Math.cos(ph), Math.sin(ph)], k = 2 * PI / lam, ext = Math.abs(P.W * u[0]) + Math.abs((B.T1 - B.T0) / 2 * u[1]);
      let lo = 1e9, hi = -1e9; for (let i = 0; i <= 40; i++) { const v = Math.sin(k * (-ext + 2 * ext * i / 40) + p0); lo = Math.min(lo, v); hi = Math.max(hi, v); }
      const A = deg * rad / Math.max(hi - lo, 0.05), tm = A * (hi + lo) / 2, th0 = (a) => A * Math.sin(k * a + p0) - tm, Th = (a) => -A / k * (Math.cos(k * a + p0) - Math.cos(p0)) - tm * a;
      return { u, v: [-u[1], u[0]], th: th0, Th, k, dir: ((ph / rad) % 180 + 180) % 180, waves: 2 * ext / lam }; };
    const draw = () => [PI * qs(), Ld * (P.swayLen[0] + (P.swayLen[1] - P.swayLen[0]) * qs()), 2 * PI * qs()], rS = draw(), rB = draw(), fS = mk(P.sway, rS[0], rS[1], rS[2]), fB = mk(P.bow, rB[0], rB[1], rB[2]);
    // how far a fold moves a point of the face: along the face (two numbers) and in depth
    const disp = (gS, gB) => (w) => { const r = [w[0] - c0[0], w[1] - c0[1]], a1 = r[0] * gS.u[0] + r[1] * gS.u[1], b1 = r[0] * gS.v[0] + r[1] * gS.v[1], du = -gS.th(a1) * b1, dv = gS.Th(a1), a2 = r[0] * gB.u[0] + r[1] * gB.u[1];
      return [du * gS.u[0] + dv * gS.v[0], du * gS.u[1] + dv * gS.v[1], gB.Th(a2)]; };
    const D0 = disp(fS, fB);
    // SLIP. The rock was bent first and broke into its bodies afterwards, and each body has since turned and slid. So a body
    // does not carry the stretch of the curve that lies where it now stands, but another stretch: the one `slip` further
    // along (half to one and a half times that, in any direction), on the same folds. Each body is left standing where the
    // whole cliff's curve puts its middle, but it faces and slopes as its own stretch does. So the curve does not run on
    // from one body into the next: at a meeting the lines change direction and the two fronts stand at different depths.
    // Each body is drawn whole, and where two now overlap the one in front shows. (`held`: the first form of this, kept as
    // a record: the body's facing and slope are held to the shared curve too, and its stretch is turned with its grain;
    // what is left over is then too slight to see.)
    const fieldOf = new Map(), field = (id) => { if (!B.apart || id === null) return D0; if (fieldOf.has(id)) return fieldOf.get(id);
      const bl = B.blocks.filter((b) => b.body === id), aa = bl.reduce((x, b) => x + b.a, 0), c = [bl.reduce((x, b) => x + b.a * b.sc, 0) / aa, clamp(bl.reduce((x, b) => x + b.a * b.tc, 0) / aa, B.T0, B.T1)], rho = bl[0].rho0;
      const r = rng(seed * 283 + id * 19 + 7), ph = 2 * PI * r(), l = P.slip * (0.5 + r()), sh = [l * Math.cos(ph), l * Math.sin(ph)];
      const along = (g, a) => 2 * PI / g[1] * (sh[0] * Math.cos(g[0] + a) + sh[1] * Math.sin(g[0] + a)), tw = P.held ? rho : 0, Dk = disp(mk(P.sway, rS[0] + tw, rS[1], rS[2] + along(rS, tw)), mk(P.bow, rB[0] + tw, rB[1], rB[2] + along(rB, tw)));
      const e = 0.05, lin = (D) => { const b0 = D(c), s1 = D([c[0] + e, c[1]]), s0 = D([c[0] - e, c[1]]), t1 = D([c[0], c[1] + e]), t0 = D([c[0], c[1] - e]); return (x) => [0, 1, 2].map((i) => b0[i] + (s1[i] - s0[i]) / (2 * e) * x[0] + (t1[i] - t0[i]) / (2 * e) * x[1]); }, Lk = lin(Dk), L0 = lin(D0);
      const z = [0, 0], F = P.held ? (w) => { const x = [w[0] - c[0], w[1] - c[1]], d = Dk(w), a = Lk(x), b = L0(x); return [d[0] - a[0] + b[0], d[1] - a[1] + b[1], d[2] - a[2] + b[2]]; } : (w) => { const d = Dk(w), a = Lk(z), b = L0(z); return [d[0] - a[0] + b[0], d[1] - a[1] + b[1], d[2] - a[2] + b[2]]; }; F.c = c; F.sh = sh; fieldOf.set(id, F); return F; };
    // the bend may not lift the foot of the wall off the ground: the whole wall is let down by as much as its foot rose most
    let rise = 0; if (bent) for (const c of (B.apart ? B.apart.flat() : B.pieces)) { const D = field(B.apart ? c.b.body : null); for (const w of c.Q) if (w[1] < B.T0 + 0.02) rise = Math.max(rise, D(w)[1]); }
    let SH = D0; const warp = (w, d) => { if (!bent) return [w[0], w[1], d]; const m = SH(w); return [w[0] + m[0], w[1] + m[1] - rise, d + m[2]]; };
    const X = (w, d) => { const r = warp(w, d); return at([r[0], r[1]], r[2]); };
    const pos = [], nrm = [], col = [], idx = []; let nv = 0;
    const put = (pts, n, c) => { const v0 = nv; for (const p of pts) { pos.push(p[0], p[1], p[2]); nrm.push(n[0], n[1], n[2]); col.push(c[0], c[1], c[2]); nv++; } for (let i = 1; i < pts.length - 1; i++) idx.push(v0, v0 + i, v0 + i + 1); };
    for (const c of (B.apart ? B.apart.flat() : B.pieces)) { SH = field(B.apart ? c.b.body : null); const p = c.p, v = c.b.tone, tone = [0.37 * v, 0.385 * v, 0.42 * v]; let n = [-p[0], -p[1] * e2[1] + nn[1], -p[1] * e2[2] + nn[2]]; const l = Math.hypot(n[0], n[1], n[2]); n = n.map((x) => x / l);
      const dq = (w) => p[0] * w[0] + p[1] * w[1] + p[2];
      // drawn a hair larger than it is, in its own plane, so that two pieces of one face overlap instead of leaving a hair's gap
      let gs2 = 0, gt2 = 0; for (const w of c.Q) { gs2 += w[0] / c.Q.length; gt2 += w[1] / c.Q.length; } const fat = c.Q.map((w) => { const l = Math.hypot(w[0] - gs2, w[1] - gt2) || 1; return [w[0] + 0.004 * (w[0] - gs2) / l, w[1] + 0.004 * (w[1] - gt2) / l]; });
      if (!bent) put(fat.map((w) => at(w, dq(w))), n, tone);
      else { // edges in short steps so that they can curve, and each corner lit as the bent surface faces there
        const ring = []; for (let i = 0; i < fat.length; i++) { const u = fat[i], w = fat[(i + 1) % fat.length], m = Math.max(1, Math.ceil(Math.hypot(w[0] - u[0], w[1] - u[1]) / 0.5)); for (let j = 0; j < m; j++) ring.push([u[0] + (w[0] - u[0]) * j / m, u[1] + (w[1] - u[1]) * j / m]); }
        const v0 = nv, e = 0.02; for (const w of [[gs2, gt2], ...ring]) { const x = X(w, dq(w)), s1 = X([w[0] + e, w[1]], dq([w[0] + e, w[1]])), s0 = X([w[0] - e, w[1]], dq([w[0] - e, w[1]])), t1 = X([w[0], w[1] + e], dq([w[0], w[1] + e])), t0 = X([w[0], w[1] - e], dq([w[0], w[1] - e]));
          const A = [s1[0] - s0[0], s1[1] - s0[1], s1[2] - s0[2]], C = [t1[0] - t0[0], t1[1] - t0[1], t1[2] - t0[2]]; let m = [A[1] * C[2] - A[2] * C[1], A[2] * C[0] - A[0] * C[2], A[0] * C[1] - A[1] * C[0]]; const lm = Math.hypot(m[0], m[1], m[2]) * (m[0] * n[0] + m[1] * n[1] + m[2] * n[2] < 0 ? -1 : 1); m = m.map((y) => y / lm);
          pos.push(x[0], x[1], x[2]); nrm.push(m[0], m[1], m[2]); col.push(tone[0], tone[1], tone[2]); nv++; }
        for (let i = 0; i < ring.length; i++) idx.push(v0, v0 + 1 + i, v0 + 1 + (i + 1) % ring.length); }
      // at the ends and the top of the face, back into the hill
      for (let i = 0; i < c.Q.length; i++) { const u = c.Q[i], w = c.Q[(i + 1) % c.Q.length], onS = Math.abs(u[0]) > P.W - 1e-6 && Math.abs(u[0] - w[0]) < 1e-6, onT = u[1] > B.TT - 1e-6 && w[1] > B.TT - 1e-6; if (!onS && !onT) continue;
        const q4 = [X(u, dq(u)), X(u, -P.deep), X(w, -P.deep), X(w, dq(w))], nw = onT ? e2 : [Math.sign(u[0]), 0, 0], dk = tone.map((x) => x * 0.8); put(q4, nw, dk); put(q4.slice().reverse(), nw, dk); } }
    // a dark sheet just in front of the soil, so that a hair's gap between two pieces of one facet shows rock behind it and not daylight
    SH = D0; if (!bent) put([[-P.W, B.T0], [P.W, B.T0], [P.W, B.T1 - 0.1], [-P.W, B.T1 - 0.1]].map((w) => at(w, -0.93)), nn, [0.1, 0.105, 0.12]);
    else { const ns = 24, nt = 10, hs = 2 * P.W / ns, ht = (B.T1 - 0.1 - B.T0) / nt; for (let i = 0; i < ns; i++) for (let j = 0; j < nt; j++) { const s0 = -P.W + i * hs, t0 = B.T0 + j * ht; put([[s0, t0], [s0 + hs, t0], [s0 + hs, t0 + ht], [s0, t0 + ht]].map((w) => X(w, -0.93)), nn, [0.1, 0.105, 0.12]); } }
    return { stage: st, crag: B, folds: bent ? { sway: [+fS.dir.toFixed(0), +fS.waves.toFixed(2)], bow: [+fB.dir.toFixed(0), +fB.waves.toFixed(2)] } : null, meshes: [{ name: 'crag', pos: new Float32Array(pos), nrm: new Float32Array(nrm), col: new Float32Array(col), idx: new Uint32Array(idx) }], ymin: 0, ymax: P.H, look: [0, 0, z0 - 0.4],
      boulders: { L: B.blocks, worst: () => B.stat.top3, passes: B.stat.tall } }; }
  const api = { Build, scene, KIND };
  if (node) module.exports = api; else root.Crag = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
