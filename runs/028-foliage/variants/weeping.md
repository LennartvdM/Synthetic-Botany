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

## 028 variation — weeping, round 2

**Asked (review from the coordinating session):**
1. The nodding top does not read from far off: it looks like a lumpy
   rounded top. The leader should arc over clearly, its tip pointing
   sideways or down, with the top foliage draping from the arc.
2. The mass is uniform. Group the tassels into curtains with a few gaps,
   so the trunk shows in places and the cloak has folds and depth.

**Predictions, made before changing anything:**
- **Why the top is lumpy:** tassels on the crook leave the stem pointing
  up and climb above it before they fall. If a tassel's first direction
  may rise only so far (`cap`), the arc itself becomes the top of the
  outline and its tassels hang under it.
- **A larger soft top:** the crook will open from a hairpin into a round
  arc.
- **Curtains (`part`, `gap`, `parts`):** drawing each whorl's tassels in
  toward a few partings, the same for the whole tree and twisting slowly
  up it, and dropping the ones that fall between, will leave vertical
  slots where the trunk shows. The outline will scallop into folds.

**What changed** (`canopy.js`, all in `wp`, all off by default; the
`weeping` cut sets them):
- `cap` 0.3: the most a tassel's first direction may rise.
- `part` 0.8, `gap` 0.45, `parts` 5, `twist` 0.6: the curtains.
- `fold` 0.45: each curtain draws its own reach, wider or narrower, so
  the folds stand at different depths.
- `young` 0.25: over the top quarter of the leader's length (the fresh
  shoot) a whorl bears half as many tassels, each half as long.
- `n` 11, raised to make up for the tassels taken out of the gaps.
- `foliage.js`, habit `weeping`: `soft` 0.24, `nod` 220.

**What came out** (`weeping-round2.png`, eye; rows top to bottom):
- **Before** (round 1's result).
- **`cap` and curtains** (`soft` 0.22): the arc shows as a brown hook at
  the top on seeds 12 and 91, but the head is still mostly clothed. Slots
  are faint.
- **Big crook** (`soft` 0.3, `gap` 0.45, `fold`): bare, the leader makes
  large clean crooks (`weeping-round2-leader.png`, bottom row against
  0.22 on top). With foliage, every tree turned into a squat dome. The
  arc takes about a third of the height, so the tall bell is gone.
- **Young top** (`soft` 0.24, `young` 0.25), now the default
  (`weeping.png`):
  - The crook reads on 92, 12 and 5 as a bare brown arc over the top, its
    tip turned down, with short tufts hanging from it; the head is hooked.
  - The cloak hangs in curtains, with the trunk showing between them on
    92 and 5. In the turn view, seed 91 hangs in separate skirts at
    different depths.
  - Pieces 464–528, fewer than round 1's 624–776.

**Surprised:** giving the crook *less* foliage is what made it read. Round
1 kept adding cover to the top and that buried it. Also, the larger soft
top gives a better crook bare but a worse tree clothed, because the arc's
height is taken from the cloak.

**Still not right:**
- Seed 91 from the eye camera hides its crook behind a dark knob (the end
  tassels bunched against the view).
- The bare arc of wood on the crook is the drawn tube. It is thick for a
  fresh shoot, which the tube's least radius sets.
- The curtains show best from the side the twist opens toward. From some
  azimuths the cloak is still fairly even.
- The proto's `near` camera still looks above these trees.
- `weeping-nod.png` is from round 1's settings.

**Proto check:** rendered again after round 2, seeds 92 and 91, `eye` and
`near`, DPR 1, against the images kept before any edit.
`ImageChops.difference(...).getbbox()` is `None` for all four.

## 028 variation — weeping: rejected

**Rejected (by the asker), after round 2:** it does not work, and it is a
dead end even pushed to its limits. Both rounds above stand as a record of
what was tried, not as a starting point. The `weeping` habit, the `weeping`
cut and the `wp` settings stay on this branch only, all off by default.

What the two rounds showed, for whoever comes back to drooping forms:
- The crook and the cloak fought over the same height. A crook big enough
  to read took the tall bell's height, and a cloak dense enough to read
  buried the crook. Every gain on one cost the other.
- The crook only read once foliage was taken away from it, so the head was
  bare wood rather than foliage.
