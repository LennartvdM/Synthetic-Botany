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
