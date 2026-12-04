// SHEAR. The folds without a sheet, and without settling anything.
// (The fold layer grew a sheet of linked cells and let it settle for hundreds of rounds. Here there are no cells. The block
// of ground itself is moved, a few times over, and any place can be asked at once whether it has ended up in rock.)
//
//   THE BLOCK. Ground with a flat top at `H` and a front that leans back at `ang`. Rock behind and below, air in front.
//     Its brow is round (`brow`): a sharp one is drawn out by the shears into thin horns.
//   A SHEAR. All of space slides straight along ONE direction, each place by an amount that depends only on where it lies
//     ACROSS that direction (a couple of long waves, `wave` long across the cliff's section, `along` long along the
//     cliff). In and out by height (`z`); up and down by depth (`y`); along the cliff by height and depth (`x`).
//     One shear only makes the face jog in and out. It can never turn anything over.
//   SEVERAL, ONE AFTER ANOTHER (`order`). What the first pushed out, the next carries down or up; the one after pushes
//     that in or out again. That is where a top comes to stand over a recess, a mass to stand in front with a cleft
//     behind it, a mass to hang over a hollow. Nothing is placed: each is what the shears before it left, moved once more.
//   Because a place slides only along the direction its amount does not depend on, every shear can be undone exactly: to
//   ask about a place, slide it back through the shears, last first, and see where in the block it came from.
//   So nothing can pass through anything, no air is shut in, and nothing has to be built before the first question.
// The last `hill` of the depth is the hill itself and is not moved: no recess goes right through to the back. The
// up-and-down shears die away toward it (`fade`), so that the top is flat where the hill begins.
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const G = node ? require('./geology.js') : root.Geology;
  const { rng } = G, rad = Math.PI / 180, TAU = 2 * Math.PI;
  const DEF = { W: 6, H: 4.5, ang: 80, deep: 3.2, order: 'zyzy', amp: 1.1, wave: [3, 6], along: [6, 14], fade: 1.5, brow: 0.6, hill: 1 };

  function Build(spec, seed) { const P = Object.assign({}, DEF, spec || {}), q = rng(seed * 733 + 29), cot = Math.cos(P.ang * rad) / Math.sin(P.ang * rad), pick = (r) => r[0] + (r[1] - r[0]) * q();
    // the shears: each a direction (0 along the cliff, 1 up, 2 out) and two waves across it [across, along, phase, share]
    const ax = [], amp = [], wv = []; for (const ch of P.order) { const a = 'xyz'.indexOf(ch); if (a < 0) continue; ax.push(a); amp.push(P.amp * (0.7 + 0.6 * q()) / 1.5);
      for (let k = 0; k < 2; k++) wv.push(TAU / pick(P.wave), (q() < 0.5 ? -1 : 1) * TAU / pick(a === 0 ? P.wave : P.along), q() * TAU, k ? 0.5 : 1); }
    const n = ax.length;
    // where a place came from, measured against the block: below zero is rock (how far inside, roughly)
    const g = (x, y, z) => { for (let k = n - 1; k >= 0; k--) { const a = ax[k], c = a === 2 ? y : a === 1 ? z : y, s = a === 0 ? z : x, w = k * 8;
        let f = amp[k] * (wv[w + 3] * Math.sin(wv[w] * c + wv[w + 1] * s + wv[w + 2]) + wv[w + 7] * Math.sin(wv[w + 4] * c + wv[w + 5] * s + wv[w + 6]));
        if (a === 2) z -= f; else if (a === 1) { const t = Math.max(0, Math.min(1, (z + P.deep - P.hill) / P.fade)); y -= f * t * t * (3 - 2 * t); } else x -= f; }
      const fa = z + y * cot, fb = y - P.H, r = P.brow; return fa > -r && fb > -r ? Math.hypot(fa + r, fb + r) - r : Math.max(fa, fb); };
    const rock = (x, y, z) => { if (y < 0) return true; if (z < -P.deep + P.hill) return y <= P.H; return g(Math.max(-P.W, Math.min(P.W, x)), y, z) < 0; };
    // a place on the face near a point: down the slope of `g` until it is nought (near, not the very nearest)
    const near = (x, y, z) => { const h = 0.04; for (let it = 0; it < 8; it++) { const v = g(x, y, z); if (Math.abs(v) < 0.005) break; const dx = (g(x + h, y, z) - v) / h, dy = (g(x, y + h, z) - v) / h, dz = (g(x, y, z + h) - v) / h, m = dx * dx + dy * dy + dz * dz; if (m < 1e-9) break;
        const st = Math.max(-1, Math.min(1, v / Math.sqrt(m))) / Math.sqrt(m); x -= dx * st; y -= dy * st; z -= dz * st; } return [x, Math.max(0, y), z]; };
    // how high and how far out the rock reaches, and about how much face there is (looked for on a coarse grid)
    const hh = 0.3; let ymax = 0, zmax = -P.deep, faces = 0; for (let x = -P.W + hh / 2; x < P.W; x += hh) for (let y = hh / 2; y < P.H + 4; y += hh) { let was = true; for (let z = -P.deep + hh / 2; z < 7; z += hh) { const r = rock(x, y, z); if (r) { if (y + hh / 2 > ymax) ymax = y + hh / 2; if (z + hh / 2 > zmax) zmax = z + hh / 2; } if (r !== was) faces++; was = r; } }
    return { P, rock, near, g, ymax, zmax, field: true, stat: { shears: n, area: +(faces * hh * hh * 1.3).toFixed(1), top: +ymax.toFixed(2), out: +zmax.toFixed(2) } }; }

  const api = { Build };
  if (node) module.exports = api; else root.Shear = api;
})(typeof self !== 'undefined' ? self : this);
