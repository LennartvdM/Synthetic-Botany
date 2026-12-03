## 028 — pine variation: dome

**Asked:** a broad, irregular dome, wider than tall, on a short trunk. The
trunk parts low into several limbs radiating up and out like the ribs of a
half-open fan. The canopy is many separate rounded bunches, one at the end
of each limb and its forks, of several sizes, with gaps and dark hollows
between them; where the bunches thin, the limbs show through.

**What changed:**

- `foliage.js`, new habit `dome`. Only sprout settings the wood already had:
  - `whorl` 6, `take` 0.15: the leader gives off a ring of six limbs at once,
    low (`first` 0.18 of a short leader, `tall` 0.55), each taking about a
    sixth of the strands. The leader goes on as one more, thinner limb.
  - The limbs leave at `spread` 0.85 and are lifted by `up` 0.35. `range` 0
    gives even forks (`share` 0.45).
  - They are held in a low, wide dome (`domeR` 0.92, `domeH` 0.95). `fall`
    0.6 (see round 7).
- `foliage.js`, tube option `t_axes` (default 0, so `mast` and the proto
  take the old path unchanged):
  - The wood is drawn as branching tubes, one round every line the sprout
    grew: the trunk and each limb, read from the grown recipe's
    `trunk`/`limbs` graph.
  - A tube's girth at each point is the share of the strands it still
    carries there (pipe rule), so it steps down past every limb that leaves
    it.
  - The segments of one line join by the plain least. Only where one line
    leaves another are they smooth-blended (`t_blend`).
  - The trunk keeps the proto's ridges and flared foot.
  - Handed on as `t.axes` (`{ line, r0, parent, at }` plus `rad` and `end`,
    the share still carried at the tip). `t.axis` is the leader's line.
- `foliage.html`: the dark pine bark colour is used for `habit=dome` too
  (it was keyed to `mast` alone; `mast` is unchanged).
- `canopy.js`, new `skirts.bunch` (default 0) and group `skirts.bu`, and a
  new cut `dome`. The cut is a copy of `proto` plus `bunch: 1`.
  - With `bunch` and `t.axes`, no whorls are walked up the stem. At the end
    of every axis sits a bunch of `n`≈11 (5–22) short flutes.
  - The flutes are spread evenly from straight up to a little below level
    (`lo`). Each leaves a point inside the bunch's middle (`sink`) and is
    turned a little the way its limb was going (`out`).
  - Each flute is set square to world up (its own `U`). Flutes are wider and
    fuller at the root than the proto's (`wide`, `root`).
  - Every flute is toothed by the tree's one `HAND`.
  - Size is `size`·height·(share carried at the limb's end)^`pow`. A lesser
    bunch whose middle falls within `apart`·(sum of sizes) of a greater is
    left out.
  - Flutes below level are darker (`under`).
  - The total is capped at `most` 230 flutes. Above that, every bunch is
    thinned evenly.

Cheats, said plainly: the tube wood is the pines' tube cheat extended to a
graph. The lines are the sprout's grown lines, not re-read off the settled
strands (those follow them by `hug`). A bunch is placed geometry, as the
skirts are; only where it sits and how large it is come from the wood.

**Rounds** (`dome-r1-rounds.png`: rows are rounds 1, 2, 3, 4 and 6, eye view;
`dome-r1-fall-range.png`: round 7):

1. *Prediction:* a ring of limbs from the sprout's `whorl`, with a bunch at
   every tip, will read as a fan with tufts. *Came out:* seen from above,
   the fan was right. From the side, the wood was white: its layer was read
   where the tube's line leaves the strands, and the page only paints pine
   bark for `mast`. The foot was a huge bell with clipped edges (flare times
   ridges, bounding box too tight). The limbs were lumpy, and the bunches
   were small and scattered, with one oversized bunch on the leader (sized
   by the leader's foot girth).
2. Bunch size by the share still carried at each limb's end; foot and wob
   cut down. *Came out:* still white, a tall fat trunk, a dense centre.
3. Bark colour fixed; `pow` 0.5→0.3, dome narrowed. *Prediction:* outer
   bunches as big as inner ones, so a closed dome. *Came out:* only 5–7
   bunches survived the `apart` cull, near-equal in size: a flat mat, not
   bunches.
4. *Prediction:* looser culling (`apart` 0.35) and more size spread (`pow`
   0.45) will give 15–25 bunches of clearly different sizes. *Came out:*
   yes, separate bunches with limbs between them (`apart` 0.25 was also
   tried; it scatters too much). But the tree was as tall as wide, on a
   long thick trunk.
5. Wood only: `first` 0.3→0.18, `spread` 0.55→0.85, `domeH` 1.1→0.95.
   *Prediction:* short trunk, fan wider than tall. *Came out:* yes. But the
   bunches, sized off height, were now small against the wider tree, and
   every limb was beaded.
6. *Found:* the beading was my own blending. Consecutive segments of one
   limb were smooth-unioned, which swells every joint. Now only separate
   limbs blend. Bunch `size` 0.42→0.6. *Came out:* smooth limbs and a broad,
   lumpy dome of bunches with dark gaps, the limbs reading through. One or
   two long thin limbs per tree still sagged out and down past the outline
   (seeds 91, 12).
7. *Prediction:* raising `fall` (thin shoots shorter) will pull those limbs
   in and close the outline. Range 0.45 / 0.6 / 0.75. *Came out:* at 0.6
   the dome closes, bunches stay separate and few limbs stray. At 0.75 the
   bunches merge into one mass and the gaps go. On seed 12 at 0.75 one limb
   hangs to the ground with a bunch on it. 0.6 is now the default.

**Surprised:** the beads. They looked like a bark texture for two rounds
before they showed themselves as a blending fault. Also, `fall` does more
than predicted: it changes how the bunches crowd, not only the outline.

**What came out** (round 1's result is now `dome-r1.png`, eye on top and low below; `dome-r1-above.png`):
- A short, flared, ridged trunk, about a third of the height. It parts
  almost at once into five to seven thick limbs leaning out at 40–60° from
  upright, each forking two or three times.
- The canopy is 20–25 rounded bunches, the largest about three times the
  smallest. They sit at limb ends from the middle out to the rim, and
  overlap into an irregular dome about 1.5 times as wide as tall.
- The limbs show through the gaps and under the rim. The flutes' undersides
  make dark hollows beneath each bunch.
- Every flute carries the tree's toothed hand, so the bunches' outlines are
  hooked points, not smooth balls.
- 904–924 pieces a tree (proto 386–462), within the twice-as-many allowance.

**How to render:**
`SEED=92 Q="habit=dome" CAM=eye,low DPR=2 node runs/028-foliage/tools/shots.cjs OUT '[{"n":"dome","o":{"cut":"dome"}}]'`
(any seed). Settings to play with: `skirts.bu.size`, `bu.apart`, `bu.pow`,
`bu.n`; the wood with `fall=`, `spread=`, `first=` in `Q`.

**Not right yet:**
- The piece count sits at the cap: `most` is what bounds it, so the large
  bunches lose flutes when a tree has many ends.
- Close up, a bunch is a heap of pointed flutes rather than a clearly
  rounded mass. Its lit top and dark underside do not yet separate as
  boldly as the style wants.
- A stray long limb still runs out past the dome on seed 91 (to the left)
  and on 5. The drawn trunk is a little thick and straight-sided for the
  "short" brief.
- The tubes are drawn from the sprout's lines, not re-read from the
  settled strands.
- The bunch flutes take world up for `U`, so a bunch does not lean with
  its limb.

**Proto check:** `proto` on `habit=mast`, seeds 92 and 91, `eye` and
`near` at `DPR=1`, rendered before any edit and after all of them:
`ImageChops.difference(...).getbbox()` is `None` for all four; pieces 386
and 462 as before.

## 028 — pine variation: dome, round 2: the bunches as balls

**Asked (review from the coordinating session):** keep the radiating limbs
and the trunk. The bunches read as scattered, spiky scraps of flute, so the
canopy has no masses. Wanted:
- each limb end carries a dense, rounded cluster with a domed, lit top and
  a shaded underside;
- clusters of several sizes, with dark gaps between them;
- from eye level, a cloud of distinct balls on the fan of limbs;
- toothed rims making each bunch's outline.

**Why round 1 failed, looking at it:** every flute in a bunch left the
middle and pointed out, so each bunch was a burst. Its outline was the
flutes' flicked tips, which read as spikes. Nothing in the bunch was a
closed surface, so it had no body to light. Each flute was lit by its own
planes, so there was no top-to-bottom shading across the bunch.

**Steps** (`dome-r2-rounds.png`: rows 2a–2e, eye view, seeds 92, 91, 12, 5):

- **2a.** *Prediction:* the flutes laid over a ball like shingles, rooted
  on it and running out and down along its surface with the ball's normal
  as their up, will close into a domed bunch with its eaves on the row
  below (`bu.ball`).
  *Came out:* less spiky, but each bunch hung like a rag, longer than
  round. It was lit flat, with no dome of light.
- **2b.** *Prediction:* lighting the ball flutes from the ball's middle
  (new guarded option `q.ball` on `flute`, as the crossed sheets are lit)
  gives a lit top and a shaded side; shorter, more outward flutes give a
  rounder outline.
  *Came out:* worse. The flutes went small and pale and the canopy turned
  to flakes. A flute is a thin ragged wedge, and a few dozen of them do not
  close into a body however they are laid.
- **2c.** *Prediction:* a closed core under the scales will make the mass.
  The core (`bu.core`) is one surface round the bunch's middle, slightly
  flattened (`flat`) and heaved in broad lumps (`lumps`). It is painted all
  over with the needle mat and lit as a round body from its middle. This
  is what the pinnacle entries found: a closed piece wearing the mat.
  *Came out:* distinct balls at last, of several sizes, with dark gaps and
  limbs between them. Two things broke:
  - About a third of the balls were nearly black. This is the same
    back-face lighting fault the crossed sheets had.
  - The cores carried meridian stripes, like paper lanterns, because their
    paint coordinate was constant across them.
- **2d.** Three fixes:
  - The cores are lit the same from both faces (`both`).
  - The mat is painted across as well as round.
  - The scale flutes are longer and more outward (`len` 1.3, `hang` 0.45),
    so their toothed eaves stand out past the core and make the rim.

  *Came out:* the wanted read. Every ball is lit on top and shaded beneath,
  the teeth make the outline, and the limbs show between the balls. Some
  rim flutes stood out as flat wings (seeds 91, 92).
- **2e.** `len` 1.0 against 1.3.
  *Came out:* 1.0 gives clean balls with weaker teeth; 1.3 gives strong
  teeth and some wings. The default is now 1.15. It was judged in the final
  render only, not separately.

**Surprised:** the shading carried no weight until there was a closed
surface under it. With scales alone, the light changes in 2b made the
canopy worse, not better.

**What changed** (`canopy.js` only; the wood is as in round 1):
- `skirts.bu` gains `ball` (default 0: round 1's radiating bunch). With
  `ball`, the flutes are laid as scales:
  - from `cap` to `low` (sines) over a ball of radius `ballR` of the
    bunch's size;
  - rooted at `skin` of its radius;
  - running out and down (`hang`), at `len` of its radius.
- `bu.core` (default 0): the closed, mat-painted, lumpy core under the
  scales, `core` of the ball's radius, `flat`, `lumps`.
- `flute` takes an optional `q.ball` (a point). When given, its planes are
  lit as a round body from that point (`soft` 0.85). Nothing else passes
  it, so every other cut is untouched.
- The `dome` cut sets: `bu: { ball: 1, core: 0.85, skin: 0.65, len: 1.15,
  hang: 0.45, n: 13, apart: 0.45, size: 0.66 }`.

**What came out** (`dome.png`: eye on top, low below; `dome-turn.png`):
- The same short, flared trunk parting into a fan of limbs.
- On the limbs, 12–20 rounded masses of three or four distinct sizes, the
  largest about two and a half times the smallest across. Each is a
  slightly flattened ball with a lit top, a darker side and a dark
  underside, its outline broken by toothed scale-eaves.
- Together they make an uneven dome, wider than tall, with dark gaps
  between the balls. Limbs run through the gaps and under them.
- 928–947 pieces a tree, within the twice-as-many allowance (the cores add
  one each).

**How to render:** as before:
`SEED=92 Q="habit=dome" CAM=eye,low DPR=2 node runs/028-foliage/tools/shots.cjs OUT '[{"n":"dome","o":{"cut":"dome"}}]'`.
`skirts.bu.len`, `core`, `hang` and `apart` are the settings to play with.
`{"bu":{"ball":0,"core":0}}` gives round 1's bunches back.

**Not right yet:**
- The core is smooth under its scales. Close up it reads as a painted
  ball with flaps on it, not a dense tuft.
- A few rim flutes still stand out as flat wings, most on seed 91's top
  ball.
- On seed 92 the overlapping balls merge into a busier mass than on the
  others.
- The balls are all one kind of round. They do not lean or lengthen with
  their limb, which may want doing.
- The piece count is at the cap. The stray long limb on seed 91 is
  unchanged.

**Proto check (round 2):** `proto` on `habit=mast`, seeds 92 and 91, `eye`
and `near` at `DPR=1`, against the images rendered before any edit:
`ImageChops.difference(...).getbbox()` is `None` for all four; pieces 386
and 462.

## 028 — pine variation: dome, round 3: clumps, not spheres

**Asked (by the asker, on round 2):** the spheres don't look good, too
synthetic.

**Why, looking at them:** four things gave it away.
- Every bunch was a near-perfect sphere, and all were the same shape.
- The mat-painted core was the visible surface, lit as a smooth gradient
  that reads as airbrushed.
- The core, not the toothed flutes, made each bunch's outline.

**Prediction:** if a bunch is a clump of lobes and not one ball, the round
shapes go. That means:
- a few bulges pushed out at random above its middle, its underside drawn
  in flat, and each bunch squashed and drawn out along its limb by its own
  share;
- the core smaller and in shade, so it is the bunch's dark inside and not
  its skin;
- twice as many scale flutes, without linings to keep the piece count
  (`bu.nolin`), following the lobed shape.

The outline will then be teeth, the clumps uneven, and the bunches
different from one another.

**Steps** (`dome-r3-rounds.png`: rows r2, 3A, 3B, 3A2, 3A3, eye view,
seeds 92, 91, 12, 5; `dome-r3-close.png`: 3A on the left against 3A3 on
the right, seeds 12 and 5):
- **3A** (4 lobes, core 0.65 at shade 0.7, 24 flutes): no spheres left.
  Lumpy clumps still separate on seeds 12, 5 and 91 and run together on 92.
  Close up, the core still shows inside each clump as a soft ball. Flutes
  on the upward lobes stand out as flat paper flags.
- **3B** (5 bigger lobes, smaller core, longer flutes): merges into one
  flaky mass; no bunches left.
- **3A2** (3A, kept further apart and larger). *Predicted:* separation
  back. *Came out:* the opposite. Fewer, bigger clumps overlap into one
  canopy, with more flags on top.
- **3A3** (3A, scales laid flatter along the surface, `hang` 0.45→0.6;
  core darker, `coreShade` 0.55). *Came out:* the flags mostly lie down
  into shingled, layered scales. The core recedes into shadow, and the
  clumps read as tufts of toothed scales over a dark inside. This is now
  the default.

**Surprised:** spacing the clumps further apart made them merge. Larger
clumps grow into each other faster than the spacing opens.

**What changed** (`canopy.js` only):
- `bu.lobes` (default 0: the plain ball), with `lobe` as the bulges' size.
  Core and scales both follow the lobed shape. Each bunch also gets its own
  squash and stretch along its limb.
- `bu.coreShade` (default 0.95, round 2's value).
- `bu.nolin`: ball flutes without linings, through a guarded `q.nolin` on
  `flute` that nothing else passes.
- The `dome` cut is now: `bu: { ball: 1, core: 0.65, coreShade: 0.55,
  lobes: 4, nolin: 1, skin: 0.65, len: 1.15, hang: 0.6, n: 24, most: 420,
  apart: 0.45, size: 0.66 }`.

**What came out** (`dome.png`, `dome-turn.png`; round 2 is kept as
`dome-r2.png`, `dome-r2-turn.png`):
- The same trunk and fan of limbs, carrying uneven clumps of layered,
  toothed scales with dark insides.
- Clumps are of several sizes and no two the same shape. Their outlines
  are broken by teeth, not by a ball's edge.
- They separate with limbs between them on seeds 12 and 5, less on 91, and
  run together on 92.
- 856–865 pieces a tree.

**Not right yet:**
- The clumps are less distinct than round 2's balls. Seed 92's canopy is
  close to one mass again.
- A few flags remain, most on seed 91's top.
- Where a core shows between scales, it still has a smooth gradient.
- The scales without linings look papery at their edges when seen from
  the side.

**Proto check (round 3):** `proto` on `habit=mast`, seeds 92 and 91, `eye`
and `near` at `DPR=1`, against the images rendered before any edit:
`getbbox()` is `None` for all four; pieces 386 and 462.

## 028 — pine variation: dome, round 4: the trunk is the proto's trunk

**Retracted** (see "round 4: rooted" below): this round was held and is retired unmerged. Its `t_grown`
tube had no roots: it stood on the tube's bell like every tube trunk.

**Asked (the user's rule, passed on by the coordinating session):** no new
trunks built from scratch and no new textures. The trunk has to be the
proto's own trunk system; its topology may change, but it must stay that
system, which is also how the roots are handled. Otherwise it reads as an
asset flip from another game.

**Retracted** (removed from `foliage.js`, not left at a default):
- `t_axes` and `t_blend`, the branching-tube system of rounds 1–3. It had
  its own girth rule (a pipe rule stepping down past every limb), its own
  smooth-min joins, ridges on the leader only, and its own foot read off
  the recipe's trunk. That is a second way of drawing wood beside the mast's
  tube. Its girth stepping and the joint fix of round 1's round 6 go with
  it.
- Kept from it: only the hand-off to the canopy, `t.axes` with `end`, now
  built inside the mast's tube.

**Prediction:** if the stem is the mast's own tube (its line read off the
strands as the proto reads it) and every limb is drawn by that same tube on
the lines the sprout grew, the wood will gain the mast's ridged spiral
skin, flared foot and wobble. Its limbs will taper with height as the
stem's girth does, so the high limbs will be thin. The fan's shape and the
clumps will not change.

**What changed** (`foliage.js`; `canopy.js` unchanged):
- New tube option `t_grown` (default 0), inside the mast's own `if (T.tube)`
  block.
  - The limbs are the recipe's grown `limbs`, each starting from the
    nearest point of the line it left.
  - Each is drawn exactly as parasol's forked limbs are: the stem's `rad`
    at that height, times `limbR`·√(share of the strands it carries), with
    the stem's ridges, spiral and wobble, smoothly joined to the stem
    (k 0.015).
  - The foot, flare, knots and roots are the stem's, untouched.
- `t.axes` (`{ line, r0, parent, at, end }`, [0] the stem) is handed on
  for the bunches, as before.
- `habit=dome` takes the mast's tube dials (`ridges` 3, `ridge` 0.6, `wob`
  0.2, `flare` 0.5, `slim` 1.3) with `grown` 1, `limbR` 2. Its bark is the
  mast's colour, as before.

**Varied** (`dome-r4-limbR.png`, low view): `limbR` 1 against 2.
- At 1, with the stem's girth thinning by height, the limbs are thin
  sticks under the clumps and the fan barely reads.
- At 2 they read as limbs. 2 is the default.

**What came out** (`dome.png`, `dome-turn.png`; round 3's wood is kept as
`dome-r3.png`):
- **Trunk:** short, with the mast's flared foot and bark. It is a little
  slimmer than round 3's and, on seed 91, leans, since its line is read
  off the strands.
- **Limbs:** they leave it in the same fan. They are thinner and more
  tapered than before, rounder in section, and wear the faint spiral of
  the stem's ridges.
- **Canopy:** the clumps are unchanged in kind.
- Pieces 853–866.

**Not right yet:**
- At this scale the mast's ridges are faint on the limbs: they are scaled
  to the limb's girth, and the limbs are thin.
- Limbs that leave other limbs join them by the plain least, as in
  parasol, so a fork has no swelling.
- High limbs taper fast because the stem's girth-by-height does. The
  fan's outer forks are twig-thin.
- The `trunk` camera sits inside this low canopy and shows only foliage.

**Proto check (round 4):** `proto` on `habit=mast`, seeds 92 and 91, `eye`
and `near` at `DPR=1`, against the images rendered before any edit:
`getbbox()` is `None` for all four; pieces 386 and 462.

## 028 — pine variation: dome, round 4: rooted

**Asked (ROOTS.md, the user's ruling passed on by the coordinating
session):** a trunk without roots is no trunk. Every tube trunk is
disqualified, dome's among them. Draw the grown wood as it grew, roots
included, kneaded from the trunk topology for this species: a short trunk
parting low into a fan of limbs. No tube, no stand-in round a line, no
shape put in. The gate is roots visible at `footw` with `bare=1` on seeds
92, 91, 12 and 5.

**Retracts:**
- Rounds 1–3's wood (`t_axes`) and the held round above (`t_grown`).
- Nothing in the canopy: the round-3 clumps (`bu.ball`, `core`, `lobes`,
  `nolin`) stay, and the bunches now read `t.axes` off the grown wood.

**Started from:** `pines/all` merged in, taking its side on conflicts.

**4a. Prediction:** the `dome` habit with its tube removed and nothing
else changed (`foot` 0.075, 40 strands, `perch` the default 1.9, `roots`
0.3, `feet` 5) will show its own roots. The wood will part low into about
six bundles, as the lines did.
*Came out:* roots on every seed, a skirt of them running out over the
ground. But the trunk is slender, and roots and twigs alike fray into
twisted ribbons and broken dashes. A strand is about one mesh cell thick
(foot radius 0.075 over 40 strands), the fraying the mast's stem had.
Forty thin roots, not a beefy foot (`dome-r4-rounds.png`, top row).

**4b. Prediction:** fewer, fatter strands (`strands` 24, `foot` 0.14) will
make every strand about 2.5 cells thick. Roots and limbs will be solid
cords, the trunk stout, the roots fewer and thicker.
*Came out:* yes to all of that. The trunk is now a thick, hourglass body.
Two things broke:
- **Stilts:** the foot sits high (`perch` 1.9 × 0.14 ≈ 0.27 above ground),
  so the roots arch down to the ground as stilts, under a lifted body.
- **Horns:** the limbs are fat at the base and pointed, a crown of horns
  (middle row).

**4c. Prediction:** `perch` 0.6 (as mound uses) will set the foot on the
ground, and the roots will splay over the surface from a swollen base.
*Came out:* yes. A short, stout trunk widens into a buttressed foot, and
eight to fourteen roots run out over the ground, thick where they leave
and thinning outward, some forking (bottom row).

**4d.** The whole tree, then `spread` 0.85→1.1 and `up` 0.35→0.2.
*Prediction:* the limbs open into a wider fan, and the canopy goes lower
and wider. *Came out:* yes, a broad, low dome. The clumps run together
more than on the tube wood, though: the grown limbs end in more, closer
tips, so the clumps overlap.

**Surprised:**
- The fraying was not a mesh problem to work round but a girth one: the
  same wood with fewer, fatter strands is solid.
- The first thing that read as beefy was the stilted foot of 4b. Setting
  `perch` turned stilts into buttresses.

**What changed:**
- `foliage.js`, the `dome` habit:
  - no `t` (no tube);
  - `stems: { sub: 3 }` (mound's reader: the leader and the shoots off it,
    three deep, read off the grown strands as `t.axes`/`t.axis`);
  - `pine: 1` (the dark pine bark);
  - `foot` 0.14, `perch` 0.6, `strands` 24, `spread` 1.1, `up` 0.2.
  - Everything else is as round 1 grew it: `whorl` 6, `take` 0.15, `first`
    0.18, `tall` 0.55, `roots` 0.3, `feet` 5, `domeR` 0.92, `domeH` 0.95,
    `fall` 0.6, and the rest.
- `canopy.js`: unchanged. `stems` hands on no `end`, so a bunch is sized
  by its limb's share of the strands where it leaves (`r0/R0`), the
  fallback that was already there.

**Query:** `Q="habit=dome"`, cut `dome` (cameras `eyew`, `loww`, `turnw` for
the whole tree; `bare=1` with `footw`/`foot` for the wood).

**What came out:**
- **Wood** (`dome-roots.png`: top row grown, bottom row the old tube at
  the same camera, which stands on its smooth bell):
  - a short, stout trunk, about as tall as it is wide at the foot;
  - it swells into a buttressed foot from which eight to fourteen roots
    splay out over the ground on every seed;
  - just above, it parts at once into a fan of thick, tapering limbs that
    lean out and up.
- **Whole tree** (`dome.png`: eyew on top, loww below; `dome-turn.png`):
  a broad, low dome of lobed clumps, wider than tall. The fan of limbs
  shows under the canopy's rim, and the roots under the trunk. 828–854
  pieces.

**Gate:** roots visible at `footw`, `bare=1`, on 92, 91, 12 and 5. Passed
on all four (`dome-roots.png`, top row).

**Not right yet:**
- The clumps merge more than they did on the tube wood. The dome reads as
  one lumpy mass with hollows, not as separate bunches.
- Close to the foot, a few thin strand ends still fray to ribbons at root
  and twig tips.
- The limbs are horn-shaped (fat, then pointed) more than branching.
- Seed 5's lower limbs reach out and down, under the rest.

**Proto check:** `proto` on `habit=mast`, seeds 92 and 91, `eye` and
`near` at `DPR=1`, against the images rendered before any of this work:
`getbbox()` is `None` for all four; pieces 386 and 462.

**Tube code dome added earlier, which can be retracted at merge:**
- `foliage.js`: the `if (T.tube && T.axes)` block ("`axes`: SEVERAL
  STEMS"), with options `t_axes` and `t_blend` in `T` and its `segs`/
  `smin`/`wood` closure. Nothing uses it any more.
- `foliage.js` on the held `pines/dome` round only: `t_grown` and `limbR`
  (that round's `limbAt`/`woodT`). These were never merged into
  `pines/all`; any `t_grown` there belongs to another variation.
