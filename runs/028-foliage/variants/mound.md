## 028 — pine variation: the mound (`mound`)

**Asked:** no single trunk. Several stems (three to seven) rise from one
base and sprawl out and up, each curving skyward at its end, together a
low, dense cushion much wider than tall. The surface a packed carpet of
short upturned flutes, reading as one rounded, slightly lumpy mass. Each
stem's tip pokes up a little as a short spire. Close to the ground the
stems show as thick, curving wood. Stems whose foliage grows into each
other navigate rather than interpenetrate.

**What came out** (`mound.png`: seeds 92, 91, 12, 5; eye on top, from
above below; `mound-near.png` close and low): a low cushion about two and
a half times as wide as it is tall, its top a broad shallow dome, its
sides falling to a skirt that lies on the ground. The skin is closed: from
the side no sky shows through it, and from above only short lengths of
stem show, mostly in shallow furrows where two stems' coats meet. The
outline is broken all over by the flutes' flicked tips, so the edge is
spiky at close range and rounded at a distance. Under the skirt, on the
side away from the camera on seed 12 and in the near views, the stems
show as tapering brown tubes running low over the ground from a squat
stump. Seeds differ in plan: 92 is a round mound with one lobe pushed
out, 91 a wide crescent, 12 a long oval with a spur, and 5 nearly
square. 736–936 pieces a tree (the proto has 386–462).

### The wood (`foliage.js`, habit `mound`, `t_stems`, `t_sub`)

**Prediction:** a single ring of shoots off the leader low down
(`whorl` 5 with a `tier` longer than the tree, so there is no second
ring), with `kink` 0 so `up` acts all along a shoot, will give stems that
leave nearly level and bend up toward their ends. A wide, low dome
(`domeR` 1.25, `domeH` 0.85) will hold them low.

**What came out**, first on the sprout's lines alone, drawn flat in
side and top view, then grown:
- The first lines (`up` 0.9–4) stood up as a vase. That was partly a
  fault in my check: run without a ground, `sprout` stops every shoot
  below 0.3, so low stems died at once. With the ground given, `up` 1.2
  and `spread` 1.6 give stems that sprawl near the ground and turn up at
  their last third (`mound-wood.png`).
- Their side shoots all turn upright under the same `up`, like antlers.
  Read as axes too (`t_sub`), they lift the foliage into a cushion. The
  ring stems alone left a flat star with foliage on its arms.
- 4–6 ring stems plus the leader: 5–7 stems from the foot. With their side
  shoots, 16–21 axes in `t.axes`.

**Lines read off the grown wood:** each sprout line is a guide. Along it,
every 0.03, the line point is the girth-weighted middle of the grown
strand points within 0.07 of the guide. The guide is carried along by
however far the line has already drifted from it, so the line follows
the strands. The leader is `t.axis` and `t.axes[0]`. The ring stems have
`parent` 0, with `at` set to where they leave it. Side shoots have the
ring stem as `parent`.

**Drawn as tubes** (a cheat, like the mast's tube): each axis is a
tapering, ridged tube round its read line. Girth goes as the square root
of the strands it carries. The tubes are joined with a smooth minimum, so
the forks are one wood, and each tube stops `t_cut` 0.15 short of its tip.
The segments are hashed into cells so that the distance field stays
fast.

**Broke:** the first foot was a swollen dome, wider than the whole
crown's stems. The leader's full girth, times `t_fat`, the flare and the
ridges, was being smooth-joined to every stem at once. Fixed by drawing
the leader at 0.8 of the sprout's foot girth, the stems at `t_fat` 1.05,
and a smaller flare. The mesher's box is ±1.03 wide, so the room (`wide`
0.95) keeps the wood inside it. The foliage may reach past it.

### The foliage (`canopy.js`, cut `mound`, `skirts.mound` and `skirts.md`)

The cut is the proto's cut with `mound: 1`. When `tree.axes` is present,
a new branch walks flutes along every axis instead of up one leader. The
proto's `flute()`, the tree's `HAND` (teeth, notch, flick), the fringe
painting and the crossed-sheet spire are used unchanged. Rounds
(`mound-rounds.png`, seed 92):

1. **A ring of flutes round each stem**, leaning toward its tip and up.
   *Predicted:* stems coated as bottlebrushes, run together into a mass.
   *Came out:* first far too small, with 1340 pieces, because length was
   scaled to the low mound's height. Scaled up, the flutes splayed every
   way: a shaggy bowl of separate spikes on fat bare stems.
2. **The mound's own outward direction as each flute's "up"** (`face`),
   and no flutes pointing into the mound (`skin`). *Predicted:* the
   planes fall toward the body and shingle a skin. *Came out:* somewhat
   more shingled, but the stems (still upright then) made a vase. This
   is what sent me back to the wood.
3. **The flutes turned out from the middle** (`out`, `ring`). Then
   **twice as long, half as many, on thinner stems** (`len`, `step`).
   *Came out:* the wood stopped dominating, and a low dense mass appeared,
   wider than tall. But it was ragged: flat jagged leaves standing every
   way.
4. **A skin read off the wood** (`hull`). Over 160 directions from a point
   below the mound's middle, the farthest stem point within a cone of
   each, eased among neighbours, gives one rounded, slightly lumpy
   outline. A flute's length becomes whatever carries its tip just past
   that outline (`pad`). Flutes lie along the skin and tilt off it only a
   little (`out` 0.35). *Predicted:* a rounded surface. *Came out:* denser
   and closed, with a rounded top. But the flutes rose nearly vertically
   up the steep sides of the skin, and read as flames.
5. **Downslope** (`lift` −0.5): flutes run out and down along the skin,
   as the proto's whorls hang, and only their tips flick up. They are also
   shorter and more numerous. Over the last 30% of a stem its own outline
   wins over the skin (`tipFree`), and the stems are clothed only from
   0.35 of their length (`from`), never pointing down (`low` −0.1).
   *Came out:* the rounded, closed cushion described above.

**Navigation** (`mound-navigate.png`: stems ignoring each other, against
giving way, seeds 92 and 5). All flutes are first laid out as bodies, each
measured at 45% and 85% of its length with the half-width it has there.
Then, for `pass` 10 rounds, every pair from two different stems that
overlaps by more than `share` 0.27 is pushed apart. Both flutes are turned
away from each other (`push`) and both are shortened a little (`give`).
A stem's side shoots belong to its body.

Counted (pairs from different stems still overlapping by more than 0.27):

| seed | stems ignore | after 10 rounds |
|---|---|---|
| 92 | 1232 | 53 |
| 91 | 1647 | 66 |
| 12 | 861 | 44 |
| 5 | 956 | 37 |

The measure is coarse: two balls per flute. Judged by eye as well, it
shows in the pictures. Giving way opens shallow furrows between the
stems' coats, the stems show a little more, and the outline gets more
lumpy and less smooth.

**Tries, retracted:**
- Every axis (each side shoot too) as its own body: 1000–1900
  overlapping pairs every round, never resolved. The shoots were fighting
  their own parent stems.
- Turning only, without shortening: overlaps stayed at about 1100–1400.
  The mound is too densely packed for turning alone to make room.
- Turning along the skin only (`slide`): it opened more holes, not fewer.
- Gentler pushes: 270–380 pairs left overlapping, which amounts to
  ignoring each other.
- Crowding out the shorter of each pair still overlapping (`cull`): it
  removed two thirds of the flutes, the short outer ones that make the
  skin, and left bare antlers of wood. `slide` and `cull` are kept as
  options, off.

**Surprised:**
- Ignoring each other gives the smoother cushion. The rule costs
  closure, and the furrows it leaves are where the stems' separate bodies
  read at all.
- The side shoots, not the stems, make the mound. Without them the
  foliage on the ring stems alone is a flat star.
- Reading a skin off the wood (round 4) did more for "one mass" than any
  change to the flutes themselves.

### How to render it

```bash
SEED=92 Q="habit=mound" CAM=eyew,abovew,nearw DPR=2 node runs/028-foliage/tools/shots.cjs OUT '[{"n":"mound","o":{"cut":"mound"}}]'
```

`shots.cjs` has four new cameras: `eyew`, `loww`, `turnw` and `abovew`
are the same views fitted looser, and `nearw` is a low close view at
0.4 m. The fit sizes the frame by the bounding box's diagonal, and the
viewport is portrait, so a body much wider than tall is cropped at the
sides by `eye`. The old cameras are unchanged. `foliage.html` gives
`habit=mound` the pines' dark bark, as it does `mast`.

### Files and options

- `foliage.js`:
  - habit `mound`.
  - The new function `stems()`, run when `t_stems` is set.
  - New tube options `t_stems`, `t_sub`, `t_fat`; all default to off or 1,
    so the mast is unchanged.
- `canopy.js`:
  - cut `mound`.
  - `skirts.mound` (0 by default) and the group `skirts.md`.
  - The new branch in `skirts()` before the flutes, which runs only when
    `mound` is set and the tree has `axes`.
- `foliage.html`: bark colour for `mound`.
- `tools/shots.cjs`: the extra cameras.

### Cheats

- The tubes, as for the mast.
- The spires are the proto's crossed sheets, set by hand on each ring
  stem's tip.
- The skin is read off the stems' own points, but a flute's length is
  then set to reach it. That is an outline imposed on the flutes, in the
  same way the proto's `prof(h)` is.

### Not right yet

- The spires do not read. They sit at the ring stems' tips, but the skin
  and the neighbouring flutes mostly cover them. "Tips poking up" shows
  only as the higher bumps of the outline.
- The snaking wood near the ground shows on seed 12 and from low or near
  views. From eye height the skirt mostly hides it.
- Close up the carpet is busy: many toothed flutes at many angles, the
  proto's busyness at a larger count.
- Pieces are 736–936, about twice the proto's: at the brief's limit.
- A few bare stub ends of side shoots still show on top (seeds 91, 5).
- The navigation is between straight-line stand-ins for the flutes, not
  their real folded surfaces. 37–66 pairs still overlap by more than the
  share after 10 rounds.

### Proto check

`proto` on seeds 92 and 91, `DPR=1`, `eye` and `near`, before and after:
`ImageChops.difference(...).getbbox()` is `None` for all four. Pieces
are 386 and 462, as before.

## Round 3 — the grown wood, drawn as it grew

**Asked (the user's rule, passed on):** no trunk built from scratch, and
no new textures. The wood must be the proto's own trunk system, whose
topology may change, because that is also how the roots are handled.
The cushion, and the stems navigating each other, must survive.

**Retracted, and why:**
- **The stems' tubes:** `stems()` as a drawer, with its own girth,
  ridges, cell hash and smooth joins, and the options `t_stems`, `t_fat`
  and `t_sub`. It was a second way of drawing wood, beside the mast's
  tube. All of it is removed. The tube's option list is the proto's again.
- **`slide` and `cull`:** retracted in round 2 but left at defaults of 0.
  Removed.
- **`tipFree`:** a stem's own outline overriding the skin near its tip.
  It is superseded below. Removed.

**Route:** the ancient worker's. The `mound` habit is drawn as the grown
wood it grew: strands, stump and roots. A habit field
`stems: { sub }` (not the tube's `t_`) runs `stems()`, which now only
reads lines. These are the leader, each ring stem, and, `sub` levels
deep, the shoots off those, each read off the grown strands as before,
and handed on as `t.axes` with `t.axis` the leader. Nothing is drawn
from them. Its key differs from the ancient worker's `axes`, so the two
readers cannot both run on one habit at merge. Mine also reads the
shoots of one to three strands, which ancient's 8% threshold skips. Those
shoots are what lift this cushion.

**Prediction:** the cushion keeps its form, since the read lines are the
same lines. Under the skirt, the stump becomes a writhing rooted base,
with roots snaking out over the ground. Where the tube stopped short of
each tip and the grown wood cannot be cut, the shoots' ends will show.

**What came out** (`mound-round3.png`, seeds 92 and 91, left to right:
the tubes of round 2, then the grown wood, then deeper shoots read, then
the skin carried to the tips; `mound-wood.png`, the bare grown wood):
- **Grown wood:** a squat, twisted stump on splayed roots, under a
  bristle of tapered shoots, stems low and side shoots upright
  (`mound-wood.png`). In the near views the roots snake out from under
  the skirt over the ground, and the stems show as thick curving wood
  inside it. That is what the brief asked of the base, and the tubes
  never gave it.
- **Broke:** the grown shoots end in tapered brown horns, and dozens
  pierced the skin.
  - Clothing each line right to its tip did not cover them, and pushed
    pieces to 876–1036. Reverted.
  - Reading the shoots three levels deep (`sub` 3) changed little: the
    horns are the last 10–20 cm of the grown shoots, past where the read
    lines stop, since the read loses the strands as they thin.
  - What worked was letting the skin carry right to each stem's end and
    stand further off the wood: `pad` 0.15 → 0.35, `len` 0.6 → 0.7, and
    stations further apart, `step` 0.22 with `n` 4, to hold the count.
- **Pieces:** 668–788.
- **Navigation:** stems still give way. Pairs from different stems
  overlapping by more than the share fall from 892–1552 to 38–60 after
  10 rounds (`mound-navigate.png`).

**Still weak:**
- **Horns:** some still show. One or two long stem ends on 91 and 12
  come out through the sides of the cushion as curved brown horns, and
  short points show here and there on top.
- **Spires:** the stems' spires still do not show through the skin.
- **Busy:** close up, the carpet is as busy as before.

**Proto check:** `proto` on seeds 92 and 91, `DPR=1`, `eye` and `near`:
`getbbox()` is `None` for all four. Pieces are 386 and 462.

**Render:** `Q="habit=mound"`, cut `mound`, cameras `eyew,abovew,nearw`,
as above.
