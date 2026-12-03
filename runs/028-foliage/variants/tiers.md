## 028 — pines: tiers (variation)

**Asked:** a tree of a few distinct, widely spaced storeys, with bare trunk between them, so sky and stem show between each
storey and the next. Each storey a level, outspread platform of flutes from one whorl: flat on top, its rim drooping a
little, built of layered shelves rather than the proto's continuous skirt. Platforms smaller upward in steps, but not
regularly: one missing here, another lopsided there. A small tuft or short spire on top. The spacing comes from one rule,
not placed tiers. The trunk stays a mast, and its ridges and knots, now on show, must hold up.

**What changed:**
- `canopy.js`, a new setting `skirts.fl.storey` (default 0, which leaves the proto's tier walk untouched) and a new cut
  `tiers` (a copy of `proto` plus the settings below). With `storey`, the tier walk is replaced by `storeys()`:
  - **One rule places them.** The leader puts up a storey, grows a stretch, puts up the next. Each stretch is `gap` × height
    × (1 + `grow` × f), where f is the share of the way up the crown. A drawn vigour v (`vary`) scales the stretch by √v and
    the platform's reach by v. A storey with a low draw is left out (`miss`, never the first or last). Each storey draws a
    side and a strength to be pushed toward (`lop`, squared so that most are nearly round and a few are strongly one-sided).
  - **A storey** is `shelves` rosettes stacked `step` apart, each `inset` shorter than the one under it, turned half a flute,
    with `many` × the proto's flute count. Flutes lie nearly flat (`sag` 0.25) with tips turned down (`up` −0.4), and are
    `wd` × wider so neighbours overlap into a platform. Reach is the proto's outline `prof` at the storey's height.
  - **A tuft** (`tuft`, a share of the height): the leader's latest whorl. It is one small rising rosette just under the
    spire, added when the last storey stops well short of it.
  - Cut `tiers` also sets `fl.fold` 0.6 (the proto's flutes use 1.1; flatter roof planes), `fl.belly` 1.3 (the outline
    steps down more evenly), `fl.crown` 0.07 (a shorter spire, still the proto's crossed sheets), `fl.follow` 0.5 (whorls
    half way between level and the stem's tilt), `wide` 0.24, `low` 0.3.
- `foliage.js`, a new habit `tiers`: the `mast` wood settings unchanged (the same grown line), with a tube that holds up
  bare: `ridges` 4, `ridge` 0.9, `spin` 0.8, `knots` 12, `cut` 0.1 (drawn further up, into the short spire).
- `foliage.html`: the dark pine bark is chosen for `habit=tiers` as well as `mast`.

**Round 1** (`gap` 0.1, `grow` 0.5, two shelves, proto spire, on `habit=mast`). *Prediction:* storeys with stem between,
flat, smaller upward. *Came out:* the storeys and bare stem are there, and seed 91 shows a missing storey as a long bare
stretch. But the spire was the proto's full-size flag, sitting on bare stem; seed 12's low storeys packed close; and on
the mast tube the trunk read smooth.

**Round 2** (`gap` 0.13, `grow` 0.7, `crown` 0.07). *Prediction:* fewer storeys, more sky, a smaller top. *Came out:* as
predicted, but the top now sat alone on a long bare stretch, and floated: the wood is drawn only to `cut` 0.16 below the
line's top, which is above the spire's foot. Seed 92's lowest storey drooped into a heap where the stem bends.

**Round 3** (a tuft storey; `follow` 0.5; the `tiers` habit). *Prediction:* level plates, a top that is part of the tree,
ridges that show. *Came out:* the plates went level and flat-topped, the knots read as bumps on the upper stem and the
ridges as spiral flutes on the lower trunk. **Surprised:** the trunk came out bone white. The page picks the dark bark only
when `habit === 'mast'`, so it was extended to `tiers`. The tuft was skipped on two seeds: its reach, read off the outline
at the top, came under the length floor. It is now a fixed share of the height, rising.

**Round 4–5, the spacing rule** (`tiers-grow.png`: `grow` 0 at `gap` 0.16, 0.25 at 0.15, 0.7 at 0.13; seeds 92, 91, 12, 5).
*Prediction:* less growth spreads storeys evenly; more growth makes a crown of close low storeys and a long bare top.
*Came out:* `grow` 0 looks mechanically regular. 0.7 crowds the low storeys under a long bare top (seed 5 worst). 0.25 gives
four or five storeys whose gaps open slowly upward, about as long as a big platform is thick ×3. Chosen.

**Round 6, flatness** (`tiers-fold.png`, `fold` 0.6 against 0.4, eye and low). *Prediction:* lower fold gives thinner, more
slab-like plates. *Came out:* thinner, but also sparse and see-through, the stem showing through them; they lose the bold
mass the style wants. 0.6 kept.

**Round 7, layering** (`tiers-shelves.png`: two shelves against three, `step` 0.02, `inset` 0.22). *Prediction:* deeper
storeys whose edge reads as a stack of rims. *Came out:* as predicted. On 91 and 5 each storey is two or three stacked
rims, and the upper storeys are bolder. Storey heights are drawn before any shelf, so the placement is unchanged. Chosen.

**What came out** (`tiers.png`, eye and low, DPR 2): a tall bare mast with four or five flat, saucer-like storeys, widest at
the foot, about 0.45 of the height across, each a few shelves deep with a ragged toothed rim that droops at its outer
tenth. Between storeys the stem shows for 1.5–3 times a storey's thickness, longer near the top. Seed 91 has three big
storeys with a missing one above them: a long bare stretch, then a tuft. Seed 92's lowest storey is pushed hard to one side
and hangs off the stem's bend. Seed 12 has the most regular staircase; seed 5 has three close low storeys and a long
S-bent leader. The top is a small rising rosette under a short spire of crossed sheets. The trunk shows spiral ridges low
down and knots as bumps higher up. 290–350 pieces a tree (proto 386–462).

**Render:** cut `tiers`, query `habit=tiers`:

```bash
SEED=92 Q="habit=tiers" CAM=eye,low DPR=2 node runs/028-foliage/tools/shots.cjs /tmp/out/s92 '[{"n":"tiers","o":{"cut":"tiers"}}]'
```

**Not right yet:**
- Seed 92's lopsided lowest storey is a heap, not a shelf: where a long flute is pushed out on the strong side it is
  capped by its height above the ground and droops, so that side bulges down.
- The knots on the thin upper leader read as evenly spaced beads. They are not tied to where the storeys leave the stem,
  and that tie would make sense.
- The flutes meet the stem at a point. Close up there is no collar or thickening where a storey leaves the trunk.
- The spire is still the proto's crossed sheets, smaller. From some sides it reads as a flat flag.
- `lop` and `miss` are draws per storey, not part of the spacing rule, so "one missing" is chance. Some seeds have none.

**Proto check:** `proto` on seeds 92 and 91 (`habit=mast`, eye and near, DPR 1) was rendered before the edits, again
after, and from a clean checkout of `main`. `ImageChops.difference(...).getbbox()` is `None` for all eight comparisons;
386 and 462 pieces as before.

## 028 — pines: tiers, round 4: rooted

**Asked** (`ROOTS.md`): the tube trunk has no roots, so it is disqualified. Grow a new trunk for tiers from the grown wood's
topology, kneaded for this species, roots included. No tube. The gate is roots visible at `footw` with `bare=1` on seeds
92, 91, 12 and 5.

**Retracted:** the trunk of every section above. It was the mast's tube, drawn round one line read off the wood, standing on
a smooth bell with no roots (`tiers-roots.png`, bottom row). Also retracted as the default: the storey spacing rule of round
1–5 above (`gap`, `grow`, `vary`, `miss`, `lop` walked up the stem by the canopy). The storeys now come from the wood. The
rule is still in the code, reached with `storey.wood` 0.

**What the species needs from its wood:** a tall straight bole that is seen bare between the storeys, so it has to hold up
as grown wood. Storeys at the places where the leader put out a ring of limbs. A pole that tall wants a wide grip: many
roots, running well out from a flared, buttressed foot.

**Round A** (`habit=tiers`, grown, no tube: the mast's sprout with `foot` 0.07→0.11, `strands` 18→36, `roots` 0.06→0.5,
`feet` 4→6, `twist` 0.8→0.5; lines read off the wood by `stems`). *Prediction:* six roots running out over the ground from a
buttressed foot, and a thicker bole. *Came out:* roots on all four seeds, four to six each, running out and down over the
ground. Seed 12 also has one beaded root hanging in the air. But from mid-height up the trunk parts into ribbons with holes
between them, and the top is a frayed spike. That bole is exactly what shows between storeys.

**Round B** (on seeds 92 and 12, one dial at a time: `taper` 0.8→0.5; `g_hug` 0.45 with `g_fill` 0.95; `helix` 0).
*Prediction:* one of these is what parts the strands. *Came out:* the strands keep their own girth while the trunk's line
tapers. At `taper` 0.5 most of the mid-trunk holes close and the bole stays full. `hug` thickens the foot's buttresses (seed
12). No helix straightens the stem. None stops the top fraying, and those ribbons turned out to be the mast's top limbs
(`first` 0.85) peeling off along the stem. Kept: `taper` 0.5, `hug` 0.3, `helix` 0.5.

**Round C, the storeys in the wood** (the sprout's `whorl` 4, `tier` 0.3, `take` 0.05, `age` 0.6, `first` 0.3, `spread`
1.4, `sag` 0.4). *Prediction:* the leader puts out rings of near-level limbs at intervals, with bare bole between, the
trunk thinning in a step at each. *Came out:* rings grew on every seed. **Broke:** each ring limb carries about two strands,
so they are thin spines. With `up` 0.6 some climb back and hug the stem as long ribbons (92, 91).

**Round D** (`up` 0.2, `take` 0.07; the canopy reads its storeys off the rings, `storey.wood` 1). *Prediction:* limbs stay
out from the stem, and each ring carries a storey. *Came out:* limbs no longer climb, and the storeys sit on the rings. But
there are only two or three storeys, all low; the upper half is bare stem with spines. Each ring took about ten of the 36
strands, so after three rings the leader was too thin to ring again (the sprout needs more than three strands left).

**Round E** (`strands` 44, `take` 0.045). *Prediction:* rings all the way up. *Came out:* seed 92 has four storeys, 91 and
12 have three, seed 5 two plus the tuft (its upper rings are too weak, under `weak` × the mean, and put up no storey). That
gap is the "one missing" the brief asked for, now coming out of the wood. Kept.

**What came out** (`tiers.png`, eye and low; `tiers-roots.png`, top row): the trunk is a thick, slightly tapering grown bole,
about a quarter as wide as the lowest storey. It is smooth low down and gnarled higher up, where the ring limbs leave it: short
spines and stubs at each ring, and here and there a limb looping back. It stands on five to seven roots that leave the foot
at the trunk's own girth as buttresses, narrow within a short way, and run out over the ground two to three trunk-widths,
some forking, some dipping in at their ends. The storeys are flat platforms at the rings, widest low, with bare bole between
them. Their reach follows the girth of the ring's limbs, and they are pushed toward the side the limbs lean to. Pieces
218–282 a tree.

**Surprised:** the spacing no longer needs a rule in the canopy. The sprout's own `tier`, with the leader running out of
strands as it rings, gives storeys that are close low down and thin out higher up, and sometimes skip a ring.

**What changed:**
- `foliage.js`, habit `tiers` replaced: grown wood, no `t` block, no tube. Sprout dials `foot` 0.11, `strands` 44, `first`
  0.3, `whorl` 4, `tier` 0.3, `take` 0.045, `age` 0.6, `up` 0.2, `sag` 0.4, `spread` 1.4, `taper` 0.5, `roots` 0.5, `feet`
  6, `helix` 0.5; growth `twist` 0.5, `hug` 0.3; `stems: { sub: 0 }` reads `t.axis`/`t.axes` off the grown strands (the
  shared `stems` function, unchanged); `pine: 1` for the dark bark.
- `canopy.js`, `storeys()`: a guarded branch `storey.wood` (default 0) reads rings from `t.axes` limbs whose parent is the
  leader. Limbs leaving within 0.06 of the height of each other are one ring. Each ring gives a storey at its height, with
  reach ∝ √(ring girth / mean) and a lopsidedness from the girth-weighted direction its limbs run. A ring under `weak`
  (0.35) of the mean girth gives none. Cut `tiers` sets `wood: 1`, `weak: 0.35`.

**Render:** cut `tiers`, query `habit=tiers` (wood alone: `habit=tiers&bare=1`, camera `footw`):

```bash
SEED=92 Q="habit=tiers" CAM=eye,low DPR=2 node runs/028-foliage/tools/shots.cjs /tmp/out/s92 '[{"n":"tiers","o":{"cut":"tiers"}}]'
SEED=92 Q="habit=tiers&bare=1" CAM=footw,foot DPR=2 node runs/028-foliage/tools/shots.cjs /tmp/out/s92 '[{"n":"tiers","o":{"cut":"tiers"}}]'
```

**Not right yet:**
- The bole is gnarled and holed in its upper half, where the rings leave. As bare stem between storeys it reads rough and
  partly hollow, not as a clean mast with ridges. The round 3 brief's ridges and knots are now whatever the wood grew.
- The ring limbs are spines of one or two strands. They don't carry their storey; the flutes hang off the stem round them.
- The storeys crowd together low down on 92 and 91, and seed 5 has only two.
- The trunk is heavy for the storeys: about a quarter of the lowest platform's width.
- The spire is still the crossed sheets, with the grown leader running up through it.
- On seed 12 the tuft and spire hang a little above the grown leader's splintered top: the line read off the wood runs
  past where the drawn wood thins out.

**Proto check:** `proto` on `habit=mast`, seeds 92 and 91, eye and near, DPR 1, rendered after this round and compared
with the renders made before round 1: `ImageChops.difference(...).getbbox()` is `None` for all four; 386 and 462 pieces.

**Tube code this variation added, to retract at merge:**
- `foliage.js`: the `t` block of the old `tiers` habit (`tube: 1, ridges: 4, ridge: 0.9, spin: 0.8, knots: 12, wob: 0.2,
  flare: 0.5, slim: 1.3, cut: 0.1`). Already gone with this round's habit.
- `foliage.html`: `PINE = ['mast', 'tiers'].includes(...)`. Already replaced on `pines/all` by `window.__tube`.
- Nothing in `canopy.js` was tube-specific. The `storey` walk (`gap`, `grow`, `vary`, `miss`, `lop`) is not tube code. It
  is unused by the cut now (`wood: 1`), and can be dropped at merge if nobody uses it.
