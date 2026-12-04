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
//   THE FRONT FELL OFF. Every body that reached the old front of the rock has fallen, whole. Then any body left with more
//     than `loose` of its surface bare falls too, and so on until all that stand are held. A body that reaches back into
//     the hill is held whatever happens. Nothing is cut: what shows is the walls the fallen bodies pressed on.
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const G = node ? require('./geology.js') : root.Geology;
  const { rng, Stage } = G, PI = Math.PI, rad = PI / 180;
  const DEF = { W: 6, H: 4.5, ang: 80, front: 1.4, hill: -0.9, back: -2.4, alpha: 2, rmin: 0.22, rmax: 1.6, fill: 0.9, apart: 0.8, tall: 1.5, thin: 0.8, tilt: 10, dip: 6, loose: 0.5 };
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
    const T0 = -0.6, T1 = (P.H + 0.15) / Math.sin(P.ang * rad) + 0.2, box = [[-P.W, P.W], [T0, T1], [P.back, P.front]];
    // the grain: bodies are `tall` times longer up the grain and `thin` times as deep as they are wide; the grain leans `tilt` degrees in the face and `dip` degrees in depth
    const ct = Math.cos(P.tilt * rad), st = Math.sin(P.tilt * rad), cd = Math.cos(P.dip * rad), sd = Math.sin(P.dip * rad), S = [1, P.tall, P.thin];
    const R = [[ct, -st * cd, st * sd], [st, ct * cd, -ct * sd], [0, sd, cd]];   // columns: across, along the grain, into the rock
    const toX = (u) => [0, 1, 2].map((i) => R[i][0] * S[0] * u[0] + R[i][1] * S[1] * u[1] + R[i][2] * S[2] * u[2]), toU = (x) => [0, 1, 2].map((j) => (R[0][j] * x[0] + R[1][j] * x[1] + R[2][j] * x[2]) / S[j]);
    // strengths, strongest first; each centre set down where no stronger body's core already is
    const vol = (box[0][1] - box[0][0]) * (box[1][1] - box[1][0]) * (box[2][1] - box[2][0]) / (S[0] * S[1] * S[2]), rs = []; for (let v = 0; v < P.fill * vol;) { const r = Math.min(P.rmax, P.rmin * Math.pow(1 - q() * 0.9999, -1 / P.alpha)); rs.push(r); v += 4 / 3 * PI * r * r * r; } rs.sort((a, b) => b - a);
    const seeds = []; let failed = 0; for (const r of rs) { let ok = false; for (let k = 0; k < 40 && !ok; k++) { const x = [0, 1, 2].map((i) => box[i][0] + (box[i][1] - box[i][0]) * q()), u = toU(x); ok = seeds.every((s) => Math.hypot(u[0] - s.u[0], u[1] - s.u[1], u[2] - s.u[2]) >= P.apart * s.r + 0.3 * r); if (ok) seeds.push({ u, r, w: r * r, uu: dot(u, u) }); } if (!ok) failed++; }
    // the box, in the grain's own measure, and each body as what is left of it once every neighbour has had its say
    const C = (i, j, k) => toU([box[0][i], box[1][j], box[2][k]]), box0 = [{ pts: [C(0, 0, 1), C(1, 0, 1), C(1, 1, 1), C(0, 1, 1)], nb: -1 }, { pts: [C(0, 0, 0), C(1, 0, 0), C(1, 1, 0), C(0, 1, 0)], nb: -2 }, { pts: [C(0, 0, 0), C(0, 1, 0), C(0, 1, 1), C(0, 0, 1)], nb: -3 }, { pts: [C(1, 0, 0), C(1, 1, 0), C(1, 1, 1), C(1, 0, 1)], nb: -4 }, { pts: [C(0, 1, 0), C(1, 1, 0), C(1, 1, 1), C(0, 1, 1)], nb: -5 }, { pts: [C(0, 0, 0), C(1, 0, 0), C(1, 0, 1), C(0, 0, 1)], nb: -6 }];
    const bodies = []; seeds.forEach((s, i) => { const order = seeds.map((t, j) => [j, (t.u[0] - s.u[0]) ** 2 + (t.u[1] - s.u[1]) ** 2 + (t.u[2] - s.u[2]) ** 2 - t.w]).filter((o) => o[0] !== i).sort((a, b) => a[1] - b[1]); let f = box0;
      for (const [j] of order) { const t = seeds[j]; f = cut(f, [2 * (t.u[0] - s.u[0]), 2 * (t.u[1] - s.u[1]), 2 * (t.u[2] - s.u[2])], t.uu - s.uu - t.w + s.w, j); if (f.length < 4) break; }
      if (f.length < 4) { bodies.push(null); return; } const faces = f.map((g) => { const pts = g.pts.map(toX), a = farea(pts); return { pts, nb: g.nb, area: Math.hypot(a[0], a[1], a[2]) / 2 }; }).filter((g) => g.area > 1e-7);
      let cx = [0, 0, 0], n = 0, lo = 1e9, hi = -1e9; for (const g of faces) for (const p of g.pts) { cx = [cx[0] + p[0], cx[1] + p[1], cx[2] + p[2]]; n++; lo = Math.min(lo, p[2]); hi = Math.max(hi, p[2]); } cx = cx.map((x) => x / n);
      for (const g of faces) { const a = farea(g.pts); if (dot(a, sub(g.pts[0], cx)) < 0) g.pts.reverse(); const b = farea(g.pts), l = Math.hypot(b[0], b[1], b[2]); g.n = b.map((x) => x / l); }
      bodies.push({ id: i, r: s.r, c: cx, faces, surf: faces.reduce((o, g) => o + g.area, 0), lo, hi, held: lo < P.hill, front: faces.some((g) => g.nb === -1), tone: 0.86 + 0.24 * q(), fell: 0 }); });
    // THE FRONT FELL OFF
    const live = bodies.filter(Boolean); for (const b of live) if (b.front && !b.held) b.fell = 1;
    for (let pass = 2, ch = true; ch && pass < 60; pass++) { ch = false; const go = []; for (const b of live) { if (b.fell || b.held) continue; let bare = 0; for (const g of b.faces) if (g.nb === -1 || (g.nb >= 0 && bodies[g.nb] && bodies[g.nb].fell)) bare += g.area; if (bare > P.loose * b.surf) go.push(b); } for (const b of go) { b.fell = pass; ch = true; } }
    // what shows: the faces of standing bodies that a fallen body, or the open air, was against
    const shown = []; for (const b of live) { if (b.fell) continue; for (const g of b.faces) { if (g.nb === -2 || g.nb === -6) continue; if (g.nb >= 0 && bodies[g.nb] && !bodies[g.nb].fell) continue; shown.push({ b, g }); } }
    // measures (to look at beside the pictures, not to judge by)
    const corner = (g) => { const p = g.pts, m = 0.12 * Math.sqrt(g.area); let o = p.slice(), chg = true; while (chg && o.length > 3) { chg = false; for (let i = 0; i < o.length; i++) { const u = o[(i + o.length - 1) % o.length], v = o[i], w = o[(i + 1) % o.length], e1 = sub(v, u), e2 = sub(w, v), l1 = Math.hypot(...e1), l2 = Math.hypot(...e2), cr = cross(e1, e2); if (l1 < m || Math.hypot(...cr) < 0.17 * l1 * l2) { o.splice(i, 1); chg = true; break; } } }
      let sharp = 180; for (let i = 0; i < o.length; i++) { const u = o[(i + o.length - 1) % o.length], v = o[i], w = o[(i + 1) % o.length], e1 = sub(u, v), e2 = sub(w, v); sharp = Math.min(sharp, Math.acos(Math.max(-1, Math.min(1, dot(e1, e2) / (Math.hypot(...e1) * Math.hypot(...e2))))) / rad); } return [o.length, sharp]; };
    const fr = shown.filter((x) => x.g.n[2] > 0.1), all = fr.reduce((o, x) => o + x.g.area * x.g.n[2], 0), by = new Map(); let ptA = 0, tri = 0, nf = 0; const cn = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (const x of fr) { const a = x.g.area * x.g.n[2]; by.set(x.b.id, (by.get(x.b.id) || 0) + a); if (x.g.area < 0.03) continue; nf++; const c = corner(x.g); cn[Math.min(c[0], 8)]++; if (c[0] === 3) tri++; if (c[1] < 45) ptA += a; }
    const top = [...by.values()].sort((a, b) => b - a), standing = live.filter((b) => !b.fell);
    return { P, bodies, live, shown, T0, T1, stat: { centres: seeds.length, notSet: failed, bodies: live.length, fell: live.length - standing.length, firstFall: live.filter((b) => b.fell === 1).length, standing: standing.length, seen: by.size, faces: nf, corners: cn.slice(3).join('/'), tri, pointedShare: +(ptA / all).toFixed(3), top3: +((top[0] + (top[1] || 0) + (top[2] || 0)) / all).toFixed(2), depth: [+Math.min(...fr.map((x) => Math.min(...x.g.pts.map((p) => p[2])))).toFixed(2), +Math.max(...fr.map((x) => Math.max(...x.g.pts.map((p) => p[2])))).toFixed(2)] } }; }

  function scene(o) { const seed = o.seed || 1, B = Build(o.mass === true ? {} : o.mass, seed), P = B.P, th = P.ang * rad;
    const st = Stage({ front: 3, steps: [{ run: 2.5, rise: P.H, ang: P.ang }, { run: 3 }], W: P.W, roll: 0.03, wob: 0, back: 1.0 }, seed), z0 = st.zOf(st.R[0].p) + 0.15;
    const e2 = [0, Math.sin(th), -Math.cos(th)], nn = [0, Math.cos(th), Math.sin(th)], at = (p) => [p[0], e2[1] * p[1] + nn[1] * p[2], z0 + e2[2] * p[1] + nn[2] * p[2]], dir = (n) => [n[0], e2[1] * n[1] + nn[1] * n[2], e2[2] * n[1] + nn[2] * n[2]];
    const pos = [], nrm = [], col = [], idx = []; let nv = 0;
    for (const { b, g } of B.shown) { const v = b.tone, tone = [0.37 * v, 0.385 * v, 0.42 * v], n = dir(g.n), v0 = nv; for (const p of g.pts) { const w = at(p); pos.push(w[0], w[1], w[2]); nrm.push(n[0], n[1], n[2]); col.push(tone[0], tone[1], tone[2]); nv++; } for (let i = 1; i < g.pts.length - 1; i++) idx.push(v0, v0 + i, v0 + i + 1); }
    return { stage: st, mass: B, meshes: [{ name: 'mass', pos: new Float32Array(pos), nrm: new Float32Array(nrm), col: new Float32Array(col), idx: new Uint32Array(idx) }], ymin: 0, ymax: P.H, look: [0, 0, z0 - 0.4],
      boulders: { L: B.live, worst: () => B.stat.top3, passes: B.stat.fell } }; }
  const api = { Build, scene };
  if (node) module.exports = api; else root.Mass = api;
})(typeof self !== 'undefined' ? self : this);
