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
  const DEF = { W: 6, H: 4.5, ang: 80, front: 3.4, hill: 0.3, back: -1.3, rise: 0.3, top: true, grip: 0.05, heldBy: 'centre', weak: 0.6, alpha: 2, rmin: 0.22, rmax: 1.6, fill: 0.9, apart: 0.8, tall: 1.5, thin: 0.8, tilt: 10, dip: 6, loose: 0.5, gape: 22, rain: 1, bite: [0.35, 0.8], cling: 1.5, crumble: 0.5 };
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
    const T0 = -0.6, T1 = (P.H + 0.15) / Math.sin(P.ang * rad) + 0.2 + P.rise, box = [[-P.W, P.W], [T0, T1], [P.back, P.front]];
    // the grain: bodies are `tall` times longer up the grain and `thin` times as deep as they are wide; the grain leans `tilt` degrees in the face and `dip` degrees in depth
    const ct = Math.cos(P.tilt * rad), st = Math.sin(P.tilt * rad), cd = Math.cos(P.dip * rad), sd = Math.sin(P.dip * rad), S = [1, P.tall, P.thin];
    const R = [[ct, -st * cd, st * sd], [st, ct * cd, -ct * sd], [0, sd, cd]];   // columns: across, along the grain, into the rock
    const toX = (u) => [0, 1, 2].map((i) => R[i][0] * S[0] * u[0] + R[i][1] * S[1] * u[1] + R[i][2] * S[2] * u[2]), toU = (x) => [0, 1, 2].map((j) => (R[0][j] * x[0] + R[1][j] * x[1] + R[2][j] * x[2]) / S[j]);
    // strengths, strongest first; each centre set down where no stronger body's core already is
    const vol = (box[0][1] - box[0][0]) * (box[1][1] - box[1][0]) * (box[2][1] - box[2][0]) / (S[0] * S[1] * S[2]), rs = []; for (let v = 0; v < P.fill * vol;) { const r = Math.min(P.rmax, P.rmin * Math.pow(1 - q() * 0.9999, -1 / P.alpha)); rs.push(r); v += 4 / 3 * PI * r * r * r; } rs.sort((a, b) => b - a);
    const seeds = []; let failed = 0; for (const r of rs) { let ok = false; for (let k = 0; k < 40 && !ok; k++) { const x = [0, 1, 2].map((i) => box[i][0] + (box[i][1] - box[i][0]) * q()), u = toU(x); ok = seeds.every((s) => Math.hypot(u[0] - s.u[0], u[1] - s.u[1], u[2] - s.u[2]) >= P.apart * s.r + 0.3 * r); if (ok) seeds.push({ u, r, w: r * r, uu: dot(u, u) }); } if (!ok) failed++; }
    // the box, in the grain's own measure, and each body as what is left of it once every neighbour has had its say
    const C = (i, j, k) => toU([box[0][i], box[1][j], box[2][k]]), box0 = [{ pts: [C(0, 0, 1), C(1, 0, 1), C(1, 1, 1), C(0, 1, 1)], nb: -1 }, { pts: [C(0, 0, 0), C(1, 0, 0), C(1, 1, 0), C(0, 1, 0)], nb: -2 }, { pts: [C(0, 0, 0), C(0, 1, 0), C(0, 1, 1), C(0, 0, 1)], nb: -3 }, { pts: [C(1, 0, 0), C(1, 1, 0), C(1, 1, 1), C(1, 0, 1)], nb: -4 }, { pts: [C(0, 1, 0), C(1, 1, 0), C(1, 1, 1), C(0, 1, 1)], nb: -5 }, { pts: [C(0, 0, 0), C(1, 0, 0), C(1, 0, 1), C(0, 0, 1)], nb: -6 }];
    const finish = (raw) => { const faces = raw.map((g) => { const a = farea(g.pts); return { pts: g.pts, nb: g.nb, area: Math.hypot(a[0], a[1], a[2]) / 2 }; }).filter((g) => g.area > 1e-7);
      let cx = [0, 0, 0], n = 0, lo = 1e9, hi = -1e9; for (const g of faces) for (const p of g.pts) { cx = [cx[0] + p[0], cx[1] + p[1], cx[2] + p[2]]; n++; lo = Math.min(lo, p[2]); hi = Math.max(hi, p[2]); } cx = cx.map((x) => x / n);
      for (const g of faces) { const a = farea(g.pts); if (dot(a, sub(g.pts[0], cx)) < 0) g.pts = g.pts.slice().reverse(); const b = farea(g.pts), l = Math.hypot(b[0], b[1], b[2]); g.n = b.map((x) => x / l); } return { faces, c: cx, lo, hi }; };
    const bodies = []; seeds.forEach((s, i) => { const order = seeds.map((t, j) => [j, (t.u[0] - s.u[0]) ** 2 + (t.u[1] - s.u[1]) ** 2 + (t.u[2] - s.u[2]) ** 2 - t.w]).filter((o) => o[0] !== i).sort((a, b) => a[1] - b[1]); let f = box0;
      for (const [j] of order) { const t = seeds[j]; f = cut(f, [2 * (t.u[0] - s.u[0]), 2 * (t.u[1] - s.u[1]), 2 * (t.u[2] - s.u[2])], t.uu - s.uu - t.w + s.w, j); if (f.length < 4) break; }
      if (f.length < 4) { bodies.push(null); return; } const F = finish(f.map((g) => ({ pts: g.pts.map(toX), nb: g.nb })));
      bodies.push({ id: i, r: s.r, c: F.c, faces: F.faces, surf: F.faces.reduce((o, g) => o + g.area, 0), lo: F.lo, hi: F.hi, held: P.heldBy === 'reach' ? F.lo < P.hill : F.c[2] < P.hill, front: F.faces.some((g) => g.nb === -1), top: F.faces.some((g) => g.nb === -5), bottom: F.faces.some((g) => g.nb === -6), tone: 0.86 + 0.24 * q(), fell: 0 }); });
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
    for (const b of live) if (b.front && !b.held) b.fell = 1;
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
    // what is drawn: every face of every standing body (two bodies still shut against each other hide their shared wall between them)
    const shown = []; for (const b of live) { if (b.fell) continue; for (const g of b.faces) { if (g.nb === -2 || g.nb === -6) continue; g.open = air(g.nb) || (g.nb < 0 && g.nb > -100); shown.push({ b, g }); } }
    // measures (to look at beside the pictures, not to judge by)
    const corner = (g) => { const p = g.pts, m = 0.12 * Math.sqrt(g.area); let o = p.slice(), chg = true; while (chg && o.length > 3) { chg = false; for (let i = 0; i < o.length; i++) { const u = o[(i + o.length - 1) % o.length], v = o[i], w = o[(i + 1) % o.length], e1 = sub(v, u), e2 = sub(w, v), l1 = Math.hypot(...e1), l2 = Math.hypot(...e2), cr = cross(e1, e2); if (l1 < m || Math.hypot(...cr) < 0.17 * l1 * l2) { o.splice(i, 1); chg = true; break; } } }
      let sharp = 180; for (let i = 0; i < o.length; i++) { const u = o[(i + o.length - 1) % o.length], v = o[i], w = o[(i + 1) % o.length], e1 = sub(u, v), e2 = sub(w, v); sharp = Math.min(sharp, Math.acos(Math.max(-1, Math.min(1, dot(e1, e2) / (Math.hypot(...e1) * Math.hypot(...e2))))) / rad); } return [o.length, sharp]; };
    const fr = shown.filter((x) => x.g.open && x.g.n[2] > 0.1), all = fr.reduce((o, x) => o + x.g.area * x.g.n[2], 0), by = new Map(); let ptA = 0, tri = 0, nf = 0; const cn = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (const x of fr) { const a = x.g.area * x.g.n[2]; by.set(x.b.id, (by.get(x.b.id) || 0) + a); if (x.g.area < 0.03) continue; nf++; const c = corner(x.g); cn[Math.min(c[0], 8)]++; if (c[0] === 3) tri++; if (c[1] < 45) ptA += a; }
    const top = [...by.values()].sort((a, b) => b - a), standing = live.filter((b) => !b.fell);
    return { P, bodies, live, shown, T0, T1, stat: { centres: seeds.length, notSet: failed, bodies: live.length, fell: live.length - standing.length, fellBy: [1, 2, 3, 4].map((k) => live.filter((b) => b.fell === k).length), hill: live.filter((b) => b.held).length, standing: standing.length, wedges, lumps: new Set(standing.map((b) => b.lump)).size, lumpsSeen: new Set(fr.map((x) => x.b.lump)).size, biggestLump: Math.max(...[...standing.reduce((m, b) => m.set(b.lump, (m.get(b.lump) || 0) + 1), new Map()).values()]), seen: by.size, faces: nf, corners: cn.slice(3).join('/'), tri, pointedShare: +(ptA / all).toFixed(3), top3: +((top[0] + (top[1] || 0) + (top[2] || 0)) / all).toFixed(2), depth: [+Math.min(...fr.map((x) => Math.min(...x.g.pts.map((p) => p[2])))).toFixed(2), +Math.max(...fr.map((x) => Math.max(...x.g.pts.map((p) => p[2])))).toFixed(2)] } }; }

  function scene(o) { const seed = o.seed || 1, B = Build(o.mass === true ? {} : o.mass, seed), P = B.P, th = P.ang * rad;
    const st = Stage({ front: 3, steps: [{ run: 2.5, rise: P.H, ang: P.ang }, { run: 3 }], W: P.W, roll: 0.03, wob: 0, back: 1.0 }, seed), z0 = st.zOf(st.R[0].p) + 0.15;
    const e2 = [0, Math.sin(th), -Math.cos(th)], nn = [0, Math.cos(th), Math.sin(th)], at = (p) => [p[0], e2[1] * p[1] + nn[1] * p[2], z0 + e2[2] * p[1] + nn[2] * p[2]], dir = (n) => [n[0], e2[1] * n[1] + nn[1] * n[2], e2[2] * n[1] + nn[2] * n[2]];
    const pos = [], nrm = [], col = [], idx = []; let nv = 0;
    for (const { b, g } of B.shown) { const v = b.tone, tone = [0.37 * v, 0.385 * v, 0.42 * v], n = dir(g.n), v0 = nv; for (const p of g.pts) { const w = at(p); pos.push(w[0], w[1], w[2]); nrm.push(n[0], n[1], n[2]); col.push(tone[0], tone[1], tone[2]); nv++; } for (let i = 1; i < g.pts.length - 1; i++) idx.push(v0, v0 + i, v0 + i + 1); }
    // a dark sheet at the hill line, so that a gap that opens as deep as that shows rock behind it and not soil
    { const c = [0.1, 0.105, 0.12], n = dir([0, 0, 1]), v0 = nv; for (const p of [[-P.W, B.T0], [P.W, B.T0], [P.W, B.T1 - P.rise - 0.1], [-P.W, B.T1 - P.rise - 0.1]].map((v) => [v[0], v[1], Math.min(P.hill - 0.03, -0.85)])) { const w = at(p); pos.push(w[0], w[1], w[2]); nrm.push(n[0], n[1], n[2]); col.push(c[0], c[1], c[2]); nv++; } idx.push(v0, v0 + 1, v0 + 2, v0, v0 + 2, v0 + 3); }
    const meshes = [{ name: 'mass', pos: new Float32Array(pos), nrm: new Float32Array(nrm), col: new Float32Array(col), idx: new Uint32Array(idx) }];
    // BEHIND. For one line of sight (from world point O along D, D not unit): how much OPEN ROOM lies shut in between rock
    // and more rock behind it. Every standing body is a solid; the line is followed through them all, and the air between
    // one piece of rock and the next is added up. Air in front of the first rock and after the last does not count, and
    // nothing below the ground does. Returns [where the first rock is met, room behind in world lengths, number of gaps].
    const sol = B.live.filter((b) => !b.fell).map((b) => { const pl = b.faces.map((g) => [g.n[0], g.n[1], g.n[2], dot(g.n, g.pts[0])]); let r = 0; for (const g of b.faces) for (const q of g.pts) r = Math.max(r, Math.hypot(q[0] - b.c[0], q[1] - b.c[1], q[2] - b.c[2])); return { pl, c: b.c, r2: r * r }; });
    const room = (O, D) => { const o = [O[0], e2[1] * O[1] + e2[2] * (O[2] - z0), nn[1] * O[1] + nn[2] * (O[2] - z0)], d = [D[0], e2[1] * D[1] + e2[2] * D[2], nn[1] * D[1] + nn[2] * D[2]], dd = dot(d, d), tG = D[1] < 0 ? -O[1] / D[1] : Infinity, iv = [];
      for (const S of sol) { const m = sub(S.c, o), tm = dot(m, d) / dd, q = dot(m, m) - tm * tm * dd; if (q > S.r2) continue; let t0 = 0, t1 = tG, ok = true;
        for (const f of S.pl) { const dn = f[0] * d[0] + f[1] * d[1] + f[2] * d[2], h = f[3] - (f[0] * o[0] + f[1] * o[1] + f[2] * o[2]); if (Math.abs(dn) < 1e-12) { if (h < 0) { ok = false; break; } continue; } const t = h / dn; if (dn < 0) { if (t > t0) t0 = t; } else if (t < t1) t1 = t; if (t0 >= t1) { ok = false; break; } }
        if (ok && t1 - t0 > 1e-9) iv.push([t0, t1]); }
      if (!iv.length) return null; iv.sort((a, b) => a[0] - b[0]); let end = iv[0][1], air = 0, gaps = 0; const L = Math.sqrt(dd); for (let i = 1; i < iv.length; i++) { const g = iv[i][0] - end; if (g * L > 1e-4) { air += g * L; gaps++; } if (iv[i][1] > end) end = iv[i][1]; }
      return [iv[0][0], air, gaps]; };
    return { stage: st, mass: B, meshes, ymin: 0, ymax: P.H, look: [0, 0, z0 - 0.4 + Math.max(0, (P.front - 1.4) / 2)], at, room,
      boulders: { L: B.live, worst: () => B.stat.top3, passes: B.stat.fell } }; }
  const api = { Build, scene };
  if (node) module.exports = api; else root.Mass = api;
})(typeof self !== 'undefined' ? self : this);
