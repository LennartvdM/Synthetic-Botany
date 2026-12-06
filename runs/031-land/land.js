// LAND, AS SURFACES. Hills and walls as two kinds of surface with a clear line between them, not one field of clay.
//
//   THE HILLS are height surfaces over the plan: smooth, one height for each place. Each is the sum of two long waves.
//   A CURVE IN PLAN marks where the ground is decided twice: inside it the ground is the UPPER hill surface (or the lower,
//     wherever that rises higher), outside it the LOWER. The curve is one of a few exact shapes (`plan`): a straight edge,
//     a lobe standing out from an edge (convex), a bay going in (concave), a half moon (a disc with a disc taken out).
//   THE WALL stands on the curve: from the lower ground up to the ground inside, wherever that is higher. So its height
//     along the curve is the upper ground less the lower, and where the lower hill rises to meet the upper the wall comes
//     down to nothing and the hill rolls up onto the top. Nothing settles and nothing is carved: the wall is where the two
//     surfaces part, and it is drawn as its own surface.
//
//   `step` how far the upper surface stands over the lower, at the middle of the land; `lift` how far the lower hills
//   rise and fall, as a share of `step`; `swell` how far the upper surface rises and falls, as a share of `step`.
//
// What is drawn: the ground in three pieces cut exactly along the curve (outside, inside, and the wall), each with its own
// normals, so the crease at the wall's top and foot is sharp. Ground green, steeper ground darker, the wall grey.
(function (root) {
  const TAU = 2 * Math.PI, rad = Math.PI / 180;
  const DEF = { L: 80, d: 1, base: 20, step: 14, lift: 0, swell: 0.2, hills: [90, 150], plan: 'edge', turn: 20, walk: 33 };
  const rng = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  function Build(spec, seed) {
    const P = Object.assign({}, DEF, spec || {}), q = rng(seed * 7919 + 17), L = P.L, d = P.d, n = Math.round(2 * L / d) + 1, t0 = Date.now();
    const wave = (r) => { const l = r[0] + (r[1] - r[0]) * q(), th = q() * TAU; return [TAU / l * Math.cos(th), TAU / l * Math.sin(th), q() * TAU]; };
    const two = (r) => { const a = wave(r), b = wave([r[0] / 2, r[1] / 2]); return (x, z) => 0.65 * Math.sin(a[0] * x + a[1] * z + a[2]) + 0.35 * Math.sin(b[0] * x + b[1] * z + b[2]); };
    const lo = two(P.hills), hi = two(P.hills);
    const D = (x, z) => P.base + P.lift * P.step * lo(x, z), U = (x, z) => P.base + P.step + P.swell * P.step * hi(x, z);
    // the curve in plan, as a signed distance: below 0 inside. Turned by `turn` degrees; its stretch across the land is the same for all.
    const c = Math.cos(P.turn * rad), s = Math.sin(P.turn * rad), rot = (x, z) => [c * x + s * z, -s * x + c * z];
    const disc = (u, v, a, b, r) => Math.hypot(u - a, v - b) - r;
    const PL = {
      edge: (u, v) => v,
      lobe: (u, v) => Math.min(v + 25, disc(u, v, 0, 0, 40)),
      bay: (u, v) => Math.max(v - 25, -disc(u, v, 0, 30, 40)),
      moon: (u, v) => Math.max(disc(u, v, 0, 0, 55), -disc(u, v, 0, 28, 42)),
    };
    const shape = PL[P.plan] || PL.edge, phi = (x, z) => { const [u, v] = rot(x, z); return shape(u, v); };
    const inH = (x, z) => Math.max(U(x, z), D(x, z));

    // the grid's vertices, and where the curve crosses an edge between two of them (by straight interpolation of phi)
    const X = (i) => -L + i * d, F = new Float64Array(n * n); for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) { const f = phi(X(i), X(k)); F[k * n + i] = Math.abs(f) < 1e-9 ? 1e-9 : f; }
    const cross = (a, b) => { const fa = F[a], fb = F[b], t = fa / (fa - fb), xa = X(a % n), za = X((a / n) | 0), xb = X(b % n), zb = X((b / n) | 0); return [xa + t * (xb - xa), za + t * (zb - za)]; };
    function Mesh(name, color) { const pos = [], key = new Map(), idx = []; return { name, color, pos, idx,
      at(k, x, y, z) { let v = key.get(k); if (v === undefined) { v = pos.length / 3; pos.push(x, y, z); key.set(k, v); } return v; },
      tri(a, b, c, up) { const p = pos, ux = p[3 * b] - p[3 * a], uy = p[3 * b + 1] - p[3 * a + 1], uz = p[3 * b + 2] - p[3 * a + 2], vx = p[3 * c] - p[3 * a], vy = p[3 * c + 1] - p[3 * a + 1], vz = p[3 * c + 2] - p[3 * a + 2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; if (nx * nx + ny * ny + nz * nz < 1e-12) return; if (nx * up[0] + ny * up[1] + nz * up[2] < 0) idx.push(a, c, b); else idx.push(a, b, c); } }; }
    const OUT = Mesh('lower', 0), IN = Mesh('upper', 0), WALL = Mesh('wall', 1);
    const vert = (M, h, g) => { if (typeof g === 'number') { const x = X(g % n), z = X((g / n) | 0); return M.at('v' + g, x, h(x, z), z); } const [a, b] = g, [x, z] = cross(a, b); return M.at('e' + Math.min(a, b) + '_' + Math.max(a, b), x, h(x, z), z); };
    // one triangle of the grid: its part inside the curve to the upper mesh, its part outside to the lower, and where the curve crosses it a piece of wall
    let wallLen = 0, wallArea = 0, tallest = 0; const UP = [0, 1, 0];
    function tri(a, b, c2) { const T = [a, b, c2], ins = T.map((v) => F[v] < 0);
      if (ins[0] === ins[1] && ins[1] === ins[2]) { const M = ins[0] ? IN : OUT, h = ins[0] ? inH : D; M.tri(vert(M, h, a), vert(M, h, b), vert(M, h, c2), UP); return; }
      // walk round the triangle, collecting the inside polygon and the outside polygon, with the two crossings shared
      const pin = [], pout = [], ex = []; for (let j = 0; j < 3; j++) { const v = T[j], w = T[(j + 1) % 3]; (ins[j] ? pin : pout).push(v); if (ins[j] !== ins[(j + 1) % 3]) { const e = [v, w]; pin.push(e); pout.push(e); ex.push(e); } }
      for (const [M, poly, h] of [[IN, pin, inH], [OUT, pout, D]]) { const vs = poly.map((g) => vert(M, h, g)); for (let j = 1; j + 1 < vs.length; j++) M.tri(vs[0], vs[j], vs[j + 1], UP); }
      // the wall on the segment between the two crossings, facing outward (down the gradient of phi)
      const [pa, pb] = ex.map((e) => cross(e[0], e[1])), mx = (pa[0] + pb[0]) / 2, mz = (pa[1] + pb[1]) / 2, g = 0.05, gx = phi(mx + g, mz) - phi(mx - g, mz), gz = phi(mx, mz + g) - phi(mx, mz - g);
      const ka = 'e' + Math.min(...ex[0]) + '_' + Math.max(...ex[0]), kb = 'e' + Math.min(...ex[1]) + '_' + Math.max(...ex[1]);
      const ha = [D(pa[0], pa[1]), inH(pa[0], pa[1])], hb = [D(pb[0], pb[1]), inH(pb[0], pb[1])];
      const len = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]); wallLen += len; wallArea += len * ((ha[1] - ha[0]) + (hb[1] - hb[0])) / 2; tallest = Math.max(tallest, ha[1] - ha[0], hb[1] - hb[0]);
      if (ha[1] - ha[0] < 1e-3 && hb[1] - hb[0] < 1e-3) return;
      const a0 = WALL.at(ka + 'b', pa[0], ha[0], pa[1]), a1 = WALL.at(ka + 't', pa[0], ha[1], pa[1]), b0 = WALL.at(kb + 'b', pb[0], hb[0], pb[1]), b1 = WALL.at(kb + 't', pb[0], hb[1], pb[1]), out = [gx, 0, gz];
      WALL.tri(a0, b0, b1, out); WALL.tri(a0, b1, a1, out); }
    for (let k = 0; k < n - 1; k++) for (let i = 0; i < n - 1; i++) { const v00 = k * n + i, v10 = v00 + 1, v01 = v00 + n, v11 = v01 + 1; tri(v00, v10, v11); tri(v00, v11, v01); }

    // normals by mesh (so the creases at the wall stay sharp), colour by what a face is
    const GRASS = [0.56, 0.68, 0.40], STEEP = [0.42, 0.52, 0.30], ROCK = [0.43, 0.44, 0.48], cosWalk = Math.cos(P.walk * rad);
    const meshes = [OUT, IN, WALL].map((M) => { const pos = Float32Array.from(M.pos), nv = pos.length / 3, nrm = new Float32Array(pos.length), idx = Uint32Array.from(M.idx);
      for (let t = 0; t < idx.length; t += 3) { const [a, b, c3] = [idx[t], idx[t + 1], idx[t + 2]], ux = pos[3 * b] - pos[3 * a], uy = pos[3 * b + 1] - pos[3 * a + 1], uz = pos[3 * b + 2] - pos[3 * a + 2], vx = pos[3 * c3] - pos[3 * a], vy = pos[3 * c3 + 1] - pos[3 * a + 1], vz = pos[3 * c3 + 2] - pos[3 * a + 2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; for (const v of [a, b, c3]) { nrm[3 * v] += nx; nrm[3 * v + 1] += ny; nrm[3 * v + 2] += nz; } }
      const col = new Float32Array(pos.length); for (let v = 0; v < nv; v++) { const l = Math.hypot(nrm[3 * v], nrm[3 * v + 1], nrm[3 * v + 2]) || 1; nrm[3 * v] /= l; nrm[3 * v + 1] /= l; nrm[3 * v + 2] /= l;
        const cc = M.color ? ROCK : nrm[3 * v + 1] >= cosWalk ? GRASS : STEEP; col[3 * v] = cc[0]; col[3 * v + 1] = cc[1]; col[3 * v + 2] = cc[2]; }
      return { name: M.name, pos, nrm, col, idx }; });
    let ymin = 1e9, ymax = -1e9; for (const m of meshes) for (let i = 1; i < m.pos.length; i += 3) { ymin = Math.min(ymin, m.pos[i]); ymax = Math.max(ymax, m.pos[i]); }
    const stat = { ms: Date.now() - t0, tris: meshes.reduce((a, m) => a + m.idx.length / 3, 0), wallLength: Math.round(wallLen), wallArea: Math.round(wallArea), meanHeight: +(wallArea / Math.max(1, wallLen)).toFixed(1), tallest: +tallest.toFixed(1) };
    return { meshes, ymin, ymax, stat };
  }

  function scene(o) { const sp = typeof o.land === 'object' ? o.land : {}, R = Build(sp, o.seed || 1), L = (sp.L || DEF.L);
    return { meshes: R.meshes, noGround: true, stage: { xmin: -L, xmax: L, zmin: -L, zmax: L, Show: () => 0 }, span: 2 * L, ymin: R.ymin, ymax: R.ymax, look: [0, 0, 0],
      boulders: { L: [], worst: () => 0, passes: 0 }, terrain: R.stat }; }
  const api = { Build, scene, DEF };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Land = api;
})(typeof window !== 'undefined' ? window : globalThis);
