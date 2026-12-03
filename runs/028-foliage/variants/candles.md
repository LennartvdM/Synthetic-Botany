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

**Retracted (by round 2 below):** the defaults and `candles.png` described above. The round-1 tree is still reachable with `skirts.cd` set back to `{form: 0, n: 170, core: 100, len: 0.075, fat: 0.55, neck: 0.25, tm: 0.7, teeth: 0.4, grade: [0.35, 1.2], orgDn: -1, pick: 0}`; its sheet is `candles-r5-core.png`, last row.

**Render:**
```bash
SEED=92 Q="habit=mast" CAM=eye,near DPR=2 node runs/028-foliage/tools/shots.cjs OUT/s92 '[{"n":"candles","o":{"cut":"candles"}}]'
```

**Proto check:** `proto` on seeds 92 and 91, `eye` and `near`, DPR=1,
rendered before any edit and again after all of them:
`ImageChops.difference(...).getbbox()` is `None` for all four images (386 and
462 pieces, as before).

## 028 — pines: candles, round 2

**Asked (review of round 1):** the column is right; the tufts are not.
Each reads as a crumpled rosette, with scratchy concentric lines: the
fringe is painted round in rings, not from base to tip. Pale grey-white
patches are scattered over the column. From far off, the many small tufts
blur into noise. Wanted: fewer, bigger, clearer tufts, each a readable
rounded flame or bunch pointing up and out; the fringe running along its
length to the tip, with the toothed tips making its outline; no pale
patches; a few big tufts standing out from small ones.

**Why, found in the code:** the rings came from the painting's coordinate.
It was distance in from the *nearest edge*, and every edge was toothed, so
the fringe's bands followed every tooth and stacked up as contours. The
pale patches were not back faces: these sheets already carry `both: 1`
(rim 2). They were the soft normals. Each tuft was lit from a centre on the
stem 0.1 of the height below its tip, so its upper part faced up into the
key light. That is the spire's old glare again.

**Rounds:**
6. *Prediction:* a tuft whose top is a dome cut across into the hand's
   teeth, with plain straight sides, painted by distance *down from that
   top*, will read as one bunch combed upward. Its sprays will run root to
   tip and end in its points, and the rings will go. Separately, lighting
   from the stem at the tip's own height (`orgDn` 0) will remove the pale
   patches. Fewer, bigger tufts (85 and 45 core, length 0.13) will stop the
   blur.
   *Out* (`candles-r6-tipped.png`; rows: new form only, then lit at the
   tip's height, then fewer and bigger; the last row near): the form does
   it. The rings are gone, and every tuft is an upright bunch of combed
   fringe ending in points. Lighting at the tip's height removes the pale
   patches but darkens everything. Fewer, bigger tufts read clearly, but as
   spiky crowns, not rounded ones, and too dark.
7. *Prediction:* a rounder dome (0.5) with shallower notches (0.15), and
   a club fattest higher up (`tm` 0.85, `fat` 0.4), gives rounded flame
   tips. A lighter grade lifts the darkness.
   *Out* (`candles-r7-dome.png`): rounded bunches, each like a flame or a
   bud, with a fringe of small points round its top. **Broke:** a diagonal
   spiral now runs round every column. The golden-angle azimuths with
   evenly stepped heights make visible spirals (parastichies), and with
   big tufts they dominate. Jitter of ±1 rad did not break them.
8. *Prediction:* fully random azimuths break the spiral.
   *Out* (`candles-r8-random.png`): they do, but random clumps leave
   notches and holes (seed 92 mid-column, seed 5's foot) and one stray
   tuft beside seed 5's head.
9. *Prediction:* best-of-10 random placement on the column's surface (the
   try farthest from tufts already placed, measured round and up: `pick`)
   spreads tufts evenly, with neither spiral nor holes. Lighting from 0.08
   of the height below the tip, not level with it, brings the faces back
   to the proto's value without the glare.
   *Out* (`candles-r9-pick.png`): both as predicted. The column is evenly
   covered by distinct bunches and the stem is hidden. A small pale spot
   remained at the crown on seeds 12 and 5, from the straight-up top tuft.
   Raising its lighting centre to 0.6 of its length above the leader's tip
   cleared it but turned the crown nearly black. Settled at 0.3.

**What changed** (`canopy.js`, `skirts.cd`; round 1's code is all still
there behind `form: 0`, `orgDn: -1`, `pick: 0`):
- `form` 1: the tipped tuft above, with `dome` and `tdeep`. The teeth
  across the top come from the same `HAND`, and `teeth` 1 gives about the
  hand's count across.
- `orgDn`: how far below the tip, as a share of the height, a surface
  tuft's lighting centre on the stem sits.
- `topS` and `topUp`: the top cluster's value, and how far above the
  leader's tip (as a share of a tuft's length) its lighting centre sits.
- `pick`: best-candidate placement. `azj`: the old golden-angle jitter,
  kept for `pick` 0.
- New defaults: `n` 85, `core` 45, `len` 0.13, `fat` 0.4, `neck` 0.3, `tm`
  0.85, `big` 0.15, `bigK` 1.6, `proud` 0.3, `dome` 0.5, `tdeep` 0.15,
  `grade` [0.55, 1.2], `orgDn` 0.08, `pick` 10, `form` 1, `topS` 1, `topUp`
  0.3.

**What came out** (`candles.png`, re-rendered: seeds 92, 91, 12, 5; eye,
then near): a column about 3.5 times as tall as wide, made of about 85
upright bunches with 45 darker ones inside. Each bunch is a straight-sided
club, narrow at its foot and fullest near its top. The top is a low dome
fringed with five or six short upward points. Its fringe runs in streaks
from the foot to those points, dark at the root and light toward the tip.
Tufts overlap like scales, each one's foot tucked behind the tips of those
below. The outline is lumpy all over, with one bulge per tuft. A few big
tufts (about 1 in 7, 1.6×) stand out as fat bulges: low on seeds 92 and 5,
mid-height on 12. The head is a crown of five upright bunches. The stem
shows only as a sliver here and there and at the flared foot. 405 pieces a
tree: about the proto's count, half of round 1's.

**Surprised:** the rings were never in the texture. They came from
measuring the painting from a toothed edge. And the golden angle, which
makes evenly spread points, makes an obvious spiral once the tufts are big
enough to see one by one.

**Not right yet:**
- The column follows the mast's S-bends, so seeds 12 and 5 read as
  twisting or leaning columns. That is the mast's line, not the tufts.
- Close up, the fringe on a big tuft shows fine horizontal chevron streaks
  where the painting is stretched across the width.
- A faint glint remains at seed 5's crown.
- The foot of the column comes nearly to the ground on seed 92, so the
  "short trunk" is barely there.

**Render:** unchanged:
`SEED=92 Q="habit=mast" CAM=eye,near DPR=2 node runs/028-foliage/tools/shots.cjs OUT/s92 '[{"n":"candles","o":{"cut":"candles"}}]'`

**Proto check:** `proto` on seeds 92 and 91, `eye` and `near`, DPR=1,
against the renders kept from before any edit: `getbbox()` is `None` for
all four, after the final change.

## 028 — pines: candles, round 3: tufts in bunches

**Observed (by the asker):** "the flutes feel detached, it's neither a flow
nor their own thing, more like a large chain link."

**Why, as seen in the round-2 sheet:** every tuft was the same club, the
same lean, rooted on its own, and the best-candidate placement set each one
the same distance from its neighbours. So the surface was a regular lattice
of near-identical ovals, interlocked tip over foot like links of mail.
Nothing joined one tuft to the next: no flow. And no tuft or group stood out
as a mass: not their own thing either.

**Prediction:** if the tufts grow in bunches, several leaving one foot and
fanned round the stem's way, then within a bunch they flow from a shared
root, and each bunch is its own fan-shaped mass. The gaps then fall between
bunches, not between every tuft, and the lattice breaks because bunches
differ in size and count.

**What changed** (`canopy.js`, `skirts.cd`; `group` 0 gives round 2's
tree back exactly):
- `group`: the column's surface gets about `n`/`group` seats (still spread
  by `pick`). At each seat the first tuft is set as a lone one was, its tip
  on the outline. Then 0 to 2·`group`−2 more tufts leave the same foot,
  each fanned alternately left and right by `fan` (more for each further
  pair), leaning further out by `lean`, 55–85% as long, and shorter again
  per pair outward. A seat that drew a big tuft makes a big bunch.
- New defaults: `group` 3.5, `fan` 0.6, `lean` 0.1, `n` 130, `core` 60,
  `coreR` 0.5, `coreS` 0.5. Pieces 657–717 a tree.

**Rounds:**
10. *Out* (`candles-r10-bunches.png`; rows: round 2 as it was, `group`
    2.5, `group` 3.5 with `fan` 0.6, the last near): the bunches read as
    masses at once, each a fan of flames from one foot, and the lattice is
    gone. But at the old count the column opened up and the stem showed
    between bunches. Side tufts leaning 0.12–0.37 further out faced up and
    caught light as pale glints.
11. *Prediction:* more seats (130 tufts in all), a fuller core set further
    out (60 at half the radius), and less extra lean (0.05–0.15) close the
    column without losing the bunches, and remove the glints.
    *Out* (`candles-r11-bunches-denser.png`; rows: core at 0.3 of the
    radius, core at 0.5, eye then near): with the core at half the radius
    the column closes. It reads as a stack of fused fans, each bunch one
    shape with its tufts' points making its rim, and bunches of clearly
    different sizes. Adopted.

**What came out** (`candles.png`, re-rendered): a narrow column, about 3.5
times as tall as wide, built of about 37 bunches. Each is two to six upright
flames fanned from one foot, the middle one longest, so a bunch is a
tulip-like or cupped-hand mass, closed at the root and open at its
toothed rim. Bunches overlap up the column with dark between them. Their
sizes vary a lot: seed 12 has one huge bunch at two-thirds height, seed 92
a broad one low down. The head is one large bunch.

**Surprised:** the same tufts, only regrouped, change the reading from a
surface (mail) to a stack of objects. And grouping needed a deeper core
than lone tufts did: fanned bunches leave wider holes between them than an
even lattice does.

**Not right yet:**
- The head bunch is darker than the body: it is lit from a point above
  the leader's tip, so its faces turn down. Seed 92's and 91's crowns read
  as dark tulips.
- A few one-tuft "bunches" float alone at the edge (seed 5 left, seed 12
  near left), reading as stray pods.
- The stem still shows low on seed 12 and in a slot on seed 92.
- The column follows the mast's S-bends, so seed 12 reads as a twisted
  stack.

**Proto check:** unchanged: `proto` seeds 92 and 91, `eye` and `near`,
DPR=1, `getbbox()` `None` for all four, after the final change.

## 028 — pines: candles, round 4: rooted

**Asked (ROOTS.md):** a trunk without roots is disqualified. Candles stood
on `habit=mast`'s tube, a smooth bell with no roots. Grow a trunk for this
species from the grown wood's topology, roots included. No tube, no copying
the mast's wood as it is, no shape put in.

**Retracted:** every earlier section's "Render" line (`Q="habit=mast"`) and
its trunk. The tufts, bunches and column of rounds 1–3 stand, now on
`habit=candles`.

**The species' trunk, decided:** a candlestick. The column of tufts hides
nearly all of the trunk, so what shows is the foot. It should read as a
stand: one stout straight leader on a swollen foot that parts into a few
thick, short roots splayed round it like legs. Not a spur, not a bell.

**Rounds:**
12. *Prediction:* the mast's topology (one leader the whole height, limbs
    only at the top), kneaded: twice the foot girth (`foot` 0.13 against
    0.07), twice the strands (36), a lower perch (`perch` 1.0), five root
    families (`feet` 5) leaving five ways (`clumps` 5), roots longer than
    the mast's spur (`roots` 0.22), and the few top limbs held steep and
    short (`up` 0.9, `spread` 0.5, `reach` 0.35) so they stay inside the
    column. That gives a stout pole on a rooted foot.
    *Out* (`candles-r12-rooted-first.png`: footw, foot, eye, wood alone):
    roots on every seed. Seed 92 has four or five splayed evenly, 91 three,
    12 two that curve forward like hooks, 5 three. The trunk is a long
    taper to a spike, no limbs showing. But the roots are thin against the
    stout trunk, so the foot reads as a post with wires, not a stand. And
    the foot's strands tear apart into flaps with dark slits (91, 12).
13. *Prediction:* letting more of each strand's girth leave as surface root
    (`grip` 0.8 against 0.5, with `collar` 1.25 so `collar`×`grip` stays
    about 1) thickens the roots and buttresses the foot into them.
    Separately, less winding (`twist` 0.8 against 1.5) stops the tears.
    *Out* (`candles-r13-grip.png`: before; grip; grip with less twist):
    grip does it. The roots are thick at the foot and taper outward, and
    the foot flares down into them. Less twist changed the tears little and
    left a stray fragment floating off seed 5's trunk, so it was not kept.
    (A first try passed `grip` and `collar` in the page query, where
    neither is read. That render was identical and is not kept; they are
    set in the habit's `g`.)
14. *Prediction:* the canopy, reading the grown leader through `axes`
    (ancient's line reading), stands on the wood unchanged.
    *Out* (`candles-r14-canopy-on-wood.png`): it does. The column is
    straighter than on the mast, whose tube line carried an S. The roots
    show under the column on every seed. **Broke:** the grown leader runs
    higher than the column's closing cap fills, so the head bunch sat on a
    bare neck of leader above the column (92, 91, 5).
15. *Prediction:* setting the head cluster's foot deeper into the column
    (`cd.topSink` 1.1 tuft lengths below the leader's tip, against 0.45),
    with the cap closing over a shorter top (`cap` 0.14 against 0.2), joins
    head and column.
    *Out* (`candles.png`): the neck is gone, and the head is a cupped bunch
    growing out of the column's top.

**What changed:**
- `foliage.js`: habit `candles`, a new one (the mast is untouched):
  `w: { foot: 0.13, perch: 1.0, tall: 1.9, first: 0.8, share: 0.15, up:
  0.9, plumb: 2.5, spread: 0.5, strands: 36, every: 0.15, reach: 0.35,
  twig: 0.3, range: 0, lengths: 0, kink: 0.2, wander: 0.1, roots: 0.22,
  feet: 5, taper: 0.75, domeR: 0.45, domeH: 2.1, high: 2.0, wide: 0.95 }`,
  `g: { twist: 1.5, clumps: 5, grip: 0.8, collar: 1.25 }`, `axes: 1`,
  `pine: 1`. It reads its lines through the existing `axes` block, adds no
  code, and has no `t`, so no tube.
- `canopy.js`: `cd.topSink` (default 0.45, as before) and, in the `candles`
  cut only, `cd: { topSink: 1.1, cap: 0.14 }`.

**What came out** (`candles-roots.png`: top row the grown wood at `footw`,
bottom row the old tube at the same camera; `candles.png`: whole tree, eye
and near): the trunk is a straight, thick pole, ridged and seamed where its
strands lie together, swelling at the foot into a skirt that parts into
three to five roots. They are thick where they leave and run out a tree's
width or so over the ground, tapering to points; some dip into it at their
ends. Seed 92's spread nearly all round like a stand's legs, 91's three
fan to one side, 5's run out wide left and right, and 12's two curve
forward like hooks. The tube row has the same smooth bell on every seed.
Whole, the column of bunches stands on that foot: about a fifth of the
height of bare trunk shows above the roots, and the roots splay out beyond
the column's width.

**Surprised:** the grown leader is straighter than the tube's line was,
even though the tube was read off grown wood. The mast's thin bundle
wandered, and a fat one barely does. So candles lost its S-bends for free.

**Not right yet:**
- Seed 12 has only two visible roots, both on one side. The trunk looks
  propped rather than stood. The other root families go straight down.
- Strand seams and small tears show on the foot close up (dark slits on
  91, 12, 5), which reads as split wood rather than bark.
- The leader's last part, above the old `cut`, is drawn. It is hidden in
  the head bunch on these seeds, but nothing stops it from showing.
- Stem still shows in slots low on seeds 12 and 5.

**Render:**
```bash
SEED=92 Q="habit=candles" CAM=eye,near DPR=2 node runs/028-foliage/tools/shots.cjs OUT/s92 '[{"n":"candles","o":{"cut":"candles"}}]'
SEED=92 Q="habit=candles&bare=1" CAM=footw,foot DPR=2 node runs/028-foliage/tools/shots.cjs OUT/s92 '[{"n":"candles","o":{"cut":"candles"}}]'
```

**Proto check:** `proto` on `habit=mast`, seeds 92 and 91, `eye` and
`near`, DPR=1, against the renders from before round 1: `getbbox()` `None`
for all four, after the final change.

**Tube code from this variation that can be retracted at merge:** none.
Candles never added tube code. It used `habit=mast`'s tube as it was. Its
own code is all canopy (`skirts.candles`, `skirts.cd`, `tuft()` in
`skirts()`), and none of it reads `T` or the tube.
