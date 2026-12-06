// LAND AS FLESH UNDER TENSION, THE RELEASE SOLVED. The skin of hills is an elastic sheet lying on soft tissue, and
// stress is locked in it. Cuts free the faces they open, the stress they held is let go on them, and the sheet finds
// its new shape: one equation, everywhere at once, so where cuts meet and close round a piece, that piece is free.
//
//   THE SKIN: heights over the plan, two long waves (`relief`).
//   THE STRESS under it: a shear the skin was carrying (`throw`: the slip it gives across a long straight cut) and a
//     pressure from below that the shear was holding down (`push`: how far it lifts a piece cut wholly free). Both
//     smooth fields of long waves; the shear's divergence is the pressure, so the intact skin is in balance.
//   THE CUTS: strokes in plan (`cuts`), open or closed. The sheet is not joined across them.
//   THE RELEASE: the sheet's rise u solves  -lap(u) + u / reach^2 = 0,  with the released stress acting on every cut
//     face. `reach` is how far into the tissue the release is felt: the sheet's stiffness against what it lies on.
//     Nothing is tapered or shaped by hand: the slip dies at a stroke's ends, and a piece cut free rises or sinks or
//     tips, because that is what the equation does.
//
// Drawn: the skin, split exactly along every cut, each side at its own height; the wall, the upright strip of each cut
// between the two brows, belonging to the higher side.
(function (root) {
  const TAU = 2 * Math.PI, rad = Math.PI / 180;
  const DEF = { L: 80, d: 1, base: 20, relief: 8, hills: [90, 150], stress: [70, 160], throw: 30, push: 20, reach: 25, cuts: 'one', turn: null, walk: 33 };
  const rng = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const segX = (ax, az, bx, bz, cx, cz, dx, dz) => { const rx = bx - ax, rz = bz - az, sx = dx - cx, sz = dz - cz, den = rx * sz - rz * sx; if (Math.abs(den) < 1e-12) return null;
    const t = ((cx - ax) * sz - (cz - az) * sx) / den, u = ((cx - ax) * rz - (cz - az) * rx) / den; return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? t : null; };

  // the strokes, in a frame turned by `turn`
  function strokes(kind, turn, q) {
    const arc = (len, bend, ang, ox, oz) => { const tx = Math.cos(ang), tz = Math.sin(ang), cx = ox - tz * bend, cz = oz + tx * bend, a0 = Math.atan2(oz - cz, ox - cx), pts = [];
      for (let t = -len / 2; t <= len / 2 + 1e-9; t += 1) { const a = a0 + t / bend, R = Math.abs(bend); pts.push([cx + R * Math.cos(a), cz + R * Math.sin(a)]); } return { pts, closed: false }; };
    const loop = (r, ox, oz, wob, ph) => { const pts = []; for (let i = 0; i < 220; i++) { const th = i / 220 * TAU, rr = r * (1 + wob * Math.sin(2 * th + ph)); pts.push([ox + rr * Math.cos(th), oz + rr * Math.sin(th)]); } return { pts, closed: true }; };
    const ph = q() * TAU, C = {
      one: () => [arc(130, 110, turn, 0, 0)],
      cross: () => [arc(130, 110, turn, 0, 0), arc(120, -140, turn + 70 * rad, 0, 0)],
      loop: () => [loop(32, 0, 0, 0.15, ph)],
      split: () => [loop(32, 0, 0, 0.15, ph), arc(150, 160, turn + 80 * rad, 0, 0)],
    };
    return (C[kind] || C.one)();
  }

  function Build(spec, seed) {
    const P = Object.assign({}, DEF, spec || {}), q = rng(seed * 7919 + 17), L = P.L, d = P.d, n = Math.round(2 * L / d) + 1, N = n * n, t0 = Date.now();
    const wave = (r) => { const l = r[0] + (r[1] - r[0]) * q(), th = q() * TAU; return [TAU / l * Math.cos(th), TAU / l * Math.sin(th), q() * TAU]; };
    const two = (r) => { const a = wave(r), b = wave([r[0] / 2, r[1] / 2]); return (x, z) => 0.65 * Math.sin(a[0] * x + a[1] * z + a[2]) + 0.35 * Math.sin(b[0] * x + b[1] * z + b[2]); };
    const hill = two(P.hills), turn = (P.turn === null ? q() * 180 : P.turn) * rad, S = (x, z) => P.base + P.relief * hill(x, z);
    // stress: shear s = curl(psi) * throw/(2 reach)  +  grad(chi), with -lap(chi) = pressure b = push/reach^2 * beta
    const W = (r, w) => { const [kx, kz, p] = wave(r); return { kx, kz, p, w, k2: kx * kx + kz * kz }; };
    const PS = [W(P.stress, 0.65), W([P.stress[0] / 2, P.stress[1] / 2], 0.35)], BE = [W(P.stress, 0.65), W([P.stress[0] / 2, P.stress[1] / 2], 0.35)];
    const sh = P.throw / (2 * P.reach), pr = P.push / (P.reach * P.reach);
    const stress = (x, z) => { let sx = 0, sz = 0; for (const w of PS) { const c = Math.cos(w.kx * x + w.kz * z + w.p) * w.w / Math.sqrt(w.k2); sx += sh * c * w.kz; sz -= sh * c * w.kx; }
      for (const w of BE) { const c = Math.cos(w.kx * x + w.kz * z + w.p) * w.w / w.k2; sx += pr * c * w.kx; sz += pr * c * w.kz; } return [sx, sz]; };
    const beta = (x, z) => BE.reduce((a, w) => a + w.w * Math.sin(w.kx * x + w.kz * z + w.p), 0);

    const CU = strokes(P.cuts, turn, q), SEG = []; CU.forEach((c, ci) => { const m = c.pts.length, e = c.closed ? m : m - 1; for (let i = 0; i < e; i++) { const a = c.pts[i], b = c.pts[(i + 1) % m]; SEG.push({ c: ci, ax: a[0], az: a[1], bx: b[0], bz: b[1] }); } });
    const HC = 2, hk = (i, k) => i * 4096 + k, hash = new Map(); SEG.forEach((s, si) => { const i0 = Math.floor((Math.min(s.ax, s.bx) + L) / HC), i1 = Math.floor((Math.max(s.ax, s.bx) + L) / HC), k0 = Math.floor((Math.min(s.az, s.bz) + L) / HC), k1 = Math.floor((Math.max(s.az, s.bz) + L) / HC);
      for (let i = i0; i <= i1; i++) for (let k = k0; k <= k1; k++) { const key = hk(i, k); if (!hash.has(key)) hash.set(key, []); hash.get(key).push(si); } });
    const near = (x0, z0, x1, z1) => { const out = new Set(); for (let i = Math.floor((x0 + L) / HC); i <= Math.floor((x1 + L) / HC); i++) for (let k = Math.floor((z0 + L) / HC); k <= Math.floor((z1 + L) / HC); k++) { const h = hash.get(hk(i, k)); if (h) for (const s of h) out.add(s); } return out; };
    const hitSeg = (ax, az, bx, bz, ci) => { let best = null; for (const si of near(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz))) { const s = SEG[si]; if (ci !== undefined && s.c !== ci) continue; const t = segX(ax, az, bx, bz, s.ax, s.az, s.bx, s.bz); if (t !== null && (!best || t < best.t)) best = { t, c: s.c }; } return best; };
    // which side of cut ci a point is on: by the nearest segment of that cut
    const sideOf = (x, z, ci) => { let bd = 1e18, sg = 1; for (const si of near(x - 3, z - 3, x + 3, z + 3)) { const s = SEG[si]; if (s.c !== ci) continue; const ux = s.bx - s.ax, uz = s.bz - s.az, l2 = ux * ux + uz * uz, t = Math.max(0, Math.min(1, ((x - s.ax) * ux + (z - s.az) * uz) / l2)), px = s.ax + t * ux - x, pz = s.az + t * uz - z, dd = px * px + pz * pz;
      if (dd < bd) { bd = dd; sg = ux * (z - s.az) - uz * (x - s.ax) >= 0 ? 1 : -1; } } return sg; };

    // the sheet: grid nodes joined to their four neighbours unless a cut runs between; released stress on cut faces
    const X = (i) => -L + i * d, c0 = d * d / (P.reach * P.reach), blk = new Uint8Array(N), rhs = new Float64Array(N);
    const DIRS = [[1, 0, 1], [-1, 0, 2], [0, 1, 4], [0, -1, 8]];
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) { const a = k * n + i; for (const [di, dk, bit] of DIRS) { const i2 = i + di, k2 = k + dk; if (i2 < 0 || k2 < 0 || i2 >= n || k2 >= n) continue;
      const hit = hitSeg(X(i), X(k), X(i2), X(k2)); if (!hit) continue; blk[a] |= bit; const mx = X(i) + hit.t * di * d, mz = X(k) + hit.t * dk * d, [sx, sz] = stress(mx, mz); rhs[a] -= d * (sx * di + sz * dk); } }
    const Amul = (x, out) => { for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) { const a = k * n + i; let s = c0 * x[a]; const b = blk[a];
      if (i < n - 1 && !(b & 1)) s += x[a] - x[a + 1]; if (i > 0 && !(b & 2)) s += x[a] - x[a - 1]; if (k < n - 1 && !(b & 4)) s += x[a] - x[a + n]; if (k > 0 && !(b & 8)) s += x[a] - x[a - n]; out[a] = s; } };
    const u = new Float64Array(N), r = Float64Array.from(rhs), p = Float64Array.from(rhs), Ap = new Float64Array(N); let rr = r.reduce((a, v) => a + v * v, 0), r0 = rr, it = 0;
    for (; it < 6000 && rr > 1e-14 * r0; it++) { Amul(p, Ap); let pAp = 0; for (let a = 0; a < N; a++) pAp += p[a] * Ap[a]; const al = rr / pAp; let rn = 0; for (let a = 0; a < N; a++) { u[a] += al * p[a]; r[a] -= al * Ap[a]; rn += r[a] * r[a]; } const be = rn / rr; rr = rn; for (let a = 0; a < N; a++) p[a] = r[a] + be * p[a]; }

    // the skin, split exactly along every cut that runs through a triangle
    function Mesh(name, color) { const pos = [], key = new Map(), idx = []; return { name, color, pos, idx,
      at(k, x, y, z) { let v = key.get(k); if (v === undefined) { v = pos.length / 3; pos.push(x, y, z); key.set(k, v); } return v; },
      tri(a, b, c, up) { const pp = pos, ux = pp[3 * b] - pp[3 * a], uy = pp[3 * b + 1] - pp[3 * a + 1], uz = pp[3 * b + 2] - pp[3 * a + 2], vx = pp[3 * c] - pp[3 * a], vy = pp[3 * c + 1] - pp[3 * a + 1], vz = pp[3 * c + 2] - pp[3 * a + 2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; if (nx * nx + ny * ny + nz * nz < 1e-12) return; if (nx * up[0] + ny * up[1] + nz * up[2] < 0) idx.push(a, c, b); else idx.push(a, b, c); } }; }
    const SKIN = Mesh('skin', 0), WALL = Mesh('wall', 1), UP = [0, 1, 0];
    let wallLen = 0, wallArea = 0, tallest = 0;
    const node = (g) => ({ x: X(g % n), z: X((g / n) | 0), key: 'n' + g, g });
    function tri(ga, gb, gc) {
      const T = [ga, gb, gc].map(node), xs = T.map((v) => v.x), zs = T.map((v) => v.z), cand = new Set();
      for (const si of near(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs))) cand.add(SEG[si].c);
      // a cut takes part only if it runs right through the triangle (crosses two of its edges)
      const act = [...cand].filter((ci) => { let h = 0; for (let j = 0; j < 3; j++) { const A = T[j], B = T[(j + 1) % 3]; if (hitSeg(A.x, A.z, B.x, B.z, ci)) h++; } return h >= 2; });
      let polys = [{ v: T, e: [0, 1, 2].map((j) => ({ g: [T[j].g, T[(j + 1) % 3].g] })) }];
      for (const ci of act) { const next = [];
        for (const pg of polys) { const sg = pg.v.map((v) => v.on === ci ? 0 : sideOf(v.x, v.z, ci)); if (sg.every((s) => s >= 0) || sg.every((s) => s <= 0)) { next.push(pg); continue; }
          const A = { v: [], e: [] }, B = { v: [], e: [] }, m = pg.v.length; let cuts = [];
          for (let j = 0; j < m; j++) { const v = pg.v[j], w = pg.v[(j + 1) % m], ed = pg.e[j], into = sg[j] > 0 ? A : B; into.v.push(v); into.e.push(ed);
            if (sg[j] * sg[(j + 1) % m] < 0) { const hit = hitSeg(v.x, v.z, w.x, w.z, ci), t = hit ? hit.t : 0.5, x = v.x + t * (w.x - v.x), z = v.z + t * (w.z - v.z);
              const key = ed.g ? 'E' + Math.min(...ed.g) + '_' + Math.max(...ed.g) + 'c' + ci : 'J' + Math.min(ci, ed.c) + '_' + Math.max(ci, ed.c) + '@' + Math.round(x * 100) + ',' + Math.round(z * 100);
              const X_ = { x, z, key, on: ci, ge: ed.g || null }; cuts.push(X_); const other = into === A ? B : A; into.v.push(X_); into.e.push({ c: ci }); other.v.push(X_); other.e.push(ed); } }
          // close each half along the cut: the edge from the last crossing back is the cut itself
          for (const H of [A, B]) { const k = H.v.length; for (let j = 0; j < k; j++) { const a = H.v[j], b = H.v[(j + 1) % k]; if (a.on === ci && b.on === ci && H.e[j].g) H.e[j] = { c: ci }; } }
          if (A.v.length >= 3) next.push(A); if (B.v.length >= 3) next.push(B); }
        polys = next; }
      // heights: a node its own; a point on a grid edge from the edge's end on its own side; else the polygon's nodes
      const rise = (pg, v) => { const home = pg.v.filter((w) => w.g !== undefined); if (v.g !== undefined) return [u[v.g], 'n' + v.g];
        if (v.ge) { const e = home.find((w) => w.g === v.ge[0] || w.g === v.ge[1]); if (e) return [u[e.g], v.key + '|' + e.g]; }
        const src = home.length ? home : T; return [src.reduce((a, w) => a + u[w.g], 0) / src.length, v.key + '|m' + src.map((w) => w.g).join('.')]; };
      const lists = polys.map((pg) => pg.v.map((v) => { const [du, k] = rise(pg, v); return { v, h: S(v.x, v.z) + du, k }; }));
      lists.forEach((Lv) => { const ids = Lv.map((o) => SKIN.at(o.k, o.v.x, o.h, o.v.z)); for (let j = 1; j + 1 < ids.length; j++) SKIN.tri(ids[0], ids[j], ids[j + 1], UP); });
      // walls: an edge along a cut appears in the polygons on both its sides
      const seen = new Map(); polys.forEach((pg, pi) => { const k = pg.v.length; for (let j = 0; j < k; j++) { if (pg.e[j].c === undefined) continue; const a = lists[pi][j], b = lists[pi][(j + 1) % k], id = pg.e[j].c + ':' + [a.v.key, b.v.key].sort().join('~');
        if (!seen.has(id)) { seen.set(id, { a, b, pi }); continue; } const o = seen.get(id), A1 = o.a.v.key === a.v.key ? o.a : o.b, B1 = o.a.v.key === a.v.key ? o.b : o.a;
        // this side: a, b; the other side: A1 (same place as a), B1 (same place as b)
        const ja = a.h - A1.h, jb = b.h - B1.h, len = Math.hypot(b.v.x - a.v.x, b.v.z - a.v.z); if (Math.abs(ja) < 1e-3 && Math.abs(jb) < 1e-3) continue;
        wallLen += len; wallArea += len * (Math.abs(ja) + Math.abs(jb)) / 2; tallest = Math.max(tallest, Math.abs(ja), Math.abs(jb));
        const hi = ja + jb > 0 ? pi : o.pi, lo = hi === pi ? o.pi : pi, cl = polys[lo].v, cx = cl.reduce((s, w) => s + w.x, 0) / cl.length, cz = cl.reduce((s, w) => s + w.z, 0) / cl.length, mx = (a.v.x + b.v.x) / 2, mz = (a.v.z + b.v.z) / 2, face = [cx - mx, 0, cz - mz];
        const p0 = WALL.at('w' + a.k, a.v.x, a.h, a.v.z), p1 = WALL.at('w' + b.k, b.v.x, b.h, b.v.z), q0 = WALL.at('w' + A1.k, a.v.x, A1.h, a.v.z), q1 = WALL.at('w' + B1.k, b.v.x, B1.h, b.v.z);
        WALL.tri(p0, p1, q1, face); WALL.tri(p0, q1, q0, face); } });
    }
    for (let k = 0; k < n - 1; k++) for (let i = 0; i < n - 1; i++) { const v00 = k * n + i, v10 = v00 + 1, v01 = v00 + n, v11 = v01 + 1; tri(v00, v10, v11); tri(v00, v11, v01); }

    const GRASS = [0.56, 0.68, 0.40], STEEP = [0.42, 0.52, 0.30], ROCK = [0.43, 0.44, 0.48], cosWalk = Math.cos(P.walk * rad);
    const meshes = [SKIN, WALL].filter((M) => M.idx.length).map((M) => { const pos = Float32Array.from(M.pos), nv = pos.length / 3, nrm = new Float32Array(pos.length), idx = Uint32Array.from(M.idx);
      for (let t = 0; t < idx.length; t += 3) { const a = idx[t], b = idx[t + 1], c3 = idx[t + 2], ux = pos[3 * b] - pos[3 * a], uy = pos[3 * b + 1] - pos[3 * a + 1], uz = pos[3 * b + 2] - pos[3 * a + 2], vx = pos[3 * c3] - pos[3 * a], vy = pos[3 * c3 + 1] - pos[3 * a + 1], vz = pos[3 * c3 + 2] - pos[3 * a + 2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; for (const v of [a, b, c3]) { nrm[3 * v] += nx; nrm[3 * v + 1] += ny; nrm[3 * v + 2] += nz; } }
      const col = new Float32Array(pos.length); for (let v = 0; v < nv; v++) { const l = Math.hypot(nrm[3 * v], nrm[3 * v + 1], nrm[3 * v + 2]) || 1; nrm[3 * v] /= l; nrm[3 * v + 1] /= l; nrm[3 * v + 2] /= l;
        const cc = M.color ? ROCK : nrm[3 * v + 1] >= cosWalk ? GRASS : STEEP; col[3 * v] = cc[0]; col[3 * v + 1] = cc[1]; col[3 * v + 2] = cc[2]; }
      return { name: M.name, pos, nrm, col, idx }; });
    let ymin = 1e9, ymax = -1e9; for (const m of meshes) for (let i = 1; i < m.pos.length; i += 3) { ymin = Math.min(ymin, m.pos[i]); ymax = Math.max(ymax, m.pos[i]); }
    const mid = Math.floor(n / 2) * n + Math.floor(n / 2);
    const stat = { ms: Date.now() - t0, iters: it, tris: meshes.reduce((a, m) => a + m.idx.length / 3, 0), wallLength: Math.round(wallLen), meanHeight: +(wallArea / Math.max(1, wallLen)).toFixed(1), tallest: +tallest.toFixed(1), riseAtMiddle: +u[mid].toFixed(1), riseRange: [+Math.min(...u).toFixed(1), +Math.max(...u).toFixed(1)] };
    const at = (x, z) => { const i = Math.round((x + L) / d), k = Math.round((z + L) / d); return (i < 0 || k < 0 || i >= n || k >= n) ? NaN : u[k * n + i]; };
    return { meshes, ymin, ymax, stat, rise: at, rest: S, turn };
  }

  function scene(o) { const sp = typeof o.flesh2 === 'object' ? o.flesh2 : {}, R = Build(sp, o.seed || 1), L = (sp.L || DEF.L);
    return { meshes: R.meshes, noGround: true, stage: { xmin: -L, xmax: L, zmin: -L, zmax: L, Show: () => 0 }, span: 2 * L, ymin: R.ymin, ymax: R.ymax, look: [0, 0, 0],
      boulders: { L: [], worst: () => 0, passes: 0 }, terrain: R.stat }; }
  const api = { Build, scene, DEF };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Flesh2 = api;
})(typeof window !== 'undefined' ? window : globalThis);
