## 028 — pines: brushes (variation `brushes`, branch `pines/brushes`)

**Asked:** an open, sparse, scraggly tree. The trunk shows all the way up,
with a few long, bare, twisting limbs that zig-zag out and up. All the
foliage sits as dense round brushes at the very ends of limbs and twigs,
with bare wood between. The silhouette is a loose scatter of balls on
crooked sticks, with plenty of sky through it.

**What changed:**
- *(Retracted in round 3: the `brushes` habit and `t_limbs`. See Round 3.)*
- `foliage.js`, new habit `brushes`. Its sprout settings:
  - `kink` 1.1, `wander` 0.6, `bout` 0.22: shoots run straight, then turn
    hard corners.
  - `first` 0.25, `share` 0.3, `strands` 40, `every` 0.16: the trunk parts
    about a third of the way up into a few limbs that fork again.
  - `range` 0: no spurs.

  No shape is placed. The zig-zags are the sprout's own corners.
- `foliage.js`, new tube setting `t_limbs` (default 0, the proto's way)
  and `t_ltaper`:
  - With `limbs` set, every sprout limb down to that many forks deep is
    drawn as a tube round its grown line. The tube starts at
    `trunk radius × sqrt(strands carried / all strands)`, capped at 0.85
    of the parent's radius there, and tapers by `ltaper` to its end.
  - Each limb is fused smoothly to the wood it leaves.
  - The lines are handed on as `t.axes` (`{line, r0, parent, at}`,
    `axes[0]` the leader, the same line as `t.axis`).
  - Cheat note: the limbs are the sprout's lines, not lines read back off
    the relaxed strands as the leader is. They are grown, not placed, but
    the drawn tube can sit a little off where the strands settled.
- `canopy.js`, new setting group in `skirts.fl`: `brush` (0, off),
  `bristle`, `per`, `bwide`, `bsag`, `bup`. It is a new guarded branch at
  the head of the flutes code, taken only with `fl.brush` and `tree.axes`.
  - With it on, there are no tiers and no spire.
  - At the end of every axis, a brush: about `per` flutes radiating from
    the twig's end, spread evenly over a sphere around the twig's last
    direction.
  - Flutes pointing forward root at the tip. Flutes pointing sideways or
    back root further back along the twig, up to `bristle` of the brush's
    reach, so a brush is a ball (0) or a short bottle (more).
  - Each flute is toothed by the tree's `HAND`.
  - The whole brush is lit as one round body from its middle.
- `canopy.js`, new cut `brushes`: a copy of `proto` with
  `fl: { brush 0.1, bristle 0.35, per 26, bwide 0.45, bsag 0.15, bup 0.25, paint 0.06, lin 0 }`.
  - `paint` 0.06 is the depth of the fringe painting in world units, the
    same for every brush. It is not scaled to the asset.
  - `lin` 0: brushes have no lining, which halves their piece count.

**How to render:** *(retracted in round 3; use the command in the Round 3 section)*
cut `brushes`, query `habit=brushes&bark=6a5a50&barkDeep=302a28`.
`foliage.html` gives the dark pine bark only to `habit=mast`, so the bark
is passed in the query rather than editing the shared page.

```bash
SEED=92 Q="habit=brushes&bark=6a5a50&barkDeep=302a28" CAM=eye,near node runs/028-foliage/tools/shots.cjs OUT '[{"n":"brushes","o":{"cut":"brushes"}}]'
```

**Rounds** (`brushes-rounds.png`, rows r1–r3, eye; `brushes-bristle.png`):
1. **Prediction:** a high-kink wood with limbs drawn will fork once or
   twice into crooked limbs, each ending in a ball about 0.15 of the height
   across. **Came out:** the limbs zig-zag as hoped, with hard elbows on
   every seed. But there were only 4–6 tips, high on a tall, thick stem.
   The brushes were a few flappy, ragged leaves, mostly fringe and not
   mass, because a short flute lies wholly inside the painting's open
   rim. The wood came out pale clay (the bark colour is keyed to `mast`).
2. **Prediction:** more strands, a lower first fork and a thinner foot
   will give 6–13 tips spread over the upper two thirds. Drawing the
   painting's reach in to 0.06 will fill each flute with the needle mat.
   **Came out:** yes. 6–13 tips, the limbs parting from a third of the way
   up into Y-forks and right-angle elbows, and the brushes solid. But the
   brushes read as clusters of broad leaves: each flute was wide (0.7)
   and few (18). s5 reached 948 pieces.
3. **Prediction:** narrower flutes (0.45), more of them (26), no lining,
   and a larger reach (0.1) will give a ball with a bristly outline at
   fewer pieces. **Came out:** bristlier and chunkier, 314–712 pieces.
   **Surprised:** the flutes' upward flick (inherited from the tier
   flutes) swept every sideways flute up, so each brush stood as an
   upright flame and not a ball.
4. **Prediction:** cutting the flick (`bup` 0.25) and the sag (0.15) will
   keep the flutes radial and the brushes round. A range of `bristle`
   (0, 0.8, 1.8) will run from pom-pom to bottle-brush. **Came out**
   (`brushes-bristle.png`, near):
   - at 0, tight round balls with the twig's end buried, wood bare right
     up to the ball;
   - at 0.8, slightly oval, the last stretch of twig clothed;
   - at 1.8, long bottle-brushes that run down the twigs and merge where
     twigs are close, so the open gaps start to close.

   The default was set to 0.35, near the ball end.

**What the tree is:** a smooth tapering stem, flared at the foot and bare
for a third to half the height. It parts into two to four limbs that each
run straight a while, turn a hard elbow, and run on, forking into Y's and
right angles. They thin from about half the trunk's girth to twig size.
Each limb's and twig's end carries a round, bristly ball about a fifth of
the height across. The ball is built of 20–30 short toothed wedges
pointing every way, its outline a ring of hooked points. The balls stand
apart from one another with sky between, so the silhouette is a loose
scatter of spiky discs on angular sticks. Trees differ in kind:
- s12 and s5 are wide and open, a candelabrum of forks;
- s92 is lopsided, with a long leaning leader and a cluster of balls on
  one side;
- s91 is a tall bare pole with a crowded knot of balls only at its top.

Pieces: 314–712 a tree.

**Still not right:**
- s91 is the weak seed. The leader runs up almost alone, so the tree is a
  stick with a head, not a scatter.
- Where two twigs end close together (s92's middle, s5's top right), their
  balls fuse into one lumpy mass.
- Close up, the flutes still look like the curled tier flutes they are:
  some read as leaves more than bristles. A flute shape made for brushes
  (narrow, straight, many teeth) would read more as bristle.
- The limbs carry the trunk's colour but none of its ridges, so they look
  smoother and plainer than the stem.
- Where a limb leaves the trunk at a shallow angle, the smooth fusion
  leaves a long web (s5, low on the trunk).
- Some s5 tips run out of frame in `eye`; the tree is wider than the
  camera's fit.
- The leaf hue is the proto's. The bark needs the query colours (see
  above) until the page knows this habit as a pine.

**Proto check:** `proto` on seeds 92 and 91, `eye` and `near`, `DPR=1`,
rendered before any edit and after all of them. `ImageChops.difference`
`getbbox()` is `None` for all four images. Pieces are unchanged (386, 462).

### Round 3: no new trunk; the mast's own tube on a crooked line graph

**Asked (the user's rule, passed on by the coordinating session):** no new
trunks built from scratch and no new textures. The trunk has to be the
proto's own trunk system. Its topology may change, but it must stay that
system, because that is also how the roots are handled.

**Retracted:**
- The `brushes` habit. It was a second grown wood with its own settings
  table.
- `t_limbs` and `t_ltaper` (renamed `t_forks` on the merged main). They
  were a second way of drawing wood: each limb a plain tapered tube on the
  sprout's line, unioned onto the stem, with none of the stem's ridges,
  spiral or wobble.

**Prediction:** the mast's own wood, with its sprout dials turned in the
query (`kink`, `wander`, `bout` up; `first`, `share`, `strands`, `every`
toward an early, repeated fork), will grow the same crooked, zig-zag limbs as
the retracted habit did. The mast's own settings stay as they are: foot,
roots, `helix` and the tube's dials. Then:
- Read each limb's line off the grown strands, as the leader's is: each
  sprout point pulled to the strand-weighted middle of the wood near it.
- Draw each limb with the stem's own skin: girth taken from the stem's
  `rad()` where the limb leaves it, times the limb's share of the strands;
  the same ridges in the same spiral; the same wobble.

The tree will keep the zig-zags. The limbs will read as the same bark and
ridging as the trunk rather than smooth pipes. The foot, flare and roots
will be the proto's. Pulled onto the wood, the lines will be a little
smoother at the elbows than the sprout's raw corners. Twigs drawn no
thinner than 0.016 (the mesh step is 0.011) will not drop out, so no brush
will float.

**What changed** (`foliage.js`, tube block, `t_grown`, 0 by default):
- The wood is the mast's, with its sprout dials turned in the query:
  `tall` 1.6, `first` 0.25, `share` 0.3, `up` 0.5, `plumb` 0.6,
  `spread` 1, `strands` 40, `every` 0.16, `reach` 1.1, `twig` 0.25,
  `range` 0, `lengths` 0.5, `kink` 1.1, `wander` 0.6, `bout` 0.22,
  `domeR` 0.9.
  - The mast's own foot, roots, `helix` and tube dials are left as they are.
  - `t_cut` 0, so the leader's end is drawn under its brush.
- `t_grown` n: every sprout limb down to n forks deep has its line read off
  the grown wood. Each point of the sprout's line is pulled to the
  strand-weighted middle of the strands within 0.05 of it. The leader's
  line is read off the strands the same way.
- Each limb is drawn with the stem's own skin:
  - Girth at its foot is the stem's `rad()` there × √(strands carried /
    half the strands), capped at 0.85 of what it leaves, thinning to 0.45
    by its end, never under 0.016.
  - The same `wob`, the same `ridges` running in the same `spin`, and
    the same `ridge` depth, by height.
  - Joined to the stem with a smooth minimum. The stem's own `wood` (foot,
    flare, knots, its line carried into the ground) is untouched.
- `t.axes` as before: `[0]` the leader (`t.axis`), then each limb with
  `parent` and `at`.
- The canopy (`fl.brush`) is unchanged.
- Cheat, as with every tube: the girth and skin are drawn by hand round
  lines read off the wood.

**Tries** (`brushes-round3.png`, eye):
- Top row: round 2, on the retracted habit.
- Middle row: the first try. The limb lines were pulled onto the wood and
  then eased twice. Every elbow came out rounded, so the limbs read as
  sinuous curves, not zig-zags.
- Bottom row: the easing dropped. Now the default.

**What came out** (`brushes.png`, re-rendered: `eye` above, `turn` below):
- The zig-zags are back: right-angle elbows on s12 and s91 (`turn`), and
  Y-forks.
- The limbs wear the trunk's bark and ridging. They are thicker than the
  smooth pipes of round 2, so they read as one wood with the stem.
- **Surprised:** the mast's `helix` turns the stem into a swaying S. The
  trunk now twists from the ground up, where round 2's habit stood nearly
  straight to its first fork. The tree is more scraggly for it.
- 5–8 brushes a tree (round 2 had 6–13) and 266–420 pieces, because the
  mast's wood forks less. Every brush sits on a twig.
- The floating brush is gone: twigs are drawn no thinner than 0.016, above
  the mesh step.
  - *Correction:* the floating brush the review reported came from a merge
    that had dropped this branch's limbs. It was never on this branch. The
    0.016 floor is kept, but it fixed nothing that was broken here.
- The bark is dark without query colours, since the habit is `mast`.

**How to render:**

```bash
SEED=92 Q="habit=mast&tall=1.6&first=0.25&share=0.3&up=0.5&plumb=0.6&spread=1.0&strands=40&every=0.16&reach=1.1&twig=0.25&range=0&lengths=0.5&kink=1.1&wander=0.6&bout=0.22&domeR=0.9&t_cut=0&t_grown=3" CAM=eye,turn DPR=2 node runs/028-foliage/tools/shots.cjs OUT '[{"n":"brushes","o":{"cut":"brushes"}}]'
```

**Still not right:**
- The wood's settings live in the query, not in the cut, because the cut
  cannot reach the wood (the same as parasol's).
- Fewer tips than round 2. A sparser tree, as asked, but s91's brushes
  crowd into one knot at the top.
- s92's two main limbs cross each other in `eye`. s5 has a long slot
  between the leader and a limb that runs beside it before parting, which
  reads as a hole through the trunk.
- s5's top runs out of the `eye` frame.
- Close up, the brushes' flutes still read partly as leaves (unchanged).

**Proto check:** `proto` on seeds 92 and 91, `eye` and `near`, `DPR=1`,
against the images kept before any work. `getbbox()` is `None` for all
four. Pieces 386 and 462.

## Round 4: rooted

**Asked (`ROOTS.md`):** a trunk without roots is no trunk. The brushes
trunk, the tube, stood on a smooth bell and is disqualified. Grow a new
trunk from the grown wood's own topology, kneaded for this species, roots
included. No tube.

**Retracted:**
- The round 3 trunk (`t_grown`, held and never merged) is retired.
- The tube trunk of rounds 1–2 (`HABITS.brushes` with `t: { tube: 1,
  forks: 3 }`, on main as `t_forks`) is replaced by the habit below.
- The merge of `pines/all` took its side wherever this branch conflicted.

**What the species needs from its wood:** a crooked trunk that parts low
into a few long zig-zag limbs, with bare wood everywhere and the foliage only
at the ends. The roots should be of a piece with that: few, long and
crooked, sprawling over the ground like the limbs above, a claw and not a
skirt. The foot is a knot where three or four roots and the trunk meet,
not a bell.

**Round 4.1 prediction:** the mast's growth rule with these dials turned
will grow that wood, drawn as it grew:
- corners (`kink` 1.1, `wander` 0.6, `bout` 0.22);
- an early first fork (`first` 0.15) and a third of the strands leaving at
  each fork (`share` 0.32);
- no `helix`;
- a thicker foot (`foot` 0.11);
- few root families (`feet` 3), and long roots (`roots` 0.5).

From `footw` the foot will show three thick roots running out and down over
the ground, each a bundle of strands that thins as it goes, and the trunk
above will lean and kink. The limbs, being bundles of a few strands, may
fray at their ends.

**Rounds** (`brushes-round4.png`: the wood alone at `footw`; rows 4.1, 4.3, 4.4):
1. **4.1** (prediction above). Every seed has roots: two to four running
   out from the foot over the ground and dipping in and out of it. But the
   foot was 0.11. The trunk came out a fat, flattened bundle, nearly as wide
   as a fifth of its height, and on s5 it twisted into a ribbon. Above it,
   limbs of one or two strands frayed into beaded chains. Loose flat chips
   stood off the trunk, and on s91 a square-ended block stood beside the
   foot.
2. **4.2, prediction:** the drawing's `bare` flag (no slivers, plates or
   bark cells) will clear the chips. **Came out:** almost nothing changed.
   The chips are not drawing detail. They are strands that snap short and
   keep their girth to the break, a rule of the growing itself that the
   other grown trees share. Reverted. (Not in the sheet: it looks the same
   as 4.1.)
3. **4.3, prediction:** a thinner foot (0.075) will give a slimmer trunk
   with longer-looking limbs. The roots will thin with it but still read.
   **Came out:** yes. The roots now part from the foot as three or four
   separate claws, splayed and crooked. **Surprised:** the trunk being
   thinner made the roots more visible, not less, because they no longer
   merge into the foot's mass. But every strand was now about one mesh
   cell thick. The upper limbs frayed worse, into dashed chains and ribbons
   of single strands.
4. **4.4, prediction:** fewer, fatter strands (`strands` 36 → 14, each
   about 1.6 times as thick) will draw every limb solid. There will be
   fewer forks, so fewer tips, which suits a sparse tree. **Came out:**
   - Solid limbs, zig-zag, with hard elbows (s91 and s5 have right-angle
     turns).
   - The trunk is a crooked, knobbled column. It parts at a quarter to a
     third of the height into two or three limbs, which fork again.
   - The foot is a knot from which three to four roots run out and down:
     long (up to half the tree's height across the ground), thick at the
     foot, thinning to points, crooked, one or two forking. On s91 they
     spread like fingers; on s92 there is one long root to the left and a
     short heavy spur to the right.
   - Only the last centimetres of the finest twigs still break into dashes.

**What changed** (`foliage.js`):
- `HABITS.brushes` is replaced. It no longer has `t`, so there is no tube.
  - `pine: 1`, for the dark bark.
  - `stems: { sub: 3 }`: the lines are read off the grown wood by mound's
    `stems()`, the leader and every shoot three forks deep, handed on as
    `t.axes`.
  - Wood: `foot` 0.075, `tall` 1.4, `first` 0.15, `share` 0.32, `up` 0.5,
    `plumb` 0.6, `spread` 1, `strands` 14, `every` 0.16, `reach` 1.1,
    `twig` 0.25, `range` 0, `lengths` 0.5, `kink` 1.1, `wander` 0.6,
    `bout` 0.22, `roots` 0.5, `feet` 3, `taper` 0.6, `domeR` 0.9, `domeH` 2,
    `high` 1.9, `wide` 0.95.
  - Growing: `twist` 1.5.
  - Nothing is placed: the roots, foot and trunk are what the sprout and
    the growing make of these dials.
- The canopy cut `brushes` is unchanged. Its brushes sit on the ends of the
  read lines. A line read off the wood stops where the wood stops, so every
  brush sits on wood.

**What came out** (`brushes.png`, re-rendered: `eye` above, `turn` below):
- A dark, crooked, knobbled trunk standing on three or four sprawling root
  claws, leaning on some seeds (s91 strongly).
- It parts low into a few long limbs that zig-zag out and up, with 5–7
  round bristly brushes at their ends and bare wood and sky between.
- More gnarled and less sleek than the tube trunk: holes and seams where
  strands part and rejoin, knobs where they snap.
- 254–344 pieces a tree.

**How to render:**

```bash
SEED=92 Q="habit=brushes" CAM=eye,turn DPR=2 node runs/028-foliage/tools/shots.cjs OUT '[{"n":"brushes","o":{"cut":"brushes"}}]'
SEED=92 Q="habit=brushes&bare=1" CAM=footw,foot DPR=2 node runs/028-foliage/tools/shots.cjs OUT '[{"n":"brushes","o":{"cut":"brushes"}}]'
```

**The gate** (`brushes-roots.png`, top row: the grown wood at `footw`,
`bare=1`): roots run out from the foot over the ground on all four seeds.
- s92: one long root to the left that forks, and a broad spur to the right.
- s91: four finger roots fanning to the right.
- s12: three roots, one hooking back.
- s5: four, two long.

No bell anywhere. The bottom row is the old tube trunk from this branch
(round 3, `t_grown`), rendered before any change, standing on its smooth
bell.

**Proto check:** `proto` on `habit=mast`, seeds 92 and 91, `eye` and
`near`, `DPR=1`, against the images kept before round 1. `getbbox()` is
`None` for all four. Pieces 386 and 462.

**Tube code this variation added, to be retracted at merge:**
- In `foliage.js` on `pines/all`, the tube option `forks` (`t_forks`) and
  `ltaper` (`t_ltaper`), with their block "`forks`: THE LIMBS TOO, AS
  TUBES". Nothing else uses them now. They were this branch's `t_limbs` /
  `ltaper`.
- The old tube-based `HABITS.brushes` (`t: { tube: 1, …, forks: 3 }`),
  already replaced here.
- `t_grown` from round 3 was never merged. (The `fork` habit's own
  `t: { grown: 1 }` on `pines/all` is that worker's, and is not this.)

**Still not right:**
- The finest twig ends still break into short dashes beyond the brushes
  (s12, top middle).
- Some brushes sit a little short of their twig's end, where the line
  reading stopped before the wood did.
- The trunk has holes and seams where strands part. That is gnarled, as
  wanted, but on s92 it reads as torn.
- s91 leans hard and its roots all go one way. Characterful, but it may
  read as falling over.
- Only 5–7 brushes a tree. Sparse, as asked, but s5 is close to bare.
