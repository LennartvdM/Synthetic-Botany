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
