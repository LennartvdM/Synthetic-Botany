## 028 — pine variation: chubby

**Asked:** the proto, made cartoon-chubby. A short, very thick trunk with a
big flared foot whose root buttresses spread onto the ground. Fewer, much
fatter whorls, five to seven tiers, each a thick skirt with a strong
overhang and a deep shadow under it, the flutes broad rather than thin
wedges. About 1.3 to 1.6 times taller than wide, with a stubby, slightly
bent spire. Toy-like, but still rough-toothed at the edges.

**Prediction (before round 1):** widening the crown (`wide` 0.19 → 0.3)
and starting it lower (`low` 0.33 → 0.2) will bring the outline to about
1.5 tall for 1 wide. Lowering `cover` will spread the tiers, since tier
spacing is the flute length over `cover`. Fewer, wider flutes with a
deeper lining (`fl.wide`, `fl.lin`) will give each tier a body and a dark
underside. On the trunk, swelling the tube's radius and carrying the flare
further up will give a short heavy stem. Standing the ridges out sharply
at the very foot will give buttresses.

**Rounds** (`chubby-rounds.png`: rows are rounds 1, 3, 5 and 8, `eye`, on
seeds 92, 91, 12, 5):

1. Settings: `cover` 1.0, 5 flutes, `wide` 0.6, `fold` 1.6, `lin` 0.6,
   `t_fat` 2.4, `flare` 1.4, `spur` 1.
   - **Broke:** the trunk came out pale clay. The page picks dark bark
     only when the habit is named `mast` (`foliage.html`), so a new habit
     lost it.
   - The buttresses spread far over the ground as wide webbed fins, like
     a tent's guy-ropes.
   - Steep folds with seven to nine tiers made the flutes hang as narrow
     vertical curtains. The trunk, too thick high up, showed through the
     gaps all the way up.
2. Bark fixed (dark bark for `chubby` too). `spur` 0.35 with a shorter
   reach, `slim` 1.2 so the tube thins faster, `fold` 1.1, `sag` 0.25,
   `cover` 0.8, `wide` 0.7.
   - The outline is squat and full, with seven tiers.
   - The foot is a smooth cone, a volcano rather than roots.
   - The flutes still end in sharp upturned points.
3. Settings: `cover` 0.6 (five tiers), `up` 0.35 and `curl` 0.4 to blunt
   the flicked tips. The spurs' lobes made sharper (ridge profile to the
   8th power), `spur` 0.9, flare halved.
   - **Surprised:** with only five tiers each whorl reads as a separate
     flat hat with a fringed brim, a stack of pagoda roofs. The thick
     trunk shows between every pair of hats, so the tree reads as a pole
     with plates on it, not a fat body.
   - The foot now has distinct lobes.
4. Settings: 7 flutes to a whorl to close each skirt, `fold` 1.5,
   `sag` 0.4, `wide` 0.36.
   - **Broke:** only four tiers. Wider flutes are longer, which spaces the
     tiers further apart.
   - The skirts hung as long curtains with streaked texture down their
     faces (the painting stretched over steep planes).
   - The spire stood alone on a bare length of leader, a flat triangle on
     a stick.
5. Settings: `fold` 1.2, `sag` 0.3, `cover` 0.75, `crown` 0.15.
   - The body is now one fat mass of shelves, about 1.4 tall for 1 wide.
   - The spire on seed 91 came out as a broad flat umbrella floating
     above the crown. The crossed sheets take their width from the
     crown's outline, which is now wide.
6. New `fl.crossW` (spire width, as a share of the crown's reach) 0.55,
   `crown` 0.12. `sag` 0.18 so the flutes run out flatter and show their
   lining from below. `clump` 0.15 and `reachVar` 0.08 so the whorls are
   regular.
   - The spire is now a narrow tuft on a visible stalk.
7. New `fl.cap` (a closing whorl under the spire when the last one fell
   short) and `fl.riseW` (how much the top's rising flutes widen; it was
   a fixed 1.2), with `crossW` 0.8.
   - `cap` fired only on seed 12.
   - Close up (`near`), the spire is a flat-bottomed card: its foot is
     a straight horizontal cut. The leader shows through it.
8. New `fl.crossDn` (how far below the last whorl the spire's sheets
   reach, as a share of the spire's height; was a fixed 0.15) at 0.6, so
   the spire's foot is buried in the top whorl. `crossW` 0.7. `t_cut`
   0.3, so the drawn leader stops lower, inside the spire.
   - The spire now grows out of the crown as one piece.

**What came out** (`chubby.png`, DPR 2, `eye` above `low`):
- **Proportions:** a squat, broad-shouldered body about 1.4 times as tall
  as it is wide, widest at about a third of its height, with nearly
  straight flanks narrowing to a short, blunt spire that leans with the
  stem.
- **Tiers:** five whorls of seven broad flutes. Each flute is about as wide
  at its root as half its length, runs out nearly level and turns down at
  its eave, so a tier is a thick shelf with a toothed brim and a dark
  lining under it.
- **Trunk:** the lowest tier hangs nearly to the ground, so little stem
  shows. What does show is the foot, about a third of the crown's width.
  It breaks into four or five sharp spurs that run out over
  the ground and sink into it. On seed 12 they reach farthest, as wide as
  the lowest tier.
- **Pieces:** 106–122 a tree, against the proto's 386–462.

**What changed** (all defaults are the proto's):
- `foliage.js`:
  - new habit `chubby`: the `mast` wood unchanged, with its own tube
    settings (`ridges` 5, `ridge` 0.5, `flare` 0.4, `flareH` 0.15,
    `fat` 2.2, `slim` 1.6, `taper` 0.97, `spur` 1.6, `cut` 0.3).
  - new tube options, each settable as `t_*`:
    - `fat`: radius multiplier, default 1.
    - `flareH`: the flare's height scale, default 0.12, before a fixed
      0.12.
    - `spur`: buttresses, default 0. The ridge pattern sharpened to the
      8th power, standing out by `spur` × radius and dying off over
      0.35 × `flareH` above the foot.
  - The wood field's early-out box now widens with the tube's widest
    reach. It stays 0.35 for the proto.
- `foliage.html`: dark pine bark for `habit=chubby` as well as `mast`.
- `canopy.js`:
  - cut `chubby`.
  - new `fl` options:
    - `root`: the flute's root width, default 0.28, before a fixed 0.28.
    - `crossW`: the spire's width, default 1.1.
    - `crossDn`: how far down the spire's sheets reach, default 0.15.
    - `cap`: a closing whorl, default 0, off.
    - `riseW`: how much the rising flutes widen, default 1.2.
- No `t.axes`; single stem.
- **Cheats:** the tube, as for every pine. The buttresses are drawn into
  the tube's distance function, not grown, so they are placed shape, the
  same kind of cheat as the tube's ridges.

**How to render:**

```bash
SEED=92 Q="habit=chubby" CAM=eye,low DPR=2 node runs/028-foliage/tools/shots.cjs OUT '[{"n":"chubby","o":{"cut":"chubby"}}]'
```

**Still not right:**
- The flutes' painted fringe streaks down the steeper skirt faces, so
  close up the skirts read as smeared rather than puffy.
- The skirts are sheets with a lining, not rounded bodies. "Puffy" is
  only half there: the overhang and shadow read, but the bulge does not.
- On seed 5 one rising flute near the top lies as a flat square panel.
  `riseW` did not cure it, so its cause is still unknown.
- A short stub of leader still shows inside the spire on 92 and 5.
- The spire's bend is only the stem's own; nothing was added for it.
- The buttresses look alike on every seed: their count is `ridges`, and
  only the ridge phase varies.
- With so few tiers, each tree's tier count rests on one rounding of the
  flute lengths, so seed 12 got four tiers in round 6.

**Proto check:** `proto` on `habit=mast`, seeds 92 and 91, `eye` and `near`,
DPR 1, rendered before any edit and after all of them:
`ImageChops.difference(...).getbbox()` is `None` for all four images.
Pieces 386 and 462, as before.

## chubby, round 2: puffy skirts from layered flutes

**Review (from the coordinating session):** keep the root flare and the
squat proportion. The foliage went wrong:
- The flutes became huge, flat, torn sheets, with the painting stretched
  and smeared.
- The tiers do not read as tiers, and the crown is chaotic.

Wanted:
- flutes nearer the proto's size, more to a whorl;
- thickness from layering, not from blowing one flute up;
- a strong overhang with a deep shadow under each tier;
- five to seven clearly separated tiers.

**Why the smear:**
- The painting is laid in world units in from each eave, and clamped at
  `fl.paint` (0.3) deep.
- Round 1's flutes were wider than that (`fl.wide` 0.7 of a long flute),
  so their inner part wore the painting's last row, dragged out along the
  flute. The texture did not scale with the flute. A flute wider than the
  painting's depth shows the same thing.
- So the cure is the same as the review's ask: flutes no wider than the
  painting reaches.

**Prediction:**
- `fl.wide` back to the proto's 0.38, and the crown's reach a little in
  (`wide` 0.36 → 0.3). With that, no plane is wider than the painting's
  depth, and the smear goes.
- 11 flutes to a whorl instead of 7. The flutes then overlap side by side,
  so each whorl closes into a ring.
- A new `fl.stack`: each flute is drawn again, as copies under itself.
  - Each copy is set down along the stem by a share of the flute's
    length.
  - Each is a little shorter and drooping a little more.
  - Each is shaded darker.
- Seen from the side, a tier then becomes a thick rim of two or three
  toothed eaves, one under another, darkening downward into the shadow
  under the tier. That is a bulging skirt made of layers.
- `clump` 0 and less `uneven`, so the tiers come regularly spaced. `cover`
  is set for six tiers or so.
- Pieces rise to roughly 400–700.

**Rounds** (`chubby-round2.png`, `eye` on seeds 92, 91, 12, 5: top row
round 1's last state, middle row the first try below, bottom row the
final):

1. `fl.wide` 0.38, 11 flutes to a whorl, `fl.stack` 3 (`stackDn` 0.12,
   each copy 10% shorter, 25% more droop and 17% darker per layer),
   `sag` 0.3, `clump` 0, `uneven` 0.1, `cover` 0.8, `wide` 0.3.
   - **What came out:** six tiers on every seed, regularly spaced. Each
     is a ring of overlapping toothed flutes, with a second and third
     eave showing under the first at the rim.
   - The smear is gone: no plane is wider than the painting's depth.
   - The tarps are gone.
   - 606–714 pieces.
   - **Broke:** the crown drew in. It is now about 1.7 tall for 1 wide, so
     the squat proportion was lost.
2. `wide` back out to 0.34, and the layers darkened 25% per step.
   - About 1.45 tall for 1 wide again, five to six tiers, 486–630
     pieces.
   - On seeds 12 and 5 the spire stood on a bare length of leader above
     the top whorl.
3. `cap` 0.25, to force a closing whorl.
   - **Surprised:** this did not change seed 12 at all. Its last whorl
     already lay above the threshold. On seed 92 it moved the top whorls
     and opened a stalk there instead.
   - So the gap is not a missing whorl. It is the distance between the
     spire's flat foot and the top whorl. Retracted (`cap` back to
     0.12).
4. `crossDn` 1.5 (the spire's sheets reach down into the top whorl),
   `crossW` 0.55 so the deeper, wider foot is not a broad card.
   - The spire now rises out of the top whorl on all four seeds.

**What came out** (`chubby.png`, DPR 2, `eye` above `low`):
- **Proportions:** a squat body about 1.45 times as tall as it is wide,
  on the same buttressed foot as before.
- **Tiers:** five to six tiers stacked like rings, each wider than the
  one above. The lowest two are the broadest and reach out past the foot.
- **Rims:** each tier's rim is a band of overlapping flutes of about the
  proto's size, with two or three eaves one under another. They darken
  downward, and the tier's underside is in shadow, so the tiers read
  apart from each other from the eye and from below.
- **Outline:** toothed all round.
- **Spire:** short, and grows out of the top whorl.
- **Pieces:** 486–630 a tree.

**What changed** (`canopy.js`):
- new `fl.stack` (default 1, off) and `fl.stackDn` (default 0.12). They
  are drawn in `one()`, after the flute itself, so with `stack` 1 nothing
  else changes.
- cut `chubby`: `flutes` 11, `cover` 0.8, `clump` 0, `uneven` 0.1,
  `wide` 0.34. In `fl`: `wide` 0.38, `sag` 0.3, `stack` 3, `crossW`
  0.55, `crossDn` 1.5.
- The trunk (`habit=chubby`) is unchanged.

**Still not right:**
- The tiers are rings of sheets with stacked eaves. They bulge at the
  rim, but seen from the side a tier's upper surface is still a sloping
  sheet, not a rounded swell.
- Seed 12's tiers are less separated than the others'. Its whorls fall
  closer together, and the second and third run into one skirt.
- On seed 92 the spire's tip is lit paler than the crown below, a little
  of the old discolouration.
- A short length of leader still shows inside the spire on 12 and 5.
- The layers are copies of the same flute set down the stem. That is
  layering by drawing, the same cheat as the skirts themselves, not
  grown.

**Proto check, round 2:** `proto` on `habit=mast`, seeds 92 and 91,
`eye` and `near`, DPR 1, against the renders made before any edit:
`getbbox()` is `None` for all four. Pieces 386 and 462.

**How to render:** unchanged: `Q="habit=chubby"`, cut `chubby`.

## chubby, round 3: the trunk back on the proto's topology

**Asked (by the user):** the trunks are not trusted. If they don't use the
original trunk's topology, with a matching variation, they look like an
asset flip from another game.

**Retracted:**
- The tube options `fat` (radius multiplier) and `flareH` (flare height
  scale).
- `spur`, the buttresses drawn into the tube's distance function as
  sharp lobes running out over the ground.
- The trunk settings built on those three.

They put the girth and the root foot in by hand, on top of what the wood
had grown. Seen next to the proto they read as a different asset, a stock
cartoon stump, not the proto's trunk grown heavier. They are removed from
`foliage.js`, not left in at a default.

**Prediction:**
- Draw the stem with the proto's own tube code and dials only. Get the
  girth from the grown wood: the sprout's `foot`, the trunk's foot radius
  as grown, which the tube reads as its base radius.
- The trunk will then be the proto's: the same line read off the strands,
  the same ridges, knots and flare, thicker because the wood is thicker.
- The foot's ridges stand out by the proto's own rule (`ridge`, plus a
  share of `flare` near the ground), so the root foot comes from the same
  ridges that run up the stem, not from a separate placed shape.

**What came out** (`chubby-trunk.png`, `eye` on seeds 92, 91, 12, 5: top
row the drawn spurs of round 2; middle grown `foot` 0.16, `flare` 1.2;
bottom grown `foot` 0.12, `flare` 0.8, kept):
- **`foot` 0.16:** the trunk is the proto's in kind: a flared tube whose
  five ridges stand out into rounded lobes at the ground and run up the
  stem in a slow spiral. But it is overgrown. The foot is nearly as wide
  as the lowest tier, so the tree reads as a crown on a mound.
- **`foot` 0.12, `flare` 0.8:**
  - The foot is about half the crown's width.
  - The ridges are lobed at the ground and fade into the stem's spiral
    ridging above.
  - Seed 12's stem leans and bends with its grown line, and its ridges
    twist with it. That came from the wood, not from any setting here.
- **Surprised:** the lobes at the foot are softer than the drawn spurs
  and do not run out across the ground, yet they read more convincingly.
  They are plainly the same ridges as the rest of the stem.

**What changed:**
- `foliage.js` is back to the proto's tube code, with two exceptions:
  - the `chubby` habit: the `mast` wood with `foot` 0.12; tube `ridges`
    5, `ridge` 0.6, `flare` 0.8, `slim` 1.6, `cut` 0.3, all existing
    dials;
  - the early-out box in the tube's distance. It now steps back to the
    tube's widest reach when that is over 0.35, since a thick flared
    foot can stand further out than that. For the proto it stays 0.35.
- The foliage is unchanged from round 2.
- 498–630 pieces.

**Still not right:**
- The foot has no roots running out over the ground. A rooted foot would
  have to come from the grown wood's own roots (`roots`, `feet` in the
  sprout), which the tube hides. Showing them means drawing the grown
  roots under the tube, which has not been tried.
- The rest is as in round 2.

**Proto check, round 3:** `proto` on `habit=mast`, seeds 92 and 91,
`eye` and `near`, DPR 1: `getbbox()` is `None` for all four.

**How to render:** unchanged: `Q="habit=chubby"`, cut `chubby`.
