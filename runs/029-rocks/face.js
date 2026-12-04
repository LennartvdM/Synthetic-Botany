// FACE. One semi-vertical cliff face and nothing but how it is segmented.
//
// The face is one piece to begin with. A piece is cut in two by a straight crack across its longer way. Then:
//   - a piece larger than `largest` is always cut again (so no piece is wider than the face is high);
//   - any other piece is cut again with probability `again`, WHATEVER ITS SIZE;
//   - nothing smaller than `least` is cut.
// The crack stands square across the piece's own longest way, turned by up to `free` degrees either side.
// EVERY PIECE HAS AT LEAST FOUR CORNERS (`corners`), and a corner only counts if the sides either side of it are a real
// length (`side`, as a share of the piece's own size). A break that would leave a piece with fewer is not made; another is
// tried, and if none will do the piece stays whole.
// A break is either one crack through the piece, or (`three`, the share of breaks) three cracks that meet at a point
// inside it. One crack through a four-cornered piece can only leave four-cornered pieces; three meeting leave more.
//
// So that segments can be seen at all, each stands a little in or out and is tilted a degree or two, with a narrow gap
// round it. That is display only: no wear, no rubble, no relief rule.
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const G = node ? require('./geology.js') : root.Geology;
  const { rng, Stage } = G, PI = Math.PI;
  const area = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return Math.abs(a) / 2; };
  // keep the side of a polygon where a*s + b*t <= c
  function clip(p, a, b, c) { const out = []; for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length], du = a * u[0] + b * u[1] - c, dv = a * v[0] + b * v[1] - c;
      if (du <= 0) out.push(u); if ((du < 0 && dv > 0) || (du > 0 && dv < 0)) { const t = du / (du - dv); out.push([u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]); } } return out; }
  const box = (p) => { let s0 = 1e9, s1 = -1e9, t0 = 1e9, t1 = -1e9; for (const v of p) { s0 = Math.min(s0, v[0]); s1 = Math.max(s1, v[0]); t0 = Math.min(t0, v[1]); t1 = Math.max(t1, v[1]); } return { s0, s1, t0, t1, w: s1 - s0, h: t1 - t0 }; };

  function Segment(spec, seed) {
    const P = Object.assign({ W: 6, H: 4.5, again: 0.7, largest: 4.5, least: 0.35, at: [0.35, 0.65], free: 35, corners: 4, side: 0.25, three: 0, spread: 25, tries: 14 }, spec), q = rng(seed * 17 + 3), cells = [], made = [0, 0]; let whole = 0;
    // a piece's narrowest way, looked for every 10 degrees; its longest way is square to that (not its diagonal)
    const ext = (p, t) => { const a = Math.cos(t), c = Math.sin(t); let lo = 1e9, hi = -1e9; for (const v of p) { const d = a * v[0] + c * v[1]; lo = Math.min(lo, d); hi = Math.max(hi, d); } return hi - lo; };
    const ways = (p) => { let small = 1e9, at = 0; for (let k = 0; k < 18; k++) { const e = ext(p, k * PI / 18); if (e < small) { small = e; at = k * PI / 18; } } return { small, ang: at + PI / 2, big: ext(p, at + PI / 2) }; };
    const leaf = (p, depth) => cells.push({ p, depth, b: box(p), a: area(p) });
    // a piece as it counts: corners closer than `side` of its size run together
    const tidy = (p) => { const m = P.side * Math.sqrt(area(p)), o = []; for (const v of p) if (!o.length || Math.hypot(v[0] - o[o.length - 1][0], v[1] - o[o.length - 1][1]) >= m) o.push(v);
      while (o.length > 1 && Math.hypot(o[0][0] - o[o.length - 1][0], o[0][1] - o[o.length - 1][1]) < m) o.pop(); return o; };
    const ok = (p) => p.length >= 3 && tidy(p).length >= P.corners;
    const rec = (p, depth) => { const w = ways(p);
      if (depth > 16 || w.small < 2 * P.least || (w.big <= P.largest && q() >= P.again)) { leaf(p, depth); return; }
      const y = q() < P.three;
      for (let tr = 0; tr < P.tries; tr++) { let kids;
        if (y) { // three cracks from a point near the piece's middle, about a third of a turn apart
          let cs = 0, ct = 0; for (const v of p) { cs += v[0] / p.length; ct += v[1] / p.length; } const ja = 2 * PI * q(), jr = 0.22 * w.small * q(), c = [cs + jr * Math.cos(ja), ct + jr * Math.sin(ja)];
          const t0 = 2 * PI * q(), sp = P.spread * PI / 180, th = [t0, t0 + 2 * PI / 3 + sp * (2 * q() - 1), t0 + 4 * PI / 3 + sp * (2 * q() - 1)]; kids = [];
          for (let i = 0; i < 3; i++) { const a = th[i], b = th[(i + 1) % 3], na = [-Math.sin(a), Math.cos(a)], nb = [-Math.sin(b), Math.cos(b)];
            kids.push(clip(clip(p, -na[0], -na[1], -(na[0] * c[0] + na[1] * c[1])), nb[0], nb[1], nb[0] * c[0] + nb[1] * c[1])); }
        } else { const ph = w.ang + P.free * (2 * q() - 1) * PI / 180, a = Math.cos(ph), c = Math.sin(ph); let lo = 1e9, hi = -1e9; for (const v of p) { const d = a * v[0] + c * v[1]; lo = Math.min(lo, d); hi = Math.max(hi, d); }
          const d = lo + (P.at[0] + (P.at[1] - P.at[0]) * q()) * (hi - lo); kids = [clip(p, a, c, d), clip(p, -a, -c, -d)]; }
        if (kids.every(ok)) { made[y ? 1 : 0]++; for (const k of kids) rec(k, depth + 1); return; } }
      whole++; leaf(p, depth); };
    rec([[-P.W, 0], [P.W, 0], [P.W, P.H], [-P.W, P.H]], 0);
    const tot = 2 * P.W * P.H, by = cells.map((c) => c.a).sort((x, y) => y - x);
    return { P, cells, stat: { n: cells.length, top3: +((by[0] + (by[1] || 0) + (by[2] || 0)) / tot).toFixed(2), tall: cells.filter((c) => c.b.h >= 0.8 * P.H).length, under1: cells.filter((c) => c.a < 1).length,
      sides: [3, 4, 5, 6, 7].map((k) => cells.filter((c) => (k < 7 ? tidy(c.p).length === k : tidy(c.p).length >= 7)).length), through: made[0], threes: made[1], refused: whole } };
  }

  function scene(o) { const seed = o.seed || 1, F = Object.assign({ ang: 80, gap: 0.035, step: 0.1, tilt: 2.5, deep: 1.3 }, o.face === true ? {} : o.face), sg = Segment(F, seed), P = sg.P;
    const st = Stage({ front: 3, steps: [{ run: 2.5, rise: P.H, ang: F.ang }, { run: 3 }], W: P.W, roll: 0.03, wob: 0, back: 0.8 }, seed), th = F.ang * PI / 180, z0 = st.zOf(st.R[0].p) + 0.15;
    const e2 = [0, Math.sin(th), -Math.cos(th)], nn = [0, Math.cos(th), Math.sin(th)], T1 = (P.H + 0.15) / Math.sin(th), q = rng(seed * 5 + 1);
    const at = (s, t, d) => [s + nn[0] * d, e2[1] * t + nn[1] * d, z0 + e2[2] * t + nn[2] * d], pos = [], nrm = [], col = [], idx = []; let nv = 0;
    const face = (pts, c) => { const a = pts[0], b = pts[1], d = pts[2], n = [(b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]), (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]), (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])], l = Math.hypot(n[0], n[1], n[2]) || 1, v0 = nv;
      for (const p of pts) { pos.push(p[0], p[1], p[2]); nrm.push(n[0] / l, n[1] / l, n[2] / l); col.push(c[0], c[1], c[2]); nv++; } for (let i = 1; i < pts.length - 1; i++) idx.push(v0, v0 + i, v0 + i + 1); };
    for (const c of sg.cells) { let p = c.p.map((v) => [v[0], v[1] <= 1e-6 ? -0.4 : v[1] >= P.H - 1e-6 ? T1 : v[1]]);
      // the gap: every edge moved in by half of it
      const m = p.length, cs = p.reduce((a, v) => a + v[0] / m, 0), ct = p.reduce((a, v) => a + v[1] / m, 0); let r = p;
      for (let i = 0; i < m; i++) { const u = p[i], v = p[(i + 1) % m]; let a = v[1] - u[1], b = -(v[0] - u[0]); const l = Math.hypot(a, b) || 1; a /= l; b /= l; let d = a * u[0] + b * u[1]; if (a * cs + b * ct > d) { a = -a; b = -b; d = -d; } r = clip(r, a, b, d - F.gap / 2); }
      if (r.length < 3) continue; let ar = 0; for (let i = 0; i < r.length; i++) { const w = r[(i + 1) % r.length]; ar += r[i][0] * w[1] - w[0] * r[i][1]; } if (ar < 0) r.reverse();
      const d0 = F.step * (2 * q() - 1), ta = Math.tan(F.tilt * PI / 180) * (2 * q() - 1), tb = Math.tan(F.tilt * PI / 180) * (2 * q() - 1), v = 0.9 + 0.2 * q(), tone = [0.36 * v, 0.38 * v, 0.42 * v], dark = tone.map((x) => x * 0.5);
      const fr = r.map((w) => at(w[0], w[1], d0 + ta * (w[0] - cs) + tb * (w[1] - ct))), bk = r.map((w) => at(w[0], w[1], -F.deep)); face(fr, tone);
      for (let i = 0; i < r.length; i++) { const j = (i + 1) % r.length; face([fr[i], bk[i], bk[j], fr[j]], dark); } }
    return { stage: st, seg: sg, meshes: [{ name: 'face', pos: new Float32Array(pos), nrm: new Float32Array(nrm), col: new Float32Array(col), idx: new Uint32Array(idx) }], ymin: 0, ymax: P.H, look: [0, 0, z0 - 0.4],
      boulders: { L: sg.cells, worst: () => sg.stat.top3, passes: sg.stat.tall } }; }
  const api = { Segment, scene, clip, area };
  if (node) module.exports = api; else root.Face = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
