// MASS. A cliff face from a different idea of what rock is. (The crag threw finished blocks at a face and then repaired
// how they met. Here nothing has a shape before it meets its neighbours.)
//
//   ONE VOLUME. The rock is a box of ground wholly filled by BODIES. Nothing overlaps and nothing is empty.
//   A BODY HAS NO SHAPE OF ITS OWN. It is a centre of growth with a STRENGTH. Every body grows the same way, faster along
//     the GRAIN the whole rock shares than across it, and where two meet the wall between them stands where their growth
//     balances: nearer the weaker one. So each face of a body is the place where one particular neighbour pressed back,
//     and the body's form is the record of everything it grew against.
//   STRENGTHS are long-tailed (`alpha`): a few bodies take large volumes, and the weak ones are wedged where the strong
//     meet, because a weak centre inside a strong body's reach is not there at all (`apart`).
//   WHAT WENT. The old front and top have gone, and then the air has taken the weak rock wherever it could get at it, from
//     any side, whole lumps at a time (see WHAT WENT below). Nothing is cut: what shows is the walls the lost bodies
//     pressed on.
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const G = node ? require('./geology.js') : root.Geology;
  const { rng, Stage } = G, PI = Math.PI, rad = PI / 180;
  const DEF = { W: 6, H: 4.5, ang: 80, front: 5.8, hill: 0.3, back: -1.3, rise: 0.3, top: true, grip: 0.05, heldBy: 'centre', weak: 0.6, alpha: 2, rmin: 0.22, rmax: 1.6, fill: 0.9, apart: 0.8, tall: 1.5, thin: 0.8, tilt: 10, dip: 6, loose: 0.5, gape: 22, rain: 1, bite: [0.35, 0.8], cling: 1.5, crumble: 0.5, fit: 0.7, hug: true, split: 3, splitDip: 25, splitOff: 0.15, splitSlip: [0.04, 0.08], splitStray: 0.5, splitClip: [0.08, 0.2], splitDeep: 0.6, splitChips: 0.9, splitLeast: 1.5, splitLater: false, splitMark: false, shut: true, airMax: 0, sat: 0, satMax: 0, satMin: 0 };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // keep the part of a convex solid (a list of faces) where n.x <= c; the new face is marked `nb`
  function cut(faces, n, c, nb) { const out = [], cap = []; let any = false, E = 1e-9;
    for (const f of faces) { const d = f.pts.map((p) => dot(n, p) - c); if (d.every((x) => x <= E)) { out.push(f); for (let i = 0; i < d.length; i++) if (d[i] > -E) cap.push(f.pts[i]); continue; } any = true; if (d.every((x) => x >= -E)) continue;
      const q = []; for (let i = 0; i < f.pts.length; i++) { const k = (i + 1) % f.pts.length, u = f.pts[i], v = f.pts[k], du = d[i], dv = d[k]; if (du <= 0) q.push(u); if ((du < 0 && dv > 0) || (du > 0 && dv < 0)) { const t = du / (du - dv), w = [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t, u[2] + (v[2] - u[2]) * t]; q.push(w); cap.push(w); } else if (du === 0) cap.push(u); }
      if (q.length >= 3) out.push({ pts: q, nb: f.nb }); }
    if (!any) return faces; const pts = []; for (const p of cap) if (!pts.some((q) => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) + Math.abs(q[2] - p[2]) < 1e-7)) pts.push(p);
    if (pts.length >= 3) { const g = [0, 1, 2].map((i) => pts.reduce((o, p) => o + p[i], 0) / pts.length), l = Math.hypot(n[0], n[1], n[2]), nn = n.map((x) => x / l), a = Math.abs(nn[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]; let e1 = cross(nn, a); const l1 = Math.hypot(e1[0], e1[1], e1[2]); e1 = e1.map((x) => x / l1); const e2 = cross(nn, e1);
      pts.sort((p, q) => Math.atan2(dot(sub(p, g), e2), dot(sub(p, g), e1)) - Math.atan2(dot(sub(q, g), e2), dot(sub(q, g), e1))); out.push({ pts, nb }); }
    return out; }
  const farea = (p) => { let a = [0, 0, 0]; for (let i = 1; i < p.length - 1; i++) { const c = cross(sub(p[i], p[0]), sub(p[i + 1], p[0])); a = [a[0] + c[0], a[1] + c[1], a[2] + c[2]]; } return a; };   // twice the area, as a vector along the normal

  function Build(spec, seed) { const P = Object.assign({}, DEF, spec || {}), q = rng(seed * 911 + 7);
    // UNDER (`under`: a fold spec, or true). The folds come first, as a layer of their own with no rocks in it: one smooth
    // sheet with more of itself than it needs (fold.js with no plates, and with cells as large as a rock, so that it
    // cannot fold any finer than that). The rock is then a box filled with bodies as
    // before, upright, large enough to hold that sheet with room to spare in front and above; and WHAT WENT is simply every
    // body whose middle lies in front of the sheet. The sheet itself is never drawn and cuts nothing: the face is the walls
    // of the bodies left standing.
    // FIT (`fit`). The sheet is the OUTSIDE of the rock, not something the rock hangs on. So no body may sit astride it:
    // a centre is only set down where its core (`fit` of its strength, in the grain's measure) lies wholly on one side of
    // the sheet, in the rock or in the air. Bodies on the two sides then press on each other across the sheet, and the
    // walls between them, which are the face once the air's bodies have gone, lie near it. A large body is set down
    // wherever the rock is deep enough to hold its core. (`fit` 0: centres fall anywhere, and bodies straddle.)
    let Un = P.under && P.under.env ? P.under.env : null;   // an envelope made elsewhere and handed in (`under.env`): the land's own rock (030-terrain)
    if (!Un && P.under && P.under.by === 'shear') Un = (node ? require('./shear.js') : root.Shear).Build(Object.assign({ W: P.W, H: P.H }, P.under), seed);   // the folds from shears: no sheet, nothing to settle (shear.js)
    if (P.under) { Un = Un || (node ? require('./fold.js') : root.Fold).Build(Object.assign({ W: P.W, H: P.H, cell: 0.3, plates: 14, rmin: 1.5, rmax: 3.5, thick: 1, open: 0.5, roof: 0.3, more: 2, moreAlong: 0.575, stiff: 1, steps: 40, its: 6, rest: 60, skip: 2 }, P.under === true ? {} : P.under), seed);
      P.H = Un.P.H; P.ang = 90; P.hill = -Un.P.deep; P.back = -Un.P.deep - (P.behind == null ? 0 : P.behind); P.front = Un.zmax + 1.5; P.weak = 0; P.loose = P.crumble = 2; P.dip = 0; if (!spec || spec.rmax == null) P.rmax = 2.2; }
    const T0 = -0.6, T1 = Un ? Un.ymax + 1.2 : (P.H + 0.15) / Math.sin(P.ang * rad) + 0.2 + P.rise, box = [[-P.W, P.W], [T0, T1], [P.back, P.front]];
    // the grain: bodies are `tall` times longer up the grain and `thin` times as deep as they are wide; the grain leans `tilt` degrees in the face and `dip` degrees in depth
    const ct = Math.cos(P.tilt * rad), st = Math.sin(P.tilt * rad), cd = Math.cos(P.dip * rad), sd = Math.sin(P.dip * rad), S = [1, P.tall, P.thin];
    const R = [[ct, -st * cd, st * sd], [st, ct * cd, -ct * sd], [0, sd, cd]];   // columns: across, along the grain, into the rock
    const toX = (u) => [0, 1, 2].map((i) => R[i][0] * S[0] * u[0] + R[i][1] * S[1] * u[1] + R[i][2] * S[2] * u[2]), toU = (x) => [0, 1, 2].map((j) => (R[0][j] * x[0] + R[1][j] * x[1] + R[2][j] * x[2]) / S[j]);
    // strengths, strongest first; each centre set down where no stronger body's core already is
    const vol = (Un && Un.share != null ? Un.share : 1) * (box[0][1] - box[0][0]) * (box[1][1] - box[1][0]) * (box[2][1] - box[2][0]) / (S[0] * S[1] * S[2]), rs = []; for (let v = 0; v < P.fill * vol;) { const r = Math.min(P.rmax, P.rmin * Math.pow(1 - q() * 0.9999, -1 / P.alpha)); rs.push(r); v += 4 / 3 * PI * r * r * r; } rs.sort((a, b) => b - a);
const k3 = Math.sqrt(1 / 3), DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [k3, k3, k3], [k3, k3, -k3], [k3, -k3, k3], [k3, -k3, -k3], [-k3, k3, k3], [-k3, k3, -k3], [-k3, -k3, k3], [-k3, -k3, -k3]];
    const whole = (x, u, r) => { const side = Un.rock(x[0], Math.max(x[1], 0.02), x[2]), h = P.fit * r; for (const d of DIRS) { const p = toX([u[0] + d[0] * h, u[1] + d[1] * h, u[2] + d[2] * h]); if (Un.rock(p[0], Math.max(p[1], 0.02), p[2]) !== side) return false; } return true; };
    // HUG (`hug`). Strongest first, and each as close under the sheet as it will go. A centre that would have fallen in
    // the rock is brought straight to the nearest place on the sheet and then back along that line, a little at a time,
    // until its core clears the sheet and no stronger body's core is in the way. So the large bodies stand at the face and
    // the small ones take what is left between them and behind. A centre that falls in the air is set down where it falls,
    // as before: the air has to be full of bodies of its own, or the rock runs out into it as spikes.
    // (Back along the line that, in the grain's measure, stands square to the sheet: only then does the wall lie on it.)
    // And each body under the sheet has its TWIN in the air, straight across the sheet from it, set so that the wall
    // between the two stands on the sheet and lies flat against it: as far out as the body is in if it is as strong, nearer
    // if it has to be weaker to keep its own core clear of rock across a narrow cleft. No twin where none will go.
    const seeds = []; let failed = 0; const twins = [], clear = (L, u, r, k) => L.every((s) => Math.hypot(u[0] - s.u[0], u[1] - s.u[1], u[2] - s.u[2]) >= k * (P.apart * s.r + 0.3 * r)), free = (u, r) => clear(seeds, u, r, 1);
    // a centre in the rock at `x0`, of strength `r`: set down on the line back from the sheet, with its twin. False if it will not go.
    const under = (x0, r) => { const p = Un.near(x0[0], Math.max(x0[1], 0.02), x0[2]), d = sub(x0, p), L = Math.hypot(d[0], d[1], d[2]), step = Math.max(0.06, 0.12 * r);
          const g0 = [0, 1, 2].map((j) => S[j] * (R[0][j] * d[0] + R[1][j] * d[1] + R[2][j] * d[2])), gl = Math.hypot(g0[0], g0[1], g0[2]), up0 = toU(p); if (!(gl > 1e-9)) return false;   // it fell on the sheet itself: there is no line to go back along
          for (let a = step; a <= 1.5 * L + step; a += step) { const u = [up0[0] + g0[0] * a / gl, up0[1] + g0[1] * a / gl, up0[2] + g0[2] * a / gl], x = toX(u); if (!whole(x, u, r) || !free(u, r)) continue; seeds.push({ u, r, w: r * r, uu: dot(u, u) });
            const up = toU(p), e = sub(up, u), A = Math.hypot(e[0], e[1], e[2]); for (let rt = r; rt > 0.3 * r; rt *= 0.85) { const d2 = A * A - r * r + rt * rt; if (d2 <= 0) break; const f = Math.sqrt(d2) / A, m = [up[0] + e[0] * f, up[1] + e[1] * f, up[2] + e[2] * f], xm = toX(m);
              if (Un.rock(xm[0], Math.max(xm[1], 0.02), xm[2]) || !whole(xm, m, rt)) continue; twins.push({ u: m, r: rt, w: rt * rt, uu: dot(m, m), air: true }); break; } return true; } return false; };
    let filled = 0, spotted = 0;
    if (Un && P.hug && P.fit > 0) { for (const r of rs) { let ok = false; for (let k = 0; k < 80 && !ok; k++) { const x0 = [0, 1, 2].map((i) => box[i][0] + (box[i][1] - box[i][0]) * q()); if (Un.skip && Un.skip(x0[0], x0[1], x0[2])) continue;
          if (!Un.rock(x0[0], Math.max(x0[1], 0.02), x0[2])) { if (P.airMax && r > P.airMax) continue; const u0 = toU(x0); if (whole(x0, u0, r) && free(u0, r) && clear(twins, u0, r, 0.5)) { ok = true; seeds.push({ u: u0, r, w: r * r, uu: dot(u0, u0) }); } continue; }
          ok = under(x0, r); }
        if (!ok) failed++; }
      // NO ROCK LEFT EMPTY (`sat`: how many places in a row must be found full before it stops; 0: not done). The strong centres can only be
      // set down where the rock is deep enough for them, so thin rock is left with the few weak ones that happened to fall there. So after
      // them: any place in the rock, and the strongest centre that will still go there, weaker and weaker from `satMax` down to `satMin`, until nothing goes.
      if (P.sat > 0) { let miss = 0; for (let n = 0; n < 4e6 && miss < P.sat; n++) { const x0 = [0, 1, 2].map((i) => box[i][0] + (box[i][1] - box[i][0]) * q()); if ((Un.skip && Un.skip(x0[0], x0[1], x0[2])) || !Un.rock(x0[0], Math.max(x0[1], 0.02), x0[2])) continue;
          let ok = false; for (let r = P.satMax || P.rmax; r >= (P.satMin || P.rmin) && !ok; r *= 0.75) ok = under(x0, r); if (ok) { miss = 0; filled++; } else miss++; } }
      // AND NONE PASSED OVER. An envelope may name places of its own (`spots`) to be tried the same way, each once: thin rock is a small share of all the rock,
      // and the pass above, which stops when it has found the rock full so many times in a row, stops before it has found the thin rock at all.
      if (Un.spots) for (const x0 of Un.spots()) { if (!Un.rock(x0[0], Math.max(x0[1], 0.02), x0[2])) continue; let ok = false; for (let r = P.satMax || P.rmax; r >= (P.satMin || P.rmin) && !ok; r *= 0.75) ok = under(x0, r); if (ok) spotted++; }
      for (const t of twins) seeds.push(t); }
    else for (const r of rs) { let ok = false; for (let k = 0; k < (Un ? 80 : 40) && !ok; k++) { const x = [0, 1, 2].map((i) => box[i][0] + (box[i][1] - box[i][0]) * q()), u = toU(x); ok = seeds.every((s) => Math.hypot(u[0] - s.u[0], u[1] - s.u[1], u[2] - s.u[2]) >= P.apart * s.r + 0.3 * r) && (!Un || !(P.fit > 0) || whole(x, u, r)); if (ok) seeds.push({ u, r, w: r * r, uu: dot(u, u) }); } if (!ok) failed++; }
    // the box, in the grain's own measure, and each body as what is left of it once every neighbour has had its say
    const C = (i, j, k) => toU([box[0][i], box[1][j], box[2][k]]), box0 = [{ pts: [C(0, 0, 1), C(1, 0, 1), C(1, 1, 1), C(0, 1, 1)], nb: -1 }, { pts: [C(0, 0, 0), C(1, 0, 0), C(1, 1, 0), C(0, 1, 0)], nb: -2 }, { pts: [C(0, 0, 0), C(0, 1, 0), C(0, 1, 1), C(0, 0, 1)], nb: -3 }, { pts: [C(1, 0, 0), C(1, 1, 0), C(1, 1, 1), C(1, 0, 1)], nb: -4 }, { pts: [C(0, 1, 0), C(1, 1, 0), C(1, 1, 1), C(0, 1, 1)], nb: -5 }, { pts: [C(0, 0, 0), C(1, 0, 0), C(1, 0, 1), C(0, 0, 1)], nb: -6 }];
    const finish = (raw) => { const faces = raw.map((g) => { const a = farea(g.pts); return { pts: g.pts, nb: g.nb, area: Math.hypot(a[0], a[1], a[2]) / 2 }; }).filter((g) => g.area > 1e-7);
      let cx = [0, 0, 0], n = 0, lo = 1e9, hi = -1e9; for (const g of faces) for (const p of g.pts) { cx = [cx[0] + p[0], cx[1] + p[1], cx[2] + p[2]]; n++; lo = Math.min(lo, p[2]); hi = Math.max(hi, p[2]); } cx = cx.map((x) => x / n);
      for (const g of faces) { const a = farea(g.pts); if (dot(a, sub(g.pts[0], cx)) < 0) g.pts = g.pts.slice().reverse(); const b = farea(g.pts), l = Math.hypot(b[0], b[1], b[2]); g.n = b.map((x) => x / l); } return { faces, c: cx, lo, hi }; };
    const bodies = []; seeds.forEach((s, i) => { const order = seeds.map((t, j) => [j, (t.u[0] - s.u[0]) ** 2 + (t.u[1] - s.u[1]) ** 2 + (t.u[2] - s.u[2]) ** 2 - t.w]).filter((o) => o[0] !== i).sort((a, b) => a[1] - b[1]); let f = box0;
      // ONLY NEAR THE OPEN (an envelope with `skip`). Centres are then set down only where the envelope lets them, and the rest of the box is empty of them. So that no body
      // runs on through the empty part, each starts as a cube about its centre (in the grain's measure), 0.8 of its own strength and `reach` more to every side. Where a side of the cube is left on a body it is a wall like any other.
      if (Un && Un.skip) { const h = 0.8 * s.r + (Un.reach == null ? 0.3 : Un.reach); for (let a = 0; a < 3; a++) for (const sg of [1, -1]) { const n = [0, 0, 0]; n[a] = sg; f = cut(f, n, sg * s.u[a] + h, -7); } }
      // a neighbour whose wall cannot reach the body (it lies wholly beyond the ball that holds what is left of the body) is passed over without being tried
      let bc = null, br = 0; const ball = () => { let n = 0; bc = [0, 0, 0]; for (const g of f) for (const p of g.pts) { bc[0] += p[0]; bc[1] += p[1]; bc[2] += p[2]; n++; } bc = bc.map((x) => x / n); br = 0; for (const g of f) for (const p of g.pts) br = Math.max(br, Math.hypot(p[0] - bc[0], p[1] - bc[1], p[2] - bc[2])); }; ball();
      for (const [j] of order) { const t = seeds[j], n = [2 * (t.u[0] - s.u[0]), 2 * (t.u[1] - s.u[1]), 2 * (t.u[2] - s.u[2])], c = t.uu - s.uu - t.w + s.w; if (dot(n, bc) + Math.hypot(n[0], n[1], n[2]) * br < c - 1e-6) continue; const f2 = cut(f, n, c, j); if (f2 !== f) { f = f2; if (f.length < 4) break; ball(); } }
      if (f.length < 4) { bodies.push(null); return; } const F = finish(f.map((g) => ({ pts: g.pts.map(toX), nb: g.nb })));
      const sx = toX(s.u); bodies.push({ id: i, r: s.r, c: F.c, x: sx, faces: F.faces, surf: F.faces.reduce((o, g) => o + g.area, 0), lo: F.lo, hi: F.hi, held: Un && Un.held ? Un.held(F.c, F.faces, sx) : P.heldBy === 'reach' ? F.lo < P.hill : F.c[2] < P.hill, front: F.faces.some((g) => g.nb === -1), top: F.faces.some((g) => g.nb === -5), bottom: F.faces.some((g) => g.nb === -6), tone: 0.86 + 0.24 * q(), fell: 0, air: !!s.air }); });
    // WELDED. Not every border is a break. A body is welded to the strongest body pressing on it, if that one is at least
    // `cling` times as strong as itself; the strongest in a neighbourhood is welded to nothing and is the core of a LUMP:
    // itself and everything welded on to it, directly or through others. Inside a lump the borders stay shut for good
    // (the creases of the first look). Only borders between two lumps can open. (`cling` 0: nothing is welded.)
    const live0 = bodies.filter(Boolean); for (const b of live0) { b.up = null; if (P.cling > 0) { let best = null; for (const g of b.faces) if (g.nb >= 0 && bodies[g.nb] && (!best || bodies[g.nb].r > best.r)) best = bodies[g.nb]; if (best && best.r > b.r && best.r >= P.cling * b.r) b.up = best; } }
    for (const b of live0) { let c = b; while (c.up) c = c.up; b.lump = c.id; } { const lt = new Map(); for (const b of live0) { if (!lt.has(b.lump)) lt.set(b.lump, 0.86 + 0.24 * rng(seed * 743 + b.lump * 13 + 3)()); if (P.cling > 0) b.tone = lt.get(b.lump) * (0.975 + 0.05 * rng(seed * 743 + b.id * 17 + 9)()); } }
    // STRONG ROCK STANDS. How easily a body falls goes by the strength of its lump's core: in the strongest lump a body
    // falls only when `loose` of it is bare, in the weakest already at `crumble`, the others in between by rank. So after
    // the front has gone, weak lumps go on losing bodies and draw back toward the hill while strong ones stay out.
    const cores = [...new Set(live0.map((b) => b.lump))].sort((x, y) => bodies[x].r - bodies[y].r || x - y), rank = new Map(cores.map((id, i) => [id, cores.length > 1 ? i / (cores.length - 1) : 1])); for (const b of live0) b.loose = P.crumble + (P.loose - P.crumble) * rank.get(b.lump);
    // WHAT WENT. The rock is several bodies deep in front of the HILL (bodies whose middle lies behind `hill`; they never go).
    //  1. The old front goes: every body that reached it. The old top stays, but it is open to the air (`top`).
    //  2. The air gets in wherever it can reach, from any side. A lump whose core is among the weakest `weak` of all lumps
    //     goes, WHOLE, as soon as any body of it is touched by the air; that lets the air through to what was behind it,
    //     above it or under it. Strong lumps stand, even alone out in front, even with nothing left beneath them.
    //  3. What is left holding on to nothing falls: a body that is no longer joined, through standing bodies, to the hill
    //     or to the ground. (A wall smaller than `grip` holds nothing.)
    //  4. A body left with more than `loose` of its surface bare falls.
    // 2 to 4 again until nothing changes. Nothing is cut anywhere.
    const live = bodies.filter(Boolean), gone = (k) => k >= 0 && bodies[k] && bodies[k].fell, open0 = (k) => k === -1 || (P.top && k === -5) || gone(k);
    for (const b of live) { const m = Un && Un.skip ? b.x : b.c; if (Un ? b.air || !Un.rock(m[0], Math.max(m[1], 0.02), m[2]) : b.front && !b.held) b.fell = 1; }
    // (An envelope may say that a standing body lets go, `shed`: it falls as 5, and whatever then holds on to nothing follows it as 3.)
    if (Un && Un.shed) for (const b of live) if (!b.fell && !b.held && Un.shed(b)) b.fell = 5;
    const weakLump = new Set(cores.slice(0, Math.round(P.weak * cores.length))), members = new Map(); for (const b of live) { if (!members.has(b.lump)) members.set(b.lump, []); members.get(b.lump).push(b); }
    for (let pass = 2, ch = true; ch && pass < 300; pass++) { ch = false;
      for (const b of live) { if (b.fell || b.held || !weakLump.has(b.lump) || !b.faces.some((g) => open0(g.nb))) continue; for (const m of members.get(b.lump)) if (!m.fell && !m.held) m.fell = 2; ch = true; }
      { const ok = new Set(), st = []; for (const b of live) if (!b.fell && (b.held || b.bottom)) { ok.add(b.id); st.push(b); } while (st.length) { const b = st.pop(); for (const g of b.faces) if (g.nb >= 0 && g.area >= P.grip && bodies[g.nb] && !bodies[g.nb].fell && !ok.has(g.nb)) { ok.add(g.nb); st.push(bodies[g.nb]); } } for (const b of live) if (!b.fell && !ok.has(b.id)) { b.fell = 3; ch = true; } }
      const go = []; for (const b of live) { if (b.fell || b.held) continue; let bare = 0; for (const g of b.faces) if (open0(g.nb)) bare += g.area; if (bare > b.loose * b.surf) go.push(b); } for (const b of go) { b.fell = 4; ch = true; } }
    // WEDGES. Two bodies left standing side by side do not stay shut. Where the wall between them comes out into the open
    // air, it opens: each body draws back from the wall about a line that lies IN the wall, `bite` of the way in from the
    // open edge, by up to `gape` degrees (each its own amount). So the gap is a wedge, widest at the surface and closed at
    // that line, and it lies exactly along a border that was already there. Nothing new is cut into any body. What it
    // uncovers is the body's own side, turning in from its front; under a body it is an underside.
    // `rain`: a body draws back most where the wall is on top of it and least where the wall is beneath it (1: an underside
    // gives only 15% of what a top gives; 0: all alike). So the body above keeps its edge and overhangs; the one below slopes away under it.
    const stands = (k) => k >= 0 && bodies[k] && !bodies[k].fell, air = (k) => k === -1 || (P.top && k === -5) || k <= -100 || (k >= 0 && bodies[k] && bodies[k].fell);
    let wedges = 0; if (P.gape > 0) { const key = (p) => Math.round(p[0] * 1e5) + ',' + Math.round(p[1] * 1e5) + ',' + Math.round(p[2] * 1e5), ek = (u, v) => { const a = key(u), c = key(v); return a < c ? a + '|' + c : c + '|' + a; };
      for (const b of live) { if (b.fell) continue; const em = new Map(); for (const g of b.faces) for (let i = 0; i < g.pts.length; i++) { const k = ek(g.pts[i], g.pts[(i + 1) % g.pts.length]); if (!em.has(k)) em.set(k, []); em.get(k).push(g); }
        b.cuts = []; for (const g of b.faces) { if (!stands(g.nb) || bodies[g.nb].lump === b.lump) continue; const ex = []; let m = [0, 0, 0]; for (let i = 0; i < g.pts.length; i++) { const u = g.pts[i], v = g.pts[(i + 1) % g.pts.length]; if (em.get(ek(u, v)).some((x) => x !== g && air(x.nb))) { ex.push(u, v); m = [m[0] + u[0] + v[0], m[1] + u[1] + v[1], m[2] + u[2] + v[2]]; } } if (!ex.length) continue;
          const cg = [0, 1, 2].map((i) => g.pts.reduce((o, p) => o + p[i], 0) / g.pts.length), n = g.n; let d = sub(m.map((x) => x / ex.length), cg), dn = dot(d, n); d = [d[0] - dn * n[0], d[1] - dn * n[1], d[2] - dn * n[2]]; if (Math.hypot(...d) < 0.02) d = [-n[2] * n[0], -n[2] * n[1], 1 - n[2] * n[2]]; const dl = Math.hypot(...d); if (dl < 1e-3) continue; d = d.map((x) => x / dl);
          const sOut = Math.max(...ex.map((p) => dot(d, p))), sMin = Math.min(...g.pts.map((p) => dot(d, p))); if (sOut - sMin < 0.05) continue; const r = rng(seed * 1297 + Math.min(b.id, g.nb) * 3571 + Math.max(b.id, g.nb) * 31 + (b.id < g.nb ? 5 : 11));
          const bite = P.bite[0] + (P.bite[1] - P.bite[0]) * r(), a = P.gape * (0.4 + 0.6 * r()) * (1 - 0.85 * P.rain * (1 - n[1]) / 2) * rad, sh = sOut - bite * (sOut - sMin), h = [0, 1, 2].map((i) => cg[i] + (sh - dot(d, cg)) * d[i]), n2 = [0, 1, 2].map((i) => Math.cos(a) * n[i] + Math.sin(a) * d[i]); b.cuts.push({ n: n2, c: dot(n2, h), j: g.nb }); } }
      for (const b of live) { if (b.fell || !b.cuts.length) continue; let f = b.faces.map((g) => ({ pts: g.pts, nb: g.nb })); for (const c of b.cuts) { const f2 = cut(f, c.n, c.c, -100 - c.j); if (f2 !== f && f2.length >= 4) { f = f2; wedges++; } } const F = finish(f); b.faces = F.faces; b.c = F.c; } }
    // SPLIT (`split`: how many bodies are cut; 0 for none). The standing bodies of which most can be seen from straight in front, that many of them, are
    // each cut clean through, once, by one flat cut through the middle (`splitOff` of the body's depth along the cut's
    // normal to either side). The cut comes out through the face as a line at any angle, and leans up to `splitDip` degrees out of
    // square to the face. The half above the cut then slides along the cut by `splitSlip` of the length of the cut across the face:
    // down the cut's slope where it has one, and aside by chance (`splitStray`). Neither half is turned and the two cut faces stay
    // against each other, with no gap. A body of which less than `splitLeast` square metres can be seen is never cut, and where sediment is
    // laid (see `scene`) a body is left whole, and the next one taken, if sediment lies on the cut itself or on both of its halves; if it lies on the half over
    // the cut only, the half under the cut is the one that moves, the other way. So the sediment covers and is never cracked or left in the air. Both halves keep the body's tone (`splitMark` colours them instead, so they can be found: a way of looking). The sliding half is moved as it is: it goes a little into
    // whatever stands beside it on one side and leaves a slot as wide as the slide on the other. The edges of the cut are chipped where they
    // come out into the open (see CHIPPED), so that the cut can be seen.
    let splits = 0, left = 0, didSplit = false; const splitAt = [], split = (avoid) => { if (didSplit || !(P.split > 0)) return; didSplit = true; const ext = (f, d) => { let lo = 1e9, hi = -1e9; for (const g of f) for (const p of g.pts) { const s = dot(d, p); if (s < lo) lo = s; if (s > hi) hi = s; } return hi - lo; };
      const st = live.filter((b) => !b.fell).map((b) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const g of b.faces) for (const p of g.pts) for (let k = 0; k < 3; k++) { if (p[k] < lo[k]) lo[k] = p[k]; if (p[k] > hi[k]) hi[k] = p[k]; } return { b, lo, hi, pl: b.faces.map((g) => [g.n[0], g.n[1], g.n[2], dot(g.n, g.pts[0])]) }; });
      // CHIPPED. The edge where a cut face comes out into the open air is chipped, not grooved. Each stretch of that edge (from one corner of the cut
      // face to the next) may lose its corner on either half (`splitChips`: how often), and a chip is a wedge: nothing at one point of the stretch,
      // widening to `splitClip` metres across the outer face at one end, where it takes the corner off as well. It goes only `splitDeep` of that into
      // the cut itself, so the two halves stay shut and there is no air between them. On one stretch the two halves are chipped toward opposite ends,
      // so the line is uneven: wide on one half where it is narrow or whole on the other.
      const hash = (q) => { const x = Math.sin(q[0] * 12.9898 + q[1] * 78.233 + q[2] * 37.719 + seed) * 43758.5453; return x - Math.floor(x); }, unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return v.map((x) => x / l); };
      const clipRim = (raw0, tag, side, r, w) => { const F0 = finish(raw0), cp = F0.faces.find((g) => g.nb === tag); if (!cp || !(P.splitClip[1] > 0)) return raw0; let f = F0.faces.map((g) => ({ pts: g.pts, nb: g.nb })); const near = (u, v) => Math.abs(u[0] - v[0]) + Math.abs(u[1] - v[1]) + Math.abs(u[2] - v[2]) < 1e-6;
        for (let i = 0; i < cp.pts.length; i++) { const u = cp.pts[i], v = cp.pts[(i + 1) % cp.pts.length], adj = F0.faces.find((g) => g !== cp && g.pts.some((q) => near(q, u)) && g.pts.some((q) => near(q, v))); if (!adj || !air(adj.nb)) continue;
          const Lr = Math.hypot(v[0] - u[0], v[1] - u[1], v[2] - u[2]); if (Lr < 0.2 || r() > P.splitChips) continue; const hiU = dot(u, w) > dot(v, w), wideHi = (hash([0, 1, 2].map((k) => (u[k] + v[k]) / 2)) < 0.5) === (side > 0), wide = wideHi === hiU ? u : v, far = wide === u ? v : u, t = unit(sub(far, wide));
          let ta = cross(adj.n, t); if (dot(ta, cp.n) > 0) ta = ta.map((x) => -x); let tc = cross(cp.n, t); if (dot(tc, adj.n) > 0) tc = tc.map((x) => -x);
          const a = P.splitClip[0] + (P.splitClip[1] - P.splitClip[0]) * r(), reach = (0.4 + 0.6 * r()) * Lr, P1 = [0, 1, 2].map((k) => wide[k] + reach * t[k]), P2 = [0, 1, 2].map((k) => wide[k] + a * ta[k]), P3 = [0, 1, 2].map((k) => wide[k] + P.splitDeep * a * tc[k]);
          let m = unit(cross(sub(P2, P1), sub(P3, P1))); if (dot(m, sub(F0.c, P1)) > 0) m = m.map((x) => -x); const f2 = cut(f, m, dot(m, P1), -100000); if (f2.length >= 4) f = f2; } return f; };
      // seen from straight in front: a point of a face counts if nothing standing lies between it and the front
      const seen = (p, self) => { for (const o of st) { if (o.b === self || p[0] < o.lo[0] || p[0] > o.hi[0] || p[1] < o.lo[1] || p[1] > o.hi[1] || o.hi[2] < p[2]) continue; let t0 = 1e-4, t1 = 1e9; for (const f of o.pl) { const num = f[3] - f[0] * p[0] - f[1] * p[1] - f[2] * p[2]; if (f[2] > 1e-9) t1 = Math.min(t1, num / f[2]); else if (f[2] < -1e-9) t0 = Math.max(t0, num / f[2]); else if (num < 0) { t1 = -1; break; } } if (t0 <= t1) return false; } return true; };
      const big = []; for (const { b } of st) { let fa = 0; for (const g of b.faces) { if (!air(g.nb) || g.n[2] <= 0.1) continue; const cg = [0, 1, 2].map((k) => g.pts.reduce((o, q) => o + q[k], 0) / g.pts.length), sm = [cg].concat(g.pts.map((q) => [0, 1, 2].map((k) => cg[k] + 0.6 * (q[k] - cg[k])))); fa += g.area * g.n[2] * sm.filter((q) => seen(q, b)).length / sm.length; } if (fa > 0) big.push([fa, b]); } big.sort((x, y) => y[0] - x[0] || x[1].id - y[1].id);
      let made = 0; for (const [fa, b] of big) { if (made >= P.split || fa < P.splitLeast) break; const r = rng(seed * 4513 + b.id * 277 + 29);
        const ph = r() * PI, dp = P.splitDip * rad * (2 * r() - 1), n = [Math.cos(ph) * Math.cos(dp), Math.sin(ph) * Math.cos(dp), Math.sin(dp)], raw = b.faces.map((g) => ({ pts: g.pts, nb: g.nb }));
        const c = dot(n, b.c) + P.splitOff * (2 * r() - 1) * ext(raw, n), id2 = bodies.length, fA = cut(raw, n, c, id2), fB = cut(raw, n.map((x) => -x), -c, b.id); if (fA === raw || fB === raw || fA.length < 4 || fB.length < 4) continue;
        // what is laid on this body: on the cut itself (then the body is left whole), on the half under it, on the half over it
        let onA = 0, onB = 0, onCut = 0; if (avoid) { const pl = b.faces.map((g) => [g.n, dot(g.n, g.pts[0])]); for (const [x, m] of avoid) { if (!pl.every((f) => dot(f[0], x) - f[1] <= m)) continue; const h = dot(n, x) - c; if (Math.abs(h) <= m + 0.1) onCut++; else if (h < 0) onA++; else onB++; } }
        if (onCut || (onA && onB)) { left++; continue; } const mvA = onB > 0;
        let e1 = cross(n, [0, 0, 1]); const l1 = Math.hypot(e1[0], e1[1], e1[2]); e1 = l1 > 1e-6 ? e1.map((x) => x / l1) : [1, 0, 0]; const e2 = cross(n, e1), a = r() * 2 * PI, gp = [n[1] * n[0], n[1] * n[1] - 1, n[1] * n[2]];
        let d = [0, 1, 2].map((k) => gp[k] + P.splitStray * (Math.cos(a) * e1[k] + Math.sin(a) * e2[k])); const dl = Math.hypot(d[0], d[1], d[2]) || 1, sl = (P.splitSlip[0] + (P.splitSlip[1] - P.splitSlip[0]) * r()) * ext(raw, e1); d = d.map((x) => x * sl / dl); const dA = mvA ? d.map((x) => -x) : [0, 0, 0], dB = mvA ? [0, 0, 0] : d;
        const cw = unit([r() - 0.5, r() - 0.5, r() - 0.5]), FA = finish(clipRim(fA, id2, 1, r, cw).map((g) => ({ nb: g.nb, pts: g.pts.map((q) => [q[0] + dA[0], q[1] + dA[1], q[2] + dA[2]]) }))), FB = finish(clipRim(fB, b.id, -1, r, cw).map((g) => ({ nb: g.nb, pts: g.pts.map((q) => [q[0] + dB[0], q[1] + dB[1], q[2] + dB[2]]) }))); if (FA.faces.length < 4 || FB.faces.length < 4) continue;
        const cap = FA.faces.find((g) => g.nb === id2); b.faces = FA.faces; b.c = FA.c; b.isCut = 1; const b2 = Object.assign({}, b, { id: id2, faces: FB.faces, c: FB.c, half: b.id, isCut: 2 }); bodies.push(b2); live.push(b2); splits++; made++;
        if (cap) splitAt.push([0, 1, 2].map((k) => +(cap.pts.reduce((o, q) => o + q[k], 0) / cap.pts.length).toFixed(2)).concat([+sl.toFixed(2), Math.round(ph / rad)])); } };
    if (!P.splitLater) split(null);
    // what is drawn: every face of every standing body (two bodies still shut against each other hide their shared wall between them)
    // SHUT WALLS ARE NOT DRAWN (`shut`). Where two standing bodies still lie against each other, the wall between them is
    // drawn on neither side that it cannot be seen from: a body's wall is left out when all of it lies flat against what
    // is left of the neighbour's wall toward it. (Where one of the two has drawn back further, or a half has slid, part of
    // the other's wall shows; that wall is kept whole.) A body buried among others is then not drawn at all.
    const lies = (p, h) => { if (Math.abs(dot(h.n, p) - dot(h.n, h.pts[0])) > 2e-4) return false; const m = h.pts.length; for (let i = 0; i < m; i++) { const u = h.pts[i], v = h.pts[(i + 1) % m], w = h.pts[(i + 2) % m], e = sub(v, u), q = sub(p, u), t = sub(w, u), c1 = [e[1] * q[2] - e[2] * q[1], e[2] * q[0] - e[0] * q[2], e[0] * q[1] - e[1] * q[0]], c2 = [e[1] * t[2] - e[2] * t[1], e[2] * t[0] - e[0] * t[2], e[0] * t[1] - e[1] * t[0]]; if (dot(c1, c2) < -2e-4 * Math.hypot(e[0], e[1], e[2]) * Math.hypot(c2[0], c2[1], c2[2])) return false; } return true; };
    let shutN = 0; const shown = [], show = () => { shown.length = 0; shutN = 0; for (const b of live) { if (b.fell) continue; for (const g of b.faces) { if (g.nb === -2 || g.nb === -6) continue; g.open = air(g.nb) || (g.nb < 0 && g.nb > -100);
      if (P.shut && stands(g.nb) && bodies[g.nb].faces.some((h) => h.nb === b.id && dot(h.n, g.n) < -0.999 && g.pts.every((p) => lies(p, h)))) { shutN += g.pts.length - 2; continue; } shown.push({ b, g }); } } }; show();
    // measures (to look at beside the pictures, not to judge by)
    const corner = (g) => { const p = g.pts, m = 0.12 * Math.sqrt(g.area); let o = p.slice(), chg = true; while (chg && o.length > 3) { chg = false; for (let i = 0; i < o.length; i++) { const u = o[(i + o.length - 1) % o.length], v = o[i], w = o[(i + 1) % o.length], e1 = sub(v, u), e2 = sub(w, v), l1 = Math.hypot(...e1), l2 = Math.hypot(...e2), cr = cross(e1, e2); if (l1 < m || Math.hypot(...cr) < 0.17 * l1 * l2) { o.splice(i, 1); chg = true; break; } } }
      let sharp = 180; for (let i = 0; i < o.length; i++) { const u = o[(i + o.length - 1) % o.length], v = o[i], w = o[(i + 1) % o.length], e1 = sub(u, v), e2 = sub(w, v); sharp = Math.min(sharp, Math.acos(Math.max(-1, Math.min(1, dot(e1, e2) / (Math.hypot(...e1) * Math.hypot(...e2))))) / rad); } return [o.length, sharp]; };
    const fr = shown.filter((x) => x.g.open && x.g.n[2] > 0.1), all = fr.reduce((o, x) => o + x.g.area * x.g.n[2], 0), by = new Map(); let ptA = 0, tri = 0, nf = 0; const cn = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (const x of fr) { const a = x.g.area * x.g.n[2]; by.set(x.b.id, (by.get(x.b.id) || 0) + a); if (x.g.area < 0.03) continue; nf++; const c = corner(x.g); cn[Math.min(c[0], 8)]++; if (c[0] === 3) tri++; if (c[1] < 45) ptA += a; }
    const top = [...by.values()].sort((a, b) => b - a), standing = live.filter((b) => !b.fell);
    const Rv = { P, bodies, live, shown, T0, T1, under: Un, stat: { centres: seeds.length, notSet: failed, filled, spotted, bodies: live.length, fell: live.length - standing.length, fellBy: [1, 2, 3, 4].map((k) => live.filter((b) => b.fell === k).length), hill: live.filter((b) => b.held).length, standing: standing.length, wedges, splits, splitAt, lumps: new Set(standing.map((b) => b.lump)).size, lumpsSeen: new Set(fr.map((x) => x.b.lump)).size, biggestLump: Math.max(...[...standing.reduce((m, b) => m.set(b.lump, (m.get(b.lump) || 0) + 1), new Map()).values()]), seen: by.size, faces: nf, corners: cn.slice(3).join('/'), tri, pointedShare: +(ptA / all).toFixed(3), top3: +((top[0] + (top[1] || 0) + (top[2] || 0)) / all).toFixed(2), depth: [+fr.reduce((o, x) => Math.min(o, ...x.g.pts.map((p) => p[2])), Infinity).toFixed(2), +fr.reduce((o, x) => Math.max(o, ...x.g.pts.map((p) => p[2])), -Infinity).toFixed(2)] } };
    // the cut can be left until later (`splitLater`), so that it can keep clear of what has been laid on the rock: `avoid` is a list of [place, reach] of what lies there
    Rv.split = (avoid) => { split(avoid); show(); Rv.stat.splits = splits; Rv.stat.splitLeft = left; Rv.stat.splitAt = splitAt; Rv.stat.standing = live.filter((b) => !b.fell).length; return Rv; }; return Rv; }

  // NOOKS. A way of looking, not a rule: where could a body the size of a player get IN or BEHIND the rock?
  // The air round the standing rock is cut into small cells (`cell`). A ball `fit` across (the player, crawling) is
  // moved through it from the open air in front of the cliff and above it, wherever it fits between rock, the ground and
  // the two ends (the rock is taken to go on past the ends). Every cell the ball can cover is a place the player can be.
  // Where the ball's centre has rock in the way looking straight out from the cliff, level, the cells it covers count as
  // BEHIND (2); where not, but there is rock straight overhead, and still rock overhead one ball's width further out, as
  // UNDER (1). All else is 0: open ground, open face, and whatever is above the old top. (The ball is not held to the
  // ground: a pocket high on the face counts, though it would have to be climbed to.)
  function Nooks(B, o) { o = o || {}; const P = B.P, th = P.ang * rad, h = o.cell || 0.075, R = (o.fit || 0.6) / 2, m = 0.75, x0 = -P.W, y0 = B.T0, z0 = P.back;
    const nx = Math.ceil(2 * P.W / h), ny = Math.ceil((B.T1 + m - y0) / h), nz = Math.ceil((P.front + m - z0) / h), N = nx * ny * nz, sy = nx, sz = nx * ny, rock = new Uint8Array(N), s = Math.sin(th), c = Math.cos(th);
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) if (s * (y0 + (j + 0.5) * h) + c * (z0 + (k + 0.5) * h) < 0) rock.fill(2, (k * ny + j) * nx, (k * ny + j) * nx + nx);
    for (const b of B.live) { if (b.fell) continue; const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], pl = b.faces.map((g) => [g.n[0], g.n[1], g.n[2], dot(g.n, g.pts[0]) + 1e-9]); for (const g of b.faces) for (const p of g.pts) for (let a = 0; a < 3; a++) { if (p[a] < lo[a]) lo[a] = p[a]; if (p[a] > hi[a]) hi[a] = p[a]; }
      const i0 = Math.max(0, Math.floor((lo[0] - x0) / h)), i1 = Math.min(nx - 1, Math.floor((hi[0] - x0) / h)), j0 = Math.max(0, Math.floor((lo[1] - y0) / h)), j1 = Math.min(ny - 1, Math.floor((hi[1] - y0) / h)), k0 = Math.max(0, Math.floor((lo[2] - z0) / h)), k1 = Math.min(nz - 1, Math.floor((hi[2] - z0) / h));
      for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = x0 + (i + 0.5) * h, y = y0 + (j + 0.5) * h, z = z0 + (k + 0.5) * h; let ins = true; for (const f of pl) if (f[0] * x + f[1] * y + f[2] * z > f[3]) { ins = false; break; } if (ins) rock[(k * ny + j) * nx + i] = 1; } }
    // where the ball's centre cannot be: within its radius of rock, ground, the ends, the bottom or the back
    const rc = Math.ceil(R / h), off = []; for (let dk = -rc; dk <= rc; dk++) for (let dj = -rc; dj <= rc; dj++) for (let di = -rc; di <= rc; di++) if (di * di + dj * dj + dk * dk <= (R / h) * (R / h)) off.push([di, dj, dk]);
    const tight = new Uint8Array(N), each = (v, fn) => { const i = v % nx, j = Math.floor(v / nx) % ny, k = Math.floor(v / sz); for (const [di, dj, dk] of off) { const a = i + di, b = j + dj, e = k + dk; if (a < 0 || b < 0 || e < 0 || a >= nx || b >= ny || e >= nz) continue; fn((e * ny + b) * nx + a); } };
    const edge = (v, A) => { const i = v % nx, j = Math.floor(v / nx) % ny, k = Math.floor(v / sz); return (i > 0 && !A[v - 1]) || (i < nx - 1 && !A[v + 1]) || (j > 0 && !A[v - sy]) || (j < ny - 1 && !A[v + sy]) || (k > 0 && !A[v - sz]) || (k < nz - 1 && !A[v + sz]); };
    for (let v = 0; v < N; v++) { if (rock[v]) { if (edge(v, rock)) each(v, (u) => { tight[u] = 1; }); continue; } const i = v % nx, j = Math.floor(v / nx) % ny, k = Math.floor(v / sz); if ((i + 0.5) * h < R || (nx - i - 0.5) * h < R || (j + 0.5) * h < R || (k + 0.5) * h < R) tight[v] = 1; }
    // the ball's centre, moved in from outside
    const reach = new Uint8Array(N), Q = new Int32Array(N); let qh = 0, qt = 0; const kF = Math.ceil((P.front - z0) / h), jT = Math.ceil((B.T1 - y0) / h), ok = (v) => !rock[v] && !tight[v] && !reach[v];
    for (let v = 0; v < N; v++) { const j = Math.floor(v / nx) % ny, k = Math.floor(v / sz); if ((k >= kF || j >= jT) && ok(v)) { reach[v] = 1; Q[qt++] = v; } }
    while (qh < qt) { const v = Q[qh++], i = v % nx, j = Math.floor(v / nx) % ny, k = Math.floor(v / sz); if (i > 0 && ok(v - 1)) { reach[v - 1] = 1; Q[qt++] = v - 1; } if (i < nx - 1 && ok(v + 1)) { reach[v + 1] = 1; Q[qt++] = v + 1; } if (j > 0 && ok(v - sy)) { reach[v - sy] = 1; Q[qt++] = v - sy; } if (j < ny - 1 && ok(v + sy)) { reach[v + sy] = 1; Q[qt++] = v + sy; } if (k > 0 && ok(v - sz)) { reach[v - sz] = 1; Q[qt++] = v - sz; } if (k < nz - 1 && ok(v + sz)) { reach[v + sz] = 1; Q[qt++] = v + sz; } }
    // where the ball's centre has rock in front of it, or over it; and all the cells the ball covers there
    const val = new Uint8Array(N), hit = (i, y, z, dy, dz, far) => { for (let t = h; t < far; t += h) { const j = Math.floor((y + t * dy - y0) / h), k = Math.floor((z + t * dz - z0) / h); if (j < 0 || k < 0 || j >= ny || k >= nz) return false; if (rock[(k * ny + j) * nx + i] === 1) return true; } return false; };
    for (let v = 0; v < N; v++) { if (!reach[v]) continue; const i = v % nx, j = Math.floor(v / nx) % ny, k = Math.floor(v / sz); if (j >= jT || k >= kF) continue; const y = y0 + (j + 0.5) * h, z = z0 + (k + 0.5) * h, w = hit(i, y, z, -c, s, 1e9) ? 2 : hit(i, y, z, s, c, 1e9) && hit(i, y - 2 * R * c, z + 2 * R * s, s, c, 1e9) ? 1 : 0; if (w) each(v, (u) => { if (!rock[u] && val[u] < w) val[u] = w; }); }
    let nb = 0, nu = 0; for (let v = 0; v < N; v++) { if (val[v] === 2) nb++; else if (val[v] === 1) nu++; }
    // the separate places behind rock, largest first: volume, and how far each runs along the cliff, up, and in depth
    const seen = new Uint8Array(N), places = []; for (let v0 = 0; v0 < N; v0++) { if (val[v0] !== 2 || seen[v0]) continue; let n = 0, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; qh = qt = 0; Q[qt++] = v0; seen[v0] = 1;
      while (qh < qt) { const v = Q[qh++], i = v % nx, j = Math.floor(v / nx) % ny, k = Math.floor(v / sz), w = [i, s * (y0 + j * h) + c * (z0 + k * h), -c * (y0 + j * h) + s * (z0 + k * h)]; n++; w[0] = i * h; for (let a = 0; a < 3; a++) { if (w[a] < lo[a]) lo[a] = w[a]; if (w[a] > hi[a]) hi[a] = w[a]; }
        for (const u of [i > 0 ? v - 1 : -1, i < nx - 1 ? v + 1 : -1, j > 0 ? v - sy : -1, j < ny - 1 ? v + sy : -1, k > 0 ? v - sz : -1, k < nz - 1 ? v + sz : -1]) if (u >= 0 && val[u] === 2 && !seen[u]) { seen[u] = 1; Q[qt++] = u; } }
      if (n * h * h * h >= 0.05) places.push({ vol: +(n * h * h * h).toFixed(2), along: +(hi[0] - lo[0] + h).toFixed(1), up: +(hi[1] - lo[1] + h).toFixed(1), deep: +(hi[2] - lo[2] + h).toFixed(1) }); }
    places.sort((a, b) => b.vol - a.vol);
    return { h, nx, ny, nz, x0, y0, z0, val, rock, stat: { behind: +(nb * h * h * h).toFixed(2), under: +(nu * h * h * h).toFixed(2), places: places.length, largest: places.slice(0, 3) } }; }

  // where the sediment's pieces lie, and how far each reaches: for the cuts to keep clear of
  const touched = (D) => D.cells.filter((c) => c.s.c !== 3 || D.P.floor).map((c) => [c.s.ce, 0.5 * c.s.r + 0.05]);
  function scene(o) { const seed = o.seed || 1, sedOn = !!(o.sediment && o.mass && o.mass !== true && o.mass.under), B = Build(sedOn ? Object.assign({}, o.mass, { splitLater: true }) : o.mass === true ? {} : o.mass, seed), P = B.P, th = P.ang * rad;
    // the sediment is laid on the rock while it is whole; the cuts come after, in bodies it does not lie on
    let Sd = null; if (sedOn && B.under) { Sd = (node ? require('./sediment.js') : root.Sediment).Build(B, Object.assign({ floor: !!o.sedimentFloor }, o.sediment === true ? {} : o.sediment), seed); B.split(touched(Sd)); }
    const topAt = B.under && B.under.top ? B.under.top : () => P.H;
    const st = B.under ? { xmin: -P.W, xmax: P.W, zmin: P.back - 2, zmax: 3.5, Show: (x, z) => (z < P.hill + 0.02 ? topAt(x) : 0) } : Stage({ front: 3, steps: [{ run: 2.5, rise: P.H, ang: P.ang }, { run: 3 }], W: P.W, roll: 0.03, wob: 0, back: 1.0 }, seed), z0 = B.under ? 0 : st.zOf(st.R[0].p) + 0.15;
    const e2 = [0, Math.sin(th), -Math.cos(th)], nn = [0, Math.cos(th), Math.sin(th)], at = (p) => [p[0], e2[1] * p[1] + nn[1] * p[2], z0 + e2[2] * p[1] + nn[2] * p[2]], dir = (n) => [n[0], e2[1] * n[1] + nn[1] * n[2], e2[2] * n[1] + nn[2] * n[2]];
    const pos = [], nrm = [], col = [], idx = []; let nv = 0;
    for (const { b, g } of B.shown) { const v = b.tone, tone = P.splitMark && b.isCut ? (b.isCut === 2 ? [0.7 * v, 0.38 * v, 0.28 * v] : [0.56 * v, 0.34 * v, 0.3 * v]) : [0.37 * v, 0.385 * v, 0.42 * v], n = dir(g.n), v0 = nv; for (const p of g.pts) { const w = at(p); pos.push(w[0], w[1], w[2]); nrm.push(n[0], n[1], n[2]); col.push(tone[0], tone[1], tone[2]); nv++; } for (let i = 1; i < g.pts.length - 1; i++) idx.push(v0, v0 + i, v0 + i + 1); }
    // a dark sheet at the hill line, so that a gap that opens as deep as that shows rock behind it and not soil
    { const c = [0.1, 0.105, 0.12], n = dir([0, 0, 1]), ns = B.under && B.under.top ? 40 : 1, tY = (x) => (B.under ? topAt(x) - 0.05 : B.T1 - P.rise - 0.1); for (let i = 0; i < ns; i++) { const xa = -P.W + 2 * P.W * i / ns, xb = -P.W + 2 * P.W * (i + 1) / ns, v0 = nv; if (Math.max(tY(xa), tY(xb)) < B.T0 + 0.7) continue; for (const p of [[xa, B.T0], [xb, B.T0], [xb, tY(xb)], [xa, tY(xa)]].map((v) => [v[0], v[1], Math.min(P.hill - 0.03, -0.85)])) { const w = at(p); pos.push(w[0], w[1], w[2]); nrm.push(n[0], n[1], n[2]); col.push(c[0], c[1], c[2]); nv++; } idx.push(v0, v0 + 1, v0 + 2, v0, v0 + 2, v0 + 3); } }
    const meshes = [{ name: 'mass', pos: new Float32Array(pos), nrm: new Float32Array(nrm), col: new Float32Array(col), idx: new Uint32Array(idx) }];
    // BEHIND (`o.behind`: the size of the player, 0.6 if only `true`). Along one line of sight (from world point O along D,
    // D not unit), the length that runs through places a player could get in or behind (see Nooks). Also a post 1.8 tall
    // in front of the cliff, for scale.
    let nook = null; if (o.behind && B.under && B.under.X) { const F = B.under, p2 = Float32Array.from(F.X); meshes.push({ name: 'behind', behind: true, pos: p2, nrm: new Float32Array(p2.length).fill(0.577), col: new Float32Array(p2.length).fill(1), idx: Uint32Array.from(F.tris) }); }   // the fold layer itself, for the page to draw in red where it lies behind what is seen
    else if (o.behind) { const K = Nooks(B, { fit: typeof o.behind === 'number' ? o.behind : 0.6 }), lo = [-P.W, B.T0, P.back], hi = [lo[0] + K.nx * K.h, lo[1] + K.ny * K.h, lo[2] + K.nz * K.h];
      nook = (O, D) => { const q = [O[0], e2[1] * O[1] + e2[2] * (O[2] - z0), nn[1] * O[1] + nn[2] * (O[2] - z0)], d = [D[0], e2[1] * D[1] + e2[2] * D[2], nn[1] * D[1] + nn[2] * D[2]], L = Math.hypot(d[0], d[1], d[2]); let t0 = 0, t1 = D[1] < 0 ? -O[1] / D[1] : 1e9;
        for (let a = 0; a < 3; a++) { if (Math.abs(d[a]) < 1e-12) { if (q[a] < lo[a] || q[a] > hi[a]) return 0; continue; } let u = (lo[a] - q[a]) / d[a], v = (hi[a] - q[a]) / d[a]; if (u > v) { const w = u; u = v; v = w; } if (u > t0) t0 = u; if (v < t1) t1 = v; } if (t0 >= t1) return 0;
        const dt = 0.7 * K.h / L; let sum = 0; for (let t = t0 + dt / 2; t < t1; t += dt) { const i = Math.floor((q[0] + t * d[0] - lo[0]) / K.h), jj = Math.floor((q[1] + t * d[1] - lo[1]) / K.h), k = Math.floor((q[2] + t * d[2] - lo[2]) / K.h); if (i < 0 || jj < 0 || k < 0 || i >= K.nx || jj >= K.ny || k >= K.nz) continue; const v = K.val[(k * K.ny + jj) * K.nx + i]; if (v) sum += v === 2 ? 1 : 0.35; } return sum * dt * L; };
      nook.stat = K.stat; nook.K = K;
      const c = [0.16, 0.15, 0.14], bx = -P.W + 1, bz = z0 + P.front + 0.9, w = 0.09, v0 = nv, cs = [[-w, -w], [w, -w], [w, w], [-w, w]]; for (let a = 0; a < 4; a++) { const u = cs[a], v = cs[(a + 1) % 4], n = [(u[0] + v[0]) / 2 / w, 0, (u[1] + v[1]) / 2 / w], b0 = nv; for (const [cc, y] of [[u, 0], [v, 0], [v, 1.8], [u, 1.8]]) { pos.push(bx + cc[0], y, bz + cc[1]); nrm.push(n[0], n[1], n[2]); col.push(c[0], c[1], c[2]); nv++; } idx.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3); }
      meshes[0] = { name: 'mass', pos: new Float32Array(pos), nrm: new Float32Array(nrm), col: new Float32Array(col), idx: new Uint32Array(idx) }; }
    // DEBRIS (`debris` on a scene): the small stones come off the standing rock and lie where they stop (see debris.js).
    // The ones that lie on the floor are not drawn unless `debrisFloor` is set: a way of looking, not a rule.
    let debris = null; if (o.debris && B.under) { const D = (node ? require('./debris.js') : root.Debris).Build(B, o.debris === true ? {} : o.debris, seed); meshes.push(D.mesh(o.debrisFloor ? null : (e) => !e.floor)); debris = D.stat; }
    let sediment = null; if (Sd) { meshes.push(Sd.mesh()); sediment = Sd.stat; }
    // EARTH (`o.earth`: its numbers; `amount` in cubic metres). A second deposit, made by the sediment's own settling but come down from above, everywhere alike, and drawn as one smooth body with no pieces in it.
    let earth = null; if (o.earth && B.under) { const E = (node ? require('./sediment.js') : root.Sediment).Build(B, Object.assign({ from: 'above', rest: 33, body: true, foam: false, cover: 0, floor: true, soil: [0.769, 0.733, 0.678] }, o.earth), seed + 101); const m = E.mesh(); m.name = 'earth'; meshes.push(m); earth = E.stat; }
    // ON A HILL (`o.hill`: true, or its numbers). Two things, and neither touches the rock.
    //   GROUND ON TOP (`soil`). The hill's ground does not stop at the hill line. It lies on at the block's own height,
    //     out over the rock, wherever there is rock no deeper than `soil` under it, and `back` short of where that
    //     rock ends it rolls over and goes down into the rock. It lies `cover` over the block's top, not in it. Where the rock's top is lower than that there is no ground
    //     and the rock is bare; where the rock stands higher it comes up through the ground. (Squares `grid` wide.)
    //   THE HILL AND THE BENCH. The hill is a smooth slope: lower toward the front (`slope`, degrees), tilted along the
    //     cliff (`lean`), with two long waves in it (`roll`, their height). The cliff stands in a bench cut into it:
    //     behind the hill line the ground IS the hill; the block's top leaves the hill there, and the block's top, its
    //     foot and the ground before its foot all fall only `tread` as steeply as the hill does. So the ground before
    //     the foot runs out nearly level until the hill, falling faster, has come down to it, and from there on it is
    //     the hill again. Where the block's height dies out the bench is no deeper than nothing and the hill is whole.
    //     For the rock this is one more shear, the last: rock, rubble and the ground on top slide straight down by what
    //     the block's height is there, and by the hill's height at the hill line. Upright stays upright.
    let span = B.under && B.under.flight && B.under.flight.length > 1 ? 0.5 * Math.hypot(2 * P.W, P.H, P.front - P.hill) + 1 : 0, soil = null, hillLook = null;
    if (o.hill && B.under && B.under.field) { const Hl = Object.assign({ slope: 25, tread: 0.25, lean: 0, roll: 0.35, soil: 0.6, back: 0.3, grid: 0.2, cover: 0.08, apron: 5 }, o.hill === true ? {} : o.hill), U = B.under, W = P.W;
      if (Hl.soil > 0) { const d = Hl.grid, z0 = P.hill, nx = Math.round(2 * W / d), nz = Math.ceil((P.front - z0) / d), on = new Uint8Array(nx * nz), e = Hl.back, sp = [], sn = [], si = []; let sv = 0; const c = [0.769, 0.733, 0.678];
        for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { const x = -W + (i + 0.5) * d, z = z0 + (k + 0.5) * d, t = topAt(x); if (t < 0.3) continue; const y = Math.max(t - Hl.soil, 0.5 * t); if (U.rock(x, y, z) && U.rock(x - e, y, z) && U.rock(x + e, y, z) && U.rock(x, y, z - e) && U.rock(x, y, z + e)) on[k * nx + i] = 1; }
        // its surface: full height where every square about a corner has rock under it, drawn down by `soil` and a little more where none has; so the ground rolls over into the rock at its border
        const R = 2, drop = Hl.soil + 0.5, hN = new Float32Array((nx + 1) * (nz + 1)), sN = new Float32Array((nx + 1) * (nz + 1)); for (let k = 0; k <= nz; k++) for (let i = 0; i <= nx; i++) { let m = 0; for (let dk = -R; dk < R; dk++) for (let di = -R; di < R; di++) { const i2 = i + di, k2 = Math.max(0, k + dk); if (i2 >= 0 && i2 < nx && k2 < nz && on[k2 * nx + i2]) m++; } const v = Math.min(1, 1.5 * m / (4 * R * R)), w = v * v * (3 - 2 * v); sN[k * (nx + 1) + i] = m; hN[k * (nx + 1) + i] = topAt(-W + i * d) - (1 - w) * drop; }
        const id = new Int32Array((nx + 1) * (nz + 1)).fill(-1), vert = (i, k) => { const q = k * (nx + 1) + i; if (id[q] < 0) { id[q] = sv++; const hx = (hN[k * (nx + 1) + Math.min(nx, i + 1)] - hN[k * (nx + 1) + Math.max(0, i - 1)]) / ((Math.min(nx, i + 1) - Math.max(0, i - 1)) * d), hz = (hN[Math.min(nz, k + 1) * (nx + 1) + i] - hN[Math.max(0, k - 1) * (nx + 1) + i]) / ((Math.min(nz, k + 1) - Math.max(0, k - 1)) * d), l = Math.hypot(hx, 1, hz); sp.push(-W + i * d, hN[q], z0 + k * d); sn.push(-hx / l, 1 / l, -hz / l); } return id[q]; };
        let sq = 0; for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { const q = k * (nx + 1) + i; if (!(sN[q] || sN[q + 1] || sN[q + nx + 1] || sN[q + nx + 2])) continue; const a = vert(i, k), b = vert(i, k + 1), cc = vert(i + 1, k + 1), dd = vert(i + 1, k); si.push(a, b, cc, a, cc, dd); sq++; }
        const sc = new Float32Array(sp.length); for (let i = 0; i < sc.length; i++) sc[i] = c[i % 3]; meshes.push({ name: 'soil', pos: new Float32Array(sp), nrm: new Float32Array(sn), col: sc, idx: new Uint32Array(si) }); soil = { squares: sq, tris: si.length / 3 }; }
      const r = rng(seed * 211 + 17), a = Math.tan(Hl.slope * rad), b = Math.tan(Hl.lean * rad), at2 = Hl.tread * a, zh = P.hill, wv = []; for (let k = 0; k < 2; k++) { const l = 14 + 12 * r(), th2 = r() * 2 * Math.PI; wv.push([2 * Math.PI / l * Math.cos(th2), 2 * Math.PI / l * Math.sin(th2), r() * 2 * Math.PI, Hl.roll * (0.6 + 0.4 * r()) * (k ? 0.6 : 1)]); }
      const y00 = P.H + at2 * zh, Sh = (x, z) => { let v = y00 - a * (z - zh) + b * x; for (const w of wv) v += w[3] * Math.sin(w[0] * x + w[1] * z + w[2]); return v; }, Sc = (x, z) => Sh(x, zh) - topAt(x) - at2 * (z - zh);
      for (const m of meshes) for (let i = 0; i < m.pos.length; i += 3) { const x = m.pos[i], z = m.pos[i + 2], sx = (Sc(x + 0.02, z) - Sc(x - 0.02, z)) / 0.04, ny = m.nrm[i + 1], n0 = m.nrm[i] - sx * ny, n2 = m.nrm[i + 2] + at2 * ny, l = Math.hypot(n0, ny, n2) || 1; m.pos[i + 1] += Sc(x, z) - (m.name === 'soil' ? 0 : Hl.cover); m.nrm[i] = n0 / l; m.nrm[i + 1] = ny / l; m.nrm[i + 2] = n2 / l; }
      const run = P.H / Math.max(0.05, a - at2); st.Show = (x, z) => (z < zh + 0.02 ? Sh(x, z) : Math.min(Sc(x, z), Sh(x, z))); st.dx = 0.07; st.xmin -= Hl.apron - 3; st.xmax += Hl.apron - 3; st.zmin -= Hl.apron; st.zmax = Math.max(st.zmax, zh + run) + Hl.apron - 3; span = 0.5 * Math.hypot(st.xmax - st.xmin + 6, P.H + a * (st.zmax - st.zmin + 6), st.zmax - st.zmin + 6) + 1; hillLook = [0, (st.zmin + st.zmax) / 2]; }
    return { stage: st, mass: B, meshes, debris, sediment, earth, soil, ymin: 0, ymax: P.H, span, look: hillLook ? [0, 0, hillLook[1]] : [0, 0, B.under ? P.hill / 2 + 0.6 : z0 - 0.4 + Math.max(0, (P.front - 1.4) / 2)], at, nook,
      boulders: { L: B.live, worst: () => B.stat.top3, passes: B.stat.fell } }; }
  const api = { Build, scene, Nooks, cut, touched };
  if (node) module.exports = api; else root.Mass = api;
})(typeof self !== 'undefined' ? self : this);
