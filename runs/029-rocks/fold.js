// FOLD. A cliff as ONE SURFACE that has more of itself than a flat face needs, and so has to fold.
// (The mass took rock away and looked at the holes. Here nothing is taken away. Depth is the surface going in and coming
// out again; an overhang, a cleft, a rock standing in front, are all the same thing: a fold.)
//
//   THE SHEET. The face and the top of a block of ground, as one sheet of linked cells: from the foot, up the leaning
//     front, over the brow and back across the top to the hill. Its four borders are held where they are. The brow is not.
//   PLATES. The sheet is laid out in plates (centres with long-tailed strengths, each taking the cells nearest it in the
//     grain's own measure). Inside a plate the sheet resists bending (`stiff`: a cell moves toward the middle of the cells
//     it is linked to, along the sheet's own normal); along the border between two plates it hardly does (`hinge`). So the borders are where it creases.
//   MORE. Every link grows, little by little, to `more` times its length. The borders do not move, so the sheet has
//     nowhere to put the extra but out of its own plane: it buckles, and then it folds.
//   SUBSTANCE. Behind the sheet is rock, in front of it air. Two parts of the sheet with ROCK between them keep `thick`
//     apart (a fold of rock has body). Two parts with AIR between them may close to `gap` cells (a crease shuts; less
//     than about 0.8 of a cell and one part of the sheet slips between the cells of another), or no nearer than `open`
//     if that is more: then a crease stays open, wide enough to get into.
//     Nothing passes through anything. The sheet cannot go below the ground or further into the hill than `deep`,
//     nor higher above the top than `roof` (where rock that is gone once held it down).
// A cell: holds its links to their length, resists bending, gives way to cells it is not linked to. Nothing else.
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const G = node ? require('./geology.js') : root.Geology;
  const { rng } = G, rad = Math.PI / 180;
  const DEF = { W: 6, H: 4.5, ang: 80, deep: 3.2, cell: 0.14, more: 1.3, moreUp: 1, moreAlong: 1, steps: 100, its: 10, rest: 150, thick: 0.7, gap: 0.8, plates: 46, alpha: 2, rmin: 0.5, rmax: 2.4, tall: 1.5, tilt: 10, stiff: 1, hinge: 0.03, shake: 0.04, open: 0, roof: 1e9, skip: 1 };

  function Build(spec, seed) { const P = Object.assign({}, DEF, spec || {}), th = P.ang * rad, s = Math.sin(th), c = Math.cos(th), Lf = P.H / s, zb = -P.H * c / s, Lt = Math.max(0.5, P.deep + zb), Lv = Lf + Lt;
    // where a place on the flat sheet (u along, v from the foot) lies to begin with: up the front, then back across the top
    const lay = (u, v) => v <= Lf ? [u, v * s, -v * c] : [u, P.H, zb - (v - Lf)];
    const nx = Math.round(2 * P.W / P.cell), ny = Math.round(Lv / (P.cell * 0.866)), du = 2 * P.W / nx, dv = Lv / ny, rows = [], U = [], V = [], pin = [];
    for (let j = 0; j <= ny; j++) { const row = [], odd = j & 1, us = []; if (odd) { us.push(-P.W); for (let i = 0; i < nx; i++) us.push(-P.W + (i + 0.5) * du); us.push(P.W); } else for (let i = 0; i <= nx; i++) us.push(-P.W + i * du);
      for (let i = 0; i < us.length; i++) { row.push(U.length); U.push(us[i]); V.push(j * dv); pin.push(j === 0 || j === ny || i === 0 || i === us.length - 1 ? 1 : 0); } rows.push(row); }
    const n = U.length, X = new Float64Array(n * 3); for (let i = 0; i < n; i++) { const p = lay(U[i], V[i]); X[i * 3] = p[0]; X[i * 3 + 1] = p[1]; X[i * 3 + 2] = p[2]; }
    const tris = [], li = [], lj = [], l0 = [], seen = new Map(), opp = new Map(), bi = [], bj = [], rd = (a, b) => Math.hypot(U[a] - U[b], V[a] - V[b]);
    const nbr = []; for (let i = 0; i < n; i++) nbr.push([]);
    const link = (a, b) => { const k = a < b ? a * n + b : b * n + a; if (!seen.has(k)) { seen.set(k, 1); li.push(a); lj.push(b); l0.push(rd(a, b)); nbr[a].push(b); nbr[b].push(a); } };
    const tri = (a, b, e) => { tris.push(a, b, e); link(a, b); link(b, e); link(e, a); for (const [u, v, w] of [[a, b, e], [b, e, a], [e, a, b]]) { const k = u < v ? u * n + v : v * n + u, o = opp.get(k); if (o === undefined) opp.set(k, w); else { bi.push(o); bj.push(w); } } };
    for (let j = 0; j < ny; j++) { const A = rows[j], B = rows[j + 1]; let a = 0, b = 0; while (a < A.length - 1 || b < B.length - 1) { if (a < A.length - 1 && (b === B.length - 1 || U[A[a + 1]] <= U[B[b + 1]])) { tri(A[a], A[a + 1], B[b]); a++; } else { tri(A[a], B[b + 1], B[b]); b++; } } }
    // PLATES
    const R = rng(seed * 577 + 11), ct = Math.cos(P.tilt * rad), st = Math.sin(P.tilt * rad), cen = [];
    for (let k = 0; k < P.plates; k++) cen.push({ u: -P.W + 2 * P.W * R(), v: Lv * R(), r: Math.min(P.rmax, P.rmin * Math.pow(1 - R(), -1 / P.alpha)) });
    const plate = new Int32Array(n); for (let i = 0; i < n; i++) { let best = 1e9, bk = 0; for (let k = 0; k < cen.length; k++) { const a = U[i] - cen[k].u, b = V[i] - cen[k].v, p = a * ct + b * st, q = (-a * st + b * ct) / P.tall, d = p * p + q * q - cen[k].r * cen[k].r; if (d < best) { best = d; bk = k; } } plate[i] = bk; }
    // a cell whose linked cells are all of its own plate is inside a plate, and stiff; a cell on a border is a hinge
    const kb = new Float64Array(n); for (let i = 0; i < n; i++) kb[i] = nbr[i].every((q) => plate[q] === plate[i]) ? P.stiff : P.hinge;
    // which way each plate first leans, so that the sheet knows which way is free (`shake`): along the sheet's own normal
    // (with no plates at all, `plates` 0, it is a few long waves across the whole sheet instead)
    { const lean = cen.map((_, k) => (rng(seed * 331 + k * 7 + 5)() * 2 - 1) * P.shake), Rn = rng(seed * 97 + 3), Rw = rng(seed * 211 + 17), wv = []; for (let k = 0; k < 5; k++) { const a = Rw() * Math.PI, l = 2 + 4 * Rw(); wv.push([Math.cos(a) * 2 * Math.PI / l, Math.sin(a) * 2 * Math.PI / l, Rw() * 6.283]); }
      for (let i = 0; i < n; i++) { if (pin[i]) continue; const d = (cen.length ? lean[plate[i]] : wv.reduce((o, w) => o + Math.sin(w[0] * U[i] + w[1] * V[i] + w[2]), 0) / 5 * P.shake * 2) + (Rn() * 2 - 1) * P.shake * 0.2, nrm = V[i] <= Lf ? [0, c, s] : [0, 1, 0]; X[i * 3 + 1] += nrm[1] * d; X[i * 3 + 2] += nrm[2] * d; } }
    // MORE: the links grow; after each little growth the sheet settles
    const nm = new Float64Array(n * 3), HS = 1 << 13, head = new Int32Array(HS), next = new Int32Array(n), key = (x, y, z) => ((Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) >>> 0) & (HS - 1);
    const gu = P.more * P.moreAlong, gv = P.more * P.moreUp, grown = (a, b, t) => { const x = (U[a] - U[b]) * (1 + (gu - 1) * t), y = (V[a] - V[b]) * (1 + (gv - 1) * t); return Math.sqrt(x * x + y * y); };
    const pull = (a, b, rest, k) => { const wa = pin[a] ? 0 : 1, wb = pin[b] ? 0 : 1, ws = wa + wb; if (!ws) return; const dx = X[b * 3] - X[a * 3], dy = X[b * 3 + 1] - X[a * 3 + 1], dz = X[b * 3 + 2] - X[a * 3 + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9, f = (d - rest) / d * k / ws;
      X[a * 3] += dx * f * wa; X[a * 3 + 1] += dy * f * wa; X[a * 3 + 2] += dz * f * wa; X[b * 3] -= dx * f * wb; X[b * 3 + 1] -= dy * f * wb; X[b * 3 + 2] -= dz * f * wb; };
    const normals = () => { nm.fill(0); for (let t = 0; t < tris.length; t += 3) { const a = tris[t] * 3, b = tris[t + 1] * 3, e = tris[t + 2] * 3, ux = X[b] - X[a], uy = X[b + 1] - X[a + 1], uz = X[b + 2] - X[a + 2], vx = X[e] - X[a], vy = X[e + 1] - X[a + 1], vz = X[e + 2] - X[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const q of [a, b, e]) { nm[q] += x; nm[q + 1] += y; nm[q + 2] += z; } }
      for (let i = 0; i < n; i++) { const l = Math.hypot(nm[i * 3], nm[i * 3 + 1], nm[i * 3 + 2]) || 1; nm[i * 3] /= l; nm[i * 3 + 1] /= l; nm[i * 3 + 2] /= l; } };
    let pushed = 0; const mv = new Float64Array(n * 3), cnt = new Int32Array(n); const apart = (t) => { const cs = P.thick; head.fill(-1); mv.fill(0); cnt.fill(0); for (let i = 0; i < n; i++) { const h = key(Math.floor(X[i * 3] / cs), Math.floor(X[i * 3 + 1] / cs), Math.floor(X[i * 3 + 2] / cs)); next[i] = head[h]; head[h] = i; }
      const T2 = P.thick * P.thick; for (let i = 0; i < n; i++) { const gx = Math.floor(X[i * 3] / cs), gy = Math.floor(X[i * 3 + 1] / cs), gz = Math.floor(X[i * 3 + 2] / cs);
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let e = -1; e <= 1; e++) for (let j = head[key(gx + a, gy + b, gz + e)]; j >= 0; j = next[j]) { if (j <= i) continue; const dx = X[j * 3] - X[i * 3], dy = X[j * 3 + 1] - X[i * 3 + 1], dz = X[j * 3 + 2] - X[i * 3 + 2], d2 = dx * dx + dy * dy + dz * dz; if (d2 >= T2 || d2 < 1e-14) continue;
          const r = grown(i, j, t), rock = dx * nm[i * 3] + dy * nm[i * 3 + 1] + dz * nm[i * 3 + 2] < 0 && dx * nm[j * 3] + dy * nm[j * 3 + 1] + dz * nm[j * 3 + 2] > 0, need = Math.min(rock ? P.thick : Math.max(P.gap * P.cell, P.open), 0.6 * r), d = Math.sqrt(d2); if (d >= need) continue;
          const wi = pin[i] ? 0 : 1, wj = pin[j] ? 0 : 1, ws = wi + wj; if (!ws) continue; const f = (need - d) / d / ws; pushed++; mv[i * 3] -= dx * f * wi; mv[i * 3 + 1] -= dy * f * wi; mv[i * 3 + 2] -= dz * f * wi; mv[j * 3] += dx * f * wj; mv[j * 3 + 1] += dy * f * wj; mv[j * 3 + 2] += dz * f * wj; cnt[i]++; cnt[j]++; } }
      for (let i = 0; i < n; i++) if (cnt[i]) { X[i * 3] += mv[i * 3] / cnt[i]; X[i * 3 + 1] += mv[i * 3 + 1] / cnt[i]; X[i * 3 + 2] += mv[i * 3 + 2] / cnt[i]; } };
    const settle = (t, its) => { for (let it = 0; it < its; it++) { for (let e = 0; e < li.length; e++) pull(li[e], lj[e], grown(li[e], lj[e], t), 1); normals(); for (let i = 0; i < n; i++) { if (pin[i]) continue; const N = nbr[i]; let cx = 0, cy = 0, cz = 0; for (const q of N) { cx += X[q * 3]; cy += X[q * 3 + 1]; cz += X[q * 3 + 2]; } const d = ((cx / N.length - X[i * 3]) * nm[i * 3] + (cy / N.length - X[i * 3 + 1]) * nm[i * 3 + 1] + (cz / N.length - X[i * 3 + 2]) * nm[i * 3 + 2]) * 0.6 * kb[i]; X[i * 3] += nm[i * 3] * d; X[i * 3 + 1] += nm[i * 3 + 1] * d; X[i * 3 + 2] += nm[i * 3 + 2] * d; }
      if (it % P.skip === 0) apart(t);
      for (let i = 0; i < n; i++) { if (pin[i]) continue; if (X[i * 3 + 1] < 0) X[i * 3 + 1] = 0; else if (X[i * 3 + 1] > P.H + P.roof) X[i * 3 + 1] = P.H + P.roof; if (X[i * 3 + 2] < -P.deep) X[i * 3 + 2] = -P.deep; if (X[i * 3] < -P.W) X[i * 3] = -P.W; else if (X[i * 3] > P.W) X[i * 3] = P.W; } } };
    for (let k = 1; k <= P.steps; k++) settle(k / P.steps, P.its); settle(1, P.rest);
    // measures (to look at beside the pictures, not to judge by)
    normals(); let strain = 0, worst = 0; for (let e = 0; e < li.length; e++) { const a = li[e] * 3, b = lj[e] * 3, d = Math.hypot(X[a] - X[b], X[a + 1] - X[b + 1], X[a + 2] - X[b + 2]), q = Math.abs(d / grown(li[e], lj[e], 1) - 1); strain += q; if (q > worst) worst = q; }
    let zmin = 1e9, zmax = -1e9, over = 0, area = 0; for (let i = 0; i < n; i++) { zmin = Math.min(zmin, X[i * 3 + 2]); zmax = Math.max(zmax, X[i * 3 + 2]); }
    for (let t = 0; t < tris.length; t += 3) { const a = tris[t] * 3, b = tris[t + 1] * 3, e = tris[t + 2] * 3, ux = X[b] - X[a], uy = X[b + 1] - X[a + 1], uz = X[b + 2] - X[a + 2], vx = X[e] - X[a], vy = X[e + 1] - X[a + 1], vz = X[e + 2] - X[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, A = Math.hypot(x, y, z) / 2; area += A; if (y < -0.2 * 2 * A) over += A; }
    // is this place rock? Looking straight out from it toward the open air: an odd number of crossings of the sheet.
    let ymax = -1e9; for (let i = 0; i < n; i++) ymax = Math.max(ymax, X[i * 3 + 1]);
    const gc = 0.4, gnx = Math.ceil(2 * P.W / gc), gny = Math.ceil((ymax + 0.1) / gc), grid = new Map(); for (let t = 0; t < tris.length; t += 3) { const a = tris[t] * 3, b = tris[t + 1] * 3, e = tris[t + 2] * 3, i0 = Math.max(0, Math.floor((Math.min(X[a], X[b], X[e]) + P.W) / gc)), i1 = Math.min(gnx - 1, Math.floor((Math.max(X[a], X[b], X[e]) + P.W) / gc)), j0 = Math.max(0, Math.floor(Math.min(X[a + 1], X[b + 1], X[e + 1]) / gc)), j1 = Math.min(gny - 1, Math.floor(Math.max(X[a + 1], X[b + 1], X[e + 1]) / gc));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * gnx + i; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(t); } }
    const rock = (x, y, z) => { if (y < 0) return true; if (z < -P.deep) return y <= P.H; x = Math.max(-P.W + 1e-6, Math.min(P.W - 1e-6, x)); const L = grid.get(Math.floor(y / gc) * gnx + Math.floor((x + P.W) / gc)); if (!L) return false; let c = 0;
      for (const t of L) { const a = tris[t] * 3, b = tris[t + 1] * 3, e = tris[t + 2] * 3, d = (X[b + 1] - X[e + 1]) * (X[a] - X[e]) + (X[e] - X[b]) * (X[a + 1] - X[e + 1]); if (Math.abs(d) < 1e-12) continue; const l1 = ((X[b + 1] - X[e + 1]) * (x - X[e]) + (X[e] - X[b]) * (y - X[e + 1])) / d, l2 = ((X[e + 1] - X[a + 1]) * (x - X[e]) + (X[a] - X[e]) * (y - X[e + 1])) / d, l3 = 1 - l1 - l2; if (l1 < 0 || l2 < 0 || l3 < 0) continue; if (l1 * X[a + 2] + l2 * X[b + 2] + l3 * X[e + 2] > z) c++; } return c % 2 === 1; };
    // the place on the sheet nearest to a point
    // (triangles are kept in a coarse grid by their middles and looked for in widening rings around the point; a ring
    // further off than the best found so far, with one ring to spare for the triangles' own size, ends the search)
    const ng = 0.6, nmap = new Map(), nkey = (a, b, e) => (a + 512) * 1048576 + (b + 512) * 1024 + (e + 512); for (let t = 0; t < tris.length; t += 3) { const a = tris[t] * 3, b = tris[t + 1] * 3, e = tris[t + 2] * 3, k = nkey(Math.floor((X[a] + X[b] + X[e]) / 3 / ng), Math.floor((X[a + 1] + X[b + 1] + X[e + 1]) / 3 / ng), Math.floor((X[a + 2] + X[b + 2] + X[e + 2]) / 3 / ng)); if (!nmap.has(k)) nmap.set(k, []); nmap.get(k).push(t); }
    const near = (x, y, z) => { let bd = 1e18, bp = [x, y, z]; const one = (t) => { const i = tris[t] * 3, j = tris[t + 1] * 3, k = tris[t + 2] * 3, ax = X[i], ay = X[i + 1], az = X[i + 2], abx = X[j] - ax, aby = X[j + 1] - ay, abz = X[j + 2] - az, acx = X[k] - ax, acy = X[k + 1] - ay, acz = X[k + 2] - az, apx = x - ax, apy = y - ay, apz = z - az;
        const d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz, d00 = abx * abx + aby * aby + abz * abz, d01 = abx * acx + aby * acy + abz * acz, d11 = acx * acx + acy * acy + acz * acz, den = d00 * d11 - d01 * d01; if (den < 1e-14) return;
        let v = (d11 * d1 - d01 * d2) / den, w = (d00 * d2 - d01 * d1) / den;
        if (v < 0 || w < 0 || v + w > 1) { let best = 1e18, bv = 0, bw = 0; const tryv = (vv, ww) => { const qx = abx * vv + acx * ww - apx, qy = aby * vv + acy * ww - apy, qz = abz * vv + acz * ww - apz, d = qx * qx + qy * qy + qz * qz; if (d < best) { best = d; bv = vv; bw = ww; } };
          tryv(Math.max(0, Math.min(1, d1 / d00)), 0); tryv(0, Math.max(0, Math.min(1, d2 / d11))); { const e = Math.max(0, Math.min(1, ((acx - abx) * (apx - abx) + (acy - aby) * (apy - aby) + (acz - abz) * (apz - abz)) / (d00 + d11 - 2 * d01))); tryv(1 - e, e); } v = bv; w = bw; }
        const px = ax + abx * v + acx * w, py = ay + aby * v + acy * w, pz = az + abz * v + acz * w, d = (px - x) * (px - x) + (py - y) * (py - y) + (pz - z) * (pz - z); if (d < bd) { bd = d; bp = [px, py, pz]; } };
      const gx = Math.floor(x / ng), gy = Math.floor(y / ng), gz = Math.floor(z / ng); for (let r = 0; r < 40; r++) { if (bd < 1e17 && Math.sqrt(bd) <= (r - 1) * ng) break;
        for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const edge = Math.abs(a) === r || Math.abs(b) === r; for (let e = -r; e <= r; e += edge ? 1 : Math.max(1, 2 * r)) { const L = nmap.get(nkey(gx + a, gy + b, gz + e)); if (L) for (const t of L) one(t); } } } return bp; };
    return { P, n, X, tris, plate, U, V, pin, Lf, Lv, zb, lay, rock, near, ymax, zmax, stat: { cells: n, plates: new Set(plate).size, strain: +(strain / li.length).toFixed(3), worstStrain: +worst.toFixed(2), z: [+zmin.toFixed(2), +zmax.toFixed(2)], area: +area.toFixed(1), facingDown: +(over / area).toFixed(3), pushed } }; }

  // one upright cut at x: the pieces of the surface it crosses, as [y, z, y, z] segments
  function cutAt(B, x) { const X = B.X, T = B.tris, out = []; for (let t = 0; t < T.length; t += 3) { const p = [T[t], T[t + 1], T[t + 2]].map((i) => [X[i * 3], X[i * 3 + 1], X[i * 3 + 2]]), q = []; for (let k = 0; k < 3; k++) { const a = p[k], b = p[(k + 1) % 3], da = a[0] - x, db = b[0] - x; if ((da < 0 && db >= 0) || (da >= 0 && db < 0)) { const f = da / (da - db); q.push(a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f); } } if (q.length === 4) out.push(q); } return out; }

  function scene(o) { const seed = o.seed || 1, B = Build(o.fold === true ? {} : o.fold, seed), P = B.P, X = B.X, T = B.tris, n = B.n;
    // each plate keeps its own smooth surface; where two plates meet the edge is sharp
    const tp = new Int32Array(T.length / 3), acc = new Map(), pos = [], nrm = [], col = [], idx = [], at = new Map(); let nv = 0;
    for (let t = 0; t < T.length; t += 3) { const a = B.plate[T[t]], b = B.plate[T[t + 1]], e = B.plate[T[t + 2]], k = a === b || a === e ? a : b === e ? b : a; tp[t / 3] = k;
      const i = T[t] * 3, j = T[t + 1] * 3, l = T[t + 2] * 3, ux = X[j] - X[i], uy = X[j + 1] - X[i + 1], uz = X[j + 2] - X[i + 2], vx = X[l] - X[i], vy = X[l + 1] - X[i + 1], vz = X[l + 2] - X[i + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      for (const v of [T[t], T[t + 1], T[t + 2]]) { const key = k * n + v; let m = acc.get(key); if (!m) acc.set(key, m = [0, 0, 0]); m[0] += nx; m[1] += ny; m[2] += nz; } }
    const tone = (k) => P.plates ? 0.82 + 0.36 * rng(seed * 743 + k * 13 + 3)() : 1;
    for (let t = 0; t < T.length; t += 3) { const k = tp[t / 3], v = tone(k); for (const c of [T[t], T[t + 1], T[t + 2]]) { const key = k * n + c; let q = at.get(key); if (q === undefined) { const m = acc.get(key), l = Math.hypot(m[0], m[1], m[2]) || 1; q = nv++; at.set(key, q); pos.push(X[c * 3], X[c * 3 + 1], X[c * 3 + 2]); nrm.push(m[0] / l, m[1] / l, m[2] / l); col.push(0.37 * v, 0.385 * v, 0.42 * v); } idx.push(q); } }
    const sheet = { pos: new Float32Array(pos), nrm: new Float32Array(nrm), idx: new Uint32Array(idx) };
    // the two cut ends of the block, flat and dark, so that the rock is not seen into from the side
    for (const sx of [-1, 1]) { const x = sx * P.W, line = []; for (let i = 0; i < n; i++) if (B.pin[i] && Math.abs(B.U[i] - x) < 1e-9) line.push(i); line.sort((a, b) => B.V[a] - B.V[b]); const v0 = nv; pos.push(x, 0, -P.deep); nrm.push(sx, 0, 0); col.push(0.2, 0.205, 0.22); nv++;
      for (const i of line) { pos.push(x, X[i * 3 + 1], X[i * 3 + 2]); nrm.push(sx, 0, 0); col.push(0.2, 0.205, 0.22); nv++; } for (let k = 1; k < line.length; k++) idx.push(v0, sx > 0 ? v0 + k + 1 : v0 + k, sx > 0 ? v0 + k : v0 + k + 1); }
    const meshes = [{ name: 'fold', pos: new Float32Array(pos), nrm: new Float32Array(nrm), col: new Float32Array(col), idx: new Uint32Array(idx) }];
    // BEHIND (`o.behind`): the same surface again, for the page to draw in red wherever it lies behind what is seen
    if (o.behind) meshes.push({ name: 'behind', behind: true, pos: sheet.pos, nrm: sheet.nrm, col: new Float32Array(sheet.pos.length).fill(1), idx: sheet.idx });
    const stage = { xmin: -P.W, xmax: P.W, zmin: -P.deep - 3, zmax: 3.5, Show: (x, z) => (z < -P.deep + 0.02 ? P.H : 0) };
    return { stage, fold: B, meshes, ymin: 0, ymax: P.H, look: [0, 0, -P.deep / 2 + 0.6], boulders: { L: { length: B.stat.plates }, worst: () => B.stat.worstStrain, passes: B.stat.pushed } }; }

  const api = { Build, scene, cutAt };
  if (node) module.exports = api; else root.Fold = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
