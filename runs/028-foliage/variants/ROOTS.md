# Round 4: a trunk has roots

This round adds to `BRIEF.md`. Where the two disagree, this one wins.

## The ruling

The user's words:

> A trunk without roots is no trunk at all. So any trunk that didn't have
> roots is disqualified and has to start again. That doesn't mean we get
> to copy the proto trunk from the originals 1 on 1, I expect the trunk
> topology to be used to knead the trunks for the intended species.

`variants/feet.png` and the LOG entry "do the pines' trunks have roots?"
show what happened. The tube (`T.tube` in `foliage.js`) reads one line
off the grown wood, above its roots. It carries that line straight down
into the ground and draws a smooth bell there. Every tree drawn on the
tube therefore stands on that bell and has no roots.

**Disqualified:** the trunks of the proto, windswept, pads, tiers,
brushes, parasol, chubby, dome, candles and fork. Each starts again.
Weeping was already rejected and has no round.

**Passed:** ancient and mound. Their wood is drawn as it grew, from the
sprout, roots included.

## What "the trunk topology" is

The grown wood is one connected body of strands. From the bottom up it
runs:

- roots (`roots`, `feet`);
- a foot (`foot`, `perch`);
- a trunk that partings divide into limbs and twigs (`first`, `share`,
  `whorl`, `tier`, `take`, `every`, `kink`, `wander`, `up`, `plumb`,
  `spread`, `reach`, `taper`, `lean`, `wind`, …).

See the HABITS and the sprout dials in `foliage.js`. That topology is
what you knead.

- **Not 1 on 1.** Do not reuse the mast's grown wood (`habit=mast&t_tube=0`)
  or ancient's as they are, and do not copy their settings and stop
  there. The mast's grown wood has a thin trunk and one spur root. That
  is the original, not your species.
- **Knead it for your species.** The species is your variation, as
  described in the manifold table in `LOG.md`. Change the sprout dials,
  and add growth rules where the dials cannot reach. Do this until the
  wood itself grows the trunk your species needs, roots included.
  - The roots belong to the species too. Decide them deliberately: how
    many, how thick, how far they run, which way, and how the foot
    swells into them.
  - The style is still beefy and comical, as `BRIEF.md` says.
  - Examples of the kind of thinking wanted, not prescriptions:
    - a fat trunk might stand on a swollen, buttressed foot;
    - a wind-bent one might hold the ground hardest on one side;
    - a tall pole might need a wide grip at its base.
- **No tube.** Your habit must not set `t: { tube: 1 }`, and no
  `t_tube=1` in your query. Do not draw a stand-in round a line either.
  The wood that is drawn is the wood that grew.
- **No shape put in** (`CLAUDE.md`). Do not place, template or profile a
  root, a foot or a trunk.

## Hooking the canopy to grown wood

The canopy still has to sit on the wood. Two working examples, both
already on `pines/all`:

- **ancient.** The `if (habit && HABITS[habit].axes && !T.tube)` block
  reads `t.axis` and `t.axes` off the grown strands.
- **mound.** `stems(HABITS[habit].stems)` does the same for stems from
  one foot.

Read lines off your own grown wood the same way, using the same names
(`t.axis`, and `t.axes` of `{ line, r0, parent, at }`). Your canopy cut
then reads those lines. Many canopies were written against the tube's
`t.axis`/`t.axes`, so check that yours still lands on the wood.

**Bark:** dark pine bark comes from `T.tube` or from a habit flag. Put
`pine: 1` in your habit.

## Rules for this round

1. **Start from `pines/all`.**
   - Run `git fetch origin pines/all && git merge origin/pines/all`.
   - Where your branch has an unmerged round that conflicts, take
     `pines/all`'s side. This applies to pads, brushes and dome, whose
     tube trunk-rule rounds were held and are now retired. Keep anything
     of your own that is not tube.
2. **Make a new habit**, named after your variation. It may replace your
   old habit of that name. The proto worker makes habit `proto`.
   - Nobody edits the `mast` habit. Candles and parasol stand on it
     today, so they get habits of their own too.
3. **Leave the proto alone.** Unless you are the proto worker, the
   `proto` cut on `habit=mast` must still render pixel-identical on
   seeds 92 and 91 (`BRIEF.md` rule 3). The proto worker makes the new
   proto on habit `proto` and leaves `habit=mast` as it is.
4. **Leave other trees alone.** Do not change ancient, mound or any
   other worker's habit or cut. If you must touch shared code, add a
   guarded branch, as `BRIEF.md` rule 2 says.
5. **The gate is roots.** Render the wood alone with the page query
   `bare=1` and camera `footw` (also `foot`), on seeds 92, 91, 12 and 5.
   - Roots must be visible running out from the foot over or into the
     ground, on every seed.
   - A smooth bell, a blob or a cone at the foot fails.
   - Look before you claim. If a seed fails, say so.
   - A command:

     ```bash
     SEED=92 Q="habit=<name>&bare=1" CAM=footw,foot DPR=1 node runs/028-foliage/tools/shots.cjs /tmp/out/s92 '[{"n":"<name>","o":{"cut":"<yourcut>"}}]'
     ```

6. **Work as before.** State a prediction first, change one thing at a
   time, and do at least three rounds of look-and-change. Describe
   results by geometry, and say what surprised you and what broke.

## What to deliver

On `pines/<name>`, committed and pushed:

- The code: your habit, its line reading, and your cut adjusted to it.
- **`variants/<name>-roots.png`**, at DPR 2: the wood alone at `footw`
  on the four seeds (top row), and the old tube trunk at the same
  camera beside it (bottom row). Render the old trunk from your branch
  before you change anything.
- **`variants/<name>.png`**, re-rendered: the whole tree on the four
  seeds.
- **`variants/<name>.md`**: append a section "round 4: rooted". Do not
  rewrite earlier sections; mark any that this retracts. The section
  covers:
  - your predictions and what came out;
  - what changed;
  - the exact query;
  - the proto check;
  - the tube code your variation added earlier, which can now be
    retracted at merge (names of options and functions).

When you finish, reply with:

- one paragraph, in geometry, on the trunk and its roots;
- what is weak;
- the branch name and files.
