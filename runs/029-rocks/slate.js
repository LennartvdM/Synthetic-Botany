// SLATE. A ridge as a bundle of standing slabs, grown on the wood's topology: one kind of part, packed side by side
// along one axis, every end pointed, the bundle parting into spurs, the tips at different heights.
//
//   1. MARCH. A bundle is marched along its strike. It holds an ordered row of slabs. Each slab is a lens along the
//      strike: it is born with no thickness, swells to its own (`t`), and pinches out after its own length (`life`
//      times its thickness). The row is packed: a slab's place across the strike is the sum of what lies beside it, so
//      a slab that swells pushes its neighbours aside and none shares another's room. Slabs are born into the row while
//      it holds fewer than the bundle is fed for (`n`, ramped up over `ramp`, starved over the last `tail`).
//   2. STAND. A slab stands as high as its own thickness lets it (`stand`) plus a share of what its two neighbours stand
//      (`hold`). Nothing else sets a height: a slab in a thick row is held high, one at the row's edge is not.
//   3. PART. Between two slabs the row may split (`part`); the halves go their own ways (`fork`) as two bundles, each fed
//      its share. For a while each still leans on the other (the hold across the split dies off over `partHold`).
//   4. SPLAY. The whole row dips one way (`dip`); slabs further from its middle lean further out (`fan`).
//   5. BREAK. Each slab is crossed by its own joints (`joint`), all raked one way (`rake`). The piece between two
//      joints has lost some of its height (`loss`), and what is left ends on a slant along the slab (`slope`) and
//      across it (`bevel`). A slab's faces are stepped where sheets of it have come away (`facet`).
(function (root) {
  const G = typeof module !== 'undefined' && module.exports ? require('./geology.js') : root.Geology;
  const { rng, fbm, sstep, smax, mesh, Stage } = G, PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hash1 = (i, s) => { let h = Math.imul(i | 0, 374761393) ^ Math.imul((s | 0) + 7, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };

  function Ridge(st, spec, seed) {
    const P = Object.assign({ start: [-3.3, -1.3], heading: 0.1, L: 6.6, ds: 0.08, n: 7, ramp: 1.4, tail: 2.4,
      t: 0.24, tVar: 0.5, tMin: 0.14, tMax: 0.5, life: 11, lifeVar: 0.4, gap: 0.012, stand: 2.0, hold: 0.8, dip: 10, fan: 12, wander: 0.5,
      part: 0, partAt: [0.3, 0.6], partMax: 1, partHold: 0.6, fork: 34,
      joint: 0.7, loss: 0.45, lossPow: 2, slope: 26, bevel: 28, rake: 16, facet: 0.12, facetLen: 0.45, round: 0.012, thin: 0.1, shoulder: 0.2, saw: 0 }, spec);
    const r = rng(seed * 71 + 3), gauss = () => Math.sqrt(-2 * Math.log(1 - r() * 0.999)) * Math.cos(2 * PI * r());
    const slabs = [], ds = P.ds, rad = PI / 180;
    const born = (s) => { const t = clamp(P.t * Math.exp(P.tVar * gauss()), P.tMin, P.tMax);
      const o = { id: slabs.length, t, s0: s, len: Math.max(1.1, P.life * t * (1 + P.lifeVar * (2 * r() - 1))), path: [], s: seed * 13 + slabs.length * 7, lean: null }; slabs.push(o); return o; };
    const lens = (o, s) => { const u = (s - o.s0) / o.len; return u <= 0 || u >= 1 ? 0 : Math.pow(Math.sin(PI * u), 0.6); };
    const queue = [{ id: 0, list: [born(0)], c: P.start.slice(), hd: P.heading, hdT: P.heading, s: 0, share: 1, depth: 0, vL: 0, vR: 0, sp: 0 }];
    let nb = 1, parted = 0;
    while (queue.length) { const b = queue.shift();
      for (let s = b.s; s < P.L + 6; s += ds) {
        b.list = b.list.filter((o) => s < o.s0 + o.len - 1e-6);
        const want = Math.round(P.n * b.share * sstep(-0.4, P.ramp, s) * (1 - sstep(P.L - P.tail, P.L, s)));
        if (b.list.length < want) b.list.splice(Math.floor(r() * (b.list.length + 1)), 0, born(s));
        const n = b.list.length; if (!n) { if (want < 1) break; continue; }
        const th = b.list.map((o) => o.t * lens(o, s)); let W = P.gap * (n - 1); for (const v of th) W += v;
        // STAND: each slab's own, plus a share of its neighbours'; across a parting the other half still holds for a while
        const fade = b.depth ? Math.exp(-(s - b.sp) / P.partHold) : 0, own = b.list.map((o) => P.stand * o.t * Math.pow(Math.max(0, Math.sin(PI * clamp((s - o.s0) / o.len, 0, 1))), P.shoulder)), h = own.slice();
        for (let it = 0; it < 60; it++) for (let i = 0; i < n; i++) h[i] = own[i] + P.hold * 0.5 * ((i ? h[i - 1] : b.vL * fade) + (i < n - 1 ? h[i + 1] : b.vR * fade));
        const tx = Math.cos(b.hd), tz = Math.sin(b.hd); let off = -W / 2;
        for (let i = 0; i < n; i++) { const o = b.list[i], m = off + th[i] / 2, target = Math.tan((P.dip + P.fan * clamp(m / Math.max(W / 2, 0.25), -1, 1)) * rad);
          o.lean = o.lean === null ? target : o.lean + (target - o.lean) * 0.12;
          o.path.push({ x: b.c[0] - tz * m, z: b.c[1] + tx * m, tx, tz, s, th: th[i], h: h[i], lean: o.lean }); off += th[i] + P.gap; }
        // PART: between two slabs, each half at least two; the halves turn away from each other
        if (P.part && b.depth < P.partMax && n >= 4 && s > P.partAt[0] * P.L && s < P.partAt[1] * P.L && (r() < P.part * ds || s + ds >= P.partAt[1] * P.L)) {
          const k = 2 + Math.floor(r() * (n - 3)), cen = (i0, i1) => { let o2 = -W / 2, a = 0, w = 0; for (let i = 0; i < n; i++) { if (i >= i0 && i < i1) { a += (o2 + th[i] / 2) * th[i]; w += th[i]; } o2 += th[i] + P.gap; } return w ? a / w : 0; };
          const wAll = W || 1, mk = (i0, i1, sign, vL, vR) => { const m = cen(i0, i1); let w = 0; for (let i = i0; i < i1; i++) w += th[i];
            return { id: nb++, list: b.list.slice(i0, i1), c: [b.c[0] - tz * m + tx * ds, b.c[1] + tx * m + tz * ds], hd: b.hd, hdT: b.hdT + sign * P.fork * rad / 2, s: s + ds, share: b.share * (0.35 + 0.65 * w / wAll), depth: b.depth + 1, vL, vR, sp: s }; };
          queue.push(mk(0, k, -1, 0, h[k]), mk(k, n, 1, h[k - 1], 0)); parted++; break; }
        b.hdT += P.wander * ds * fbm(s * 0.45, b.id * 3.7, 0.5, seed + 5); b.hd += (b.hdT - b.hd) * 0.07;
        b.c[0] += tx * ds; b.c[1] += tz * ds; } }
    // BREAK: each slab's own joints along its own length, and what each piece between them has lost
    let live = slabs.filter((o) => o.path.length > 3);
    for (const o of live) { let a = 0; o.path[0].a = 0; for (let i = 1; i < o.path.length; i++) { a += Math.hypot(o.path[i].x - o.path[i - 1].x, o.path[i].z - o.path[i - 1].z); o.path[i].a = a; } o.A = a;
      // a slab too thin to stand ends there, on a break (raked like its joints), not on a feather edge
      o.a0 = null; o.a1 = 0; for (const p of o.path) if (p.th >= P.thin) { if (o.a0 === null) o.a0 = p.a; o.a1 = p.a; } if (o.a0 === null) { o.dead = true; continue; }
      const q = rng(o.s + 5); o.J = [0]; for (let v = P.joint * (0.3 + 0.7 * q()); v < o.A - 0.15; v += P.joint * (0.5 + q()) * (0.6 + 0.4 * o.t / P.t)) o.J.push(v);
      o.seg = o.J.map(() => { const m = Math.tan(P.slope * rad) * (P.saw * (0.35 + 0.65 * q()) + (1 - P.saw) * (2 * q() - 1)), bv = Math.tan(P.bevel * rad) * (2 * q() - 1); return { loss: P.loss * Math.pow(q(), P.lossPow), m, b: bv, inv: 1 / Math.sqrt(1 + m * m + bv * bv) }; });
      // a piece ends on one plane: its height is what the slab stands at the piece's middle, not a curve along it
      const hAt = (a) => { let i = 0; while (i < o.path.length - 2 && o.path[i + 1].a < a) i++; const p = o.path[i], p2 = o.path[i + 1], t = clamp((a - p.a) / ((p2.a - p.a) || 1), 0, 1); return p.h + (p2.h - p.h) * t; };
      o.seg.forEach((sg, k) => { const j0 = Math.max(o.J[k], o.a0), j1 = Math.min(k + 1 < o.J.length ? o.J[k + 1] : o.A, o.a1); sg.H = hAt((j0 + j1) / 2); });
      o.hue = q(); o.fs = q() * 100; o.rake = Math.tan(P.rake * rad);
      for (let i = 0; i < o.path.length; i++) { const pa = o.path[Math.max(0, i - 2)], pb = o.path[Math.min(o.path.length - 1, i + 2)], l = Math.hypot(pb.x - pa.x, pb.z - pa.z) || 1; o.path[i].ux = (pb.x - pa.x) / l; o.path[i].uz = (pb.z - pa.z) / l; }
      const p0 = o.path[0], pn = o.path[o.path.length - 1]; o.cx = pn.x - p0.x; o.cz = pn.z - p0.z; o.cl2 = o.cx * o.cx + o.cz * o.cz || 1;
      let x0 = 9, x1 = -9, z0 = 9, z1 = -9, hm = 0, lm = 0; for (const p of o.path) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); hm = Math.max(hm, p.h); lm = Math.max(lm, Math.abs(p.lean)); }
      const e = o.t / 2 + lm * hm * 1.3 + 0.12, g0 = st.G((x0 + x1) / 2, (z0 + z1) / 2); o.hm = hm; o.box = [x0 - e, g0 - 0.45, z0 - e, x1 + e, g0 + hm * 1.35 + 0.35, z1 + e]; }
    live = live.filter((o) => !o.dead);
    const search = (X, v) => { let lo = 0, hi = X.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (X[m] <= v) lo = m; else hi = m - 1; } return lo; };
    // where a point lies on a slab: how far along it, how far off its middle sheet, and what the slab is there
    const Q = { a: 0, n: 0, th: 0, h: 0, lean: 0, e: 0 };
    function at(o, x, z) { const P2 = o.path, N = P2.length, p0 = P2[0];
      // between two stations: each station's own frame (its point, its smooth direction) measures the point, and the two
      // answers are mixed by how far between them it lies, so nothing jumps where one station hands over to the next
      let i = Math.round(clamp(((x - p0.x) * o.cx + (z - p0.z) * o.cz) / o.cl2, 0, 1) * (N - 2));
      const u = (k) => (x - P2[k].x) * P2[k].ux + (z - P2[k].z) * P2[k].uz;
      for (let it = 0; it < 14; it++) { if (i > 0 && u(i) < 0) i--; else if (i < N - 2 && u(i + 1) >= 0) i++; else break; }
      const p = P2[i], q = P2[i + 1], ui = u(i), uj = u(i + 1), t = ui <= 0 ? 0 : uj >= 0 ? 1 : ui / (ui - uj);
      const ni = -(x - p.x) * p.uz + (z - p.z) * p.ux, nj = -(x - q.x) * q.uz + (z - q.z) * q.ux;
      Q.n = ni + (nj - ni) * t; Q.a = p.a + (q.a - p.a) * t; Q.th = p.th + (q.th - p.th) * t; Q.h = p.h + (q.h - p.h) * t; Q.lean = p.lean + (q.lean - p.lean) * t;
      Q.nx = -(p.uz + (q.uz - p.uz) * t); Q.nz = p.ux + (q.ux - p.ux) * t; Q.e = ui < 0 ? -ui : uj > 0 ? uj : 0; return Q; }
    const part = { side: 0, top: 0, facet: 0 };
    function parts(o, x, y, z) { const yy = y - st.G(x, z); let q = at(o, x, z);
      // a leaning slab's sheet at this height stands off to one side of its line on the ground: walk the point back down
      // the lean to the foot and measure there, close to the line, where its stations cannot be mistaken for each other
      const sh = yy * q.lean; q = at(o, x - q.nx * sh, z - q.nz * sh); const n1 = q.n;
      // the faces: stepped, where sheets have come off (each step a flat of its own depth, running up the slab on a slant)
      const fq = (q.a * 0.8 + yy * 0.6) / P.facetLen + o.fs, fi = Math.floor(fq), ff = fq - fi, v = hash1(fi, o.s) + (hash1(fi + 1, o.s) - hash1(fi, o.s)) * sstep(0.44, 0.56, ff);
      part.facet = v; part.side = (Math.abs(n1) - q.th * (1 - P.facet * v) / 2) / Math.sqrt(1 + q.lean * q.lean);
      const ar = q.a - o.rake * (yy - 0.4 * o.hm), a1 = clamp(ar, 0, o.A), k = search(o.J, a1); part.end = Math.max(o.a0 - ar, ar - o.a1) * 0.95;
      // the slab is the sum of its pieces: each one the stretch between two joints, under its own slanted break. A point is
      // measured against the piece it is in and the one on either side, so a tall piece next to a short one is not missed
      let top = 1e9; for (let kk = Math.max(0, k - 1); kk <= Math.min(o.J.length - 1, k + 1); kk++) { const sg = o.seg[kk], j0 = o.J[kk], j1 = kk + 1 < o.J.length ? o.J[kk + 1] : o.A + 1;
        const dt = (yy - (sg.H * (1 - sg.loss) + sg.m * (clamp(ar, j0, j1) - (j0 + Math.min(j1, o.A)) / 2) + sg.b * n1)) * sg.inv;
        // a piece is bounded by its break above and by its two joints (the slab's ends are dealt with apart)
        const lo = kk > 0 ? (j0 - ar) * 0.95 - 0.006 : -9, hi = kk + 1 < o.J.length ? (ar - j1) * 0.95 - 0.006 : -9;
        top = Math.min(top, Math.max(dt, lo, hi)); }
      part.top = top; part.e = q.e; return part; }
    const sd = (o, x, y, z) => { const b = o.box; if (x < b[0] - 0.3 || x > b[3] + 0.3 || z < b[2] - 0.3 || z > b[5] + 0.3) return 0.3;
      const p = parts(o, x, y, z), d = smax(smax(p.side, p.top, P.round), p.end, P.round); return p.e > 0 ? Math.max(d, p.e) : d; };
    // slate: dark, cool; each slab its own shade, each step of a face a little its own; paler where it broke (the tips)
    const color = (o, x, y, z) => { const p = parts(o, x, y, z), tip = sstep(-0.06, -0.012, p.top) * (1 - sstep(-0.03, 0, p.side) * 0.5), v = (0.84 + 0.3 * o.hue) * (0.93 + 0.14 * p.facet);
      const warm = sstep(0.78, 0.95, o.hue), base = [0.33 + 0.035 * warm, 0.36, 0.42 - 0.04 * warm], pale = [0.7, 0.7, 0.68], k = 0.5 * tip;
      return [base[0] * v * (1 - k) + pale[0] * k, base[1] * v * (1 - k) + pale[1] * k, base[2] * v * (1 - k) + pale[2] * k]; };
    let cx = 0, cz = 0, cn = 0, top = 0; for (const o of live) for (const p of o.path) { cx += p.x; cz += p.z; cn++; top = Math.max(top, p.h); }
    return { P, slabs: live, sd, color, centre: [cx / cn, cz / cn], top, parted };
  }

  function scene(o) {
    const seed = o.seed || 1, st = Stage(o.stage, seed), rd = Ridge(st, o.slate, seed), h = o.h || 0.025;
    const buried = (x, y, z) => y > st.Show(x, z) - 0.02, out = { stage: st, ridge: rd, meshes: [], boulders: { L: rd.slabs, worst: () => 0, passes: rd.parted } };
    const hit = (a, b) => a[0] < b[3] && b[0] < a[3] && a[2] < b[5] && b[2] < a[5];
    for (const s of rd.slabs) { const nbr = rd.slabs.filter((q) => q !== s && hit(q.box, s.box));
      const f = (x, y, z) => Math.max(rd.sd(s, x, y, z), st.Show(x, z) - 0.03 - y), fo = (x, y, z) => { let d = f(x, y, z); for (const q of nbr) d = Math.min(d, rd.sd(q, x, y, z)); return d; };
      out.meshes.push(Object.assign({ name: 'slab' + s.id }, mesh(f, s.box, h, (x, y, z) => rd.color(s, x, y, z), buried, o.ao === 0 ? () => 1 : o.ao === 1 ? null : fo))); }
    const g = st.G(rd.centre[0], rd.centre[1]); out.ymin = g; out.ymax = g + rd.top; out.look = [rd.centre[0], g, rd.centre[1]]; return out;
  }
  const api = { Ridge, scene };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Slate = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
