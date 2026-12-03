## 028 — pine variation: `ancient`

**Asked:** a very old tree. A thick, leaning, twisted trunk, much stouter
than the proto's, with a wide flared foot. A third to halfway up it
divides into three to five heavy limbs that wind outward and up. Above
them, a broad flat-topped canopy, wider than the tree is tall above the
divide: several pads that meet into one table with a ragged rim. Reddish
bark broken into large plates, on the wood only; the foliage hue stays the
proto's. The beefy, comical, gnarled hero tree of the set. Use `t.axes`
for the limbs, read off grown wood where possible.

**Prediction (wood):** a leader that gives off one ring of four shoots at
once (the `whorled` habit's `whorl`, with one tier only), plus what is left
of the leader, will give one divide with five heavy limbs. If they are
lifted (`up`) and the room has a low ceiling (`high`), they will run until
the ceiling stops them, and their ends will come to lie at nearly one
height: a flat top from a rule, not from placement.

**Prediction (crown):** the proto's flutes, whorled nearly level at each
limb's end in a few stacked tiers (each lower tier longer, hanging more
and darker), will make low domed pads with toothed hems. If each pad's
reach grows with the distance to its nearest neighbour, the pads will meet
into one table.

**What changed:**
- `trees.js`, `sprout`: a new dial, `lean` (0 by default). The trunk sets
  out this far off upright, toward a side drawn from the seed alone, and
  rights itself by its own `up` and `plumb`. It takes no draw from the
  tree's random sequence, so every other tree grows exactly as before.
- `foliage.js`:
  - a new habit, `ancient`: foot 0.3, perch 0.8, tall 1.5, `first` 0.2,
    `lean` 0.3, `whorl` 4 with `tier` 9 (one ring), `take` 0.2, `up` 1.0,
    `spread` 1.2, `kink` 0, `wander` 0.5, `high` 1.35, `wide` 0.95, strands
    40, `g_twist` 3.
  - new tube settings `t_limbs`, `t_girth`, `t_plates` (all 0/1 by default,
    so `mast` is untouched), and a new function `limbTubes()` used only
    when `t_limbs` is set. It takes the trunk's line and every limb line
    carrying at least 8% of the strands from the sprout's graph. It moves
    each point to the weighted middle of the grown strands within about a
    radius of it, then smooths the line. Each line is drawn as a tube as
    thick as the square root of the strands it carries at that point; the
    trunk thins past the divide as limbs leave it. Each tube is wound with
    six ridges spiralling two turns per unit length round its own
    transported frame. The trunk's foot is flared, there are a dozen burls,
    and the tubes are melted together where they part (smooth union, 0.05).
    Each line's last 0.12 is not drawn: it ends under its pad. The lines
    are handed on as `t.axes` (`{ line, r0, parent, at }`, `[0]` the trunk
    and leader), and `t.axis` is `t.axes[0].line`.
  - `window.__bark` tells the page to wear the plated bark.
- `canopy.js`:
  - a new cut, `ancient`, a copy of `proto` plus `skirts.pads`.
  - a new guarded branch in `skirts`: with `pads` and `tree.axes`, a pad
    is put at the end of every line that ends (the leader, and every limb
    with no limb leaving its last 30%). A pad is 3 tiers of about 9
    flutes. Each tier is set square to an up turned a quarter toward the
    limb's way. The top tier sits at 0.035 H over the tip, nearly level
    (sag 0.15), flicked up at the points. Each lower tier is 0.035 H down,
    longer, droopier (sag to 0.6) and darker. Reach is 0.3 H, up to
    0.6 × the distance to the nearest other pad, capped at 0.45 H.
    `pads` defaults to 0.
- `foliage.html`, only when `__bark.plates`:
  - **Wood colour:** red-brown (`a86446` → `8e4f3a` over `2c1612`).
  - **Plated bark:** a 512² canvas tile, tileable: a Voronoi of 26 plates
    with wrapped distances. The furrows between plates are dark, each plate
    is a little lighter toward one side, and the plates differ slightly in
    greyness. It is sampled triplanar in world units (0.34 wide, 0.62 tall,
    so plates run up the wood). That makes a plate one size on any tree,
    whatever its scale. It multiplies the wood's colour only.
- `tools/shots.cjs`: a `wide` camera (the `eye` view, fitted looser), for
  crowns broader than the tree is tall.

**Rounds** (`ancient-rounds.png`, seeds 12 and 5, eye):
1. Trunk radius 0.375, flare 1.2 applied twice. The foot spread out over
   the ground as a skirt. Every tube was so fat that trunk and limbs were
   one lump with pads stuck on its shoulders. One limb ended near the
   ground and its pad lay at the foot. The bark tile's fine flakes made
   dashed stripes.
2. Girth ×0.75, flare 0.7, limbs drawn in to 40% at their ends, wood
   stopped short of the tips, larger pads, `kink` 0 (with `kink`, `up`
   does nothing to a shoot; only corners steer it). This was the first
   tree: a thick column under a broad table. But the limbs climbed nearly
   straight up, parallel, and were hidden by the pads' drooping lower
   tiers.
3. Lower divide (`first` 0.2), ceiling down to 1.35, thinner pads
   (sag 0.15–0.6), ridges wound twice as hard (`spin` 2). The table sits
   lower over a squat trunk. The twist reads on seeds 91 and 5. The limbs
   still run up as a bundle on seeds 92 and 12.
4. `spread` 0.95 → 1.2, `lean` 0.5 → 0.3. The ring leaves the trunk
   nearly level and the ceiling turns the limbs up again, so they wind out
   and up as asked. Some run into the room's walls (±0.95) before the
   ceiling and end low. Their pads hang a tier below the table, beside
   the trunk (seed 12, seed 5), which reads as a stepped table.

**What came out** (`ancient.png`, seeds 92, 91, 12, 5; top row `wide`,
bottom `low`, DPR 2). A short trunk about as broad at its foot as it is
tall to the divide, flaring into a wide skirt at the ground. Ridges wind
round it a turn or so up its height and carry on round each limb. It
divides at 40–45% of the height into four or five limbs. They leave
almost level, bend upward, and end at nearly one height. Over them sits a
flat crown about twice as wide as it is tall, its top a field of toothed
flute points and its rim ragged with hooked teeth. On three of four seeds
one or two limbs end lower and carry a pad of their own, half a tier down.
The plates are large, about the width of a limb, dark-furrowed and
elongated up the wood, and stay the same size on trunk, limbs and foot.
520–640 pieces a tree.

**Surprised:** the flat top needed no shaping of the crown at all. The
room's ceiling, which every grown wood already had, is what levels the
limbs' ends. And the `whorl` ring meant for cold-climate trees is exactly
an old tree's single divide. **Broke:** dashed rows on the flared foot
that survived switching the plates off, smoothing the mesh's shade and
raising the shadow's bias. They came from the ridges: their spiral phase
used each line segment's starting length, not the length at the point, so
the ridges stepped at every segment. Fixed (`ancient-bark.png`, before and
after).

**To render:**
`SEED=92 Q="habit=ancient" CAM=wide,low DPR=2 node runs/028-foliage/tools/shots.cjs OUT '[{"n":"ancient","o":{"cut":"ancient"}}]'`
(seeds 92, 91, 12, 5). The habit sets everything; `t_plates=0` turns the
plates off.

**Cheats, said plainly:** the trunk and limbs are tubes drawn round lines,
as the proto's stem is, and the pads are flutes put at the limbs' ends, as
the proto's whorls are. The lines themselves come from the sprout's graph,
moved onto the grown strands. The lean is a nudge to the trunk's first
direction, from the seed. Nothing is templated; the canopy's flatness and
the limbs' layout come from the wood.

**Not right yet:**
- Seed 92's limbs bunch up over the trunk. Seen low, its trunk is a
  waisted pot under them.
- The room's walls (±0.95, set by the wood mesh's own bounds) stop limbs
  that would have run further. A wider room would need the mesher's box
  widened.
- The `wide` camera still fits to the wood, not the crown, so a far pad
  is cut by the frame on seed 92.
- The bark shades only colour, not relief: the furrows are painted, and
  in low light the plates read as a pattern rather than as relief.
- Close up, the limb tubes are slightly lumpy near their ends, where the
  frames turn quickly.
- The pads' tops are a field of upturned points. A flatter, calmer top
  surface might read more as a table at distance.

**Proto check:** `proto` on seeds 92 and 91 at DPR 1, eye and near,
rendered before any edit and again after all of them: identical
(`ImageChops.difference(...).getbbox()` is `None` on all four), 386 and 462
pieces.

### Round 2 (after review)

**Asked (by the coordinating session):**
1. The plates read as black lines drawn on the trunk; make them read as
   raised.
2. The table is thin in places; make it thicker and more continuous, still
   ragged at the rim, with a darker underside from `low`.

**Prediction:** a height drawn with the plate tile, with plates up and
furrows down, used to tilt the shading normal, will light one edge of each
plate and shade its furrow, so the plates read as slabs and not as lines.
More value spread between plates will help. A fourth tier per pad, the
tiers stacked closer, pads reaching further toward their neighbours, and
the lower tiers darker will close the gaps in the table and darken it from
below.

**What changed:**
- `foliage.html`, plated bark only:
  - `makeBarkTile` now returns a height tile beside the colour tile: zero
    in a furrow, rising steeply (fur^0.45) to the plate's face, each face
    leaning a little one way.
  - The fragment shader samples it triplanar as it does the colour, and
    tilts the normal by its screen derivatives (`barkBump`, three's
    bump-map method written out, strength `uBump` 0.025).
  - Plates vary more in value (0.72–1.18, was 0.82–1.12).
  - Furrows are softer-edged and darken over a wider band.
- `canopy.js`, cut `ancient`, `pads`:
  - tiers 3 → 4, drop 0.035 → 0.03 H, reach 0.3 → 0.32 H, most 0.45 →
    0.5 H, meet 1 → 1.25, wide 1.2 → 1.25, sag [0.15, 0.6] → [0.12, 0.7].
  - A new pad setting, `under` (0.45; the shading fall to the lowest tier,
    0.22 before): the lowest tier is about half as light as the top.

**Tries:** a bump strength of 0.01 left the plates nearly flat. At 0.025
they stand as slabs with a lit edge and a shaded furrow.

**What came out** (`ancient-round2.png`: seeds 91 and 5 from `low`, round
1 against round 2; `ancient.png` re-rendered):
- **Bark:** the plates read as raised, faceted slabs. Each has a lit edge
  and a furrow in shade, and their values differ, so the trunk is a
  patchwork in relief rather than a net of drawn lines.
- **Table:** a deeper, more continuous band, from above and from the side.
  From `low`, its underside is a dark mass with the lower tiers' toothed
  hems hanging out of it.
- **Pieces:** 830–860 a tree, up from 620–640 and within twice the proto's
  count.

**Still not right:**
- A horizontal crease runs across the trunk about a third of the way up,
  where the line read off the wood meets the straight part carried down to
  the ground. It was there in round 1 and the relief shows it more.
- From `low`, seed 91's frame now shows the floor disc's far edge as a
  pale band at the bottom.
- The plates' lit edges can read faceted, almost crystalline, close up.

**Proto check:** rendered again after round 2, seeds 92 and 91, eye and
near: identical to the images taken before any edit (`getbbox()` is
`None` on all four), 386 and 462 pieces.

### Round 3: the grown wood, no new trunk, no new texture

**Asked (by the asker):** no building new trunks from scratch, and no new
textures.

**Retracted:**
- `limbTubes()` and the `t_limbs`, `t_girth` and `t_plates` settings in
  `foliage.js`. The trunk and limbs were tubes built round lines,
  whatever was said in their favour above.
- The plated bark in `foliage.html`: the colour tile, the height tile and
  the relief, from round 1 and round 2, together with the red default
  bark it carried. `foliage.html` is back to `main`'s exactly.
- `ancient-bark.png` and `ancient-round2.png` stay as the record of what
  was tried; they show the retracted wood.

**Prediction:** the `ancient` habit's own grown wood, drawn as it grew
(no `tube`), will already be stout, wound (`g_twist` 3) and leaning, with
a root flare of its own. If its lines are read off it only to tell the
pads where the limbs end, the crown will sit on that wood unchanged.

**What changed:**
- `foliage.js`:
  - the `ancient` habit has no `t`, so the wood is drawn as it grew.
  - a new habit flag, `axes`, with a guarded block that only reads lines
    and builds no geometry. It reads the trunk's line and every limb line
    carrying at least 8% of the strands off the grown strands, as before,
    and hands them on as `t.axes`, with `t.axis` the trunk's.
- The red is the page's existing setting, in the query:
  `bark=8e4f3a&barkDeep=2c1612`.
- `canopy.js` is unchanged since round 2.

**First try** (`ancient-grown.png`, top-left pair): the grown wood has
many more side shoots than the heavy limbs the pads sit on. They stood
out through and past the table as bare horns.

**Varied:** one sprout dial, `every` 0.14 → 0.35, the stretch a shoot
runs between forks (`ancient-grown.png`: left pair 0.14, right pair 0.35;
seeds 91 and 12). With fewer side forks, nearly all the wood ends under
a pad.

**What came out** (`ancient.png`, seeds 92, 91, 12, 5, `wide` and `low`,
DPR 2):
- **Trunk:** short, about as wide as it is tall to the divide, its
  strands wound round it. It leans and splays at the foot into four to six
  roots that arch over the ground, which the tubes never had.
- **Divide:** a third to halfway up, into a few heavy limbs that run out
  and up.
- **Crown:** the flat table of pads over them, ragged at the rim and dark
  underneath. It reads more gnarled and less tidy than the tube version.
- **Pieces:** 676–856 a tree.

**Still not right:**
- A few limb ends still stand through the table as spikes, on seeds 12
  and 91.
- Seed 12's trunk has a torn patch on its side, where the grown surface
  breaks.
- There are no plates on the bark: it is the plain wood shading in red.

**To render:**
`SEED=92 Q="habit=ancient&bark=8e4f3a&barkDeep=2c1612" CAM=wide,low DPR=2 node runs/028-foliage/tools/shots.cjs OUT '[{"n":"ancient","o":{"cut":"ancient"}}]'`

**Proto check:** rendered again after round 3, seeds 92 and 91, eye and
near: identical to the images taken before any edit (`getbbox()` is
`None` on all four).
