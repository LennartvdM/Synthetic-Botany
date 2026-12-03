# Texture: how the fringe lies on the foliage (pines/texture)

**Asked:** "check the foliage for texture distortions and skewing, there's many." Audit first, then fix one cause at a time, UVs only.
Geometry, hue and tint are untouched; trunks, habits, `foliage.js` and `trees.js` are untouched.

## The viewing aid and the measure

- **`uvcheck=1`** (page query; or `uvcheck: 1` in a build's settings, beside `sun`): every painting is swapped for a checker
  (`checker` in `leafsheet.js`). Its cells are square in the painting's own pixels (16 x 8 on the 2048 x 1024 fringe), so where
  the painting lies true they are square on the surface. In each cell a long arrow points along +u (across the painting, along an
  eave) and a short bar along +v (in from the eave). Rows are tinted by v: warm at the eave (v 0), cool deep in (v 1), so a run of
  one colour drawn out is a clamped coordinate. Off by default; with it off, proto s92 (eye, near) and rooted s91 (eye) matched
  `pines/all` pixel for pixel.
- **The measure** (`uvstat` returned by `Canopy.build`, `window.__uvstat` on the page, printed by `shots.cjs` as `UVSTAT` when
  `UVSTAT=1`). Each card piece now carries `uvk`, its kind. For each facet, in the fringe's own pixels (so a pixel square is a
  needle square):
  - **stretch**: the ratio of the two singular values of the painting-to-surface map (1 is true);
  - **shear**: how far the painting's across and up directions stand off square on the surface, in degrees;
  - **px**: pixels per world unit (geometric mean), and along across and along up separately;
  - **clamped**: the share of area lying wholly on the painting's clamped top or foot row.

  All are area-weighted, given as the middle and the 90th part. Nominal is 3413 px per unit for `paint` 0.3.
- **Close cameras** added to `shots.cjs` for looking at single pieces: `zmid`, `zlow`, `ztop`, `zund`.

Every number below was read beside a checker picture. Where they disagreed, the picture was trusted.

## Distortions found (audit, before any fix)

The audit rendered every cut in the manifold, at eye and near plus two close views, on seeds 92 and 91, with and without the
checker. The sheet is `texture-audit.png`; the tables are at the end.

1. **Needles drawn out about 2:1 along every eave.**
   - **Where:** every piece painted in from an eave (flutes, linings, spires) on every cut. 4:1 on candles' tufts, 10:1 on brushes.
   - **Looks like:** checker cells are tall rectangles down the spire and flat ones along the flutes. In the render, long smeared
     strokes run along the flutes and down the spire.
   - **Cause:** the across period was `k.strip[0]` = 1.24, the aprons' number (right for their 0.62-deep strips). The fringe is
     2048 x 1024, so a square needs 2 x `paint`: 0.6 for flutes and spires (`fl.paint` 0.3), 0.3 for candles (`cd.paint` 0.15),
     0.12 for brushes (`paint` 0.06).
2. **Depth measured from above, not on the surface.**
   - **Where:** toothed flutes on every cut. Worst where `fold` is steep (chubby 1.2, the proto's 1.1). Least on parasol (0.25).
   - **Looks like:** the painting is squashed across the planes, more on steep folds. So the painting's world size differed by cut:
     px up was 2000 on the proto, 2900 on pads, 2560 on parasol, where 3413 is nominal.
   - **Cause:** the flute's `uvAt` laid v as `(1 - sx) · widthAt · ce`, the plane's width seen from above. The plane falls at slope
     `fold`, so the surface is 1.3–1.6 times wider. It also used the tooth's cut at `t` where the geometry cuts at a raked `t`, and
     laid u by the nominal length `t · L` while the real ridge sags and flicks.
3. **Spires drawn out where the geometry bends.**
   - **Where:** the crossed spire on windswept (stretch 3.3 against 2.5 elsewhere), the mound's spires and the weeping spire.
   - **Cause:** the same nominal u (`t · Hx`). Windswept's spire is sheared and pressed by the wind (`k.wind.shear`, `flat`), so its
     surface is longer than `Hx`.
4. **Linings sheared.**
   - **Where:** every flute's lining, on every cut. Shear 30–40 degrees.
   - **Cause:** the `eave` path in `emit` laid u by each column's own arclength (`va[k]`). Columns near a wavering eave are longer
     than the ridge, so a row across was not one place along, and the rows drew apart diagonally.
5. **Chevrons on the tooth flanks.**
   - **Where:** toothed flutes, every cut. Worst on pads (shear 53–58 degrees middle, stretch p90 23–38).
   - **Looks like:** the checker bends into chevrons at every tooth. In the render, needle tips are smeared along each slanting flank.
   - **Cause:** v is distance in from each row's own eave, so its lines follow the zig-zag of the teeth, which is far longer than the
     ridge, while u only advances with the ridge. This is built into the design (the fringe's edge follows every tooth), so it can be
     reduced but not removed.
6. **Clamped streaks.**
   - **Where:** candles' tufts (12–16% of their area) and brushes (up to 6% after fix 2).
   - **Looks like:** blue bands in the checker. In the render, vertical stair-stepped streaks on the lower part of each tuft.
   - **Cause:** a tuft (0.2–0.4 long) is longer than its 0.15 paint depth. v was clamped at 0.997, the painting's top row, which then
     ran on as one row of pixels drawn out down the tuft.
7. **The bunch core's painting scaled with the bunch.**
   - **Where:** dome's cores.
   - **Looks like:** checker cells about ten times larger than on the flutes, a seam where the two ends meet, and rays converging on
     the top pole. In the render, radial smears over each core.
   - **Cause:** `uvAt` set v to `0.72 + 0.25 · s`, a fixed quarter of the painting from pole to pole whatever the core's size. It set
     u to the equator's length, which is not a whole number of widths, so the ends met at a seam. Latitude-longitude on a sphere
     also pinches at the poles.
8. **Candle tufts sheared under a domed top.**
   - **Where:** candles. Shear about 70 degrees middle.
   - **Looks like:** chevrons near the top of each tuft.
   - **Cause:** the tuft is painted down from a toothed top whose corners fall half its length (`cd.dome` 0.5), so lines of equal
     depth slope steeply across the columns. This belongs to the design (sprays hang straight from a slanting edge). Not fixed.
9. **Not in the manifold, found on the way:**
   - the pinnacle (`fl.crown` with `cross` 0) is painted `0.85 · (1 - t)`, which scales with its size;
   - the aprons' `ring` strips round to whole widths per piece.

   No manifold cut uses either. Both are left as they are.

## Fixes, one cause at a time

Each fix below gives its prediction, what came out, and the commit it is in. The numbers are s92 medians.

**Fix 1: a square of the fringe is a square on the piece** (`FA` = 2; across period `FA · paint`; commit "texture fix 1").
- **Predicted:** stretch drops by about the misfit (spires and linings to about 1.2–1.4, flutes to about 2, brushes from 20 to
  2–4); shear unchanged; needles finer along every eave.
- **Came out:**

  | piece | stretch before | after |
  |---|---|---|
  | spire | 2.67 | 1.59 |
  | lining | 2.7 | 1.85 |
  | flute | 3.6 | 2.62 |
  | brushes | 19.3 | 2.95 |
  | candles | 30.8 | 9.2 |

  Shear was unchanged. The spire's long smears became separate sprays along its edge.
- **Surprise:** the dome's core got worse (2.4 to 4.8). Its v was never in world units (distortion 7), and squaring u exposed it.

**Fix 2: lay the painting by distances on the surface itself** (the `eave` path in `emit`; commit "texture fix 2").
- **What changed:**
  - u is the ridge's (first column's) real arclength, so a whole row across is one place along;
  - v is the real surface distance along each row to that row's eave;
  - the toothed flute and all three spires drop their hand-built `uvAt` and use this path; linings were already on it.
- **Predicted:** flute stretch about 1.6; px up equal to 3413 on every cut whatever its fold; windswept's spire about 1.6; tooth
  shear stays.
- **Came out:**
  - px up is exactly 3413 on every cut and kind, so the world size is now constant;
  - linings 1.85 to 1.45, spires about 1.5, windswept's spire 1.69 to 1.35;
  - but flutes went up, 2.62 to 2.84 (pads 4.35 to 6.0).
- **Why:** with v now true, the shortfall along the tooth flanks (distortion 5) stood out. Before, it had been hidden by v being
  short by the same factor.
- **Tried and dropped:** u from each column's own arclength on the toothed flute. Worse (proto 4.4, collapses at p90). Reverted.

**Fix 3: the flute's painting laid in from halfway between its own eave and its teeth's points** (`env` in `emit`; `fl.envS`,
default 0.5; commit "texture fix 3").
- **What changed:** "in" is measured from a blend: half each row's own eave, half the running maximum of the eave over about one
  tooth's span of rows.
- **Predicted:** shear about 43 to 30 degrees and stretch toward 2; notch bottoms start a little way into the fringe.
- **Came out:**

  | cut | stretch | shear |
  |---|---|---|
  | proto | 2.84 → 2.15 | 43° → 33° |
  | pads | 6.0 → 3.9 | 58° → 46° |
  | chubby | 3.6 → 2.8 | 45° → 37° |

  In the render, less zig-zag streaking along the flutes. The eaves still read ragged, and silhouettes are unchanged.

**Fix 4: deeper than the painting runs on through the closed mat instead of clamping** (`deepV`, `MAT` [0.55, 0.997];
commit "texture fix 4").
- **What changed:** past v 0.997, v turns and runs back and forth between 0.55 and 0.997 (inside `solid` 0.5's closed mat), at
  the same scale.
- **Predicted:** clamped share 0 everywhere; the tufts' degenerate facets gone; lower tufts show mat instead of streaks.
- **Came out:**
  - clamped share is 0 on every kind;
  - candles 9.2 to 6.3 (p90 99 to 61), brushes 3.7 to 2.8;
  - the tufts' vertical streaks are gone.
- **Tried and dropped first:** candle tufts laid by surface distances along rows. Worse (11.3): rows there follow the domed top,
  which tilts everything (distortion 8). Reverted. Their old across, `su · wd(t)`, is already the true distance from the axis.

**Fix 5: the bunch core painted up its meridians by their length, and round by a whole number of widths** (`mat` in `emit`;
commit "texture fix 5").
- **Predicted:** core stretch about 2, px up from about 700 to about 3400; the pinch at the poles remains.
- **Came out:**
  - stretch 4.83 to 1.89, px up 694 to 3413;
  - the cells are the size of the flutes', and the seam is closed;
  - the pole still pinches into rays, smaller in the render.

## What changed, in files

- `runs/028-foliage/canopy.js`:
  - `FA`, `MAT`, `deepV`;
  - the `eave` path in `emit` (ridge arclength for u, surface distance for v, `env` and `mat` modes);
  - the flute's, the spires' and the core's `uvAt` removed in favour of that path;
  - the candles' `uvAt` keep their layout with `FA` and `deepV`;
  - `uvk` labels and the `uvstat` measure.

  No random draw was added, removed or moved: every `r()` is still called in the same order.
- `runs/028-foliage/leafsheet.js`: `checker`, used only under `uvcheck`. The fringe painting itself is unchanged.
- `runs/028-foliage/foliage.html`: the `uvcheck` query and setting; `window.__uvstat`.
- `runs/028-foliage/tools/shots.cjs`: `UVSTAT=1` prints the measure; close cameras `zmid`, `zlow`, `ztop`, `zund`.

**How to look:** add `uvcheck=1` to any query, for example

```
SEED=92 Q="habit=mast&uvcheck=1" CAM=eye,near,zmid DPR=1 UVSTAT=1 node runs/028-foliage/tools/shots.cjs /tmp/out/s92 '[{"n":"proto","o":{"cut":"proto"}}]'
```

## Checks

- **Geometry:** `STAT` is identical before and after on all 13 cuts and both seeds (26 of 26).
- **Errors:** no page errors.
- **The aid, off:** pixel-identical to `pines/all`.
- **Appearance:** every cut changes, since every cut wears eave-painted pieces. Share of the frame that changed at `eye` (s92 / s91):

  | cut | s92 | s91 |
  |---|---|---|
  | proto | 12% | 11% |
  | fork | 12% | 12% |
  | chubby | 13% | 12% |
  | dome | 11% | 10% |
  | candles | 9% | 10% |
  | rooted | 7% | 9% |
  | windswept | 8% | 8% |
  | mound | 7% | 7% |
  | tiers | 5% | 5% |
  | pads | 5% | 4% |
  | parasol | 4% | 3% |
  | brushes | 3% | 4% |
  | ancient | 5% | 4% |

  In words: needles are finer along every eave and no longer smeared, the fringe band on each flute is shallower in the world (it
  now measures `paint` on the surface), the dark mat shows more, and spires show separate sprays. Silhouettes are unchanged.
  Sheets: `texture-render-before.png` and `texture-render-after.png`.

## Still distorted

- **Tooth flanks** (distortion 5): flute shear is still 27–46 degrees at the middle, stretch 1.75–3.9 (pads worst; its flat, wide
  flutes have the longest flanks). This is built into a fringe whose edge follows every tooth. `fl.envS` below 0.5 trades more of
  it for notches that start deeper in the fringe.
- **Candle tufts** (distortion 8): stretch 6.3, shear 67 degrees, from the deep domed top. A fix would have to give up painting
  straight down from that top.
- **Bunch core poles:** the latitude-longitude pinch remains; mostly hidden under the scales.
- **Brushes and candles are painted finer than the rest:** brushes at 0.06 paint depth (5 times finer in the world than the other
  cuts), candles at 0.15 (2 times). Each is constant within its own cut and across piece sizes, but not across trees. Raising the
  depth to 0.3 would leave brushes' 0.04-wide bristles wearing only sparse needle tips. A real fix is a second, shallower painting at
  the same needle size, in `leafsheet.js`. Not done.
- **Pinnacle and aprons:** not used by any manifold cut, not touched (see 9).

## Measure tables

**Before (audit, commit 758e02c):**

| cut | seed | piece | facets | stretch mid / p90 | shear° mid / p90 | px per unit p10 / mid / p90 | across / up (px per unit) | clamped | pieces |
|---|---|---|---|---|---|---|---|---|---|
| ancient | 91 | flute | 371000 | 5.12 / 17.96 | 52 / 75 | 1010 / 1773 / 2226 | 826 / 2101 | 0 | 848 |
| ancient | 91 | lining | 68688 | 2.69 / 4.31 | 34 / 59 | 2233 / 2373 / 2637 | 1568 / 3093 | 0 | 848 |
| brushes | 91 | flute | 281750 | 20.36 / 88.91 | 49 / 76 | 2105 / 3935 / 4947 | 896 / 10385 | 0.02 | 322 |
| candles | 91 | tuft | 273312 | 25.38 / 99 | 71 / 90 | 0 / 2714 / 3107 | 549 / 4449 | 0.12 | 657 |
| chubby | 91 | flute | 215250 | 6.1 / 20.13 | 55 / 74 | 1103 / 1735 / 2096 | 725 / 2193 | 0 | 498 |
| chubby | 91 | lining | 39852 | 2.85 / 4.52 | 36 / 61 | 2246 / 2397 / 2761 | 1579 / 3138 | 0 | 498 |
| chubby | 91 | spire | 870 | 2.46 / 2.99 | 19 / 31 | 2320 / 2347 / 2401 | 1504 / 3413 | 0 | 498 |
| dome | 91 | core | 3240 | 2.62 / 6.6 | 9 / 24 | 700 / 976 / 1486 | 1491 / 614 | 0 | 854 |
| dome | 91 | flute | 736750 | 4.91 / 17.69 | 51 / 76 | 1016 / 1770 / 2221 | 847 / 2084 | 0 | 854 |
| fork | 91 | flute | 364000 | 4.93 / 18.03 | 52 / 75 | 1024 / 1733 / 2230 | 827 / 2065 | 0 | 844 |
| fork | 91 | lining | 67392 | 2.69 / 4.56 | 31 / 62 | 2182 / 2373 / 2678 | 1579 / 3073 | 0 | 844 |
| fork | 91 | spire | 1740 | 2.67 / 2.89 | 26 / 30 | 2325 / 2372 / 2373 | 1479 / 3413 | 0 | 844 |
| mound | 91 | flute | 294000 | 5.01 / 17.76 | 51 / 76 | 992 / 1744 / 2181 | 808 / 2096 | 0 | 708 |
| mound | 91 | lining | 54432 | 2.86 / 5.14 | 37 / 67 | 2244 / 2383 / 2607 | 1562 / 2990 | 0 | 708 |
| mound | 91 | spire-mound | 3780 | 2.66 / 2.95 | 26 / 31 | 2270 / 2374 / 2374 | 1480 / 3413 | 0 | 708 |
| pads | 91 | flute | 229250 | 7.98 / 34.02 | 57 / 79 | 1044 / 2008 / 2622 | 722 / 2861 | 0 | 524 |
| pads | 91 | lining | 42444 | 2.67 / 3.96 | 33 / 56 | 2218 / 2372 / 2538 | 1560 / 3111 | 0 | 524 |
| parasol | 91 | flute | 217000 | 4.23 / 12.24 | 42 / 71 | 1231 / 2079 / 2788 | 1102 / 2901 | 0 | 496 |
| parasol | 91 | lining | 40176 | 2.21 / 2.67 | 17 / 37 | 2257 / 2374 / 2434 | 1627 / 3317 | 0 | 496 |
| proto | 91 | flute | 166250 | 4.53 / 14.8 | 50 / 73 | 1052 / 1748 / 2261 | 881 / 2065 | 0 | 386 |
| proto | 91 | lining | 30780 | 2.56 / 4.18 | 28 / 59 | 2209 / 2374 / 2649 | 1592 / 3151 | 0 | 386 |
| proto | 91 | spire | 870 | 3.03 / 4.59 | 27 / 46 | 2032 / 2317 / 2433 | 1345 / 3413 | 0 | 386 |
| rooted | 91 | flute | 166250 | 4.69 / 16.94 | 51 / 74 | 1030 / 1729 / 2240 | 857 / 2068 | 0 | 386 |
| rooted | 91 | lining | 30780 | 2.6 / 4.34 | 29 / 60 | 2211 / 2379 / 2647 | 1587 / 3124 | 0 | 386 |
| rooted | 91 | spire | 870 | 2.52 / 2.67 | 23 / 26 | 2327 / 2368 / 2374 | 1512 / 3413 | 0 | 386 |
| tiers | 91 | flute | 120750 | 4.94 / 14.88 | 50 / 74 | 913 / 1793 / 2695 | 912 / 2226 | 0 | 282 |
| tiers | 91 | lining | 22356 | 2.49 / 3.29 | 28 / 50 | 2254 / 2368 / 2535 | 1592 / 3125 | 0 | 282 |
| tiers | 91 | spire | 870 | 2.28 / 2.42 | 17 / 21 | 2270 / 2373 / 2374 | 1577 / 3413 | 0 | 282 |
| windswept | 91 | flute | 120750 | 3.99 / 12.21 | 43 / 70 | 912 / 1602 / 2079 | 870 / 2060 | 0 | 282 |
| windswept | 91 | lining | 22356 | 2.53 / 3.92 | 29 / 58 | 2238 / 2377 / 2570 | 1601 / 3097 | 0 | 282 |
| windswept | 91 | spire | 870 | 3.34 / 3.71 | 17 / 27 | 1839 / 1971 / 2125 | 1109 / 3413 | 0 | 282 |
| ancient | 92 | flute | 369250 | 4.48 / 14.46 | 48 / 71 | 957 / 1634 / 2072 | 807 / 2025 | 0 | 844 |
| ancient | 92 | lining | 68364 | 2.86 / 4.82 | 37 / 62 | 2209 / 2375 / 2680 | 1546 / 3067 | 0 | 844 |
| brushes | 92 | flute | 222250 | 19.32 / 68.49 | 47 / 71 | 2109 / 3689 / 4642 | 846 / 10075 | 0 | 254 |
| candles | 92 | tuft | 298272 | 30.78 / 99 | 73 / 90 | 0 / 2680 / 3113 | 488 / 4333 | 0.16 | 717 |
| chubby | 92 | flute | 220500 | 6.74 / 27.96 | 53 / 76 | 870 / 1601 / 2001 | 636 / 2093 | 0 | 510 |
| chubby | 92 | lining | 40824 | 2.94 / 4.66 | 37 / 62 | 2233 / 2399 / 2780 | 1571 / 3096 | 0 | 510 |
| chubby | 92 | spire | 870 | 2.52 / 3.29 | 22 / 35 | 2311 / 2341 / 2407 | 1487 / 3413 | 0 | 510 |
| dome | 92 | core | 2970 | 2.36 / 5.32 | 9 / 24 | 758 / 1068 / 1597 | 1513 / 694 | 0 | 851 |
| dome | 92 | flute | 735000 | 4.4 / 14.26 | 48 / 72 | 935 / 1629 / 2078 | 811 / 2010 | 0 | 851 |
| fork | 92 | flute | 246750 | 3.73 / 11.11 | 43 / 69 | 1028 / 1637 / 2085 | 880 / 2021 | 0 | 576 |
| fork | 92 | lining | 45684 | 2.75 / 4.81 | 32 / 63 | 2178 / 2371 / 2722 | 1568 / 3078 | 0 | 576 |
| fork | 92 | spire | 1740 | 2.71 / 2.99 | 27 / 31 | 2197 / 2373 / 2374 | 1466 / 3413 | 0 | 576 |
| mound | 92 | flute | 281750 | 4.48 / 14.18 | 47 / 71 | 947 / 1619 / 2046 | 789 / 2030 | 0 | 680 |
| mound | 92 | lining | 52164 | 3.08 / 5.77 | 41 / 69 | 2208 / 2381 / 2645 | 1536 / 2921 | 0 | 680 |
| mound | 92 | spire-mound | 3780 | 2.67 / 2.94 | 27 / 31 | 2290 / 2374 / 2374 | 1475 / 3413 | 0 | 680 |
| pads | 92 | flute | 260750 | 7.84 / 23.44 | 53 / 74 | 819 / 1705 / 2500 | 634 / 2532 | 0 | 596 |
| pads | 92 | lining | 48276 | 2.92 / 4.58 | 37 / 60 | 2201 / 2371 / 2591 | 1527 / 3044 | 0 | 596 |
| parasol | 92 | flute | 227500 | 3.85 / 8.29 | 37 / 64 | 1200 / 1878 / 2685 | 1084 / 2560 | 0 | 520 |
| parasol | 92 | lining | 42120 | 2.27 / 2.87 | 20 / 41 | 2271 / 2374 / 2451 | 1617 / 3295 | 0 | 520 |
| proto | 92 | flute | 199500 | 3.6 / 10.57 | 43 / 68 | 1059 / 1651 / 2087 | 906 / 2028 | 0 | 462 |
| proto | 92 | lining | 36936 | 2.7 / 4.55 | 31 / 62 | 2189 / 2370 / 2704 | 1572 / 3101 | 0 | 462 |
| proto | 92 | spire | 870 | 2.67 / 3.29 | 24 / 33 | 2254 / 2299 / 2379 | 1443 / 3413 | 0 | 462 |
| rooted | 92 | flute | 164500 | 3.62 / 10.52 | 43 / 68 | 1049 / 1646 / 2092 | 900 / 2020 | 0 | 382 |
| rooted | 92 | lining | 30456 | 2.7 / 4.51 | 31 / 61 | 2190 / 2369 / 2708 | 1571 / 3085 | 0 | 382 |
| rooted | 92 | spire | 870 | 2.37 / 2.59 | 19 / 25 | 2328 / 2374 / 2374 | 1560 / 3413 | 0 | 382 |
| tiers | 92 | flute | 117250 | 5.2 / 16.3 | 46 / 73 | 950 / 1787 / 2463 | 844 / 2516 | 0 | 274 |
| tiers | 92 | lining | 21708 | 2.71 / 3.92 | 32 / 57 | 2226 / 2369 / 2611 | 1566 / 3048 | 0 | 274 |
| tiers | 92 | spire | 870 | 2.27 / 2.52 | 16 / 23 | 2266 / 2368 / 2374 | 1584 / 3413 | 0 | 274 |
| windswept | 92 | flute | 122500 | 3.66 / 9.56 | 39 / 64 | 1181 / 1645 / 2011 | 898 / 2195 | 0 | 286 |
| windswept | 92 | lining | 22680 | 2.72 / 4.52 | 34 / 63 | 2223 / 2376 / 2613 | 1574 / 2970 | 0 | 286 |
| windswept | 92 | spire | 870 | 3.26 / 3.6 | 17 / 30 | 1842 / 2005 / 2182 | 1141 / 3413 | 0 | 286 |

**After (all five fixes):**

| cut | seed | piece | facets | stretch mid / p90 | shear° mid / p90 | px per unit p10 / mid / p90 | across / up (px per unit) | clamped | pieces |
|---|---|---|---|---|---|---|---|---|---|
| ancient | 91 | flute | 371000 | 2.07 / 7.87 | 32 / 65 | 2504 / 3396 / 3526 | 2525 / 3413 | 0 | 848 |
| ancient | 91 | lining | 68688 | 1.44 / 2.49 | 20 / 44 | 3310 / 3428 / 3530 | 3226 / 3413 | 0 | 848 |
| brushes | 91 | flute | 281750 | 2.09 / 9.37 | 31 / 68 | 9203 / 16652 / 17380 | 12658 / 17067 | 0 | 322 |
| candles | 91 | tuft | 273312 | 5.93 / 59.87 | 67 / 86 | 3365 / 5663 / 6515 | 2701 / 4682 | 0 | 657 |
| chubby | 91 | flute | 215250 | 2.5 / 8.49 | 39 / 65 | 2152 / 3413 / 3631 | 2344 / 3413 | 0 | 498 |
| chubby | 91 | lining | 39852 | 1.6 / 2.62 | 26 / 47 | 3355 / 3463 / 3718 | 3183 / 3413 | 0 | 498 |
| chubby | 91 | spire | 870 | 1.42 / 1.8 | 19 / 31 | 3391 / 3431 / 3489 | 3222 / 3413 | 0 | 498 |
| dome | 91 | core | 3240 | 1.91 / 7.17 | 17 / 55 | 2058 / 3566 / 5257 | 3910 / 3413 | 0 | 854 |
| dome | 91 | flute | 736750 | 2.02 / 7.63 | 31 / 64 | 2590 / 3395 / 3500 | 2556 / 3413 | 0 | 854 |
| fork | 91 | flute | 364000 | 2.08 / 7.07 | 33 / 63 | 2678 / 3418 / 3635 | 2607 / 3413 | 0 | 844 |
| fork | 91 | lining | 67392 | 1.48 / 2.51 | 21 / 45 | 3227 / 3443 / 3588 | 3231 / 3413 | 0 | 844 |
| fork | 91 | spire | 1740 | 1.62 / 1.77 | 26 / 30 | 3345 / 3413 / 3414 | 3062 / 3413 | 0 | 844 |
| mound | 91 | flute | 294000 | 2.04 / 7.75 | 31 / 66 | 2509 / 3387 / 3525 | 2550 / 3413 | 0 | 708 |
| mound | 91 | lining | 54432 | 1.53 / 2.44 | 23 / 44 | 3301 / 3428 / 3565 | 3151 / 3413 | 0 | 708 |
| mound | 91 | spire-mound | 3780 | 1.63 / 1.81 | 26 / 31 | 3264 / 3413 / 3413 | 3058 / 3413 | 0 | 708 |
| pads | 91 | flute | 229250 | 2.41 / 12.84 | 34 / 71 | 2323 / 3377 / 3477 | 2227 / 3413 | 0 | 524 |
| pads | 91 | lining | 42444 | 1.49 / 2.29 | 22 / 41 | 3250 / 3417 / 3457 | 3184 / 3413 | 0 | 524 |
| parasol | 91 | flute | 217000 | 1.66 / 4.45 | 26 / 58 | 3166 / 3423 / 3503 | 2985 / 3413 | 0 | 496 |
| parasol | 91 | lining | 40176 | 1.25 / 1.63 | 12 / 26 | 3231 / 3418 / 3452 | 3362 / 3413 | 0 | 496 |
| proto | 91 | flute | 166250 | 1.94 / 6.12 | 31 / 61 | 2799 / 3421 / 3633 | 2722 / 3413 | 0 | 386 |
| proto | 91 | lining | 30780 | 1.44 / 2.39 | 20 / 43 | 3250 / 3445 / 3578 | 3274 / 3413 | 0 | 386 |
| proto | 91 | spire | 870 | 1.65 / 2.57 | 27 / 46 | 3397 / 3442 / 3634 | 3042 / 3413 | 0 | 386 |
| rooted | 91 | flute | 166250 | 1.98 / 7.03 | 31 / 62 | 2704 / 3418 / 3629 | 2671 / 3413 | 0 | 386 |
| rooted | 91 | lining | 30780 | 1.46 / 2.42 | 20 / 44 | 3249 / 3445 / 3576 | 3260 / 3413 | 0 | 386 |
| rooted | 91 | spire | 870 | 1.52 / 1.63 | 23 / 26 | 3356 / 3413 / 3414 | 3143 / 3413 | 0 | 386 |
| tiers | 91 | flute | 120750 | 1.88 / 6.94 | 27 / 63 | 2559 / 3406 / 3507 | 2627 / 3413 | 0 | 282 |
| tiers | 91 | lining | 22356 | 1.35 / 2.02 | 16 / 36 | 3283 / 3423 / 3477 | 3302 / 3413 | 0 | 282 |
| tiers | 91 | spire | 870 | 1.35 / 1.46 | 17 / 21 | 3266 / 3414 / 3415 | 3267 / 3413 | 0 | 282 |
| windswept | 91 | flute | 120750 | 1.72 / 5.44 | 26 / 59 | 2778 / 3415 / 3540 | 2867 / 3413 | 0 | 282 |
| windswept | 91 | lining | 22356 | 1.41 / 2.17 | 19 / 39 | 3263 / 3429 / 3554 | 3281 / 3413 | 0 | 282 |
| windswept | 91 | spire | 870 | 1.36 / 1.67 | 17 / 27 | 3371 / 3415 / 3516 | 3272 / 3413 | 0 | 282 |
| ancient | 92 | flute | 369250 | 2.75 / 9.61 | 40 / 67 | 1991 / 3216 / 3481 | 2016 / 3413 | 0 | 844 |
| ancient | 92 | lining | 68364 | 1.52 / 2.76 | 23 / 47 | 3340 / 3427 / 3524 | 3159 / 3413 | 0 | 844 |
| brushes | 92 | flute | 222250 | 2.79 / 10.59 | 41 / 69 | 9225 / 15868 / 17306 | 10070 / 17067 | 0 | 254 |
| candles | 92 | tuft | 298272 | 6.28 / 60.99 | 67 / 86 | 3229 / 5668 / 6557 | 2641 / 4691 | 0 | 717 |
| chubby | 92 | flute | 220500 | 2.79 / 14.43 | 37 / 69 | 1814 / 3198 / 3628 | 1965 / 3413 | 0 | 510 |
| chubby | 92 | lining | 40824 | 1.64 / 2.69 | 27 / 48 | 3356 / 3465 / 3729 | 3165 / 3413 | 0 | 510 |
| chubby | 92 | spire | 870 | 1.48 / 1.98 | 22 / 35 | 3388 / 3425 / 3520 | 3190 / 3413 | 0 | 510 |
| dome | 92 | core | 2970 | 1.89 / 5.67 | 19 / 54 | 1950 / 3356 / 5117 | 3442 / 3413 | 0 | 851 |
| dome | 92 | flute | 735000 | 2.73 / 9.26 | 40 / 66 | 2091 / 3263 / 3471 | 2031 / 3413 | 0 | 851 |
| fork | 92 | flute | 246750 | 2.23 / 6.37 | 34 / 61 | 2322 / 3333 / 3591 | 2358 / 3413 | 0 | 576 |
| fork | 92 | lining | 45684 | 1.49 / 2.69 | 22 / 47 | 3277 / 3443 / 3580 | 3224 / 3413 | 0 | 576 |
| fork | 92 | spire | 1740 | 1.64 / 1.8 | 27 / 31 | 3348 / 3413 / 3413 | 3054 / 3413 | 0 | 576 |
| mound | 92 | flute | 281750 | 2.75 / 8.79 | 40 / 66 | 2083 / 3264 / 3518 | 2066 / 3413 | 0 | 680 |
| mound | 92 | lining | 52164 | 1.62 / 2.71 | 26 / 47 | 3291 / 3427 / 3555 | 3068 / 3413 | 0 | 680 |
| mound | 92 | spire-mound | 3780 | 1.64 / 1.81 | 27 / 31 | 3293 / 3413 / 3413 | 3049 / 3413 | 0 | 680 |
| pads | 92 | flute | 260750 | 3.92 / 14.44 | 46 / 70 | 1722 / 3171 / 3456 | 1528 / 3413 | 0 | 596 |
| pads | 92 | lining | 48276 | 1.59 / 2.58 | 25 / 45 | 3274 / 3416 / 3457 | 3088 / 3413 | 0 | 596 |
| parasol | 92 | flute | 227500 | 2.04 / 4.98 | 33 / 59 | 2726 / 3400 / 3496 | 2577 / 3413 | 0 | 520 |
| parasol | 92 | lining | 42120 | 1.28 / 1.73 | 14 / 29 | 3264 / 3419 / 3453 | 3338 / 3413 | 0 | 520 |
| proto | 92 | flute | 199500 | 2.15 / 5.99 | 33 / 60 | 2387 / 3347 / 3600 | 2425 / 3413 | 0 | 462 |
| proto | 92 | lining | 36936 | 1.45 / 2.63 | 20 / 46 | 3287 / 3445 / 3574 | 3243 / 3413 | 0 | 462 |
| proto | 92 | spire | 870 | 1.56 / 1.9 | 24 / 33 | 3364 / 3414 / 3471 | 3118 / 3413 | 0 | 462 |
| rooted | 92 | flute | 164500 | 2.16 / 6.08 | 33 / 60 | 2386 / 3345 / 3595 | 2409 / 3413 | 0 | 382 |
| rooted | 92 | lining | 30456 | 1.45 / 2.63 | 20 / 46 | 3278 / 3443 / 3577 | 3254 / 3413 | 0 | 382 |
| rooted | 92 | spire | 870 | 1.41 / 1.58 | 19 / 25 | 3347 / 3413 / 3413 | 3223 / 3413 | 0 | 382 |
| tiers | 92 | flute | 117250 | 2.77 / 11.61 | 38 / 69 | 2070 / 3306 / 3493 | 1963 / 3413 | 0 | 274 |
| tiers | 92 | lining | 21708 | 1.43 / 2.34 | 20 / 42 | 3322 / 3423 / 3479 | 3231 / 3413 | 0 | 274 |
| tiers | 92 | spire | 870 | 1.33 / 1.57 | 16 / 23 | 3271 / 3413 / 3441 | 3281 / 3413 | 0 | 274 |
| windswept | 92 | flute | 122500 | 1.75 / 3.73 | 27 / 52 | 2871 / 3414 / 3518 | 2847 / 3413 | 0 | 286 |
| windswept | 92 | lining | 22680 | 1.46 / 2.38 | 21 / 43 | 3290 / 3427 / 3536 | 3224 / 3413 | 0 | 286 |
| windswept | 92 | spire | 870 | 1.35 / 1.76 | 17 / 30 | 3376 / 3425 / 3505 | 3314 / 3413 | 0 | 286 |
