## 028 — pines: brushes (variation `brushes`, branch `pines/brushes`)

**Asked:** an open, sparse, scraggly tree. The trunk shows all the way up,
with a few long, bare, twisting limbs that zig-zag out and up. All the
foliage sits as dense round brushes at the very ends of limbs and twigs,
with bare wood between. The silhouette is a loose scatter of balls on
crooked sticks, with plenty of sky through it.

**What changed:**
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

**How to render:**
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
