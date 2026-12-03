## 028 — pine variation: dome

**Asked:** a broad, irregular dome, wider than tall, on a short trunk. The
trunk parts low into several limbs radiating up and out like the ribs of a
half-open fan. The canopy is many separate rounded bunches, one at the end
of each limb and its forks, of several sizes, with gaps and dark hollows
between them; where the bunches thin, the limbs show through.

**What changed:**

- `foliage.js`, new habit `dome`. Only sprout settings the wood already had:
  - `whorl` 6, `take` 0.15: the leader gives off a ring of six limbs at once,
    low (`first` 0.18 of a short leader, `tall` 0.55), each taking about a
    sixth of the strands. The leader goes on as one more, thinner limb.
  - The limbs leave at `spread` 0.85 and are lifted by `up` 0.35. `range` 0
    gives even forks (`share` 0.45).
  - They are held in a low, wide dome (`domeR` 0.92, `domeH` 0.95). `fall`
    0.6 (see round 7).
- `foliage.js`, tube option `t_axes` (default 0, so `mast` and the proto
  take the old path unchanged):
  - The wood is drawn as branching tubes, one round every line the sprout
    grew: the trunk and each limb, read from the grown recipe's
    `trunk`/`limbs` graph.
  - A tube's girth at each point is the share of the strands it still
    carries there (pipe rule), so it steps down past every limb that leaves
    it.
  - The segments of one line join by the plain least. Only where one line
    leaves another are they smooth-blended (`t_blend`).
  - The trunk keeps the proto's ridges and flared foot.
  - Handed on as `t.axes` (`{ line, r0, parent, at }` plus `rad` and `end`,
    the share still carried at the tip). `t.axis` is the leader's line.
- `foliage.html`: the dark pine bark colour is used for `habit=dome` too
  (it was keyed to `mast` alone; `mast` is unchanged).
- `canopy.js`, new `skirts.bunch` (default 0) and group `skirts.bu`, and a
  new cut `dome`. The cut is a copy of `proto` plus `bunch: 1`.
  - With `bunch` and `t.axes`, no whorls are walked up the stem. At the end
    of every axis sits a bunch of `n`≈11 (5–22) short flutes.
  - The flutes are spread evenly from straight up to a little below level
    (`lo`). Each leaves a point inside the bunch's middle (`sink`) and is
    turned a little the way its limb was going (`out`).
  - Each flute is set square to world up (its own `U`). Flutes are wider and
    fuller at the root than the proto's (`wide`, `root`).
  - Every flute is toothed by the tree's one `HAND`.
  - Size is `size`·height·(share carried at the limb's end)^`pow`. A lesser
    bunch whose middle falls within `apart`·(sum of sizes) of a greater is
    left out.
  - Flutes below level are darker (`under`).
  - The total is capped at `most` 230 flutes. Above that, every bunch is
    thinned evenly.

Cheats, said plainly: the tube wood is the pines' tube cheat extended to a
graph. The lines are the sprout's grown lines, not re-read off the settled
strands (those follow them by `hug`). A bunch is placed geometry, as the
skirts are; only where it sits and how large it is come from the wood.

**Rounds** (`dome-rounds.png`: rows are rounds 1, 2, 3, 4 and 6, eye view;
`dome-fall-range.png`: round 7):

1. *Prediction:* a ring of limbs from the sprout's `whorl`, with a bunch at
   every tip, will read as a fan with tufts. *Came out:* seen from above,
   the fan was right. From the side, the wood was white: its layer was read
   where the tube's line leaves the strands, and the page only paints pine
   bark for `mast`. The foot was a huge bell with clipped edges (flare times
   ridges, bounding box too tight). The limbs were lumpy, and the bunches
   were small and scattered, with one oversized bunch on the leader (sized
   by the leader's foot girth).
2. Bunch size by the share still carried at each limb's end; foot and wob
   cut down. *Came out:* still white, a tall fat trunk, a dense centre.
3. Bark colour fixed; `pow` 0.5→0.3, dome narrowed. *Prediction:* outer
   bunches as big as inner ones, so a closed dome. *Came out:* only 5–7
   bunches survived the `apart` cull, near-equal in size: a flat mat, not
   bunches.
4. *Prediction:* looser culling (`apart` 0.35) and more size spread (`pow`
   0.45) will give 15–25 bunches of clearly different sizes. *Came out:*
   yes, separate bunches with limbs between them (`apart` 0.25 was also
   tried; it scatters too much). But the tree was as tall as wide, on a
   long thick trunk.
5. Wood only: `first` 0.3→0.18, `spread` 0.55→0.85, `domeH` 1.1→0.95.
   *Prediction:* short trunk, fan wider than tall. *Came out:* yes. But the
   bunches, sized off height, were now small against the wider tree, and
   every limb was beaded.
6. *Found:* the beading was my own blending. Consecutive segments of one
   limb were smooth-unioned, which swells every joint. Now only separate
   limbs blend. Bunch `size` 0.42→0.6. *Came out:* smooth limbs and a broad,
   lumpy dome of bunches with dark gaps, the limbs reading through. One or
   two long thin limbs per tree still sagged out and down past the outline
   (seeds 91, 12).
7. *Prediction:* raising `fall` (thin shoots shorter) will pull those limbs
   in and close the outline. Range 0.45 / 0.6 / 0.75. *Came out:* at 0.6
   the dome closes, bunches stay separate and few limbs stray. At 0.75 the
   bunches merge into one mass and the gaps go. On seed 12 at 0.75 one limb
   hangs to the ground with a bunch on it. 0.6 is now the default.

**Surprised:** the beads. They looked like a bark texture for two rounds
before they showed themselves as a blending fault. Also, `fall` does more
than predicted: it changes how the bunches crowd, not only the outline.

**What came out** (`dome.png`: eye on top, low below; `dome-above.png`):
- A short, flared, ridged trunk, about a third of the height. It parts
  almost at once into five to seven thick limbs leaning out at 40–60° from
  upright, each forking two or three times.
- The canopy is 20–25 rounded bunches, the largest about three times the
  smallest. They sit at limb ends from the middle out to the rim, and
  overlap into an irregular dome about 1.5 times as wide as tall.
- The limbs show through the gaps and under the rim. The flutes' undersides
  make dark hollows beneath each bunch.
- Every flute carries the tree's toothed hand, so the bunches' outlines are
  hooked points, not smooth balls.
- 904–924 pieces a tree (proto 386–462), within the twice-as-many allowance.

**How to render:**
`SEED=92 Q="habit=dome" CAM=eye,low DPR=2 node runs/028-foliage/tools/shots.cjs OUT '[{"n":"dome","o":{"cut":"dome"}}]'`
(any seed). Settings to play with: `skirts.bu.size`, `bu.apart`, `bu.pow`,
`bu.n`; the wood with `fall=`, `spread=`, `first=` in `Q`.

**Not right yet:**
- The piece count sits at the cap: `most` is what bounds it, so the large
  bunches lose flutes when a tree has many ends.
- Close up, a bunch is a heap of pointed flutes rather than a clearly
  rounded mass. Its lit top and dark underside do not yet separate as
  boldly as the style wants.
- A stray long limb still runs out past the dome on seed 91 (to the left)
  and on 5. The drawn trunk is a little thick and straight-sided for the
  "short" brief.
- The tubes are drawn from the sprout's lines, not re-read from the
  settled strands.
- The bunch flutes take world up for `U`, so a bunch does not lean with
  its limb.

**Proto check:** `proto` on `habit=mast`, seeds 92 and 91, `eye` and
`near` at `DPR=1`, rendered before any edit and after all of them:
`ImageChops.difference(...).getbbox()` is `None` for all four; pieces 386
and 462 as before.
