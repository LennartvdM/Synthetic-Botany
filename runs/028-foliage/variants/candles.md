## 028 — pines: candles, a column of rising tufts

**Asked:** a dense, narrow column, three to four times taller than wide, the
trunk almost hidden. Its surface is many upright tufts: short, thick,
round-tipped bunches that point up and out, fatter at the tip than the base,
crowded so the outline is lumpy all over with small dark gaps between them.
A few big tufts among many small ones. The top a cluster of tufts, not a
single spire. Mostly shingle work; the trunk can stay a mast.

**What changed** (`canopy.js` only; cut `candles`, setting `skirts.candles`
with its group `skirts.cd`; `proto`, `pagodas` and `mast` untouched):
- `candles` is a copy of `proto` with `skirts.candles: 1`. With it on,
  `skirts()` takes a new guarded branch before the flutes and returns from it,
  so none of the proto's whorls, flutes or crossed spire are drawn.
- **A tuft** (`tuft()` in that branch) is a flute turned up and crossed into
  a bunch: `sheets` (3) sheets standing through its own axis, which leaves the
  stem up and out at `tilt` from the stem's way and bends a little further up
  toward its tip (`bend`). Each sheet's half-width is narrow at the foot
  (`neck` 0.25 of the full), widens to its fullest at `tm` (0.7) of the length
  (as length^0.8), and closes on a quarter circle to a blunt tip. So it is a
  club, fattest near its end. Both edges are toothed by the tree's `HAND`
  (count, notch, size spread, skew), with the points raked toward the tip so
  the sides are runs of small upward points. `teeth` (0.4) scales the hand's
  count down. Each sheet wears the proto's `fringe` in from both edges, by
  distance in world units (`paint` 0.15), so needles are the same size on a
  big tuft and a small one. Value runs dark at the root to light at the tip
  (`grade` [0.35, 1.2]).
- **Lighting:** a tuft is lit as part of the column's round body: its
  normals bend (`soft` 0.75) toward the direction from a point on the stem
  below it (`org` 1). `org` 0 lights it from a centre behind its own root.
  That was the first try, and it glared pale on up-facing sheets.
- **Placement:** tufts are set by where their **tips** fall. A tip sits on
  the column's outline at its height: radius `wide` (0.13 of the height),
  tapering by `taper` (0.15) up the column, rounding in over the foot
  (`base`) and closing in a round cap over the top `cap` (0.2). The root is
  the tip minus the tuft's length along its axis, pushed out onto the stem if
  it would cross it. Heights run evenly from `low` (0.1 of the height) to
  just over the leader's tip. Azimuths follow the golden angle, with jitter.
  Toward the cap the tufts stand more upright and get shorter.
- **Sizes:** each tuft's size is drawn lognormally (`vary` 0.35). One in ten
  (`big`) is about 1.5 times larger (`bigK`) and stands proud of the outline
  by `proud` (0.25) of its excess.
- **Core:** `core` (100) more tufts, shorter and darker (`coreS` 0.55),
  with their tips only `coreR` (0.3) of the way out. They fill the column's
  inside, so a gap between surface tufts shows shade, not stem.
- **Top:** `top` (5) tufts stand from the leader's end, one straight up and
  slightly bigger, the rest leaning 0.25–0.55 rad out, `topK` 1.4 times the
  usual length.
- Trunk: `habit=mast` as it is, no new habit. The crown starts at a tenth of
  the height, so only the flared foot shows.

**Rounds:**
1. *Prediction:* clubs of crossed sheets, aimed up-and-out at about 43°,
   tips on a narrow outline, will give a column with a lumpy edge.
   *Out* (`candles-r1-first.png`): the column came (about 3:1), but the
   tufts point at the camera and read as flat, crumpled rosettes. The fringe
   at `paint` 0.07 shows as nested contour bands. The big tufts (1.8×, half
   their excess proud) stick out as shelves. Some sheets facing up glare
   pale. The stem runs visibly up the middle.
2. *Prediction:* each of three rules changed alone fixes one thing:
   upright tilt (0.35) gives flame shapes in profile, deeper paint (0.3)
   removes the bands, lighting from the stem removes the glare.
   *Out* (`candles-r2-tilt-paint-light.png`, rows a, b, c): the tilt does
   it, and the tufts become upright flames. Deep paint removes the bands but
   turns the column wispy and see-through: the whole tuft is open fringe.
   Lighting from the stem darkens and evens the colour and removes the glare.
   Kept tilt 0.4, stem lighting, paint 0.15 between the two. Big tufts toned
   down (1.5×, proud 0.25).
3. *Prediction:* a second, inner set of tufts with tips at 0.55 of the
   radius will hide the stem. *Out* (sheet not kept): it mostly does, but the
   mass now reads as one crumpled surface. Separate tufts don't read,
   because the toothed edges zigzag everywhere and the long tufts overlap
   lengthwise. The leftover pale patches were the top cluster, which was
   still lit from behind its root. Fixed.
4. *Prediction:* shorter (0.075), fatter (0.55, fullest at 0.7) tufts read
   as separate bunches; with fewer teeth (0.4) and a stronger root-to-tip
   value they read as rounded bunches with dark between.
   *Out* (`candles-r4-tuft-shape.png`, a: shape only, b: shape with teeth
   and grade): shape alone helps a little. b is the first that reads as
   intended: discrete rounded bunches, each light at its tip and dark at
   its foot, with a lumpy outline all round. Adopted.
5. *Prediction:* pulling the core's tips in to 0.3 of the radius, with more
   of them and darker, hides the stem in the middle where it still showed.
   *Out* (`candles-r5-core.png`: coreR 0.55; coreR 0.3; coreR 0.3 with
   100 core tufts at 0.55 value, near; the last row is that one whole):
   the last hides the stem nearly everywhere, and the gaps between surface
   tufts are dark. Adopted as the default.

**What came out** (`candles.png`: seeds 92, 91, 12, 5; eye, then near): a
column about 3.5 times as tall as it is wide, its sides nearly parallel,
narrowing slightly upward and closing in a rounded, lumpy head. The surface
is a crowd of short upright clubs, each about a third as wide as it is long
at its fullest, light at its rounded top and dark at its foot. Between them
are small dark pockets, with the stem only faintly glimpsed. A few large
clubs stand out of the outline: low on seed 5's left, mid-left on 91. They
break the column's edge into a few big bulges over many small ones. The
column follows the mast's line, so seed 12 leans and seed 5's head is set
off-centre. 825 pieces a tree (proto 386–478), under twice the proto.

**Surprised:** setting tufts by where their tips fall, rather than by their
roots, gave the column's outline for free and kept it straight-sided. But it
left the middle hollow, because upright tufts root far below and outside the
stem. That is what made the core necessary. Also, a single tilt number
decides between "rosette" and "flame": at 43° from the stem's way the same
club seen from the side is a star, at 23° it is a flame.

**Not right yet:**
- Close up, each tuft still shows its three sheets as a faint star with
  nested ridges: the toothed edges of crossed sheets, plus fringe banding.
  The bunches read as bunches at tree distance, but close up they are folded
  paper more than needles.
- A sheet seen edge-on near the top occasionally reads as a pale shard
  (seed 12 upper left, seed 5 upper left).
- Seed 92's head and seed 5's upper third thin out a little: there are gaps
  to the sky between tufts there.
- The tuft count is fixed (`n` 170, `core` 100), not read off the column's
  area, so a taller or wider column would be sparser.
- The mast trunk is unchanged. A shorter, stouter trunk was not tried.

**Render:**
```bash
SEED=92 Q="habit=mast" CAM=eye,near DPR=2 node runs/028-foliage/tools/shots.cjs OUT/s92 '[{"n":"candles","o":{"cut":"candles"}}]'
```

**Proto check:** `proto` on seeds 92 and 91, `eye` and `near`, DPR=1,
rendered before any edit and again after all of them:
`ImageChops.difference(...).getbbox()` is `None` for all four images (386 and
462 pieces, as before).
