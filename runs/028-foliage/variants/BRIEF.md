# Pine variations: the brief every worker shares

You are one of several workers, each making one variation of the **proto
pine**. Read `CLAUDE.md` at the repository root first, then the `028`
entries at the end of `LOG.md` (from "028 — toothed flutes on whole trees"
on). They say how this repository works and how the proto came to be.

## What the proto is

`runs/028-foliage/proto-pine.png` shows it, on seeds 92, 91, 12 and 5,
whole and near the top. It is the `proto` cut in `runs/028-foliage/canopy.js`,
grown on `habit=mast` (`runs/028-foliage/foliage.js`).

- **Trunk:** `habit=mast` grows a wood of strands. `foliage.js` reads one
  line off it, the middle of the trunk's strands height by height. It then
  draws the stem as one tapering, ridged tube round that line (the `T` /
  `tube` block). Limbs are dropped. The line is handed on as `t.axis`, a
  single polyline.
- **Foliage:** `skirts()` in `canopy.js`, with the `if (k.flutes)` block.
  Whorls of folded, toothed wedges ("flutes", `flute()`) are walked up the
  stem to `Y1`.
  - Their lengths follow the crown outline `prof(h)`.
  - Each whorl tilts with the stem's tangent (`upAt`).
  - The tier spacing scales with flute length.
  - Near the top they rise (`lw`) and close.
- **Spire:** `crossed()`. Three crossed double-sided sheets wear the same
  fringe painting, lit from a centre inside the spire.
- **Texture:** `fringe` in `leafsheet.js`. It is tileable, and texture
  scale does not grow with the asset.
- **Hand:** each tree has a per-tree character (`HAND`: teeth, notch, rake,
  flick, vary, skew, pleat) that toothes every flute.

## Who it is for, and what is allowed

The goal is game-asset trees in an exaggerated, beefy, comical style, like
a gritty French graphic novel. Foliage is consolidated into few, bold,
vibrantly shaded masses, in the way stylised fantasy MMO trees are. Big
readable silhouettes matter more than botanical accuracy.

The tube trunk and the skirts are acknowledged cheats, allowed for pines.
For any new wood, prefer lines read off grown wood: change the habit's
sprout settings so the wood itself forks, leans or spreads, then read
lines off it. If you place geometry by hand, say so in your notes as a
cheat. Do not quietly template a shape.

Foliage hue stays as the proto's; no discolouration. Textures must not
scale with the asset.

## Rules for your branch

1. Make a new cut named after your variation, starting as a copy of
   `proto`.
   - If you need a new trunk, add a new habit to `HABITS` in `foliage.js`,
     named after your variation.
   - Do not edit the `proto` cut, the `pagodas` cut, or the `mast` habit's
     settings.
2. Every new option defaults to what the proto does. Add new code as new
   functions or new guarded branches rather than rewriting shared code.
   Several branches will be merged later.
3. **The proto must not change.** Before any edit, render `proto` on seeds
   92 and 91 at `DPR=1` and keep the images. After your work, render them
   again and compare pixel by pixel (PIL `ImageChops.difference(...).getbbox()`
   is `None`). If they differ, find out why and fix it.
4. **Several stems or limbs:** if your variation needs them, keep `t.axis`
   as the leader, unchanged for the proto. Add `t.axes`, an array of
   `{ line, r0, parent, at }`:
   - `line` is a polyline of `[x, y, z]`, foot to tip.
   - `r0` is the radius at its foot.
   - `parent` is an index into `t.axes`, or -1.
   - `at` is the index on the parent's line where it leaves.

   `axes[0]` is the leader. Let the canopy read `t.axes` when present. Other
   workers are given the same names, which makes a later merge possible.
5. Keep pieces per tree reasonable: the proto has about 390–480 (see `STAT`
   in the render output). Up to roughly twice that is fine if the tree needs
   it.
6. Work as `CLAUDE.md` says:
   - Before each change, write the prediction in your notes.
   - Change one rule at a time.
   - Render across seeds 92, 91, 12 and 5.
   - Look at the pictures, not at single numbers.
   - Describe results by geometry.
   - Say what surprised you and what broke.

   Do at least three rounds of look-and-change; the first attempt is rarely
   the one. Go for a striking, characterful tree, not a timid tweak.
7. Do not add tests, builds or packaging.

## Rendering

Chromium and Playwright are already on the machine. You need three.js
r128, installed once outside the repository:

```bash
npm i --prefix /tmp/three three@0.128.0
```

Render one seed under one or more cuts:

```bash
SEED=92 Q="habit=mast" CAM=eye,near DPR=1 node runs/028-foliage/tools/shots.cjs /tmp/out/s92 '[{"n":"proto","o":{"cut":"proto"}},{"n":"mine","o":{"cut":"<yourcut>"}}]'
```

- `Q` is the page query: the habit, plus any `t_*` tube setting or sprout
  dial. `foliage.js` lists them.
- Cameras are `eye`, `low`, `turn`, `near`, `trunk` and `above`.
  - `DPR=1` is for your own looking. `DPR=2` is for the sheet you deliver.
  - One seed and two cameras take a minute or two. Run seeds in parallel
    (four cores).
- Output names are `<prefix>_<n>-<cam>.png`.
- `STAT <n> {...}` is printed per cut, and `pageerror:` lines on any
  error.

Compose a sheet, columns first:

```bash
python3 runs/028-foliage/tools/sheet.py OUT.png 4 "s92 eye|/tmp/out/s92_mine-eye.png" "s91 eye|..." ...
```

## What to deliver

On your own branch `pines/<name>`, committed and pushed:

- **The code.** New cut, plus any new habit or options.
- **`runs/028-foliage/variants/<name>.png`** — the result on seeds 92, 91,
  12 and 5: `eye` in the top row, then one more row of whichever view shows
  your variation best (`near`, `low`, `turn` or `above`). Render it at
  `DPR=2`.
- **Optional `runs/028-foliage/variants/<name>-*.png`** — the range a
  setting produces, or the rounds you went through.
- **`runs/028-foliage/variants/<name>.md`** — notes in the style of the
  `LOG.md` entries:
  - asked
  - each prediction and what came out
  - what changed, with files and options
  - how to render it: the exact cut and query
  - what is still not right
  - the proto check result

  Do not edit `LOG.md` itself; the notes are merged into it later.

Push with:

```bash
git push -u origin pines/<name>
```

The git proxy refuses tags; push branches only. Do not open a pull request.

End every commit message with the attribution lines your own session's
instructions give (a `Co-Authored-By:` line and a `Claude-Session:` line).

Put no model name anywhere else in the repository.

When you finish, reply with:

- one paragraph on what the tree looks like, in geometry
- what is weak
- the branch name and files
