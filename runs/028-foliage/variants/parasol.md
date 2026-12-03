## 028 — pine variation: `parasol`

**Asked:** a tall, straight, bare trunk, two thirds of the height or more,
with no foliage on it. At the top it parts into a crowd of upward-forking
limbs that hold up one wide, flat-bottomed, gently domed parasol of foliage,
two to three times wider than deep, with a smooth, almost level underside
seen from below and a lumpy top. Upright, tall and clean, not gnarled. Check
the `low` camera.

**How to render:** *(retracted in round 3; the habit is gone. Use the command in the Round 3 section.)* habit `parasol`, cut `parasol`.

```bash
SEED=92 Q="habit=parasol" CAM=eye,low DPR=2 node runs/028-foliage/tools/shots.cjs OUT '[{"n":"parasol","o":{"cut":"parasol"}}]'
```

`variants/parasol.png`: seeds 92, 91, 12, 5, `eye` above, `low` below.
`variants/parasol-rounds.png`: seeds 92 and 5 from `low`, rounds 1, 3 and 5
left to right.

### The wood (`foliage.js`, habit `parasol`, tube option `t_limbs`)

**Retracted in round 3:** the `parasol` habit and `t_limbs` are removed. See the Round 3 section.

**Prediction:** the mast's leader with near-even forks (`share` 0.45) only
near its top, under a low ceiling (`high` 2.0), will grow a spray of limbs
whose tips stop at about one height, since a shoot stops where it leaves the
room it is grown in.

**Tries** (sprout alone, plotted side-on, not kept): with `kink` on, the
first fork came late, at 1.5–1.75 of 2, and the tree had two to seven limbs.
With `kink` 0 it forked at about 1.5 into 20–30 limbs, but many side shoots
turned past level and hung down as long whips, because a fork's angle
(`spread`) is taken from a parent that is already leaning. Raising `up` did
not right them. A negative `sag` (side shoots are lifted, not borne down)
did. At `sag` −3 and `spread` 1.3 the limbs flare out, turn up and run to
the ceiling, a fan.

**What changed:**
- `HABITS.parasol`: `foot` 0.05, `tall` 2.4, `first` 0.48, `share` 0.45,
  `sag` −3, `spread` 1.3, `kink` 0, `every` 0.09, `reach` 1.4, `strands` 30,
  `high` 2.0. Its tube is less tapered than the mast's (`taper` 0.6,
  `slim` 1) and not cut short at the top (`cut` 0).
- `t_limbs` (0 by default, 1 for `parasol`; `t_depth` 4): the tube also draws
  the limbs. Each limb's line is the sprout's own line, pulled at every point
  to the strand-weighted middle of the grown strands within 0.05 of it, then
  smoothed, so it is read off the grown wood. A limb whose tip ends more than
  0.05 below where it left is a hanging twig and is dropped, with everything
  it bears. Girth goes as the square root of the strands carried, from the
  parent's girth there, thinning to 0.35 at the tip. Limbs are blended into
  the stem with a smooth union.
- `t.axes` is set when there are limbs: `[0]` is the leader (`t.axis`), then
  every limb `{ line, r0, parent, at }`. `t.axis` is unchanged.

The tube is still the pines' cheat. The limb lines are not placed; they come
from the sprout and the settled strands.

### The parasol (`canopy.js`, cut `parasol`, settings `skirts.para`)

`para` is a new group under `skirts`, off by default (`on` 0). The cut is a
copy of `proto` with `para.on` 1 and `fl.fold` 0.25. With `para.on` and
`t.axes` present, `skirts()` takes a new branch before the proto's whorls.
No flute goes up the stem, there is no spire, and the stem stays bare.

- Tips are the ends of axes with no children. The underside `yb` is at the
  `under` quantile of their heights. The top is the highest tip plus `cap`.
- The radius `Rp` is the largest of `wide` × height, `over` × the tips'
  own spread, and `aspect` × depth / 2.
- `tiers` level tiers run from `yb` to the top. A tier's reach is
  Rp·√(1 − f^`belly`), so the section is a lens with a flat base. The
  underside tier is laid `floor` times at one height, each turned. Every
  flute leaves from the nearest limb point and runs level (`U` = up) to the
  outline. It is nearly flat (`sag`, `upper` for the tiers above).
- The proto's swellings and hollows (`vig`) shift the heights and reaches of
  the upper tiers' flutes and leave some out (`lump`), so the top is lumpy.

**Cheat:** the outline (a lens of radius `Rp`) is put in, as the proto's
`prof` is. The aspect floor (`aspect`) is a stated proportion, not grown.

### Rounds

1. **Prediction:** tiers over the limb tips will give a mushroom head on a
   pole. **Out:** it did (`parasol-rounds.png`, left). Already a parasol, but
   the pole was a fat bottle (foot 0.08). The head was shaggy all round, and
   the underside was a fringe of drooping flutes at several heights.
2. **Prediction:** a thinner foot gives a clean pole, and a denser, flatter
   underside tier (`sag` 0.15, `n` 22, no extra droop above) closes the
   underside. **Out:** the pole was clean. **Surprise:** the thinner foot
   regrew the whole wood (the foot's radius sets where the sprout starts),
   and the heads came out about as deep as wide. The flatter tier helped
   little.
3. **Prediction:** a floor on width against depth (`aspect`) makes the
   head read as a parasol. **Out:** at 3.2 the head is wide and shallow
   (middle). At 2.2 it is still a ball.
4. **Prediction:** laying the underside twice at one height and lower
   (`under` 0.1, `floor` 2) makes it read as one level dark plane from
   below. **Out:** it did. But it swallowed the limbs, and only a short fork
   showed below the head. A stronger `lump` (0.8) gave clear bulges on top
   (seed 5's raised shoulder, seed 12's step).
5. **Prediction:** `under` back to 0.2 shows the limbs again, and flatter
   flutes (`fold` 0.45 → 0.25) give a crisper underside edge. **Out:** yes.
   From `low` the underside is a dark band with a nearly straight lower
   edge on 92 and 12, with the forks rising into it (right). This is the
   default now.

**What came out:** a bare pole about 70% of the height, a little flared at
the foot. It parts into 3–6 pale limbs that fork again and rise into a
head 2.5–3 times wider than deep. The head sits on a nearly level dark
underside and has a raised, uneven top. The trees differ:
- 92: broad and even.
- 91: narrower, with a domed middle.
- 12: layered, its tiers showing as shelves.
- 5: leans on an S-bent stem, with one shoulder raised.

Pieces: 496–520 a tree, against the proto's 386–462.

### Still not right

- The underside is level but not smooth. Seen from `low` its edge is a
  ragged band of teeth and linings, not one surface. Flutes from the upper
  tiers reach past the hem and hang a little below it in places.
- Seed 5's stem bends where it parts, which reads as a lean, not "straight".
- The limbs show only between the fork and the underside, so the "crowd of
  limbs" shows as a short fork, not a spray. The rest is inside the head.
- The head's top is dark and of one value. The lumps read in silhouette
  but not in shading.
- The pole is the bark layer's pale grey, as the proto's tube is.

**Proto check:** `proto` on seeds 92 and 91, `eye` and `near`, DPR=1,
rendered before any edit and after all of them. `ImageChops.difference`
`getbbox()` is `None` for all four.

### Round 2 (after review)

**Asked (coordinating session's review):** the trunk and limbs rendered near
white, not the proto's brown bark, and the canopy read almost black from
every view. Fix both.

**Bark.** The cause was in `foliage.html`, not the wood. The page gives the
dark, warm pine bark only when `habit` is `mast`. Every other habit gets the
pale clay. The wood's layers were fine.
- **Change:** `PINE` is now true for `mast` and `parasol`.
- **Out:** the pole and limbs are the proto's brown.

**Black canopy: prediction 1.** The tiers are stacked closely, so each one
lies in the shadow of the tiers above it.
- **Out:** wrong. With `noshadow` the canopy is just as dark
  (`parasol-round2.png` was checked against that render, not kept).

**Prediction 2.** The flutes' normals are their own, not the body's. Bending
them toward the parasol as one round body would light the flanks.
- **Change:** a new flute option `q.soft`, 0.1 by default and so unchanged
  for the proto; `para.soft` sets it.
- **Out:** at 0.6, a little lighter in patches only. Left at 0.1.

**Prediction 3, the real cause.** Level tiers seen from the side or below
show their dark linings and edges. The proto's hanging flutes show their lit
tops to a level eye. If the upper tiers slope down outward, as the surface
of the dome does, their tops face the eye and the sun, while the underside
tiers stay level and dark.
- **Change:** `para.upper`, the sag of the tiers above the underside as a
  multiple of the underside's, raised from 1 to 9 (5 tried as well).
- **Out:** at 5, a little lighter. At 9, the dome's slopes carry lit teal
  tops over a darker underside, close to the proto crown's range of values.
  This is now the default.

**Side effect:** the head is a little more pitched, more a low hat than a
lens. Some upper-tier flutes run past the hem and hang below the underside,
so from `low` the lower edge is more ragged than in round 1. This is worst on
seed 12.

**Files:**
- `foliage.html`: `PINE` covers `parasol`.
- `canopy.js`: flute `q.soft`, and `para.soft` (default 0.1).
- The `parasol` cut sets `para.upper` 9.

`variants/parasol.png` is re-rendered. `variants/parasol-round2.png` shows
seeds 92 and 5 from `eye` and `low`, before and after this round.

**Proto check, round 2:** `proto` on seeds 92 and 91, `eye` and `near`,
DPR=1, against the renders made before any edit. `getbbox()` is `None` for
all four.

**Bark, amended** *(retracted in round 3: `foliage.html` is back to `main`'s version, since the tree is grown on `mast` again)*: at the coordinating session's request, the habit is no
longer named in a list in `foliage.html`, which every branch would also be
editing. Instead, `foliage.js` sets `window.__tube = !!T.tube` before the tube
block. The page loads `foliage.js` with `document.write` before its viewer
script, so the flag is set by the time it is read, and
`PINE = habit === 'mast' || !!window.__tube`. Any habit whose wood is drawn
as a tube now gets the pines' bark without a merge conflict. The parasol on
seed 92 (`eye`, DPR=2) renders pixel-identical to round 2's render. The proto
check is repeated on seeds 92 and 91, `eye` and `near`: `getbbox()` is `None`
for all four.

### Round 3: no new trunk; the mast's own topology, mangled

**Asked:** no new trunks. The original topology may be mangled, but the
trunk system has to apply, because that is also how the roots are handled.

**Retracted:**
- The `parasol` habit, which was a second grown wood with its own sprout
  settings.
- `t_limbs`, a second way of drawing wood: limbs as plain tapered tubes,
  unioned onto the stem.
- The `PINE` / `window.__tube` edits to `foliage.html`, which only existed to
  give the new habit bark. `foliage.html` is back to `main`'s version.

**Prediction:** if the mast's own line is forked near the top, and the limbs
are drawn by the mast's own tube system, the tree keeps the proto's foot,
flare, roots and bark. It gets a fork-spray under the parasol, and the
canopy needs no change, since it reads `t.axes`.

**What changed** (`foliage.js`, tube block, `t_fork`, 0 by default):
- At `t_part` (0.68) of the stem's height, the mast's read line gives off
  `t_fork` limbs round itself, `t_open` (0.75 rad) off the upright.
- Each limb is turned back up as it runs (`t_lift`) and stops at about the
  stem's own top. Halfway along it parts in two, `t_split` either side,
  `t_fdepth` (2) times over. The stem goes on as one of them.
- The limbs wear the same skin as the stem: girth read off the stem's
  `rad()` at the same height (`t_limbR` 0.75, then three quarters again at
  each parting), the same ridges, spiral, wobble and flare formula. They are
  joined to the stem with a smooth union.
- The stem's own `wood` function, with its foot, flare, knots and the line
  carried down into the ground, is unchanged and still draws the stem.
- `t.axes` is set as the brief names it: `[0]` the leader (the unchanged
  `t.axis` line), then each limb with `parent` and `at`.
- The limbs are placed by a rule off the stem, not grown: a cheat, of the
  same kind as the tube.

**Varied** (`parasol-round3.png`: seeds 92 and 5 from `low`; left, round 2 on
its own habit; middle, the mast forked; right, the mast forked with
`helix=0`):
- The mast's own corkscrew (`helix` 2) makes the forked mast an S-bent pole
  under a candelabra. Characterful, but not the straight pole asked for.
- `helix=0`, a sprout dial that changes the mast's topology and nothing
  else, gives a straight pole.
- `t_taper=0.7` made the pole fat. 0.85 keeps it slim and gives the limbs
  enough girth to read.

**What came out** (`parasol.png`, re-rendered):
- A straight, brown, ridged pole about two thirds of the height, with the
  proto's flared foot.
- At the top, four limbs leave together and part again into a candelabra
  of 8–12 upward-curving limbs. All of them read from `low`.
- On them sits a flat, wide parasol, its lit, sloping teal top over a dark,
  nearly level underside. The parasol is 2.5–3 times wider than the limbs'
  spread, which is narrower than it was on the round-2 habit.
- 496–520 pieces a tree.

**How to render:**

```bash
SEED=92 Q="habit=mast&t_fork=4&t_taper=0.85&helix=0" CAM=eye,low DPR=2 node runs/028-foliage/tools/shots.cjs OUT '[{"n":"parasol","o":{"cut":"parasol"}}]'
```

**Still not right:**
- The forks are placed by rule, not grown. They are evenly spaced and all
  part at the same height, so the four trees' sprays look alike. Only the
  canopy and the pole's small bends tell the seeds apart.
- The underside's lower edge is ragged where upper-tier flutes hang past the
  hem, as in round 2.
- The settings live in the query (`t_fork`, `t_taper`, `helix`), not in the
  cut, because the cut cannot reach the wood.

**Proto check, round 3:** `proto` on seeds 92 and 91, `eye` and `near`,
DPR=1, against the renders made before any edit. `getbbox()` is `None` for
all four.

**Merge note (pines/all):** `t_fork` here is `t_spray` on the merged branch, with `part`, `open`, `lift`, `split`, `fdepth`, `limbR` as `sprayAt`, `sprayOpen`, `sprayLift`, `spraySplit`, `sprayDepth`, `sprayR`; the fork variation already owns `t_fork`. Render there with `Q="habit=mast&t_spray=4&t_taper=0.85&helix=0"`, cut `parasol`.

### Round 4: rooted

**Asked** (`ROOTS.md`, with the user's ruling): a trunk without roots is no
trunk. The tube trunk is disqualified. Knead the grown wood's topology into
this species, roots included, with no tube and no shape put in.

**Retracts:** round 3's trunk, the mast's line forked and drawn with its
tube (`t_spray` on `pines/all`, `t_fork` on this branch before the merge).
Round 3's whole-tree render is retracted with it.

**Before:** `parasol-roots.png`, bottom row. This branch's old trunk
(`habit=mast&t_spray=4&t_taper=0.85&helix=0`, `bare=1`, `footw`) stands on a
smooth bell with no roots, on all four seeds.

**What changed:**
- `foliage.js`, a new habit `parasol`, with sprout and growth dials only.
  - No tube: it sets no `t`.
  - `axes: 1`: its lines are read off the grown strands by the existing
    `axes` block. That gives `t.axis` and `t.axes`.
  - `pine: 1`: the pines' bark.
  - `mast` is untouched.
- `canopy.js`, `para.leader` (0 by default, 1 for cut `parasol`): the
  leader's own tip counts as a tip, so the parasol's top is placed over it.

**Rounds** (each the wood alone, `bare=1`, `footw` and `eye`, then the whole
tree):

1. **Prediction:** the sprout dials that gave a fan of rising limbs in this
   variation's round 1 will grow a tall pole that forks near the top. A
   foot standing a little proud (`perch` 1.2) gives it a wide grip of five
   long roots (`feet` 5, `roots` 0.45).
   - **Out:** roots ran out on every seed, 4–6 of them, some long and
     forked.
   - **Broke:** the trunk. At `foot` 0.08 over 30 strands, each strand is
     about one mesh cell across. From a third of the way up, the pole came
     apart into twisted ribbons, and the limbs were whips. Some root ends
     broke into loose fragments.
2. **Prediction:** fewer, thicker strands (`foot` 0.13, `strands` 22) keep
   the pole one body. A less wound, tighter bundle (`g_twist` 0.3,
   `g_hug` 0.4) smooths it further.
   - **Out:** both kept the pole whole, a stout ridged column with a few
     shallow seams and stubs. The roots got thicker, each a rope running
     out flat and tapering; seed 5 has one long, kinked root. The tighter
     bundle was a little smoother and is kept.
   - **Surprise:** the limbs came out shorter and steeper than in the
     round-1 probes. With fewer strands there are fewer partings, so the
     spray is a short crown of 4–8 rising limbs, not a wide fan.
3. **Prediction:** partings closer together (`every` 0.06 against 0.09)
   give more limbs under the parasol.
   - **Out:** no better. The extra limbs part higher and are swallowed by
     the parasol. 0.09 is kept, because it shows more of the fork from
     `low`.
   - **Broke:** the leader went on past the limbs, through the parasol's
     top, as a spike on seeds 92 and 12. Fixed with `para.leader`. A thin
     snag strand of grown wood still pokes through on seed 92.

**What came out** (`parasol.png`, `eye` above and `low` below):
- A thick, dark, ridged pole about two thirds of the height, slightly
  waisted, with stubs and seams from the strands.
- At the top it parts into a short crown of thick rising limbs. They read
  best on seed 5, as a split column with an inner fork.
- On it sits the wide, flat-bottomed parasol, lit on its sloping top, about
  three times wider than the pole is tall above its foot.
- At the foot (`parasol-roots.png`, top row) the pole swells into 4–6 thick
  roots running out flat over the ground, tapering and sometimes forking:
  - 92: a splayed claw of five.
  - 91: long ropes, one forked at its end.
  - 12: two heavy roots on one side, with a hollow at the foot.
  - 5: a star of five, one of them long and kinked.
- 496–520 pieces a tree.

**Query:**

```bash
SEED=92 Q="habit=parasol" CAM=eye,low DPR=2 node runs/028-foliage/tools/shots.cjs OUT '[{"n":"parasol","o":{"cut":"parasol"}}]'
SEED=92 Q="habit=parasol&bare=1" CAM=footw,foot DPR=2 node runs/028-foliage/tools/shots.cjs OUT '[{"n":"parasol","o":{"cut":"parasol"}}]'
```

**Still not right:**
- The pole is beefy, not slim. Thinner strands fray, so a slimmer pole
  would need a growth rule that holds a thin bundle together, not a dial.
- The fork-spray is short and mostly inside the parasol. Only seed 5 shows
  a clear crowd of limbs from below.
- A snag strand pokes through the top of seed 92.
- A few root tips still break into small loose fragments (91, 12).
- The leader is taller than the limbs, so the parasol sits higher on one
  side of the trunk on seed 12.

**Proto check:** `proto` on `habit=mast`, seeds 92 and 91, `eye` and
`near`, DPR=1, after the merge and this round's changes, against the
renders made before any edit. `getbbox()` is `None` for all four.

**Tube code this variation added, retractable at merge:**
- In `foliage.js` on `pines/all`: the `t_spray` block and its options
  `spray`, `sprayAt`, `sprayOpen`, `sprayLift`, `spraySplit`, `sprayDepth`
  and `sprayR`.
- The `limbAt`/`woodT` smooth union for its limbs, if no other variation
  uses it.
- Round 1's `t_limbs` and the old `parasol` tube habit were already removed
  in round 3.
