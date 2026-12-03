# proto (pines/proto)

## round 4: rooted

**Asked:** the proto pine's trunk was the tube (`T.tube` on `habit=mast`). It read one line off the grown wood above
the roots and drew a smooth bell into the ground, so it had no roots and is disqualified (`variants/ROOTS.md`).
Remake the proto on a new habit `proto`. Its trunk is kneaded out of the grown wood's topology (roots, foot, trunk,
partings) and drawn as it grew. It has one straight leader the whole height, is beefy and comical, and carries the
proto's skirts of flutes and its spire. Its roots are of its own choosing.

**The species' roots, chosen:** a tall pole needs a wide grip. A handful of heavy roots (five families of strands,
`feet` 5), of much one size (`rank` 0.6), each going its own way. The foot swells into them as flanges, not a bell.

**What changed:**
- `foliage.js`: a new habit `proto`. No tube, and `mast` is untouched.
  - **Sprout dials:** `foot` 0.2, almost three times the mast's 0.07. `perch` 0.9. `strands` 32. `helix` 0, `kink` 0
    and `wander` 0.05, so the leader is straight rather than the mast's snaking helix. `taper` 0.85. `roots` 0.45,
    `feet` 5. The partings stay the mast's (`first` 0.85, `share` 0.2), a few short limbs at the top that the spire hides.
  - **Growing dials (`g`):** `clumps` 5, `cling` 0.35, `rank` 0.6. Also `grip` 0.8, `collar` 1.6 and `flare` 0.16:
    more of each strand's girth leaves as a surface root, and the root leaves the foot wider and narrows over a longer
    run.
  - **Flags:** `axes: 1` reads the leader's line (and any limb carrying 8% or more of the strands) off the grown strands
    with ancient's reader, handed on as `t.axis` / `t.axes`. `pine: 1` gives the dark bark.
- `canopy.js`:
  - A new cut `rooted`, a copy of `proto` with one new option, `fl.crossUp` 0.06.
  - `fl.crossUp` (default 0, the proto's) stands the spire's tip that much of the height higher above the end of the
    read line.
  - The `proto` cut is not edited.

**Rounds, each with its prediction first** (seeds 92, 91, 12, 5; wood alone at `footw`, and the whole tree at `eye`
and `near`):

1. **Habit as above,** but with `taper` 0.75, `foot` 0.17, default `grip`/`collar`/`flare` and `cling`.
   - *Predicted:* a fat straight column on five roots of one size, evenly round.
   - *Came out:* roots on all four seeds, 4–6 each. But they were wire-thin out of a thick base and bunched to one side
     on 92 and 12; the clumps did not spread them. The trunk was a long cone, and its top frayed into loose ribbons
     curling off the stem (5, 12).
2. **How much girth goes into the surface roots:** `grip` 0.8, `collar` 1.6, `flare` 0.16.
   - *Predicted:* roots about 1.6× as thick, and the foot swelling over about a trunk's width into each root as a
     flange.
   - *Came out:* roots about half again as thick, flanged into the foot; 5 became a clean four-legged splay.
   - *Surprise:* on 91 the collars stood as flat-topped blocks beside the foot, like masonry, not a smooth swelling.
3. **Taper:** 0.75 → 0.45.
   - *Predicted:* the girth holds higher, and less fraying at the top.
   - *Came out:* the stem was fatter higher up with fewer loose ribbons. It still read as a long cone above
     mid-height, because strands end one by one up the stem whatever the taper.
   - *Broke:* with the proto's canopy, the leader's top (still about half the foot's girth) stood bare above the
     spire on every seed, as a brown stake.
4. **Canopy (cut `rooted`):** `crossUp` 0.06.
   - *Predicted:* the spire's tip rises over the stake and closes over it, and the tiers are unchanged.
   - *Came out:* the tip did rise clear, but the thick wood still showed through the spire's fringed sheets as a
     brown cone. The wood had to thin; a canopy option could not fix that.
5. **The trunk's profile:** a steeper cone (`taper` 0.85) from a wider foot (`foot` 0.2). This retracts round 3's
   taper.
   - *Predicted:* the visible lower third is as thick as before (about 0.14 radius at a third of the height); the top
     is about a third of round 3's girth and hides in the spire; the roots get thicker with the foot.
   - *Came out:* as predicted. Below the skirts the trunk is a fat column about a seventh of the tree's height across
     at the foot, on heavy flanged feet. Inside the spire the leader is a thin line, faintly visible on 91 and 12.
   - *Broke:* a loose chip floated off a root on 12.
6. **The root fan:** `cling` 0.88 → 0.35. Each root runs out from where its family sits in the foot and is pulled
   less toward a shared heading.
   - *Predicted:* the roots spread more evenly round 92 and 12.
   - *Came out:* 92 and 91 now splay round three sides, and 5 stands on five roots evenly round it. 12 still grips
     mostly two ways: from above, a V.
   - *Surprise:* the trunk's surface changed too. The strands settle against where their roots are anchored, so the
     torn slabs up the stem rearranged, and the chip on 12 went away.
   - *Broke:* two small patches of dotted mesh on the trunk just above the foot on 92.

**The gate** (`variants/proto-roots.png`, top row: wood alone at `footw`): roots are visible running out over the
ground from the foot on all four seeds.
- 92: four, splayed round three sides, the front one long and heavy.
- 91: four, a fan forward and to both sides, two of them lying close together at the front.
- 12: three or four, two heavy front legs and one behind.
- 5: five, evenly round.

The bottom row is the old tube at the same camera: a smooth bell on every seed.

**How to render it:**

```bash
SEED=92 Q="habit=proto" CAM=eye,near node runs/028-foliage/tools/shots.cjs OUT '[{"n":"proto","o":{"cut":"rooted"}}]'
SEED=92 Q="habit=proto&bare=1" CAM=footw,foot node runs/028-foliage/tools/shots.cjs OUT '[{"n":"proto","o":{"cut":"rooted"}}]'
```

Pieces per tree are 382–438, inside the proto's range.

**Proto check:** `proto` on `habit=mast`, seeds 92 and 91, `eye` and `near` at DPR 1, before and after. The
`ImageChops.difference(...).getbbox()` is `None` for all four. The proto is unchanged.

**Tube code this variation added earlier:** none. The proto's tube (`T.tube`, its `t` settings on `mast`, and the
tube block in `foliage.js`) belonged to the original; it is retracted for the proto by this round. It stays in the code
because `mast` and other habits still read it.

**Still not right:**
- **Trunk surface:** it is rough with torn, flat-faced slabs, the strands' layering showing as facets and dark seams.
  It is gritty, but not the bold, smooth comic mass the brief asks for.
- **Mesh patches:** on 92 the trunk carries two small dotted patches.
- **Collars:** on 91 some collars still stand as blocky flanges.
- **Leader top:** a thin line of wood shows inside the spire on 91 and 12.
- **Seed 12's roots:** they grip two ways, not all round.
- **Limbs:** the partings near the top are hidden, not used. Whorls of the skirts are still placed by height, not on
  limbs the wood grew.
- **Proportion:** the trunk is very stout for its height (about 1:7 at the foot), so in `eye` the canopy reads
  narrower against it than the proto's did.

## round 4b: cleanup

**Asked** (by the coordinator, after round 4 was merged into `pines/all`), one change at a time:
1. the two dotted patches on seed 92's trunk;
2. the leader showing through the spire, to be hidden by growth, not by the canopy;
3. the torn, flat-faced slabs, trying fewer, fatter strands while keeping the roots.

**Changes and what came out.** Seeds 92, 91, 12 and 5; wood alone at `footw`, whole tree at `eye` and `near`.

### 1. The dotted patches

**Prediction (`plates: 0`):** the patches are page7's shell plates. These are drawn `rho × 0.2–0.3` thick, about
0.008 here, which is less than one mesh cell (0.011), so they mesh as perforated lattices. The patches go.

**Came out: nothing changed.** The page reported 0 plates, and the patches were still there. So they were not plates.

**Prediction (`bark: 0`, which replaces `plates: 0`):** the field had one bark layer of 25 cells, about 0.015 thick
with some peeling. The patches are bark cells, and the flat, dark-seamed slabs may be bark too.

**Came out:**
- Both patches are gone on 92, and so are the flat, dark-seamed slabs on every seed. Those slabs were bark cells,
  not strands.
- What is left is the strands' own wound bands.
- The roots are unchanged.

**Lost:**
- The bark carried the darker colour, so the wood now reads a lighter, warmer brown.
- s5 shows a short row of small dark dots high on the trunk.

### 2. The leader in the spire

**Prediction (`first` 0.85 → 1, `range` 0.5 → 0):** with `range` > 0, the first parting fell anywhere from half the
leader's length to past its top. On 12 that parting made two wood prongs standing in front of the spire, one with
a split tip pointing sideways. With no partings, the prongs go, and the leader ends alone inside the spire.

**Came out:**
- The prongs on 12 are gone.
- 91's wide brown cone narrowed to a line. Surprise: that cone had been the leader and a limb side by side.
- A thin leader line was left in the spire on 92, 91 and 5.
- The wood no longer parts at all: roots, foot and trunk, with no partings.

**Prediction (`taper` 0.85 → 1):** the leader's girth runs to nothing at its top. The line thins by about a third
where the spire begins, and the lower trunk barely changes (about 5% thinner at a third of the height).

**Came out:** as predicted. At DPR 1 the leader is a faint line in the lower spire. At DPR 2 (`variants/proto.png`,
`near`) it still shows on all four seeds as a thin spike in the dark lower spire. It is not a cone any more, but it is
not fully hidden either.

### 3. The torn slabs

**Prediction (`strands` 32 → 14 at the same foot):** each strand becomes about 0.046 thick, roughly four mesh cells
(it was about 0.031). The surface closes into about 14 thick twisted cords. The roots keep their number and total
girth, made of fewer, fatter strands, and the top may end in a few chunky strand ends.

**Came out:**
- The trunk's surface closed into a few broad cords wound round the column, with far fewer torn facets.
- The roots stayed at 4–5 per seed and got chunkier.
- The leader in the spire got a little thinner again.

**Surprise:** the root tips came out blunt and square-ended, notched on s5.

**Broke:** a ring of small dark perforations runs round the collar, where the flanges meet the trunk, clearest on 12
and 92, faint on 5.

**The gate** (`variants/proto-roots.png`): roots are visible on all four seeds.
- 92: four, two forward legs with squared ends.
- 91: five, splayed round.
- 12: four or five, a blocky cluster forward and a long one to the right.
- 5: five, one long to the left and a notched one forward.

**Settings now:**
- `habit=proto` sprout dials: `strands` 14, `first` 1, `range` 0, `taper` 1.
- Growing dials: `bark: 0` is added.

The cut is still `rooted`, and the queries are the same as in round 4. Pieces per tree: 326–438.

**Proto check:** `proto` on `habit=mast`, seeds 92 and 91, `eye` and `near`. The difference `getbbox()` is `None`
against the renders made before round 4.

**Still not right:**
- The leader is a thin visible spike in the lower spire at DPR 2.
- The ring of perforations at the collar.
- The squared root ends.
- The lighter wood without bark.
- Seed 12's roots still lean forward.
