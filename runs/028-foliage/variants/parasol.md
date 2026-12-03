## 028 — pine variation: `parasol`

**Asked:** a tall, straight, bare trunk, two thirds of the height or more,
with no foliage on it. At the top it parts into a crowd of upward-forking
limbs that hold up one wide, flat-bottomed, gently domed parasol of foliage,
two to three times wider than deep, with a smooth, almost level underside
seen from below and a lumpy top. Upright, tall and clean, not gnarled. Check
the `low` camera.

**How to render:** habit `parasol`, cut `parasol`.

```bash
SEED=92 Q="habit=parasol" CAM=eye,low DPR=2 node runs/028-foliage/tools/shots.cjs OUT '[{"n":"parasol","o":{"cut":"parasol"}}]'
```

`variants/parasol.png`: seeds 92, 91, 12, 5, `eye` above, `low` below.
`variants/parasol-rounds.png`: seeds 92 and 5 from `low`, rounds 1, 3 and 5
left to right.

### The wood (`foliage.js`, habit `parasol`, tube option `t_limbs`)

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
