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
        .replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.a *= mix(0.40, 1.0, smoothstep(0.0, 1.0, vRim));');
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
  function make(S) {
    const map = sheet(S);
    const leaf = wear(new T.MeshStandardMaterial({ map, vertexColors: true, alphaTest: 0.42, side: T.DoubleSide, shadowSide: T.DoubleSide, roughness: S.gloss, metalness: S.sheen }), 'leaf');
    // the shadow pass has its own material; it wears the same sheet, so a shadow is leaf-shaped
    const shadow = wear(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide, map, alphaTest: 0.42 }), 'leaf-shadow');
    // ...and for what is too fine to wear leaves: no sheet, the middle tone of a leaf, shaded by its vertices
    const plain = wear(new T.MeshStandardMaterial({ vertexColors: true, color: new T.Color(0x7b9197).convertSRGBToLinear(), side: T.DoubleSide, shadowSide: T.DoubleSide, roughness: S.gloss, metalness: S.sheen }), 'plain');
    const plainShadow = wear(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }), 'plain-shadow');
    return { leaf, shadow, plain, plainShadow, map };
  }

  window.Leafsheet = { make, reveal,
    // `at` runs from 0 (nothing out) to about 1 + uWin (everything)
    clock: (at, over, swing, win) => { U.uT.value = at; if (over !== undefined) U.uOver.value = over; if (swing !== undefined) U.uSwing.value = swing; if (win !== undefined) U.uWin.value = win; } };
})();
