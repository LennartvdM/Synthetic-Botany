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
  const KIND = ['front', 'side', 'drop', 'ledge', 'under'];

  function Build(spec, seed) {
    const P = Object.assign({ W: 6, H: 4.5, ang: 80, alpha: 1.0, amin: 0.15, amax: 0.3, cover: 3, grid: 0.7, tall: 0.7,
      yaw: 16, yawVar: 7, recede: 1.2, side: 2.2, sideVar: 0.5, drop: 9, lean: 4, leanVar: 7, dip: 3, dipVar: 2.5, pitchVar: 3, ledge: 4.5, under: 2.2,
      proud: 1.0, rough: 0.25, gridAt: null, more: 0.5, cutAt: [0.2, 0.8], cut: [0.3, 4], deep: 1.6 }, spec);
    const q = rng(seed * 31 + 11), gs = () => Math.sqrt(-2 * Math.log(1 - q() * 0.999)) * Math.cos(2 * PI * q());
    const T0 = -0.4, T1 = (P.H + 0.15) / Math.sin(P.ang * rad), TT = T1 + 0.45, HH = T1 - T0, tot = 2 * P.W * HH, amx = P.amax * tot;
    const turn = q() < 0.5 ? -1 : 1, blocks = [];
    const make = (sc, tc, w, h, full, floor) => { const a = w * h, g = clamp(Math.log(a / P.amin) / Math.log(amx / P.amin), 0, 1), d0 = (floor && P.gridAt !== null ? P.gridAt : P.proud * g) + P.rough * gs();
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
      if (P.more > 0) { const q2 = rng(seed * 977 + blocks.length * 13 + 5); if (q2() < P.more) { const u = q2(), n = u < 0.6 ? 1 : u < 0.9 ? 2 : 3, lo = Math.max(tB, T0), tm = (lo + tT) / 2, hh = Math.max(0.2, (tT - lo) / 2), hw = w / 2, sz = Math.min(hw, hh);
          for (let i = 0; i < n; i++) { const ph = 2 * PI * q2(), cx = Math.cos(ph), cy = Math.sin(ph), c = (P.cutAt[0] + (P.cutAt[1] - P.cutAt[0]) * q2()) * (Math.abs(cx) + Math.abs(cy)), k = Math.exp(Math.log(P.cut[0]) + Math.log(P.cut[1] / P.cut[0]) * q2()) * sz;
            pl.push([f[0] - k * cx / hw, f[1] - k * cy / hh, f[2] + k * (c + cx * sc / hw + cy * tm / hh)]); } } }
      blocks.push({ id: blocks.length, floor: !!floor, sc, tc, w, h, a, d0, full, pl, tone: 0.88 + 0.2 * q(), seen: 0, t0: 1e9, t1: -1e9 }); };
    for (let sum = 0; sum < P.cover * tot;) { const a = Math.min(amx, P.amin * Math.pow(1 - q() * 0.9999, -1 / P.alpha)), asp = Math.exp(P.tall * gs()); let w = Math.sqrt(a / asp), h = Math.sqrt(a * asp); const full = h >= 0.85 * HH;
      if (full) { h = HH; w = a / h; } w = Math.min(w, 1.8 * P.W); make(-P.W + 2 * P.W * q(), T0 + HH * q(), w, h, full); sum += a; }
    // so that nowhere is bare: one small block in every square of a grid, jostled
    for (let s = -P.W; s < P.W; s += P.grid) for (let t = T0; t < T1; t += P.grid) make(s + P.grid * (0.2 + 0.6 * q()), t + P.grid * (0.2 + 0.6 * q()), P.grid * (0.9 + 0.5 * q()), P.grid * (0.9 + 0.5 * q()), false, true);
    // what of each block can be seen: where it is still above the back of the rock
    const dom = [[-P.W, T0], [P.W, T0], [P.W, TT], [-P.W, TT]];
    for (const b of blocks) { let r = dom; for (const p of b.pl) { r = clip(r, -p[0], -p[1], p[2] + P.deep); if (r.length < 3) break; } b.box = r.length < 3 ? null : r.reduce((o, v) => [Math.min(o[0], v[0]), Math.max(o[1], v[0]), Math.min(o[2], v[1]), Math.max(o[3], v[1])], [1e9, -1e9, 1e9, -1e9]); }
    const live = blocks.filter((b) => b.box).sort((x, y) => y.a - x.a), pieces = [], E = 1e-7;
    for (const b of live) for (let j = 0; j < b.pl.length; j++) { const p = b.pl[j]; let r = clip(dom, -p[0], -p[1], p[2] + P.deep);
      for (let k = 0; k < b.pl.length && r.length >= 3; k++) if (k !== j) { const o = b.pl[k]; r = clip(r, p[0] - o[0], p[1] - o[1], o[2] - p[2]); }
      if (r.length < 3 || area(r) < E) continue; let list = [r];
      for (const m of live) { if (m === b) continue; const next = [];
        for (const Q of list) { let s0 = 1e9, s1 = -1e9, t0 = 1e9, t1 = -1e9; for (const v of Q) { s0 = Math.min(s0, v[0]); s1 = Math.max(s1, v[0]); t0 = Math.min(t0, v[1]); t1 = Math.max(t1, v[1]); }
          if (s1 < m.box[0] || s0 > m.box[1] || t1 < m.box[2] || t0 > m.box[3]) { next.push(Q); continue; }
          let I = Q; for (let k = 0; k < m.pl.length && I.length >= 3; k++) { const o = m.pl[k]; I = clip(I, p[0] - o[0], p[1] - o[1], o[2] - p[2]); }   // where m is higher
          if (I.length < 3 || area(I) < E) { next.push(Q); continue; }
          let rem = Q; for (let k = 0; k < m.pl.length && rem.length >= 3; k++) { const o = m.pl[k], out = clip(rem, o[0] - p[0], o[1] - p[1], p[2] - o[2]); if (out.length >= 3 && area(out) > E) next.push(out); rem = clip(rem, p[0] - o[0], p[1] - o[1], o[2] - p[2]); } }
        list = next; if (!list.length) break; }
      for (const Q of list) { const a = area(Q); b.seen += a; for (const v of Q) { b.t0 = Math.min(b.t0, v[1]); b.t1 = Math.max(b.t1, v[1]); } pieces.push({ b, j, p, Q }); } }
    // a block's own front, before any other block hides part of it: how many corners
    const own = (b) => { let r = [[-99, -99], [99, -99], [99, 99], [-99, 99]]; const p = b.pl[0]; for (let k = 1; k < b.pl.length && r.length >= 3; k++) { const o = b.pl[k]; r = clip(r, p[0] - o[0], p[1] - o[1], o[2] - p[2]); }
      const o = []; for (const v of r) if (!o.length || Math.hypot(v[0] - o[o.length - 1][0], v[1] - o[o.length - 1][1]) > 0.03) o.push(v); if (o.length > 1 && Math.hypot(o[0][0] - o[o.length - 1][0], o[0][1] - o[o.length - 1][1]) <= 0.03) o.pop(); return o.length; };
    const vis = live.filter((b) => b.seen > 1e-4), by = vis.map((b) => b.seen).sort((x, y) => y - x), all = by.reduce((x, y) => x + y, 0);
    return { P, blocks, pieces, T0, T1, TT, stat: { thrown: blocks.length, seen: vis.length, top3: +((by[0] + (by[1] || 0) + (by[2] || 0)) / all).toFixed(2), tall: vis.filter((b) => b.t1 - b.t0 >= 0.8 * HH).length,
      small: vis.filter((b) => b.seen < 0.5).length, smallShare: +(vis.filter((b) => b.seen < 0.5).reduce((x, b) => x + b.seen, 0) / all).toFixed(2), corners: [3, 4, 5, 6, 7].map((n) => vis.filter((b) => { const c = own(b); return n < 7 ? c === n : c >= 7; }).length), floorSeen: vis.filter((b) => b.floor).length, floorShare: +(vis.filter((b) => b.floor).reduce((x, b) => x + b.seen, 0) / all).toFixed(2), tris: pieces.reduce((x, c) => x + c.Q.length - 2, 0) } };
  }

  function scene(o) { const seed = o.seed || 1, B = Build(o.crag === true ? {} : o.crag, seed), P = B.P, th = P.ang * rad;
    const st = Stage({ front: 3, steps: [{ run: 2.5, rise: P.H, ang: P.ang }, { run: 3 }], W: P.W, roll: 0.03, wob: 0, back: 1.0 }, seed), z0 = st.zOf(st.R[0].p) + 0.15;
    const e2 = [0, Math.sin(th), -Math.cos(th)], nn = [0, Math.cos(th), Math.sin(th)], at = (v, d) => [v[0], e2[1] * v[1] + nn[1] * d, z0 + e2[2] * v[1] + nn[2] * d];
    const pos = [], nrm = [], col = [], idx = []; let nv = 0;
    const put = (pts, n, c) => { const v0 = nv; for (const p of pts) { pos.push(p[0], p[1], p[2]); nrm.push(n[0], n[1], n[2]); col.push(c[0], c[1], c[2]); nv++; } for (let i = 1; i < pts.length - 1; i++) idx.push(v0, v0 + i, v0 + i + 1); };
    for (const c of B.pieces) { const p = c.p, v = c.b.tone, tone = [0.37 * v, 0.385 * v, 0.42 * v]; let n = [-p[0], -p[1] * e2[1] + nn[1], -p[1] * e2[2] + nn[2]]; const l = Math.hypot(n[0], n[1], n[2]); n = n.map((x) => x / l);
      const dq = (w) => p[0] * w[0] + p[1] * w[1] + p[2]; put(c.Q.map((w) => at(w, dq(w))), n, tone);
      // at the ends and the top of the face, back into the hill
      for (let i = 0; i < c.Q.length; i++) { const u = c.Q[i], w = c.Q[(i + 1) % c.Q.length], onS = Math.abs(u[0]) > P.W - 1e-6 && Math.abs(u[0] - w[0]) < 1e-6, onT = u[1] > B.TT - 1e-6 && w[1] > B.TT - 1e-6; if (!onS && !onT) continue;
        const q4 = [at(u, dq(u)), at(u, -P.deep), at(w, -P.deep), at(w, dq(w))], nw = onT ? e2 : [Math.sign(u[0]), 0, 0], dk = tone.map((x) => x * 0.8); put(q4, nw, dk); put(q4.slice().reverse(), nw, dk); } }
    // a dark sheet just in front of the soil, so that a hair's gap between two pieces of one facet shows rock behind it and not daylight
    put([[-P.W, B.T0], [P.W, B.T0], [P.W, B.T1 - 0.1], [-P.W, B.T1 - 0.1]].map((w) => at(w, -0.93)), nn, [0.1, 0.105, 0.12]);
    return { stage: st, crag: B, meshes: [{ name: 'crag', pos: new Float32Array(pos), nrm: new Float32Array(nrm), col: new Float32Array(col), idx: new Uint32Array(idx) }], ymin: 0, ymax: P.H, look: [0, 0, z0 - 0.4],
      boulders: { L: B.blocks, worst: () => B.stat.top3, passes: B.stat.tall } }; }
  const api = { Build, scene, KIND };
  if (node) module.exports = api; else root.Crag = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
