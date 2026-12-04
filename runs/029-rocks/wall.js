// WALL. A semi-vertical cliff face, made by segmentation and nothing else, the way a cliff is segmented.
//
//   BEDS. The face is layered: bedding lines run right across it, thick beds and thin ones, sagging a little.
//   JOINTS. Each bed is cut upright into cells, closer in a thin bed than a thick one, each joint leaning its own way. A
//     joint stops at the bed's top and bottom; a few MASTER joints carry on through every bed, stepping a little at each.
//   CHUNKS. Cells are gathered into chunks. Chunk sizes are drawn from a long-tailed spread (`alpha`: lower = more of the
//     face in a few giants), largest first; each grows from one cell by taking the neighbour it shares most edge with,
//     upward more readily than sideways, until it has its size. So a big chunk is many cells, its outline stepping along
//     beds and joints; it may run the whole height of the face. What is left over stays as single cells.
//   STAND. A chunk is one body: one flat front, standing out further the bigger it is, turned a little to one side and
//     tipped a little. Some of the smallest are gone and leave a hollow. Inside a chunk the joints are tight; between
//     chunks the face steps.
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const G = node ? require('./geology.js') : root.Geology;
  const { rng, Stage } = G, PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rad = PI / 180;

  function Build(spec, seed) {
    const P = Object.assign({ W: 6, H: 4.5, ang: 80, bed: 0.5, bedVar: 0.65, sag: 3, joint: 1.6, jointVar: 0.5, lean: 3, leanVar: 8, master: 3.2, step: 0.1,
      alpha: 1.0, amin: 0.6, amax: 0.3, up: 2.5, proud: 0.9, rough: 0.14, gone: 0.14, hollow: 0.5, yaw: 10, pitch: 4, hair: 0.018, deep: 1.4 }, spec);
    const q = rng(seed * 29 + 7), gs = () => Math.sqrt(-2 * Math.log(1 - q() * 0.999)) * Math.cos(2 * PI * q());
    const T0 = -0.4, T1 = (P.H + 0.15) / Math.sin(P.ang * rad);
    // BEDS
    const c = [T0]; for (;;) { const t = c[c.length - 1] + clamp(P.bed * Math.exp(P.bedVar * gs()), 0.16, 1.9); if (t > T1 - 0.2) break; c.push(t); } c.push(T1); const nb = c.length - 1;
    const m = c.map((_, i) => Math.tan(P.sag * rad) * Math.sin(PI * i / nb) * (0.5 + q())); m[0] = 0; m[nb] = 0;
    for (let i = 1; i < nb; i++) { const lim = 0.5 * Math.min(c[i] - c[i - 1], c[i + 1] - c[i]) / P.W; m[i] = clamp(m[i], m[i - 1] - lim, m[i - 1] + lim); }
    const line = (i, s) => c[i] + m[i] * s;
    // MASTER joints
    const masters = []; for (let s = -P.W + P.master * (0.4 + 0.6 * q()); s < P.W - 1; s += P.master * (0.6 + 0.8 * q())) masters.push({ s, lean: Math.tan((P.lean + P.leanVar * 0.6 * gs()) * rad) });
    // JOINTS, bed by bed; then the cells
    const cells = [], beds = [];
    for (let i = 0; i < nb; i++) { const h0 = c[i + 1] - c[i]; let J = masters.map((k) => ({ s: k.s + k.lean * ((c[i] + c[i + 1]) / 2 - P.H / 2) + P.step * (2 * q() - 1), lean: k.lean, master: true }));
      for (let s = -P.W; ;) { s += clamp(P.joint * h0 * Math.exp(P.jointVar * gs()), 0.4, 4.5); if (s > P.W - 0.4) break; if (!J.some((k) => k.master && Math.abs(k.s - s) < 0.4)) J.push({ s, lean: Math.tan((P.lean + P.leanVar * gs()) * rad) }); }
      J = J.filter((k) => k.s > -P.W + 0.3 && k.s < P.W - 0.3).sort((a, b) => a.s - b.s); J.unshift({ s: -P.W, lean: 0 }); J.push({ s: P.W, lean: 0 });
      let sb = J.map((k) => k.s - k.lean * ((line(i, k.s) + line(i + 1, k.s)) / 2 - line(i, k.s))), st = J.map((k) => k.s + k.lean * (line(i + 1, k.s) - (line(i, k.s) + line(i + 1, k.s)) / 2));
      const keep = [0]; for (let j = 1; j < J.length - 1; j++) { const p = keep[keep.length - 1]; if (sb[j] > sb[p] + 0.2 && st[j] > st[p] + 0.2 && sb[j] < P.W - 0.2 && st[j] < P.W - 0.2) keep.push(j); } keep.push(J.length - 1);
      sb = keep.map((j) => sb[j]); st = keep.map((j) => st[j]); const ids = [];
      for (let j = 0; j < sb.length - 1; j++) { const p = [[sb[j], line(i, sb[j])], [sb[j + 1], line(i, sb[j + 1])], [st[j + 1], line(i + 1, st[j + 1])], [st[j], line(i + 1, st[j])]]; let a = 0; for (let k = 0; k < 4; k++) { const w = p[(k + 1) % 4]; a += p[k][0] * w[1] - w[0] * p[k][1]; }
        ids.push(cells.length); cells.push({ id: cells.length, bed: i, p, a: Math.abs(a) / 2, nb: [], chunk: -1 }); }
      beds.push({ sb, st, ids }); }
    // who touches whom, and along what stretch
    const link = (x, y, A, B, up) => { const len = Math.hypot(B[0] - A[0], B[1] - A[1]); cells[x].nb.push({ id: y, len, up, A, B }); cells[y].nb.push({ id: x, len, up, A, B }); };
    for (let i = 0; i < nb; i++) { const b = beds[i]; for (let j = 0; j < b.ids.length - 1; j++) link(b.ids[j], b.ids[j + 1], cells[b.ids[j]].p[1], cells[b.ids[j]].p[2], false);
      if (i + 1 < nb) { const u = beds[i + 1]; for (let j = 0; j < b.ids.length; j++) for (let k = 0; k < u.ids.length; k++) { const lo = Math.max(b.st[j], u.sb[k]), hi = Math.min(b.st[j + 1], u.sb[k + 1]); if (hi - lo > 0.02) link(b.ids[j], u.ids[k], [lo, line(i + 1, lo)], [hi, line(i + 1, hi)], true); } } }
    // CHUNKS
    const tot = cells.reduce((a, x) => a + x.a, 0), want = []; for (let sum = 0; sum < tot * 1.3;) { const a = Math.min(P.amax * tot, P.amin * Math.pow(1 - q() * 0.9999, -1 / P.alpha)); want.push(a); sum += a; } want.sort((a, b) => b - a);
    const chunks = [];
    const start = (seedCell, target) => { const ch = { id: chunks.length, cells: [seedCell.id], a: seedCell.a }; seedCell.chunk = ch.id; chunks.push(ch);
      while (ch.a < target) { let best = null, bs = 0; const seen = new Map(); for (const id of ch.cells) for (const n of cells[id].nb) if (cells[n.id].chunk < 0) seen.set(n.id, (seen.get(n.id) || 0) + n.len * (n.up ? P.up : 1));
        for (const [id, v] of seen) { const s = v * (0.6 + 0.8 * q()); if (s > bs) { bs = s; best = id; } } if (best === null || ch.a + cells[best].a > target * 1.35) break; cells[best].chunk = ch.id; ch.cells.push(best); ch.a += cells[best].a; } };
    for (const target of want) { const free = cells.filter((x) => x.chunk < 0); if (!free.length) break; start(free[Math.floor(q() * free.length)], target); }
    for (const x of cells) if (x.chunk < 0) start(x, 0);
    // STAND
    const amx = P.amax * tot;
    for (const ch of chunks) { let cs = 0, ct = 0, s0 = 1e9, s1 = -1e9, t0 = 1e9, t1 = -1e9; for (const id of ch.cells) { const x = cells[id]; for (const v of x.p) { s0 = Math.min(s0, v[0]); s1 = Math.max(s1, v[0]); t0 = Math.min(t0, v[1]); t1 = Math.max(t1, v[1]); cs += v[0] * x.a / 4 / ch.a; ct += v[1] * x.a / 4 / ch.a; } }
      const g = clamp(Math.log(ch.a / P.amin) / Math.log(amx / P.amin), 0, 1); ch.cs = cs; ch.ct = ct; ch.w = s1 - s0; ch.h = t1 - t0; ch.gone = ch.a < 2.2 * P.amin && q() < P.gone;
      ch.d = ch.gone ? -P.hollow * (0.6 + 0.6 * q()) : P.proud * g + P.rough * (2 * q() - 1); ch.ya = clamp(Math.tan(P.yaw * rad) * (2 * q() - 1), -0.6 / ch.w, 0.6 / ch.w); ch.pi = clamp(Math.tan(P.pitch * rad) * (2 * q() - 1), -0.3 / ch.h, 0.3 / ch.h); ch.tone = 0.86 + 0.24 * q(); }
    for (const x of cells) x.hair = P.hair * (2 * q() - 1);
    const depth = (x, v) => { const ch = chunks[x.chunk]; return ch.d + ch.ya * (v[0] - ch.cs) + ch.pi * (v[1] - ch.ct) + x.hair; };
    const by = chunks.map((x) => x.a).sort((a, b) => b - a);
    return { P, cells, chunks, beds, depth, T0, T1, stat: { beds: nb, cells: cells.length, chunks: chunks.length, top3: +((by[0] + (by[1] || 0) + (by[2] || 0)) / tot).toFixed(2), tall: chunks.filter((x) => x.h >= 0.8 * (T1 - T0)).length, single: chunks.filter((x) => x.cells.length === 1).length, gone: chunks.filter((x) => x.gone).length } };
  }

  function scene(o) { const seed = o.seed || 1, B = Build(o.wall === true ? {} : o.wall, seed), P = B.P, th = P.ang * rad;
    const st = Stage({ front: 3, steps: [{ run: 2.5, rise: P.H, ang: P.ang }, { run: 3 }], W: P.W, roll: 0.03, wob: 0, back: 1.0 }, seed), z0 = st.zOf(st.R[0].p) + 0.15;
    const e2 = [0, Math.sin(th), -Math.cos(th)], nn = [0, Math.cos(th), Math.sin(th)], at = (v, d) => [v[0], e2[1] * v[1] + nn[1] * d, z0 + e2[2] * v[1] + nn[2] * d];
    const pos = [], nrm = [], col = [], idx = []; let nv = 0;
    const face = (pts, c, two) => { const a = pts[0], b = pts[1], d = pts[2]; let n = [(b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]), (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]), (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])]; const l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-9) return; n = n.map((v) => v / l);
      for (const s of two ? [1, -1] : [1]) { const v0 = nv; for (const p of pts) { pos.push(p[0], p[1], p[2]); nrm.push(n[0] * s, n[1] * s, n[2] * s); col.push(c[0], c[1], c[2]); nv++; } for (let i = 1; i < pts.length - 1; i++) { if (s > 0) idx.push(v0, v0 + i, v0 + i + 1); else idx.push(v0, v0 + i + 1, v0 + i); } } };
    const base = (x) => { const v = B.chunks[x.chunk].tone; return [0.37 * v, 0.385 * v, 0.42 * v]; };
    for (const x of B.cells) { const c = base(x); face(x.p.map((v) => at(v, B.depth(x, v))), c, false);
      // where it meets another cell, the step between the two fronts; at the face's edges and top, back into the hill
      for (const n of x.nb) if (n.id > x.id) { const y = B.cells[n.id], cw = c.map((v, k) => (v + base(y)[k]) * 0.3); face([at(n.A, B.depth(x, n.A)), at(n.B, B.depth(x, n.B)), at(n.B, B.depth(y, n.B)), at(n.A, B.depth(y, n.A))], cw, true); }
      const edge = (A, Bp) => face([at(A, B.depth(x, A)), at(Bp, B.depth(x, Bp)), at(Bp, -P.deep), at(A, -P.deep)], c.map((v) => v * 0.8), true);
      if (x.bed === B.beds.length - 1) edge(x.p[3], x.p[2]); if (x.p[0][0] <= -P.W + 1e-6) edge(x.p[0], x.p[3]); if (x.p[1][0] >= P.W - 1e-6) edge(x.p[1], x.p[2]); }
    return { stage: st, wall: B, meshes: [{ name: 'wall', pos: new Float32Array(pos), nrm: new Float32Array(nrm), col: new Float32Array(col), idx: new Uint32Array(idx) }], ymin: 0, ymax: P.H, look: [0, 0, z0 - 0.4],
      boulders: { L: B.chunks, worst: () => B.stat.top3, passes: B.stat.tall } }; }
  const api = { Build, scene };
  if (node) module.exports = api; else root.Wall = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
