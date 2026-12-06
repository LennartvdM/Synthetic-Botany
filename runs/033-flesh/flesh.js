// LAND AS FLESH UNDER TENSION. The land starts as a smooth skin of hills with forces already working under it. A cut
// across the skin releases them: one lip is pushed up, the other pulled down, and the cut face between is the wall.
//
//   THE SKIN: a height over the plan, the sum of two long waves (`relief` metres).
//   THE TENSION: a smooth field under the skin, also two long waves. Along a cut it says how far the two sides slip
//     past each other, and which way: where it is positive the side to the left of the cut rises, where negative the
//     right does. `throw` is the most it can slip; `mean` how much of the field is one sign (1: the same side rises
//     all along; 0: it changes sides wherever the field does).
//   THE CUT: one stroke in plan, a gentle arc (`bend` its radius) `len` metres long, crossing the land. The slip is
//     greatest at the middle of the stroke and runs to nothing at its ends, the way a cut opens most at its middle.
//   THE RELEASE: each side moves by half the slip at the cut, dying away into the tissue over `reach` metres. A short
//     reach moves only the lips: the risen side rolls up into the brow and the fallen side sags into the foot. A long
//     one moves the whole side as a block.
//
// Here the release is up and down only, so the two cut faces stay in one upright plane and the wall is the strip of
// it between the two brows. Drawn as three meshes (each side's skin, and the wall) with their own normals.
(function (root) {
  const TAU = 2 * Math.PI, rad = Math.PI / 180;
  const DEF = { L: 80, d: 1, base: 20, relief: 8, hills: [90, 150], tension: [70, 160], throw: 16, mean: 0.4, len: 130, bend: 110, turn: null, reach: 15, tip: 0.5, walk: 33 };
  const rng = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  function Build(spec, seed) {
    const P = Object.assign({}, DEF, spec || {}), q = rng(seed * 7919 + 17), L = P.L, d = P.d, n = Math.round(2 * L / d) + 1, t0 = Date.now();
    const wave = (r) => { const l = r[0] + (r[1] - r[0]) * q(), th = q() * TAU; return [TAU / l * Math.cos(th), TAU / l * Math.sin(th), q() * TAU]; };
    const two = (r) => { const a = wave(r), b = wave([r[0] / 2, r[1] / 2]); return (x, z) => 0.65 * Math.sin(a[0] * x + a[1] * z + a[2]) + 0.35 * Math.sin(b[0] * x + b[1] * z + b[2]); };
    const hill = two(P.hills), ten = two(P.tension), turn = (P.turn === null ? q() * 180 : P.turn) * rad;
    const S = (x, z) => P.base + P.relief * hill(x, z);
    // the stroke: an arc of radius `bend` through the middle of the land, its middle at the origin, running along `turn`
    const tx = Math.cos(turn), tz = Math.sin(turn), cx = -tz * P.bend, cz = tx * P.bend, hl = P.len / 2, a0 = Math.atan2(-cz, -cx);
    const phi = (x, z) => Math.hypot(x - cx, z - cz) - P.bend;                    // below 0: the side toward the arc's centre
    const along = (x, z) => { let a = Math.atan2(z - cz, x - cx) - a0; a = Math.atan2(Math.sin(a), Math.cos(a)); return a * P.bend; };
    const taper = (t) => { const u = t / hl; return Math.abs(u) >= 1 ? 0 : Math.pow(1 - u * u, P.tip); };
    const slip = (x, z) => { const t = along(x, z), a = a0 + t / P.bend, px = cx + P.bend * Math.cos(a), pz = cz + P.bend * Math.sin(a);
      return P.throw * taper(t) * (P.mean + (1 - P.mean) * ten(px, pz)) / 1; };
    const fall = (dd) => (P.reach === Infinity || P.reach <= 0) ? 1 : Math.exp(-dd / P.reach);
    // height of the skin on one side (s = +1 toward the arc's centre, -1 away) after the release
    const H = (x, z, s) => { const f = phi(x, z); return S(x, z) + s * 0.5 * slip(x, z) * fall(Math.abs(f)); };
    const side = (x, z) => phi(x, z) < 0 ? 1 : -1;

    const X = (i) => -L + i * d, F = new Float64Array(n * n); for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) { const f = phi(X(i), X(k)); F[k * n + i] = Math.abs(f) < 1e-9 ? 1e-9 : f; }
    const cross = (a, b) => { const fa = F[a], fb = F[b], t = fa / (fa - fb), xa = X(a % n), za = X((a / n) | 0), xb = X(b % n), zb = X((b / n) | 0); return [xa + t * (xb - xa), za + t * (zb - za)]; };
    function Mesh(name, color) { const pos = [], key = new Map(), idx = []; return { name, color, pos, idx,
      at(k, x, y, z) { let v = key.get(k); if (v === undefined) { v = pos.length / 3; pos.push(x, y, z); key.set(k, v); } return v; },
      tri(a, b, c, up) { const p = pos, ux = p[3 * b] - p[3 * a], uy = p[3 * b + 1] - p[3 * a + 1], uz = p[3 * b + 2] - p[3 * a + 2], vx = p[3 * c] - p[3 * a], vy = p[3 * c + 1] - p[3 * a + 1], vz = p[3 * c + 2] - p[3 * a + 2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; if (nx * nx + ny * ny + nz * nz < 1e-12) return; if (nx * up[0] + ny * up[1] + nz * up[2] < 0) idx.push(a, c, b); else idx.push(a, b, c); } }; }
    const INS = Mesh('inner', 0), OUTS = Mesh('outer', 0), WALL = Mesh('wall', 1), UP = [0, 1, 0];
    const vert = (M, s, g) => { if (typeof g === 'number') { const x = X(g % n), z = X((g / n) | 0); return M.at('v' + g, x, H(x, z, s), z); } const [a, b] = g, [x, z] = cross(a, b); return M.at('e' + Math.min(a, b) + '_' + Math.max(a, b), x, H(x, z, s), z); };
    let wallLen = 0, wallArea = 0, tallest = 0, flips = 0;
    function tri(a, b, c2) { const T = [a, b, c2], ins = T.map((v) => F[v] < 0);
      if (ins[0] === ins[1] && ins[1] === ins[2]) { const M = ins[0] ? INS : OUTS, s = ins[0] ? 1 : -1; M.tri(vert(M, s, a), vert(M, s, b), vert(M, s, c2), UP); return; }
      const pin = [], pout = [], ex = []; for (let j = 0; j < 3; j++) { const v = T[j], w = T[(j + 1) % 3]; (ins[j] ? pin : pout).push(v); if (ins[j] !== ins[(j + 1) % 3]) { const e = [v, w]; pin.push(e); pout.push(e); ex.push(e); } }
      for (const [M, poly, s] of [[INS, pin, 1], [OUTS, pout, -1]]) { const vs = poly.map((g) => vert(M, s, g)); for (let j = 1; j + 1 < vs.length; j++) M.tri(vs[0], vs[j], vs[j + 1], UP); }
      // the wall: the upright strip between the two brows, belonging to the higher side and facing the lower
      const [pa, pb] = ex.map((e) => cross(e[0], e[1])), ka = 'e' + Math.min(...ex[0]) + '_' + Math.max(...ex[0]), kb = 'e' + Math.min(...ex[1]) + '_' + Math.max(...ex[1]);
      const ia = H(pa[0], pa[1], 1), oa = H(pa[0], pa[1], -1), ib = H(pb[0], pb[1], 1), ob = H(pb[0], pb[1], -1), ja = ia - oa, jb = ib - ob;
      const len = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]); if (Math.abs(ja) < 1e-3 && Math.abs(jb) < 1e-3) return;
      wallLen += len; wallArea += len * (Math.abs(ja) + Math.abs(jb)) / 2; tallest = Math.max(tallest, Math.abs(ja), Math.abs(jb));
      const sg = Math.sign(ja + jb);
      const mx = (pa[0] + pb[0]) / 2, mz = (pa[1] + pb[1]) / 2, gx = phi(mx + 0.05, mz) - phi(mx - 0.05, mz), gz = phi(mx, mz + 0.05) - phi(mx, mz - 0.05), face = sg > 0 ? [gx, 0, gz] : [-gx, 0, -gz];
      const a0_ = WALL.at(ka + 'i', pa[0], ia, pa[1]), a1 = WALL.at(ka + 'o', pa[0], oa, pa[1]), b0 = WALL.at(kb + 'i', pb[0], ib, pb[1]), b1 = WALL.at(kb + 'o', pb[0], ob, pb[1]);
      WALL.tri(a0_, b0, b1, face); WALL.tri(a0_, b1, a1, face); }
    for (let k = 0; k < n - 1; k++) for (let i = 0; i < n - 1; i++) { const v00 = k * n + i, v10 = v00 + 1, v01 = v00 + n, v11 = v01 + 1; tri(v00, v10, v11); tri(v00, v11, v01); }

    const GRASS = [0.56, 0.68, 0.40], STEEP = [0.42, 0.52, 0.30], ROCK = [0.43, 0.44, 0.48], cosWalk = Math.cos(P.walk * rad);
    const meshes = [INS, OUTS, WALL].filter((M) => M.idx.length).map((M) => { const pos = Float32Array.from(M.pos), nv = pos.length / 3, nrm = new Float32Array(pos.length), idx = Uint32Array.from(M.idx);
      for (let t = 0; t < idx.length; t += 3) { const a = idx[t], b = idx[t + 1], c3 = idx[t + 2], ux = pos[3 * b] - pos[3 * a], uy = pos[3 * b + 1] - pos[3 * a + 1], uz = pos[3 * b + 2] - pos[3 * a + 2], vx = pos[3 * c3] - pos[3 * a], vy = pos[3 * c3 + 1] - pos[3 * a + 1], vz = pos[3 * c3 + 2] - pos[3 * a + 2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; for (const v of [a, b, c3]) { nrm[3 * v] += nx; nrm[3 * v + 1] += ny; nrm[3 * v + 2] += nz; } }
      const col = new Float32Array(pos.length); for (let v = 0; v < nv; v++) { const l = Math.hypot(nrm[3 * v], nrm[3 * v + 1], nrm[3 * v + 2]) || 1; nrm[3 * v] /= l; nrm[3 * v + 1] /= l; nrm[3 * v + 2] /= l;
        const cc = M.color ? ROCK : nrm[3 * v + 1] >= cosWalk ? GRASS : STEEP; col[3 * v] = cc[0]; col[3 * v + 1] = cc[1]; col[3 * v + 2] = cc[2]; }
      return { name: M.name, pos, nrm, col, idx }; });
    let ymin = 1e9, ymax = -1e9; for (const m of meshes) for (let i = 1; i < m.pos.length; i += 3) { ymin = Math.min(ymin, m.pos[i]); ymax = Math.max(ymax, m.pos[i]); }
    let fl = 0, ps = 0; for (let t = -hl + 0.5; t < hl; t += 0.5) { const a = a0 + t / P.bend, v = slip(cx + P.bend * Math.cos(a), cz + P.bend * Math.sin(a)), sg = Math.sign(v); if (ps && sg && sg !== ps) fl++; if (sg) ps = sg; } flips = fl;
    const stat = { ms: Date.now() - t0, tris: meshes.reduce((a, m) => a + m.idx.length / 3, 0), wallLength: Math.round(wallLen), meanHeight: +(wallArea / Math.max(1, wallLen)).toFixed(1), tallest: +tallest.toFixed(1), flips };
    // for sections: the stroke's middle and its normal there, the skin before and after
    const mid = { x: 0, z: 0, nx: -tz, nz: tx };
    return { meshes, ymin, ymax, stat, mid, rest: S, after: (x, z) => H(x, z, side(x, z)) };
  }

  function scene(o) { const sp = typeof o.flesh === 'object' ? o.flesh : {}, R = Build(sp, o.seed || 1), L = (sp.L || DEF.L);
    return { meshes: R.meshes, noGround: true, stage: { xmin: -L, xmax: L, zmin: -L, zmax: L, Show: () => 0 }, span: 2 * L, ymin: R.ymin, ymax: R.ymax, look: [0, 0, 0],
      boulders: { L: [], worst: () => 0, passes: 0 }, terrain: R.stat }; }
  const api = { Build, scene, DEF };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Flesh = api;
})(typeof window !== 'undefined' ? window : globalThis);
