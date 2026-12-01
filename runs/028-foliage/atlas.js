// The leaf atlases. Two cells of one plant: a dense plume for the blocker tier and a single slender spray for
// the garnish. Kept out of the pages because both the whole-tree bench and the single-branchlet bench draw from
// them, and a leaf that differs between the two benches is two experiments pretending to be one.
//
// Drawn here because the repository has no texture assets. A real one would be baked from geometry with a
// normal and a translucency map beside it; the shape of the problem is the same either way, because a card
// samples a cell and is cut out by alphaTest.
(function () {
  const T = THREE;

  // One leaf, one frond, both tiers. The two started as round discs and lances and read as two different plants
  // in the same crown; then as loose leaves and pinnate sprays, which read as two plants again, more quietly.
  // A blocker and a garnish may differ in density and in value. They may not differ in kind.
  //
  // `blunt` carries the width further along the leaf before the tip closes: 0 is a lance, 1 an ovate blade.
  // `rake`  is the angle a leaflet stands off its midrib. At the quarter-turn it had, a leaflet lay back along
  //         the rib and the cell was a forty-pixel stripe down a two-hundred-and-fifty-six pixel cell: five
  //         sixths of every card empty, which is why the sheets read meagre however long the leaves were drawn.
  // `grain` is how many fronds the blocker packs into its cell, and so how small each is. At 1 one leaf of the
  //         blocker is the size of a whole frond of the garnish and the mass reads as a plant with huge leaves
  //         rather than as the same plant seen deeper in.
  // `deep`  darkens the blocker alone. Both tiers at one value make one white lump; the blocker is the inside
  //         of the mass and belongs below the garnish in value, not beside it.
  // `lift`, `range` and `green` are the value and hue of the whole plant.
  // `heart`, `under`, `root` and `wash` are the shading BAKED into the cells. A card is flat, so the only
  // depth it can have is painted on it: without these a plume is one value from its heart to its rim and reads
  // as a cut-out of foliage rather than a handful of it.
  // All of these are much gentler than they were. The depth is the crown's job now (`shade` in twigs.js, which
  // darkens by how deep in the crown a piece sits); the cell's own shading is only the leaf-scale part of it,
  // and when it tried to carry the whole thing it both fought the volume and crushed the darks.
  // `broad` is the leaflet's width against its length. A lance is a hard shape to build a mass out of: it
  // covers little for its reach and leaves gaps between every neighbour, so the mass has to come from sheer
  // count. A blade covers, and the references are blades. Thin-leaved trees are a turn of this dial, not the
  // only thing it can do.
  // `melt` is how far into the cell the veil reaches. Spread evenly it softens the silhouette, which is the
  // one part that should stay sharp; held to the middle, the core runs together and the rim stays crisp.
  const TEX = { blunt: 0.88, aspect: 3, core: 96, edge: 1.5, isles: 3, lift: 45, range: 1, green: 0, rake: 1.0, mass: 0.3, jit: 46, sheet: 1, deep: 55, grain: 2.2, body: 1, spray: 1, leaf: 30,
    broad: 0.34, sites: 13, taper: 0.58, wide: 0.6, lobes: 3.5, notch: 0.62, melt: 0.58, cells: 4, cellE0: 2.7, cellQ: 0.797, leafW: 0.045, perMax: 70, gloss: 0.6, sheen: 0.12, heart: 0, under: 12, root: 26, wash: 0, stalk: 0.45 };
  const DEF = Object.assign({}, TEX);

  // A LOBED leaf. The smooth blade was fine while a leaf was a few pixels of a cluster; at the size they are
  // now it reads as an amoeba draped over the shell, because its outline says nothing. A leaf's silhouette is
  // what makes it legible when it is large, and what gives a clump of them a notched edge instead of a
  // scalloped one. `lobes` is how many each side carries and `notch` how deep the sinuses cut toward the rib.
  function drawLeaf(x, ll, lw) {
    const b = TEX.blunt, L = TEX.lobes, N = TEX.notch, S = 34;
    const prof = (t) => Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.45 + 0.85 * (1 - b));
    const half = (t) => {
      // a triangle wave, not a sine: a sine's minima are round and the leaf comes out scalloped, where a
      // leaf's sinuses are cut. The cusps are the notches and the ramps between them are the lobe edges.
      const f = L > 0 ? (L * t) % 1 : 0.5;
      const m = L > 0 ? Math.abs(f * 2 - 1) : 1;
      return lw * prof(t) * (1 - N * (1 - m));
    };
    x.beginPath(); x.moveTo(0, 0);
    for (let i = 1; i <= S; i++) { const t = i / S; x.lineTo(ll * t, -half(t)); }
    for (let i = S - 1; i >= 0; i--) { const t = i / S; x.lineTo(ll * t, half(t)); }
    x.closePath(); x.fill();
  }
  function leafTone(rnd, base, span) {
    const t = base - TEX.lift + Math.floor(rnd() * span * TEX.range), g = TEX.green;
    const cl = (v) => Math.max(0, Math.min(255, Math.round(v)));
    return 'rgb(' + cl(t - 22 - 78 * g) + ',' + cl(t - 6 * g) + ',' + cl(t + 6 - 92 * g) + ')';
  }

  // A frond, drawn from the origin running up -y: a midrib with leaflets in pairs along it, each pair a little
  // shorter than the last, with daylight between neighbours so a leaf is still a leaf when a dozen sheets
  // overlap. A leaflet is drawn along +x, so turning it by a signed angle only ever sends it up or down the
  // RIGHT half: the left one has to be turned past the half-circle to face the other way.
  // `root` darkens a frond toward the base of its rachis: the leaflets near the stalk sit under the ones
  // beyond them and under whatever else the branchlet carries, and the tip is what stands in the light.
  // `drop` is the chance a leaflet is simply not there. It is how a frond thins: fewer and shorter fronds
  // only gets you so far, because a frond is already a dense object and eight of them are still a hundred
  // leaflets. A bush loses leaves, not only branchlets.
  function drawFrond(x, H, reach0, pairs, rnd, base, span, drop) {
    x.strokeStyle = leafTone(rnd, base - TEX.root * TEX.stalk, span * 0.4); x.lineWidth = Math.max(0.7, H * 0.011);
    x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -H * 0.97); x.stroke();
    for (let i = 0; i < pairs; i++) {
      const v = (i + 0.4) / (pairs + 0.25), y = -v * H, reach = reach0 * Math.pow(1 - v * 0.55, 0.8);
      const bv = base - TEX.root * (1 - v);
      for (const sgn of [-1, 1]) {
        if (rnd() < (drop === undefined ? 0.1 : drop)) continue;
        const tilt = Math.PI / 2 - TEX.rake * (0.78 + 0.44 * rnd());
        const ll = reach * (0.82 + 0.28 * rnd()), lw = ll * TEX.broad * (0.82 + 0.36 * rnd());
        x.save(); x.translate(0, y + (rnd() - 0.5) * H * 0.05); x.rotate(sgn > 0 ? -tilt : Math.PI + tilt);
        x.fillStyle = leafTone(rnd, bv, span); drawLeaf(x, ll, lw); x.restore();
      }
    }
    // a frond ends in a terminal leaflet, not in a bare spike of rachis
    x.save(); x.translate(0, -H * 0.93); x.rotate(-Math.PI / 2);
    x.fillStyle = leafTone(rnd, base, span);
    const tl = reach0 * 0.52 * (0.85 + 0.3 * rnd()); drawLeaf(x, tl, tl * TEX.broad * 0.9);
    x.restore();
  }

  // A knot: leaflets radiating from where it is put, and NO stalk. A frond is drawn along a rachis, so the
  // leaves of one sit a long way from the point it was placed at -- which is fine when it is a spray hanging
  // off a twig and wrong when it is meant to be a lump of mass at a given spot. Everything in the fringe is
  // a knot, so where it is put is where it is.
  // `fill` is how far the leaves of a knot scatter from its middle; `R` is how long each leaf is. Kept
  // proportional, a knot can only be as big as its leaf, which is why a large card ended up with a lattice
  // finer than its own structure.
  function drawKnot(x, R, n, rnd, base, span, fill) {
    const sp = fill === undefined ? R * 0.55 : fill;
    // angles drawn, not spaced. Evenly spaced leaves make a pinwheel, and a pinwheel repeated across a
    // lattice is a pattern you read instead of the foliage. Their roots are scattered over a small disc too,
    // so a knot has no centre to point at.
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2, ll = R * (0.66 + 0.6 * rnd());
      const ox = (rnd() - 0.5) * 2 * sp, oy = (rnd() - 0.5) * 2 * sp;
      x.save(); x.translate(ox, oy); x.rotate(a);
      x.fillStyle = leafTone(rnd, base, span);
      drawLeaf(x, ll, ll * TEX.broad * (0.82 + 0.36 * rnd()));
      x.restore();
    }
  }

  // A wash laid over what has already been drawn and NOWHERE else. `source-atop` keeps it inside the leaves'
  // own alpha, so the shading follows the shapes instead of filling the gaps between them with a grey haze --
  // which is what `multiply` would do, since multiplying into transparency gives opaque grey.
  function wash(x, grad, ox, oy, w, h) {
    if (TEX.wash <= 0) return;
    x.save(); x.beginPath(); x.rect(ox, oy, w, h); x.clip();
    x.globalCompositeOperation = 'source-atop'; x.globalAlpha = TEX.wash;
    x.fillStyle = grad; x.fillRect(ox, oy, w, h); x.restore();
  }

  // TIER TWO's cell: four small knots of the SAME leaves, at this card's own scale.
  //
  // It was a pinnate frond, pale and crisp, where the blocker is knots of leaves -- so it read as blossom
  // scattered over foliage rather than as more of the same plant. One kind of foliage, or the crown holds two.
  // The garnish card is 0.167 of a world unit and a leaflet is 0.077, so a cell holds about two leaves
  // across: a tuft of four or five, not a spray.
  function frondAtlas() {
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
    const rnd = (() => { let s = 90210; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; })();
    for (let cell = 0; cell < 4; cell++) {
      x.save(); x.translate((cell & 1) * 256 + 128, (cell >> 1) * 256 + 128);
      drawKnot(x, 104 + cell * 7, 4 + (cell % 3), rnd, 214, 44);
      x.restore();
    }
    const t = new T.CanvasTexture(c); t.anisotropy = 8; t.encoding = T.sRGBEncoding; return t;
  }

  // TIER ONE's sheet: four plumes at four densities, on one 1024 texture of 512 cells. One plume cannot be
  // pruned -- however thin you make a canopy by removing CARDS, every card left is the same full bush, so the
  // crown goes patchy where a thinning tree stays whole.
  const PLUME = [1, 0.66, 0.4, 0.2];

  // `wide` is the card's aspect -- how much wider than tall the shell is -- and the cell has to be drawn
  // PRE-SQUASHED by it, because a card that is not square stretches its cell. Drawn round on a wide card the
  // leaves come out squashed; drawn tall by the same factor the card's own stretch undoes it exactly, and the
  // leaf is round again on a cluster that is wide. The clump centres are placed in an ellipse of that aspect
  // so they fill the cell after the squash rather than before it.
  // `gen` is which generation of the cascade this cell is for. A shape of generation g is `taper`^g the
  // size of a bulb, so for its leaves to be the same size in the WORLD they must be drawn 1/taper^g larger
  // in the cell -- the smallest shapes carry the biggest leaves on the sheet. `taper` here must match the
  // generator's.
  function plumeCell(x, ox, oy, d, rnd, wide, gen, lenPx) {
    const deep = TEX.deep, LEAF = TEX.leaf, CX = ox + 256, CY = oy + 256;
    const A = Math.max(0.15, wide || 1);
    x.save(); x.beginPath(); x.rect(ox, oy, 512, 512); x.clip();
    x.translate(CX, CY); x.scale(1, 1 / A); x.translate(-CX, -CY);

    // A PERCOLATION CLUSTER. It lived here before and had to go when the card shrank to four leaves across --
    // a four-by-four lattice has nothing ramified in it. The card is sixteen across now, because there are
    // forty of them on a tree instead of seven hundred, and it has room again.
    //
    // It earns its place at this size for a reason it did not have before: a shell this big reads as a SHEET
    // whenever it turns edge-on, and a sheet with holes through it does not. The voids are the point.
    //
    // Sites are occupied with a probability that falls from the middle outward. The connected component
    // through the middle is the mass; everything else occupied is an island. Solid where p is above the
    // lattice's threshold near 0.59, ramified with fjords where p is near it, loose islands below.
    // The lattice is pulled in far enough that the knots on its rim still fit INSIDE the cell. At a fixed
    // 200 they did not: a knot reaches nearly two of its own radii past its site, so with a big leaf the
    // content ran past 256 and alphaTest cut it off at the cell's edge. The silhouette was then the CARD's
    // boundary, arced by the shell -- which is why a big cluster read as a plate and why going fewer looked
    // impossible. The ramified edge has to be the silhouette, and for that it has to fit.
    // The lattice is a fixed number of sites ACROSS THE CELL, not a multiple of the leaf. Tied to the leaf,
    // a card made larger got a finer lattice -- the voids shrank with the leaf and the cluster came out solid
    // with a ragged rim, which is a plate again. Tied to the cell, the voids stay a fraction of the cluster
    // however big the cluster is, and each site simply holds more leaves.
    // one leaf, at this generation's scale -- but capped, because the cell is pre-squashed by `wide` and a
    // leaf big enough to need more than the squashed height simply does not fit. The last generation's
    // leaves come out a little smaller than the rest of the tree's as a result; they are specks and it does
    // not show. Without the cap they were cut off square at the cell's top and bottom.
    const LEN = Math.min(90 * A / 0.6, lenPx !== undefined ? lenPx : LEAF * 0.62 / Math.pow(TEX.taper, gen || 0));
    const SPREAD = Math.max(50, 250 - LEN * 1.9 / A);
    const G = 2 * SPREAD / TEX.sites;
    const FILL = G * 0.72;
    // HOW MANY LEAVES ON ONE SITE: enough to cover the ground that site is responsible for. A site owns a
    // lattice cell of G squared; a leaf covers about its length squared times its width ratio, halved for
    // being a lance rather than a rectangle. Asking for a little over one layer gives the count.
    //
    // It used to be a guess that happened to suit the generation it was written for. The guess gave a bulb's
    // small leaves five to a site, which at gen 0 is a knot that spans barely one lattice step -- a rosette
    // with daylight through it, repeated, which is a haze. The same guess gave a speck's big leaves two to a
    // site, and there a knot spans twelve steps, so two was plenty and the cell came out solid. The two ends
    // of the same dial wanted opposite corrections, which is the sign that the quantity was never a constant.
    const PER = Math.max(2, Math.min(lenPx !== undefined ? TEX.perMax : 26, Math.round(3 * G * G / (LEN * LEN * TEX.broad))));
    const NX = Math.max(3, Math.round(2 * SPREAD / G) | 1);
    const NY = Math.max(3, Math.round(2 * SPREAD * A / G) | 1);
    const hx = (NX - 1) / 2, hy = (NY - 1) / 2;
    // Occupancy falls with the generation: a bulb's lattice sits well above the threshold near 0.59 and is
    // therefore a MASS with a few fjords in it, and each generation outward drops toward the threshold and
    // becomes ramified, then loose. p falling outward over a lattice IS the percolation; doing it only
    // within one cell, with every cell at the same p, was never it. Without this a bulb is a big card with
    // the same holes as a speck, which reads as a diffuse haze rather than as the body of a canopy -- and
    // it is why the first cascade's bulbs did not show at any size.
    const pmax = Math.min(0.99, 0.62 + 0.52 * d + TEX.mass * (1 - (gen || 0) / 3)), open = [];
    for (let i = 0; i < NX; i++) { open.push([]);
      for (let j = 0; j < NY; j++) {
        const dx = (i - hx) * G / SPREAD, dy = (j - hy) * G / (SPREAD * A);
        open[i].push(rnd() < pmax * (1 - Math.pow(Math.min(1, Math.hypot(dx, dy)), 1.55)));
      }
    }
    const seen = open.map((c) => c.map(() => false)), stack = [[hx, hy]];
    if (open[hx][hy]) seen[hx][hy] = true;
    while (stack.length) {
      const [i, j] = stack.pop();
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a2 = i + di, b2 = j + dj;
        if (a2 < 0 || b2 < 0 || a2 >= NX || b2 >= NY || seen[a2][b2] || !open[a2][b2]) continue;
        seen[a2][b2] = true; stack.push([a2, b2]);
      }
    }
    const lit = 226 - deep;
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
      if (!open[i][j]) continue;
      const px = CX + (i - hx) * G + (rnd() - 0.5) * G * 0.5;
      const py = CY + (j - hy) * G + (rnd() - 0.5) * G * 0.5;
      x.save(); x.translate(px, py);
      // a knot reaches well past its own lattice step, so neighbouring sites run together into mass and
      // only a site with no occupied neighbour stands alone as an island
      drawKnot(x, LEN * (0.8 + 0.5 * rnd()), PER + Math.floor(rnd() * 3), rnd,
        lit - (seen[i][j] ? 14 : 0) + rnd() * 20, TEX.jit, FILL);
      x.restore();
    }
    x.restore();
  }

  function plumeAtlas() {
    // THE SAME LEAF ON EVERYTHING. There were four cells, and a shape took the one drawn for its size
    // RELATIVE TO ITS OWN MASS. So a leaf was one size within a mass and another on the next: a mass twice
    // as large wore leaves twice as large, and once sizes were made uneven on purpose the leaves went
    // uneven with them. They are the same leaves. So a cell is now drawn for a size IN THE WORLD: `cells`
    // squared of them, the first for a shape `cellE0` across and each after it `cellQ` of the one before,
    // and in every one a leaf is `leafW` long in the world -- which is to say, drawn larger on the sheet the
    // smaller the shape the cell is for. The generator takes the cell nearest each shape's own measured
    // width. (`cellE0`, `cellQ` and `cells` here must match the generator's.)
    //
    // Two limits, both at the ends. In the cells for the smallest shapes a leaf at its true size would not
    // fit, and is drawn as large as fits; on a shape under about a quarter of a unit across the leaves are
    // therefore smaller than elsewhere. And between one cell and the next a leaf differs by up to a tenth.
    const Z = TEX.sheet, N = TEX.cells, NN = N * N;
    const c = document.createElement('canvas'); c.width = c.height = 512 * N * Z; const x = c.getContext('2d');
    const rnd = (() => { let s = 4242; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; })();
    for (let i = 0; i < NN; i++) { const gen = 3 * i / Math.max(1, NN - 1), gi = Math.min(2, Math.floor(gen)), d = PLUME[gi] + (PLUME[gi + 1] - PLUME[gi]) * (gen - gi);
      const lenPx = TEX.leafW * 512 / (TEX.cellE0 * Math.pow(TEX.cellQ, i)) * (TEX.leaf / 30);
      x.save(); x.scale(Z, Z); plumeCell(x, (i % N) * 512, Math.floor(i / N) * 512, d, rnd, TEX.wide, gen, lenPx); x.restore(); }
    const t = new T.CanvasTexture(c); t.anisotropy = 8; t.encoding = T.sRGBEncoding; return t;
  }

  // THE UNFOLDING. Not a tree growing: a tree that has already grown, arriving. Every piece of foliage carries
  // when it is due (`birth`), what it swings from (`pivot`) and what it swings about (`axis`), and a single
  // clock sweeps a front through them. A piece scales up from nothing about its own seat while it swings open
  // through `uSwing`, so a frond unrolls off its twig the way a fern's crozier does rather than fading in where
  // it will end up. `uOver` is how far it goes past its size before settling -- the overshoot is the whole
  // reason it reads as sprung rather than keyframed.
  //
  // It is a vertex transform, so nothing is rebuilt per frame and the whole canopy is one clock.
  // `uFlip`: whether a back face shades with its normal reversed. three.js does this for every double-sided
  // material, and for a wall it is right: the far side of a wall faces the other way. For foliage it is the
  // opposite of what is wanted. A leaf mass is lit as a VOLUME -- light gets round and through it -- so the
  // back of a card should take the light its place in the crown takes, not go dark because of which way one
  // sheet of it happens to be turned. At 1 it is three's behaviour; at 0 both faces shade alike.
  const U = { uT: { value: 9 }, uWin: { value: 0.26 }, uSwing: { value: 2.3 }, uOver: { value: 1.35 }, uFlip: { value: 1 } };
  const PRE = `
    attribute float birth;
    attribute vec3 pivot;
    attribute vec3 axis;
    uniform float uT; uniform float uWin; uniform float uSwing; uniform float uOver;
    float unfP; vec3 unfA; float unfAng; float unfE;
    void unfInit() {
      unfP = clamp((uT - birth) / max(1e-4, uWin), 0.0, 1.0);
      float q = unfP - 1.0;
      float c1 = 1.70158 * uOver, c3 = c1 + 1.0;
      unfE = 1.0 + c3 * q * q * q + c1 * q * q;
      unfA = normalize(axis + vec3(1e-5, 1e-5, 1e-5));
      unfAng = (1.0 - unfP) * uSwing;
    }
    vec3 unfRot(vec3 v) {
      float c = cos(unfAng), sn = sin(unfAng);
      return v * c + cross(unfA, v) * sn + unfA * dot(unfA, v) * (1.0 - c);
    }`;
  function unfold(m) {
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uT = U.uT; sh.uniforms.uWin = U.uWin; sh.uniforms.uSwing = U.uSwing; sh.uniforms.uOver = U.uOver;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>' + PRE)
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n  unfInit();\n  objectNormal = unfRot(objectNormal);')
        // `unfInit` again here, not only above: the DEPTH material's vertex shader has beginnormal_vertex
        // inside an #ifdef it does not meet, so the shadow pass would transform by uninitialised values.
        .replace('#include <begin_vertex>', 'unfInit();\n  vec3 transformed = pivot + unfRot(position - pivot) * unfE;');
      sh.uniforms.uFlip = U.uFlip;
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uFlip;')
        .replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin
          .replace('normal = normal * faceDirection', 'normal = normal * mix( 1.0, faceDirection, uFlip )'));
    };
    m.customProgramCacheKey = () => 'unfold';
    return m;
  }

  const coreMat = unfold(new T.MeshStandardMaterial({ map: plumeAtlas(), vertexColors: true, alphaTest: 0.42, side: T.DoubleSide, shadowSide: T.DoubleSide, roughness: 0.84, metalness: 0 }));
  const stemMat = unfold(new T.MeshStandardMaterial({ vertexColors: true, color: new T.Color(0x796d5f).convertSRGBToLinear(), side: T.DoubleSide, shadowSide: T.DoubleSide, roughness: 0.95, metalness: 0 }));
  const frondMat = unfold(new T.MeshStandardMaterial({ map: frondAtlas(), vertexColors: true, alphaTest: 0.42, side: T.DoubleSide, shadowSide: T.DoubleSide, roughness: 0.8, metalness: 0 }));

  // The wood on the same front. It is a single blob mesh with no branch axis per vertex to shrink toward, so
  // it is revealed rather than grown: a fragment is kept once the front has passed it. The edge is broken up by
  // the vertex's own position so the wood creeps along a limb instead of a clean sphere passing over it.
  function reveal(m) {
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uT = U.uT;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\n  attribute float birth;\n  varying float vBirth;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vBirth = birth;');
      // cut in `clipping_planes_fragment`, which the DEPTH material has too. Cut in `dithering_fragment` the
      // shadow pass keeps every triangle, and the tree's whole shadow lies on the ground before the tree does.
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\n  uniform float uT;\n  varying float vBirth;')
        .replace('#include <clipping_planes_fragment>', 'if (vBirth > uT) discard;\n  #include <clipping_planes_fragment>');
    };
    m.customProgramCacheKey = () => 'reveal';
    return m;
  }

  // The shadow pass draws with its own material, which knows nothing of the unfold: cards scaled to nothing
  // still cast, so a canopy's whole shadow lies on the ground before a leaf of it is out. One of these per
  // foliage mesh, carrying the same map and cutout so the shadow is leaf-shaped and not card-shaped.
  function depthFor(m) {
    const d = unfold(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }));
    if (m.map) { d.map = m.map; d.alphaTest = m.alphaTest; }
    return d;
  }

  window.Atlas = { TEX, drawLeaf, drawFrond, plumeAtlas, frondAtlas, coreMat, stemMat, frondMat, unfold, reveal, depthFor, U,
    // the clock. `at` runs from 0 (nothing) to about 1 + uWin (everything)
    clock: (at, over, swing, win) => { U.uT.value = at;
      if (over !== undefined) U.uOver.value = over;
      if (swing !== undefined) U.uSwing.value = swing;
      if (win !== undefined) U.uWin.value = win; },
    // a pair of materials with their own freshly drawn maps, for a bench showing several atlases at once
    // without each cell overwriting the last one's texture
    make: (over) => {
      Object.assign(TEX, DEF, over || {});
      const c = unfold(coreMat.clone()); c.map = plumeAtlas(); c.roughness = TEX.gloss; c.metalness = TEX.sheen;
      const f = unfold(frondMat.clone()); f.map = frondAtlas(); f.roughness = TEX.gloss; f.metalness = TEX.sheen;
      return { core: c, frond: f };
    },
    redraw: (over) => {
      // reset, then apply: a setting left over from the last variant is how a batch comes back all alike
      Object.assign(TEX, DEF, over || {});
      // a curved shell makes specular worth having: on a flat card the highlight is one flat value over the
      // whole sheet and says nothing, on a shell it rakes across the curve and is the silver itself
      coreMat.map.dispose(); coreMat.map = plumeAtlas(); coreMat.roughness = TEX.gloss; coreMat.metalness = TEX.sheen; coreMat.needsUpdate = true;
      frondMat.map.dispose(); frondMat.map = frondAtlas(); frondMat.roughness = TEX.gloss; frondMat.metalness = TEX.sheen; frondMat.needsUpdate = true;
    } };
})();
