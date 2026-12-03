## 028 variation — weeping

**Asked:** a drooping tree. The leader arcs over at the top like a
shepherd's crook instead of standing as a spire. The whorls are long
pendant tassels, several times longer and narrower than the proto's
flutes, falling nearly straight down, curtain on curtain: a tall, cloaked,
bell-like outline with a hem of tassel tips near the ground. Each tassel
still toothed and ragged, its fold kept, a slight outward kick at its tip.

**How to render:** cut `weeping`, query `habit=weeping`.

```bash
SEED=92 Q="habit=weeping" CAM=eye,turn node runs/028-foliage/tools/shots.cjs OUT '[{"n":"w","o":{"cut":"weeping"}}]'
```

`t_nod` sets how far the leader droops (0 straight, 200 default, 350
over). `weeping.png` is eye and turn, seeds 92, 91, 12, 5, at DPR 2.

### What changed

- `foliage.js`
  - New habit `weeping`. Its wood settings are a copy of `mast`'s.
  - Its tube (`t`) adds `nod`, `load`, `stiff`, `soft`, `hard` and
    `nudge`, and draws the wood shorter (`cut` 0.2).
  - In the tube block, a guarded `if (T.nod)` bends the read line (below).
    `HQ` keeps each point's height from before bending, so the wood still
    tapers by its old height, and `cut` and the knots read `HQ`.
  - The bark layer is read at the unbent midpoint (`L0`).
  - Sets `t.axes = [{ line, r0, parent: -1, at: 0 }]`, the leader alone.
  - All of this is off when `nod` is 0, so `mast` is untouched.
- `foliage.html`: `PINE` (dark bark) now matches `weeping` as well as
  `mast`. Without this the trunk came out pale clay.
- `canopy.js`
  - New settings `skirts.weep` and the group `skirts.wp`, and the cut
    `weeping` (the proto plus `weep: 1`, `wp`, `low` 0.2).
  - `flute()` takes three optional fields in `q`, absent for every other
    caller:
    - `path`: a line of its own with a frame per point, replacing the
      straight ridge and the fixed side and up.
    - `tm`: multiplies the hand's tooth count.
    - The lighting reference is taken from the path's frame.
  - A new guarded branch, `if (k.weep && k.flutes && tree.axis)`, before
    the proto's flutes block.

**The nodding leader (a rule on a drawn line).** The line read off the
mast wood is treated as a pliant rod fixed at the foot.
- **Weight:** wood (radius²) plus, over the crown, a share for foliage
  (`load`).
- **Stiffness:** radius⁴, at least `stiff`. Older wood is `hard`× stiffer,
  easing into the soft top `soft` of the height.
- **Bend:** the moment of the weight above each point, over its
  stiffness, times `nod`, in the plane the line already leans in. It is
  relaxed over 80 steps, since bending moves the weight out. A small
  `nudge` starts a straight shoot tipping over.

Once a part hangs it adds no moment, so it hangs instead of curling. The
bend comes from that rule, not from a drawn curve. Drawing a tube round the
line at all is the tube's existing cheat.

**The tassels (cheat, like the skirts).** Whorls are walked along the
leader by its own length, not by height, so the whorls continue past the
crook and clothe it. Each tassel leaves the stem square to it:
- it rises a little along the stem (`lift`);
- runs out a shoulder (`reach`, wider low down by `bell`);
- falls, drifting out (`drift`);
- kicks out over its last quarter (`kick`, `kz`).

It is a flute folded square to its own line: ridge outward, planes falling
back toward the stem, toothed by the tree's hand with twice the proto's
teeth (`tm`). Its length is a share (`hang`) of its root's height above
ground, cut back toward the top (`htop`), so the curtains overlap in layers
and the lowest end near the ground. The terminal is four short tassels
leaving the leader's end along its own direction (`tipn`). The proto's
crossed sheets remain in the code, used when `tipn` is 0. The tassels'
lines are placed by hand.

### Rounds

1. **First rod.**
   - *Predicted:* stiffness r⁴ alone would gather the bend at the thin
      top.
   - *Got:* a runaway. At `nod` 1, seed 92's whole crown swept off
     sideways and the other seeds barely bent. At 4, every trunk folded
     into an arch to the ground with no foliage on it. The bark was white,
     because its layer was read at the bent midpoint.
2. **Soft top, ×400 stiffer below.**
   - *Got:* the trunk held, but the top barely tipped until `nod` was
     about 80. At 300 the crowns turned into wide domes (`weeping-rounds.png`, top).
   - *The tassels:* 7 to a whorl at `wide` 0.4. They read as shredded
     cloth and buried the crook. Seed 12's stem end poked out of the top.
3. **Fewer, narrower tassels, every 0.045, short near the top.**
   - *Predicted:* separate curtains and a visible hook.
   - *Got:* too thin (190–226 pieces). The trunk showed up to the top
     (`weeping-rounds.png`, middle).
4. **Looked at the bare leader** (`weeping-leader.png`, top row: the step
   in stiffness).
   - *Got:* the top 30% folded at a sharp hinge into a straight dangling
     tail, a hairpin, not a crook.
   - *Changed:* stiffness now eases from hard to soft over the top ~40%
     (`soft` 0.22).
   - *Got:* seeds 92 and 12 make a true rounded crook with a hanging tail.
     Seeds 91 and 5 still close tight (bottom row).
5. **Denser tassels, terminal as tassels, `reach` 0.26, `bell` 2**
   (`weeping-rounds.png`, bottom).
   - *Got:* the crook is clothed and the curtains close. The outline is
     short and squat, with a long bare trunk.
6. **`low` 0.2, `hang` 0.55–0.95, `htop` 0.85.**
   - *Got:* a tall cloak whose hem is a ragged fringe of kicked tassel
     tips well down the trunk. This is the default (`weeping.png`).

**Range** (`weeping-nod.png`, eye, `t_nod` 0 / 200 / 350):
- **0:** a tall, narrow, straight-sided cloaked spire, with a thin
  pendant tuft at its tip.
- **200:** the hooded head, with the top swung over to one side.
- **350:** a lopsided mop, wider than tall at the top, nodding far
  over.

**Surprised:**
- At `nod` 0, the tassel rule alone gives the most bell-like and the
  tallest outline. The nod costs height and tips the mass to one side.
- The bare-leader sheet: the rod's hairpin on seeds 91 and 5 comes from
  the mast line's own S-bends. Where the top already leans across the
  bend plane, the hanging tail swings back past the stem.

### What is still not right

- **The crook is mostly hidden.** Under default density it reads as a
  hooded, lopsided top, not a crook drawn against the sky. On seeds 91
  and 5 the bend is a tight hairpin rather than a round hook. Shorter
  tufts on the crook were tried (`htop` 0.85); a clearer crook probably
  needs the crook's tassels much sparser or shorter still.
- **Mass, not curtains.** At eye distance the cloak is one dark mass.
  The layering shows at the edges, but the inner curtains are not lit
  apart from one another.
- **Shoulders.** Near the top, the shoulders rise before they fall and
  make small upturned arcs that catch light, worst on seed 92.
- **Height and trunk.** Bending takes height away, so the drooping tree
  is shorter than the proto. The trunk under the hem is fat for the mass
  it carries.
- **Close-up views.** The fixed `near` camera looks above the shortened
  tree, so there is no close-up row. `turn` is the second row instead.
- **Pieces:** 624–776 a tree, against the proto's 386–462.

**Proto check:** the `proto` cut on `habit=mast`, seeds 92 and 91, `eye`
and `near`, DPR 1, rendered before any edit and again after.
`ImageChops.difference(...).getbbox()` is `None` for all four. Pieces are
unchanged (386, 462).
