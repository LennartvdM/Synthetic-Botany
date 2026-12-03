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
