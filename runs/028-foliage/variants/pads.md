## 028 — pine variation: pads

**Asked:** a tall, clean, mostly bare stem with four to seven long limbs,
each running out nearly level and perhaps rising a little at its end. Each
limb ends in a flat cloud pad: broad and shallow, much wider than thick,
with a slightly domed top and a flat or gently hollow underside. The pads
sit at different heights and point different ways, with daylight between
them, and a smaller pad forms the crown. The pad is to be made of flutes
splayed flat in a rosette round the limb's end, overlapping like roof
tiles, their toothed rims making its ragged edge. The limbs are real tubes,
handed on as `t.axes` and read off the grown wood.

**What changed:** *(the `pads` habit, `t_limbs` and the `foliage.html` edit are retracted in Round 3, below)*
- `foliage.js`, habit `pads`. The mast's sprout, changed so the wood itself
  parts: it first forks at 0.48 of the leader (mast: 0.85) and the forks are
  closer (`every` 0.05). There are no corners or spurs (`kink` 0, `range`
  0), and the limbs leave nearly square (`spread` 1.45) with almost no lift
  (`up` 0.05). It has more strands (28) and a little more foot (0.08). The
  stem is the mast's tube, less tapered (`slim` 1.0), and the hidden top
  is shorter (`cut` 0.06, since there is no spire).
- `foliage.js`, tube option `t_limbs` (default 0). Each limb that leaves the
  leader is followed out along its sprouted line. At each step its middle is
  read off the grown strands: the weighted middle of the strand points in a
  thin slice square to the limb, near that step. Reading starts once the
  limb is clear of the leader's strands, and the foot is the leader's own
  line at the height where the limb leaves. The line is smoothed six passes.
  It is drawn as a plain tube, `limbR` (0.95) of the stem's radius there,
  thinning to `limbTip` (0.45) of that, and smooth-unioned into the stem.
  Limbs are skipped if they leave above the drawn stem (they would float),
  or if their tip is less than `limbMin` (0.15) out from their foot.
  `t.axes` = `[{ line, r0, parent: -1, at: 0, top }, { line, r0, parent: 0,
  at, count }, ...]`. `top` is the drawn stem's height. `t.axis` is
  untouched.
- `canopy.js`, `skirts.pads` (default 0) with `skirts.pd`. With `t.axes`
  present, no tiers are put on the stem. Each limb's tip gets a pad, and the
  drawn stem's top gets one `pd.crown` (0.6) of the size. A pad is
  `pd.rings` (4) rings of the proto's own toothed flutes, laid flat round
  the end (their `U` is the world's up):
  - The outer ring has about `pd.n` (6) flutes. Each ring inward has fewer
    and shorter flutes (to 0.36 of the length), turned half a flute.
  - Each ring stands higher, up to `pd.dome` (0.28) of the pad's reach,
    rising fastest over the outer rings. Each ring's tips lie over the roots
    of the ring outside it, and the top is a low dome.
  - The flutes barely sag (`pd.sag` 0.12) and flick up a little (`pd.up`
    0.2).
  - Their planes fall at `pd.fold` (0.35) of the usual fold.
  - They are `pd.wide` (1.9) times as wide, so neighbours overlap heavily.
  - They reach `pd.out` (0.3) further on the side away from the stem.

  Pad reach is `pd.size` (0.17) of the height, scaled by the square root of
  the limb's reach.
  - `flute()` takes `q.fold`, a multiplier on its fold. It is absent for
    every other caller, which then fold exactly as before.
- `canopy.js`, cut `pads`: a copy of `proto` with `skirts.pads: 1`.
- `foliage.html`: `habit=pads` gets the pines' dark bark, as `mast` does.

**How to render:** *(retracted in Round 3; use the command there)* `Q="habit=pads"`, cut `pads`:
`SEED=92 Q="habit=pads" CAM=eye,low DPR=2 node runs/028-foliage/tools/shots.cjs OUT '[{"n":"pads","o":{"cut":"pads"}}]'`

**Rounds** (`pads-rounds.png`, seed 92 unless marked):

1. *Wood.* Prediction: a later first fork, closer forks and level spread
   will give a pole with 4–6 level limbs.
   - Came out: 4–6 limbs on the four seeds, mostly level, some lifting at
     the tip, one drooping on seed 91. The stem keeps the mast's S-bend and
     reads beefier, with a flared foot.
   - Broke: on seed 91 a limb that leaves above the drawn stem's end hung
     in the air. Limbs leaving above the stem are now skipped.
   - Surprised: the node probe of the sprout disagreed with the browser
     until it was given the level ground. The ground consumes the random
     stream.
2. *First pads:* three rings of nine flutes, near-level, flicking up by
   half.
   - Prediction: broad discs with toothed rims, but they may read as
     rosettes, since radiating flutes leave gaps between their tips.
   - Came out: as feared, spiky star-shaped shards, thin, no body. The crown
     pad floated a hand above the stem, because it stood on the axis tip,
     which lies above the drawn wood. It was moved to the drawn top.
3. *Few broad flat tiles* (6 to the outer ring, 1.9× wide, a third of the
   fold, little flick).
   - Prediction: the flutes will overlap into one consolidated mass with a
     ragged rim.
   - Came out: at eye distance the pads now read as flat clouds at
     staggered heights. They were thin sheets, though, with no domed top.
4. *Dome* (a fourth ring, total rise 0.28 of the reach, quickest at the
   rim).
   - Prediction: a low dome on a flat underside, with the thickness about a
     quarter of the width.
   - Came out: yes. Each pad is a domed top over a dark lined underside, and
     its toothed eave makes the outline. But the bole was short (limbs from
     40% up), and on seeds 5 and 12 the pads merged into one mass with no
     daylight between.
5. *A taller bole* (`first` 0.55), shown at pad size 0.19 and 0.16.
   - Prediction: a clean lower half, with pads in the upper half and space
     between them.
   - Came out: a long, clean, S-bent pole, but only 1–3 limbs.
   - Surprised: the drawn stem's hidden top (`cut` 0.16, kept from the
     proto's spire) was swallowing the upper limbs, which leave above it.
6. *Middle ground:* `first` 0.48, `every` 0.05, `cut` 0.06, size 0.17.
   This gives 4–6 limbs and pads on every seed, with daylight between most
   of them.
7. *`limbMin`* (`pads.png`).
   - Prediction: dropping limbs that do not run out will remove the tube
     parallel to the stem on 91 and the pad round the trunk on 5.
   - Came out: it took one limb off seed 5 (328 → 252 pieces) and changed
     nothing else visible. Those two faults are made otherwise (see below).

**What came out** (`pads.png`: eye on top, low below; `pads-near.png`):
- A tall S-bent stem, bare for its lower half, flared at the foot.
- From about half height up, four to six tube limbs leave it one at a time,
  each nearly level, some rising at the end and one or two bowing down. Each
  carries a flat pad three to five times wider than it is thick, with a
  shallow dome and a dark flat underside.
- The pads face different ways and stand at different heights. Seed 92 has
  three wide-spaced pads and a crown. Seed 12 is a loose stack of six. On
  seed 91 the pads hang off one side of a stem that leans the other way.
- The rims are the flutes' toothed corners, so the outline is jagged all
  round but the mass is one thing.
- 250–450 pieces a tree.

**Not right yet:**
- On seed 91 one limb runs up hugging the stem before it turns out, so it
  reads as a second, thinner stem.
- On seed 5 the lowest pad sits on the trunk itself: its limb turns back
  under it.
- Both are in the grown wood. The limb reading follows it faithfully.
- The pads are all exactly level (their up is the world's). A slight tilt
  with the limb's rise would loosen them.
- Close up (`pads-near.png`), the overlapping flutes are busy and shardy,
  as the proto's crown is. The underside is the flute linings' streaks, not
  one hollow.
- The pads are a little dark from the low camera.
- Limbs are plain tubes with no ridges or knots. Sub-limbs of the grown
  wood are dropped, as the proto drops its limbs.
- Not a cheat: the limbs' lines are read off the wood. Cheats, stated: the
  tube drawing itself (as the proto's) and the pad's ring layout, which is a
  rule laid on each tip, not grown.

**Proto check:** `proto` on `habit=mast`, seeds 92 and 91, eye and near at
DPR=1, before and after. `ImageChops.difference(...).getbbox()` is `None`
for all four images, with 386 and 462 pieces as before.

### Round 3: the mast's own trunk system; limbs wear the stem's skin

**Asked** (the user's rule, passed on): no new trunks built from scratch and
no new textures. The trunk is the proto's trunk system, whose topology may
be changed, since that system also handles the roots.

**Retracted:**
- The `pads` habit: a second set of sprout settings of its own.
- `t_limbs` (with `limbR`, `limbTip`, `limbMin`): a second way of drawing
  wood, plain tapered tubes filleted onto the stem.
- The `foliage.html` edit that gave `habit=pads` the pines' bark. The file
  is back to `main`'s.

All three are removed from the code, not left at a default.

**Prediction:**
- The same wood can be grown on `habit=mast` by changing only the sprout's
  own dials in the query, which changes the mast's topology. It should come
  out the same, since the habit only laid those numbers under the query.
- Drawn with the stem's own tube formula, the limbs will look like the same
  wood as the stem, with no seam of material.
- The two weak points stay, because they are in the wood.

**What changed** (`foliage.js`, tube option `t_read`, 0 by default):
- Each limb is read off the grown strands as before: the sprout line, pulled
  to the strands' middle slice by slice. It is drawn by the stem's own tube:
  - girth from the stem's `rad()`, taken at the limb's foot height plus the
    distance out along it, times `readR` (0.95);
  - the stem's ridges, spiral and wobble, turned round the limb's own line;
  - a smooth join to the stem.
- The stem's `wood()`, its foot, flare, knots and roots are untouched.
- `t.axes` is as before: `[0]` is the leader, with `top`, the drawn
  stem's end, then each limb with `parent` and `at`.
- `readOut` (0.15): a limb whose end is under this distance sideways from
  the stem's line is not drawn.
- `readDrop` (0.25): a limb whose end hangs more than this below where it
  left is not drawn.

**What came out:**
- At `readDrop` off, the wood is identical to round 2, with the same piece
  counts (`pads-round3.png`, top left pair). The limbs now carry the stem's
  bark ridges and run into it without a seam.
- Two tries at the weak points changed nothing at all:
  - moving a limb's foot to where its strands clear the stem (by 4 stem
    radii instead of 2.5);
  - capping a pad's reach at its limb's length.
- Looking at the sprout again showed why. Both faults are steeply hanging
  limbs: on seed 91 one drops 0.35 over 0.30 of reach, beside the stem; on
  seed 5 one drops 0.36 over 0.23, so its pad sits on the trunk.
- `readDrop` removes both:
  - At 0.15 too many go, leaving 2–3 pads and the crown.
  - At 0.25 (now the default) the trees keep 3–4 pads and the crown. Seed 5
    keeps 2 and the crown (`pads-round3.png`).
- `pads.png` is re-rendered:
  - seed 92 has three pads and a crown;
  - seed 91 has three to one side and one to the other;
  - seed 12 has four stacked up an S-stem;
  - seed 5 has two pads on long limbs either side and a crown.
- 252–320 pieces a tree.

**How to render:**

```bash
SEED=92 Q="habit=mast&first=0.48&share=0.2&up=0.05&spread=1.45&strands=28&every=0.05&reach=0.75&range=0&kink=0&domeR=0.9&foot=0.08&t_slim=1&t_cut=0.06&t_read=1" CAM=eye,low DPR=2 node runs/028-foliage/tools/shots.cjs OUT '[{"n":"pads","o":{"cut":"pads"}}]'
```

**Still weak:**
- Fewer limbs than asked on some seeds: 2–4 pads plus the crown, not 4–7.
  Hanging limbs are now dropped rather than drawn, and more forks in the
  sprout would be the next thing to try.
- The wood's settings live in the query, not the cut.
- On seed 12 one limb hooks back on itself near the lower pad, as the grown
  strands do.
- The pads are all exactly level, and close up they are as busy as the
  proto's crown.

**Proto check, round 3:** `proto` on `habit=mast`, seeds 92 and 91, eye and
near at DPR=1, against the renders made before any edit. `getbbox()` is
`None` for all four, with 386 and 462 pieces.

### Round 4: rooted

**Asked** (`ROOTS.md`): a trunk without roots is no trunk. The tube draws
a smooth bell at the foot, so pads' trunk was disqualified. Grow a new
rooted trunk by changing the grown wood's topology for this tree. Do not
copy the mast's wood, and use no tube.

**Retracted:**
- Round 3's `t_read` was held on this branch and is retired unmerged. The
  merge of `pines/all` took `pines/all`'s side wherever it conflicted.
- The round-1/2 habit `pads` (mast tube with `t_limbs`) is replaced by the
  new habit of the same name.
- Tube code this variation added earlier, which can be retracted at merge:
  - in `foliage.js`'s tube block, the options `limbs`, `limbR`, `limbTip`
    and `limbMin`;
  - the limb reading `LB` with its distance function `limbD`, and the
    `wood0`/`wood` fillet;
  - the `top` field on `t.axes[0]`.

  No habit uses any of these now. In `canopy.js`, the pads cut reads
  `axes[0].top` only when it is present.
- The "How to render" lines of rounds 1–3.

**The species' trunk, as decided:**
- a tall pole on a wide grip: a broad foot swelling into five or six long
  surface roots running out over the ground;
- a stem bare to a little under half its height, then one long limb at a
  time, each running out nearly level to the side most open;
- each limb carrying almost nothing but its own end, which is where a pad
  sits.

**Rounds** (`pads-round4.png`: seed 92 top row, seed 5 bottom row):

1. *The round-2 sprout grown and drawn as grown*, with a broader foot
   (`foot` 0.16), 40 strands, `roots` 0.3 and `feet` 6.
   - Prediction: a pole on five or six roots, possibly fraying where thin.
   - Came out: the roots were there on all four seeds at the first try.
     They splay out from a swollen, buttressed foot, two to four of them
     long, some arching over the ground.
   - But above the foot it was no pad tree. The trunk was a thick, shaggy
     column, and the crown was a broom of thirty-odd rising twigs.
   - Surprised: the tube had been hiding this. Every limb forks again and
     again, and the sub-shoots rise toward open space. With the tube, only
     the leader and first limbs were ever drawn.
2. *A side shoot forks less* (`sideEvery`, a new sprout rule in
   `trees.js`, guarded: unset is as before; 4 here). A side shoot's spacing
   between forks is four times the leader's.
   - Prediction: 5–6 long first-order limbs with a twig or none each. A node
     probe of the sprout gave 7–11 shoots in all, against 24–30.
   - Came out: the broom was gone. The limbs left in a steep V, though, and
     the trunk was fat for its height.
3. *The limbs' gesture:* `sag` 0.6 (a side shoot is borne down by what it
   carries) and `reach` 1.0. Rendered alone and with a slimmer `foot` 0.12.
   - Prediction: limbs running out level and further, and a taller-reading
     pole with the slimmer foot.
   - Came out: yes. The limbs reach out and bow a little, with pads at
     their ends. The slimmer foot reads as a pole and still grips with
     roots. Both are kept.
   - Some limb ends were bare: the line reader that ancient uses keeps only
     limbs carrying 8% of the strands, so those limbs got no pad.
4. *Every limb read:* `axes: { least: 2 }`, a habit field guarded in the
   shared reader (ancient's `axes: 1` reads as before). Limbs of two or
   more strands are read off.
   - Prediction: a pad on every limb end, more pads, less daylight.
   - Came out: as predicted. Most limb ends now carry a pad. On seeds 5 and
     12 the pads crowd into one canopy.

**What came out** (`pads.png`: eye and low; `pads-roots.png`: the wood
alone at `footw`, top row, against the old tube trunk at the same camera,
bottom row):
- **Trunk:** a grown, S-bent, gnarled pole, its bark torn into slabs and
  ridges where its strands part. It is about a fifth as thick as the tree
  is tall at its foot and thins upward.
- **Foot and roots:**
  - Seed 92: four roots, one forking.
  - Seed 91: three long roots fanned to one side, with a short stub under
    the foot.
  - Seed 12: one heavy root running far out, with two thin ones beside it.
  - Seed 5: six roots, the most even grip.
- **Limbs:** from about half height, four to six long limbs leave one at a
  time, bowing out nearly level. Two or three shorter ones lean up near the
  top.
- **Pads:** the round-2 pads sit at the limb ends. A smaller pad caps the
  leader.
- 448–596 pieces a tree.

**Gate:** roots visible running out from the foot at `footw`, `bare=1`, on
92, 91, 12 and 5: pass on all four. Seed 12 is the weakest, one big root
and thin ones.

**Changed:**
- `foliage.js`:
  - habit `pads`, replaced. It now sets no `t` at all, `axes: { least: 2 }`
    and `pine: 1`.
  - `axes.least` in the shared reader, guarded.
- `trees.js`: `sideEvery` in `sprout()`. Unset gives the same numbers as
  before, since the gap is multiplied by exactly 1.
- `canopy.js`: unchanged. The `pads` cut reads `t.axes` as before.

**Query:** `SEED=92 Q="habit=pads" CAM=eye,low DPR=2 node runs/028-foliage/tools/shots.cjs OUT '[{"n":"pads","o":{"cut":"pads"}}]'`
(the gate: `Q="habit=pads&bare=1" CAM=footw,foot`).

**Still weak:**
- **Bark:** the trunk's surface is torn into slabs and pocked where strands
  part. It reads gritty, but on seeds 91 and 12 there are holes through the
  upper stem.
- **Shape:** it is a gnarled pole more than a tall clean one, and the bare
  stem is shorter-looking than the tube's because the trunk is fatter.
- **Crowding:** on seeds 5 and 12 the pads crowd into one canopy (`least` 3
  would thin them). Some single-strand twigs still poke out bare near the
  top.
- **Crown:** the leader's tip frays into slivers under the crown pad.

**Proto check:** `proto` on `habit=mast`, seeds 92 and 91, eye and near at
DPR=1, against the renders from before any edit: `getbbox()` is `None` for
all four.
