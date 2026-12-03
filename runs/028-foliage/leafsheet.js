// ONE SHEET OF LEAVES, and the material that wears it.
//
// The sheet tiles, and it is laid over every surface at ONE SIZE IN THE WORLD: a surface's texture
// coordinates are distances along it, divided by `tile`. So a leaf is the same size on a large shape and a
// small one because nothing about the shape enters into it. There are no cells to choose between and nothing
// that has to agree with anything else.
//
// A leaf also carries a RANK, in the sheet's alpha: a number between about a half and one, the same over the
// whole of that leaf. In the middle of a surface every leaf is drawn. Toward the surface's rim (a number the
// geometry gives each vertex, 0 at the rim rising to 1 a leaf or so in) the bar is raised, and leaves drop
// out one at a time, lowest rank first. So the edge of every shape is ragged at the scale of a leaf, whatever
// the scale of the shape.
(function () {
  'use strict';
  const T = THREE;

  function sheet(S) {
    const N = S.px, mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
    const col = mk(), rank = mk(), x = col.getContext('2d'), k = rank.getContext('2d');
    let seed = 4242; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    // a lobed leaf from the origin along +x: `lobes` a side, cut `notch` of the way to the rib
    const leaf = (c, ll, lw, bend) => { const n = 34, bb = (bend || 0) * ll, prof = (t) => Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.45 + 0.85 * (1 - S.blunt));
      const half = (t) => lw * prof(t) * (1 - S.notch * (1 - Math.abs(((S.lobes * t) % 1) * 2 - 1)));
      c.beginPath(); c.moveTo(0, 0);
      for (let i = 1; i <= n; i++) c.lineTo(ll * i / n, -half(i / n) + bb * (i / n) * (i / n));
      for (let i = n - 1; i >= 0; i--) c.lineTo(ll * i / n, half(i / n) + bb * (i / n) * (i / n));
      c.closePath(); c.fill(); };
    x.fillStyle = 'rgb(118,140,146)'; x.fillRect(0, 0, N, N);   // what shows between texels at a leaf's edge
    // `tuft`: each place carries a clump of this many long thin needles fanned over `fan`, not one leaf; that is
    // what makes foliage shaggy, and why fewer places are needed for the same cover
    const tuft = Math.max(1, S.tuft || 1), ll0 = S.leaf / S.tile * N, count = Math.round(S.cover * N * N / (1.04 * ll0 * ll0 * S.broad) / (tuft > 1 ? 0.45 * tuft : 1));
    for (let i = 0; i < count; i++) {
      // `comb`: leaves set along one axis of the sheet, each half of it pointing its own way off the middle, like
      // the two ranks off a frond's rib; the angle off the axis is `comb`. (0: any way at all.)
      const px = rnd() * N, py = rnd() * N, side = px < N / 2 ? -1 : 1, an = S.comb ? -Math.PI / 2 + side * (Math.PI / 2 - S.comb) + 0.25 * (rnd() - 0.5) : rnd() * Math.PI * 2, ll = ll0 * (0.8 + 0.4 * rnd()), lw = ll * S.broad * (0.82 + 0.36 * rnd());
      const t = Math.round(104 + 50 * i / count + 36 * rnd()), rk = Math.round(255 * (0.46 + 0.54 * rnd()));   // those drawn first lie under, and are darker
      x.fillStyle = 'rgb(' + (t - 22) + ',' + t + ',' + (t + 6) + ')'; k.fillStyle = 'rgb(' + rk + ',' + rk + ',' + rk + ')';
      // a tuft's needles are chosen once, before the copies across the sheet's edges, or the copies differ and it
      // does not tile. Each needle darkest at its root and lightest at its tip, and curved a little.
      const nd = tuft > 1 ? Array.from({ length: tuft }, (_, q) => ({ a: an + (S.fan || 0.6) * ((q + 0.5) / tuft - 0.5) * 2 + 0.2 * (rnd() - 0.5), l: ll * (0.55 + 0.7 * rnd()), w: lw * (0.75 + 0.5 * rnd()), b: (S.bend || 0) * (2 * rnd() - 0.6), d: Math.round(30 * rnd()) })) : null;
      for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) {   // drawn across the sheet's edges, so it tiles
        if (px + ox < -ll || px + ox > N + ll || py + oy < -ll || py + oy > N + ll) continue;
        if (nd) for (const q of nd) { x.save(); x.translate(px + ox, py + oy); x.rotate(q.a); const g = x.createLinearGradient(0, 0, q.l, 0), lo = t - (S.root || 0) - q.d, hi = t + 0.4 * (S.root || 0);
            g.addColorStop(0, 'rgb(' + (lo - 22) + ',' + lo + ',' + (lo + 6) + ')'); g.addColorStop(1, 'rgb(' + (hi - 22) + ',' + hi + ',' + (hi + 6) + ')'); x.fillStyle = g; leaf(x, q.l, q.w, q.b); x.restore();
            k.save(); k.translate(px + ox, py + oy); k.rotate(q.a); leaf(k, q.l, q.w, q.b); k.restore(); }
        else for (const c of [x, k]) { c.save(); c.translate(px + ox, py + oy); c.rotate(an); leaf(c, ll, lw); c.restore(); }
      }
    }
    const a = x.getImageData(0, 0, N, N).data, b = k.getImageData(0, 0, N, N).data, d = new Uint8Array(N * N * 4);
    for (let i = 0; i < N * N * 4; i += 4) { d[i] = a[i]; d[i + 1] = a[i + 1]; d[i + 2] = a[i + 2]; d[i + 3] = b[i]; }
    const tex = new T.DataTexture(d, N, N, T.RGBAFormat);
    tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.encoding = T.sRGBEncoding; tex.anisotropy = 8;
    tex.generateMipmaps = true; tex.minFilter = T.LinearMipmapLinearFilter; tex.magFilter = T.LinearFilter; tex.needsUpdate = true;
    return tex;
  }

  // THE CLOCK. A tree that has grown, arriving: each piece of foliage carries when it is due (`birth`), what
  // it swings from (`pivot`) and about (`axis`), and one clock sweeps a front through them. The wood is on
  // the same front, revealed rather than swung.
  const U = { uT: { value: 9 }, uWin: { value: 0.26 }, uSwing: { value: 2.3 }, uOver: { value: 1.35 } };
  const PRE = `
    attribute float birth; attribute vec3 pivot; attribute vec3 axis; attribute float rim; varying float vRim;
    uniform float uT; uniform float uWin; uniform float uSwing; uniform float uOver;
    float unfP; vec3 unfA; float unfAng; float unfE;
    void unfInit() {
      unfP = clamp((uT - birth) / max(1e-4, uWin), 0.0, 1.0);
      float q = unfP - 1.0, c1 = 1.70158 * uOver, c3 = c1 + 1.0;
      unfE = 1.0 + c3 * q * q * q + c1 * q * q;
      unfA = normalize(axis + vec3(1e-5, 1e-5, 1e-5)); unfAng = (1.0 - unfP) * uSwing;
    }
    vec3 unfRot(vec3 v) { float c = cos(unfAng), sn = sin(unfAng); return v * c + cross(unfA, v) * sn + unfA * dot(unfA, v) * (1.0 - c); }`;
  // a material that swings open on the clock and whose rim is eaten leaf by leaf
  function wear(m, key) {
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>' + PRE)
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n  unfInit();\n  objectNormal = unfRot(objectNormal);')
        .replace('#include <begin_vertex>', 'unfInit();\n  vRim = rim;\n  vec3 transformed = pivot + unfRot(position - pivot) * unfE;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vRim;')
        .replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.a *= mix(0.40, 1.0, smoothstep(0.0, 1.0, vRim));')
        // (a piece marked with rim 2 is lit the same from both faces: the renderer turns a back face's normal round, which on an upright sheet seen from behind lights it as if it faced away; this turns it back)
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n  #ifdef DOUBLE_SIDED\n  if (vRim > 1.5) normal *= faceDirection;\n  #endif');
    };
    m.customProgramCacheKey = () => key;
    return m;
  }
  function reveal(m) {
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uT = U.uT;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\n  attribute float birth;\n  varying float vBirth;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vBirth = birth;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\n  uniform float uT;\n  varying float vBirth;')
        .replace('#include <clipping_planes_fragment>', 'if (vBirth > uT) discard;\n  #include <clipping_planes_fragment>');
    };
    m.customProgramCacheKey = () => 'reveal';
    return m;
  }

  // `S` is the canopy's own `sheet` settings, so the size a leaf is drawn at and the size the geometry
  // assumes are one number, read from one place.
  // PAINTED BRANCHES. Eight whole branch sprays, each in a cell twice as tall as wide, base at the cell's foot and
  // tip at its top: a rib, side branchlets alternating off it and shortening toward the tip, and on every one
  // of them needles in pairs leaning forward, with a terminal tuft. Painted in two passes, a dark one a little
  // offset underneath (the depth inside a spray) and a lit one over it, each needle dark at its root and light
  // at its tip. The outline in the alpha is the needles' own, so a card that wears one is shaggy at its edge
  // whatever its geometry. This is what a painted forest's cards are; it is not tiled and not one world size.
  function sprays(S) {
    const W = 512, Hc = 1024, c = document.createElement('canvas'), a = document.createElement('canvas'); c.width = a.width = 4 * W; c.height = a.height = 2 * Hc;
    const x = c.getContext('2d'), k = a.getContext('2d');
    let seed = 777; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    x.fillStyle = 'rgb(90,108,114)'; x.fillRect(0, 0, c.width, c.height); k.fillStyle = '#000'; k.fillRect(0, 0, a.width, a.height);
    const needle = (px, py, ang, len, wid, lo, hi, dx, dy, bend) => { for (const [cx, alpha] of [[x, false], [k, true]]) {
      cx.save(); cx.translate(px + dx, py + dy); cx.rotate(ang);
      if (alpha) cx.fillStyle = '#fff'; else { const g = cx.createLinearGradient(0, 0, len, 0); g.addColorStop(0, 'rgb(' + (lo - 20) + ',' + lo + ',' + (lo + 6) + ')'); g.addColorStop(1, 'rgb(' + (hi - 20) + ',' + hi + ',' + (hi + 6) + ')'); cx.fillStyle = g; }
      cx.beginPath(); cx.moveTo(0, -wid / 2); cx.quadraticCurveTo(len * 0.55, -wid / 2 + bend * len, len, bend * len * 1.6); cx.quadraticCurveTo(len * 0.55, wid / 2 + bend * len, 0, wid / 2); cx.closePath(); cx.fill(); cx.restore(); } };
    // a twig: from p0 heading d, `L` long, curving by `cv` over its length; returns its point and heading at t
    const path = (p0, d, L, cv) => (t) => { const a = d + cv * t; let x0 = p0[0], y0 = p0[1]; const n = 8; for (let i = 0; i < n; i++) { const aa = d + cv * (t * (i + 0.5) / n); x0 += Math.cos(aa) * L * t / n; y0 += Math.sin(aa) * L * t / n; } return [x0, y0, a]; };
    for (let ci = 0; ci < 8; ci++) {
      const ox = (ci % 4) * W, oy = Math.floor(ci / 4) * Hc, bx = ox + W / 2, by = oy + Hc - 20, top = oy + 40, sway = (rnd() - 0.5) * 60;
      const twigs = [{ f: path([bx, by], -Math.PI / 2, by - top, sway / (by - top) * 0.8), L: by - top, o: 0 }];
      // branchlets off the rib, alternating, shortening toward the tip, curving back toward it; and twigs off each
      const nB = 14 + Math.floor(rnd() * 5), spread = (S.spread || 0.5) * (ci % 2 ? 1.25 : 0.95);   // (odd cells are wider sprays)
      for (let b = 0; b < nB; b++) { const sp = 0.05 + 0.88 * (b + 0.35 * rnd()) / nB, sd = b % 2 ? 1 : -1, at = twigs[0].f(sp), L = W * spread * (1 - 0.7 * sp) * (0.8 + 0.4 * rnd());
        const f = path([at[0], at[1]], at[2] + sd * (0.95 + 0.3 * rnd()), L, -sd * (0.45 + 0.3 * rnd())); twigs.push({ f, L, o: 1 });
        const nT = 3 + Math.floor(L / 40);
        for (let q = 0; q < nT; q++) { const tq = 0.2 + 0.7 * (q + 0.4 * rnd()) / nT, sq = q % 2 ? 1 : -1, p1 = f(tq), Lq = L * 0.42 * (1 - 0.5 * tq) * (0.75 + 0.5 * rnd());
          twigs.push({ f: path([p1[0], p1[1]], p1[2] + sq * (0.7 + 0.3 * rnd()), Lq, -sq * 0.35), L: Lq, o: 2 }); } }
      // needles along every twig, in three passes: a dark core under everything, the mid tone, and light tips on
      // the outer parts only, so a spray is dark inside and lit at its edge
      const NL = S.needle || 64, NW = S.width || 7, step = S.step || 7;
      for (const pass of [0, 1, 2]) for (const tw of twigs) { const nS = Math.max(3, Math.round(tw.L / step));
        for (let q = 0; q <= nS; q++) { const t = q / nS, pt = tw.f(t), out = (tw.o === 0 ? 0.2 : 0.35 + 0.65 * t), len = NL * (tw.o === 2 ? 0.75 : 1) * (0.7 + 0.5 * rnd()) * (1 - 0.3 * t);
          if (pass === 2 && rnd() > 0.65 * out) continue;
          for (const sd of [-1, 1]) { const ang = pt[2] + sd * (S.sweep || 0.4) * (0.7 + 0.6 * rnd()) + 0.08 * (rnd() - 0.5), bend = 0.1 * sd + 0.04 * (rnd() - 0.5);
            if (pass === 0) needle(pt[0], pt[1], ang, len * 1.15, NW * 1.5, 22, 48, 4, 7, bend);
            else if (pass === 1) needle(pt[0], pt[1], ang, len, NW, 55, 110 + 40 * out, 0, 0, bend);
            else needle(pt[0], pt[1], ang, len * 0.85, NW * 0.75, 105, 185 + 40 * out, -1, -2, bend); } }
        if (pass > 0) { const e = tw.f(1); for (let q = 0; q < 3; q++) needle(e[0], e[1], e[2] + (q - 1) * 0.22, NL * 0.7 * (0.8 + 0.4 * rnd()), NW, pass === 1 ? 70 : 120, pass === 1 ? 150 : 215, 0, 0, 0.06); } }
    }
    // the alpha into the colour canvas's own alpha, so one texture carries both
    const ci2 = x.getImageData(0, 0, c.width, c.height), ai = k.getImageData(0, 0, a.width, a.height).data;
    for (let i = 0; i < ci2.data.length; i += 4) ci2.data[i + 3] = ai[i];
    x.putImageData(ci2, 0, 0);
    const tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; tex.anisotropy = 8; tex.premultiplyAlpha = false; return tex;
  }

  // SHINGLES. Sixteen square paintings of a hanging spray seen flat: from one point at the top, a fan of serrated,
  // finger-like points hangs down and out, the middle ones longest, each dark at its root and lighter to its
  // point, the outer ones drawn first so the middle lies over them. No midrib: the fan IS the shape. A card that
  // wears one hangs from the trunk like a scale, and many overlap tier over tier.
  function shingles(S) {
    const GN = 5, C = 410, c = document.createElement('canvas'), a = document.createElement('canvas'); c.width = a.width = c.height = a.height = GN * C;
    const x = c.getContext('2d'), k = a.getContext('2d');
    let seed = 991; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    // the background under the cut-out is the leaflets' own middle tone: it is what filtering blends into every edge,
    // and dark here put a burnt rim on every leaflet seen from any distance
    x.fillStyle = 'rgb(84,104,110)'; x.fillRect(0, 0, c.width, c.height); k.fillStyle = '#000'; k.fillRect(0, 0, a.width, a.height);
    // one finger: from (0,0) straight down `len`, `w0` wide at its root, cut into teeth along both edges
    const finger = (cx, ang, len, w0, lo, hi, teeth, dx, dy) => { const n = 4 * teeth, pts = [];
      for (let i = 0; i <= n; i++) { const t = i / n, tooth = (i % 4 === 1 ? 1 : i % 4 === 3 ? 0.35 : 0.65); pts.push([-w0 * (1 - t) * (0.55 + 0.45 * tooth), len * t + (i % 4 === 1 ? 0.02 * len : 0)]); }
      const back = pts.map((p, i) => [-p[0] * (0.95 + 0.1 * ((i * 7) % 3) / 2), p[1] + (i % 4 === 3 ? 0.015 * len : 0)]).reverse();
      for (const [ctx, alpha] of [[x, false], [k, true]]) { ctx.save(); ctx.translate(cx[0] + dx, cx[1] + dy); ctx.rotate(ang);
        if (alpha) ctx.fillStyle = '#fff'; else { const g = ctx.createLinearGradient(0, 0, 0, len); g.addColorStop(0, 'rgb(' + (lo - 20) + ',' + lo + ',' + (lo + 6) + ')'); g.addColorStop(1, 'rgb(' + (hi - 20) + ',' + hi + ',' + (hi + 6) + ')'); ctx.fillStyle = g; }
        ctx.beginPath(); ctx.moveTo(0, 0); for (const p of pts) ctx.lineTo(p[0], p[1]); for (const p of back) ctx.lineTo(p[0], p[1]); ctx.closePath(); ctx.fill(); ctx.restore(); } };
    // COARSE, NOT SMOOTH. A finger is not one shape but a run of small lobed leaflets down both its sides and one at
    // its tip, each its own value, over a dark under-layer: so a shingle is rough inside and ragged at every edge.
    const lobed = (ctx, px, py, ang, ll, lw, fill) => { const n = 22, L = 3, N = 0.5;
      const half = (t) => lw * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 0.7) * (1 - N * (1 - Math.abs(((L * t) % 1) * 2 - 1)));
      ctx.save(); ctx.translate(px, py); ctx.rotate(ang); ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(0, 0);
      for (let i = 1; i <= n; i++) ctx.lineTo(ll * i / n, -half(i / n)); for (let i = n - 1; i >= 0; i--) ctx.lineTo(ll * i / n, half(i / n));
      ctx.closePath(); ctx.fill(); ctx.restore(); };
    const leafAt = (px, py, ang, ll, lw, v) => { lobed(x, px, py, ang, ll, lw, 'rgb(' + (v - 20) + ',' + v + ',' + (v + 6) + ')'); lobed(k, px, py, ang, ll, lw, '#fff'); };
    // A SHINGLE IS A BRANCHING TWIG, with the foliage hanging off it. From a short rib at the top, limbs run out
    // nearly level and droop, the middle carries on down, and each forks again, two or three times. Leaflets are
    // hung along every twig, pointing mostly down, longest toward the twigs' ends, so the foliage is a set of
    // ragged lobes following the branches, with gaps between them and points dripping from their lower edges.
    // The twigs themselves are drawn first, dark, and show through the gaps.
    // NOT ONE RECIPE. Each of the 25 draws its own build: how many limbs (two to five) and how far they splay, one
    // side longer than the other, how far it droops, how deep it forks, how coarse its leaflets are and how thickly
    // they hang, and each limb its own value a little, so its lobes read as a tuft apart from its neighbours'.
    // Then the whole is fitted into its cell from the top, leaflets and all, so no limb is cut off straight.
    for (let ci = 0; ci < GN * GN; ci++) {
      const ox = (ci % GN) * C, oy = Math.floor(ci / GN) * C, segs = [];
      const droop = (S.needles ? 0.045 : S.droop || 0.12) * (0.5 + 1.2 * rnd()), depthMax = rnd() < (S.needles ? 0.6 : 0.35) ? 2 : (S.depth || 3), grain = 0.75 + 0.6 * rnd(), slim = 0.24 + 0.18 * rnd(), sparse = 0.05 + 0.3 * rnd() * rnd(), lean = 0.7 + 0.6 * rnd();
      let limbNo = 0;
      const grow = (p, ang, L, depth, limb) => { const n = 8, st = L / n; let a = ang, q = p.slice();
        for (let i = 0; i < n; i++) { a += (Math.PI / 2 - a) * droop + 0.16 * (rnd() - 0.5);
          const q2 = [q[0] + Math.cos(a) * st, q[1] + Math.sin(a) * st]; segs.push({ a: q, b: q2, ang: a, depth, t: (i + 1) / n, limb }); q = q2;
          if (depth < depthMax && i === Math.floor(n * (0.35 + 0.4 * rnd())) && rnd() < 0.7) grow(q, a + (rnd() < 0.5 ? -1 : 1) * (0.4 + 0.5 * rnd()), L * (0.45 + 0.25 * rnd()), depth + 1, limb); }
        if (depth < depthMax) for (const sd of [-1, 1]) if (rnd() < 0.75) grow(q, a + sd * (0.3 + 0.45 * rnd()), L * (0.4 + 0.3 * rnd()), depth + 1, limb); };
      const top = [ox + C / 2, oy + 14], rib = [top[0], top[1] + C * 0.02 * (1 + rnd())];   // (no bare stem: where shingles' tops show, a stem is a dark line, and many of them a broom)
      segs.push({ a: top, b: rib, ang: Math.PI / 2, depth: 0, t: 1, limb: 0 });
      const nLimb = S.needles ? 3 + Math.floor(rnd() * 3) : 2 + Math.floor(rnd() * 4), spread = (S.limb || 1.0) * (0.6 + 0.7 * rnd());
      // (needles: A SPRAY, not a fan of hanging limbs. One leading shoot down the middle, or two forking from the top; side shoots
      // leave it to left and right in turn, long near its root and shorter toward its end, and carry side shoots of their own)
      const shoot = (p, ang, L, depth, limb, flipS) => { const n = depth === 1 ? 10 : 7, st = L / n; let a = ang, q = p.slice();
        for (let i = 0; i < n; i++) { a += (Math.PI / 2 - a) * droop * 0.6 + 0.13 * (rnd() - 0.5);
          const q2 = [q[0] + Math.cos(a) * st, q[1] + Math.sin(a) * st]; segs.push({ a: q, b: q2, ang: a, depth, t: (i + 1) / n, limb }); q = q2;
          if (depth < depthMax && i < n - 1 && rnd() < (depth === 1 ? 0.8 : 0.55)) { const sd = (i % 2 ? 1 : -1) * flipS;
            shoot(q, a + sd * (0.6 + 0.35 * rnd()), L * (depth === 1 ? 0.6 : 0.42) * (1 - 0.6 * i / n) * (0.75 + 0.5 * rnd()) * (sd < 0 ? lean : 1 / lean), depth + 1, depth === 1 ? ++limbNo : limb, flipS); } } };
      if (S.needles) { const two = rnd() < 0.3; for (let j = 0; j < (two ? 2 : 1); j++) shoot(rib, Math.PI / 2 + (two ? (j ? 0.38 : -0.38) : 0) + 0.2 * (rnd() - 0.5), C * (two ? 0.7 : 0.8) * (0.85 + 0.3 * rnd()), 1, 0, rnd() < 0.5 ? 1 : -1); }
      else for (let j = 0; j < nLimb; j++) { const u = nLimb === 1 ? 0 : j / (nLimb - 1) * 2 - 1, side = u < 0 ? lean : 1 / lean;
        grow(rib, Math.PI / 2 + u * spread + 0.25 * (rnd() - 0.5), C * 0.33 * side * (0.7 + 0.45 * rnd()) * (S.needles ? 1 - 0.4 * Math.abs(u) : 1 - 0.25 * Math.abs(u) * rnd()), 1, ++limbNo); }   // (needles: the middle shoot leads and the outer ones fall behind it, so a spray comes to a point)
      const limbV = Array.from({ length: limbNo + 1 }, () => Math.floor(14 * (rnd() - 0.5)));
      // (fit: the reach of the twigs plus the longest leaflet, scaled about the top so it all lies inside the cell)
      const nl0 = C * 0.06 * grain, llMax = S.needles ? nl0 * 1.25 : (S.leaflet || 40) * grain * 1.1 * 1.7 * C / 512, xs = [], ys = []; for (const sg of segs) for (const q of [sg.a, sg.b]) { xs.push(q[0]); ys.push(q[1]); }
      const cap = S.needles ? 1.7 : 1, fx = Math.min(cap, (C / 2 - 6 - llMax) / Math.max(1, Math.max(...xs) - top[0], top[0] - Math.min(...xs))), fy = Math.min(cap, (C - 20 - llMax) / Math.max(1, Math.max(...ys) - top[1])), fit = Math.min(fx, fy);   // (a spray is also drawn up to fill its cell)
      const sc = (q) => [top[0] + (q[0] - top[0]) * fit, top[1] + (q[1] - top[1]) * fit]; for (const sg of segs) { sg.a = sc(sg.a); sg.b = sc(sg.b); }
      const lf = (S.leaflet || 40) * grain * C / 512 * Math.max(0.8, fit);
      for (const ctx of [x, k]) { ctx.save(); ctx.beginPath(); ctx.rect(ox + 2, oy + 2, C - 4, C - 4); ctx.clip(); }
      // the twigs
      for (const sg of segs) { if (sg.depth === 0) continue; const wd = Math.max(1.2, (7 - 1.6 * sg.depth) * C / 512);
        for (const [ctx, col] of [[x, 'rgb(46,56,58)'], [k, '#fff']]) { ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sg.a[0], sg.a[1]); ctx.lineTo(sg.b[0], sg.b[1]); ctx.stroke(); } }
      // NEEDLES (`needles`): the same twigs, clothed. Along each a dark body, and out of it on both sides short stiff slivers
      // leaning toward the twig's end, a darker set under a lighter, and a fan of them off every twig's tip: so a spray is a
      // set of bristling shoots with air between them, and its whole edge is points.
      if (S.needles) { const sliver = (ctx, px, py, ang, ll, lw, fill) => { ctx.save(); ctx.translate(px, py); ctx.rotate(ang); ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(-0.1 * ll, -lw); ctx.lineTo(ll, 0); ctx.lineTo(-0.1 * ll, lw); ctx.closePath(); ctx.fill(); ctx.restore(); };
        const nd = (px, py, ang, ll, v) => { const lw = Math.max(2.4, ll * 0.14); sliver(x, px, py, ang, ll, lw, 'rgb(' + (v - 20) + ',' + v + ',' + (v + 6) + ')'); sliver(k, px, py, ang, ll, lw, '#fff'); };
        for (const sg of segs) { if (sg.depth === 0) continue;
          for (const [ctx, col] of [[x, 'rgb(40,60,64)'], [k, '#fff']]) { ctx.strokeStyle = col; ctx.lineWidth = nl0 * 0.42; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sg.a[0], sg.a[1]); ctx.lineTo(sg.b[0], sg.b[1]); ctx.stroke(); } }
        for (const pass of [0, 1]) for (const sg of segs) { if (sg.depth === 0) continue; const end = sg.depth >= depthMax ? 0.5 + 0.5 * sg.t : 0.3 * sg.t;
          for (const sd of [-1, 1]) for (let q = 0; q < 3; q++) { if (rnd() < sparse * 0.5) continue; const f = rnd(), px = sg.a[0] + (sg.b[0] - sg.a[0]) * f, py = sg.a[1] + (sg.b[1] - sg.a[1]) * f;
            nd(px, py, sg.ang + sd * (0.4 + 0.55 * rnd()), nl0 * (0.7 + 0.5 * rnd()) * (pass ? 1 : 1.12), pass ? Math.floor(82 + 30 * rnd() + 16 * end + limbV[sg.limb]) : 58 + Math.floor(12 * rnd())); }
          if (sg.t === 1) for (let q = 0; q < 5; q++) nd(sg.b[0], sg.b[1], sg.ang + (q - 2) * 0.3 + 0.2 * (rnd() - 0.5), nl0 * (1.0 + 0.4 * rnd()) * (pass ? 1 : 1.12), pass ? Math.floor(96 + 30 * rnd() + limbV[sg.limb]) : 62); } }
      // the foliage: an under-layer inside the leaflets, then the leaflets; mostly down, longest and slimmest at the twigs' ends
      else for (const pass of [0, 1]) for (const sg of segs) { if (sg.depth === 0) continue;
        const nL = sg.depth >= 2 ? 2 : 1;
        for (let q = 0; q < nL; q++) { if (rnd() < sparse) continue;
          const f = rnd(), px = sg.a[0] + (sg.b[0] - sg.a[0]) * f, py = sg.a[1] + (sg.b[1] - sg.a[1]) * f, end = sg.depth >= depthMax ? 0.6 + 0.4 * sg.t : 0.3 * sg.t;
          const ang = Math.PI / 2 + (sg.ang - Math.PI / 2) * 0.35 + 1.4 * (rnd() - 0.5), ll = lf * (0.55 + 0.6 * rnd()) * (1 + 0.7 * end), lw = ll * slim * (1 - 0.3 * end) * (0.85 + 0.3 * rnd());
          if (pass === 0) leafAt(px, py, ang, ll * 0.8, lw * 0.8, 74 + Math.floor(12 * rnd()));
          else leafAt(px, py, ang, ll, lw, Math.floor(80 + 14 * (1 - end) + 32 * rnd() + limbV[sg.limb])); } }
      for (const ctx of [x, k]) ctx.restore();
    }
    const ci2 = x.getImageData(0, 0, c.width, c.height), ai = k.getImageData(0, 0, a.width, a.height).data;
    for (let i = 0; i < ci2.data.length; i += 4) ci2.data[i + 3] = ai[i];
    x.putImageData(ci2, 0, 0);
    const tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; tex.anisotropy = 8; return tex;
  }

  // A FRINGE. One painting, twice as wide as tall, that meets itself at its sides: sprays of needles (as on the shingles) growing
  // down it in three ranks, the hindmost from the top and darkest, the foremost lowest and lightest, their ends at different
  // depths so the lower edge is all points and notches. A broad piece wears it by distance from its own rim.
  function fringe(S) {
    const Wd = 2048, Hc = 1024, c = document.createElement('canvas'), a = document.createElement('canvas'); c.width = a.width = Wd; c.height = a.height = Hc;
    const x = c.getContext('2d'), k = a.getContext('2d');
    let seed = 4471; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    x.fillStyle = 'rgb(64,84,90)'; x.fillRect(0, 0, Wd, Hc); k.fillStyle = '#000'; k.fillRect(0, 0, Wd, Hc);
    const sliver = (ctx, px, py, ang, ll, lw, fill) => { ctx.save(); ctx.translate(px, py); ctx.rotate(ang); ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(-0.1 * ll, -lw); ctx.lineTo(ll, 0); ctx.lineTo(-0.1 * ll, lw); ctx.closePath(); ctx.fill(); ctx.restore(); };
    const col = (v) => 'rgb(' + Math.max(0, v - 20) + ',' + v + ',' + (v + 6) + ')';
    // (`solid`: the top share of the painting is filled, dark, under its needles, with a wavering lower edge, so a piece that
    // wears it deep in from its rim is closed there and only its rim is ragged)
    if (S.solid) { for (const [ctx, cl] of [[x, 'rgb(36,52,58)'], [k, '#fff']]) { ctx.fillStyle = cl; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Wd, 0);
        for (let i = 64; i >= 0; i--) { const px = i / 64 * Wd; ctx.lineTo(px, S.solid * Hc * (0.85 + 0.15 * Math.sin(i * 0.9) * Math.sin(i * 0.37))); } ctx.closePath(); ctx.fill(); } }
    // (and over the filled part, a close mat of needles all lying the same way, toward the rim, at many values: a filled part is
    // needles too, not a flat panel)
    if (S.solid) for (let q = 0; q < 2600; q++) { const px = rnd() * Wd, py = rnd() * S.solid * Hc * 1.05, ll = 30 + 34 * rnd(), ang = Math.PI / 2 + 0.9 * (rnd() - 0.5), v = 46 + Math.floor(50 * rnd() * rnd() + 22 * py / (S.solid * Hc));
      for (const dx of [-Wd, 0, Wd]) { sliver(x, px + dx, py, ang, ll, Math.max(2.6, ll * 0.13), col(v)); sliver(k, px + dx, py, ang, ll, Math.max(2.6, ll * 0.13), '#fff'); } }
    const ranks = [[-0.08, 0.06, 0.5, 0.66, 62, 7], [0.14, 0.26, 0.46, 0.62, 78, 7], [0.32, 0.46, 0.34, 0.6, 92, 8]];   // (root from, to; length from, to; value; how many)
    for (const [ya, yb, la, lb, v0, n] of ranks) for (let j = 0; j < n; j++) {
      const grain = 0.8 + 0.5 * rnd(), nl0 = 46 * grain, deep = rnd() < 0.55 ? 2 : 3, lean = 0.75 + 0.5 * rnd(), droop = 0.03 + 0.05 * rnd(), vS = v0 + Math.floor(14 * (rnd() - 0.5)), segs = [], ops = [];
      const rx = (j + 0.15 + 0.7 * rnd()) / n * Wd, ry = (ya + (yb - ya) * rnd()) * Hc, len = Math.min((la + (lb - la) * rnd()) * Hc, 0.985 * Hc - ry - 1.3 * nl0);
      const shoot = (p, ang, L, depth, flipS) => { const nn = depth === 1 ? 10 : 7, st = L / nn; let an = ang, q = p.slice();
        for (let i = 0; i < nn; i++) { an += (Math.PI / 2 - an) * droop + 0.13 * (rnd() - 0.5); const q2 = [q[0] + Math.cos(an) * st, q[1] + Math.sin(an) * st]; segs.push({ a: q, b: q2, ang: an, depth, t: (i + 1) / nn }); q = q2;
          if (depth < deep && i < nn - 1 && rnd() < (depth === 1 ? 0.8 : 0.55)) { const sd = (i % 2 ? 1 : -1) * flipS; shoot(q, an + sd * (0.6 + 0.35 * rnd()), L * (depth === 1 ? 0.6 : 0.42) * (1 - 0.6 * i / nn) * (0.75 + 0.5 * rnd()) * (sd < 0 ? lean : 1 / lean), depth + 1, flipS); } } };
      shoot([rx, ry], Math.PI / 2 + 0.3 * (rnd() - 0.5), len, 1, rnd() < 0.5 ? 1 : -1);
      for (const pass of [0, 1]) for (const sg of segs) { const end = sg.depth >= deep ? 0.5 + 0.5 * sg.t : 0.3 * sg.t;
        for (const sd of [-1, 1]) for (let q = 0; q < 3; q++) { const f = rnd(); ops.push([sg.a[0] + (sg.b[0] - sg.a[0]) * f, sg.a[1] + (sg.b[1] - sg.a[1]) * f, sg.ang + sd * (0.4 + 0.55 * rnd()), nl0 * (0.7 + 0.5 * rnd()) * (pass ? 1 : 1.12), pass ? Math.floor(vS + 26 * rnd() + 14 * end) : vS - 26 + Math.floor(10 * rnd())]); }
        if (sg.t === 1) for (let q = 0; q < 5; q++) ops.push([sg.b[0], sg.b[1], sg.ang + (q - 2) * 0.3 + 0.2 * (rnd() - 0.5), nl0 * (1.0 + 0.4 * rnd()) * (pass ? 1 : 1.12), pass ? Math.floor(vS + 14 + 26 * rnd()) : vS - 22]); }
      // (three times, a width apart, so what runs off one side comes in at the other)
      for (const dx of [-Wd, 0, Wd]) { for (const sg of segs) for (const [ctx, cl] of [[x, col(vS - 34)], [k, '#fff']]) { ctx.strokeStyle = cl; ctx.lineWidth = nl0 * 0.42; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sg.a[0] + dx, sg.a[1]); ctx.lineTo(sg.b[0] + dx, sg.b[1]); ctx.stroke(); }
        for (const [px, py, ang, ll, v] of ops) { const lw = Math.max(2.6, ll * 0.14); sliver(x, px + dx, py, ang, ll, lw, col(v)); sliver(k, px + dx, py, ang, ll, lw, '#fff'); } } }
    const ci2 = x.getImageData(0, 0, Wd, Hc), ai = k.getImageData(0, 0, Wd, Hc).data;
    for (let i = 0; i < ci2.data.length; i += 4) ci2.data[i + 3] = ai[i];
    x.putImageData(ci2, 0, 0);
    if (!S.pin) { const tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; tex.anisotropy = 8; tex.wrapS = T.RepeatWrapping; return tex; }
    // PINNACLES (`pin`), for crossed sheets: a band under the fringe holding four paintings of a tree's top, each a leader
    // with whorls of short needled shoots, rising near the tip and running out level lower down, their ends making a jagged
    // outline that widens downward. The fringe keeps the upper half of the sheet (the texture is offset so its 0..1 lands
    // there); a pinnacle is reached with v from -1 (its foot) to 0 (its tip), and u from n/4 to (n + 1)/4.
    const c2 = document.createElement('canvas'), pc = document.createElement('canvas'), pa = document.createElement('canvas'); c2.width = pc.width = pa.width = Wd; c2.height = 2 * Hc; pc.height = pa.height = Hc;
    const y2 = c2.getContext('2d'), px2 = pc.getContext('2d'), pk = pa.getContext('2d'); y2.drawImage(c, 0, 0);
    px2.fillStyle = 'rgb(64,84,90)'; px2.fillRect(0, 0, Wd, Hc); pk.fillStyle = '#000'; pk.fillRect(0, 0, Wd, Hc);
    const both = (f) => { f(px2, false); f(pk, true); };
    for (let vi = 0; vi < 4; vi++) { const cx = (vi + 0.5) * Wd / 4, hw = 0.46 * Wd / 4, top = 14, foot = Hc - 10, span = foot - top;
      const outline = (y) => hw * Math.pow(clamp01((y - top) / span), 0.85);
      // (the leader, dark, thinning to its tip)
      both((ctx, a) => { ctx.strokeStyle = a ? '#fff' : col(30); ctx.lineCap = 'round'; for (let i = 0; i < 12; i++) { const ya = top + span * i / 12, yb = top + span * (i + 1) / 12; ctx.lineWidth = 3 + 9 * (i + 1) / 12; ctx.beginPath(); ctx.moveTo(cx + 3 * Math.sin(i * 1.7 + vi), ya); ctx.lineTo(cx + 3 * Math.sin((i + 1) * 1.7 + vi), yb); ctx.stroke(); } });
      // (whorls, closer near the tip, each a shoot either side: rising at the top, level lower down, a little drooping at the foot)
      const shoots = []; let y = top + 0.06 * span;
      while (y < foot - 0.04 * span) { const d = (y - top) / span; for (const sd of [-1, 1]) for (let e = 0; e < (d > 0.4 ? 2 : 1); e++) { const L = outline(y) * (0.75 + 0.4 * rnd()) * (e ? 0.6 : 1), up = 1.05 - 1.25 * d + 0.25 * (rnd() - 0.5); shoots.push([y + (e ? 0.02 * span : 0), sd, L, up, d]); }
        y += span * (0.035 + 0.07 * d) * (0.75 + 0.5 * rnd()); }
      // (a tuft at the tip)
      for (let q = 0; q < 14; q++) { const ang = -Math.PI / 2 + 1.1 * (rnd() - 0.5), ll = 26 + 20 * rnd(), v = 90 + Math.floor(30 * rnd()); sliver(px2, cx, top + 4 + 30 * rnd(), ang, ll, Math.max(2.6, ll * 0.14), col(v)); sliver(pk, cx, top + 4 + 30 * rnd(), ang, ll, Math.max(2.6, ll * 0.14), '#fff'); }
      for (const [yy, sd, L, up, d] of shoots) { let q = [cx, yy], an = sd > 0 ? -up : Math.PI + up; const nn = 6, st = L / nn, v0 = 80 + Math.floor(22 * (1 - d) + 14 * (rnd() - 0.5)), segs = [];
        for (let i = 0; i < nn; i++) { an += 0.12 * (rnd() - 0.5) + sd * 0.035 * d;   /* (bending down a little as it goes, more lower down) */ const q2 = [q[0] + Math.cos(an) * st, q[1] + Math.sin(an) * st]; segs.push([q, q2, an, (i + 1) / nn]); q = q2; }
        both((ctx, a) => { ctx.strokeStyle = a ? '#fff' : col(v0 - 32); ctx.lineCap = 'round'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(segs[0][0][0], segs[0][0][1]); for (const sg of segs) ctx.lineTo(sg[1][0], sg[1][1]); ctx.stroke(); });
        for (const pass of [0, 1]) for (const [a0, b0, ag, t] of segs) for (const ss of [-1, 1]) for (let m = 0; m < 3; m++) { const f = rnd(), ll = (24 + 16 * rnd()) * (1 - 0.35 * t) * (pass ? 1 : 1.12), aa = ag + ss * (0.45 + 0.5 * rnd()), v = pass ? v0 + Math.floor(26 * rnd() + 10 * t) : v0 - 24;
          const ppx = a0[0] + (b0[0] - a0[0]) * f, ppy = a0[1] + (b0[1] - a0[1]) * f; sliver(px2, ppx, ppy, aa, ll, Math.max(2.6, ll * 0.14), col(v)); sliver(pk, ppx, ppy, aa, ll, Math.max(2.6, ll * 0.14), '#fff'); }
        const e = segs[nn - 1][1]; for (let m = 0; m < 4; m++) { const aa = segs[nn - 1][2] + (m - 1.5) * 0.3, ll = 22 + 14 * rnd(); sliver(px2, e[0], e[1], aa, ll, Math.max(2.6, ll * 0.14), col(v0 + 20)); sliver(pk, e[0], e[1], aa, ll, Math.max(2.6, ll * 0.14), '#fff'); } } }
    const pi2 = px2.getImageData(0, 0, Wd, Hc), pai = pk.getImageData(0, 0, Wd, Hc).data; for (let i = 0; i < pi2.data.length; i += 4) pi2.data[i + 3] = pai[i]; px2.putImageData(pi2, 0, 0);
    y2.drawImage(pc, 0, Hc);
    const tex = new T.CanvasTexture(c2); tex.encoding = T.sRGBEncoding; tex.anisotropy = 8; tex.wrapS = T.RepeatWrapping; tex.repeat.set(1, 0.5); tex.offset.set(0, 0.5); return tex;
  }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  function make(S) {
    const map = sheet(S);
    const leaf = wear(new T.MeshStandardMaterial({ map, vertexColors: true, alphaTest: 0.42, side: T.DoubleSide, shadowSide: T.DoubleSide, roughness: S.gloss, metalness: S.sheen }), 'leaf');
    // the shadow pass has its own material; it wears the same sheet, so a shadow is leaf-shaped
    const shadow = wear(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide, map, alphaTest: 0.42 }), 'leaf-shadow');
    // ...and for what is too fine to wear leaves: no sheet, the middle tone of a leaf, shaded by its vertices
    const plain = wear(new T.MeshStandardMaterial({ vertexColors: true, color: new T.Color(0x7b9197).convertSRGBToLinear(), side: T.DoubleSide, shadowSide: T.DoubleSide, roughness: S.gloss, metalness: S.sheen }), 'plain');
    const plainShadow = wear(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }), 'plain-shadow');
    const sprayMap = S.cards && S.cards.kind === 'fringe' ? fringe(S.cards) : S.cards && S.cards.kind === 'shingle' ? shingles(S.cards) : sprays(S.cards || {});
    const card = wear(new T.MeshStandardMaterial({ map: sprayMap, vertexColors: true, alphaTest: 0.5, side: T.DoubleSide, shadowSide: T.DoubleSide, roughness: S.gloss, metalness: S.sheen }), 'card');
    const cardShadow = wear(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide, map: sprayMap, alphaTest: 0.5 }), 'card-shadow');
    return { leaf, shadow, plain, plainShadow, card, cardShadow, map };
  }

  window.Leafsheet = { make, reveal,
    // `at` runs from 0 (nothing out) to about 1 + uWin (everything)
    clock: (at, over, swing, win) => { U.uT.value = at; if (over !== undefined) U.uOver.value = over; if (swing !== undefined) U.uSwing.value = swing; if (win !== undefined) U.uWin.value = win; } };
})();
