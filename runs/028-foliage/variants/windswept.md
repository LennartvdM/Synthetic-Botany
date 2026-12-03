## 028 — pine variation: windswept

**Asked:** a tree shaped by one steady wind from one side. The trunk leans downwind and bends, perhaps with a kink where an
old top died; foliage almost only on the lee, so the whorls are flags; flutes combed with the wind; the windward face of the
trunk bare; the top flattened and bent downwind. One direction setting; the asymmetry should come out of it, not be placed.

**Prediction (round 1):** give the growing leader a push downwind that rises with height, against its righting (`plumb`),
and it will lean and bow. In the canopy, let each flute's length answer how squarely it faces the wind: cut back facing
into it, lengthened facing away, not grown at all where cut back past a fifth; comb each one's root and length downwind, and
lift it from hanging toward level. The whorls should become flags without any flag being placed, and the windward side of
the stem should show.

**Round 1** (`windswept-round1.png`, proto cut and windswept cut on the new habit, eye): the canopy did what was predicted
at once. Every tier is a one-sided fan streaming to the lee, the windward edge of the crown is the stem itself, and the
spire is sheared over. The wood hardly leaned, and the bark came out pale: the page only gives `habit=mast` its dark bark.
**Surprised:** reading the leader's line back showed the top only 0.3 off the foot. Two things in the sprout were undoing
the wind. The dome (`domeR` 0.4 for the mast) stops any shoot that leaves it. And the leader's corners (`kink`) re-pick a
heading every fifth of a unit, scored toward upright, so each corner threw the lean away. The wind term itself was sound.

**Round 2** (`windswept-round2.png`, eye and above): with no corners, a wide dome, exposure rising as height^0.6 instead of
^1.5, and weaker righting, the stem leans from the foot and bows over harder toward the top. From above it is a curved line
from the foot downwind, with the whole crown on its lee. **Broke:** the flags had fused into one wedge-shaped mass with no
tiers. The spire was a dark smooth plate laid nearly flat. The lean was strong enough to push the foot to the frame's edge.
The die-back rule did fire (the stem's angle from upright runs 4°…41°, drops to 6°, then climbs again to 55°), but the dog-leg
sits inside the crown, two-thirds up, and only shows as a slight hitch on the bare windward face.

**Round 3** (`windswept-range.png`, seeds 92 and 5: A as round 2 on the milder trunk; B lee gain 0.5; C tiers wider apart,
`cover` 2.1 → 1.4; D both, with a gentler spire): spacing the tiers is what makes flags. In C each tier reads as a separate
streaming fan with sky between, stacked up the leaning stem. B thins the fans until they read as combed strands rather than
masses. D's spire shear 0.3 stands the top back up on seed 92. Kept: C, lee 0.75, spire shear 0.45 and flat 0.25.

**What came out** (`windswept.png`, seeds 92, 91, 12, 5; eye above, from above below): a bare, thick, flared stem leans
downwind from the foot and bows over further toward the top, ending about 50° off upright. The crown sits wholly on the
stem's lee: about a dozen tiers, each a fan of long flutes running out level or a little down, then curving further downwind
toward their tips. Tier lengths grow upward toward the middle of the crown and fall away at the foot. The outline is a
leaning trapezoid whose windward edge is the stem itself. Toward the wind there are only stubs a fifth to a half of full
length, or nothing. The stem's windward face shows bare all the way up. The spire's sheets are sheared downwind and pressed
down, so the top is a blade pointing with the wind (most so on seed 5), not a spire. From above, the stem is a curving line
from the foot downwind, and the crown is a half-fan opening on one side of it, with streamers at its far edge. 280–370
pieces a tree, fewer than the proto: the starved flutes are not grown.

**What changed:**
- `trees.js`, `sprout`: `wind`, `windAz`, `windH`, `windDie`, all nought (off) by default and drawing no random numbers when
  off. Each step, a shoot is pushed toward `windAz` by `wind × (height/high)^windH`. With `windDie`, a leader bent further
  than that from upright loses its top once, and the shoot goes on standing up again a little into the wind.
- `foliage.js`: habit `windswept`. The mast's settings, but with no corners (`kink` 0), a wide dome (`domeR` 1.2), a
  weaker corkscrew (`helix` 0.6) and weaker righting (`plumb` 1.0), plus `wind` 2.2, `windAz` -0.6 (to the right in the
  eye camera), `windH` 0.6, `windDie` 0.6. The four dials can also be set from the query. The habit hands the wind to the
  canopy as `tree.wind = { az, s }`.
- `foliage.html`: the pines' dark bark is given to `windswept` as well as `mast`.
- `canopy.js`: setting group `skirts.wind` (`s` 0 = off; `az`, `lee`, `starve`, `comb`, `stream`, `lift`, `shear`, `flat`),
  read only in the `flutes` and crossed-sheet code and only when `s` is set. The direction is the tree's own wind when it has
  one. The rules, each per flute:
  - exposure grows with height;
  - length is cut toward the wind, lengthened away from it, and the flute is dropped where cut below a fifth;
  - the root is turned downwind and the ridge bent further downwind toward its tip;
  - the sag is lifted toward level.

  The spire's halves are longer on the lee and shorter on the wind side, and their points are sheared downwind and down,
  quadratically toward the tip. The new cut `windswept` is the proto with `wind.s` 1, `cover` 1.4 and `flag` 0. The proto's
  random flag direction is off, so the wind alone makes the asymmetry.
- Not placed by hand: no flag, lean or kink is set anywhere. All of them come from the one wind direction and strength.
  The tube trunk and the skirts are the proto's own cheats, unchanged.

**Render:** `SEED=92 Q="habit=windswept" CAM=eye,above node runs/028-foliage/tools/shots.cjs OUT '[{"n":"ws","o":{"cut":"windswept"}}]'`.
Turn the wind with `windAz=<radians>` in `Q`, and its strength in the wood with `wind=`. The canopy's response is
`{"skirts":{"wind":{"s":…}}}`.

**Not right yet:**
- The dog-leg is real in the wood but hidden inside the crown. A dead top left standing as a bare snag would show it. That
  needs a second line in `t.axes`, and was not done.
- The pressed spire is a darker, smoother blade than the flags below it. Its sheets are lit from a centre on the stem, and
  once sheared they lie outside it.
- `near` and `trunk` cameras are aimed for an upright tree and miss this one.
- The lean is strong enough that the eye framing puts the foot near the left edge.
- The windward stubs are few and small, so the windward face is nearly bare stem, not stubby. Raising the cut-off below a
  fifth would leave more stubs.

**Proto check:** `proto` on `habit=mast`, seeds 92 and 91, eye and near at DPR=1, before and after: pixel-identical
(`ImageChops.difference(...).getbbox()` is `None` for all four; 386 and 462 pieces as before).

## windswept, round 4: rooted

**Asked** (`ROOTS.md`): the tube trunk has no roots and is disqualified. Grow a rooted trunk from the grown wood's topology,
kneaded for this species, with no tube and no shape put in. The gate: roots visible at `footw` with `bare=1` on seeds 92, 91,
12 and 5.

**Retracted** from round 1–3 above: the trunk. `t: { tube: 1, … cut: 0.16 }` on the `windswept` habit is gone. The trunk
description under "What came out" (a bare flared stem) was the tube's. The `foliage.html` habit list for dark bark had
already been replaced on `pines/all` by `window.__tube`, and is now reached through `pine: 1`.

**Prediction (4a):** the wood the sprout grew in the wind is the trunk. Drawn as it grew, from more strands on a thicker foot
(`foot` 0.07 → 0.15, `strands` 18 → 30) with real roots (`roots` 0.06 → 0.35, `feet` 5), it will keep round 2's lean and
bow, and stand on a few roots running out over the ground. Its lines are read off it with the habit flag `axes` (the reader
ancient uses), so the canopy, which hangs on `t.axis`, lands on the wood with no change to the cut.

**4a** (`windswept-roots-rounds.png`, first column): roots on every seed, but the trunk stood on them like stilts: its bottom
was held well above the ground by thin root legs. `perch` (1.9 × foot) sets how high the trunk starts above the ground.
The trunk itself was a slab-sided block with seams between the strand bundles.

**4b** (`perch` 0.6, `foot` 0.12; second column): the trunk now meets the ground and its foot swells into the roots, which
run out flat over the ground. The roots point any way, though, as the root clumps fall, and are thin.

**Prediction (4c):** the wind should decide the roots as it decided the flags. A tree in one wind is pulled over toward the
lee, so what holds it is on the windward side. New rule: a root heading into the wind runs e^k as far, one heading with it
e^-k. This should give long roots upwind and stubs under the lean.

**4c** (`windRoot` 0.9; third column, from above): yes. The long roots all run upwind (lower left from above, against the
lean toward upper right), and on the lee there are only short stubs. **Broke:** the longest roots thinned out along their
length until the mesh broke them into dashes (seeds 12 and 5).

**4d** (`windRoot` 0.6, `feet` 3; fourth column): fewer, fatter roots, two or three to a tree, all still biased upwind. None
breaks up. Kept.

**What came out** (`windswept-roots.png`: top row the grown wood at `footw`, bottom row the old tube at the same camera; and
`windswept.png`: whole trees, `wide` above, `above` below):
- **Roots:** visible on all four seeds, running out from the foot over the ground. The two or three longest run upwind, a
  root-length or more out. The foot swells into their bases as broad flanges. On the lee there are only short spurs.
- **Trunk:** about twice as thick at the foot as the tube was. It leans downwind from the ground and bows over harder above
  the crown's foot.
- **Bark:** its surface is the strands' own: shallow seams and ridges running up it, and a few openings where bundles part.
- **Top:** the leader frays into two or three thin prongs. On seed 12 one stands nearly upright beside the swept top, a bare
  spike above the crown. This was not aimed at, but reads as the dead top the asker mentioned.
- **From above:** the roots spread to the windward and the crown to the lee, on the same line through the foot.
- **Compared with the tube:** the old trunk is a smooth bell on the ground with nothing running out of it.

Seed 92's roots are the thinnest of the four but still run out clearly.

**What changed:**
- `foliage.js`, habit `windswept`: no `t`, so no tube. It now has `axes: 1` (lines read off the grown strands, the reader
  ancient uses) and `pine: 1` (dark bark). Sprout dials changed: `foot` 0.12, `perch` 0.6, `strands` 30, `roots` 0.35,
  `feet` 3, `windRoot` 0.6. The rest are as before: wind 2.2 toward -0.6, `windH` 0.6, `windDie` 0.6, `plumb` 1.0, `kink` 0,
  `helix` 0.6, `domeR` 1.2. `windRoot` is added to the query dials.
- `trees.js`: `sprout` takes `windRoot` (default 0) and, only when `wind` and `windRoot` are both set, hands the tree
  `gale: [windAz, windRoot]`. In `grow`, a root's length is multiplied by `exp(-k cos(root direction - windAz))` when `gale`
  is set. The default `gale: null` changes nothing.
- `canopy.js`: unchanged. The `windswept` cut lands on `t.axis` read off the wood. With the thicker trunk read from strands,
  it now grows 240–290 pieces a tree.

**Render:** `SEED=92 Q="habit=windswept" CAM=wide,above node runs/028-foliage/tools/shots.cjs OUT '[{"n":"ws","o":{"cut":"windswept"}}]'`;
the gate: `Q="habit=windswept&bare=1" CAM=footw,foot`.

**Not right yet:**
- The crown is sparser than in round 3: fewer and thinner flags. The trunk is thicker, the line read off strands sits
  slightly differently, and the windward cut-off now leaves almost nothing.
- The leader's frayed prongs show above the spire on 92 and 12. On 12 this reads well; on 92 it is a thin spike.
- The eye camera now crops the lee flags: the roots widen the tree's box toward the windward side. `wide` frames it.
- The die-back dog-leg is still inside the crown.
- Seed 92's roots are thin.

**Proto check:** `proto` on `habit=mast`, seeds 92 and 91, eye and near at DPR=1: pixel-identical to the renders kept before
round 1 (`getbbox()` `None` for all four; 386 and 462 pieces).

**Tube code this variation added earlier, to retract at merge:** only the `t: { tube: 1, ridges: 3, ridge: 0.6, wob: 0.2,
flare: 0.5, slim: 1.3, cut: 0.16 }` on the `windswept` habit (already removed here). No tube functions or options were added
by this variation. Its wind settings (`wind`, `windAz`, `windH`, `windDie`, now `windRoot` and `gale`) are growth rules on
the sprout and the grown wood, not tube code, and stay.
