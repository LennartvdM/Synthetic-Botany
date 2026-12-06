# Log

Findings, retractions and open questions, oldest first. Entries are not
rewritten; a finding that turns out wrong is marked retracted, with the reason.

## Before the brief

The work in `reference/` began as generators that build forms directly:
branching graphs, swept tubes, ruffled sheets, spirals, foams, lattices, and
later a particle solver that packs and relaxes petal-like sheets. They taught
two things worth keeping:

- Fused voxel clay rounds every edge and section, and cannot make anything
  thinner than about 1% of the body. Exact meshes for thin parts were needed.
- Every attempt to get variety by adding a new hand-built generator, or by
  placing copies of a form at prescribed points, read as made rather than
  grown. That is what the brief's first rule now forbids.

## Open sheet growing at its edge (`cells` in reference/)

The process: a sheet of linked cells. Each row, every edge cell divides away
from the body, and `gain` further edge cells divide along the edge. After each
row the young part settles: links return to one length, the sheet resists
bending, and unlinked cells give way.

**Rule varied: where along the edge the extra cells go.** `bias` 0 spreads
them evenly; 1 gives them to the cells that stand highest. Renders:
`reference/shots/g1.png` (with noise), `h4.png` (without).

- *Retracted.* With a random nudge on each new cell, high bias appeared to
  replace free folds with straight base-to-rim creases and level the rim.
  Without the nudge, straight creases appear at every bias. The contrast was
  the noise.
- *Retracted.* Bias appeared to level the rim at low gain. Not visible
  without the noise.
- Without noise, bias makes little visible difference across the range.

**Bending rule.** Holding opposite cells a fixed distance apart assumes a
regular lattice and raised a bump wherever a cell had been added. Replaced
by: a cell moves toward the middle of its linked cells, along the sheet's
normal only. Small pits remain at each added cell; they come from holding all
links to one length.

**Starting state.** The body started as an upright ring of six cells, which
told it which way to go. With that start, gain at the flat-sheet value still
gave a folded cone, never a plate. *Cause found:* the start, not the rule.
Now the start is one cell lying flat with its six linked neighbours, and the
first row leans slightly off the ground (`lift`). With this start, edge gain
gives (`reference/shots/t1.png`, slices in `t2.png`):

| gain per row | body |
| --- | --- |
| 0 | narrow tube standing up; slice shows two parallel walls, one cell thick |
| 3.5 | cone opening upward, steady wall angle; slice shows a second strip of wall hanging inside on one side |
| 7 | low plate, slightly dished, gently undulating edge |
| 10.5, 14 | shallow dish, edge thrown into folds running back toward the centre |

**Time.** Proportions and fold positions are set by about row 18 of 60.
Later rows enlarge without rearranging. At high gain, no new folds form
between old ones; existing folds deepen.

## Still mine, not growth

These are choices in the current implementation, not rules of the brief:

- Division is by whole rows. No cell is fed and divides on its own.
- Rows older than 14 are frozen. This may be what pins fold positions.
- The sheet has no thickness, so nothing has volume yet.

## Open

- Per-cell division: a cell fed enough becomes two. Needed before any
  feeding rule can be tried.
- Which way a dividing edge cell sends its daughter, instead of straight on.
- Does unfreezing old rows let new folds form between old ones?
- Can cone angle be predicted from gain alone, from link counts before
  settling, and then measured? Same for where folds first appear.
- Why the tube at gain 0 leans near its top.

## Per-cell division (`grow.js`), run 001: edge turning

The kernel at the top of the repo replaces whole rows. Every cell has its own
credit. An edge cell reads how much the edge turns around it, measured in the
sheet from the corner angles of its triangles, and adds `c * turn * H` to its
credit. Every edge cell divides away from the body each generation; one whose
credit has reached 1 also divides along the edge. `c` is the only number.
There is no per-row gain any more: a cell cannot know a total for the body.

**Prediction.** Held before the run, written down after it, so weigh it
accordingly. In a smooth sheet the edge's total turning equals how fast its
length grows, so `c = 1` should hold whatever opening the body has, a flat
start should stay a plate, `c < 1` should decay to a tube and `c > 1` should
run away into folds.

**Result** (`runs/001-edge-turning/`, 30 generations, c = 0, 0.5, 0.8, 1, 1.1):

| c | body | slice |
| --- | --- | --- |
| 0 | narrow straight tube | two parallel walls |
| 0.5 | tube that widens slowly toward the top | walls diverging slightly |
| 0.8 | narrow tube for a few cells, then a wall that leans further out the higher it goes, ending in a near-level rim | a V whose arms curve outward |
| 1 | the same narrow base and opening wall, then a wide edge thrown into a few large folds | arms curving out to near horizontal |
| 1.1 | flat on the ground, edge in many small folds, a small raised bump at the centre | a straight horizontal line |

**The prediction was wrong about where flat is.** The plate is at about 1.1,
not 1. Reason, worked out after seeing the run: in a lattice of equal links a
row of outward divisions leaves a straight edge, and each along-edge division
adds one sixth of a turn to it. So next turning = (pi/3) * H * c * turning =
0.911 * c * turning, which is neutral at c = 1.098. The smooth-sheet argument
ignored that the lattice counts turning in sixths.

**Not predicted, not explained.** For c between 0.5 and 1 the body is not a
tube that stays a tube or a cone that stays a cone: its wall angle changes
with height. That is new; a fixed gain per row could only give a straight
cone. The recurrence above says turning should decay for c < 1.098. It does
for the first five or so generations and then grows again.

**What is suspect.**

- Links end about 6% off their set length in every body. The bending rule
  pulls cells toward the middle of their neighbours, which shrinks any curved
  surface, and the links never fully win.
- The plain tube shows 0.98 rad of edge turning where a tube of equal links
  has none. That residue feeds credit even at small c, and may be what
  re-opens the bodies between 0.5 and 1. Until it is removed the changing
  wall angle cannot be called a property of the rule.
- Feeding is equal for all edge cells, so division is still in step around
  the edge even though each cell decides for itself.

**Next.** Remove the strain so a tube reads zero turning, then rerun 001.
If the changing wall angle survives, it belongs to the rule.

## Run 002: run 001 again with the strain removed

**Change.** The bending rule no longer pulls a cell toward the middle of its
linked cells. A cell now moves only by how much its own bend differs from its
neighbours' bend, and links are brought to length last in each pass.

**Prediction, written before the run.** If the lattice recurrence from run
001 is right (next turning = 0.911 * c * turning) and the re-opening was the
strain residue, then:

- the plain tube reads zero edge turning and links end within 1% of length;
- for c below about 1.1 the turning dies away within a few generations, so a
  body opens only near its base and then its wall runs parallel: the reverse
  of run 001, where the wall opened more the higher it went;
- c = 1.1 is still flat;
- the opening wall of run 001 does not survive.

**Result** (`runs/002-strain-removed/`, 30 generations).

Same values as run 001 (c = 0, 0.5, 0.8, 1, 1.1), numbers only:

| c | cells | edge cells at end | edge turning | links off by |
| --- | --- | --- | --- | --- |
| 0, 0.5, 0.8, 1 | 187 | 6 | 0.00 | 0.2% |
| 1.1 | 766 | 43 | 1.02 | 2.0% |

Pictured, c = 0.8, 1.1, 1.3, 1.6, 2:

| c | body | slice |
| --- | --- | --- |
| 0.8 | plain narrow tube, identical to c = 0 | two parallel walls |
| 1.1 | a wider upright column, irregular, crumpled at the top | a tall narrow loop of wall |
| 1.3 | a wide V at the base, then a mass of folds | two arms rising from a point, each ending in folded wall |
| 1.6, 2 | a dome-shaped mass of tightly folded sheet | wall folded back on itself many times; little open space |

**Against the prediction.**

- Right: the tube reads zero turning and links are within 1%.
- Right: the opening wall of run 001 does not survive. *Run 001's main
  finding is retracted.* The wall that leaned further out with height was the
  strain residue feeding credit, not the rule.
- Wrong: bodies below the threshold do not open at the base and then run
  parallel. They never open at all. Every c below about 1.1 gives the same
  tube.
- Wrong: c = 1.1 is not flat.

**What the rule actually is.** A cliff. The start gives each edge cell one
sixth of a turn, worth 0.911 * c of credit. Below c = 1.098 that never
reaches 1, no cell divides along the edge, the new edge is straight, and
nothing ever changes. Above it every along-edge division adds turning, which
earns more credit, which adds more divisions: the edge grows without limit
and the sheet folds until it fills its own space. There is no value of c
that gives a cone, a cup or a plate. Dividing in proportion to turning feeds
on itself, so it can only die or run away.

**Consequence.** The cones and plates of the row-based work were stable only
because the gain was fixed from outside the body. A per-cell rule needs
something that does not feed on its own result.

**Still suspect.** Above the threshold links end 2% to 5% off length, so
those bodies have not finished settling, and the largest stop at the cell
cap rather than at 30 generations.

**Next, candidate.** Inherited marks. A few edge cells carry a mark; a
marked cell divides along the edge every p generations and only one of its
two daughters keeps the mark. Gain per generation is then (marked cells)/p,
constant, and decided by each cell alone. Prediction to test: this gives
back the tube, cone, plate and fold range, with wall angle set by the number
of marked cells and by p, and with the extra cells arriving at fixed places
on the edge rather than spread round it.

## Run 003: noise from the implementation

Not a growth rule. A check on the kernel itself.

**The test.** The start has six-fold symmetry, every cell follows the same
rule, and the kernel uses no randomness. So a body must keep six-fold
symmetry. Any departure is put there by the implementation.

**Suspected causes.** Settling moves cells one at a time, in storage order,
so each move sees its neighbours half-updated; and it stops after a fixed 30
passes whether or not the body is at rest.

**Prediction, written before the change.** With cells moved all at once
from the same state, and settling continued until nothing moves:

- every body is six-fold symmetric seen from above, folds included;
- links end within 1% of length up to c = 1.3;
- the irregular column at c = 1.1 becomes regular.

**Before** (`runs/003-implementation-noise/above-before.png`, c = 1.1, 1.2,
1.3, 24 generations, seen from above): no symmetry of any kind in any body.

**Change.** All cells now move together from the same state, in full
precision, and settling runs until no cell moves more than `rest` in a whole
pass, up to 400 passes.

**After** (`above-after.png`, same c, 16 generations). The prediction failed
on all three counts.

- The plain tube is exactly symmetric and at rest (links 0.25% off).
- At c = 1.1 the body is symmetric to eight decimal places for three
  generations, then loses it entirely in the fourth. From above the bodies
  are still irregular crumpled masses.
- Links end about 4% off at c = 1.1 to 1.3. Settling hits its 400-pass limit
  in almost every generation, so these bodies are never at rest.

**What the generation-by-generation trace shows** (c = 1.1):

| generation | edge cells | links off | distance from own copy turned a sixth |
| --- | --- | --- | --- |
| 1 | 12 | 0.05% | 7e-9 |
| 2 | 18 | 1.3% | 3e-8 |
| 3 | 18 | 6.5% | 4e-8 |
| 4 | 24 | 4.2% | 0.49 |
| 5 | 25 | 5.0% | 0.47 |

In generation 3 the body comes to rest with links 6.5% off: it has more edge
than it can hold, but while it is perfectly symmetric nothing pushes it out
of that state. In generation 4 it gives way. The number of along-edge
divisions in generation 4 is still six, so the rule is not what broke the
symmetry; the settling is.

**Reading.** Moving cells one at a time was a source of lopsidedness and is
gone. It was not the main one. The main one is that a sheet with too much
edge sits in a symmetric state that cannot last, and what decides how it
folds is rounding error. After that the folded body differs from cell to
cell, so the rule's own decisions differ too (generation 5 makes one
along-edge division, not six), and the irregularity compounds.

**So the noise has two parts.**

1. Fold pattern chosen by rounding. Nothing in the recipe decides it.
2. Bodies that are not at rest when the next generation reads them. The
   rule then responds to the solver's unfinished state.

**Not done.** Neither is fixed. Both are worst exactly where this rule
lives, in runaway folding.

## Run 004: holding a body to its own symmetry

A seeded lean to decide the fold was proposed after run 003 and rejected:
it would be noise added to the surface, and it would make every folded body
look alike. Nothing is to be added.

**Change.** The start and the rule are the same every sixth of a turn, so
the body they imply is too. After each settling pass, each set of six
matching cells is replaced by its average turned into place, and matching
edge cells hold the same credit. This removes rounding error. `symmetry: 0`
turns it off.

**Prediction, written before the run.**

- Every body is exactly six-fold symmetric from above, and stays so.
- Bodies above the threshold are no longer alike: fold count and fold depth
  differ visibly with c.
- Some bodies come to rest with links several percent off, because a
  symmetric sheet with too much edge may have no symmetric way to fold. If
  so, that is a property of the rule, not noise.

**Result** (`runs/004-held-symmetry/`, 16 generations, c = 1.1, 1.2, 1.3, 1.5).

| c | from above | from the side |
| --- | --- | --- |
| 1.1 | a rounded hexagon; the rim is turned inward, with six small notches | a cup: rounded base, wall rising to near vertical |
| 1.2 | six broad lobes round a small tight centre, each creased along its middle | lobes rise and curl over; open space between them |
| 1.3 | six lobes all swept the same way round, like vanes | lower, wider; lobes lean and overlap their neighbours |
| 1.5 | many small folds in six repeating sectors, crowded at the centre | a low mass of layered folds |

Along-edge divisions per generation differ clearly with c and are always
multiples of six: at 1.1 they come in sixes with gaps; at 1.5 they reach 96.

**Against the prediction.**

- Right: every body is six-fold symmetric (matching cells agree to seven
  decimal places) and stays so.
- Right: the bodies are no longer alike. Lobe count is fixed at six by the
  start, but lobe width, sweep and fold density change with c.
- Not shown: bodies do not come to rest. Links end 3.5% to 4.7% off and
  settling stops at its 400-pass limit in almost every generation. Whether
  the symmetric body has a resting state at all is still unknown.

**What surprised me.**

- The sweep at c = 1.3. The lobes all lean the same way round. Nothing in
  the rule has a handedness; my division does. A daughter is placed over the
  gap to the *next* edge cell, never the previous one. That is a twist I put
  in, and it should be removed or made a declared choice.
- c = 1.1 is a cup. It is the first body from this rule that has an inside
  and a rim and is not a tube or a folded mass.

**What broke.**

- The same recipe at c = 1.1 gives 649 cells in Node and 493 in the browser.
  At 1.2 and above the two agree exactly. At 1.1 each starting cell's credit
  is 1.002, a hair over the line, so the last digit of a rounding decides
  whether it divides. A recipe that close to a threshold is not reproducible
  across machines, which breaks "same recipe, same organism".
- Not at rest, as above.

## Sculpted references (`cheats/`): the first rule suspended, on request

Twelve shapes made by hand, to be studied later for which of their features
a growth rule can reach. None is grown. Each is built from a profile and a
petal outline chosen by eye, and they are named for the flowers they are
modelled on. The growth kernel does not use them and must not.

`cheats/shapes.js` builds them, `cheats/index.html` shows them whole, cut or
sliced, and `cheats/sheet.png` is all twelve.

They were chosen to differ in how the cup or bell is put together:

| built as | shapes |
| --- | --- |
| separate overlapping sheets in two rings of three | tulip, lily, fritillary, snowdrop (outer ring long, inner ring short and notched) |
| flat separate sheets round a fused ruffled tube | daffodil |
| one fused sheet with a lobed rim | foxglove (one side longer, one side bellied), bellflower (pointed lobes), bluebell (lobes rolled back), lily of the valley (mouth narrower than the body), angel's trumpet (pleated, lobes drawn to points) |
| one sheet rolled so its edges overlap | calla |
| one fused sheet closed at both ends, creased | lantern |

Features in them that no rule here has produced yet: a wall that opens,
runs parallel and opens again; a mouth narrower than the body; a rim that
rolls back without folding; one side of a mouth longer than the other;
sheets that overlap without crossing; a closed form.

## Sculpted references, second set (`cheats/fantastic.*`)

The flower set was judged a likely dead end: too botanical, too thin. A
second set was sculpted from picture samples of invented, bulbous forms. The
brief for it: more fantastic, more volume, not noisy, with substance and
deftness. Still sculpted, not grown, and still off limits to the kernel.

Eight solid shapes, each a hand-built distance function of a few bold parts,
meshed at one resolution (`cheats/fantastic.js`, viewer `fantastic.html`,
sheet `fantastic.png`):

| shape | how it is put together |
| --- | --- |
| plated dome | a core under ten thick plates laid in a spiral from the top, each standing off the core |
| crowned globe | a globe split into ten gores by slits that close at the poles, held by eight knobbed prongs |
| capped globe | a softly ribbed globe under a cap of seven pointed tongues, rings of spheres round the base |
| finger tuft | twenty-four fat tapering fingers from one mound, each turning upward |
| split pod | an egg-shaped shell cut by four slanting crescent openings over a smooth inner body, on three fins |
| tiered caps | five hollow caps of falling size on one stalk, each overhanging the next |
| scaled cup | a ball seated in three rings of thick scales, each ring wider open |
| horned gourd | two swellings joined at a collar, the lower ribbed, six horns curling in over the top |

What these have that the flower set did not: thickness everywhere; parts
that stand off one another and leave gaps; a body inside a body; repetition
round an axis at more than one count in the same form.

Known flaw: a faint beaded line along some sharp edges (plate rims on the
dome, slit edges on the pod). A small blend at the joins did not visibly
remove it. It comes from meshing a sharp crease on a grid.

## Assets (`assets/`)

First assets built in the sculpted, exaggerated register, following the
five-role scheme in `LANGUAGE.md`. Sculpted, not grown.

- `assets/kinds.js` defines kinds. A kind is a build plus the ways its
  specimens differ; each specimen draws its own numbers, so it is
  repeatable. Three kinds so far: pout bell, knuckle bundle, plated dome,
  five specimens each.
- Every specimen comes as separate parts sharing one origin: body, base,
  rooting, flourish. No kind has a moving part yet.
- Flourishes are placed by a rule: low on the body and base, in sheltered
  spots, never out in the open and never underneath.
- `assets.html` shows one kind at a time and can colour parts by role.
- `node assets/make.js` writes dense masters as OBJ, one file per role, to
  `assets/out/` (not kept in git). One specimen is about 190k triangles and
  12 MB. A low-poly pass is expected later.

Open: flourishes are still ragged at the viewer's density; specimens of a
kind may differ too little; nothing sags or gives way to its neighbour.

**Plated dome withdrawn, replaced by tongue dome.** The plated dome (a ball
under flat round discs) was called a regression: it lost the grit. The
concept was kept and rebuilt as fleshy tongues with rolled edges and cords
on a heavier, veined body, topped with capped fingers of the same family as
the knuckle bundle. The rule it broke is written in `LANGUAGE.md` under
"Held rigid: the grit". `assets/kinds.png` still shows the withdrawn
version; `assets/tongue-dome.png` shows the replacement.

**Clenched bulb, then burst bulb.** A fourth kind went through three
passes: lobes pulled apart (read as a ribbed onion), one skin with creases
(seams too discrete), then a thick sheet with drawn tears and a swelling
body behind them, after the source of the grit was named (`LANGUAGE.md`,
"Where the grit comes from"). The burst bulb still falls short: its tears
read as collars, sheet and bulge are not different in thickness, and the
bulges are tidy. `assets/burst-bulb.png`.

## A material, not a form (`tear.js`, `tear.html`, `runs/005-tear/`)

Asked: can a tear be found instead of drawn? Then the aim was restated:
this is fictional material design. A material does not have to be real. It
has to do what the style needs, past what a real stuff would do, and then be
boiled down to something that can be applied to any form.

Prediction, written before the first run: a stiff sheet round a soft
membrane, inflated, with links that snap past a strain limit, would tear at
its weak places and the membrane would come out through the tears.

**First two builds: wrong.** Two skins, the inside pushed outward the same
amount everywhere, then the same with a held volume. Both gave a shell
cracking into plates that float on a swelling ball
(`first-shell-cracks.png`). Nothing came out, because nothing held the
sheet back: once cracked, the plates rode outward with what was under them.

**Third build: one skin, two states.** Covered skin is thick, clenches back
toward the shape it started with, and its links rip when stretched past a
limit. Bare skin is what is left where a link ripped: it grows wherever it
is stretched, its cells dividing to keep up, it pulls itself round, it
hangs, and it rides over covered skin it meets. The inside holds a growing
volume and presses on every cell alike. The only thing put in is where the
cover is weak: a few faint streaks.

What it does (`stages.png`): the cover stays whole and keeps its shape, a
slit opens along each weak streak, and bare skin comes out through the slit
as a stack of lobes.

One trait varied at a time, same body, same view, step 90:

- `strength.png` Low: long slits, many lobes. High: nothing rips.
- `clench.png` Low: the cover gives, the slit stands open and nothing is
  forced out. Middle: a pad filling the slit. Higher: a large round mass on
  a slit it hides. Higher still: nothing rips. The useful band is narrow.
- `expanse.png` (how fast bare skin grows) Low: the cover rips further and
  a low wide pad fills a wide hole. High: a small slit carrying a large
  lobed mass. This one trait sets who wins.
- `tension.png` None: a froth of small bubbles. A little: a few large
  smooth lobes. More: the bare skin stays down in the slit. Most: an open
  slit and no bulge.
- `thick.png` Thin: the bulge sits on a smooth surface. Thick: the torn
  edge stands up as ragged shards.
- `sag.png` Almost no difference across its whole range.

Surprised by: the lobes. Nothing asks for them. A long narrow slit lets
bare skin out at several places along it and the swellings crowd each other
into a stack.

Broke, or not there yet:

- The torn edge follows the cells in zigzags, and when the cover is drawn
  thick it shows as shards. There is no rolled lip.
- The bulges are taut bubbles. They do not lie on the cover with any
  weight; hanging barely registers against the push from inside.
- The cover is not changed by what comes out of it. The slit does not gape
  into a lens and the cover does not fold or double under the bulge.
- Bare skin runs away. Past about step 130 it has divided to several times
  the starting cell count and reaches the ceiling set for it.
- At strength 0.1 a stray strip of cover hangs below one slit.
- Slow: about 6 seconds to step 90 at 10,242 cells.
- Only ever run on a ball.

Open: what the traits are that the style needs (a first list is in
`LANGUAGE.md`), and what form the boiled-down version takes.

**Corrected: the cover was a billiard ball.** Said of the third build: it is
an elastic body in a thick elastic sheet, both elastic, the inner more so,
and the sheet deforms when it tears. The third build's cover was pulled
back to the positions it started at, so it could rip but never give. That
rule (clench) is removed. Four further builds of `tear.js`, same day:

1. Stretch and bend only (`elastic-1-cracks-no-spill.png`). The cover
   swells, then cracks in long straight branching lines that follow the
   cells. Nothing comes out. Measured why: the inside's push came to 0.0001
   a pass. In this kind of solver a stretched sheet pulls along its surface
   and hardly at all inward, so wrapping something tightly does not
   pressurise it. The clench had been hiding that.
2. Push made a trait, squeeze: the tighter the sheet, the harder the body
   comes out where bare. Contacts made mutual: what lies on the cover
   presses it in, what squeezes past a torn edge drags it
   (`elastic-2-balloons.png`). The cover now deforms: it shrinks as the body
   leaves, and slits are forced into round mouths with a frilled edge. But
   the body comes out as taut balloons larger than what is left, and the
   same picture comes back across drag, squeeze, sag and sheet stiffness.
3. Bulk: the body drawn back in proportion to how far out it has come, as a
   solid would be (`elastic-3-mound-then-destroyed.png`). For a while the
   body sits as a low mound filling an oval mouth, the first frame that is
   not a bubble. Then the whole sheet tears off.
4. The inside made to swell to a set size and settle. It still tears the
   whole sheet off, at every size tried. So the runaway is not over-filling.
   Not understood. `tear.js` is left in this state, with its viewer set to
   the frame before it goes.

Retracted from the entry above: "the cover stays whole and keeps its
shape" was the fault, not a finding.

What this run of builds shows about the tool, not the material: each fix
was a rule added by hand to stand in for something a real solver for
elastic solids does by itself (pressure from a tight wrap, a body with
bulk, contact that pushes both ways, tears that do not follow the cells).

## The same question in a material-point solver (`sim/`)

Asked whether there are libraries that solve this. There are. Tried here:
Taichi 1.7.4 and Warp 1.19 both install with pip under Python 3.13 on this
machine (4 cores, no graphics card needed).

`sim/burst.py` is the burst in Taichi's material-point method: about 137,000
particles in a ball, the outer layer stiffer (the sheet), the inner softer
(the body). Both are elastic solids. The body's size at ease grows. A sheet
particle stretched past its limit fails and from then on only resists being
squashed. Weak streaks as before. `sim/skin.py` turns particles into two
surfaces. It needs Python with taichi, numpy, scipy and scikit-image; this
is the first thing in the repository that is not plain JavaScript.

**First full run** (`runs/006-material-point/first-run.png`; body 120,
sheet 900, limit 0.3, swell 1.3, 6000 steps, about 6.5 minutes). Left to
right: step 3000, the end, the end from behind, the end from above.

What it does: nothing fails until the body has swollen about 20%, then
rips open along the weak streaks and run on past them, top to ground, and
join over the top. The sheet ends as thick separate slabs lying on the
body, with the body showing in the channels between. 8,215 of 56,012 sheet
particles failed.

What is there that the hand-made builds never had: the slabs have real
thickness and rounded edges; the edges follow no grid; the sheet is
visibly deformed, its slabs curved and lifting at the rims; at step 3000
one rip is still a slit, pinched at the middle with the sheet puckered
round it.

What is not there: nothing spills. The body sits lower than the slabs. Once
the sheet has split all the way round there is nothing left holding the
body in, so it has no reason to come out. Rips would have to stop for a
spill to happen.

Not from the material: the surfaces are made by blurring particle counts,
which rounds everything by about a cell and a half and would hide a sharp
edge if there were one.

**Second run: nothing ripped** (body 60, sheet 1500, limit 0.7, weak 0.88,
swell 1.35, 8000 steps, about 10 minutes). Meant to make rips stop short so
the body would have to squeeze out. The sheet was strong enough to hold the
body in entirely: no particle failed. No picture kept; it is a ball. So
between this and the first run there is a band where rips start and stop,
and it has not been found. Each try costs 6 to 10 minutes.

## Wood (`wood.js`, `wood.html`, `runs/007-wood/`)

A second material, given by pictures of old, winding, bundled trunks and a
sheet of their loose pieces. Leaves set aside. Sculpted, not grown.

What was read off the pictures, as geometry: a trunk is a bundle of strands
winding round a shared line; each strand is a flattened ribbon with a crest
on its outer face and grooves along its length; strands part and rejoin,
leaving almond-shaped hollows; every limb ends in a point; at the ground
the same strands splay and lie flat.

The rule built from that: **every tip is the far end of a strand that
began as a root.** A piece of wood is a fixed number of strands. Where they
share a path they lie round it and wind round it. A fork is the bundle
parting in two, each part taking some of the strands. A strand left alone
runs out to a point. Girth is never set: it is how many strands are
passing. Strands give way to each other where they would overlap.

Traits: strands, girth, uneven (strands differ in girth), twist (winding of
strands round the path), curl and sway (bending of the path itself, one way
or one way then the other), spread (how far a fork opens), gap (how far
strands stand apart mid-stretch), flat, ridge, grain (the ribbon's
section), taper, roots, lift.

- `first-try-seeds.png` The rule worked first time as structure, and read
  as twisted rope: equal strands, even winding, straight trunks.
- `seeds-and-gap.png`, `strands-and-curl.png`, `close.png` After: strands
  of uneven girth, paths that bend, a bolder ribbon section.
- Gap is the trait that changes most. Low, a solid fluted trunk. High, an
  open cage of ribbons that can be seen through.
- Strand count sets the whole character without any other change: two
  strands make a forked whip, fourteen a heavy trunk with many limbs.

Surprised by: how much comes from the one rule. Forks, taper, the heavier
base and the thin top were none of them written; they follow from strands
leaving.

Broke, or not there yet:

- Tips are long thin whips. The pictures' limbs stay heavy much further
  out and end in short hooks.
- A crease shows where a root meets the trunk, and forks pinch.
- Strands pass through each other in tight places; giving way is only
  eight light passes.
- The ribbon section is the same along a strand's whole length. Nothing
  splits, flakes or breaks off, and there are no separate loose pieces.
- Surfaces are smooth between crest and grooves. No bark.
- Lone strands bend one way then the other like the rest, so nothing
  loops.

**Marks, first way: stamped** (`marks-stamped.png`,
`marks-stamped-close.png`, `snapped-end-close.png`). After being told the
surface was too clean, with a drawing of three things: a strand that does
not follow a bend and runs straight on, the same ending in splinters, and a
branch that failed leaving a stub and a notch. And in words: springy and
brittle at once; splinters and notches; parts resist a bend and growth may
overshoot; branches that fail; twigs eaten into hollows; bark fresh, old,
yielding, bladdering.

Built: a stretch can fail and be left as a stub; a strand on the outside of
a turn can run straight on and snap into slivers; and, on the finished
surface, bark plates, hollows with swollen rims, and notches.

The stub and the snap are made during the build and change what follows.
The bark, hollows and notches are not: they were placed at random on a
finished form, and nothing in the tree has an age. Called an anachronism,
rightly. It shows: the marks sit on the wood like damage to a carving.
This commit keeps that version as a record.

**Marks, second way: from age** (`age-and-seeds.png`,
`age-45-and-120-close.png`). The stamped marks are withdrawn. Nothing is put
on the finished thing now; it is shown at a number of years and everything
on its surface follows from that.

- A strand's tip moves outward year by year. What it has not reached is not
  there.
- A point on a strand is as thick as it is old. The taper formula is gone:
  the base is heavy because it is old, a tip fine because it is new.
- Bark is laid young, thin and whole, and cannot keep up with the wood
  thickening under it. It splits along the grain, and the furrows are
  widest where the wood is oldest. The grooves of the first version and the
  bark of the second are now one thing. Old bark is thicker, cracks across
  the grain at places fixed from the start, each opening in its own year,
  and lifts toward a crack.
- A strand can die: its stretch fails young, it refuses a turn and snaps,
  or it dies late. It then stops thickening while its neighbours go on, so
  it is left as a thin sunken strip the whole way down. It sheds its bark
  and its furrows wear deeper. Its dead end is a crown of slivers that
  wears back year by year and in the end is gone, leaving an open hollow.

What the age row shows: at 6 years a tuft of fine whole ribbons; at 18 a
winding sapling; at 40 a tree, bark split, some ends broken; at 80 and 150
heavy, plated, furrowed, darker where bark has gone.

Fixed on the way: thickening had no limit, so old trees bloated into slabs
(it now slows with age); living tips and root ends were as thick as their
years, so they ended like cut pipe (a living end is always new wood); more
than half the strands died (lowered).

Broke, or not there yet:

- Close up, old bark is coarse. A lifting plate is a few large facets and a
  crack is a step one ring wide, because marks along a strand can be no
  finer than its rings.
- Dead strips are hard to pick out. They are sunken and bare but the same
  colour as everything else.
- Hollows have not been seen. They should appear where a dead end has worn
  away completely; none has been found in a picture yet.
- A dead thing changes nothing after it. Living strands do not roll over a
  dead strip's edges, nothing regrows from behind a break, and a tree that
  loses a limb grows on exactly as it would have.
- Paths are still laid out whole and then revealed by age. A strand's path
  at year 30 does not depend on what happened at year 10.

**Wood as a tree: withdrawn.** "Yeah this isn't it." Then: "the tree itself
is less important, it could grow in any direction any shape, it just needs
something that tests the twists, the turns and the winding."

What went wrong, as read here: a tree was built where a material was asked
for. Years, bark and dying strands are botany, which this project ruled out
at the start. The results were thin and fiddly, against the rule held rigid
in `LANGUAGE.md`. And a section swept along a line can only make
extrusions. `wood.js` and `wood.html` stay as a record of that.

Picked up on sketchbook page 4 (`sketch/page4.js`, `sketchbook4.html`,
`sketch/page4.png`), back in the heavy clay of the earlier pages: wood as
two to four fat crested planks laid round a line, on four plain test
pieces, one each for a twist, a turn, a winding, and all three. On the turn
the plank on the outside does not take it, runs straight on and snaps, as
in the drawing given earlier. Not yet judged by anyone but me.

**Page 4 called a McFlurry**: "the stuff you squeeze through the mould so
to speak, is buttery smooth." True of it and of the tree before it: both
are a section pushed along a line, with the joins smoothed.

Page 5 (`sketch/page5.js`, `sketchbook5.html`) drops sweeping and blending.
A piece is a heap of shards laid along the grain. Each shard has two flat
faces meeting at a ridge, starts somewhere and ends somewhere in a point,
and is too stiff for the line it follows, so its far end stands off on the
outside of a bend or a twist. Wide shards give the bulk, narrow ones lie on
them. Joined hard, no blending.

- `page5-first-too-stiff.png` Long shards as stiff as short ones: over a
  whole bend they fly off, and with sawn-off ends the tops look like a
  dropped stack of offcuts.
- `page5.png` Standing off capped at about half a girth, every end a point.
  The gesture holds and the surface is long flat faces, steps and splits.

Not there: shard edges are jagged at the grid's size; the faces all run
long and parallel, like stacked boards; no hollows or knots.

Page 5 called much better. Asked for next, with a drawing of straight
jointed bands beside the same bands bowing between their joints: let bands
sag and contract, "but only very subtly to imply elasticity and wear and
tear."

Added: between its ends each shard draws in or spreads (up to about 14% of
its width), drifts to one side (up to about 16% of its width) and sinks a
little, once along a short shard and more than once along a long one, never
the same twice. Its ends stay where they were. `sketch/page5.png`,
`sketch/page5-close.png`.

Also meshed finer (0.0085 from 0.012), which takes the saw teeth off most
shard edges; faint flats remain across wide faces where a shard's line is
made of straight steps.

The give called barely visible, with a correction: wood has no
cross-segments that can be seen at all. Bands sag and contract, "but
that's the only sign of their existence."

Two kinds of visible cross-segment were in the page and are removed:

- Faint flats, then fine ribbing, across every face. Cause: a point's
  place along a shard was found in straight steps while the shard's facing
  turned smoothly, and the mismatch repeated at every step. Making the
  steps three times finer only made the ribs finer. Fixed by settling on
  the place where the way to the point is square to the shard's own
  direction there, with a fallback for the insides of tight bends, where
  that search can wander and leave crumbs in the air.
- Square starts. Each narrow shard ended in a point but began with a face
  cut across the grain. Both ends are points now.

The give itself now works over long stretches (once along a short shard,
twice along one that runs the whole piece) and is about twice as strong:
width by up to 30%, drift by up to 32% of width, thickness by up to 28%.
`sketch/page5.png`, `sketch/page5-close.png`.

Not there: thin tips are still jagged at the mesh's size; no hollows or
knots.

Called better. Asked for next, before knots, with a traced picture: the
spines and ridges of the strands should wiggle. Red was the smooth trace,
green the intent: a line that mostly follows, with small jogs to one side
at uneven intervals.

Added: along each shard two lines wander. One moves the whole shard side
to side (up to 16% of its width), so both edges go with it; the other
moves its ridge across it (up to 30% of its width). Each holds for a
stretch, leans a little, then jogs over a short length and holds again.
Stretches are of uneven length. Not a wave and not grain-fine: a few jogs
along a shard.

- `sketch/page5-jogs-too-abrupt.png` First try, stretches the same length
  on every shard. On the widest bands a jog was then steeper than it was
  long and showed as a ledge across the grain, the thing ruled out in the
  entry above.
- `sketch/page5.png`, `sketch/page5-close.png` Stretch length tied to the
  shard's width (0.8 to 2.7 widths), so a jog is always a slant along the
  grain. Tried longer first (1.3 to 4.5 widths): wide bands went nearly
  smooth again.

Not there: thin tips still jagged at the mesh's size; no hollows or knots.

Knots and hollows put off: "one step ahead of what needs to be done."
Asked for first: "a secondary layer of bands around the branch. It's not
necessarily bark, still core wood, but the outer layer."

Added, as read here: four broad thin bands of the same shards lying over
everything else. They do not close round the piece. The inner wood shows
in the gaps between them, at the foot where every second band starts above
the ground, and past where each one ends. They go round 0.3 of a turn more
than the inner wood over the length of a piece, so the two grains cross at
a slight angle. They have the same give and the same wandering edges.
`sketch/page5.png`, `sketch/page5-close.png`; the state before is kept as
`sketch/page5-before-outer-layer.png`.

Broke on the way: stray bits in the air beside the winding piece. An outer
band on the inside of a tight bend has a line that folds back on itself,
and a shard's shape was unbounded past such a fold. Now bounded, and lines
are kept fair.

What it looks like: there are plainly two layers now, with depth between
them. But in places, most on the twist and at the foot of the turn, the
outer bands read as cloth wound round the piece, not wood: they are broad,
thin, nearly featureless on their faces, and lie too obediently. One band
on the twist ends in a blunt corner.

Slower: each piece now takes 20 to 35 seconds to mesh.

**Outer layer withdrawn.** "It's an exact layer. That's not what I meant, I
meant partial, patches, strands running across." Given with a picture, and:
"cables that are immersed in the core wood but also crudely applied. It's
not a perfect fit, it's nature." Kept as
`sketch/page5-exact-layer-withdrawn.png`.

Replaced by cables: five thick round strands thrown across the shards. Each
runs 35 to 75% of a piece and goes round at its own rate, with or against
the grain (half a turn to a turn and a half more or less than the wood over
a whole piece), so it crosses what is under it. Its section is the shape
two overlapping circles share, which leaves a spine along the top. None is
fitted: its depth wanders between half buried and barely touching, and it
dives into the wood at both ends. Cables are the one thing allowed to blend
into what they lie on; shards are still joined hard.
`sketch/page5.png`, `sketch/page5-close.png`.

First try was timid: thin and nearly all buried, they read as veins under a
skin. Second: thicker (about a quarter to a third of the girth) and centred
at the surface instead of under it.

Not there: the cables are smooth all over, and next to the shards that
reads as a softer stuff laid on, close to what was called squeezed before;
the spine hardly shows; no place yet where one cable visibly crosses
another; a ragged pit at the foot of the twist where a cable dives in.

**Cables withdrawn.** Better, but smooth, as feared. "The layer needs to be
its own thing, immersing it in the core wood doesn't mean it has to be
smooth along with it, it also doesn't mean it has to be sunk into the wood
at all times." And: treat it as a bark, but not a bark texture: "a more
rigid but sporadic outer shell of the same material." Kept as
`sketch/page5-cables-withdrawn.png`.

Replaced by a shell: thin plates of the same flat-faced shards, in five
patches a piece and nowhere else. A patch is two or three plates side by
side, like one sheet split along the grain. The one new rule is rigidity:
a plate is fixed at its middle and hardly bends or twists from there. So
it fits only at that place. Where the piece curves away its ends lift
clear and leave a gap beneath; where the piece curves toward it they bite
in. Nothing says which. Plates are joined hard like everything else, and
the blending the cables had is gone.

- `sketch/page5-shell-too-rigid.png` Allowed to stand a whole girth off,
  the plates are blades stuck on at angles.
- `sketch/page5.png`, `sketch/page5-close.png` Held to a third of a girth
  and made shorter. They sit as a broken shell, lifting at the ends.

Not there: every plate has the same outline, long and pointed at both
ends, so a patch reads as scales or stacked blades; plates are bare on
their faces; on the outside of the turn they pile up; the foot of the
winding piece has a clump of them.

**The shell approved**: "Gorgeous. I'm happy with this." That state is kept
as `sketch/page5-shell-approved.png`. Asked for next: "cracks across its
lengths following the curves, but sporadic, even more sporadic than the
casing."

Added: a crack is a narrow split down from a band's face, running with the
grain along half to four fifths of the band. It keeps to the band's curve
but has its own wandering line, is widest and deepest at its middle and
closes at both ends. On a thin plate it goes right through. Three a piece:
one on a band of the inner wood, two on plates of the shell.
`sketch/page5.png`, `sketch/page5-cracks-from-behind.png`.

Tries: by chance per band, the count ran from one to seven a piece, and the
cracks were short and wide, like slots. Fixed at three and made longer and
narrower, they fell below what the mesh holds and came out as dotted
lines. Widened again to about three cells at the mouth.

Not there: with three a piece most land out of sight from any one side;
from the front of the page as it opens, hardly one shows. Crack ends are
still dotted where they close. No crack crosses from one band to the next.

**Cracks withdrawn**: "more like a laser etching into plastic." The word
wanted is splits, coarse splits. Kept as `sketch/page5-cracks-withdrawn.png`.

And on the shell: its atom, an elongated diamond, is sufficient, but can be
recognised once it is repeated, "and the art magic becomes undone." Three
tricks given for hiding it, all taken:

- The back of a plate dips into the core wood deep enough that its end
  cannot be seen.
- The front has more than one ending: a point, a blunt end, or a step (an
  L, one side ending short of the other).
- Direction. Which end is sunk (the back) and which lies on top (the
  front) is what gives a plate direction, and the first shell had none:
  each plate was fixed at its middle, so both ends did the same thing.
  About nine in ten now point forward, back toward the foot of the piece
  and front toward its tip; the rest are reversed.

Also changed in the shell: a patch is one to three plates of unlike length
and width, set off from each other along the piece. Plates thin toward the
front, and a blunt front is always cut on the slant.

Splits: a band parts along the grain, with a ragged gap between the two
sides and one side lifted. On a plate the split opens from the front end
and closes inward, so the front forks. On a band of the inner wood it gapes
in the middle. Three a piece as before.
`sketch/page5.png`, `sketch/page5-close.png`.

On the way: with blunt and stepped fronts at full thickness the plates
read as sawn planks. Thinner, tapering, and slant-cut is better.

Not there: the foot of the twist is a jumble of plates; a blunt or stepped
front still has a little of the plank about it where it is seen square on;
the inner band's split is deep and dark, more a trench than a split.

The last state called great, with one thing disliked: two plates passing
through each other. A pet peeve, argued: stacking assets through each
other is how most games are built now, but where the join shows, both
assets show, "and the tapestry unwinds." Since this is built by rule, a
rule can prevent it.

It is also this project's own rule, unkept until now: bodies give way to
each other. Each plate was laid without knowing of any other.

Now: a plate is laid only where it is clear of every plate laid before it,
with a little room to spare. Where it would run into one, it is cut back
to its longest clear stretch and made again over that, back sunk and front
raised as before. If too little is left it is not laid. One plate may
still lie over another's sunk back, with room between.

Measured, as the share of plate volume that lies inside two plates at
once: before 6.1, 5.5, 5.0 and 4.9% on the four pieces; now 0.0 on all
four. Of about a dozen plates tried on a piece, three to seven go down
whole, three to five are cut back, two to four are not laid. Looked at as
well as measured: no crossing found in the views taken.

Not covered: plates and the inner wood. A plate's back goes into the inner
wood on purpose, and an inner shard that stands off can still come up
through a plate. Only plate against plate is prevented.

Cost: a plate cut back is short, and its rise from sunk to raised happens
over that short length, so some stand up steeply like flakes, most at the
foot of the twist.

**Knots and notches: attempt stopped, not kept.** Begun (eyes where the
grain parts round a snapped stub or a hollow; rare notches in an edge) and
stopped before it was shown, because the attempt lies elsewhere. Page 5 is
back to the state above. One part is reused below: bands going round an
opening. Put aside for later: the twist piece is ugly.

## Intrusions (`sketch/page6.js`, `sketchbook6.html`)

Given: the wood now has to answer other things. Intrusions are what hollows
really are, and there are two kinds. Benevolent: an orb of life the tree
feeds or protects; the tree is generous and makes ample space for it.
Malevolent: tumours, boils, fruiting bodies, packed tightly in the wood and
bursting out; the tree yields no more than it must, fights, and is losing.
The difference is told by room. Benevolent first. "The orb of life is a
simple orb, then it has a sphere of extra space around it, and then the
tree grows around it. But it does happen within the trunk itself, the trunk
does not curve around it (which is a different feature that comes later)."

Built into page 5's wood as an option, so the material is unchanged:

- The orb is a plain ball on the piece's own line. The line does not bend.
- Round it is a ball of room, kept clear of all wood.
- The wood swells: every band passing the orb is carried outward far
  enough to clear the room with some wood to spare, and back in beyond it.
- The wood opens: on one side the bands part and go round, leaving a
  window on the orb. Bands shift aside and narrow a little; none is cut.
- The rigid shell stays off the swelling.

Page 6 has it in three places (low in a turn, in a winding, at the foot of
a loop) with room 0.6 of the orb's radius, and the first again with room
0.15. `sketch/page6.png`; `sketch/page6-cut-and-behind.png` shows three cut
in half and one from behind. In the viewer the orb is lit from within and
lights the wood near it; that is the viewer's doing, not the asset's.

What it does: the piece swells into a bulb about twice its girth, the grain
parts into an almond-shaped window following the twist, and the orb sits
inside with clear space all round. Cut in half, the room is a clean ring
round the orb. With little room the bulb is smaller and the ring thin.

Broke, or not there yet:

- From behind the bulb is closed and smooth, like an onion. One window
  only, and it shows about half the orb.
- The bands over the bulb are the same few broad ones stretched round it,
  so the bulb is the barest part of the piece. No shell on it either.
- Under the orb the piece is hollow down to the ground: the bands were
  carried out and nothing fills the middle. Seen only when cut.
- The orb touches nothing. It floats in its room.

## Stepping back: strands with an inside (`strands.js`, `runs/008-strands-round-a-ball/`)

The orb exposed the build under page 5. Its bands do not know about each
other or about anything else, and the piece has no inside: the core "was
just a massive abstract thing", and a foreign body put into it showed that
by fitting awkwardly. Said in reply: with an inner world, the inner world
would make space by itself, "AND add the flair of cables and shards that
drift around the foreign body because not everything needs to give."

Kept from page 5: its surface rules, the test pieces, material apart from
form. Taken back from the withdrawn tree: strands that run unbroken from
end to end, girth being how many pass.

Tried small first, with no surface at all. A bundle of round strands fills
a straight post. Each strand is a line of points that is pulled taut,
resists bending (more if thick), and gives way to every other strand. A
ball sits on the post's line. Each strand either gives the ball its room or
does not; one that does not still may not pass through the ball itself.

Prediction, written before the first run:

1. The bundle swells round the ball by a budget, with no swelling rule:
   strands that filled the section must go round, so the bulb's radius is
   about sqrt(room radius^2 + bundle radius^2).
2. Windows open by themselves once the room is big enough that the
   strands, side by side, no longer reach round it: when the way round at
   the ball's widest exceeds the sum of the strands' widths. Little room:
   closed. Ample room: open.
3. Strands that do not give end up lying on the ball inside the room, and
   are seen crossing the windows.
4. No strand ends inside another or inside the ball.

Expected to disappoint: strands spread evenly, so windows will be many
thin slits of equal width, not a few generous openings.

Run, 24 strands, a straight post, ball of radius 0.17 a little below the
middle. Drawn as slices only (`runs/008-strands-round-a-ball/draw.js`): seen
from the front, cut lengthwise, cut across at the ball's widest. Pale
strands give the ball its room; brown ones do not.

- `room.png` No ball, then room 0.15, 0.6, 1.2 and 2 times the ball's
  radius, three strands in four giving.
- `giving.png` Room 1.2; all, three in four, half, one in four, none give.
- `seeds.png` Room 1.2, three in four giving, five seeds.

Against the predictions:

1. Swelling by budget: holds for little room, runs over for ample. Bulb
   0.45 against 0.44 at room 0.15; 0.51 against 0.48 at 0.6; 0.60 against
   0.55 at 1.2; 0.73 against 0.64 at 2. Across seeds at room 1.2, from 3%
   under to 15% over. The budget assumes strands packed solid round the
   room; with ample room they are one loose ring with gaps, some riding on
   others.
2. A size of room at which windows open: wrong. There is no threshold.
   Open share of the way round rises steadily: 2%, 11%, 16%, 26%. Strands
   do not line up side by side until they run out; they bunch, leaving gaps
   long before the sum of their widths is used up.
3. Strands that do not give lie on the ball inside the room: yes, plainly
   in every cut. At room 2 one is seen through a window, crossing behind
   it.
4. No strand inside another or the ball: holds (worst overlap under 5% of
   two radii, no point in the ball) in every run but one. At room 2 one
   pair overlaps by 37%. Not looked into.

Expected to disappoint and did not: the windows are not even slits. The
slow turn of the bundle bunches strands as they go round, and the openings
come out few and unequal.

Not predicted: the share of strands that give is by itself a dial from one
kind of intrusion to the other. All give: a wide loose cage standing off
the ball. None gives: the same strands packed tight on the ball, a small
hard swelling, nothing open. That is the difference described for
benevolent and malevolent, from one number. (A malevolent thing should
also push, and the wood should fail; none of that is here.)

Limits: a straight post only. No surface, so nothing here says how the
shards and shell of page 5 go on. Windows are rarely open toward any one
side; from the front the ball shows in two of five seeds. Strands neither
split nor snap. About 9 seconds a run.

**The ball off-centre.** The three lesser amounts of room were called
largely redundant from outside, since what differs is inside. Asked for
instead: the ball off the post's line, "a big variable in the appearance."

Prediction, before running: a strand goes round the ball on whichever side
it started. Off-centre, fewer strands start on the ball's outer side, so
that side is covered thinly and opens first, and the bulge is one-sided.
Once the ball's middle is at the edge of the bundle, almost no strand
starts outside it: the ball will sit bare in a notch in the bundle's side,
pressed against it and held by nothing. Nothing in these rules makes a
strand reach round to hold something.

Run: the ball moved off the post's line toward the right, in girths (0 is
the middle, 1 puts the ball's middle about at the bundle's edge). A second
view from outside was added to the drawing, from the right, facing the
ball. Three strands in four give.

- `off-centre-room-0.6.png`, `off-centre-room-1.2.png` Off 0, 0.35, 0.7, 1
  and 1.35, at two amounts of room.
- `off-centre-fine-steps.png` Off 0.3 to 0.7 in steps of 0.1, room 0.6.

The prediction held. Widest single opening on the ball, room 0.6: 10
degrees at the middle, 12 at 0.3, 22 at 0.4, 42 at 0.5, 79 at 0.6, 104 at
0.7, 199 at 1, 240 at 1.35. From 0.4 on it faces straight outward, within
20 degrees.

By eye there are four states, not a smooth change:

- Middle: a cage. Swollen all round, small openings wherever they fall.
- 0.3 to 0.5: a cage with a face. One-sided bulge, a single opening toward
  the outside, two or three strands still crossing the ball's outer side.
- 0.6 to 0.7: a niche. No strand passes outside the ball. It sits bare in
  a hollow of the bundle's side, strands parting above it and closing
  below.
- 1 and beyond: pressed against the side. The bundle dents to let it in
  and carries on; the ball hangs outside with nothing round it.

More room makes the dent and the bulge larger but does not change which
state a position gives.

So position does what room did not: it sets how much of the ball shows and
which way it faces. And it shows the rule that is missing. Past about 0.6
the wood yields to the ball but does not hold it. For the wood to keep an
off-centre thing, some strands would have to go round its outer side on
purpose.

Also seen: at off 1.35, room 0.6, one pair of strands overlaps by 31%, the
second such case. Both are at an extreme setting.

## Trees (`trees.js`, `sketch/page7.js`, `sketchbook7.html`)

"Let's build some trees." Built on the strand model, not on page 5's
guide-line build.

Structure (`trees.js`): a tree is 12 to 14 fat strands and nothing else.
Each begins as a root on the ground, goes up the trunk with the rest,
leaves with some of them along a limb or carries on to the top, and ends
in a point. The trunk's and limbs' lines are given; where each strand lies
is settled: taut, stiff, kept to its bundle's line, giving way to every
other strand, to the ground, and to an orb with its room. A limb takes its
strands from the side of the bundle it leaves on. Each strand's outward
facing is away from the middle of the wood round it.

Surface (`sketch/page7.js`): page 5's shard, one to a strand, with its
flat faces, wandering ridge and give in width. Page 5's shard was changed
in one way to allow it: its depth below its line may vary along it.

Four trees: one limb; a loop with a limb; one holding an orb 0.45 girths
off-centre, with a limb; one forked low twice. `sketch/page7.png`,
`sketch/page7-close.png` (the last panel is the orb tree cut in half).

What it does: roots splay and taper, trunks read as bundles, limbs leave
as part of the bundle and not as something stuck on, the loop passes
itself without touching, and the orb sits in a cradle with strands going
round its outer side and a window on it. About 2 seconds to settle and 9
to mesh a tree.

Broke, or not there yet:

- Too smooth. One long unbroken band to a strand, tapering evenly to a
  point, reads as tentacles. Of page 5's surface only the first layer is
  here: no narrow shards lying on the bands, no shell, no splits, no
  stiffness standing a piece off its line.
- Roots are an even star: all much the same length, all flat, all pointed.
- Every limb and top ends in the same long spike.
- Strands still overlap in places: worst 25 to 30% of two radii on three
  trees, 51% on the orb tree, where 102 of 1973 touching pairs overlap by
  more than 15%. The surface hides it, since shards are joined hard.
- Ragged crumbs under the orb, where thin strand ends meet inside the
  room.
- Cut in half, the inside is strands with gaps between them, not solid.

**The casing does not fix the body.** The first trees were called
questionable. Slivers, snapped ends, the rigid shell and splits were then
laid on the strands (`sketch/page7-with-casing.png`), and judged: "I don't
believe the outer casing solves the issues with the initial build."
Agreed on looking: the same thin spikes, starfish roots and ring of tubes
are under it. The casing code stays in page 7 but is switched off (`bare`).

Second body, shown bare (`sketch/page7.png`, `sketch/page7-behind.png`).
Read against page 5's approved pieces, the first body was wrong in
proportion: 12 to 14 thin strands where page 5 had 6 broad bands; every
strand tapered twice, along the trunk and again to a long point; roots laid
flat on the ground as thin arms. Changed in `trees.js`: 8 to 10 strands;
bands broader and flatter; limbs keep most of their girth; six ends in ten
snap short at full girth and the rest fine down quickly; roots are heavy,
come down from a foot raised off the ground, and three in four go into it.

What it does: the trees have mass now. Broad faces, heavy limbs with
broken or hooked ends, and the orb sits in a deep cradle.

What is wrong: they stand on legs. Raising the foot and sending fat roots
down from it left open air between the roots, so the trunk reads as a body
on stilts, and with the heavy forked limbs above, as animals. Blunt ends
are cut too cleanly. Third guess in a row at the body; not yet judged.

**A sock filled with sand.** What bothers, said straight out about the orb
tree: the branch abruptly makes a spherical container and abruptly ends it
"without consequences, which means there's no tension in the roots, it's
just a sock filled with sand." The legged body above is kept as
`sketch/page7-sock.png`.

The cause was in the settling. Every point of every strand was pulled back
to its own place on the trunk's line, and that pull was far stronger than
the strand's tautness: a push died out within about 0.07, under three
steps of a strand. And root points were pinned along their whole length, so
nothing reached them. The wood conformed and had no tension in it.

Changed in `trees.js`:

- A strand is anchored at the far end of its root and nowhere else.
- The bundle as a whole is kept on the trunk's line: at each step all its
  strands are moved together. No strand is pulled back to where it began.
- Each strand is bound to its bundle's middle only very lightly (its free
  end more, or it wanders off: one did, to a whole tree's width away).

Measured on the orb tree, girth of the trunk at heights 0.3, 0.45, 0.6,
0.75, 0.9, 1.05 (the orb's middle is at about 0.55, its room 0.24 in
radius): without the orb 0.38, 0.37, 0.34, 0.33, 0.29, 0.27; with it 0.50,
0.51, 0.51, 0.50, 0.46, 0.31. The swelling now runs from the ground to
about 0.4 above the orb, where before it began and ended at the room.
Overlaps also fell: no touching pair overlaps by more than 15% now, where
102 did.

`sketch/page7.png` (all four, bare), `sketch/page7-orb-tree-round.png`
(the orb tree from three sides and cut in half).

What it looks like: strands run in long lines from the ground past the orb
to the top, and part round it like two curtains; the orb is no longer in a
ball of wood. The roots under it are spread and the foot is wide.

What is wrong now: it is a tent. The swelling is so long that the orb tree
is one cone from ground to shoulder, and the roots have merged into a
skirt; the other three trees have gone the same way at the foot. One
strand on the orb tree is squeezed thin and kinked where it leaves for the
limb. The loop's top has a ragged tear.

Also found: a stiffness setting above about 0.055 makes the settling blow
up. Left at 0.05.

Told: no further check-ins until it looks right. Worked on by eye from
there. The tent is kept as `sketch/page7-tent.png`.

- Tent: each strand bound four times more firmly to its bundle. The
  swelling now reaches a little above the orb and gathers: girth with the
  orb 0.39, 0.43, 0.53, 0.48, 0.43, 0.30 at the six heights, against 0.38,
  0.34, 0.33, 0.33, 0.26, 0.23 without.
- Paddles: a strand standing alone was drawn as flat as one in a bundle.
  A lone strand is now as deep as it is wide, and a limb's strands wind
  round each other as they go out.
- Casing back on, with slimmer plates and more of them pointed.

**Forks tacked on**, said while that was going on, of the limbs: "the same
problem." (`sketch/page7-forks-tacked-on.png`.) Same cause in a second
place: a limb was held to its drawn line from its first step past the
fork, and the trunk was held to its own line straight through. So a limb
turned off abruptly and the trunk did not answer.

Changed: a limb is held to its line only along its far part (from about a
third of the way out), and the trunk is let go where a limb leaves. The
limb's strands, anchored at their roots, find their own way there.

What it does (`sketch/page7.png`, `sketch/page7-other-side.png`): a limb's
strands peel away from low on the trunk and sweep up into it, and the
trunk is drawn over toward the limb below the fork and stands off above
it. On the tree forked low, the two limbs and the top read as one body
parting three ways. On the orb tree, strands run from the roots past the
orb and on into the top.

Still wrong: the orb tree's side limb is thin and ragged where it leaves;
a thin strand hangs loose down the back of the one-limb tree; the top of
the loop is a jumble of ends; shell plates are few on the forked trees,
since most of their length is now forks, which plates keep off.

**Back to the orb tree**: "a lot in there that I don't trust." Given, with
the references again and one redrawn with its roots exaggerated: over the
orb the roots "cross each other and also fork. And they're mostly thin but
also varied in girth."

First answer (`sketch/page7-orb-roots-tacked-on.png`): a second kind of
strand, nine thin roots laid over the orb's opening at random girths.
Corrected while it was being made: "imagine why those roots are thin. It
seems like there's a gradient of roots each with their own role and place
and distance from the center."

Second answer, as read here: one family, graded by distance from the orb.

- For the tree's own strands, how far off the orb each passes now follows
  from its girth: the heaviest furthest, the lightest nearest.
- Inside them, in the orb's room, are finer roots (11, plus forks), and
  their girth follows from their place too: the nearest are the finest.
  Most are near. The nearer one lies the more it wanders across the orb
  and the likelier it forks; further out they run straighter.
- They leave the wood below the orb and go back in above, and give way to
  each other, to the heavy strands and to the orb. Worst overlap between
  two of them: 1% of their girths.

Measured on the tree, nearest approach to the orb's surface against girth
there, all 28 strands in order: 0.01 to 0.05 off, girth 0.008 to 0.024 (10
fine roots and forks); 0.07 to 0.13 off, girth 0.028 to 0.060 (fine and
heavy mixed); 0.16 to 0.20 off, girth 0.072 to 0.093 (heavy only).

`sketch/page7-orb-graded.png`. What it does: the orb is seen through a
lattice of fine roots that cross over and under each other, behind a cage
of middling bands, inside the heavy ones. What is wrong: the cage is now
many bands of similar width side by side, striped like a gourd; the orb
shows only as glow in the gaps; the fine roots are all inside the cage and
none comes out over the heavy wood; the side limb is still ragged.

**Fudging.** Said of both answers above: "You're solving this on a 'I need
to apply extra cables around an orb' problem." And: no rush, no shortcuts;
if it takes weeks to find the reason why there is a variation of girths
round an encompassed body, then it takes weeks. Both answers are withdrawn
as explanations. In both, girth was put in: first at random, then assigned
by distance, with a table that only measured what had been assigned. The
code stays in `trees.js` and page 7 as a record of the fudge.

## Why girths differ round an enclosed body (`runs/009-why-girths-differ/`)

No building. One question, taken in cross-section.

Starting point, from the first rule this project had for wood: girth is
how many pass. If that holds all the way down, a thin root is not another
kind of thing; it is a few fibres going alone, and a heavy one is many
going together. The question is then why a body inside the wood would
leave some fibres in large groups and others nearly alone.

Candidate reason. Wood is laid in sheets, one round another. A body
swelling inside pushes all of them outward. A sheet that began at distance
p from the middle and is pushed out past a body of radius R is stretched
round its circumference by about sqrt(p^2 + R^2) / p: without limit near
the middle, hardly at all far out. A sheet cannot stretch much, so it
tears and draws together into a ribbon. An inner sheet has few fibres, so
its ribbon is thin, and it lies nearest the body. An outer sheet has many,
tears less, and stays a broad band further off.

Experiment: a cross-section. Equal fibres (discs) in concentric rings fill
a round trunk. Each fibre is linked to its two neighbours in its own ring;
a link snaps when stretched past a limit; link strengths differ a little
(the one thing put in). Fibres cannot overlap each other or the body.
Nothing else. A round body grows from nothing at the middle.

Predictions, before running:

1. Every ring tears. The inner rings first, the outer last or not at all
   for a small body.
2. The pieces are graded: mean number of fibres in a piece rises with the
   ring's original distance from the middle.
3. After the body has grown, the pieces lie in order: those from inner
   rings nearest the body.
4. Unsure, and the result decides it: whether a ring tears once (one
   ribbon to a ring, girth simply proportional to the ring's size) or many
   times. With nothing to hold a fibre in place round the circumference, a
   torn ring has lost its tension, which argues for once. But discs of
   neighbouring rings sit in each other's hollows like gear teeth, which
   may hold arcs in place and tear them again.

What would count against the candidate: pieces of the same size from every
ring; or no order by distance; or rings that do not tear but slide aside
whole.

Run: 9 rings, 278 fibres, links snapping at 25% stretch give or take a
fifth. `body-size.png` (no body, then a body of 0.3, 0.6 and 0.9 of the
trunk's radius), `seeds.png` (body 0.6, four more seeds), `limit.png`
(links snapping at 10, 25, 50 and 100% stretch). Rings are shaded from
pale (innermost) to dark (outermost) so that where each ends up can be
read. `rings.js` is the whole experiment.

Against the predictions:

1. Every ring tears, inner first: holds. Seed 1, body growing to 0.6:
   first tears at body size 0.07, 0.15, 0.18, 0.22, 0.30, 0.33, 0.35,
   0.43, 0.45, ring by ring outward. With a body of 0.3 the three outer
   rings are still whole.
2. Pieces graded by the ring's distance: holds. Mean fibres to a piece
   over five seeds, rings 1 to 9: 5.0, 7.5, 10.0, 13.9, 11.9, 18.5, 23.9,
   41.7, 56.0. Smallest piece 2, largest 56.
3. Pieces lie in order: holds. Mean distance off the body, rings 1 to 9:
   0.06, 0.07, 0.14, 0.18, 0.23, 0.27, 0.33, 0.39, 0.48.
4. Once or many times: mostly once or twice, at most four. The outermost
   ring always once. Weaker links tear more often (three or four tears in
   most rings at 10%); stronger links once each (50%). At 100% the middle
   rings tore more than at 50%, which is not understood; one seed.

Nothing counted against the candidate: sizes differ by ring, they lie in
order, and no ring slid aside whole.

Not predicted, and the largest thing in the pictures: the tears line up.
Once an inner ring has opened, the next tears beside it, and the body
breaks out through all the layers on one side. In seed 2 it is bare on
that side. The wood is left as a crescent, many layers deep on one side
and one or none on the other, with the body off-centre in it. The fine
inner pieces do not spread round the body: they are swept together on the
far side from the opening.

So, in this toy, a difference of girths and an order by distance both
follow from three premises: wood is in sheets, a sheet cannot stretch
far, and an inner sheet is stretched more. Girth was not put in.

What this does not show, and must not be claimed from it:

- It is a cross-section. Nothing here has length, so nothing here is a
  root. Whether a torn sheet draws together into a cord running over the
  body, anchored above and below, is the next question and is not answered.
- Crossing. In the pictures given, fine roots cross each other over the
  body's face. Here the fine pieces sit together away from the opening,
  and nothing crosses anything. Unexplained.
- Forking. A tear that stops part-way along a sheet would leave a fork,
  but there is no "along" here. Unexplained.
- "Mostly thin." By count of fibres most of the wood here is in a few
  large pieces. Only next to the body is it fine.
- Sheets were taken as whole rings linked only round the ring. Wood also
  holds from sheet to sheet. Not tried.

**Two objections to run 009, both accepted.** "Your test doesn't vary the
cables. But I also don't think you'll be able to test the meaning of girth
in just a cross section." Its fibres were identical, so it could say where
pieces of unlike size come from, never what a girth does; and stiffness is
a property along a length.

A different account, given: girths are given, and what differs is how each
answers the body.

- "Girthy cables are less flexible, which means that they either stop the
  object from expanding, or give way to the object by sliding around it."
- "The thinner a cable gets, the more flexible it becomes and the longer
  it can hold on, yielding to the expanding object rather than falling
  around it."

On that account, fine roots over the body's face and heavy ones round its
sides is a matter of who is left there.

## Girth and give (`runs/010-girth-and-give/`)

A lengthwise test. A post is a bundle of about 67 cables of unlike girth
(radius 0.014 to 0.064, most of them thin), packed in its section. A ball
grows from nothing on the post's line, or off it.

Premise, the only place girth enters: a cable will not bend over a stretch
shorter than its own stiff length, and that length rises with girth (as
girth squared in the main runs; a beam under tension has such a length,
and it goes as radius squared). Longer than that, every cable is a taut
string. Cables cannot pass through each other or the ball, and in a
collision the thinner gives more. Cable ends are held in height only: the
ends of the bundle stay packed but may rearrange.

Nothing tells any cable to stay on the ball or to leave it.

Control: the same run with one stiff length for every cable.

Predictions, before running:

1. Bow. A thin cable in the ball's way bends over it where it is; a thick
   one stays nearly straight. Greatest departure from its own straight
   line: large for thin, small for thick.
2. Shift. A thick cable in the ball's way is moved aside whole, its ends
   too; a thin one's ends stay where they were.
3. Contact. A thin cable lies on the ball along a length; a thick one
   touches it at a place. So the ball's surface is covered by thin cables.
4. In the control none of the three depends on girth, or only weakly
   (the thinner still gives more in a collision).
5. Not sure: with the ball off the post's line, whether the thick cables
   end up on the near side, the far side, or both.

"Stop the object from expanding" cannot be tested here: the ball's growth
is set, not pushed. A stand-in is recorded: how hard each cable is pressed
into the ball at the end.

Runs. `stiffness-law.png`: ball as wide as the post, on its line; control,
then stiff length rising as girth, girth squared, girth cubed.
`smaller-ball-off-centre.png`: a smaller ball (0.18) on the line, half way
to the post's edge, at the edge; and the control half way.
`face-by-seed.png`: half way, four seeds. Thin cables pale, thick dark.
Each column: from the front, cut lengthwise, cut across at the ball, cut
across the end of the post. `cables.js` is the whole experiment.

Against the predictions:

1. Bow: holds. With stiff length as girth squared and the ball half way,
   thin cables in its way bow 0.15, 0.21, 0.24, 0.19 over four seeds; thick
   ones 0.10, 0.11, 0.11, 0.11. In the control the thin bowed less than the
   thick (0.08 against 0.12, one seed).
2. Shift: fails. Ends moved 0.01 to 0.05 whatever the girth. No cable was
   moved aside whole.
3. Contact: fails, and the other way round. Thick cables lie on the ball
   (0.18 to 0.20 of length, gap none); thin ones mostly do not touch it
   (0.00 to 0.09, standing 0.02 to 0.03 off). The thin are outside the
   thick, not under them.
4. Control: as expected for bow; contact and shift show no clear relation
   to girth there either.
5. Off the line: no sorting to a side. Counted over the ball's outer face,
   four seeds: 12 thin, 13 middling, 13 thick with stiffness by girth; 3
   thin, 14 middling, 11 thick in the control. So stiffness by girth puts
   more thin cables over the face than the control does, but the thick are
   there just as much.

Stand-in for "stop the object": thick cables are pressed into the ball 5
to 10 times harder than thin ones (0.15 against 0.02).

Against the account given: "less flexible" shows (half the bow); "stop the
object" cannot be tested but the stand-in agrees; "sliding around" was not
seen; thin cables yield but do not hold on. Neither confirmed nor refuted,
because the test is wrong in ways that bear on exactly those two points:

- Nothing can slide around. Cable ends are kept packed in the bundle, so
  no cable can move aside whole; and a ball as wide as the post leaves no
  side to go to.
- Nothing can hold on. There is no grip between a cable and the ball. A
  thin cable has no way to stay on a surface that is moving out from under
  it except by being pushed.
- A rule of mine works against it: in a collision the thinner gives more.
  That pushes thin cables off the ball and out behind the thick ones,
  whatever their stiffness. It may be right or wrong; it was not in the
  account given and it decided result 3.
- The cables start straight and the ball grows from nothing among them.
  "Hold on" suggests cables that were already lying on the body when it
  was small. Not modelled.

Each run takes about 20 seconds.

**A proxy is allowed.** "It doesn't need to be realistically derived, if
you've got an abstract proxy that achieves the same that's good." Read
here as: the reason may be put in as a behaviour by girth; the result may
not be. What was withdrawn above put in the result (thin roots on the
orb).

## Resist and grip (`runs/011-resist-and-grip/`)

Run 010 with the two behaviours it had no way to show, as proxies by
girth, and its faults mended.

- Resist (thick). Where a thick cable and the body overlap, the body gives
  way, not the cable. The body is pushed off by what resists it, and is
  held to where it began only weakly. Stands in for "stop the object from
  expanding".
- Grip (thin). A thin cable lying on the body holds its place there: in a
  collision it does not give way to another cable. Stands in for "hold
  on".
- Sliding round is given no proxy. Cable ends are no longer each kept in
  place; only the bundle as a whole is. So a stiff cable can be moved
  aside whole if that is what happens.

Stiff length by girth squared as before. Girths as before: given, most of
them thin, placed at random. The ball starts 0.3 of the way from the
post's line to its edge and grows to 0.2.

Predictions, before running:

1. The ball moves, and away from where the thick cables near it are.
2. Over the ball's outer face the cables are mostly thin: at least two in
   three, and at most one thick, in each run.
3. Thick cables in the ball's way bow least and are shifted most.
4. Without grip, thin cables are pushed off the face as in run 010.
   Without resist, the ball stays where it is and thick cables are on the
   face as often as thin. Without both, run 010 again.

Runs. `which-proxy.png`: both proxies, resist only, grip only, neither
(seed 1). `seeds.png`: both, seeds 2 to 5. Columns as in run 010.
`cables.js` is the whole experiment.

Against the predictions:

1. The ball moves away from the thick cables: holds in four runs of five.
   Moved 0.22, 0.29, 0.20, 0.28 (the ball's radius is 0.2), and 1.00, 0.99,
   0.94, 0.99 of that straight away from the thick cables near it. In
   seed 5 it moved 0.05 and not in any one direction: there the thick
   cables lay all round it.
2. Mostly thin over the outer face: holds in those four, on very few
   cables. One or two cables over the face each time (thin and middling;
   no thick). In seed 5: 6 thin, 6 middling, 4 thick, as in run 010.
3. Thick bow least: holds (0.07 to 0.10, against 0.13 to 0.21 for thin).
   Thick shifted most: fails again. Nothing is shifted (ends move 0.00 to
   0.02). No cable slides aside.
4. One at a time: grip alone does nothing (same as neither). Resist alone
   moves the ball only 0.05 and leaves 11 cables over the face, 4 of them
   thick. Not predicted: it takes both. A guess at why: without grip the
   thick cables are pushed round to the ball's outer side as well, and
   then resist from every side at once.

What it looks like, in the four: the ball is pushed to the post's edge or
just outside it. The thick cables stand straight beside it. One or two
thin ones are carried out over its face in a long shallow bow, from well
above to well below.

So the two proxies give the two halves of the account given: thick cables
stop the body, which goes where they are not; thin ones hold on and are
carried out on it. And two outcomes follow from where the thick cables
happen to lie: on one side, and the body comes out the other; all round,
and it is held in.

Wrong, or not there:

- Too much. The ball all but leaves the post, and takes only one or two
  cables with it. In the pictures given a body is still in the wood with
  many roots over it. How far it goes is the weak hold on the ball against
  the strength of resist; neither was varied.
- Sliding round is still not seen, with ends now free. In this model the
  thick cables never move; the ball does.
- The outcome is all or nothing across seeds (out in four, held in one).
- No crossing and no forking. Cables here are straight and parallel to
  begin with, so there is nothing to cross.
- Run with one girth distribution, one ball size, one starting place.

**Hold against resist.** Run 011 again, varying the two numbers that
decide how far the body goes: how firmly it is held to where it began
(hold, 0.02 in run 011) and how hard thick cables push it (resist, 1).
Wanted, from the pictures given: a body still in the wood, half out, with
a spread of thin roots over its face.

Prediction, before running: a trade-off with no good middle. Held
firmly, the ball cannot escape the thick cables, so they are pushed out
over its face as in run 010 (many cables over the face, thick among
them). Held loosely, it leaves as in run 011 (one or two thin). Whether
any setting gives many over the face and mostly thin is the question; I
expect not, because the thin are carried out only by a ball that moves.

Runs: `hold-resist-1.png`, `hold-resist-0.4.png` (hold 0.02, 0.05, 0.12,
0.3 at two strengths of resist), `hold-fine.png` (hold 0.025 to 0.04).
Seed 1, ball starting 0.3 of the post's radius off its line.

Found on the way: the strength of resist made no difference at all. In
the code it multiplied both the push and the weight the push was averaged
by, so it cancelled; it was only ever on or off. Fixed. After the fix only
the ratio of hold to resist matters (hold 0.02 with resist 0.5 gives the
same as hold 0.04 with resist 1), so there is one dial, not two.

Where the ball ends, in the post's radius from its line, and the cables
over its outer face (thin, middling, thick):

  hold 0.02   1.05   1, 1, 0
  hold 0.025  0.92   1, 1, 0
  hold 0.03   0.71   2, 3, 1
  hold 0.035  0.31   2, 5, 5
  hold 0.05+  0.30   2, 6, 5

The prediction held: there is no setting with many cables over the face
and mostly thin. The change from out to in is steep (between 0.025 and
0.035), and the one setting in the middle, hold 0.03, has the ball half
out under six cables of mixed girth.

The telling number is the thin column: two, at every setting. Holding the
ball in or letting it go changes which thick and middling cables are left
behind, not how many thin ones are carried out. The thin over the face
are the thin that began there, and the ball's outer side starts at the
rim of the post, where there are few cables of any girth.

So in this model girth decides who is left behind, and nothing decides
who comes over. The spread of fine roots over a body in the pictures has
to come from somewhere else: cables drawn over it from the sides, or
wood that grows over it after it is there. Neither is in any test so far.

## A manifold (`runs/012-manifold/`)

"Time to run a manifold, no need to test each hypothesis in sequence."
One experiment with every mechanism so far as a switch, all 32
combinations run at once and shown side by side.

The lengthwise test of runs 010 and 011, a ball growing 0.3 of the way
from the post's line to its edge, with five switches:

- S, stiffness by girth (stiff length as girth squared). Off: one for all.
- R, resist: thick cables push the ball, held to its start at 0.03 (the
  half-out setting of run 011).
- G, grip: a thin cable on the ball holds its place.
- T, twist: the cables start wound half a turn round the post over its
  height. New. Without it cables start parallel and nothing can cross.
- X, split: a cable pressed against the ball long enough divides
  lengthwise over the stretch where it is pressed, into two of half its
  area, which part over the ball and rejoin beyond it. Either may split
  again. New. A proxy for "girth is how many pass": a thin cable is what
  is left when a thick one has been divided.

Cable ends are anchored (roots), which runs 010 and 011 did not have.
Measured beside the pictures: cables over the ball's outer face by girth;
crossings over the face (pairs whose order round the ball differs above
and below it); forks; whether thin lie nearest the ball (rank correlation
of girth with distance from it, near the ball); where the ball ends.

Predictions, before running:

1. Crossings over the face only with T.
2. Forks only with X (by construction). Thin cables over the face many
   more with X than without; and a gradient, thin nearest, only with X.
3. R moves the ball half out in every combination with G, as in run 011,
   and does not change the thin count.
4. S and G alone change little.
5. The pictured target (half out, many thin over the face, crossing and
   forking, thin nearest) needs at least T and X. Unsure whether R is
   needed too, or works against it by carrying the ball away from the
   cables that would split.

Runs: `seed-1.png`, `seed-2.png`, all 32 combinations twice, with the
tables beside them (`seed-1.txt`, `seed-2.txt`). Each cell: the ball's
outer face seen from outside, the post cut across at the ball, measures.
Rows: neither, twist, split, both. Columns: stiffness, resist, grip.

Against the predictions, over both seeds:

1. Crossings only with twist: wrong. Without split, crossings are 0 or 1
   in every cell of both seeds, twist or not. With split, 6 to 547, twist
   or not. Crossing comes from splitting: the two halves part sideways
   over the ball and pass over and under their neighbours. What twist does
   add is the slant: with it the thin strands run diagonally across the
   face, without it straight up in a tight mat.
2. Thin over the face and a gradient only with split: holds. Thin over
   the face without split 0 to 7, with it 18 to 121. Rank correlation of
   girth with distance from the ball (positive = thin nearest) without
   split -0.49 to 0.09, with it 0.13 to 0.65. Mean effect of split on it
   +0.46 and +0.65; no other switch moves it by more than 0.15.
3. Resist puts the ball half out with grip: wrong, now that the ends are
   anchored. Without twist, resist barely moves it (0.25 to 0.48 of the
   post's radius). With twist and no split it is thrown clear (1.0 to
   1.25), face bare. With twist and split: half out (0.66 to 0.75) without
   stiffness, face bare; held in (0.30 to 0.37) with stiffness.
4. Stiffness and grip alone change little: holds without split. With split
   each halves it or more (forks fall by 39 to 56 on average). Why is not
   understood.
5. The target needs twist and split: half right. The cells nearest the
   pictures given, by eye, are stiffness, twist and split, with or without
   resist and grip: the ball seen through thin strands crossing on the
   slant, thinnest nearest, thick ones standing off. But there the ball
   has hardly moved (0.30 to 0.37). In every one of the 64 runs where the
   ball comes half out or further, its face is bare.

So one rule, split, gives four of the things in the pictures at once:
thin strands over the body, forks, crossing, and thinnest nearest. It is
the proxy for "girth is how many pass", and the gradient was not put in:
the most pressed are divided most. Twist adds the slant; stiffness keeps
the thick standing off.

What none of the five gives: a body that comes partly out of the wood and
is still covered. Every mechanism tried so far either holds the body in
or lets it leave bare. Grip, meant to carry thin strands out with it,
does not.

Each manifold took about ten minutes on four cores.

## The tree, with what the manifold found (`trees.js`, page 7)

"Let's build the tree." The orb tree rebuilt on the manifold's result. The
withdrawn roots-over-the-orb code and the girth-by-distance rule are
removed from `trees.js`.

Into the tree kernel:

- Split. A strand pressed against the orb long enough divides lengthwise
  over the pressed stretch into two of half the area, which part sideways
  and rejoin beyond. Either may divide again, down to a least girth.
- The orb grows, so that strands are pressed in turn.
- A mixed population (option): about 40 strands, most thin, a few heavy,
  as in the manifold, in place of 12 near-equal ones.
- Stiffness by girth (option): a strand leaves the tree's line only
  gradually, over a stretch rising with its girth squared.
- A last clearing phase: strands only give way to each other and keep off
  the orb, with nothing pulling them together.

Three builds:

1. `page7-orb-split-first-gourd.png` Split only, on the old 12 thick
   strands round an orb nearly as wide as the trunk. A gourd: about 50
   parallel bands in one layer, one slit, nothing crossing, nothing thin
   over the face. The tree did not match the manifold's conditions.
2. `page7-orb-split-buried.png` Mixed population, stiffness, a smaller
   orb (0.13, room 0.18). The orb is gone from sight. Measured by rays from
   its middle over its outer half: 4% open under 1.7 strands, at the
   strands' own girth. Also found here: many thin strands among thick ones
   overlapped (up to 434 of 2661 touching pairs by more than 15%), all at
   the orb. More give-way steps a pass helped slowly; the clearing phase
   removed them (0 of 1162).
3. `page7-orb-split.png` The same with the orb placed further out.

Why 2 was buried, worked out after seeing it: split conserves area, so
two halves are together wider than the strand they came from (by root 2).
Splitting makes cover, not openness. Openness comes from where the orb is,
which the manifold never varied. Measured, the orb's outer face against
its place (in girths from the trunk's line):

  0.45  4% open, 1.7 strands deep
  0.7   27% open, 1.0 deep, 23 strands over it, girths 0.012 to 0.031
  0.8   48% open, 0.6 deep, 14 strands, 0.012 to 0.031
  0.9   77% open, 8 strands
  1.1   bare

Control at 0.7 without split: 83% open, 5 strands over the face, girths
up to 0.040. So split turns 5 strands over the face into 23 thin ones, and
place sets how much shows. No heavy strand lies over the face at any
setting: the heavy ones in its way have been divided.

What 3 looks like: the orb glows through gaps between thin strands that
part over it and rejoin above and below; heavier strands stand behind and
beside; girths are mixed all the way up the trunk.

Wrong, or not there:

- Little crossing. The strands over the face fan side by side; few go
  over one another. The manifold's crossings came with many more strands
  pressed in layers.
- The trunk above is a shaggy cone to one spike, and the roots are many
  thin toes. The body approved earlier had 8 to 10 broad strands; this
  one has 40, mostly thin, and it shows.
- The other three trees are untouched and still on the old population.
- One seed, one orb size. About 40 seconds to settle, a minute to mesh.

**"A bit ribbony."** Said of the orb tree, with no fix offered. Read here
as the fault of page 4 come back: each strand was drawn as one flat
section pushed along one smooth line, which is an extrusion. Page 5 had
answered that by never drawing a long thing as one piece, and the strand
trees dropped it.

Changed in page 7's surface, for every tree: a strand is drawn as a chain
of stiff pieces. Each runs 7 to 17 girths of its strand, is nearly as
deep as it is wide (was about a third), and is drawn toward its own
straight line, though never more than a third of a girth off the
strand's, so the chain bends in knees. Its back is sunk under the piece
before; its front lies a little proud and ends in a point, a slant or a
step. All face the tip. The strands themselves are unchanged.

`sketch/page7-orb-chained.png` (orb tree whole and close, and the
one-limb tree). The orb tree is now 217 pieces on its heavy strands and 44
on its fine ones.

What it does: the trunk reads as overlapping splints with ends, steps and
slanted cuts, and is chunkier. Heavy strands are plainly better.

What is still ribbon: the fine strands over the orb. A third of a girth
is nothing on a strand 0.012 thick, so they are still smooth cords in
smooth arcs, side by side at even spacing. And strands that run together
are still separate, with air between them: nothing fuses.

**Fusing, and string cheese.** On my proposing to fuse strands that run
together: "Fusing I'm most worried about actually, it should be part of
it but the plasticity is also in that the bark should be able to stretch
and split like cheese string."

Read here as: no fusing step. If the tree is a few heavy strands and
everything fine comes from pulling them apart, then what is fused is
simply what has not been pulled apart. And the split should behave like
string cheese, which it did not: it made two clean cords.

Changed:

- The orb tree is back to 12 heavy strands of unlike girth (the mixed
  population of 40 is dropped for it; that was the shaggy cone).
- Torn faces. Each part of a split knows which way its other part lies
  and is drawn with a steep flat wall on that side and its ridge beside
  it, so two parts read as one body cut down the grain.
- Necking. The further a part has been drawn from what it split from,
  the thinner it is there (down to a least girth).
- Threads. Near where a split closes, up to two fine threads at each end
  still cross the gap on a slant, where nothing else is in the way.

Numbers, orb 0.7 girths out: 12 strands become 40 by 28 splits; split-off
girths from 0.010 to 0.053, spread evenly across that range; 42 threads;
no touching pair overlaps.

`sketch/page7-orb-string-cheese.png`. What it does: heavy again. The orb
shows through two or three large openings between parted halves with flat
inner faces, and a thread crosses its face. The girths round it vary far
more than before. It no longer reads as ribbon.

Wrong, or not there:

- Necking does not show. Parts look the same girth along their length.
- Threads are few where they can be seen, and read as wire: straight,
  one girth, round. String cheese threads taper from both ends and are
  thinnest in the middle.
- A long thin part stands off the trunk above the orb like a loose cable.
- Some parted halves end in square plank corners.
- Nothing peels: every split rejoins at both ends. A strip attached at
  one end and lifting at the other is not there.

**Elbows.** Shown, on the string-cheese tree, one strand turning a corner
at one width like a mitred plank, with wedges drawn fanning round the
corner: "the bend is a good idea, but its width can't remain even around
the bend, the inner curve needs to ease so more surface in the elbow."

Rule added to page 7's surface: where a strand bends it fills in on the
inside of the bend, in proportion to how sharp the bend is, eased in
before the corner and out after it. It fills only as far as there is free
room on that side, so nothing is made to pass through anything.

First try changed nothing visible. Measured why: the sharpest turns in
the tree (90 to 139 degrees over four steps) are all two points from the
end of a split-off part, where it rejoins what it split from. The elbow
shown is a split's join. And at a join the thing in the way of the fill is
the other half, so it filled nothing.

Second try, two changes:

- The fill is allowed toward a strand's own kin (the same strand before
  it split). Between two halves of one body it is the crotch, wood not yet
  parted, not an intersection. It still stops short of anything else.
- In `trees.js`, split halves were meant to part gradually: full giving
  way to each other only from ten points beyond the join, not three.

`sketch/page7-orb-elbows.png`. The corner shown now turns as a broad arc,
widest at the elbow, inner edge on an easier curve; openings round the orb
have rounded corners.

What did not work: the second change. The sharpest turns in the strands'
own lines are no gentler (158, 128, 122 degrees now). The halves still
hook back to their joins; the fill covers it. So the look is mended at
the surface and the cause is still there underneath.

Also seen: where two threads and a strand meet near the orb they make a
small ladder, which reads as built.

**Tearing.** "Same logic for the splitting, it really needs to feel like
tissue tearing." The split's "torn face" was a steep flat wall toward the
other half, which is what a knife leaves. Withdrawn. Tissue stretches
thin and then parts.

Changed:

- A torn edge is a lip. A part that has torn from another is thickest on
  its far side and thins toward the tear, above and below, to about a
  fifth of its thickness. (Page 5's shard gained one thing for this: it
  can feather toward one edge.)
- The lip reaches. Toward what it tore from, a part extends a little
  under half way across the gap (at most 1.3 girths, and only into free
  room). Where the gap is narrow the two lips all but meet; where it is
  wide they stand apart. So a tear closes as a web with a slit.
- Necking is stronger (a part drawn a girth away from its other half is
  about 30% thinner; was about 20%).
- A thread is drawn out: 1.7 times its girth where rooted, 0.7 in its
  middle. One to a tear's end, not two; that also ends the ladders.

`sketch/page7-orb-torn.png`. Openings round the orb now have curved thin
lips and read as tears in one body, almond-shaped, where before they were
gaps between cords with flat sides. 23 threads. Nothing overlaps.

Wrong, or not there:

- Lips are ragged in places: at a fifth of a part's thickness they are
  near what the mesh can hold.
- The webs at a tear's tips are hard to find in the pictures; I cannot
  say from them that the lips meet there as intended.
- Threads are still hard to see at this size.
- Still nothing peels free at one end.

**"Maybe some strands are too short."** With arrows at the shoulder above
the orb, where the cage stops in a shelf.

Measured: all 26 split-off parts rejoined between heights 0.82 and 0.92,
with the top of the orb's room at 0.86. Their lengths were 11 to 15
steps. Cause: a strand was split only over the stretch where it was
pressed, plus a fixed six steps each way. Every tear was the same short
length and they all ended in a ring.

Changed in `trees.js`: a tear runs on along the grain past where the
strand was pressed, each end by its own amount (4 steps and up to 34
more, most of them short, a few long).

Now: parts rejoin anywhere from 0.88 to 1.46, lengths 12 to 39 steps.
`sketch/page7-orb-long-tears.png`. The shelf is gone. Parts run from near
the foot past the orb and on up the trunk, ending at unlike heights.

Cost: the bulb is less marked. With long parts all round it the trunk is
closer to one tall cone again, and the orb sits in a deep opening in it
rather than in a swelling of its own. Also still true: the sharpest turns
at the joins are no gentler (161, 127, 115 degrees); longer parts did not
ease them, as hoped.

**"Perpendicular splits look ugly, they turn into crossbeams and nature
doesn't do perpendicular."** Three things ran across the grain: threads
(a slight slant across a narrow gap is nearly square); joins (a split-off
part hooking back to its strand); and cut ends (a third of the chain's
pieces ended in a square step).

One rule for all three: nothing meets the grain at more than about 30
degrees.

- Cut ends are all long slants now (17 to 29 degrees to the grain).
- A thread runs along the grain at least 2.2 times as far as it goes
  across, or is not made.
- Joins. Two wrong tries first. Zipping a part's last few points onto its
  strand did nothing. Looking closer: parts that bow round the orb are
  stretched, their points up to three times as far apart as they should
  be, so the last points cover the whole sideways distance in two or
  three steps. That short steep leg is the crossbeam. The rule that
  works is about angle: a part may never stand further from the strand it
  split from than half the way it has run from the join (a wedge of about
  27 degrees at each end). And stretched strands are stepped again at the
  usual spacing and eased. (A smooth curve fitted through them looped, and
  made hairpins of 177 degrees; replaced by straight resampling.)

Measured as the sharpest turn of each strand over a length of 0.14:
split-off parts, median 83 degrees before, 40 now; worst 155 before, 121
now.

`sketch/page7-orb-no-crossbeams.png`. Everything runs along the grain;
no crossbeams, no ladders, no square shoulders.

What it cost, measured:

- The orb shows less. Its outer face, at the strands' own girth, was 33%
  open and is 19%. Held in their wedges the parts cannot stand as far
  apart, and long shallow threads cover more than short ones. I moved the
  orb out slightly (0.7 to 0.75) and halved how far a torn lip reaches;
  that did not win it back.
- Two touching pairs overlap by more than 15% (of 81). It was none. The
  wedge pulls a part toward its strand whatever lies between.
- Two of the twelve original strands now have hairpins of their own (141
  and 147 degrees) that they did not have. Not understood.
- With every part long and along the grain it is closer to a sheaf of
  strips again, which is the look called ribbony three steps ago.

**Strands may overlap; the fault is the bundle of strings.** "Strands can
overlap, right now the challenge is making it look less like a bundle of
strings." So the two overlapping pairs above are not a fault, and the
clearing phase is cut back (200 passes to 60).

Why it was strings, as read here: every strand was cleared fully from its
neighbours and drawn no wider than itself, so each was a separate cord
with air round it; and each was a shallow strip, with nothing behind it.

Changed in page 7's surface (mass): away from any tear, a strand is drawn
wide enough to run into its neighbours (1.55 to 1.95 girths, was about
1.2) and deep enough to reach the middle of the wood round it. Where it
has torn from another, passes an orb, or runs alone as a limb, it is drawn
at its own girth. So the only gaps left are tears.

Three things went wrong on the way, all showing as flat planks and fins
standing off the trees (`sketch/page7-mass-with-planks.png`):

1. Blamed the bark first. I had also made the plates broad enough to lie
   over several strands; narrowed them again and laid them closer. The
   fins did not change. The broad plates stay withdrawn anyway.
2. Blamed the widening where a strand runs alone. Limited it to bundles.
   The fins did not change.
3. The cause: the long slanted ends introduced for "nothing square" two
   entries up. A slant was centred on the strand's end, so one side of
   every cut ran out past the end as a straight blade, up to 0.26 long.
   A slant now only cuts back into its piece. (Page 5's shard has an
   option for this; page 5 itself is unchanged.)

`sketch/page7.png` (all four), `sketch/page7-orb-mass.png`. Trunks are
solid and ridged, limbs are heavy, and the orb's openings read as tears
in a body.

Wrong, or not there:

- Ragged crumbs where roots meet the ground on three trees, and a ragged
  patch on the one-limb tree's limb.
- On the orb tree the lower half is still strandy: those are torn parts,
  drawn at their own girth, and there are many of them.
- The orb shows through one opening from the front, not several.
- Bark is back to a few narrow plates. Nothing ties the surface across
  strands except their running into each other.

**A third layer: bark.** Proposed: core, then the secondary layer of
"ribbons" which is not true bark, and now patches of actual bark on top,
procedural, to break up the wiry look.

Built in page 7's surface. A patch of bark is a stiff sheet over several
strands at once. Under it the height of the wood is taken, the highest
near by is kept (so the sheet spans the grooves between strands), and it
is evened out, more along the grain. On that sheet:

- An outline pointed at both ends with wandering sides, 0.4 to 0.8 long
  and 0.2 to 0.4 wide.
- Furrows along the grain, each on its own wandering line, splitting the
  patch into two to six long plates. Each plate has its own thickness
  (0.65 to 1.35 of the patch's) and is a little cupped, higher at its
  edges.
- One or two breaks on the slant (about 20 to 30 degrees to the grain),
  across one or two plates only.
- A direction: the back thins to nothing in the wood, the front lifts
  clear by up to twice the bark's thickness with a gap under it. Nine in
  ten face the tip.
- Up to six patches a tree, apart from each other, none within about two
  of an orb's room. The orb tree got three.

Two builds. `sketch/page7-bark-first-slashes.png`: furrows cut through to
the wood and read as claw slashes or gills, and patch edges were
perforated where the sheet stopped in mid air. `sketch/page7.png`,
`sketch/page7-bark-close.png`: furrows are grooves, deepest in the middle
and going about two thirds through; at its edges the sheet turns down
into the wood.

What it does: a patch hides the strands under it and puts a different,
broader rhythm there. Trunks with a patch or two no longer read as wire.

Wrong, or not there:

- Every patch is the same almond. Seen twice on one tree the shape is
  recognised, the fault named earlier for the shell's diamond.
- Edges are still perforated in places, and patches that land on a thin
  limb break up into noise (worst on the one-limb tree's limb).
- Furrows within a patch are near parallel and evenly spaced.
- The orb tree is the least changed: three patches, and none near the
  orb, which is where it is most wiry.

**Furrowed bark withdrawn.** "It's the wrong kind of bark. It's like a
see through mesh you've applied. I want sheets of tissue, that are patches
around the tree. Their texture shouldn't have any direction at all. Just
coarse grit." Kept as `sketch/page7-bark-furrowed-withdrawn.png`. It had
furrows, plates and breaks, all along the grain: more lines on a thing
with too many, and grooves that read as holes.

Bark is now sheets of tissue:

- One unbroken skin over a region. "How far outside the wood" is taken
  softly over all the strands near by, so the grooves between them are
  bridged, and the skin is a thin layer on that. Nothing shows through.
- In the round. A sheet covers everything within reach of its middle, on
  whatever side of the tree, so some go half way round a trunk or right
  round a limb.
- An irregular outline (its reach differs by direction), thinning to
  nothing at the edge. Kept off an orb's room.
- Coarse grit with no direction: the surface rises toward the nearest of
  a scatter of points, one to a cell of about 0.035, giving rounded lumps
  of one size. It is the first texture in this project put on a surface
  for its own sake; the early rule against noise on surfaces was about
  shapes being found, and this was asked for by name.

Two builds. `sketch/page7-bark-tissue-first-padded.png`: 0.024 to 0.034
thick over a loosely taken surface. Inflated pads, like cushions strapped
on, with grit only in their middles. `sketch/page7.png`,
`sketch/page7-bark-close.png`: 0.012 to 0.018 thick, taken closer to the
wood, grit to the edge. The sheets follow the forms under them.

Three to five sheets a tree. About 20 seconds more to build all four.

Wrong, or not there:

- The grit is rounded lumps, closer to pebbled or warty skin than to
  grit. Finer or sharper grain is under what the mesh holds.
- Where a sheet lands on a thin limb it still breaks into holes (the
  one-limb tree's limb).
- A sheet's edge is a soft fade into the wood. A sheet of tissue would
  have an edge: a lip, a tear.
- The orb tree has three sheets and none near the orb.

**Tortoise shells.** Said of the tissue sheets, with four photographs of
thin pale bark coming off trunks: "It feels as though you're slapping
tortoise shells on it. The bark patches need to feel shredded and torn at
the edges." Kept as `sketch/page7-bark-tissue-shells-withdrawn.png`.

Read off the photographs, as geometry: the bark is a thin flat sheet of
one thickness right up to where it stops, so its edge is a cliff; its
ends are torn along the grain into pointed tongues of unlike length while
its sides run straighter; it has split open in long tears pointed at both
ends, with the wood showing in them; at torn ends it stands off the wood;
its face is nearly smooth.

Rebuilt on that:

- One thickness (0.026 to 0.034) to the edge. No fade.
- Strips. Which strip a place belongs to depends only on where it lies
  across the grain, and each strip ends where it happens to, each end
  torn separately. So the two ends of a sheet are tongues.
- On about half the strips, toward the torn end, the whole thickness
  stands off the wood, with a gap under it.
- Seven sheets in ten have one long tear along the grain.
- The lumps are gone. A slight directionless unevenness is left (0.004).

`sketch/page7.png`, `sketch/page7-bark-close.png`. Two to five sheets a
tree.

What it does: the sheets read as skin coming away in shreds, not as
shells. Ends are fringed with tongues; some stand off.

Wrong, or not there:

- Over-shredded. The fringe is many thin spikes of similar size. The
  photographs have fewer, broader tongues and long clean runs of edge
  between them.
- The edge does not read as a cliff. The tongues are so thin that their
  thickness cannot be seen, and it looks like torn cloth or hide.
- The sheets are large and smooth, and where one wraps a limb it hides
  the strands entirely: the limb becomes a smooth sleeve.
- The long tears cannot be found in the pictures.
- The loop tree has a ragged hole where a sheet crosses the inside of
  the loop.

**Erratic outlines, and colour by layer.** Given, with a sketch of three
outlines (a few big angular points of unlike length, deep notches,
straight runs of edge, none alike): "The fringes of the pieces should be
simplified, and the patches should be highly erratic." And: elements may
be given separate colours to see what is being done, with grey clay to
judge whether the result is cohesive.

Bark sheets: the strip fringe, the long tear and the last of the grit are
gone. Each sheet has its own outline: a polygon of four to six points with
a notch between each pair, turned a little off the grain, with clean
straight edges of the sheet's full thickness (0.028 to 0.038). Sizes vary
widely (half-length 0.14 to 0.5). Peeling in places along the edge. Up to
seven a tree.

Viewer: a switch colours each layer: strands, torn parts, slivers and
shell, bark. Each vertex takes the layer of whichever piece is nearest.

`sketch/page7-layers.png`, `sketch/page7.png` (the same in clay).

Two things the colours showed at once:

- `sketch/page7-layers-first-stars.png`. The first outlines were thin-armed
  stars, all point and no body. Notches now come in only about half way,
  so a sheet is a broad body with points off it.
- The orb tree is nearly all "torn parts". At first that was a fault of
  the tagging (whole strands tagged, not stretches); mended, it is still
  nearly all torn parts, because almost every stretch of that trunk has
  been split. That is why it reads strandy where the others do not.

Also seen in colour: the orb tree's only bark is on its limb. Bark is
anchored on strands that have not split, and on that tree hardly any are
left. And slivers and shell (pink) are long narrow streaks along the
grain, the wiriest layer after the torn parts.

In clay: on the loop and the one-limb tree the large sheets read as flat
angular plates lying on the trunk, with an edge. Smaller ones are lost
among the strands.

**Bark as swathes of cells.** Said of the erratic patches: bark needs a
minimum surface, tiny patches are not worth adding. And proposed:
"encasing the tree in an invisible voronoi mesh and then creating swathes
of voronoi clusters. That way you control how much it percolates and how
much it stays cohesive."

Built so, replacing the separate patches and their drawn outlines:

- The mesh. Points are scattered evenly over the outside of the wood,
  across each strand as well as along it, none nearer another than 0.08,
  and each owns the space nearer to it than to any other. 180 to 320 cells
  a tree. Torn strands have cells too; only the orb's opening has none.
- Swathes. One starts at a cell and spreads to neighbours. `percolate` is
  the chance it goes on after each cell. `cohere` is how strongly it
  prefers a cell already touching several of its own. Swathes are laid
  until `cover` of the cells are on (0.3). One under `least` cells (10) is
  taken off again: the minimum surface.
- The sheet: 0.03 thick, flat-faced, one thickness to its edge, lying
  over the strands. Its edge is the boundary between a cell that is on and
  one that is off, so it is straight runs and angles without any outline
  being drawn. Peeled in places along that edge.

`sketch/page7.png`, `sketch/page7-layers.png` (the four trees).
`sketch/page8.png`, `sketch/page8-layers.png`: one tree, four spreads:
few and compact (percolate 0.985, cohere 4), few and reaching (0.985, 0),
many and small (0.93, 2), most of the tree (cover 0.65).

Broke first (`sketch/page8-first-bubbles.png`): bark as bubbles and rings.
Peeling was triggered by distance from a cell's own middle as well as from
a real border, so every cell lifted except at its middle. Mended.

What it does: bark is now a few large connected sheets with angular
edges, one to four a tree, none tiny. The orb tree has bark on its trunk
for the first time (three swathes either side of the orb). "Many and
small" and "most of the tree" are plainly different from the first two.

Wrong, or not there:

- Compact and reaching look nearly alike. With one or two swathes of 30
  cells on a limb two or three cells round, there is no room for an arm
  to reach. `cohere` needs more cells, or larger trees, to show.
- Where a sheet covers a limb it makes a smooth sleeve. The sheet spans
  the grooves so well that the strands under it vanish, and with them the
  tree's character; "most of the tree" is a smooth blob.
- Edges are angular but at the size of one cell (0.08), which is fine
  teeth, not the large points of the sketch given earlier.
- Swathes favour limbs, because a limb is where a spreading swathe can
  wrap right round and find most neighbours.

## Bark as a creased sheet; three faults found under it

The smooth sleeve was the fault to mend. Chasing it turned up three others
that were not the bark's.

**Strands faced the wrong way on limbs.** The ragged patch that had sat on
the one-limb tree's limb for many rounds was still there with the chain,
the mass and every outer layer switched off, so it was in the structure.
A strand's outward side was taken as "away from the middle of all the wood
near it". On a limb the wood near it is mostly the same limb further
along, so a strand faced along its own length. Now each strand faces away
from the middle of its own bundle at that step, square to its own
direction. All limbs came out as clean bundles of blades.

**Pieces left holes where their fronts were cut.** A mesh of each tree,
split into separate bodies, showed two roots and a shell plate that
touched nothing (`holding an orb`: a root 0.25 long lying on the ground
beside the tree; `a loop`: the same). A slanted front, since it was made
to cut back into its piece and not out past it, runs back by twice its
skew times the width: up to 0.5 on a thick strand. The next piece started
only three steps (0.1) back. In the trunk the mass hid the hole. A root
has nothing beside it. Now the next piece starts as far back as the front
before it is cut away. No separate body larger than a chip remains on any
of the four. (The count is a check to look with, not a judge: the largest
bodies left are hollows shut inside the trunk, which it cannot tell from
loose pieces.)

**Crumbs under the orb.** Three causes, one after another.
- Tears all started at one height. Stopping them at the roots had made a
  ring at the feet; my mend for that pushed them into a band just under
  the orb instead. A tear now starts anywhere between the foot and where
  the strand is pressed.
- The fine threads across closing splits (16 to 25 a tree, 0.01 to 0.02
  thick) are thinner than the mesh can draw and came out as grit. They are
  off (`strings: 0`). The thread idea is not withdrawn, only not drawable
  at this size.
- A torn part's lip thinned to less than the mesh, and its two ends lay
  level with what it tore from, the two surfaces running through each
  other. The lip keeps a thickness of 0.018; the ends go in from
  underneath and bend back into the parent.
Less remains than before, not none: `sketch/page7-orb-under-close.png`
still has rough spots at two joins below the orb.

**The bark.** Two tries.

Withdrawn first (`sketch/page7-bark-skin-withdrawn.png`): the sheet
followed a smoothed surface over the strands. Thinner and tighter it was
still a melted skin, and it erased the flat faces of the wood under it.

Withdrawn second (`sketch/page7-bark-scales-withdrawn.png`): each cell one
flat plate resting on the highest wood under it. Flat faces, but every
plate separate with a crack round it. Scales again.

Kept: the plates, joined. Each cell that is on is a flat plate facing out
from the middle of the wood and resting on the highest wood under it (the
drawn wood, shell and slivers included, so nothing pokes through). Between
two plates the sheet passes from one to the other over a narrow band: a
crease where they meet at an angle, a ramp where one rests higher. A plate
on the border is hinged and lifts toward the open side, a little
everywhere; a share of them (`peel`, 0.18) lift far and are cut free along
their sides, as flakes. At the border the sheet is its own thickness
(0.02) and no more, so it is seen to lie on the wood.

Also:
- Every place bark could border on has a cell, and cells where bark may
  not lie are barred: the foot, strands buried in the middle, thin wood, a
  limb or tip under 0.4 of the tree's greatest breadth, and anything within
  reach of an orb's room. So every border is a boundary between two cells.
  Before, bark beside the orb was cut on a round, and a cell with nothing
  beyond it ended on a round; where there is still no cell beyond, a cell
  now ends eight-sided.
- Cells are larger (0.075, 1.6 times as long along the grain), 140 to 250
  a tree. `cover` 0.4 of the cells that are free.
- A swathe starts on broad wood and spreads over broad wood sooner than
  out along a limb.

What it does (`sketch/page7.png`, `sketch/page7-layers.png`,
`sketch/page7-other-side.png`; `sketch/page8.png`,
`sketch/page8-layers.png`): bark is one to three angular sheets a tree, on
the trunk and the thick of the limbs, creased in flat faces, with an edge
that has thickness and stands off the wood in places. The strands show
beside it and the limbs are left bare. On page 8 the four spreads now
differ plainly: compact is one solid patch, reaching has arms and holes in
it, many-and-small is three patches, most-of-the-tree wraps the trunk.

Surprised me: resting each plate on the wood, and not on a smoothed
surface, is what made the bark read as a separate thing. A plate over a
groove shows the groove at its edge.

Wrong, or not there:
- `a loop` is the busiest: where the trunk twists hard the plates differ
  most in tilt and the sheet looks like loose tiles.
- A sheet's inside can dip into the wood where the wood is hollow along
  its length (inside of a bend, a crotch): the plates are flat and the
  surface is not.
- The orb tree's worst overlap between two strands rose from 0.26 to 0.46
  of their joined girth at one place when the tears were spread. A longer
  clearing phase does not change it. Not looked into.
- Light caps at some limb tips with a hard line under them: the last piece
  of the chain is wide enough to wrap the limb, and its start shows as a
  step all the way round.
- Nothing peels free at one end and hangs. Knots, hollows and notches are
  still not begun.

## Run 013: branches, as a graph that is grown

Asked for: branches before knots and hollows, as a graph, so that some can
be snapped off afterwards. Until now a tree was a trunk with one or two
limbs, and both lines were given by hand.

Two changes.

**The kernel takes limbs on limbs.** `trees.js` knew only limbs off the
trunk. A limb can now carry `limbs` of its own, to any depth: each takes
its strands from the side of the bundle it leaves on, a bundle is let go
where a limb leaves it and held along its far part, as the trunk was.
Every strand still runs unbroken from its root to the end of one shoot.
The four trees of page 7 come out the same to the last digit (fingerprint
of every strand's points, girths and facing, before and after).

**The lines are grown** (`Trees.sprout`), by one rule. A shoot carries
some of the tree's strands. It runs on, wandering and turning upward, for
a length that goes with how many it carries. At intervals it forks: a
`share` of what it still carries leaves to one side, toward whichever side
is most open, and the rest is turned the other way by as much as it lost.
A heavy shoot runs further between forks than a light one. A shoot down to
one strand cannot fork. 18 strands a tree.

Predicted before drawing anything:
1. `share` decides the habit: small gives a leader with side shoots, a
   half gives even forks and no leader.
2. The trunk will lose its line where forks come close together, since it
   is let go round each one.
3. A shoot of one strand will not be told from a strand that simply ends.

`runs/013-branches/share.png` (share 0.15, 0.35, 0.5, two seeds each) and
`spread.png` (how wide a shoot leaves, 0.6 to 1.6; how strongly it turns
up): bare strands, coloured by the shoot each ends on, from the front, the
right and above.

1. Held. At 0.15 most strands stay on the trunk and end there (7 shoots);
   at 0.5 nearly every strand leaves (17 shoots, 4 or 5 deep) and nothing
   leads.
2. Did not happen. The trunk keeps its line with five forks on it.
3. Held, and it matters for what comes next: the crown is mostly single
   strands, and a bough that divides can be seen only in the first third
   of its length.

Broke first, twice:
- A bouquet. With forks 0.3 apart most trunk strands never left, and the
  shoots, turning up, lay against the trunk.
- Horns on a stump (`sketch/page9-first-horns.png`, with the wood on). The
  graph was right but nothing was long for its girth: foot 0.25 across,
  boughs 0.5 long. Now the foot is 0.2, the first fork is a quarter of the
  way up, and a shoot's length is 1.15 x (0.22 + the root of its share of
  the strands).

With page 7's wood (`sketch/page9.png`, `-layers`, `-other-side`; four of
the range): a short grooved trunk dividing into boughs that divide again
and taper to points. The boughs keep the trunk's strands in sight where
they leave it, so a fork is strands parting and not a limb set on.

Surprised me: the tree with shoots leaving widest (1.6) came out nearly
flat, wide from the front and narrow from the side, at every spread tried
on that seed. "Toward whichever side is most open" keeps choosing the two
sides it began with.

Wrong, or not there:
- Every shoot ends in a long smooth point. Nothing ends blunt or broken
  out in the crown, where it would show.
- 18 strands make 18 roots: a skirt round the foot.
- Bark has little room. Most of a branched tree is thinner than the 0.4 of
  its greatest breadth that bark is barred from, so it has one small sheet
  on the trunk.
- Worst overlap between two strands is 0.39 of their joined girth on one
  even-forked tree (29 pairs over 0.15), 0.34 on the widest. The crowded
  crown is where; not looked into.
- `up` does little: shoots are too short for turning to tell.

## Run 014: elbows

Said of page 9: the trees are disturbing, tense and stressed, because a
branch can only bend slightly toward where it is going. Real trees relax
by making stronger corners (`sketch/page9-tense-withdrawn.png`).

Why the old branches were tense, in this model's own terms: every strand
was pulled taut and stiff about a straight line, anchored at its root, and
a limb was held to its line only along its far part. So the near part of
every limb was a string drawn tight between two fixings, and any turn was
spread evenly along the whole length. That is how a cable or a tendon
hangs. And the lines themselves were grown by drifting a little at every
step.

Why wood corners, as far as I understand it, and what was taken from it:
- Wood sets. Only the tip grows longer; what is behind it has hardened in
  the shape it had. A change of direction is recorded where the tip was
  when it happened, and is never shared out along the branch afterwards.
- Growth is in bouts. A shoot runs straight for a season, and then often
  it is not the same tip that goes on: the tip is lost, or flowers, or is
  shaded, and a side bud takes over at an angle.
So a branch is straight runs joined by corners.

Two changes, both abstract:
- `sprout` grows a shoot in bouts: straight for a stretch, then a corner
  (`kink`: how sharp, 0.7 as set), choosing at each corner the way that is
  more open and more upward. A heavy shoot runs further between corners
  and turns less at each.
- `grow` has `set` (0.8 for grown trees, 0 for page 7's, which come out
  unchanged): a strand is taut and stiff about its line, corners and all,
  and not about a straight one. What is pulled smooth is how far it lies
  from its line. A limb is held to its line from near where it leaves.

Predicted: runs joined by corners where there were whips; inner strands
folding or overlapping at the trunk's corners; and limbs looking set on
again where they leave, since their strands now follow the line from the
fork.

`runs/014-elbows/kink.png`, bare strands, one seed: as before; corners in
the lines but strands still taut; corners 0.4, 0.7, 1.1 with the wood
set; and a second seed.
- Corners with taut strands is nearly as tense as before: tension rounds
  every corner off. It is `set` that keeps them. Both changes are needed.
- No folding at the trunk; worst overlap 0.11 to 0.18, no higher than
  without corners. A heavy shoot turning less at each corner is probably
  why.
- Forks still read as strands parting.
So the first prediction held and the other two did not.

With the wood (`sketch/page9.png`, `-layers`, `-other-side`): crooked
boughs with elbows. The fourth tree is now corners at 1.1 in place of
shoots leaving wide.

Not there:
- A corner has no cause yet. In a tree most corners are where a leader
  was lost and a side shoot took over, and the stub of the lost leader is
  the knot. So corners and knots are one event, and the place to put a
  snapped shoot is at a corner. Not built.
- Roots are set in the shape they were first laid in, and have knuckles
  where they dive.
- Shoot ends are still long smooth points.

Run 014, afterwards. Elbows accepted ("that solves it"). The tense wood
is not thrown away: it is wanted for an evil biome, where the player
should be disturbed. Noted in `LANGUAGE.md` with the dials that make it
(`kink: 0, set: 0`). So `sketch/page9-tense-withdrawn.png` is withdrawn as
the ordinary wood only.

## Run 015: snapped shoots (fresh break, knot, hollow)

Asked for: knots and hollows at last, as branches that snapped off.

A snapped shoot is a limb given as a `stub`. Its strands still run from
their roots up to where it left; what differs is how they end, and what
the wood that stayed does about it. Three ages of one event:
- fresh: the stub stands, longer than it is wide, its strands broken off a
  little apart.
- knot: the stub is nearly flush and ends in one face; the wood round it
  has thickened (the collar).
- hollow: the stub has rotted out. Its strands end below, fined to points.

Predicted: a hollow from a bough of four to six strands would read at the
scale of the trunk and one from two strands would close to a slit; the
collar would look like a goitre, not a ring; a knot's several blunt ends
would look like cut cables.

What happened, in order.

1. On grown trees (`sprout({ snap: 3 })`, shoots of two to four strands of
   eighteen): nothing to see
   (`sketch/page10-first-on-grown-trees-invisible.png`,
   `runs/015-snapped/ages.png` for the strands). Wounds 0.09 to 0.13
   across on a trunk 0.4 across, behind other limbs. The worry that these
   could not compete with the detail was right, and no amount of quiet
   round them helps at that size. (Snapping the heaviest shoots instead
   took the whole crown off; so only shoots carrying up to a quarter of
   the strands are snapped.)
2. So, a test piece: page 7's one-limb trunk with its limb, three strands
   of eight, snapped. Still nothing. Two plain faults: the stub's length
   was measured from the middle of the trunk and never came out of it; and
   with the limb's strands gone the rest closed over the place.
3. Every wound given a tunnel along the line the shoot had, which no other
   strand may lie in. The fresh break and the knot then stood out of the
   wood. The hollow came out as a window clean through the trunk
   (`sketch/page10-window-withdrawn.png`): a tunnel as wide as the limb was
   leaves the trunk no back.
4. Narrower, with a back: the dead strands' blunt ends stacked in the
   mouth like the slats of a vent (`sketch/page10-louvres-withdrawn.png`).
   Fined to points and ended lower, they went, and so did the hole: with
   three of eight strands ended there is no wood left on that side to make
   a mouth. The trunk is just thinner above.
5. What was said when intrusions began: "intrusions are basically the
   hollows." Taken literally. A hollow is an orb's room with no orb in it:
   room inside the trunk, toward the side the shoot left on, which the
   strands that stayed part round. That reads at once
   (`sketch/page10.png`, `-close`, `-oblique`): an almond opening with the
   strands flowing round it, visible in the small picture. It has to open
   gradually; opened all at once it throws strands across its own mouth.
   With `hollow: { at: 0.4 }` the strands also split over it as over an
   orb: a cage over a void, an older and more ravaged hollow.

Against the predictions: the hollow does read at trunk scale, but not for
the reason given; it reads because it is simple and empty where everything
else is busy. The collar is not seen at all, as ring or as goitre. The
knot does look like cut blocks, not a knot.

Wrong, or not there:
- The knot is a chopped stump. Nothing has grown over it and there is no
  ring round it. The thickening of the wood near a wound (`swell`) cannot
  be seen in any of the three.
- The fresh break is small: two of its three strands end inside the
  trunk's outline.
- One hollow a tree (the first, and only if the tree holds no orb). A
  second is only its tunnel.
- None of this is back on grown trees. A wound needs a shoot worth a third
  of the trunk to read, and a grown tree's side shoots are a sixth.
- Bark is switched off on these pieces. On this trunk, with the wood set,
  it comes out as loose tiles; not looked into.
- A corner still has no cause. Putting the snapped shoot at a corner, as
  the lost leader, is not built.

## Scar is its own stuff; the knot of strand ends is withdrawn

Said of the knot on page 10 (`sketch/page10-knot-of-straps-withdrawn.png`,
third column): "It's overworking it with inadequate tools. You're using
straps of ribon to build the scar tissue around the hole."

Retracted, from run 015: the knot as "the stub nearly flush and ending in
one face, the wood round it thickened". It was wood's pieces set to do
something wood's pieces do not do.

What a knot is now. In the strands it is exactly a hollow: the shoot
rotted out, its strands end below, the wood that stayed parts round the
room it left. What closes the room is a different material, laid by the
surface and not by the kernel: scar. Soft and swollen where the wood is
flat-faced; a few lips of unequal size rolling in from the rim of the
opening and pressing together in creases; lying in the room the strands
left and nowhere else, so the strands hold it as they hold an orb. One
dial, `heal`: 0 none (the open hollow), 0.45 lips round a hole, 0.9
closed. That is the pairing already written down for this work, something
thick that binds and something softer that swells, and it needed no new
idea, only the second stuff.

`sketch/page10.png`, `-close`, `-oblique`, six pieces: whole, fresh break,
hollow, hollow with lips, knot, hollow torn over. `-scar-first.png` is the
first try, by layer (scar is the fifth colour).

What it does: both the lipped hollow and the knot read in the small
picture, and read as a second material, not as more wood.

Wrong, or not there:
- It is still a fairly even ring, and a closed one is a bun. Narrowing it
  across the grain and making the lips less equal helped a little. It does
  not yet take its outline from the opening the strands actually leave,
  which is an almond.
- It stands a little proud of the wood. Nothing of the wood laps over it.
- The fresh break is as it was: small.
- Still one such place a tree, and still only on the test trunk.

## Run 016: making up for a snapped shoot

Said: every snapped branch is a branch missing from the tree, but a tree
makes up for what it loses by growing more. Failed shoots must not make
the tree smaller. No hormones or balances: for each snapped shoot add one
extra shoot, see that it does not snap either, one pass.

Built so, in `Trees.sprout` (`regrow`, on unless turned off). After all
the snapping is done, each snapped shoot gets one new shoot. It leaves the
same parent two steps further on (two steps before, at the parent's end),
toward whichever side is most open once the lost shoot is out of the way,
and grows by the same rule as any other, forks and corners included. It
carries as many strands as were lost, and they are new strands: the lost
ones are still in the wood below the break. So the tree has more strands
than it began with, and its foot is broader by the root of that, so that
no strand is thinner for it. Nothing grown in this pass is ever
considered for snapping, because snapping is over by then.

Predicted: the crown comes back to about what it was; the trunk is
heavier; and the new shoots, growing into a crown that is already there,
crowd it.

`runs/016-making-up/regrow.png` (bare strands, two seeds: nothing snapped,
three snapped and left, three snapped and made up) and
`sketch/page9-made-up.png` (with the wood: the same tree untouched, and
with three snapped and made up).
- Left as they were, three snapped shoots take a third of the crown: 16
  shoots still counted, but 18 strands of which 9 end at breaks.
- Made up: 18 strands become 27, 16 shoots become 25 on one seed and 12
  become 21 on the other. The crown is as full as the untouched tree's or
  fuller, and the trunk is visibly heavier.
- Crowding held too: the worst overlap between two strands goes from 0.19
  to 0.36 of their joined girth, and pairs over 0.15 from 3 to 30.

Wrong, or not there:
- That overlap. Half again as many strands in the same crown, and nothing
  yet gives the crown more room for them.
- 27 strands are 27 roots: the skirt at the foot is bigger still.
- The new shoot leaves at a fixed two steps from the break. It could as
  well leave from the wound's own collar; not tried.
- The wounds themselves still cannot be seen on a grown tree.

## Run 017: dividing (a root is not owed to every shoot)

Said: every branch, even the snapped ones, needs a root, and that is not
how trees work. But let go of "every root is a branch" and each root has
to end somewhere and each branch start somewhere; end the roots where the
branches start and there is a point they all converge on, a narrow waist,
which trees do not have either.

Answer tried: nothing ends and nothing starts. A strand divides. A tree
has few heavy strands at the foot (`feet`, 8 for grown trees; 0, the old
way, for page 7's, which come out unchanged). The strands are gathered at
the foot into that many families of neighbours. Below some height a
member is not a strand of its own but part of its family's first, which is
heavier by the member's section; above it, it comes out and goes its own
way. The height is different for every member, anywhere from just above
the foot to where the two part ways. It is the kernel's own older idea
turned the other way up: round an orb a heavy strand divides into fine
ones; here a fine one is what a heavy one divided into.

Why there should be no waist: sections add, so there is as much wood at
any level as there was with a root to every strand; and the divisions are
at all heights, so there is no one level where the count changes.

Predicted: fewer, heavier roots; the low trunk a few heavy strands, the
high trunk many fine ones; the same wood at every level; and seams or
bulges where a strand comes out of another.

`runs/017-dividing/feet.png` (bare strands: 18 roots, 8, 5; a made-up tree
with 27 and with 8; a second seed). With the wood: `sketch/page9.png`,
`-other-side`, `-foot` (all five trees now have 8 roots);
`sketch/page9-a-root-to-every-shoot-withdrawn.png` is how they were.

- Roots: 18 become 8, and the made-up tree's 28 become 8. The skirt is
  gone; the foot is a few heavy legs.
- Wood at four heights (root of the sum of girths squared, one seed), a
  root to every strand against 8 roots: 0.172, 0.157, 0.145, 0.127 against
  0.173, 0.174, 0.148, 0.128. No level has less. (The second is a little
  more, because the first carries a member's share to just past where it
  comes out.)
- No waist to be seen in any of the five.
- The crown is the same crown.
- Seams and bulges: not seen as such. Where a strand comes out it is drawn
  from under its parent, as a torn part is.

Broke first: on the evenly forked tree most members could not divide at
all, because their strands part ways within eight steps of the foot and a
division was not allowed in the first five. It kept a thin root for each.
Divisions are now allowed from two steps up.

Surprised me: the crowding from making up snapped shoots mostly went with
it. Pairs of strands overlapping by more than 0.15 fell from 25 or 30 to 1
or 2 on the same trees, since two strands that are one strand below their
division are not counted against each other there. That is the measure
being generous as much as the tree being better; the picture is the
judge, and in the picture the low trunk is calmer.

Wrong, or not there:
- Families are neighbours at the foot, taken by angle round the bundle.
  Nothing says that the strands of one bough share a root.
- A member joins its family's first directly. Nothing divides twice (a
  root into two, each into two again).
- Snapped shoots' dead strands divide off like any others. Whether dead
  wood should keep a root of its own, or none, is not looked at.
- With broader wood on the trunk the bark has more room, and it is the
  loose tiles again on the two heaviest trees.

## Bark sunk and thickened; run 018: strands that overlap

Two things said of the last pages. The bark is loose: it should sink
deeper, and be thicker for it so that no cable shows through. And the
rope of branches and roots could be tightened by letting the strands lie
somewhat in each other.

**Bark.** Loose because of three things I had built in: each plate was
held level on the highest wood under it, so it stood clear of everything
lower; at its border the sheet was its own thickness and no more, so the
gap under it showed; and every border plate lifted a little. Now:
- a plate is laid to the slope of the wood under it (the slope that best
  fits the nine places it is felt at), not level on the highest;
- it is as thick as it takes to cover whatever stands proud of that slope,
  plus a skin (0.008), so nothing shows through; never more than 0.05;
- it is solid down into the wood right to its border, which is then a
  step and not a sheet held clear;
- only a few border plates still lift (`peel` 0.08, was 0.18), and the
  rest not at all;
- the band over which one plate passes into the next is twice as wide.
`sketch/page7-bark-sunk.png` (two trees of page 7, two spreads of page 8):
the sheets lie in the wood with an angular stepped edge. No loose tiles.
What it cost: the sheet is smoother than it was, and "most of the tree" on
page 8 is nearer the smooth sleeve withdrawn earlier than I would like.
The outline still says sheet; the face says less.

**Run 018, overlap** (`lap`; 0.3 for grown trees, 0 for page 7's, which
are unchanged in their strands). Two strands give way to each other only
once they are closer than their girths less that share.

Predicted: trunk and boughs draw in, the crown's lines stay where they
are, and past about a third the strands stop reading as separate.

`runs/018-lap/lap.png` (bare strands at 0, 0.15, 0.3, 0.45, and a second
seed at 0 and 0.3); `sketch/page9-tight.png`, `-layers`, `-foot` with the
wood.
- The trunk draws in at every step; the crown does not move. Held.
- Measured against whole girths, the worst overlap between two strands is
  the share allowed plus about 0.08: 0.23, 0.38, 0.53. At 0.3 that is
  about a quarter of a strand's section shared with its neighbour, which
  is the limit this work was given; 0.45 is over it.
- With the wood, the trees are slimmer and read more as trees than as
  bundles.

Broke: on the heaviest tree (three snapped and made up, 28 strands on 8
roots) the trunk has gone smooth and mottled. The pieces are drawn wide
enough to run into their neighbours, and now the neighbours are already
in each other, so the grooves between strands close up and near-coincident
faces show as marbling. The strands are there; the relief that showed
them is not. Not mended: the drawn width needs to know about the overlap.

## Run 019: ground that is not level

Said: the heaviest tree's smooth trunk is something to avoid building, not
to mend. Next, trees on highly uneven ground: boulders, ravines, cliffs,
hills. The roots have to sell that the tree always belonged there and was
not dropped. "The asset clearly being built separate from the place that
asset will have to live in" is the thing to get away from.

What the ground is. Any function of a place that says how far outside the
ground it is. It is given: it is the place, not an organism. The test
ground here is tilted planes and a few faceted stones (`sketch/page11.js`),
throwaway.

What the tree does about it, each one rule:
- It stands at a `site` on the ground, and starts a little out of the
  slope.
- Its shoots keep off rock: "most open side" now counts rock as well as
  other shoots, and no shoot grows within reach of the ground.
- Every strand, trunk and limb as well as root, is pushed out of the
  ground while the tree settles.
- A root is not laid, it is walked. From the foot it goes the way its
  strand faces, a step at a time over the surface, taking at each step, of
  three ways, the one more downhill, more in a crease, and further from
  the roots already there. It is kept its own girth's height off the
  surface, so it goes over an edge and down a face and never through a
  corner or clear of the ground. Going down a face counts little toward
  its length, so a root that goes over an edge runs on until it comes to a
  ledge. Most then go into the ground where they are.
- A root faces away from the ground it lies on, whatever way that is.

Four sites: on a slope, at a cliff edge, on a boulder, in a cleft between
two stones.

Predicted: roots hug the stone and run down the cliff; on the edge the
roots inland stay short and those over the lip run long; roots wrapping a
boulder cross each other at its foot; a root crossing a sharp lip cuts
the corner; and the tree still looks placed if its foot does not answer.

First (`sketch/page11-straight-roots-withdrawn.png`): the first two held
at once. One root went over the lip and down the face to the ledge; roots
poured down the boulder to the ground. No corner was cut. (The cleft's two
stones had no gap between them and buried the tree; moved apart.)

Said then: "Roots are far more crawly snaking and winding because they
lend their strength varied directions in which a single root run."
So a root snakes: its heading swings from side to side as it goes, by a
different amount and over a different length for every root and every
swing. First try (`sketch/page11-snaking-too-tight.png`): swings 0.16 to
0.38 long on roots 0.1 thick. They ran into themselves and each other and
came out as lumps and crumbs. A swing is now seven to fourteen girths
long, roots keep further apart, and they are longer.

Now (`sketch/page11.png`, `-other-side`, `-from-above`): on the slope the
roots wind out over it; at the edge two go over the lip and one curls
onto the ledge at the bottom; on the boulder they come down its faces and
one runs on over the ground; in the cleft they come out of both ends
along the ground. Grown trees on level ground have walked roots too
(`sketch/page9.png`, `-foot`): the foot is winding roots where it was
short legs.

Wrong, or not there:
- The trunk does not answer the ground. It starts a little out of the
  slope and that is all: no sweep at the base, no lean away from a wall it
  stands against. In the cleft it simply stands between the stones.
- Roots do not fork. A root is one line from foot to end.
- Nothing crosses a gap. A root that meets a ravine goes down its wall.
- Every root is as likely to go uphill as down at the start: they leave
  the way their strands face. A tree on an edge does not put more root to
  the side that has to hold it.
- The ground does not answer the tree. Nothing is lifted, cracked or
  heaped against a root.
- Where the tree stands is chosen by hand.
- Roots still cross where two come down the same face; and one tree on
  level ground has a patch of crumbs where two roots run together.

## Roots: slender, winding, and able to let go

Said of page 11 (`sketch/page11-thick-roots-withdrawn.png`): some of the
roots are way too thick. "And they genuinely have to snake, unlike
branches roots can wind back on themselves, or take a detour through the
air as long as they reach back to something to grip."

Three changes to how a root is walked.

- Slender. A root is heavy only where it leaves the foot. Its girth falls
  off sooner along its length, and the share it carries for the strands
  that divided off it (run 017) dwindles along it too, where before the
  whole root was as heavy as the family. The buttress is at the foot.
- Winding. In place of a swing from side to side about one line, the
  heading has a curl that drifts at random and carries on. So a root
  winds, and can come right round on itself. It never turns tighter than
  about three of its own girths, and it keeps clear of its own earlier run
  as well as of other roots.
- Letting go. Where the ground falls away in front of it, and now and then
  anywhere (`air`, 0.05 a step), a root tries leaving the surface: out and
  a little up, sagging as it goes. If that comes down on ground again
  within reach (0.6) it goes that way, through the air, and takes hold
  where it lands. If it would not come down it stays on the surface. At
  most twice a root, and only in the middle of its run.

Predicted: thin crawling roots with loops; an arch off the boulder and off
the cliff's lip; and roots through the air looking like wires if they are
left straight.

`sketch/page11.png`, `-other-side`, `-from-above`; level ground,
`sketch/page9.png` and `-foot`.
- The roots are a third of the thickness they were past the foot.
- On the boulder one root leaves the stone and comes down to the ground
  through the air, and another goes round the stone's shoulder. In the
  cleft one coils right round. At the cliff one goes round the loose stone
  on the ledge.
- The arches sag, so they do not read as wires.
- On level ground the roots are long and slender but wind least: there is
  no slope, crease or stone to turn them, only the drifting curl.

Wrong, or not there:
- They are smooth and even, and with the taper they read as much like
  tentacles as like roots. Nothing of the wood's flat-faced pieces shows
  at this girth.
- Still one line each: no forking.
- Letting go is tried a little way ahead only. Nothing looks for the far
  side of a wide gap.
- The trunk still does not answer the ground.

## Run 020: roots in switchbacks

Given: a drawing of one root. Fat where it starts and fining down slowly;
short runs, two to four of its own widths long, set across the way it is
going; turns that double it back on itself, some rounded and some sharp;
neighbouring runs close enough to touch. The roots of the last entry
(`sketch/page11-tentacles-withdrawn.png`) had none of that: long even
curves.

Built so: a root has a way it is going on the whole, and it goes that way
by runs set across it, 55 to 85 degrees to one side and then the other, a
turn as tight as its girth allows between them. Now and then a run goes
straight on, or two turn the same way and it loops. A run is not begun
where it would lie on another root or an earlier run of its own. The way
it is going bends downhill. Letting go through the air is kept.

What went wrong, and it took four renders to see it:
- The first three (`sketch/page11-wiry-kinks-withdrawn.png` is the third)
  came out as long straight legs ending in thin kinked tails, with crumbs.
  I changed run lengths, turn angles and girth and it stayed the same. The
  cause was not in the walking at all. While the tree settles a root was
  still a fifth taut about a straight line, and only its far end is held:
  so every winding between the foot and the far end was drawn out flat,
  1500 times over. A walked root now keeps its shape wholly.
- With longer roots the settling ran away on one site (a root's points
  thrown out to 10^18). Taut, stiff and held together were more than one
  pass can undo; stiffness is capped for trees with walked roots.
- The wood's pieces were longer than a run and lay across the turns. A
  root is now drawn a run at a time: a piece ends at the turn.
What should have been done first was done last: draw the root paths alone,
from above, at their girth (`runs/020-roots/roots.png`), and compare that
with the drawing, before any wood.

Now. From above the paths are of the drawing's kind: fat at the foot,
doubling back, tails in small zigzags. With the wood on the four sites
(`sketch/page11.png`, `-other-side`, `-from-above`) the roots are jointed
and gnarled and go over the stone in turns.

Against the drawing, still:
- Runs are longer for their width than drawn, especially the first out of
  the foot, and less tightly packed. Nowhere do two runs lie against each
  other.
- Turns are sharper than drawn: there is no rounded arch among them.
- The roots are thick again near the foot, which was the complaint before
  this one.
- Crumbs where runs of two roots meet (the cleft, the slope).
- Roots still cross each other: room is looked for at the start of a run,
  not along it.

## Roots that divide (run 020, continued)

Said of the switchback roots: something is clearly very wrong; use your
own judgement and taste, and do not be put in a straitjacket by what I
point at.

Retracted: the switchbacks of the entry above
(`sketch/page11-switchbacks-withdrawn.png`). A rule for doubling back,
set off by nothing, gave a pile of jointed sticks. It was the drawing
taken as a template, which is the one thing this work is not to do.

What I judged wrong, looking at the trees and not at any one indication:
- The roots had no cause. They kinked where a rule said kink.
- They had no order of size. Every root was one tube of about the same
  girth from foot to tip, so the foot was spokes.
- The tree stood on them. They left a ring under the trunk in the air and
  came down over most of their length, like the legs of a table.

Built so:
- A root comes down to the ground at once, within a fifth of its length,
  and then lies in it, a little sunk, more in places and less in others.
- It flows. Its heading has a curl that drifts and carries on, so it
  winds and can come round on itself; and it goes out from the foot, and
  downhill, and into creases, and where there is room. It still may let
  go through the air where the ground falls away and it can land.
- It keeps its girth along its length. It gets finer by dividing: some
  way out a share of it leaves to one side as a root of its own, walked
  the same way from there, and what goes on is that much the less. A root
  that has parted off may part once more. So a foot of 5 to 8 heavy roots
  ends in 14 to 26 fine ones, each traceable back to a heavy one. It is
  run 017's dividing, upside down.

`runs/020-roots/roots.png` (the paths alone, from above; the last with no
dividing). With the wood: `sketch/page11.png`, `-other-side`,
`-from-above`; level ground `sketch/page9.png`, `-foot`.
- At the cliff the heavy roots go over the lip and down the face and fan
  out over the ledge in fine ones.
- On the boulder they stand over the stone and web the ground at its foot.
- On level ground the foot is a flare of heavy roots parting into fine
  ones. It is the first foot here that looks grown where it is.

Wrong, or not there:
- A root sometimes coils into a ring (one beside the stone on the slope).
- At the boulder's foot the fine roots tangle: several come down the same
  face and part in the same place.
- The trunk's own foot is still a little off the ground, and the trunk
  still does not lean or sweep for the ground it is on.
- Fine roots are smooth; the wood's flat-faced pieces do not show at that
  girth.

## Run 021: the wood has to add up

Said: the combined cross-section of the roots cannot exceed the
cross-section of the thickest part of the trunk.

The kernel already obeyed that and had since run 017: a root's girth is
its family's combined section, so the roots at the foot summed to 0.90 of
the trunk's. It was the drawing that did not. Measured against what is
counted (`runs/021-girth/draw.js`, and cuts through the mesh itself):

      up the clean trunk   drawn / counted  0.9 to 1.2   honest
      at the foot                           2.5 to 3.9   not

So the fault was at the foot, and in the picture, not in the arithmetic.
Three things were wrong, found by switching parts off one at a time and
by printing a plain map of a horizontal cut. (Switching off bark, shell,
slivers, elbows, mass and the chaining changed almost nothing: it was the
bands themselves, which is what sent me to the map.)

- **The roots held the trunk up on legs.** A root came down to the ground
  "within a fifth of its length", but its length counted progress, not
  distance, and progress is discounted on a descent. So a long root slid
  down a shallow ramp: it left the trunk's base and ran out nearly level
  for 0.1 to 0.25 before dropping. Eight of those at full girth, splayed,
  is the whole flare. A cut at that height sliced them lengthwise, which
  is why the map showed lobes of wood with no strand anywhere near them.
  Now the descent is paced by real distance (`dive`, 0.12).
- **The trunk did not reach the ground.** It began a fifth of its own
  width up, with only roots bridging the gap, so a cut through the foot
  showed air under the middle. Now it begins 0.6 of its foot radius up:
  the collar is short and the wood is continuous into the ground.
- **Every root carried the whole of what its family carries.** Conserved,
  but all of it above ground and spread wide, where the trunk's share of
  it is packed into one compact body. Area is conserved; extent is not,
  and extent is what the eye reads as girth. So: not all of what the
  trunk carries comes out where it can be seen. `grip` (0.62 of girth,
  0.38 of section) leaves as surface root; the rest goes straight down at
  the foot and is never drawn. A root narrows to that over the first
  short stretch, which is the collar.

Also changed, though it turned out to be small: a strand reaching toward
the middle of its bundle used to reach as far as the middle was, so at
the foot, where the bundle is widest, it reached furthest. It now reaches
only as far as there is a neighbour to meet. Where strands have parted,
as at the foot, there is nothing to meet and each keeps its own girth.

`runs/021-girth/girth.png`: the trunk's section and the roots' section
drawn to the same scale, and how much root crosses a ring at each
distance out. The four approved trees of page 7 come out unchanged to the
last digit.

      roots crossing a ring, at most    0.27 to 0.38 of the trunk
      with grip turned off (1.0)        0.55

Pictures: `sketch/page9.png`, `-foot`, `-cut` (level ground, and a cut
through the foot, which is now solid wood from trunk into root);
`sketch/page11.png`, `-other-side`, `-from-above` (the four sites).
Withdrawn: `sketch/page9-foot-on-legs-withdrawn.png`,
`sketch/page11-heavy-roots-withdrawn.png`.

Surprised me: switching off every layer of the surface changed the foot
by two per cent. I had assumed the extra wood was something laid on, and
spent three measurements looking for it there. The map of the cut found
it in one look. A picture of the thing beat four numbers about it, which
is what the brief says and what I did not do first.

Wrong, or not there:
- A few roots still arc through the air in smooth even loops. They read
  as wire, not wood.
- Fine roots are smooth: the flat-faced pieces do not show at that girth.
- Roots run to the edge of the ground they are given and stop there.
- `grip` is a number I chose by eye at 0.62. Nothing derives it.

Run 021, continued. Said of the result: better, but the roots are about
twice too long and still about 70% too thick where they start.

Both taken as given. The length is halved (`roots` 1.1 to 0.55). The
girth took three tries to get right, and the last two were instructive.

- Thinned the whole root by 1.7, collar and all. The roots came out as
  claws and the trunk ended in a cliff: it was thick, and then eight thin
  hooks, with nothing between. Also the divisions stopped, because a root
  that thin never reaches the girth a part needs to be worth having.
- So: thin the *run*, not the start. A root now leaves at the trunk's own
  girth and narrows to `grip` (0.36) of it within `flare` (0.06, under a
  trunk's width). The wood is continuous out of the trunk, as a buttress,
  and thin along the ground. Divisions take it down further: a root is a
  third of its leaving girth half way along, and most of that is the
  parting, not a taper.

So what was 70% too thick was the root as it runs, and the start wanting
to stay thick was the only thing holding the trunk and the ground
together. Thinning both at once broke the join and I could not see why
until I put them back one at a time.

      girth where a root leaves the trunk   0.059  (the strand's own, 0.063)
      girth half way along                  0.014
      length                                0.52   (was 1.0)
      roots crossing a ring, at most        0.07 to 0.30 of the trunk

`sketch/page9.png`, `-foot`, `-from-above`, `-cut`; `sketch/page11.png`,
`-other-side`, `-from-above`. Page 7's four trees unchanged to the last
digit — nearly not: on ground almost every root now goes into it at its
end rather than running out to a point, and the first way I wrote that
changed the one random draw that every flat root also makes, which moved
two of the four. The draw is now the same and only the threshold differs.

Wrong, or not there:
- A few roots still arc through the air in smooth even loops.
- The cleft tree has little to grip and comes out sparse.
- `grip`, `collar` and `flare` are three numbers set by eye against one
  judgement. Nothing derives them, and they are not independent.

## The thick roots were not roots: a torn join

Said: still way too thick, way; clearly a problem balancing the start and
the taper; colour the roots to see where I believe they start.

Colouring them answered it in one look. Roots are now tagged with a layer
of their own (6, and 7 for a root that parted off a root) and the
sketchbooks colour them. In `sketch/page9-roots-coloured-fault.png` the
root is the red: thin, short, and beginning well out from the trunk.
Everything thick between — the heavy slabs splaying from the foot that I
have been told about four times and have been thinning the wrong thing to
mend — is **trunk**.

What it was. A strand's root is walked, and its trunk part stands off the
bundle's centre line. Those are two frames: the root's goal is the places
it was walked to, the trunk's is the line. The settling holds a strand's
shape against tension by its distance from its goal, and read across the
join that step is a stretch. So the tension pulled the two halves apart
every pass. The join opened to 0.135, four times a step, and the piece
bridging it was drawn as a slab as thick as the trunk, lying out where
the root should have been. Measured:

      step across the root/trunk join   0.135   (a step is 0.035)
      after                             0.042

Mended by writing the held shape in one frame all along a strand: a
walked root's own line, moved to meet the trunk's without a step. The
root then runs evenly from the collar out to its tip, and the trunk is a
column that flares into roots instead of standing on splayed boards.

Three rounds of thinning roots were aimed at this and missed it:
`grip`, `collar`, `flare`, the halved length. They were not wrong — the
roots were also too thick and too long — but none of them could have
fixed it, because the thing complained about was not a root. I should
have coloured the layers at the first "too thick", not the fourth. The
tool was already there: the layer tint has been in the viewer since the
bark work.

Where it stands now (`sketch/page9.png`, `-foot`, `-roots`;
`sketch/page11.png`, `-other-side`, `-roots`; `runs/021-girth/girth.png`):

      roots crossing a ring, at most    0.11 to 0.13 of the trunk
      with grip and collar off          0.69

Page 7's four trees unchanged to the last digit (they have no ground, so
no walked root and no second frame).

Wrong, or not there:
- At 0.11 of the trunk the roots may now be too slight rather than too
  heavy: three rounds of thinning were aimed at a fault that was not
  theirs. `grip` raises them without touching anything else.
- The trunk's strands pull in tight at the foot now that nothing holds
  them out. The flare is the roots leaving, not the trunk spreading.
- A few roots still arc through the air in smooth even loops.

## Where a root starts: the colouring was lying

Said, over the coloured picture, with the heavy blocks at the foot ringed
in red: we clearly disagree on where the roots start; those are what I
consider roots; and if we don't control those we can't taper them.

We did not disagree. Those blocks are the kernel's roots — the first
three or four steps of the walk, at the strand's full girth, before the
collar has narrowed. The colouring said trunk because a drawn piece runs
over several steps and I tagged it by its far end, so the one piece that
spans the root/trunk line was tagged trunk — and that piece is the whole
flare. I had been handed the right evidence and labelled it wrong, then
reported to the person who was right that they were looking at trunk.

Two changes:
- A drawn piece never runs from root into trunk. They are different stuff
  and tapered differently, so a piece now ends at the line. The colouring
  is then true, and `sketch/page9-roots.png` shows the root beginning
  where it was ringed.
- The collar taper runs over `flare` 0.18 instead of 0.06. At 0.06 it was
  under two steps: the root was at the trunk's girth, then abruptly thin
  — a block with a wire out of it, which is what was being ringed. Over
  0.18 the girth falls 0.060, 0.055, 0.043, 0.032, 0.023, 0.016, 0.011
  along the first seven steps: a cone out of the trunk.

      roots crossing a ring, at most   0.26 to 0.29 of the trunk

Page 7's four trees unchanged to the last digit.

Wrong, or not there:
- The flare is still the only thing that widens the trunk's foot. The
  trunk's own strands pull in tight; nothing spreads them.
- Where a root ends is still its own length running out, not anything
  about the ground it is in.
- A few roots arc through the air in smooth even loops.

## How a root tapers, and an arc that corners

Said: the arcs through the air are wanted but must be angular; and the
taper is horrible — you know what a tree looks like.

**The taper.** What I had was a cone: the girth fell smoothly from the
trunk's to a thin running girth and then a long thin tube ran out. That
is a carrot. A root does not taper away along its length. It keeps its
weight between forks and steps down at each one, and nearly all of its
thinning happens at those steps. What it does at the trunk is not taper
but flare.

So, three things in place of one:
- flare: it leaves at the trunk's own girth and is down to its running
  girth within `flare` (0.07, under half a trunk's width).
- run: it holds that girth, losing only `waste` (a quarter) over its
  whole length.
- fork: `grip` raised from 0.36 to 0.62, so there is weight to divide,
  and roots now part to three levels instead of two. 8 roots at the foot
  become 22 to 24.

      girth from the trunk outward, one root
      0.060 0.057 0.040 0.031 | 0.029 0.027 0.023 0.019 0.017 | 0.017 0.016 0.016 0.016 0.015
      flare                     steps at forks                  run

      roots crossing a ring, at most   0.23 to 0.29 of the trunk

**The arc.** The span was the sagging curve that found the landing — a
parabola, because that is what I used to probe for ground. Wood does not
sag. The probe still finds where it lands, but the span is then laid as
two or three straight runs with a hard bend between them, kinked out past
the curve so the corners stand proud: up and out, across, and down onto
what it lands on. The drawn pieces already end at a root's turns, so each
leg is its own piece.

Broke on the way: leaps began firing on level ground. The test for "the
ground falls away" compared the root's height to the height it wanted,
which is true of every root while it is still coming down — so roots
arched into the air at the foot and the trees stood on spider legs. The
test now compares the ground ahead with the ground underfoot, and no leap
may begin until the root is down. On level ground nothing now rises more
than 0.035 above the trunk's base.

`sketch/page9.png`, `-foot`, `-from-above`; `sketch/page11.png`,
`-other-side`, `-foot`. Withdrawn:
`sketch/page9-foot-carrot-taper-withdrawn.png`. Page 7 unchanged.

Wrong, or not there:
- The roots radiate evenly: eight families spaced by angle round the
  foot, so from above it is a starburst. Nothing clusters them.
- Between forks a root is a smooth tube. The flat-faced pieces are there
  but at that girth they hardly show.
- A root ends where its length runs out, not for any reason in the ground.

## The foot stands high; roots come away in bunches

Given: a bonsai rooted over a rock, and a tree on a bank the rain has cut
away. Said: the clustering is wanted; and the floor of the tree has its
weight too low. In a bonsai, and in a tree on eroded soil, the start of
the tree is higher up, which makes it feel lighter and more alive — the
soil it sprouted in has sagged away and the roots have followed it down.

Taken as the rule: the foot is not where the ground is. The trunk begins
`perch` of its own foot radius above the ground (1.9, where it was 0.6),
and the roots run down to the ground from there. What holds the tree up
is the descent, not a flat plate.

Four things that took:
- `perch` 1.9. The trunk's base now stands 0.38 above the ground on a
  foot 0.4 across: about a trunk's width up, as in the bank photograph.
- The descent lengthens with the height: `dive` plus `slant` (0.75) for
  every bit the foot stands above the ground, so a perched tree comes
  down on a slope (54 degrees) and not a cliff.
- Roots leave in bunches, not evenly all round. `clumps` (3) ways out of
  the foot, and a root is pulled `cling` (0.88) of the way to the nearest.
- The families that own the roots are cut at uneven places round the
  bundle, so the foot has a few heavy legs and some slight ones: girths
  0.079 down to 0.039 on one tree, where they were all much of a size.

Broke twice on the way, both the same kind of error — a length counted in
the wrong units.
- The descent came out at 73 degrees instead of the 45 asked for: a step
  was counted as `ds` toward the distance walked when it also dropped, so
  the walk thought it had gone less far than it had and forced the height
  down harder. Counted as real distance now.
- With the foot raised, the roots forked while still in the air and the
  tree stood on a palisade of straws (32 of them). A root now does not
  divide until it is down, and its descent counts little toward its
  length, as going down a face already did. 8 legs, parting into 6 to 10
  once they are in the ground.

`sketch/page9.png`, `-foot`, `-from-above`; `sketch/page11.png`,
`-other-side`, `-foot`. Withdrawn:
`sketch/page9-foot-low-withdrawn.png`. Page 7 unchanged.

      roots crossing a ring, at most   0.32 to 0.39 of the trunk

What it does: on level ground the trunk stands on legs that arch down and
spread, heavy on two or three sides. On the boulder it straddles the
stone as the bonsai does.

Wrong, or not there:
- In the bank photograph the roots are flattened plates that are one mass
  at the trunk and divide only lower down. Mine part at the flare and
  stay parted: there is no skirt.
- Nothing has sagged. The tree is perched because it is told to be, not
  because anything was taken from under it.
- The legs still arch in much the same way as each other.

## A skirt, legs that differ, and a reason to be perched

Kept going on my own list rather than coming back: the foot had no skirt,
the legs all arched alike, and the tree was perched because it was told
to be.

**The skirt.** Where a root leaves the trunk it is not a cord but part of
a cone. Over its first ten steps a root is now drawn wide enough to meet
the legs either side of it (how far that is, found the same way the mass
rule finds its neighbour), and a step or two out it is its own girth
again. So the foot is one flaring body that divides lower down, as the
bank photograph's is.

First try, which did not work and is worth writing down: I let the trunk's
mass rule run down into the root's first steps, expecting it to fill
between the legs. It filled downward instead. The mass rule reaches along
the way a strand faces away from its own bundle, and a root on the ground
faces up, so "toward the middle" is into the soil. It had to be done
across the root, not under it.

**The legs.** Each comes down at its own steepness now (0.55 to 1.45 of
`slant`), so one drops and the next runs out shallow.

**The surface.** A root's drawn pieces are half as long as a trunk's. At a
root's girth the old length was eight times the width, which is a smooth
tube with no flat faces on it.

**The reason.** The perch had no cause: the tree stood high because a
number said so. Page 11 has a fifth site, `on a bank the rain has cut
away`: the ground is a slope with a hollow taken out of it under the
tree. The ground vocabulary gained `cut(ground, shape)` — what is left of
the ground once that shape has been taken out — which is the first thing
in this work that takes something away rather than adding it. The tree
stands on the lip with its roots reaching over the cut.

      roots crossing a ring, at most   0.24 to 0.42 of the trunk

`sketch/page9.png`, `-foot`, `-from-above`; `sketch/page11.png`,
`-other-side`, `-foot` (five sites). Withdrawn:
`sketch/page9-foot-no-skirt-withdrawn.png`. Page 7 unchanged.

A note on method. Putting a comment at the end of a line that still has
code after it has silently deleted that code five times in this work, and
cost a render each time (three minutes, and once a whole wrong reading of
a picture). There is now a check for it, `runs/021-girth/lint.js`, run
before each render.

Wrong, or not there:
- The hollow on the bank is a clean round bowl. It reads as a crater, not
  as something water did.
- The skirt webs between legs that are far apart on one of the four,
  where it should have given up and left them separate.
- A root still ends where its length runs out.

## A cliff is not an invitation

Said of the cliff tree: it looks weird, that is how potatoes grow — known
for their aggressive root journeys when no moisture is found.
(`sketch/page11-potato-roots-withdrawn.png`.) Five roots went over the
lip and ran straight down the rock in parallel strands to the bottom.

Two rules were wrong, and both said the same thing: nothing in the walk
knew the difference between ground a root can lie in and rock it can only
hang on.

- A root scored a step partly by how far downhill it went. On a vertical
  face every step is maximally downhill, so a cliff was irresistible: not
  a choice between ways, a sink that took every root on that side. It now
  also scores how flat the ground is where it would put its next step,
  and strongly: `hang` (0.12) is all that is left of a face's appeal.
- Going down a face cost a root almost nothing of its length — the rule
  that lets a root cross a step in the ground and carry on. Over a cliff
  it meant a root ran to the bottom however far that was. A face now
  costs what any other ground costs. Only coming down to the ground from
  the foot is still free.

And the site put the tree on the very lip, where its roots had nowhere
else to be. It stands back from it now, by two of its own foot widths.

`sketch/page11.png`, `-other-side`, `-foot` (five sites). The tree at the
cliff keeps its roots on the flat and sends two over the edge. The one on
the boulder still comes down the stone, which was the thing to be careful
of: the stone's sides are not sheer and the ground is close under them,
so a root there is never far from somewhere to lie. Page 9's trees and
page 7's are untouched — on level ground neither rule can fire.

Wrong, or not there:
- The two roots that do go over the lip still hang nearly straight. A
  root on a face ought to work across it, finding ledges.
- Nothing prefers the lip itself, where in a real cliff-edge tree the
  heaviest roots run along the edge like a hem.

## On a face a root braces

Said: roots should go over the cliff, or even through it, but then turn
angularly back into it or up against it — force and grip, an organism
fighting for its place in the wilderness. The entry above had made them
keep off the face altogether, which answers the potato but not this.

Three rules, which together are one: what a root does on a face is not
what it does in soil.

- **Which roots go.** Keeping every root off a cliff and letting every
  root down it are the same mistake, a rule that tells them all the same
  thing. Each root now has a disposition: most turn and run along the lip
  where the soil is, and a `bold` one (0.35 of them) commits to the face.
- **What it does there.** It braces. It works across the fall line in
  runs of `brace` (0.12), turning hard at the end of each so the turns
  are corners and not a curve, and the runs carry it down: across and
  down, across and down. On a face it can choose a turn of up to 75
  degrees, where in soil it may only lean 17.
- **It bites.** Its standoff from the surface goes negative on a face
  (`bite` 1.8 of its own girth), on a wavelength of its own, so it is
  pressed into the rock and comes out again further along. That is the
  "or through even".

And a root working a face spends half its length doing so, where it
spends all of it in soil — it is gripping, which is the point, not
travelling.

`sketch/page11.png`, `-other-side`, `-foot`. At the cliff one root goes
over the lip and works down the face to the ground in corners, half
buried as it goes, while the others hold the flat. On the boulder the
same rule puts roots down the stone's sides. Withdrawn:
`sketch/page11-no-grip-withdrawn.png`.

Page 7's four trees are unchanged. Page 9's are not, and this is worth
recording: nothing in the rule touches level ground, where a face cannot
occur — but asking each root whether it is bold draws a random number,
which moves every draw after it. The trees are the same in kind and the
pictures are remade (`sketch/page9.png`, `-foot`, `-from-above`). Page 7
escaped only because it has no ground at all, so the walk never runs.

Wrong, or not there:
- A root that bites into the rock does not do anything there. It is a
  wave in its depth, not a crack it has found and gone into.
- Nothing prefers the lip, where a cliff-edge tree runs its heaviest
  roots along the edge like a hem.
- Bold is drawn per root and nothing about the tree or the place changes
  how many are bold.

## The hook

Given a drawing: a tree on a block, roots running out over the top and
draping off both edges, and the one that goes down the face turning back
against the rock at its end. The end is where it shows.

A root that has gone over an edge no longer simply stops where its length
runs out. From `hookAt` of its length, different for every root (0.5 to
0.88, so they do not all turn at the same depth), its heading turns back
up the face, and the bite holds hard the whole way, so it ends clawed
into the rock rather than dangling off it. That is the whole of "revert
back into the cliff": a J, not a hair.

`sketch/page11.png`, `-other-side`, `-foot`. At the cliff several roots
go over the lip, at different depths, and each turns back against the
face. On the boulder one goes right under the stone and takes hold on its
underside. (`sketch/page9.png`, `-foot`, `-from-above` remade.)

And a thing about the work itself. Every new question asked of a root on
ground — is it bold, where does it hook, how steeply does it come down —
was drawn from the tree's own stream of numbers, so each one moved every
draw after it, and the level-ground trees changed although no rule of
theirs had. Twice I remade their pictures for nothing. A root's behaviour
on ground is now drawn from a stream of its own, one per root, seeded
from the tree's seed and the root's number. Page 7 had been safe only by
accident: it has no ground, so the walk never runs and never draws.

Wrong, or not there:
- A root that bites into the rock still does not do anything there. It is
  a wave in its depth, not a crack it found and went into.
- Nothing prefers the lip, where a cliff-edge tree runs its heaviest
  roots along the edge like a hem.
- How many roots are bold is a fixed share; nothing about the tree or the
  place changes it.

## Eyes

Said: it does not need to do anything, it has to look immersive, it has
to look good. For instance: roots that sprout outward and merge back into
the main root again. Nothing to do with the soil; it looks good.

Built, and it is the first thing here put in for no reason but that. A
root parts from itself and comes back: a stretch of it sprouts to one
side, arches up off the ground and merges into the same root further
along, leaving a closed eye of wood with daylight through it. It takes a
share of the root's section between the two joins, so the root is thinner
through the eye and whole again beyond it, and both of its ends are
pinned to the root each pass, so the two never come apart. Three to five
on a tree.

Took three goes, all of them about where and how big:
- Flat on the ground. The eye lay in the surface, so from any angle it
  was a sliver, not a hole. It arches up off it now, by two or three of
  its own girths.
- Too many and too near the foot, where the skirt widening already fills
  between the legs: the foot webbed shut into a tent. They sit further
  out along a root now, where the legs are separate and a hole can be
  seen against the ground.
- Then none at all, because I placed them by counting from the wrong end
  of the root (index 0 is the tip, not the foot) and every one fell off
  the end. Placed from the outer end now.

`sketch/page9.png`, `-foot`, `-from-above`; `sketch/page11.png`,
`-other-side`, `-foot`.

Wrong, or not there:
- An eye is a clean arch. A root that did this would be lumpy at the two
  joins, where the wood of the two has run together over years.
- Only roots get them. A limb could.

## Eyes, mended: lumpy at the joins, and limbs get them too

Both faults from the entry above, agreed and taken.

**Lumpy at the joins.** An eye was a clean even arch — a handle stuck on.
Where wood parts and merges, each piles against the other, so now: the
eye is heaviest where it leaves and lightest at its middle (it was the
other way round), and the wood it leaves swells by a third over four
steps at both joins. The joins read as grown rather than glued.

**Limbs get them.** The eye is built from any stretch of any strand now,
not only a walked root: on the ground it is laid on the surface, in the
air it arches off the limb's own side. Three to four of each a tree.

Where a limb's eye goes took two goes. Out on a twig it is lost among the
other twigs; near the trunk the wood is one mass and swallows it whole.
It sits on a bough: far enough out that the strands have parted and the
limb is its own body, thick enough to be worth looking at (girth 0.018 to
0.05), and half as big again as a root's, to be seen at all up there.
Even so it reads less clearly than a root's eye, because a crown is busy
and a root's eye has the ground behind it. That is the honest result, not
a fault to tune away.

Page 7's four trees now carry `eyes: 0` in their recipes. They are the
record of what was approved and are kept as they were; eyes came later
and belong to the grown trees. Fingerprint back to `e387ada36c`.

      roots crossing a ring, at most   0.24 to 0.47 of the trunk

`sketch/page9.png`, `-foot`, `-crown`; `sketch/page11.png`,
`-other-side`, `-foot`.

Wrong, or not there:
- A root that bites into rock still only makes a wave in its own depth.
  Nothing there is a crack it found.
- Nothing prefers a cliff's lip, where a tree runs its heaviest roots
  along the edge like a hem.
- How many roots are bold is a fixed share, and so is how many eyes a
  tree has. Neither answers to the tree or the place.

## Roots answer to the ground: a lip to run along, a seam to take, and boldness that answers to the place

The three faults left standing in the entry above, all agreed. Each one was
the same complaint in a different place: the root was deciding things that
the ground should decide.

**A lip to run along.** A root now feels around itself for ground that has
gone from under it: a ring of eight feelers at 0.11 and 0.24. Where the
ground falls away near by but not underfoot, that is a brink, and a root
that is not going over turns and runs along it. The heavier the root the
more it prefers to: `brink` carries the root's girth squared, so the slight
ones go over the edge and the heavy ones hem it. Two things were needed
beyond the preference itself, and without them the rule did nothing at all
(the first two attempts moved the paths by less than the eye could tell):
the brink has to damp the root's urge to get away from the tree, which
otherwise simply carries it over; and a root at a brink may turn hard, the
wide fan of directions it already had on a face, so that it corners onto
the lip instead of curving over it.

**A seam to take.** Where a root bit into rock it made a wave of its own
length and nothing more. Now its depth is set by how hollow the ground is
under it, which is the ground's business and not the root's: in a hollow it
sinks, over a rib it rides proud, and two roots crossing the same seam dip
in the same place because the seam is the rock's.

Seeking one took four tries and is the most instructive thing in this
round.

- Curvature, measured by sampling the surface around a place. It works
  under the root, for depth. For seeking it is worse than useless: read
  from the flat *beside* a crack, a crack reads as a ridge, so every root
  shied away from the cracks it should have taken. The sign was right and
  the meaning was backwards.
- A seam is better found the way the lip is found: ground gone from under a
  place out that way, which comes back. A drop that goes on and on is a
  lip; a dip with rock beyond it is a seam. Same eight feelers, no extra
  cost.
- What counts as a seam was a fixed size (a dip over 0.045). Only cracks of
  about that one width were ever taken. It is the root's own girth now, so
  a slight root takes a crack a heavy one cannot feel and could not have
  lain in anyway.
- And it steers by the ring, not by a reading 0.07 ahead that no two
  candidate directions could tell apart.

`runs/022-seams/` has the experiment: one crack across a slab, the rule off
and on, over twelve seeds.

      crack radius 0.036    root length on the crack   5.7% -> 9.5%
      crack radius 0.070                               8.6% -> 13.8%

About two thirds more, with the spread between seeds as big as the gain.
Over a wood you would see it; on any one tree you may not. That is the
honest size of it, and it is smaller than the pictures first suggested.

Two measures were wrong before that one, both of them quiet about it:

- How much root lay *inside* the groove read 1-4% whichever way the rule
  was set, while the pictures plainly differed. A root running along a
  crack rides on it; it is not in it.
- The first ground was a slab with three crossing cracks. Their own width
  covered a fifth of it, so a root was within 0.06 of a crack by chance,
  and the measure sat at 22% with the rule off. Nothing could have shown
  there. The test ground has one crack now, where the baseline is 5%.

I believed, from those pictures, that roots were plainly following the
cracks, and said so to myself twice before the baseline said otherwise. The
picture is the judge of whether a thing looks right. It is not the judge of
whether a rule did anything: for that it has to be the same picture with
the rule off, and a count.

**Boldness that answers to the place.** How many of a tree's roots will
risk a face was a flat 35%, the same on a lawn as on a boulder. A tree now
looks at what it has: a ring about the foot, how much of it is ground it
could lie in rather than hang off, and how much of that is not far below.
Where there is soil, few roots take a face; where there is not, most must.
On these sites it comes out at 81% good ground on the cut bank, 63% on the
slope, 56% at the cliff edge, 50% on the boulder, 44% in the cleft. And it
is the slight roots that go over, since a heavy one is held back by the
same weighting that puts it on the lip.

**An eye costs a root a fifth of its section**, so only a root that can
spare it gets one: the chance now rises with the root's girth against the
trunk's, and the slight ones have none. Page 9's trees have fewer eyes
than they had, on heavier wood. Their roots and limbs are unmoved -- the
lines fingerprint exactly as before -- and page 7's four are untouched.

A sixth site, `on cracked rock`: a tilted slab with three cracks cut into
it. The other five have almost nothing concave in them, being faceted rocks
and tilted planes, so there was nothing for a seam rule to find; the new
rules only have something to answer to where the ground has something to
say. That is not a fault of the rule but it is a limit on where it shows.

Two things I had to undo on the way:

- A perfect plane read as hollow by 1e-17 of float noise, which was enough
  to move every root a little and make a fingerprint useless. Below
  anything real, it is flat now.
- The measurement script read one step past the end of a strand and
  reported a not-a-number in the wood. There was none. Before believing a
  fault in the thing, check the instrument.

      roots crossing a ring, at most   0.15 to 0.45 of the trunk
      seam felt, by site               2% slope, 4% bank, 11% boulder, 19% cracked rock, 37% cleft

Wrong, or not there:
- A root takes a seam, but nothing about the rock's own grain: a crack is
  wherever the ground happens to be hollow, and the rock has no bedding, no
  direction, nothing a seam ought to run with.
- The hem is a preference for a brink, not for a particular brink. A tree
  on a spur hems both sides equally; it has no sense of the shape of what
  it is standing on.
- A bold root goes over a face. It still has no sense of what is at the
  bottom, and reaches it only because the ground happens to be there.

## Roots are stiff: a line held, a corner taken, a knuckle at the bend

The roots read as tentacles. Tepid stings, jellyfish: no rigidity of their
own, which is the one thing a root has to have.

The cause was in the walk, and it was not tautness. Every step turned a
little: a rolling curvature, damped and re-randomised, kept inside what the
girth allowed. However far such a thing wanders it can only make a curve,
and a curve is what something limp makes. (This is the same lesson as the
branches' elbows, from the other side. There the fault was too little
turning, here too much of it, and the answer is the same both times:
put the turning in one place and let the rest be straight.)

So a root now holds its line. It goes straight -- the heading it has, laid
on the ground, which bends only as the ground bends -- for a run as long as
it is thick: a heavy root holds its line a long way, a slight one turns
often. Only at the end of a run does it look around, from a fan of nine
ways out to 75 degrees either side, and take the best. Then it holds that.

Two things follow from the corner, and they are what makes it read as
strength rather than as a zigzag:

- **The knuckle.** At the bend the wood piles up and presses into the
  ground: wider by up to half again over three steps, and sunk by half a
  radius more. The harder the corner the bigger the knuckle. A corner is
  where a root is holding on, and this is what the corner is for.
- **The depth is held along a run.** It was a slow sine along the root's
  own length, which is more wandering of the same kind. It is flat along a
  run now and steps at the corner, so the knuckle is a step down and not a
  swell on a wave.

Lengths, by picture, on the cliff tree:

      run 0.10   many corners, which average back into a curve: the thing
                 the change was for, undone
      run 0.16   a thigh, a knee, a shin, a foot -- kept
      run 0.24   long bones, few joints: a stick insect

Two more changes in the same direction, both by eye and then checked:

- **Mass.** `grip` 0.62 -> 0.8. The roots were wiry for their length. At
  the most loaded ring the roots now come to 0.81 of the trunk's section,
  where they came to 0.45 -- nearer what the pipe model would say, and
  still inside the rule that they may not exceed it.
- **Blunter feet.** The taper ran over the last 22% of the length down to a
  tenth of the girth, which left a long wiry tail. It is the last 13% down
  to a quarter: the limb carries its weight out to the foot and then ends.

What this costs: every tree on ground is re-walked, so page 9's roots and
limbs are not the lines they were. Page 7's four are untouched (they have
no ground, so nothing walks) and fingerprint exactly as before.

Wrong, or not there:
- The corner is chosen in the plane of the ground. A root's bends are all
  in plan; nothing knees downward into the soil except where the ground
  itself falls, so from the side a root is still a fairly even descent.
- A knuckle is a swelling of the whole section. The wood ought to pile on
  the outside of a bend and be drawn thin on the inside, which needs the
  line moved and not only the girth.
- The eyes are still smooth arches, laid out by sine. Against roots made of
  straight runs they are now the limpest thing on the tree.

And the eyes with them: an eye of wood is two straight runs out and back
with corners, not a sine arch, and the wood piles at its two bends as it
does at a root's. The proportions of the trapezoid come from the share of
the section the eye took, so no two are alike.

      page 9's lines, from here   1f56c8eb6f 4cf2326b26 88b7a470c3 9c164ef91a 1a82562001
      page 7's four, unchanged    e387ada36c 17dc01b122 a61f129179 b2eac9db5f

## A root is a beam, not a strap

"The starting shape is a ribbon. That makes the root a ribbon. What happens
if you place a ribbon on a surface? It drapes over it." Which was right,
and was a fault in the wood and in the walk, not in the line. The last
round made the line stiff; the stuff on it was still a strap.

Two things made it a strap, and they were both deliberate once.

**The pieces were cut short.** A root's pieces were halved in length,
because at a root's girth a long flat-faced prism laid along a curve shows
no face: it cuts the curve and has to be sliced to follow it. But the line
is not a curve any more. A piece can now be a whole run of it: a long
prism, ended at the corner, so a root is a chain of beams meeting at
knuckles. This is the first thing that reads as material with any stiffness
in it, because a face is at last long enough to catch the light along.

**It was laid to the ground at every step.** That is what draping *is*.
A stiff thing is planted where it corners -- that is what a knuckle is for
-- and between knuckles it holds its line: it stands on the high places and
spans the low ones, as far off the ground as a couple of its own
thicknesses and no further. It holds on the way down as well, so a root
does not slide down to the ground but comes down in steps, on its knuckles,
with the spans between riding high.

Tried first and withdrawn: giving a root its own section, narrow and tall
instead of wide and flat, on the thought that a blade standing on edge
resists what a strap lying flat does not. At a root's girth, and with the
surface smoothed as it is, a near-square section reads as a *tube* -- it
lost the flat faces entirely and came out rounder and limper than the strap
it replaced. The section was not the thing. The length of the faces and
whether they touch the ground were.

Page 7's four are untouched: a tree given no ground has no walked root, so
what is below its foot keeps the short pieces it always had, and the
gate is on the ground, not on the strand. I checked this by picture after
finding that the kernel fingerprint would not have caught it -- it
fingerprints the lines, and this round changes only the wood on them.

Wrong, or not there:
- The beam spans a hollow and stands off the ground, but nothing is holding
  it there. It is stiff in the way a laid plank is stiff; there is no sense
  of it being sprung against anything.
- A knuckle is where the root touches, and a span is where it does not, but
  the wood is the same stuff in both. A real one is scuffed and flattened
  where it bears.

      page 9's lines, from here   d32867d9a7 802cb84e69 436e4cee59 53b34326a7 30ac9d0ac6
      page 7's four, unchanged    e387ada36c 17dc01b122 a61f129179 b2eac9db5f

## Withdrawn: the heavier roots of the entry above

"Now the excessive huge girths have returned." They had, and the entry
above put them there. Two mistakes, one of them worse than it looks.

**`grip` 0.62 -> 0.8 was too much.** It was chosen because the roots read
as wiry, and it was checked against the budget, which it passed: 0.81 of
the trunk's section at the most loaded ring, nearer the pipe model than the
0.45 it had been. The number was right and the tree was wrong. What the
budget cannot see is that the beams of the same round lifted the roots off
the ground, so more of each root shows than before at the same girth: the
same number now looks half again as thick. A measure taken before a change
does not carry across it.

**And it broke an invariant that was written down.** The comment on the
collar says `collar` x `grip` is about 1, the two set together: a root
leaves the trunk at its own share of the section and is down to its running
girth within `flare`. I changed one and not the other, so the product went
to 1.28 and every root left the trunk 28% over its share. That is exactly
the "they start about 70% too thick" fault from the roots entries, come
back by a different door. A number with a stated relation to another is
not free to move on its own, and I read the comment, wrote the change
underneath it, and did not apply it.

So: `grip` 0.5, `collar` 2, product 1.0 again, chosen by picture against
0.42, 0.5, 0.55, 0.62 and 0.8. Mass where a tree carries it -- the foot
spreads into broad buttresses -- and slim along the root, which is the
proportion the heavier setting had inverted.

      heaviest root, against the trunk's radius   0.24   (0.34 at grip 0.8)
      roots crossing a ring, at most              0.40 of the trunk's section

The knuckles are kept at full strength: tested at 0.3 and 0.55, and the
smaller one takes away the character without taking away any bulk worth
having. The girth was never in the knuckles.


      page 9's lines, from here   b1cb17889f 0736abf4f0 89ee38b16e 561483e938 b15cb8ba77
      page 7's four, unchanged    e387ada36c 17dc01b122 a61f129179 b2eac9db5f

## Roots articulate: a hand taken at each knuckle, kept or changed

"It really has to snake", and then: "it doesn't just have to be zigzag,
they can also curl, let the roots articulate freely."

The first attempt was a zigzag and only a zigzag: a root that alternates
hand at every knuckle, with shorter runs between them. Twice wrong.
Shorter runs are the old trap -- corners every other step average back
into the curve the corners were for -- and strict alternation is a
sawtooth, which is one shape, not freedom.

What is there now is a degree and a habit, both drawn for each root.

- **How freely it articulates** is a number, not a kind: a slight root
  articulates more than a heavy one, which holds its line. It changes what
  the root is willing to pay for a turn (the straight-ahead bonus goes, the
  penalty on a big angle nearly goes) and adds a push toward the hand it
  has taken.
- **Its habit** is whether it keeps that hand at the next knuckle or
  changes it. Kept, successive turns carry it round into a curl or a hook;
  changed, it zigzags. Most roots do some of both, and the habit is the
  root's own, so one tree has both kinds in it.
- And how far it swings is not the same twice: some knuckles are nearly
  straight, some are hairpins.

A root that articulates takes **longer** runs between its knuckles, not
shorter: fewer, harder turns. With shorter ones the curls came out smooth
and the thing was a tentacle again, which is what the whole of the last two
rounds was about. The rule that keeps it stiff is the same rule that lets
it wind: a held line and a hard corner.

It is also given a little more length (12%) for the same reach, since what
it spends going sideways it would otherwise spend going out. That was 50%
at first, which simply made more wood: the trees grew a third more root
and most of the gain was in the thin ends.

      roots crossing a ring, at most   0.32 of the trunk's section

Measured and discarded on the way: the share of root length thinner than a
wire. It came out at 45-60% and barely moved whatever I did, because what
it was counting was slight roots, which are meant to be slight. A rule to
end a root when it had "run out of substance" was written against that
number and then removed: it fired in the last 1% of a root and did nothing.
Two rounds running, a number has sent me after the wrong thing.

Wrong, or not there:
- A curl is a curl in plan. Nothing lifts off the ground and comes back
  down in the middle of a run, which is what a root does when it crosses
  another one.
- The habit is fixed for the whole length of a root. A real one wanders
  loosely where there is nothing in its way and turns hard where there is;
  the ground decides nothing about how much it articulates.

      page 9's lines, from here   2ecabc8f7b 9b5ddcdc69 b9c92f8e4f a540462735 46492b392d
      page 7's four, unchanged    e387ada36c 17dc01b122 a61f129179 b2eac9db5f

## The knee pushed out, and bark on the roots

Three changes, one small and two that had been hiding in plain sight.

**The knee.** A knuckle swelled evenly, which is a bead on a string. The
corner's vertex is now pushed out along the bisector of the exterior angle,
by a little over a third of a radius at a hard corner, so the wood piles on
the outside of a bend and the inside is drawn tight. It is a modest effect
-- half of what I hoped -- but it is the right half: a knee rather than a
bead.

**Bark was never on the roots at all.** The cells it is made of were seeded
from above the foot only. Every root on every tree was bare wood against a
plated trunk, which is half of why a root read as something peeled, and I
had been looking for the cause in the shape for two rounds. Roots carry
bark now, barred within six steps of the foot (the flare stays clean) and
off wood too thin to hold it.

**And the grown trees had almost no bark anywhere.** Counting the cells
found 108 on a tree of page 11, of which 10 to 14 were lit -- one swathe,
or on the cliff tree none at all. Two causes, both the same mistake:

- The cell size, the sheet's thickness and what counts as wood too thin to
  carry bark are absolute numbers, tuned against a trunk of radius 0.27.
  A grown tree's trunk is 0.16 to 0.25, so nearly every place on it was
  "too thin". They scale with the trunk's own radius now, and never up, so
  the trees the numbers were set on are untouched.
- What counts as broad wood was measured over *all* the cells, and the
  broadest cells are on the foot -- which is barred, being the flare. The
  foot set a mark that the rest of the tree could not reach, and barred
  itself out of the measurement it had set. It is measured over the wood
  that may actually carry bark now.

      bark cells on a page 11 tree, lit   10-14  ->  17-46
      page 7's four                       pixel for pixel as they were

Page 7 is held to the old reading of both rules, as it is held to the old
everything. That is three rules now that are gated on whether a tree was
given ground (the beam pieces, root bark, and this), which is a fair
description of what separates those four trees from the grown ones, but it
is a seam in the code and worth saying out loud.

Wrong, or not there:
- The bark on a root is the trunk's bark at a smaller size. A root's bark
  is a different stuff: thinner, stretched along, and it goes scaly where
  the root enters the ground.
- Bark still stops at a hard edge on open wood. Where a swathe ends on a
  root there is no reason for it to end there.

A root's bark is now its own stuff: it tears nearly twice as far along the
root as a trunk's does across it, so what lies on a root is long strips
running with it rather than the trunk's broad patches, and the sheet is
half as thick. The far thin roots stay bare, which is the contrast that
makes the barked wood read as covered.

And the seventh time: a replacement line of mine ended with a comment, and
the brace that closed the block was pushed out past it and swallowed. The
check in `runs/021-girth/lint.js` did not catch it, because the check was
written for a comment put after unfinished code, and this was code put
after a finished comment -- the same accident from the other side. It
checks both now.

## Roots divide near the foot, not out in the field

"I don't like it when the roots fork late, that feels like potato rhizome
again." Measured, that was fair: a division happened at a median 0.46 of
the way out along the roots' reach and sometimes at 0.77, and what parted
took two thirds of the section it left. A root running most of its length
and then splitting half of itself off is a rhizome. A tree shares its
section out near the foot and fines down from there.

Three things, and the third is the one that mattered.

- **Divisions are crowded into the first part of a run.** Where one may
  happen was 0.1 to 0.75 of the way out; it is 0.06 to `forkBy` (0.42) now,
  and the steps between are half what they were, so several fit in the near
  part instead of being spread the whole length.
- **What a division takes falls away with how far out it is.** It was a
  flat 34 to 58% of the section wherever it happened. At `forkBy` it is now
  40% of that, so what parts far out is a side root and not a second trunk.
- **And the rule that refused four of every seven.** A division was refused
  while the root was "still coming down", measured as being more than four
  of its own radii above the ground -- which is exactly where a root is in
  the near part of its run, the part I had just crowded the divisions into.
  The first two changes cut the branching from 87 divisions to 30, and the
  root system came out sparse and long: I had traded one wrong look for
  another. What that rule is for is not forbidding height but forbidding
  division while the root is plunging, which is what would stand a perched
  tree on a palisade of straws. It tests the run's own slope now, and
  refuses a division only on a plunge or out on an aerial leap.

      divisions                              87  ->  99
      how far out, as a share of the reach   median 0.46 -> 0.26, worst 0.77 -> 0.46
      what a division takes of its parent    median 0.68 -> 0.57
      roots crossing a ring, at most         0.39 of the trunk's section

The lesson is the one from the bark round again, a day later: a threshold
written as an absolute height (or girth, or length) encodes an assumption
about where the thing it guards will be, and when another rule moves that
thing the threshold quietly guts it. Both times the symptom was a count
collapsing, and both times I found it by counting the refusals rather than
by staring at the result.

Wrong, or not there:
- Where a root divides is decided along the root, not by the place. It does
  not divide at a rock, or round one.
- The two that leave a division are the same kind of thing at different
  sizes. In a tree one is usually the continuation and the other is clearly
  a branch of it, and that difference is not drawn here.

      page 9's lines, from here   3e496fc5e4 81c54a33c9 ce8a85f524 a13c6d4762 c5496686c3
      page 7's four, unchanged    e387ada36c 17dc01b122 a61f129179 b2eac9db5f

## Timber, and what was missing: a root is a strut, not a path

"Now it looks like timber, not alive at all." It did. Four things were
wrong, and the fourth is the one that was never in the model at all.

**It held one girth along a run.** Wood that does is sawn. A root has two
slow waves of its own now, at a few radii and at a span, so no stretch of
it is the thickness of the next and the silhouette is never
parallel-sided. The knuckles are the big swells; this is what happens
between them.

**It had no fibre.** The slivers that make the trunk read as a living
thing -- lengths of wood lying along it, pointed at both ends -- were laid
above the foot only. Every root on every tree was a bare smooth rod, a
peeled stick. Roots are fluted now, more plainly than the trunk because
there is no bundle to hide it. They first came out invisible twice: laid at
0.42 of the radius they were buried inside the wood, and then, put on the
skin, they stood a tenth of a radius proud where a mesh cell is a third of
that. At a root's size, detail has to be bigger than it would be on a
trunk or it is not there at all.

**They were held apart.** The score paid a root 2.4 for room, which spaced
them evenly round the foot -- a dozen similar rods at equal angles, which
is a thing a machine makes. At 1.0 they bunch, run alongside each other and
cross, and that alone did more for the look than anything else in the
round.

**And a root is not a path.** This was the user's, and it is the right
model:

> A root expands outward and down through the air until it hits something
> it can nest itself in, then it digs in or latches. But after it tethers
> that point into a solid mass. The root keeps growing from the base in
> length. The excess root is now caught between the tree and the ground and
> will bend outward; this extra tension is also used to bury the root
> further so some tension alleviates and you don't have to bend upward far.

So the walk finds where the root reaches and latches, and that end is
fixed; the foot never moves. Then the tree goes on putting length on at the
foot, and the run between the two ends is longer than the distance between
them. It buckles: it bows to one hand -- first mode or second, its own
choice -- and as it is laid back down it presses into the ground, which is
how it sheds some of the tension without having to rise. The bow is taken
at the knuckles and the runs between them stay straight, so it buckles as a
strut does and not as a rope sags.

      extra length between foot and latch   5 to 17%
      roots crossing a ring, at most        0.36 of the trunk's section

Found on the way and not chased: the worst pair of strands on these trees
overlaps by 35 to 49%, against the 27% the brief allows. It is not from
anything in this round -- it reads the same with every one of these changes
off -- but it has been true for a while and I had not measured it.

Wrong, or not there:
- The latch is assumed, not found. The walk still ends where its length
  runs out, and the buckle then treats that end as though the root had
  taken hold there. What the model asks for is that the root reaches until
  it finds something worth holding -- a seam, a lip, the far side of a
  stone -- and stops there because it has found it.
- The length is put on once, at the end. A root that had been adding length
  for years would have buckled, pressed, been held, and buckled again
  against its own earlier shape.
- Nothing is in tension afterwards. The buckle is a shape, not a load: the
  wood does not pull on the tree or on what it holds.

      page 9's lines, from here   15f37aece6 bcd8e7d262 782ba78d99 cd506d8d28 b05cb87fe5
      page 7's four, unchanged    e387ada36c 17dc01b122 a61f129179 b2eac9db5f

## Withdrawn: bark on the roots

"And doesn't seem to need bark." Put side by side it plainly does not. The
plates sit on a root as broad smooth shields, and what they cover is the
fluting -- the one thing that had just made a root read as living wood
rather than a peeled stick. A root with bark is blobbier than a root
without; the sheet adds mass where the shape wants tautness.

So the diagnosis two rounds ago was wrong. "A root is bare wood against a
plated trunk, and that is why it reads as peeled" sounded right and was
not. What a root needed was fibre along it and tension in it, not a coat
over it. The coat was the obvious answer and the obvious answer was in the
way of the real one.

The machinery stays, switched off: `bark: { onRoots: true }` puts it back
for anyone who wants to look again. What is kept from that round is the
rest of it -- bark sized to the tree it grows on, which is what gave the
grown trees any bark at all on their trunks and limbs, and the measurement
that found they had almost none.

The flutes, which were laid in the same round for the same wrong reason,
turned out to be the thing that worked.

## Hierarchy, and a ground that says where it is soft

Two things, one settled and one put up for a decision.

### The foot was a cable fraying

"There's not enough hierarchy amongst the roots. It's like wires coming out
of a braided cable." Measured: the heaviest root was 1.4 times the fourth,
and a foot of a dozen roots within a factor of two of each other.

I went at the share-out first -- the foot's families were cut at weights
between 0.35 and 1.65 -- and drew them steeply instead. It barely moved.
The reason is worth writing down: a family's girth is the root of the sum
of its members' sections, and the members are strands of the trunk, so with
fourteen strands in six families the heaviest family can hold eight and the
lightest two, and that is a ratio of two however the weights are drawn.
**The hierarchy was capped by the cable, not by how it was shared out.**

The strands themselves were near-identical: `uneven` 0.5 puts all fourteen
between 0.75 and 1.25 of each other. A grown tree's are drawn far more
unequal now (0.95), and the foot has one or two roots that carry the tree
and a scatter that do not. `mixed`, the power-law draw, was tried and is
too much: one giant root, nothing else, and a trunk that stops reading as a
bundle at all.

      heaviest root against the trunk   0.24  ->  0.42
      heaviest against the fourth       1.4   ->  2.4

And a second fault found on the way: **which roots were to be heavy was
settled after they had all been walked.** The families were cut and their
shares added to the lead's girth once every root had already found its way,
so a root that was going to carry a quarter of the tree walked as though it
were one strand of fourteen -- it held no longer line than the rest,
hemmed no lip, took the same slight way round everything, and only
afterwards was fattened into a buttress. The share is drawn before the walk
now, and a root that is to be heavy behaves heavy while it is finding its
way.

### Whether a root may go into the ground

The rest of the message is a question the user has not decided, so this is
a thing to look at rather than an answer:

> the roots have some resistance against the ground, yes, but then they're
> forced to crawl across impervious surfaces. But that's not the root's
> fault [...] Whether the root is allowed to burrow or not seems to be
> arbitrarily decided by the root itself and currently the answer is 'no'.

Right on both counts. Nothing in the model ever asked the ground what it
was made of. So: a ground may now carry a second reading beside how far
outside it you are -- how soft it is there. Where it is soft a root sinks
until it is under and is not seen; where it is rock it stays on the surface
and grips. No soil, nothing simulated: one more function of a place,
exactly like the ground itself, and the decision belongs to the place
rather than to the root. With no such reading nothing changes.

`in soil, round a stone` is the demonstration: soil everywhere but one
stone, and what shows of that tree's roots is only what crosses the stone.

**What it showed me is that the question is not the one being asked.**
Burrowing is cheap and it works. What reads as lazy clipping is not a root
going into the ground, it is a root going into the ground *without
consequence* -- it meets a flat surface and ends, and nothing about the
ground acknowledges it. A real one heaves the soil over itself, and the
heave is what sells the burrow. That is drawable from what is already here
(a low ridge of ground material over a shallow buried root, tagged as
ground) and it is the next thing to build if this direction is wanted.

So the choice is not between real soil mechanics and arbitrary burrowing.
It is: the ground says soft or hard, which costs one function, and the
burrow is paid for by a heave, which costs a ridge. Granite stays granite
because the ground says so, not because the root was polite.

And a near miss worth recording: the factor that makes a heavy root run
further came out as `0.72 + 0.3 * rank`, which is 1.02 at rank 1, not 1.
Page 7's four have no families at all, so nothing about this round should
have touched them -- and their fingerprint moved, because every root on
every tree in the repository got 2% longer. A multiplier that is meant to
leave something alone has to be exactly 1 where it leaves it alone, and
the only reason I caught it is that four trees are pinned and checked.

A cost that came with the uneven strands, and it bears on the user's worry
about build time in a procedural world: a page 9 tree now takes 30 to 68
seconds to settle where it took about ten. The strands are fatter and more
unequal, so far more pairs of them are close enough to push on each other,
and the settling is quadratic in that. Nothing is broken -- the renders
just stopped fitting in their five-minute budget and had to be given
fifteen. Worth knowing before any of this is asked to run on a player's
machine: the expensive part is not growing the line, it is settling the
wood.

      page 9's lines, from here   a0e3772461 7aa37cf6f1 b49b812a0e 3a141a6fa2 f8630c5170
      page 7's four, unchanged    e387ada36c 17dc01b122 a61f129179 b2eac9db5f

## The long detours: a root forgiven too much for coming down

"There's some weird roots still though, long detours feel like something
went wrong in the rendering." Two causes, and the first is a rule of mine
working exactly as written and being wrong.

**A root was forgiven everything it spent getting down.** Going down a face
counted a half toward its length and going through the air a third -- put
in so that a root leaving the level it started on would not be cut off in
mid-air. But a bold root that goes over a cliff spends most of its run
descending, so it arrived at the bottom with nearly its whole length
unspent and ran it out across the flat in one straight line. That is the
detour: a long, nearly straight, barely tapered root going nowhere, which
reads as a fault in the drawing because there is no reason in it. It may
be forgiven up to a fifth of its length now, and no more.

**And the ground is a patch, not a world.** A root that reached the edge of
the ground it was given stopped dead, at whatever girth it had: a cut
stump, which is exactly what asset clipping looks like. It feels the edge
coming from 0.68 out and turns along it now.

      roots that run out of ground   10 of 154  ->  4 of 138
      of those, still thick when they stop   2  ->  0

Wrong, or not there:
- The edge-turn is housekeeping for a sketch, not a rule about trees. On a
  real terrain there is no edge, and the rule should go when there isn't
  one. It is the only thing in the walk that knows the ground is a square.
- A root that goes over a cliff still comes down because the ground falls
  away, not because there is anything below worth reaching.

      page 9's lines, from here   a0fd975885 605974eb6b 482d097487 7f4b3b56bb 1aed93441d
      page 7's four, unchanged    e387ada36c 17dc01b122 a61f129179 b2eac9db5f

## The bends were made when it was a thread

"There's not enough joints, knuckles in them. Not all of them need it, but
stochastically a whole bunch need more." And then the part that was
missing from the model altogether:

> roots often don't need anything to force them to snap into a new
> direction. That's because roots often start small, a tiny pebble could
> add a hinge and then it stays that way even as the root grows huge. Add
> soil erosion washing away the causes of the bends and you got roots that
> snake seemingly without reason, because what was once the reason is
> either too small or no longer exists.

Three changes, and the first two are each a thing I had backwards.

**The spacing of the knuckles was a share of the root's final girth.** A
heavy root was given long runs between its bends -- so the heaviest roots,
the ones most looked at, were the straightest things on the tree. But a
root's bends were settled when it was a thread. A pebble that turns a hair
aside is nothing to a root of a hand's width, and the bend it makes is kept
and grown around for the rest of the root's life. The spacing is a young
root's spacing now, the same for every root whatever it becomes.

**And nothing made a joint be a joint.** Turning more often had been tried
twice and came out as a curve both times, because a corner was free to be
almost straight: twenty corners of five degrees is an arc. A root that
articulates now pays for a small angle at a knuckle, so each one is a real
turn.

**What a root can swallow, it does.** With a thread's spacing on a thick
root the result was a ripple running along it, not knuckles -- which is
right, and is what really happens: as a root thickens the wood fills the
inside of every bend tighter than the root is wide. Those turns are gone,
absorbed. What is left is the few it could not fill. So the bends are
drawn mostly small with a long tail of big ones, and then the wood eats
what it can: a thread keeps all its wiggles, and a heavy root keeps three
or four real joints with smooth wood between them -- not because it bent
less, but because it grew over most of what it did.

This is the first rule here that is about *time* -- the shape is from one
age of the root and the girth from another, and the look comes from the
disagreement between them.

      roots crossing a ring, at most   0.35 of the trunk's section
      page 7's four                    unchanged

Wrong, or not there:
- What a root swallows is decided by its final girth everywhere at once. A
  root thickens from the foot outward over years, so the near part should
  have swallowed more than the far part, and the joints should survive
  further out than near in.
- Nothing in the ground ever made any of these bends. The account says the
  cause is gone, which is a licence for the bends to be arbitrary -- but a
  root crossing a stone that is still there should still bend at it, and
  the pebbles that have washed away should have left the bends they made
  in the ground's own pattern, not in the root's private stream of numbers.

      page 9's lines, from here   53ec4047f0 c104457eb0 9e8dcca33f 75f3c67c09 6aaf3a1c9f
      page 7's four, unchanged    e387ada36c 17dc01b122 a61f129179 b2eac9db5f

## A flag for the flooded foot

"You frequently do this thing where you seem to flood the rootplate with
growth hormone and it's like a cancerous growth blasting from the bottom
[...] And you clearly don't pick up on it in screenshots."

Fair, and the second half is the important half. A dense foot and a strong
foot look much alike from most angles, so a still does not settle it, and
I have shipped the fault more than once while looking straight at it.

`runs/023-plate/plate.js` counts it instead. It samples a ball about the
foot, a little over two trunks across, and reports how much of that space
is wood. A second ball at twice the radius says whether what is there
spreads or stops.

What makes it a useful flag rather than another number is what it does
*not* answer to. Forced on purpose, on page 11's seven sites:

      as it stands                       foot 0.13 to 0.21
      more roots      (feet 14)          foot 0.17 to 0.21   no worse
      more dividing   (forks 3)          foot 0.19 to 0.20   no worse
      roots twice as thick (grip 1.0)    foot 0.27 to 0.33   flagged, all seven

A foot may have as many roots as it likes and may not be made of wood,
which is exactly the distinction that was being missed. The flag is at
0.25. Nothing is clamped -- it prints and marks, and it is to be run
before believing a picture, the way the lint is run before a render.

This is the third measure in the repository and the first one asked for
rather than reached for. The other two (the girth budget, the seam count)
were both built to answer a question I already had; this one exists
because a fault kept getting past the eye. Worth remembering which kind of
measure is worth having.

Wrong, or not there:
- It counts a ball at the foot, so a tree whose roots go under the ground
  reads lower than one whose roots lie on it, for no reason that has
  anything to do with the fault.
- It is run by hand. Nothing stops a picture being taken without it.

## Retracted: the plate flag was counting the wrong thing

The entry above is wrong and the round it reports did not fix anything.
"So you fixed nothing, this is still the freakish growth tumor roots."

I had assumed the fault was **wood** -- a foot flooded, a mass -- and built
a measure of how much of a ball at the foot is solid. It was calibrated
against a tree with its root girth doubled, which it caught; it passed the
trees that actually had the fault; and I reported a clean bill while the
fault was in the picture I sent with it. Worse, in calibrating it I wrote
down that more roots (`feet 14`) left the number unmoved and called that
the right sensitivity. More roots *is* the fault. I had the measure certify
the thing it was built to catch.

What the fault actually is, cut open and counted: **thirteen to nineteen
roots were leaving the foot, and every one of them was a wire.** They share
one trunk's worth of section between them, so the more of them there are
the thinner each must be. A fringe of wires round a swollen trunk is what
reads as a tumour. Volume cannot see it, because fourteen wires and six
roots weigh the same.

And the cause was mine, from two rounds ago. Crowding the divisions toward
the foot -- right as a share of a root's length -- put them inside the
first two trunk-widths, so each primary root sprouted two or three more
before it had got clear of the collar. The foot is left clear now
(`clearFoot`, 2.1 trunk radii): what leaves the foot is few, and the
dividing starts out beyond it.

      roots leaving the foot   13 to 19  ->  4 to 7
      roots crossing a ring, at most   0.48 of the trunk's section
      (`grip` 0.5 -> 0.6: with six roots instead of sixteen, each can carry more)

`runs/023-plate/plate.js` counts both now -- how many leave, and the fill
-- and says in its own comments which fault each number sees and that the
first one was got wrong. The fill is kept because the solid-foot fault is
real; it is just not this one.

The lesson is sharper than "a picture beats a number", which I had already
written down twice. It is: **a measure built from a guess about the cause
will certify the fault.** I guessed wood, calibrated against wood, and got
a green light. What found it was cutting the foot open, failing to see it
there either, and then going back to the picture the complaint was about
and counting what was actually in it.

      page 9's lines, from here   3124a3e482 a6955d0811 8edf224e71 95442327a8 adbe75f371
      page 7's four, unchanged    e387ada36c 17dc01b122 a61f129179 b2eac9db5f

## A root is a cylinder cut off blunt

Three rounds of work on the root plate went to the roots' *paths* -- how
many leave, where they divide, how they snake -- and the complaint did not
move. It was never the paths.

Two things had to change before I could see it. The first was framing: I
had been judging trees in seven-panel contact sheets at a few hundred
pixels each, and then, when that failed, in close crops of one foot. Both
are useless. A crop cannot show a root's end, and the end is where the
fault is. `shots.cjs` now takes a radius of 0 to mean *frame the whole
shape from its bounding sphere* -- every root tip in the picture, or the
picture is thrown away. The second was colour: `f.whoAt` reports which
strand owns the surface at a place, and the viewer paints each strand its
own hue, so a pile of swellings can be told from one root's own flaring.

With the whole tree in frame the reading is plain. The roots are flat
straps, not cords; they end blunt, in rounded paddles; and they lie over
each other in layers. A strap that snakes is still a strap, which is why
every change to the paths left it alone.

`runs/024-section/section.js` cuts across each root at five stations,
ordered trunk to tip, and draws the sections at their true size with the
strand's girth circle behind them. Drawn, not scored -- but the numbers
beside them settle it. The girth, trunk to tip:

      root  8   .036 .030 .023 .031 .035      ends as thick as it began
      root 14   .072 .034 .034 .040 .026
      root 16   .054 .051 .020 .014 .018
      root 17   .046 .043 .031 .027 .033
      root 15   .114 .096 .030 .022 .016      the one clean taper

Four of five get fatter again near their far end. The cause is one line,
`trees.js` 120:

      (dives ? 1 : Math.pow(Math.min(1, (1 - g) / P.toe), 0.7) * (1 - P.tip) + P.tip)

With a ground, `dives` is true for nine roots in ten, so nine in ten get no
taper whatever: they hold their girth to the end, modulated only by the
`sinew` wave (17%) and the knuckle swells (55%), and stop. And `toe` at
0.13 means the tenth tapers over the last eighth of its run only -- flat,
then a cliff -- bottoming out at `tip`, a quarter of base girth.

That is a blunt club at the end of a near-cylinder, which is what reads as
a growth.

**Prediction, before the change.** Making the fall continuous over the
whole run and dropping the dive exemption will make the sections shrink
from trunk to tip and take the clubs off the ends. It will *not* fix the
flatness: the width-to-height of a section is set by the band's `wide` and
`high` in page 7, about 1.15 against 0.62, and no change to girth touches
it. I expect tapering straps.

### What the change did, against the prediction

The exemption is gone and `toe` and `tip` are swept. One tree, five roots,
girth at the tip over girth at the collar:

      toe   tip     median   worst   roots ending over .45 of base
      0.13  0.26     0.33    0.46    1 of 5      (the taper as it was, now reaching divers)
      0.4   0.26     0.26    0.33    0
      0.7   0.26     0.23    0.29    0
      1.0   0.26     0.24    0.27    0
      1.0   0.12     0.14    0.17    0
      1.0   0.05     0.09    0.11    0
      1.4   0.08     0.13    0.16    0

`tip` sets how thin the end is; `toe` sets how early the fall starts and
buys nothing past 1.0. The count of places where the girth rises along the
run barely moves across the whole table, which is right: those are the
sinew wave and the knuckle swells riding on the fall, and they are wanted.

Chosen from the pictures, not the table: **toe 0.7, tip 0.15**. Below that
the roots keep too little wood mid-run and read as fins; above it the ends
are still stubby.

The prediction held on both counts. The blunt ends are gone. The flatness
is untouched -- the sections are still about half again as wide as they are
tall, because that is what the band is.

**What surprised me.** Thinning the roots did not just fix the ends, it
uncovered a second mass. With fat roots the foot reads as a knot of legs
and there is nothing to notice; at `tip` 0.05 the roots are thin enough
that the foot behind them resolves into one smooth swollen dome. The dome
was always there. The fat roots were hiding it.

Colour by strand says what the dome is, and it is not an extra body. Each
hue runs unbroken from a branch tip, down the trunk, and out into a root:
one strand, the whole height of the tree. The foot is those same strands,
each laying down a band, splayed side by side where they turn from trunk
into root. There is no lump to take away. The mass *is* the bands being
wide, which is the same fault as the flatness seen from further off.

A third thing, noted and not yet chased: one strand's root leaves the trunk
sideways at mid-height and stops blunt in the air. A root above the ground.

**What broke.** Taking `(dives ? 1 : ...)` out took the brackets with it,
so `* (1 - P.tip) + P.tip` stopped being the taper factor and started
adding 0.26 to every girth -- a tenfold thickening on a root of 0.03. The
first sweep row was measuring that, and was reported before I caught it.
Retracted. This is the ninth time a one-line edit in this file has been
mangled by what surrounded it; the linter catches comments swallowing
braces but had nothing to say about a dropped parenthesis.

## The foot pinches where it should flare

Taking the roots' girth down uncovered a mass at the foot, and the mass is
not what it looked like from outside. `runs/025-flare/flare.js` cuts the
tree on a vertical plane through its axis and draws what is solid; a
companion sampling of horizontal slices gives the wood's area at each
height. As an equivalent radius, in trunk radii:

      at the ground           1.09
      0.2 to 0.7 R0 above     0.74 to 0.77     a waist
      1.76 R0 above           1.23             a bulge
      2.9 R0 above            0.84

The tree pinches at the ground and swells above it. A trunk is widest
where it meets the ground and narrows from there up; this is an onion on a
neck, with three to five roots radiating out of the neck. That is the
growth read at the scale of the whole base, and no change to a single
root's girth or to a band's width can reach it.

The cause is the collar term of the same `girth` line:

      P.grip * (1 + (P.collar - 1) * Math.pow(Math.max(0, 1 - far / P.flare), 1.6))

`flare` is 0.07 against a trunk radius of 0.27, and `ds` is 0.035. So the
multiplier falls from grip*collar = 1.2 to grip = 0.6 **in two steps**: the
trunk hands its whole section to the roots across a tenth of its own
radius, losing 64 percent of it on the way. Everything must neck there.
There is no buttress because the flare has no length to be a buttress in.

This is the ontology, not the drawing. A root does not begin at a line; a
trunk becomes roots over a distance, and that distance is about the trunk's
own width, not a thirtieth of it.

**Prediction, before the change.** Lengthening the flare to the order of a
trunk radius will take out the waist and the bulge above it, leaving the
base widest at the ground and narrowing upward. It will not touch the root
tips, which the taper already fixed, and it will not touch the flatness of
a band.

### The flare was not it. The tree is on stilts.

Lengthening the flare does not remove the waist or the bulge. It softens
the waist and makes the bulge **bigger**:

      flare  grip   equivalent radius at each 0.22 R0 up from the ground
      0.07   0.6    1.13 0.74 0.76 0.76 0.87 0.89 0.98 1.12 1.21 1.15 0.98
      0.2    0.6    1.13 0.76 0.72 0.88 1.03 1.27 1.36 1.36 1.29 1.25 1.09
      0.35   0.6    1.00 0.85 0.83 0.97 1.12 1.33 1.42 1.38 1.29 1.19 1.13
      0.6    0.6    1.15 0.99 1.05 1.20 1.38 1.49 1.55 1.53 1.47 1.31 1.08
      0.35   0.8    1.38 1.16 1.08 1.41 1.54 1.70 1.74 1.67 1.57 1.38 1.22

Not one of them is widest at the ground. The bulge sits at 1.3 to 1.5 R0
up and grows with the flare, which says the flare is being applied there
and not at the ground. So: where is the ground?

      ground surface under the foot   y = 0.000
      trunk base                      y = 0.380  = 1.90 trunk radii
      roots leave the trunk at        y = 0.35 to 0.46, 1.75 to 2.28 R0
      root tips                       y = -0.28, below ground

**The trunk begins nearly two trunk radii in the air.** `sprout` has
`p0 = [0, Q.perch * R0, 0]` with `perch` 1.9, so the tree is perched, and
every root leaves the trunk up there and runs down to the ground. The only
wood between the collar and the ground is the descending legs: that is the
waist. The collar's flare swells in mid-air: that is the bulge. A swollen
knot held above the ground on radiating legs is the growth read, and it is
why three rounds aimed at paths, counts and girths all missed.

The perch is a shape put in. It is there so the roots have somewhere
visible to be, which is the same reasoning that gives a hand-placed
profile, and the brief rules it out: every form has to come out of a rule.
What should lift a trunk off the ground is its own flare -- wood piling up
where it meets the ground -- not a number that holds it up.

Retracting the prediction above: lengthening the flare was the wrong
change, made on the wrong cause. The flare has no length worth having
*and* it is in the wrong place; the second is what matters.

**Prediction, before the change.** Bringing the perch down puts the collar
at the ground, so the flare swells where the tree meets the ground rather
than in the air. I expect the waist to go and the base to become widest at
the ground and narrow upward. What I am unsure of: at perch 0 the roots may
end up entirely buried and the foot may read as a post pushed into mud, in
which case what lifts the trunk has to come from the flare itself and the
flare's length becomes the next rule after all -- in the right place this
time.

### Down off the stilts

      perch 1.9   ground 1.10   waist 0.75   widest up the trunk 1.23
      perch 1.2   ground 1.07   waist 0.90   widest up the trunk 1.25
      perch 0.7   ground 1.28   waist 0.99   widest up the trunk 1.06

At 0.7 the equivalent radius runs 1.28 at the ground, 0.99 just above it,
then 0.84 to 0.90 up the trunk: widest where it meets the ground and
narrowing from there. The onion is gone.

The pictures agree, which they did not have to. In the four vertical cuts
the wood now reaches the ground in all four planes; before it stopped
short of it in two of them, and I had taken that for a cutting-plane
artefact. It was not. The trunk widens into a flare that stands on the
ground and the roots run out of the flare, instead of a knot in the air
with legs reaching down.

perch 0.3 and 0 are not evidence of anything: they grow no tree. `inside()`
in sprout requires every shoot to stay more than 0.12 clear of the ground,
so with `foot` 0.2 the trunk's base would start outside the region a shoot
may occupy. That 0.12 is a second number put in at the foot and an
absolute one, so it does not scale with the tree: the floor at 0.7 is its
doing, not the tree's. A smaller tree will hit it differently. Same class
of fault as the perch, and next.

**What this cost to find.** Three rounds went to the roots' paths, their
count, their snaking and their girth, and the complaint did not move,
because all of those adjust things hanging off a base whose geometry was
wrong. The ontology was: a trunk begins in the air at a given height, and
roots are what reach down from it. It should be: a trunk stands on the
ground, and what lifts it is its own flare.

**Still open**, and deliberately not folded into this: a band is about
1.25 rho across and 0.75 tall, so every root is a strap -- right for a
trunk, where a dozen bands wrap a bundle, wrong for a root, where the
strand is the whole body. And one strand's root still leaves the trunk
sideways at mid-height and stops blunt in the air.

### Both numbers gone: the tree starts on the ground

The second number was `inside()` in sprout: a shoot could not grow within
**0.12** of the ground. Absolute, so on a tree of half the girth it is
twice the bar, and it was what made perch 0.3 and 0 grow no tree at all in
the sweep above -- those two rows were measuring that, not the perch, and
are retracted as evidence. It is now `clear` times the trunk's own width,
0.6 x 0.2, the same 0.12 at the default size and scaling from here.

With that relative the perch has nothing left to do. `p0` sits on the
ground and the leader is let inside the clearance for its first stretch,
because a tree starts at the ground and has to climb out of its own flare.
Nothing else is let inside it. perch 0.7 -> 0.

      perch 1.9   ground 1.10   waist 0.75   widest up the trunk 1.23
      perch 1.2   ground 1.07   waist 0.90   widest up the trunk 1.25
      perch 0.7   ground 1.28   waist 0.99   widest up the trunk 1.06
      perch 0.3   ground 1.42   waist 0.89   widest up the trunk 0.95
      perch 0     ground 1.48   waist 0.94   widest up the trunk 1.12

At 0 the profile runs 0.77 below ground, 1.37, **1.48 at the ground**,
then 1.13 1.00 0.95 0.94 0.90 and holds near 0.90 up the trunk. Widest
where it meets the ground, narrowing from there, wood below the ground.
In the four vertical cuts the trunk now stands on the blue line in all of
them and widens into it.

So the whole of the root-plate complaint, three rounds of it, came down to
two put-in numbers at the foot: one that held the trunk in the air and one
that stopped anything growing near the ground. Neither was a rule. Both
are now either gone or expressed as a share of the tree's own size.

### Next: a band is a tile, and a root is not a tiled thing

With the base right, the straps are what is left. A band is about 1.25 rho
across against 0.75 tall. In a trunk a dozen bands wrap a bundle and that
width is correct. Where the strand IS the body -- a root, a lone twig --
the tile has nothing to wrap and lies there half again as wide as it is
tall.

`free` already says which case a band is in, and it is not a crown risk:
`far` is a strand's distance from the axis of the bundle it belongs to, so
in a trunk `free` is 0, along a root it is 1, and a branch of six strands
is still a bundle. The rule can be uniform. `cord` is the width when the
band covers the whole body; `cordAt` 0 restores the old behaviour exactly,
so the baseline in the sweep is the real one and not an approximation.

## The root plate was the ground, not the roots

Level ground had no soft channel. `softAt` is `G && G.soft && P.bury`, and
sprout hands grow `ground: Q.ground || level` where `level` is bare. So on
every tree not given a ground of its own, **no root could ever go under**.
They were pinned to the surface by construction, and a bundle of twenty
strands splaying open at the foot with nowhere to go but sideways is a
flat disc. That disc is the root plate.

Not the girth. Not the band width. Not the collar, the skirt, the elbow
fill or the trunk's profile. Each of those was adjusted on a hunch and
each turned out innocent; all are back at their old values, with the
reasoning kept:

      skirt       already clamped to nothing by neighbouring wood;
                  0 and 1 measure identically (33.1% against 33.2%)
      collar      1.0 changes nothing visible
      elbow fill  stopping it webbing roots changes nothing visible
      rise        empties the base rather than flaring it: a strand that
                  gives up its lower run takes that wood with it

What found it, after those four misses, was a transect: walk sideways from
a root's line and print what is there at each tenth of a trunk radius --
solid or not, which layer, which strand.

      strand 8 step 13, girth 0.29 R0:
      root/8 root/8 root/8 root/8 band/16 band/16 band/16 band/16
      root/16 root/8 root/8 root/8 band/8 band/8 band/8 band/16 ...

The wood runs unbroken for 2.4 trunk radii and belongs to a dozen strands
in turn. Each band is its own girth wide and no more. Strands 15 and 16,
measured the same way, are 0.1 R0 of their own wood on girths of 0.07 and
0.10. **The bands were never wrong.**

That also kills one more of my measures. "Widest single band 4.9x its
girth" took the furthest point owned by a strand anywhere along the ray,
not its contiguous width -- and ownership alternates. Strand 8's own band
is 0.3 R0 on a girth of 0.29 R0: 1.0x, exactly right. Retracted.

      level ground is soil, and soil can be dug: level.soft = () => 1
      bury 0 -> 1.5

      bury 0     a flat plate, two strands' wedges spread across the foot
      bury 1.0   the plate shrinks, some roots still lying on it
      bury 1.4   a flaring base, roots arching out and diving under
      bury 1.8   tighter, slightly less root showing
      bury 2.1   the plate is gone and so are the roots: a post in soil

1.5 keeps the roots declaring themselves while the plate goes.

### On measures, for the fourth time

Four measures in this round answered questions I was not asking: wood in a
wide disc (counts roots running through the slice as trunk), trunk-body
profile (right about the trunk, and the trunk was never the problem), the
furthest-owned-point width (ownership alternates), and the flare sweep
(invalidated by the stilt it was measured on). Each gave a clean table.
The picture was right every time and I argued with it four times.

The rule I keep relearning, now stated as sharply as I can: **a measure is
a claim about where the fault is, and if that claim is wrong the number
will be clean.** The way out is not a better number but a reading that
cannot be aggregated -- what is at this place, and whose is it.

## Better roots: fewer, heavier, and the buttress climbs

`feet` 8 -> 5, `roots` 0.9 -> 1.1. The foot was too solid and the roots
too slight to show once clear of it; plate.js and the picture agreed for
once, fill 0.249 to 0.254 against a healthy 0.17 to 0.23. Eight roots'
worth of collar wood crowded into one place is what filled it, and each
root was then too thin to read by the time it left.

      A  roots 1.4, feet 8             longer, still lost in the base
      B  roots 1.1, feet 5             long arms reaching, arching,
                                       diving; a tighter base. Taken.
      C  roots 1.4, feet 5, grip 1.2   massive trunk, blocky base, roots
                                       breaking into disconnected chunks

      leaving   6 to 7 (3 wires)  ->  4 to 5 (1 to 2 wires)

### What the apron was

The flat apron under the trunk survived the skirt, the collar, the elbow
fill and `rise` -- four guesses, four misses. Colouring by layer settled
it in one render: it is **red, layer 6, root bands**. Five roots' collars
merging into a low ring round the trunk, with the roots running out of
it. That is a root flare and it is right; what is wrong is its
proportion. It spreads sideways and barely rises.

A buttress climbs. The height boost at the collar was 1.1 at most, on a
band 0.62 rho tall, so the fin stood a fraction of a trunk radius proud
of the ground and read as a shelf. 3.2 now, so the collar is a wall of
wood going up the trunk rather than a skirt lying round it.

**Noted, not chased:** a broad blue patch in the layer view is bark
covering one whole face of the trunk, which is not what bark should read
as. Separate from the roots.

## The ground was lying on top of the evidence

The viewer's floor was opaque, so every judgement in this thread was made
with half the root system hidden under a disc. `soil` takes the floor
away and colours what is beneath it: buried wood cold and dark, wood in
the air its own colour. Nothing about the tree changes.

One render with it found the fault that had defeated everything else.

      hug = rad * (legHug - P.bury * sf - ...)

**Burying was measured in root radii, not depth.** A root of radius 0.03
at `bury` 1.5 went down 0.045 units. Every root skimmed the surface with
only its underside beneath it, and the whole root system was a shallow
disc lying in the ground plane. That is why the base kept reading flat
whatever was done to girth, band width, collar, section or count: none of
them can move a root pinned to within its own thickness of the surface.

A depth in the ground is a depth in the ground, measured against the
trunk's radius, which is the tree's own scale.

      bury 1.5 (root radii) -> 0.6 (trunk radii)

      0.3   roots still shallow, the descent barely reads
      0.6   out, then down; the descent reads as travel
      1.0   near-vertical plunges, ending abruptly: crab-like

The depth alone emptied the foot, because roots now leave the ball
downward instead of spreading inside it:

      grip 1.0, before the depth fix   fill 0.234 to 0.288   4 flagged
      grip 1.0, after                  fill 0.226 to 0.256   1 flagged
      grip 0.9, after                  fill 0.179 to 0.224   none

### Retracted: the buttress rule added wood

I justified it as moving wood rather than adding it, then changed its
numbers twice without re-checking that claim. At 0.88 width by 2.2 height
by 1.7 depth the section is nearly double. plate.js caught it -- fill
went from 2 flagged to 4 -- which is the first time in this session a
measure corrected me rather than the reverse. Back to 0, kept in the code
with the finding.

Also overshot twice in opposite directions before that: at a 1.1 height
boost the collar was a shelf, at 3.2 it was thin wavy fins. Both because
the narrowing stayed at 0.55 of the cord while only the height moved, so
every bit of height bought thinness.

### Where the roots are now

      feet 8 -> 5, roots 0.9 -> 1.1, grip 1.0 -> 0.9, bury in trunk radii

      leaving     6 to 7 (3 wires)  ->  4 to 5 (2 wires)
      fill        0.249 to 0.254    ->  0.179 to 0.224, none flagged
      girth       .163 .083 .048 .024 .014 along a root
      section     every root a fin on edge, 0.29 to 0.88 across over up

Still open: ~0.2% of wood adrift in about 50 specks, mostly buried root
tips and long-standing; root 17 runs buried inside another root's body;
bark covers one whole face of the trunk; pages 10 and 11 and the other
page-9 trees have not been looked at since any of this.

### The sheets at the base are load-bearing

The flat sheets are cream in the layer view: layer 0, trunk bands, not
roots. And the band-width rule had a flaw of its own. It decided
tile-versus-cord from `far`, a strand's distance from its bundle's axis,
which cannot tell a strand WRAPPING a bundle from one that has dispersed.
In the trunk `far` is large because the strand rides the bundle's edge --
tile. At the foot `far` is large because the strands have splayed apart
-- the opposite -- and the rule handed every one of them a wide tile.

Asking it directly instead, by the gap to the nearest other strand, is
the right question and gives a worse tree: **the base shreds**, a torn
region where the surface has come apart. Those wide tiles are what holds
the foot together as one body. Narrow them and the dispersed strands stop
overlapping and leave gaps.

So the sheets are not gratuitous, and this is not a drawing fault to be
tuned away. The strands disperse at the foot and still have to make one
surface; wide tiles are how. Reverted (`byNeighbour` 0), kept in the code
with the finding, because the next person to look at those sheets will
have the same idea I did.

The honest fix is further back: the strands should not disperse at the
foot at all. That is the `feet` family design, and it is a bigger change
than anything in this round.

## Reverted to b47ef12

Everything in trees.js and the page files since `b47ef12` is reverted.
Days of work on the roots made them worse, not better: a bulging foot
spilling into bulging roots, which is the fault that was being complained
about at the start of it.

What went wrong, so it is not repeated:

**The test case was degenerate.** Page 9's trees stand on `level`, a flat
plane going on forever. Nearly every rule that makes a root interesting
here is a rule about answering to ground -- seams, lips, nooks, the bite,
going without where another body is ahead, gripping an edge. On a
featureless plane none of them fire, and what is left is a root lying
down. I read that as a fault and invented rule after rule to fix it:
collar, skirt, elbow fill, band width, an edgewise buttress section, a
heave, roots leaving at their own height. Four were tried and reverted.
The flat sheets at the foot turned out to be load-bearing. Meanwhile the
trees on real ground -- page 11's cliffs, boulders, cracked rock -- were
fine the whole time and I never once looked at them.

**And the method was wrong.** Work was fired off in the background and
picked up later with the reasoning cold, so four rules in a row were
changed on a hunch rather than on evidence, and each miss cost a full
render cycle to discover.

Kept, because they are tools and not rules:

      runs/024-section   cuts across a root, drawn at true size
      runs/025-flare     the foot on a vertical plane
      runs/026-whole     is the organism one body
      runs/021-girth     the linter, which had the bug it was written to
                         catch: it returned early when the code before a
                         comment ended in `;`, which is the shape of all
                         nine accidents
      sketchbook9.html   colour by layer and by strand, and `soil`, which
                         takes the floor away and colours buried wood --
                         an opaque floor hides the half of a root system
                         the work is about

Two real bugs were found and are lost in the revert, because at b47ef12
the code they are in never runs (`bury` is 0 and level ground has no soft
channel). Recorded here so they can be put back if that changes:

      the burying term, and the vertical wave on a root's run, are both
      scaled by the ROOT's own radius rather than a depth, so a root of
      radius 0.03 descends 0.045 and undulates by 0.01. Nothing can move
      a root off the plane while that is true.

### The bulging foot was the invariant, broken again

`b47ef12` raised `grip` 0.5 -> 0.6 and left `collar` at 2, so the product
went to 1.2. Line 68 of trees.js says what that means: "`collar` x `grip`
is about 1: the two are set together." Every root left the trunk a fifth
over its share, and that is the bulging trunk floor spilling into bulging
roots.

This is the third time through that door. The round that fixed the huge
girths broke it the same way (0.8 x 2 = 1.28) and recorded the lesson
directly under the comment; `b47ef12` did it again at a smaller size
while I was looking at root COUNT and not at girth at all.

      grip 0.6, collar 2       worst ring share 0.48
      grip 0.6, collar 1.667   worst ring share 0.45
      grip 0.5, collar 2       worst ring share 0.37

Raising the collar alone barely moves it: the collar acts over `flare`,
the first 0.07 of a run, and the loaded rings are past it. The ring
shares are `grip`. So the approved pair is restored exactly -- grip 0.5,
collar 2, product 1 -- and every site is at or under 0.37 against the
round's own standard of 0.40.

Noted for the next round: the paste of that round also records that the
edgewise section was already tried and rejected -- "at a root's girth,
with the surface smoothed as it is, a near-square section reads as a
tube... The section wasn't the thing. The length of the faces, and
whether they touch the ground, were." I re-derived and re-ran that whole
experiment this session without reading back.

### Snaking: it is the swing flipping, not the swing being stronger

The open request from the girth round -- "the roots need more turns, or
at least some of them, it really has to snake" -- was still untouched.

The machinery was already there. At each knuckle a nine-way fan of angles
is scored, `P.snake` biases the turn toward the hand the root is
currently swinging to, `P.kink` penalises going straight, and `hold`
decides how often that hand changes.

Raising `snake` is the obvious move and it is wrong: it pushes every
corner the same way, so the root **corkscrews**. At 1.8 the roots coil
round the trunk in a tight spiral instead of spreading. Snaking is turns
that ALTERNATE, which is `hold`, and `hold` was hardcoded.

`swap` scales it, 1 being what it was. At 0.4 the swing changes hand
about twice as often: on the cliff a root zigzags down the face, and on
the boulder the tree straddles the rock on bent kinked legs that grip
over it and reach the ground.

Path only, so the girth budget should not move, and it does not -- worst
ring share across the nine trees 0.36, against 0.37 before and the
round's standard of 0.40.

### The bulging foot: one family swallowing a third of the tree

Two sites, same code, one acceptable and one not -- the boulder passable,
the cliff edge still spilling. A controlled pair, and far better evidence
than anything the flat-plane chase produced.

The foot probes could not see it: fill 0.190 against 0.170, both well
inside the flag. Colour by layer could. The mass at the cliff's foot is
red -- layer 6, root wood -- and it is ONE continuous lobe, with the
trunk ending at a ragged edge above it. Not several roots merging.

The girths say the same:

      cliff edge   collar girths, in trunk radii   0.57 0.29 0.26 0.25 0.16
      boulder                                      0.33 0.29 0.25 0.24 0.23 0.19 0.15

One root at nearly twice the next. And it is not a drawing fault: a
family of five strands out of eighteen must carry a third of the trunk's
section, and sqrt(5/18) x R0 is 0.53. The pipe model is doing exactly
what it should. The fault is that one family got five.

      wt = Array.from({ length: P.feet }, () => Math.pow(0.1 + rd(), P.rank))

At `rank` 2.6 that is a spread of about 500 to 1, so a family can swallow
a third of the strands. The boulder simply drew more even weights, which
is the whole of why it reads better.

      rank 2.6   0.57 0.29 0.26 0.25 0.16          biggest/next 2.0
      rank 1.8   0.46 0.32 0.29 0.27 0.25          1.4
      rank 1.2   0.39 0.36 0.33 0.29 0.27 0.12     1.1, hierarchy gone

`rank` 1.8. It keeps a clearly dominant root -- which is the hierarchy
that was asked for -- without one that has to be a lobe. Worst ring share
0.34, inside the 0.40 standard.

`carry` was added while chasing this and does nothing for it: the
family's share is weighted (k/root)^carry, which is 1 at the collar
whatever the exponent, so the collar girth moves 0.57 to 0.59 across the
whole range. Left in at 1.5, the old value.

### Root eyes: a ring with nothing behind it

The closed loops in the ream are eyes. The rule makes them on limbs and
on roots alike -- a stretch parts to one side, arches away and merges
back into the same wood, leaving a hole.

On a limb that is the point: there is daylight behind it, and a tree with
an eye looks like one that has lived. On a root, lying near the ground,
there is nothing behind it to see through, so it reads as a closed ring
touching nothing -- a shape stuck on, which is the thing the brief warns
against.

`rootEyes` 0. Limb eyes stay. The draw is still taken either way, so no
rng stream shifts and nothing else about the tree moves.

### Lizard tails: a root turning constantly is a curve, not a knuckle

The roots read as tails -- smooth, continuous undulation, no tension and
no elbows. The knuckle machinery was all there and never fired, because
of the spacing:

      legLeft = max(2, round(P.leg * (1 - 0.38 * weave) * (0.3 + 1.9 * r^2.5) / ds))

`leg` 0.16 over `ds` 0.035 is 4.6 steps, times (1 - 0.38) for weave, times
a mean 0.84, is a corner every two or three steps. A root that turns
every other step is turning continuously, which is a curve. There were no
straight runs for a knuckle to interrupt.

`leg` 0.16 -> 0.4. And the hybrid comes free from the draw already being
heavy-tailed: r^2.5 keeps most legs short and lets a few run long, so one
root curves while another runs straight to an elbow and breaks.

      0.16   a tail: continuous undulation
      0.28   still a tail, the roots curve smoothly into hooks
      0.40   straight runs that break at hard corners, and the knuckle
             swell lands on the break where it can be seen

On the cliff the roots run straight out on the plateau and break at an
elbow over the lip. Path only; worst ring share unmoved.

## Foliage: plumes at the tips, after a wrong first pass

First pass withdrawn: single leaf cards scattered along the branch lines.
That is the naive version -- cards bedded into the wood, each reading as
its own sticker, no silhouette. Kept in runs/028-foliage/leaves.js with
what it is missing written at the bottom, because the plumbing (wind
channels, atlas indexing, the placement walk) is reusable.

What a game actually builds is hierarchical, and the references are Ori:
long sinuous dark wood, each branch ending in ONE pale feathery plume,
the crown a few big soft masses rather than a dome. That suits this tree,
whose shoots already end in horns -- a horn is a tip and a tip takes a
plume.

`runs/028-foliage/sprays.js`. A plume is a fan of low-poly ribbons, each
bending away from the branch's line, drooping under itself and tapering
to a point, so it has a silhouette from any angle and catches light along
its length. Not two crossed sheets. The atlas cell is a frond -- a midrib
with leaves along it over a soft underlay -- so one ribbon reads as a
whole spray rather than a leaf.

Three things were wrong on the way and each is a knob now:

      the fan sprayed evenly about the branch axis, which makes a radial
      starburst. A plume is a SWEEP: `flat` squashes the fan into one
      plane so the mass is elongated and flares past the tip.

      the atlas was lace. Bigger rounder leaves and a soft underlay drawn
      behind them give the cell a mass instead of a fringe.

      the plumes were small and separate. Denser fans drawn closer about
      the line merge into one soft mass per branch.

Normals blend between the plume's outward axis and the ribbon's own face,
so a plume shades as a mass without going dead flat. Wind rides in the
colour channels: R sway along the ribbon, G a per-ribbon flutter, B a
phase. Nothing reads them yet -- there is no wind shader here.

Still missing, in the order that blocks the look: branchlets, a level of
structure between the grown branch and the plume, which this tree has not
got; a baked frond atlas with a normal and translucency map rather than
one drawn on a canvas; canopy-volume placement so interior plumes fill
and the shell is what is seen; and the LOD chain down to an impostor.

### A sheet carries a sprig, not a plume

Too dense, and the cause was the balance between the atlas and the
geometry. The cell held a whole spray -- a midrib, forty leaves, and a
soft underlay drawn behind them to make it solid -- so one sheet already
was a plume, and fifteen overlapping came out as mush. A sheet doing the
work of a plume of sheets.

The cell is a sprig now: a thin midrib, four to six pairs of small
leaves, a gap here and there so it is not a comb, no underlay, and a
great deal of nothing. Four cells of differing sparseness so the overlap
does not repeat. Density belongs to the overlap, silhouette to the
arrangement; a sheet only has to carry a few leaves.

      cell      40 leaves + underlay  ->  8 to 12 leaves, no underlay
      fan       15 ribbons per plume  ->  26

Leaves read individually at the edges now and the branch enters the mass
rather than being buried in it.

Still off: the spray is too even, so a plume's silhouette is spiky where
the references are soft and rounded, and a plume whose tip sits in open
air floats free of the wood.

### The branchlet level: the fine wood is flat

The meshed branches are the CORE. Everything finer is flat -- a branchlet
is a ribbon, two-dimensional in section, that sprouts from a core branch,
forks a couple of times, droops under itself and carries sprigs along its
length. A tree cannot afford tubes at that scale and does not need them:
a twig against the sky is an edge and a silhouette, not a cylinder.

This is the level that was missing all along, and it is why the plumes
hung off the core tips floated free -- there was nothing between a thick
horn and a leaf. `runs/028-foliage/twigs.js`.

Sprigs sit ALONG the branchlets and alternate sides, rather than
clustering at a tip, which is what gives the canopy depth: leaves at
every distance from the viewer instead of in a shell.

      core branch   meshed, as before
      branchlet     a flat ribbon, forking twice, tapering, drooping
      sprig         a small card on the branchlet, from the four-cell atlas

Wind rides in the colour channels of both stems and sprigs -- R along the
branchlet from its base, G a per-piece flutter, B a phase -- so a
branchlet and everything on it can sway as one.

Still to do: the branchlets sprout anywhere the wood is thin enough,
including low on the trunk where a tree would have shed them; the sprigs
want clustering rather than even spacing; and the LOD chain is untouched.

### A branchlet obeys its branch

They were sprouting broadside and then wandering. The seat weighted the
parent's tangent at 0.35 to 0.75 against 0.9 of lateral, so a branchlet
left the branch sideways, and inside `grow` it turned by up to 0.22 a
step with no memory of where it set out. A wire stuck into a branch, not
a continuation of it.

      seat     along the branch first, out from it second:
               tangent x `lean` 1.25, lateral x `out` 0.4
      growth   `hold` 0.55 pulls back toward the direction it set out on
               every step, so it keeps its line; `wander` 0.22 -> 0.1
      fork     carries on the way the branchlet was already going,
               leaning off it rather than turning across it

The canopy now follows the branch structure -- each branch's trajectory
reads as continuing out through its own foliage -- instead of being a
ball of wires with a tree inside it.

### Hierarchy: the foliage bursts, instead of furring the wood

Hairy hand palm. Branchlets of one length sprouted evenly along every
core branch, so the tree was furred rather than massed. Two causes, both
the absence of hierarchy:

**Where.** Seats were placed wherever the wood was thin enough, evenly
along the run. A tree carries its fine wood at the ENDS. `distal` 2.2
weights a seat by how far along the branch it is, so the base of a branch
is bare and its end is crowded.

**What.** A branchlet was one order with a single fork. Now `orders` 3,
each `shrink` 0.56 of its parent, `kids` 2 of them, leaving at `open` 1.5
times the angle their parent did. Little at the base of a branchlet and a
spray at the end of it -- the thing opens out instead of running on as
one wire.

And the leaves ride the outer orders: a share of 0.12 on the first, 0.45
on the middle, all of it on the last. An inner branchlet is structure;
the mass belongs at the ends of it.

Still to do: a few branchlets still sprout low on the trunk, where the
shoot wood is thin near the foot and the distal weighting cannot see that
it is low rather than far out. It wants a height or a light test beside
the distance one.

### Meagre sheets: the cell was mostly empty

Not a direction problem. A sprig's leaves sat within a thirtieth of the
cell's width of its midrib, so most of a 256-pixel cell was transparent
and every sheet carried almost no ink. Overlapping more of them only
thickened a scratchy texture; the sheet itself had nothing on it.

      pairs     4 to 6   ->  6 to 9
      leaf      ll 0.62 to 1.12 of reach, lw 11 to 19  ->  ll 0.88 to
                1.23, lw 20 to 33, reaching most of the way out so
                neighbours overlap and a sprig reads as continuous
      depth     a darker sibling tucked behind each leaf, so a sprig has
                some depth in it rather than one flat tone
      card      1.5 x 1.1 of size  ->  1.7 x 1.7, the shape of its cell,
                since a square sprig squeezed into a strip reads thinner
                still

Still a sprig and not a plume: six to nine pairs, not forty, and no
underlay behind them.

Size overshot once on the way -- at 0.1 with the filled cell the canopy
swallowed the tree -- and sits at 0.062 with four sprigs a segment.

## Two tiers: a blocker and a garnish

The thing that kept breaking it was asking one asset to be both the mass
and the edge. A dense cell makes mush when it is the whole foliage; a
sparse one makes scratch. Both cells already existed -- the dense plume
from the first attempt and the sparse sprig from the second -- and each
was being made to do the other's job.

      tier one   a few big cards of the DENSE plume cell, set inside each
                 branchlet system where its wood is thickest. They block,
                 they hold the silhouette, they give the canopy a solid
                 middle. Nothing finer can do it: a sparse sprig blown up
                 only reads as a bigger sparse sprig.
      tier two   small sprigs scattered along the branchlets, over and
                 past the cores, breaking their edge and carrying detail.

Drawn in that order, mass first. The dense cell that was wrong as the
whole foliage is right as a blocker behind a scatter.

      core 1.35 x the branchlet length   a dome that swallowed the crown
      core 0.42, three a system          fills one branchlet system

The canopy has solidity in its middle and a broken fringe, which is what
neither tier could give on its own.

Still to do: the core cards are flat discs turned to face out of the
canopy, so they will swing when the camera orbits. They want either a
slight bend or a third card crossing, and the LOD chain is still untouched.

## A bench for one branchlet

Every foliage judgement so far was made on a whole tree: minutes to
grow, every branchlet behind its neighbours, and the one thing under
test lost in six hundred copies of itself. `runs/028-foliage/one.html`
grows no tree. A stub of core wood is made by hand -- thick to a
shoulder, thin past it -- and the generator seats one branchlet on it
where the wood first becomes thin enough. A grid of them, one cell per
hypothesis, laid out afresh in the plane each view faces, camera fitted
to the actual bounds.

The shoulder is not decoration. A seat is taken at the FIRST step thin
enough, so on an even taper that step is always a hair under the
threshold, where the generator gives a branchlet barely a third of a
chance of growing. A cell with no branchlet in it is not a quieter
result, it is no result.

Its one risk, worth remembering: a single system looks sparse because on
a tree its neighbours fill the gaps. Density read off this bench alone
would be wrong. What it is good for is everything else.

### Three faults it found in the first two grids

**The blocker cards were wound backwards.** Their faces looked INTO the
canopy. They still drew, being double-sided, but every pixel shaded with
its normal flipped -- against the dark ground hemisphere instead of the
sky -- so the tier that should block light came out grey under a garnish
that came out white. I had put that down to self-shadowing; switching
shadow casting off changed nothing, which is what sent me to look at the
winding. The sprig quads were wound the other way and so were fine, by
luck rather than design.

**The leaflet pairs were not pairs.** A leaflet is drawn along +x and
turned by a signed angle, which only ever sent it up or down the RIGHT
half of the cell. Both of a pair leaned the same way and the left half
was blank by construction.

**What was left stood at a quarter-turn to the midrib**, so it lay back
along it: a forty-pixel stripe down a two-hundred-and-fifty-six pixel
cell. Five sixths of every sprig card was empty. That is why the sheets
read meagre however long the leaves were drawn -- the earlier round
fixed their length and never asked about their angle.

All three were in the texture or the index buffer, and none of them was
visible on a whole tree. The grid of one branchlet, and a flat render of
the atlas itself, found them in an hour.

### One plant in both tiers

The blocker was loose single leaves, the garnish pinnate sprays. Close
up the crown held two plants again -- more quietly than the round discs
and lances of the round before, but the same fault, and this is the
third time it has come back in a different costume. Both tiers now draw
one `drawFrond`: a midrib with leaflets in pairs. The garnish is one per
cell, at a size where a card is a readable spray; the blocker is sixty
of them, small and packed and turned every which way, under a sparser
bed of larger ones. Nothing in the blocker is a shape the garnish does
not also have.

      grain   how many fronds the blocker packs in, and so how small
              each is. At 1 one leaf of the blocker is the size of a
              whole frond of the garnish and the mass reads as a plant
              with huge leaves rather than as the same plant deeper in.
              1.6 holds the two at one scale; 3.4 reads as moss.

### The thing that mattered most was not geometry

`deep` darkens the blocker alone. Nothing else all round made the two
tiers legible AS two tiers. At one value they are a single white lump
whatever their geometry does, because the blocker is the inside of the
mass and belongs BELOW the garnish in value, not beside it. Every
geometric fix -- size, count, placement, thickness -- was invisible
until the values separated, and obvious afterwards.

A caution with it: the darkening is baked into the texture, which is the
cheap answer. What it stands in for is light not reaching the inside of
a canopy, which a translucency or occlusion term would do properly and
would also respond to where the sun is.

### From the grids

      cant 0.8       a plume has thickness. At 0 the tier is a pane of
                     glass: a mass from the front, a line from the side.
                     At 1.2 it breaks into separate visible sheets.
      coreOn 1       plumes on two orders, not only the first. Kept to
                     the first the mass sits inboard of everything, on
                     the one stretch of the system with no leaves on it.
      sprout 0.2     children held to the outer half of their parent put
                     every leaf in the last quarter of a branchlet and
                     left bare wire behind: a stick with a tuft on the
                     end.
      inner 0.5      and the first order carries leaves too.
      every 0.055    0.08 left the crown wispy and holed and one-sided.
      len 0.5
      wide 0.0062    a card may be flat because a leaf is flat. A twig
      crossed        is a line, and one ribbon edge-on is a hairline; a
                     limb's worth edge-on at once is the hatched smear
                     the close views kept showing. Two ribbons crossed
                     at right angles, and a darker value, so what shows
                     through reads as shadow and not as noise.

Marginal at this scale, kept as dials and left at their old values:
`lie` (whether a sprig keeps the plane it is seated in or swings round
to face out of the canopy), `norm`, `turn`/`node` (leaves at nodes, in
two ranks or a spiral, instead of at every step by chance). They change
a branchlet visibly and a canopy hardly at all.

`green` is there and off. A hue makes the canopy read as foliage
instantly, and would make it the only coloured thing in the sketchbook.
That is a decision about the whole book, not about foliage.

### What surprised me

That the fix was a value and not a shape. I spent the first half of the
round on geometry -- card size, card count, where cards sit, how they
tilt -- and every one of those reads clearly NOW, in the pictures taken
after the blocker went dark, and read as nothing at all before.

### What broke

The batch harness rebuilt the foliage and never redrew the frame, so
nine variants came back as nine copies of the frame before the first.
The counts changed; the pictures did not. I had read two of those
pictures as results before noticing the files were byte-identical.

And a failed edit rolled back a whole file, leaving `grain` out of the
defaults while the code that reads it stayed in. An unset grain draws an
empty blocker; it only showed up because the batch always passed one.

### Still open

Branchlets still grow on low limbs a tree would have shed -- seed 4
carries foliage down to its root plate, because `from` asks only how
thick the wood is and nothing asks how deep in the canopy it sits. The
garnish fronds are all one size. No baked atlas with normal and
translucency maps. No LOD chain.

## The light a seat gets, and a ream with canopies on

Nothing asked how deep in a crown a seat sat -- only how thick its wood
was and how near the end of its branch -- so wood thin enough at the
bottom of a tree was furred exactly like wood at the top. Seed 4 carried
foliage down to its root plate.

      light   how much of a seat's chance falls to its height within
              the crown
      rim     how much to its distance from the crown's middle

Both read the crown that the seats themselves describe, so nothing is
placed: the shape of the lit region comes out of where the wood went.
They are a range, not a setting.

      light 1            the canopy lifts off the bole, and the tree
                         reads as roots, trunk and crown for the first
                         time
      rim 1.4            the crown hollows into a shell over open
                         structure; the limbs show through from below
      light 1.4, rim 1   open and structural, with holes in the crown
      light 1, rim 0.8   a solid broad dome on a clear bole
      and seats at 0.03

Seat spacing has a floor. `every` below about 0.03 changes nothing,
because it cannot ask for seats closer than the strand's own samples:
0.022 and 0.030 give the same tree. To fill a crown further the wood has
to qualify further in, or the systems have to be bigger.

### The garnish is two cards crossed

One card disappears edge-on, so the tier thins exactly on the
branchlets whose seats face across the view, and the thinning travels
with the camera. Crossed and fewer beats flat and more at a like
triangle budget: two sprigs a node at 0.056 carry more mass than three
flat at 0.045, and the second card picks up different light, which gives
the tier internal value for nothing.

The second card samples a DIFFERENT cell of the atlas. Two copies of one
frond crossed at a right angle read as an asterisk wherever the pair is
seen edge-on -- midribs meeting at a point, leaflets answering each
other exactly.

### Where a sprig points

      pitch 1.4, splay 0.4   the fronds line up along the twig they sit
                             on, and a branchlet reads as a compound
                             leaf: leaflets on a rachis. The hierarchy
                             is then legible at every scale -- leaf,
                             frond, branchlet, branch.
      pitch 0.1, splay 1.5   a bottlebrush: fuller cover, no direction
      fall 0.95              the mass hangs below the twig
      fall 0                 it stands up off it

`lie` barely matters now, and that is the crossed cards' doing: a pair
at right angles already occupies both planes, so which plane the first
one keeps has little left to say.

### The ream, with canopies

Twenty-four trees across eight sprout rules, two seeds each, and three
grounds, in `runs/027-ream/foliage-ream-{1,2,3,4}.png`. The foliage
holds across all of them. The boulder trees are the ones to look at: a
crown over stilt roots gripping a stone.

What the ream says that one tree could not: the crowns are all broad
domes. The foliage follows the wood, so variety in crown SHAPE has to
come from variety in branching, and these sprout rules give much the
same envelope however different the trunks and roots are.

### What broke

A query-name collision. The ream asks for `from=0` meaning the first
tree of the slice to grow; the foliage read `from` as the wood a
branchlet may sit on, so the threshold was zero, nothing qualified, and
every tree in the ream came out bare. The generator's dials are
prefixed `f_` in the page's query now.

That is the same shape as the measures that kept coming back clean: a
name that answers one question being read as the answer to another.

## Closing the round

Two more things came out of the bench after the ream.

**The blocker belongs through the depth, not behind it.** Looked at
down the branch axis, a blocker kept to the first order or two sits
inboard of everything and the outer half of a branchlet has nothing
behind its sprays. Carried on every order, smaller and more of them,
it reaches out among the garnish, and the crown gains interior shadow:
dark pockets between bright sprays, rather than one lit shell over
nothing.

      coreOn 2, core 0.5, two a path, deep 95

`deep` had to go with it. At 65, with the blocker spread through the
depth, it sat too near the garnish's value to read as behind it.

**A tone per branchlet** (`vary`), carried by its stem, its plumes and
its sprigs alike. A canopy built from one texture is one value
everywhere however many cards are in it. Drawn from [1 - vary, 1] it
only ever darkened, so the crown went dimmer rather than patchier --
mean luminance 99.4 to 88.5 across the range, and the spread NARROWED,
30.3 to 24.3. The measure was right and the question was wrong: I asked
whether the values spread and it answered that the canopy got darker.
Centred on 1, the mean holds and the spread rises with the dial. The
trade is that a bright branchlet lifts its blocker cards toward the
garnish and softens the split between the tiers; 0.4 keeps both.

Half the garnish cards are mirrored, so four drawn cells read as eight.
A frond is not symmetric about its rib, so its mirror is a different
frond for nothing.

### Pictures

      runs/028-foliage/branchlet-range-{top,side}.png   one dial a cell
      runs/028-foliage/canopy-before-after.png          this round
      runs/028-foliage/tree-s{1,4}.png                  two trees
      runs/027-ream/foliage-ream-{1..4}.png             twenty-four

### Still open

Branchlet seats are evenly spaced along the wood; real twigs come in
clusters. The garnish fronds vary 2:1 in size and not at all in shape
beyond four cells and their mirrors. `deep` bakes into the texture what
is really light failing to reach the inside of a crown, and so cannot
answer to where the sun is. No baked atlas with normal and translucency
maps. No LOD chain.

## Clustering, and a floor that forbids it

Branchlet seats arrive at a constant interval, which is a comb and not
a branch, so `bunch` makes the next gap a short one with some chance
and lengthens the gaps that are not short to match. On a stub at
`every` 0.07 it does what it should: twos and threes with bare wood
between, at the same count.

It is off, because at the seat density a crown wants it cannot work at
all. A gap shorter than the strand's own sample spacing is not shorter.
At `every` 0.03 the gaps are ALREADY at that floor -- that is what the
earlier finding about `every` 0.022 and 0.030 giving the same tree was
saying -- so the short gap cannot shorten and only the long gap can
lengthen. The dial thinned the crown by a quarter, 600 branchlets to
448, and clustered nothing. Clustering needs seats that are not already
as close as the wood can carry them, which would mean resampling the
strands finer, which is a change to the tree and not to the foliage.

Two wrong versions before that one, both the same kind of mistake:

- A heavy-tailed gap, the obvious first try. Powering a uniform draw by
  3 gives a tail of only 2.2 times the mean, so it read as "more
  seats" and nothing else.
- The gap redrawn on EVERY step rather than once when a seat is taken.
  The seat then fires on the smallest of a dozen draws, so whatever
  shape the distribution has, the dial reads as "more seats". Counts
  went 70, 94, 191 across the range; held properly they go 70, 69, 82,
  which is a dial that changes the arrangement and not the density.

And a confound in the bench, caught before it was believed: the light
test was still on, culling the stub's seats by a crown geometry a stub
does not have. A grid about seat spacing has to switch it off.

### The frond's four cells

They differed only in how many pairs they carried, which is four near
copies. A long slender frond and a short broad one are different
leaves: `H` and `reach` now vary with the cell too, and with the mirror
that is eight to draw the garnish from. Each ends in a terminal
leaflet, where before the rachis ran past the last pair as a bare
spike.

## Shading baked into the cells

A card is flat, so the only depth it can have is painted on it. Without
this a plume is one value from its heart to its rim and reads as a
cut-out of foliage rather than a handful of it.

      heart   how much darker a frond drawn near the middle of a plume
              cell is than one at its rim. The middle of a plume is the
              inside of a handful of foliage and sees no sky; the rim is
              the outside and sees nothing else.
      under   the bed pass darker than the top pass. It was the PALER of
              the two, which is the one thing a layer beneath another
              cannot be, and it had been that way since the plume cell
              was first drawn.
      root    a frond darker toward the base of its rachis. Those
              leaflets sit under the ones beyond them and under whatever
              else the branchlet carries; the tip is what stands in the
              light.
      wash    a continuous fall over the top of all of it -- radial into
              the plume's middle, and from the stalk upward along a
              garnish frond -- so the step from one frond to the next
              does not itself read as the shading.

The wash goes on with `source-atop`, which keeps it inside the leaves'
own alpha. `multiply` would have filled the gaps between them with an
opaque grey haze, because multiplying into transparency gives grey.

Swept on the cell itself before anything was grown: none is a flat pale
disc; soft recesses the middle a little; strong takes the heart to near
black and reads as a hole rather than a shadow. The default sits where
the heart is in shadow and the rim catches light.

At canopy range it is the difference between a grey fog with a crisp
fringe and a crown with clumps in it: light masses against shadowed
pockets, each spray at its own depth. It answers most of what the ream
said about the blocker reading as cloud from far off -- not because the
blocker got brighter, but because it stopped being ONE value.

What it still does not do is answer to where the sun is. All of this is
painted into the texture, so a plume's heart is dark whichever way the
light comes from. That is the cheap answer and it is the right one for
a card; the honest one is a translucency or occlusion term, and it is
still open.

## The shade was not coherent, and why

The baked version of the round before gave every card the same ball of
shading wherever it ended up. Two cards side by side then give two dark
middles with a LIGHT seam between them -- and that seam is a crevice,
the one place that should be darkest. Shading that belongs to the card
fights the volume. Shading has to belong to the crown.

The baked cues are all much gentler now; the depth is carried by three
terms on the geometry, as a vertex tint.

      shade   how enclosed a piece is by the rest of the foliage, from
              the local crowding of the seats
      sky     where it sits between the bottom of the crown and the top.
              No sun needed to know this one: down is down, and every
              piece in the tree agrees which way it runs, which is what
              makes the mass read as one solid rather than a swarm of
              separately shaded cards
      tuck    how far out along its branchlet it sits

### Four wrong versions, and what each taught

**Depth from the crown's middle** does almost nothing, because `rim`
has already culled the inner seats: the crown IS a shell, and a
shell-depth term on a shell is flat.

**The tier split cannot carry it either.** At this density the blocker
is mostly hidden behind the garnish, so darkening it moves few pixels.
`deep` 40, 55, 70, 85 all looked the same. What the eye sees is fronds.

**Crowding at the wrong scale.** A radius of `len` x 2.2 is comparable
to the crown itself, so the density field is nearly constant and the
quantile stretch turns a slow ramp into the full range: one side of the
tree darker, which is not form. At `len` x 0.8 it varies between
neighbouring clumps, which is the scale a clump is read at.

**And the one that mattered: every term could only multiply DOWN.** A
term that only darkens can only dim -- it takes the lit parts with it
and the spread NARROWS. Measured against no shading at all, every
one-sided version lowered both the mean and the standard deviation:

      none              whole sd 21.7    close sd 26.5
      one-sided, 0.5    whole sd 25.1    close sd 29.0   <- darker AND flatter

Centred on 1, so the exposed pieces lift above it and the enclosed sink
below, with `lift` dropping the whole leaf palette to leave headroom:

      none              whole sd 21.7    close sd 26.5
      centred, gentle   whole sd 25.7    close sd 29.8
      centred, set      whole sd 27.1    close sd 30.8
      centred, strong   whole sd 28.6    close sd 31.8

Now the contrast is built rather than spent, and it rises with the
dial. This is the same mistake `vary` made two rounds ago -- drawn from
[1-v, 1] it dimmed the crown instead of mottling it -- and I did not
carry the lesson across when I wrote these.

It also answers "less darker darks" for free: the darks need not go as
low once the lights come up.

### A measure that earned its keep

A histogram of the tint attribute, built straight off the generator
with no render. It showed in one line what four renders had not: the
whole range living between 0.6 and 1.0, with the RANDOM per-branchlet
term occupying as much of it as the two terms that describe form.
Shading that varies as much at random as it does with the form reads as
noise. `vary` went from 0.4 to 0.12.

## The dense core was shrunken leaves stamped into a mess

Named exactly, from reference: the blocker's density was coming from
making the same frond SMALLER and stamping it until the cell filled.
That is how you get density out of a stamp and it is not how foliage
looks. The inside of a canopy is not made of smaller leaves than the
outside; a cell full of miniatures reads as a finer plant standing
behind the real one.

The arithmetic says the same. A frond is 0.077 of a world unit. The
garnish card is 0.095 across with the frond filling its cell, and the
plume card is 0.32 across, so a frond drawn here belongs at about 110
pixels in a 512 cell -- about four across the card, and no amount of
canvas resolution changes that. `grain` 1.6 drew them at 75 to 109.

The cell is painted now, in the order a painter would:

      1   leaves under, full size, every which way, in seven or eight
          clumps rather than scattered evenly by angle -- scattered
          evenly it comes out a rosette, and foliage is lumpy
      2   a veil of airbrushed dabs over them, thick through the middle
          and thin at the rim, so the leaves inside DISSOLVE into a
          mass while the ones at the edge keep their shape
      3   leaves over: half at a clump's rim turned outward, where a
          leaf has a silhouette to break; half anywhere, so the middle
          keeps leaves standing ON the mass

`grain` is how MANY leaves now, not how small. `body` and `spray` are
the veil and its speckle.

The veil is the part that took three goes. Too thin and the cell is
leaves with a smudge behind them; too thick and the interior is erased
and reads as a hole, which is not a mass of foliage either -- the
inside should be the same leaves at lower contrast, not the absence of
them. Painting them together is also what makes the shading possible:
the veil is the only part of the cell continuous enough to hold a
gradient, where before the step from one leaf to the next was itself
reading as the shading.

## Five times too small

Measured against the reference: a leaf was 0.75% of the crown's width
where it should be nearer 5%. The leaf is now 3.5 times longer and the
counts come down to match.

      size    0.056 -> 0.196      the garnish card
      core    0.5   -> 0.9        the blocker card, relative to its twig
      cores   2     -> 3
      node    1     -> 2          leaves every other step, not every one
      wide  0.0055  -> 0.0115     the twigs with them

The compensation is what took the tries. Card area goes as the square,
so matching the old coverage needs a twelfth of the cards -- and a
twelfth of them, placed lumpily, leaves a crown full of holes. Equal
coverage is not equal fullness. Three times that count fills it.

And the same fault reappeared INSIDE the plume cell within an hour of
being fixed. Its leaves were drawn at a fixed 104 pixels, which against
the old card sizes was right and against the new ones is under half the
garnish's. That number is now `leaf`, with the arithmetic beside it,
because it has to move whenever `size` or `core` do:

      garnish card = size x 1.7 across, 256 px
      plume card   = L x core x 1.03 x 1.24 across, 512 px

At the new sizes that is 775 and 890 pixels per world unit, so the
garnish's 206 px frond is 0.266 of a unit and belongs in the plume cell
at about 236.

Two things the bigger leaf broke, both now mended:

- Fronds were placed by their BASE and run a whole length outward from
  there, so anything off-centre hung over the cell edge and alphaTest
  cut it off square. A straight edge across a leaf is the one thing a
  leaf must not have. They are placed by their middle now.
- The lit end of the shading started clipping to white, because the
  centred gains push above 1 and there was nothing above 1 to push
  into. `lift` 36 to 58 drops the palette to make room: white clipping
  0.32% of the crown to none, and the darks are no further down.

What is still open at this scale: a leaflet now covers enough screen
that the cutout's own steps show when the camera is close, because the
atlas is 512 and one leaflet is a quarter of a cell across. That wants
a larger atlas, or alpha that is a distance field rather than a
coverage mask.

## A blade, and a core that melts

Two notes, both right, both about making the job possible rather than
about getting the numbers right.

**The lance was making it hard.** A thin leaf covers little for its
reach and leaves a gap against every neighbour, so a mass of them has
to come from sheer count -- which is how the cell ended up full of
shrunken stamps in the first place. `broad` is the leaflet's width
against its length, and it is a blade now: 0.34, with `blunt` 0.88 so
the tip closes late. 0.18 is the old lance, still there, because
thin-leaved trees should exist; it is a turn of the dial and not the
only thing the dial does.

**The veil was spread evenly, so it softened the silhouette too.** The
silhouette is the one part that has to stay sharp: a bush is soft where
it is deep and hard where it ends. `melt` is how far out the veil
reaches, and it now dies to nothing well inside the leaves that make
the edge --

      melt 0.4    the core still reads as separate leaves
      melt 0.58   the core runs together, the rim is crisp
      melt 0.85   the softening eats the edge

and the leaves at the rim go on last, unveiled and a little lighter,
so the edge is made of distinct leaves standing out of a soft bush
rather than of the bush's own outline.

### What broke, twice, the same way

A frond is drawn from where it is put and runs a whole length outward
from there, so anything placed off-centre hangs over the cell edge and
alphaTest cuts it off square. A straight edge across a leaf is the one
thing a leaf must not have. Fixed for the body leaves last round and
then reintroduced for the rim leaves this round, because they are
pushed outward AND offset along their own axis. Everything in the cell
is placed by its middle now.

### And a reminder about how to edit this file

Two `replace` calls in an earlier batch were written without assertions
and silently matched nothing, so the veil kept its old numbers while I
read the renders as though it had the new ones. Every replacement in
this file is checked now. A silent no-op is worse than an error,
because the next three experiments are then run against a file that
does not say what you think it says.

## Pruning: four plumes, not fewer cards

One plume cannot be pruned. However thin you make the canopy by
REMOVING cards, every card left is the same full bush, so the crown
goes patchy -- gaps between solid lumps -- where a thinning tree stays
whole and lets light through. A thinner card has to be painted thinner.

The blocker sheet is four plumes now, at densities 1, 0.66, 0.4 and
0.2, as four 512 cells on one 1024 texture. The same five knots of
leaves in every one, so a thin plume is a thin version of the SAME
bush and not a smaller one.

      leaves under   26 x d^1.3     the body goes first
      veil           330 x d^1.7    and its reach pulls in with it
      spray          850 x d^1.45
      leaves over    16 x d^0.72    the outline goes last
      pairs a frond  6-11, x (0.42 + 0.58 d)
      `drop`         0.08 + 0.5 (1 - d)

The last two were the ones that mattered, and I did not have them at
first. Scaling only the NUMBER of fronds barely changed the cell: a
frond is already a dense object, so eight of them are still a hundred
leaflets and the sparse cell looked much like the full one. A bush
loses leaves, not only branchlets. `drop` is the chance a leaflet is
simply not there, and with it the four gradations separate.

The rim leaves thin far less than the body (d^0.72 against d^1.3),
because a bush loses its body before it loses its outline -- and the
outline is what says it is still a bush and not a bare twig.

A card chooses its plume from how crowded its part of the crown is,
with chance either way so neighbours differ, and `prune` slides the
whole crown along the scale. The garnish thins with it, or the plumes
would prune alone and the sprigs keep the crown solid.

      prune 0      76 / 24 /  0 /  0   per cent of cards per plume
      prune 0.3    19 / 59 / 23 /  0
      prune 0.55    3 / 27 / 53 / 17
      prune 0.8     0 /  4 / 35 / 61
      prune 1       0 /  1 /  9 / 90

Also: the card's uv is held a hair inside its cell. A uv exactly on the
boundary samples the neighbouring plume once the texture is filtered or
mipped, and the plume there is a different density. Nothing is lost,
since the painted blob never reaches its cell's edge.

And a caution about the measure that found it. The first histogram of
which cell each card wore came back 38/62/0/0 and I read it as a bug in
the uvs. It was a bug in the HISTOGRAM: a card spans its whole cell, so
half its vertices sit on the far edge, and counting vertices rather
than cards put half of every card in the next cell along. The renders
it made me doubt were fine -- re-shot, they differ by 0.06 of a grey
level.

## Pruned until the prime branches show

The note was that until the main limbs start bleeding through the
crown, there are too many leaves -- and that it is both where foliage
is allowed to sit AND how thick each plume is. Both, together:

      distal   2.2  -> 3.5     foliage held toward the branch ends
      every    0.03 -> 0.038   seats further apart
      bunch    0    -> 0.5     and clustered, with bare wood between
      prune    0.45 -> 0.5     each plume a shade thinner with it

600 branchlets to 270, 2255 sprigs to 973, and the trunk, the main
fork and the limbs crossing the crown all read. The crown is still
full: what has gone is the even fur over every inch of wood.

`bunch` is usable again because of this. It was off for a round, since
at `every` 0.03 the gaps were already at the strand's own sample
spacing -- a gap shorter than that is not shorter, so only the long gap
could lengthen and the dial thinned the crown instead of clustering it.
Moving the seats apart to bare the branches is what gave it room.

Either lever alone fails in its own way. Thinning the plumes alone
leaves an even fur of thin bushes over every branch, which is a dusty
tree and not a pruned one. Thinning the seats alone leaves solid bushes
with gaps between them, which is patchy.

### A measure that answered a different question, again

To put a number on "are the prime branches showing", I counted warm
pixels against cool ones in the crown's box. It read 0.0% to 0.4% wood
across every variant, including a frame with a limb plainly crossing
the canopy. The crop was wrong and the thresholds were wrong, and I had
not checked either against a case whose answer I knew. Thrown away and
judged by eye instead, which is what the brief says to do anyway.

## Two faults the last round was blind to

It did not look good, and neither of the reasons was what I had been
tuning.

### The canopy was lighter than the sky

Put beside the reference at the same size and measured:

                        mean   median   95th
      reference crown     44       37      85
      mine               123      113     212

Almost the whole of my canopy was brighter than almost the whole of
the reference's. Foliage is a DARK mass against a bright sky; mine was
a pale mass against a darker ground, which is why it read as frost and
has done since the first version. I had been filing the paleness under
"palette" and leaving it, on the grounds that green would be the only
colour in the sketchbook -- but value is not hue, and a leaf can be
dark without being green. `lift` 58 to 132 puts the crown's median at
77 against the reference's 37, in a scene whose own ground sits at 80.

The comparison is only fair because both were scaled to the same crown
width first. Absolute luminance across two different scenes means
nothing; what means something is the canopy against its own sky.

### The plume was a lollipop

`distal` 3.5 put every seat in the last fifth of a branch, so the
foliage sat BEYOND the wood and the wood stopped where the foliage
began. A plume should start halfway into its branch and the branch
should end halfway into the plume. That means seats back along the
wood, not only at its tip:

      from     0.34 -> 0.45    thicker wood may carry foliage
      distal   3.5  -> 2.0     and it is not held to the very end

and the prime branches are bared by `prune` 0.75, `bunch` 0.6 and
`every` 0.058 instead -- which is where that job belonged, since
`distal` buys branch visibility by detaching the foliage from the
branch, and the other three buy it by thinning what is attached.

Pushed the other way (`from` 0.6) the foliage climbs the trunk itself
and the crown loses its dome; 0.45 is where the limbs stay bare and the
plumes still sit ON them.

## Density and volume, not dark and light

Light and dark are a consequence. A canopy reads dark because you
cannot see through it; painting the leaves dark gives a dark THIN
thing, which is a different object. I had spent a round on `lift`,
chasing the luminance statistic rather than what produces it.

### What the measures ruled out

Sky surviving inside the crown's own outline, against three references:

      reference 68, the dense night tree    1.4%
      reference 70, green tree on blue     10.6%
      reference 71, shrub on a grey card   30.7%
      mine                                 25.8%

So there is no one right density: the references span from almost solid
to more open than mine, and mine is not categorically wrong. The
measure did its job by ruling out the hypothesis it was built to test.

And five times the cards changed nothing: 7445 plumes against 1050, and
the sky through the body went 25.8% to 25.4%. Each branchlet grows
outward into empty air, so more foliage makes the crown BIGGER rather
than denser. Density per unit of volume is roughly invariant under
pouring more on, which is worth knowing before ever reaching for that
lever again.

### What it was

What all three references share is that leaves deeper in the mass are
darker, so the eye reads a front and a back. Mine had no such ordering:
a flat field of leaves at one value, however many layers deep.

The crowding term was supposed to do this and could not, because it
read the SEATS. Seats sit on the wood: they say how much branch is
nearby, not how much leaf. The cards are what fill the volume and what
a card is buried in. Measured against every card in the tree -- cores
and sprigs both -- a card at the surface has few neighbours and one
inside has many, and the canopy gets a lit outside and a dark middle
without a single leaf being painted darker.

      shade   0.62 -> 1.2    how much being buried costs a card
      rim     0.8  -> 0.4    foliage in the crown's body, not only its shell
      prune   0.75 -> 0.3    and less of it cut away
      lift    132  -> 95     the leaves themselves back toward where they were

The branches now read as dark structure INSIDE the mass rather than as
gaps in it, which is what "bleeding through" should have meant three
rounds ago when I answered it with holes.

## Half the leaf

      size    0.196 -> 0.098    the garnish card
      core    0.9   -> 0.45     the blocker card
      cores   3     -> 8        and the counts up to fill what they left
      sprigs  2     -> 4
      node    2     -> 1
      every   0.058 -> 0.04

A card at half the width covers a quarter of the ground, so halving the
leaf empties the crown unless the counts come up fourfold. They are up
rather more than that, because matching coverage is not matching
fullness -- the same lesson as the round that made the leaf bigger,
only in the other direction.

`leaf`, the plume cell's own leaf size in pixels, did NOT move. It is
the garnish's 206 scaled by the RATIO of the two cards' world sizes,
and both cards halved together, so the ratio is unchanged. The comment
beside it carries the new arithmetic anyway: at size 0.098 and core
0.45 the two cells run at 1534 and 1784 pixels per world unit, which
puts the garnish's frond at 0.134 of a unit and asks for 239 here
against the 230 it has.

Laid beside the reference at the same crown width, a leaf is now about
the size a leaf is there.

## Percolation, and why the card had to grow

The plume read as a pipe cleaner: one closed outline with leaf-tips as
fuzz on it. What a canopy does at its edge is COME APART -- the mass
thins into islands, the islands into specks, and the specks stop. The
eye reads the whole transition, not the outline.

      edge    how far the islands reach past the solid core
      isles   how many are thrown

They shrink and thin with distance, in size AND in spacing, so the
thinning is in both.

### Three corrections while building it

**No gradients.** Percolation is not dissolving, it is the opposite:
discrete pieces with hard boundaries and real gaps. A soft dab under
each island piled into a halo that alphaTest kept as a glowing disc,
and a fringe that fades is a fringe that has gone back to being an
outline with fuzz on it. The islands carry no veil at all.

The same fault was in the CORE and had been all along. The body veil
was painted normally, so it laid its gradient onto bare canvas too,
alphaTest kept whatever rose past the threshold, and every plume wore a
disc of fog. It goes on with `source-atop` now: it can only tint what
is already drawn and never adds alpha of its own. The veil's job is the
inside melting together; the edge belongs to the leaves.

**No stalks.** A frond is drawn along a rachis, so the leaves of one
sit a long way from the point it was placed at. Fine for a spray
hanging off a twig, wrong for a lump of mass at a given spot -- the
islands were landing with a bare stalk where the island should be.
Everything in the fringe is a `drawKnot` now: leaflets radiating from
where it is put, no rachis, so where it is put is where it is.

### And the card had to grow

      core 0.45  ->  a plume card 3.7 leaflets across
      core 0.90  ->  7.5
      core 1.60  ->  13.3
      core 2.40  ->  20.0

A core with a fringe of islands beyond it needs fifteen or twenty
leaves of room. There is no drawing of it that fits in four. The leaves
did not change size -- the card did, from 0.29 of a world unit to 1.02,
with `leaf` down from 230 px to 67 to keep the leaf itself where it
was.

That is also the first real evidence on the shortcut: at core 1.6 the
tree carries 994 blocker cards where it carried 3976, a quarter of the
sheets for a denser and better-broken canopy. The cost is that a card
that big is a visibly flat plane when it catches the light edge-on.

## The fringe was still a pipe cleaner, and why

Checked first whether the last pass had landed: the committed defaults
render byte-identical to the picture I had sent. It landed. The fault
was in what was built.

A round core with islands scattered evenly by angle in a band outside
it has a CHARACTERISTIC RADIUS. That is what a pipe cleaner is --
bristles at one distance from an axis -- and hardening the islands'
edges does not touch it. The structure was a fuzzy ring with sharp
pieces in it.

Percolation has no characteristic radius. Sites on a lattice are
occupied with a probability that falls from the middle outward, and
what comes out is the connected component: solid where p is above the
lattice's threshold near 0.59, ramified with fjords cutting into it
where p is near it, loose islands where p is below. The holes inside
are as much the shape as the edge is, and no two directions out of the
middle look alike. The plume cell is that now -- one lattice of about
thirteen sites across, each occupied site a knot of leaves a little
wider than the lattice step, so neighbours run together into mass and a
site with no occupied neighbour stands alone.

      pmax  0.62 + 0.52 d     the four gradations, from well above the
                              threshold to hovering at it

### The knots were pinwheels

Leaves spaced evenly around a point make a star, and a star repeated
across a lattice is a pattern you read instead of the foliage. Angles
are drawn rather than spaced now, and the leaves' roots are scattered
over a small disc, so a knot has no centre to point at.

## Too much volume

      len     0.5 -> 0.18    branchlets much shorter
      orders  3   -> 2       and one fewer level of burst
      kids    3   -> 2
      core    1.6 -> 1.0     the cards down with them

497 branchlets to 126, 994 blocker cards to 252, 2047 sprigs to 542.

### A camera that fits its subject cannot show volume

Every whole-tree render in this log was framed by fitting the bounding
sphere, which normalises size: a crown twice as big fills the same
frame and reads the same. Comparing volume needs a FIXED camera, and
with one the differences are plain.

The span measured off those frames is almost useless on its own --
326 px to 258 px across the range, a fifth, while the mass visibly
halved. What shrank was the number of overlapping cards, not the
crown's reach. Volume here is card count and card size far more than
it is extent.

Two broken measures on the way, both the same mistake of not checking
against a case whose answer I knew. First the span came back 999 px for
every variant, because the mask took "not the background colour" and
the dark sky band across the top of the frame is not the background
colour. Then at a closer camera it read 999 because the tree filled the
frame. Isolating the tree by brightness and dropping the sky band gives
numbers that separate.

### What it costs

At this volume the foliage is back to distinct tufts at the branch
ends, which is the lollipop again -- the thing `from` and `distal` were
set to cure. A short branchlet cannot both start halfway along its
branch and reach past its end. That tension is an argument for the
secondary-branch skeleton rather than against the lower volume: a real
secondary branch would carry several small tufts ALONG itself, where
one short branchlet can only carry one at its tip.

## Paltry or a cloud, and the mechanism

Named exactly: the plumage had two settings and nothing between them.
The mechanism was in one line.

      sz = C.L * o.core        the card sized against its twig's LENGTH

So a long reach forced big cards and small cards forced a short reach.
There was no way to ask for many small units spread over a wide reach,
which is precisely the missing middle. It also meant no single atlas
could match every card: one on a third-order twig was a third the size
of one on the first, so the cell's `leaf` was right for some cards and
wrong for the rest, which is why that number kept going stale.

      sz = o.core * (...)      absolute, in world units

And the card count comes from the twig's length instead, so a long
branchlet wears a ROW of clusters and a short one wears two.

### The unit has to be long, and the length belongs to the arrangement

A crown of ROUND units can only be sparse blobs or overlapping blobs.
A long unit lies along the twig that carries it and the eye follows the
line, so it reads as structure at any density -- which is what the
reference canopies are made of, and what a secondary branch would be.

Stretching the card to get it is wrong, and the arithmetic says so: a
card that is not square stretches its cell, so an elongated drawing
comes back round on it, and pre-squashing the drawing to compensate
deforms the leaves. The length belongs to the ARRANGEMENT -- several
round clusters in a row down the twig -- not to the sheet.

The clusters also had to be spread along the whole twig. Bunched in its
middle third, as `coreAt` had them, a row is one blob again.

### Two things ruled out on the way

Fewer, bigger cards does not break the bimodality: at 108 cards of a
world unit each the crown is as much a cloud as at 994. The holes in a
percolation cluster do not help when the cards behind fill them.

And shrinking everything (`len` 0.18, two orders) does not either -- it
only moves the tree to the paltry end, where the foliage is tufts at
the branch ends and the lollipop is back.

## Weight, and limbs that differ

Two things I thought were wrong with it, acted on rather than asked
about.

**The crown had no weight.** Everything radiated out and up and the
underside ended flat, so the canopy read as a cap set on a trunk rather
than a mass hung off it. `droop` now pulls harder the further out a
branchlet gets, `sag` carries that into its children -- a child of a
drooping branchlet starts from a direction already falling, so the
outer parts of a system hang well below the twig that holds them -- and
`rise` turns the last of it back up, which is what the end of a real
branchlet does and what keeps a drooping crown from reading as a wilted
one.

      droop 0.9, sag 0.8, rise 0.5

**The outline was a smooth dome.** Spread evenly over every branch end
the crown averages out; the references lobe, because each limb pushes a
bulge of its own and the gaps between them are as much the silhouette
as the bulges. `vigour` is drawn once per strand, so one limb is thick
with foliage and its neighbour thin.

The two fight at their extremes: at `vigour` 1.6 with `droop` 1.1 the
lobes merge into one hanging curtain that buries the trunk, which is
neither. 0.8 and 0.9, with `light` up to 1.3 to keep the crown off the
bole, is where both read -- distinct masses with weight in them, and
the trunk running up into the middle.

Its own rng stream, so turning it does not reshuffle every other draw
in the generator.

## One kind of foliage, and the pinnacles

Three notes, and the second of them finished something I had left half
done.

**The garnish read as blossom.** It was a pale pinnate frond where the
blocker is knots of leaves, so the crown held two plants and the
lighter one scattered over the darker read as flowers. Both cells are
`drawKnot` now, from the same leaf, at each card's own scale -- the
garnish card is 0.167 of a world unit and a leaflet is 0.077, so its
cell holds a tuft of four or five, not a spray.

**The cards were dark in the middle.** A card's middle is the part
facing you, which is where the light is. `heart` and the radial `wash`
were a habit from when the cell had to carry the shading itself, and
they survived the round that moved the depth onto the crown. Both are
zero now and burial carries all of it, raised to 1.8 to take the work
the card shading had been doing.

**And they faced every which way.** `cant` 0.8 tilted each card up to
forty-five degrees off the direction out of the canopy, which is what
gave the parasol look. It was there to give the tier thickness before
burial existed; 0.3 now.

**The pinnacles.** Rather than repaint anything, the garnish is PLACED
where the foliage is at its lit surface -- few clusters around it and
high in the crown -- instead of scattered evenly through the mass.
`crest` is how buried a sprig may be before it is dropped and `brow`
how much of that test is height rather than burial. A lighter tier
scattered through a mass is blossom; gathered on the crest it is the
part the light reaches.

### And the percolation cluster had to go

It lived in the cell while the card was thirteen leaves across. The
card is absolute now, at about four, and a four-by-four lattice has no
structure in it -- there is nothing ramified that can be drawn in four
leaves. The cell is one clump again. The ramification belongs to the
canopy, in the row of clumps down each twig and the gaps between the
twigs, where there is room for it.

## Faces that pay for nothing

A card buried inside the mass is waste by definition: the cards in
front of it are opaque where they draw, so it costs triangles and
contributes no pixels. With the cards facing out of the canopy they
stack nearly parallel, which makes that occlusion total rather than
partial -- which is what "repeated parallel angles of opaque layers"
names.

`hide` drops a cluster buried deeper than it in the foliage around it,
using the same measure that shades them. Against the uncut tree:

      hide 0.9    811 of 965 cards   0.07% mean pixel change
      hide 0.75   720               0.16%
      hide 0.6    611               0.34%
      hide 0.35   491               0.57%
      hide 0.15   342               0.91%

A quarter of the blocker tier goes for a sixth of a grey level. The
default is 0.75. Below about 0.5 the interior opens and the trunk shows
through -- visible in the pictures well before the number says much,
because cards that were hidden change few pixels when they go and the
holes they leave are narrow.

### The cull has to come after the draws

The first version skipped a card BEFORE it had taken its random
numbers, which shifted the rng for every card behind it. Culling 16%
and culling 44% then moved the picture by about the same amount -- 4.3
and 5.6 of 255 -- which is the signature of a shifted stream and not of
missing cards. Moved after the draws, the same culls read 0.18 and
1.27, and the series is monotone in the amount removed, as it should
be. A cull that reshuffles what it keeps cannot be measured.

## How foliage is actually built, read rather than guessed

Reverse-engineering a screenshot had me rediscovering standard practice
by collision. What the field actually does, and where each thing lands
against what is in this repository.

### Normals are transferred from a proxy, not taken from the card

The near-universal technique. Each leaf card's own normals are thrown
away and replaced with normals from a simple proxy -- a sphere, dome or
hull over the canopy -- so the whole crown lights as one volume instead
of as hundreds of separately-facing sheets. Blender does it with a Data
Transfer modifier; the Maya route is to sit a sphere over the foliage,
transfer, lock, delete the sphere. SpeedTree has no direct equivalent;
the nearest is the Leaf generator's Parent Puffiness anchor set to
Global, which spherizes leaf normals about the canopy centre.

This is `norm` in twigs.js, which blends each card's true normal toward
the direction out of the canopy. I built a crude version of the
standard technique without knowing it was one. Two things the field
knows that I did not:

- it is normally taken much further than 0.7, often all the way
- taken ALL the way it is a known failure: one practitioner reports
  sphere-projected normals making shadows too uniform, and preferring a
  partial smoothing. So it is a dial, and the dial is the answer to the
  parasol problem -- cards may face any way they like if their shading
  does not come from their facing.

### The back of a leaf is lit, and thickness is baked

Leaves are drawn double-sided with a WRAPPED diffuse term, so the side
facing away from the light still receives some. Crysis derives a local
thickness from an inverted-normal ambient occlusion bake and stores it
in vertex colour; the cheap form is a negative N.L term times an
opacity mask.

The burial value this repository computes per card IS that occlusion,
arrived at independently, and it is currently spent on a tint. Feeding
it to a translucency term instead is what the field does with it, and
would let the thin outer foliage glow where the light passes through
it rather than merely being painted lighter.

Crysis also stores a painted AO in vertex alpha, which is the same
thing again: baked occlusion as a vertex attribute is the standard, not
a trick.

### The card is trimmed to its alpha, and this is the waste

A quad that is sixty per cent transparent still rasterises those
pixels. Practitioners cut the alpha-mapped plane to the shape it
represents, to keep the amount of alpha on screen as low as possible --
and report that fragments discarded by the alpha test cost nearly as
much as fragments that are kept.

This is a SECOND kind of waste from the one `hide` addresses. `hide`
removes cards that cannot be seen. This removes the empty corners of
cards that can. Every card here is a rectangle sampling a round-ish
clump that fills perhaps half of its cell, so something like half of
every card is being rasterised for nothing.

### Alpha is a distance field, not a coverage mask

Horizon Zero Dawn's vegetation uses signed-distance alpha textures,
thresholded through the mip chain at 0.5, so the cutout stays clean
when minified and when magnified. This is exactly the fault noted here
when the leaves were made large and the cutout's own steps began to
show. It is not a limit to live with; it is a solved problem.

### Engine-level, for the record

A depth pre-pass followed by a geometry pass with an equal-depth test,
so only visible pixels are shaded -- at the cost of quad overdraw on
fine detail. Distance is handled by octahedral impostors (Fortnite's
default is a 12x12 grid of views at 2048) and, in UE 5.7, by Nanite
voxels for aggregate distant foliage.

### Where this project is not like the others, and could do better

Every pipeline above bakes a cluster atlas from high-poly leaves
because an artist cannot place ten thousand leaves by hand. The card
exists as a COMPRESSION of geometry nobody can afford.

Here the foliage is generated. Which means:

- the proxy for normal transfer need not be a hand-placed sphere. The
  canopy's own shape is known, so the normal can come from the real
  surface of the mass rather than from a stand-in for it.
- the occlusion need not be baked by a renderer. It is already computed
  from the card cloud, exactly, cheaply, per card.
- and the card need not be a rectangle. The cluster in the cell is
  drawn by us, so its silhouette is known: a fitted polygon of six or
  eight vertices around the drawn alpha would cut the rasterised area
  roughly in half for a handful of extra triangles. Hand pipelines do
  this manually, per asset, badly. It is free when the texture is
  generated with the mesh.

That last one is the thing worth building. It answers the waste
directly, it is not what anyone else can easily do, and it costs
nothing in appearance because the removed area is transparent.

## A spoon, not a sheet

Named from the reference: the sub-plume is a deep curved shell -- a
spoon, or a flute -- and several of them nest into one plume. A flat
card cannot be that at any size.

Three faults that would not go away turn out to be the same fault:

      a flat card has no silhouette edge-on       -> a shell has one from every angle
      flat cards stack parallel and pay nothing   -> shells nest instead of stacking
      a flat card has ONE normal, so its shading  -> a shell's normal turns across its
      has to be painted into the texture             own surface

That third one is the whole history of this round in one line. `heart`,
the radial `wash`, the per-card gradients, the dark middles -- all of
it was painting onto a flat card what a curved one simply has. The
normal is taken from the surface by difference against its neighbours
now, so it turns across the shell, and the texture carries no shading
at all.

      bow     how deep the shell is, as a fraction of its size
      dish    0 a flute, curved across and straight along, which lies
              down a twig; 1 a bowl
      facets  how many vertices across

The hollow faces INTO the canopy and the back of the spoon faces out,
which is the side anything outside the tree can see.

### What it costs

      flat          4 verts,  2 tris a card    1440 for 720 cards
      facets 3      6 verts,  4 tris           2880
      facets 4     12 verts,  8 tris           5760
      facets 5     20 verts, 24 tris          17280

At 4 triangles there is one bend and almost no benefit. At 8 the shells
read with real curvature and the crown lobes. At 24 they are smoother
and not better. 8 it is -- four times a flat card, for the thing that
makes three separate problems stop being problems.

## The silver back

The shells had made the canopy dark, because the paint was still set
for flat cards that had to carry their own shading: `lift` 95 and
`deep` 92 on top of a shell that self-shades in its hollow.

Now the form comes from the geometry, the paint does not have to, and
can go back to being bright.

      lift   95 -> 45       the leaf palette
      deep   92 -> 55       the blocker against the garnish

Pushed further -- `lift` 20, `deep` 38 -- the mean goes from 116 to 133
and eleven per cent of the canopy clips to white. That is not more
brightness, it is form thrown away in the highlights, and the standard
deviation RISES as it happens, so the spread is no guide. One per cent
clipped is the keeper.

### And a shell makes specular worth having

On a flat card the highlight is one value across the whole sheet and
says nothing; the obvious move is to kill it, which is where roughness
0.84 came from. On a shell it rakes across the curve, and that is what
the silver IS. `gloss` 0.4 with a little `sheen`.

Whole-tree it is worth almost nothing by the numbers -- mean 116 both
ways, within a point. Close up it is the whole difference, which is
another case of a statistic over a whole frame having nothing to say
about a thing that happens at the scale of one piece.

## The distortion was two things

**The shell's uv was laid by its parameter.** A curved patch covers
more surface than its chord does, and the excess is where the slope is
steepest -- at the rim of a bowl. Mapped by the parameter, a unit of
texture stretches over that excess, so every leaf near a shell's rim is
pulled out of shape. It is measured along the surface now, by
cumulative chord length down each row and column, so a leaf keeps its
proportions wherever on the shell it falls. A fault I introduced with
the shells and did not look for.

**And the leaf had no silhouette.** A smooth blade was fine while a
leaf was a few pixels of a cluster. At the size they are now it reads
as an amoeba draped over the shell, because its outline says nothing. A
leaf's outline is what makes it legible when it is large, and what
gives a clump of them a notched edge rather than a scalloped one.

      lobes   how many each side carries
      notch   how deep the sinuses cut toward the rib

Built with a sine first, which comes out scalloped: a sine's minima are
round and a leaf's sinuses are cut. A triangle wave gives cusps at the
notches and straight ramps for the lobe edges, which is the shape.

### What else the reference says, not yet taken

The clusters in it are WIDE and roughly horizontal, not round -- long
sprays that lie across rather than tufts that sit. And each carries its
own value structure, dark at its base and light along its top, which is
a gradient within one cluster rather than between clusters. Both are
still open here.

## Where a thing belongs: the texture or the geometry

Both open items from the reference are the same question, and it has a
general answer.

A texture can only carry what is true in the LEAF'S OWN FRAME. Anything
that has to agree with gravity, or with the light, or with the canopy,
cannot live there, because a card's own axes point wherever its twig
points. That is why every painted gradient in this log has failed: a
dark-at-the-base painted into a cell is dark-at-the-base for one card
in ten and dark-at-the-side for the rest.

      the leaf's shape, its lobes, its colour      -> the texture
      how the mass is lit, which way is down,
      how buried it is, how wide the cluster is    -> the geometry

**`blush`** puts the cluster's value structure where it belongs: each
shell vertex is tinted by its own height within that shell, so every
shell in the tree is dark underneath and light along its top, and they
all agree about which way down is. The reference paints this into the
cluster because a painting has one viewpoint and can afford to.

**`wide`/`long`** makes the cluster wide in the GEOMETRY. A card that
is not square stretches its cell, so the cell is drawn pre-squashed by
the same factor and the card's own stretch undoes it exactly -- a leaf
drawn tall in the cell comes out round on a cluster that is wide. The
two numbers are one number seen twice and must always match.

### And a bug the wide card exposed

`bow` was scaled by the card's overall size rather than by the
half-extent of the axis it curves ACROSS. Square, those are the same
number and nothing showed. Made wide, the bow kept its depth while the
card got short in that axis, so at `long` 0.42 the depth was twice the
card's own height and every shell rolled up into a tube -- the crown
filled with vertical spikes and I first read it as stretched leaves.
Measuring the cards said otherwise: the aspects agreed exactly, 0.42
against 0.42, so the stretch was not where I was looking.

## Lifted off the branch

A limb that drooped wore a hanging sausage of foliage that curled down
and round with it: the plume was obeying its branch rather than
sitting on it.

The cause was `ride` at 1. It was put there so a plume would lie along
the wood instead of being a disc stuck on a stick, and at 1 it does
that and then keeps going -- the cluster's long axis IS the twig's
direction, so the mass traces whatever the twig does. 0.4 is the
setting: enough to know where its branch goes, not so much that it
goes there too.

Two rules added with it, both the same fact about plants -- leaves are
held to the light:

      seek   the cluster turns its face toward the SKY rather than
             merely out of the canopy
      perk   and sits above the twig that carries it rather than on it

Each alone lifts the mass a little and it still traces; `ride` is what
unhooks it. Which is worth remembering: the dial that caused a fault is
not always the one that looks like it should fix it, and two plausible
new rules did less than halving one old one.

## The clusters' own axes, drawn

`axes` draws a line out of every cluster along its NORTH -- the card's
long axis -- in warm, and a second along its FACE in cool. Nothing in
the tree depends on them. They exist because every argument in this log
about `ride`, `seek`, `cant` and `perk` has been an argument about
which way these point, conducted by squinting at the foliage that hides
them.

`axes` 1 draws them over the foliage, 2 through it; with `core` turned
down to a token and the sprigs off, the canopy is nothing but its axes.

What they say about the tree as it stands:

- the warm norths lie ALONG the limbs and fan out with them, which is
  `ride` 0.4 still doing most of its work
- the cool faces are nearly all vertical, because `seek` 0.7 pulls them
  to the sky and overwhelms the direction out of the canopy

That second one is worth looking at twice. It means the shells are now
very nearly a stack of horizontal planes -- which is exactly the
"repeated parallel angles of opaque layers" fault from before, put back
by the dial that lifted the plumes off their branches. The foliage
hides it; the axes do not.

## Too many points

Drawing the axes made it plain: seven hundred and twenty clusters is
not a composition, it is a fog. Nothing that many can be balanced, and
no shape can be made of pieces nobody can see one of.

Fewer and bigger, and the cell rebuilt to suit, because a bigger card
holds more leaves ACROSS and the clump's knot count was tied to the
leaf rather than to the cell -- a card made four times larger drew the
same few knots and came out empty.

      720 clusters of 0.32 world   ->   243 of 0.74

### And the percolation cluster comes back

It had to go when the card shrank to four leaves across, because a
four-by-four lattice has nothing ramified in it. At 0.74 the card is
twelve across and there is room again -- and at this size it earns its
place for a reason it did not have before: a shell this big reads as a
SHEET whenever it turns edge-on, and a sheet with holes through it does
not. The voids are the point.

### Where the floor is

Pushed to 44 clusters it overshoots badly. The cards are then so large
that the eye reads the CARD, and the canopy is a stack of feathered
plates. 81 still shows card silhouettes. Around 120 they stop being
individually readable and by 240 it is foliage again.

So the instinct was right about 720 and the floor is higher than it
looks: somewhere near 120, below which the unit becomes the subject.

## Fewer still, and the two bugs that were stopping it

"The fewer the better" turned out to be right, and twice what looked
like a floor was a bug.

**The silhouette was the CARD's edge.** A knot reaches nearly two of
its own radii past its site, and the lattice was laid out to a fixed
200 of 256 -- so with a big leaf the content ran past the cell and
alphaTest cut it off square. A big cluster therefore wore the card's
own boundary, arced by the shell, which is exactly what a plate is. The
lattice is pulled in by the knot's reach now, so the cluster's ramified
edge is its silhouette.

**The voids were tied to the leaf.** The lattice step was a multiple of
the leaf, so a card made larger got a FINER lattice: the holes shrank
with the leaf and the cluster came out solid with a ragged rim --
a plate again, by a second route. The lattice is a fixed count of
sites across the CELL now (`sites` 13), and each site simply holds
more leaves when the leaf is small against the step. The structure is
then the same at every leaf size and only the grain changes.

With both fixed:

      720 -> 243 -> 28 clusters on a tree

and 28 reads as big lobed masses with leafy ramified edges, with the
limbs showing through. The blocker tier is about 240 triangles.

What makes it work at 28 and not before is that the cluster is now a
SHAPE -- ramified, holed, with an edge of its own -- rather than a
patch of texture on a quad whose outline does the talking. At that
point a canopy of two dozen of them is a composition and not a fog.

---

## The canopy as a cascade: bulbs, then specks (prediction, not yet seen on a tree)

Reconstructing the crown from large crude shapes that ARE its body, with
smaller shapes thrown outward from each to break the edge. The ramification
moves out of the 512-pixel cell, where it only ever had room to be a fringe,
and into space, where there is room for it.

Placement no longer follows the branchlets one-for-one. Furthest-point
sampling picks `bulbs` seats so they spread over the crown rather than
clumping where the wood is thickest; every other seat joins its nearest
bulb; the bulb sits at that group's middle and spans its mean spread, so it
covers the foliage of the limb it belongs to instead of being a sphere of
fixed size. From each, `grow2` throws `spawn` children into the outward
hemisphere at `reach` parent-radii, each `taper` smaller, for `gens`
generations.

A shape's generation chooses its plume cell: 0 dense and fine for the bulbs,
3 sparse and coarse for the specks. The leaf is drawn larger in the later
cells by exactly the factor the card is smaller, so a leaf is the same size
in the world on a bulb and on a speck. That is the point of the whole
arrangement -- the shapes vary in size by a factor of six and the foliage
does not.

Predictions, written before the first tree:

- The silhouette will come from the bulbs and the break-up from the specks,
  which is the first time those two jobs have been done by different objects
  rather than by one population tuned to a compromise.
- The card count rises (6 bulbs, spawn 3, gens 3 is 240) but the *mid-sized*
  population, the one that read as a fog, is gone: the distribution is a few
  big, some middling, many tiny.
- `gens` 3 may be one too many. 27 specks per bulb at 0.195 of its size is
  likely a sprinkle too fine to see and a bill to pay.

Two faults found and fixed before the tree was rendered:

- The plume cell is pre-squashed by `wide`, and the later generations' leaves
  are drawn up to five times larger. Nothing accounted for the squash in the
  fit, so the last cell's leaves were cut off square at its top and bottom.
  The leaf scale is now capped at what the squashed height can hold; the
  smallest specks' leaves come out a little under size as a result, and they
  are specks, so it does not show.
- The burial cull would have eaten the bulbs. A bulb sits at the middle of
  its own cascade with every descendant around it, so it is by construction
  the most buried card in the tree -- the cull would have removed exactly the
  shapes meant to carry the canopy and kept the ones meant only to break
  their edge. Generation zero is now exempt.

The second of those is the recurring shape of this whole run: a measure that
was right for one population is wrong the moment the population stops being
uniform. Burial as a proxy for redundancy assumed every card was
interchangeable with its neighbours. It is not any more.

---

## Why the cascade's bulbs did not show, and the three faults behind it

The first cascade rendered and the canopy looked exactly as it had before
it existed: small clumps strung along bare drooping branches. Turning
`gens` from 3 to 2 took the card count from 186 to 59 and changed the
picture almost not at all, which said plainly that the cores were not what
anyone was looking at -- the 490 garnish sprigs were carrying the whole
canopy on their own.

Drawing the six bulbs with everything else switched off showed three
separate faults, none of them the one I expected (I had assumed they were
merely buried).

**They were all in one place.** Furthest-point sampling spread the picked
seats over the crown, and then each bulb was placed at the centroid of the
group of seats that joined it. A centroid pulls inward, and the centroids of
six groups that tile a crown all land near that crown's own middle. The line
after the sampling undid the sampling. The bulbs now sit at the sampled
seats themselves, pushed outward from the crown's middle by `flare`.

**They were a fifth of the size needed, and no multiplier fixed it.** Size
came from the mean spread of each bulb's member seats, which measures how
the wood happens to be arranged and bears no fixed relation to the crown.
At `bulb` 4 they were still small. Size is now absolute: N shapes covering a
crown of radius R want a radius near R/sqrt(N) each.

**They were plates.** `long` 0.6 makes a card two-thirds as tall as wide and
`seek` 0.7 turns its face to the sky, so six bulbs were six horizontal slabs
stacked through each other -- one is visible edge-on in the diagnostic as a
near-black sliver. A bulb is a volume and now takes `round` and `seek0`; a
speck is a leaf spray held to the light and keeps `long` and `seek`, with
the generations interpolating between.

And a fourth fault in the texture, which would have kept the bulbs invisible
even with the first three fixed: a bulb's cell was no denser than a speck's.
Raising occupancy barely moved it, because density in that cell is set by
how far a knot reaches against the lattice step, not by `p` -- at gen 0 a
knot spans about one step and at gen 3 about twelve, so the small-leaf cell
could not be solid at any occupancy. The leaf count per site was a constant
guess tuned for one generation; the two ends of the dial wanted opposite
corrections, which is the sign it was never a constant. It is now set from
the area a site has to cover. With that and `mass`, occupancy falls from
well above the lattice threshold at the bulbs to near it at the specks --
which is the percolation the whole arrangement is named for, and doing it
within a single cell at a single p never was.

What surprised me: how completely a measurement can be undone by the line
after it. The sampling was correct, the centroid was reasonable, and
together they produced the exact opposite of the intent, silently, with no
error anywhere.

---

## The flat-topped bulb: the bow fault, seen from its other side

With the bulbs finally large and spread over the crown, every one of them
was cut dead flat across the top, with the foliage hanging below that line
in drips. The obvious suspects were all wrong, and ruling them out took
longer than it should have:

- Not the atlas. Pulled the plume texture out of the running page and split
  it into its four cells: ragged on all sides, no flat edge anywhere.
- Not the UV. The card maps the whole cell, corner to corner.
- Not the aspect. `round` 0.6 and `round` 0.95 both show it; the second is
  merely taller.
- Not the garnish, not the cull, not occlusion by a limb.

It is the shell. `deep = bow * tall`, and making generation zero ROUND made
`tall` nearly equal to `wide`, so the depth rose with the height until a
bulb was a half-cylinder as deep as it was wide. From outside, a shell like
that shows its rim as a straight line across the top with the surface
falling away beneath it and the texture crushed into the fold. The flat top
is the rim and the drips are the crushed texture.

This is the same fault already written up in that very comment, approached
from the opposite side. The note there says a card made SHORT across the
bowed axis keeps its depth and rolls into a tube. I made one TALL and the
depth followed it up, which rolls it the other way. Both are the same
mistake: `bow` is a ratio to an extent, and changing the extent silently
changes the thing the ratio was chosen for. The depth now eases from `bow0`
at the bulbs to `bow` at the specks, like aspect and sky-seek already do --
a deep flute is right for a sub-plume and wrong for a volume.

Also settled by the same sweep: `reach` 1.15 compounds to more than twice a
bulb's radius, so the specks landed in open air and read as confetti. At
0.55 they sit on the bulb's shoulder and the cascade reads as one object.
`reach` 0.55 and `gens` 2 are the defaults now.

What broke, and worth saying plainly: four rounds of this were spent
looking at the texture because that is where I assumed a hard edge must
come from, when the geometry had been reshaped two commits earlier by me
and nothing had re-derived what depended on it.

---

## A full canopy at thirty-seven cards

Prediction before the sweep: fullness and card count are not actually tied
together, and the apparent tie is an artefact of how the cascade was
tapering. Held at `taper` 0.58, a bulb's children are a third its size and
its grandchildren a ninth, so the only way to cover a crown was to make
hundreds of specks -- the generations were spending their cards on things
too small to cover anything.

Measured first, to be sure the tie was real: at `taper` 0.7-0.8 with two
generations, 89-96 cards gave a thin tree; at `taper` 0.75 with three
generations and five children, 696 cards gave the first properly full one;
at `taper` 0.8, five children, nine bulbs, 1105 cards, fuller still. Across
that set, fullness tracked card count almost perfectly -- which is exactly
the curve the work has been stuck on, and exactly the one that made the
canopy "way too many points" every time it looked right.

Breaking it took keeping the count low and making each shape far larger and
closely overlapping, rather than many and small:

  bulbs 6, bulb 2.5, gens 1, spawn 6, taper 0.8, reach 0.6

One generation. A bulb and six children, each four-fifths its size, sitting
at six-tenths of its radius so they overlap it. 42 shapes, 37 after the
cull, and the canopy is full, layered, ragged at the silhouette, with the
prime branches bleeding through underneath. The same regime at four bulbs
and two generations gives 64 cards and a more strongly tiered crown; at
eight bulbs, 63 and a broader one. Every tree in that sweep was full, and
the largest was 96 cards.

So the rule is not "more cards, more canopy". It is that a card only counts
if it is big enough to cover something, and a tapering cascade spends most
of its cards below that size. Shallow and wide beats deep and fine.

The garnish tier is off by default from here. It existed to add detail the
blocker could not, and at 480 sprigs against 37 shells it was carrying the
canopy instead -- which is how the cascade's own faults stayed hidden for
four rounds. One kind of foliage, as asked.

What is still wrong: the shapes come out strongly horizontal and nearly
parallel, which is the waste of faces already complained about. `cant` is
the lever and is being swept now.

---

## Resolution per card, now that cards are large

Held across seeds 1, 2, 4 and 7: 31, 33, 37 and 37 cards, every crown full
and each with its own shape. The 37-card canopy is not a property of seed 4.

Close up, though, the leaf edges are visible staircases. This is the bill
for few-and-large: a cell is 512 pixels and a bulb now spans a good fraction
of the crown, so a texel is large on screen in a way it never was when the
same sheet was feeding seven hundred small cards. The composition was never
the problem.

The sheet now takes a `sheet` multiplier and each cell draws in its own 512
coordinates through a scale, so the resolution is one number and nothing
inside the cell knows about it. At 2 the atlas is 2048 and the drawing is
untouched -- same cluster, same voids, same silhouette, twice the pixels per
leaf.

Worth noting for later: the inner cards read as a grey mass in the middle of
every crown. With 37 big shapes instead of 700 small ones, a buried card is
large and plainly visible, so the burial tint that was invisible before is
now the most conspicuous thing in the canopy. Another measure that was right
for a population that no longer exists.

RETRACTED, the entry above: doubling the sheet does nothing visible.

Measured rather than assumed, which I should have done before writing it up:
the same close shot at 512 and at 1024 per cell differs in 2.7% of its
pixels, and at 1:1 with no interpolation the stepped edges are identical in
both. The stepping is far coarser than a texel.

It is the leaf. `drawLeaf` cuts its outline with a triangle wave -- cusps at
the notches and straight ramps between them, about ten samples to a lobe --
so a leaf's edge IS a coarse polygon, on purpose, and at the card sizes the
cascade now uses one leaf is large enough on screen to show it. alphaTest
then makes it a hard cutout. Nothing is aliasing; the shape is simply being
seen at the size it is drawn.

The `sheet` dial stays, because resolution should be one number rather than
a constant buried in a draw call, but it defaults to 1 again. Four times the
texture memory for a change no one can see is not a trade worth making, and
I nearly logged it as an improvement on the strength of having expected one.

---

## The grey core was the same fault a third time

Every crown had a dark grey mass sitting in its middle. Predicted cause
before looking: the burial tint is too strong for shapes this large. Half
right, and the less interesting half.

The burial neighbourhood radius was `o.len * o.span`, about a seventh of a
world unit. That counted neighbours sensibly when seven hundred small cards
sat shoulder to shoulder. The cascade's cards are a few tenths across, sit
about a card's width apart, and cover a crown some three units wide, so
almost nothing has a neighbour inside that ball at all. `near` returns near
zero nearly everywhere, both quantiles land on the same value, and the
stretch between them turns the little that is left into noise -- which is
then multiplied by `shade` 1.8 into a near-black patch, since 1.8 puts the
buried end at 0.1 against a lit end of 1.9, a nineteen-to-one swing.

Measured against the cards' own mean size the ball means the same thing
whatever the population is. Swept after the fix: the dark patch shrinks
through `shade` 1.8, 1.2, 0.8 and is gone by 0.5, and widening the ball
again with `span` 1.6 removes it at 0.8 while keeping more depth than 0.5
does. `shade` 0.8 with `span` 1.6 is the setting: the interior darkens
toward the middle, the outer shells stay bright, and the canopy shows its
volume through shading rather than having a hole in it.

That is three for three. The cull, the leaves per site, and now the burial
radius were each a quantity tuned against a population of seven hundred
small cards, each silently wrong the moment the population became thirty
large ones, and each wrong in a way that looked like a different problem --
missing bulbs, a diffuse haze, a grey hole. The lesson is not about any of
the three numbers. It is that changing the scale of the thing a measure is
taken over invalidates every constant in it, and none of them announce it.

---

## Seed-to-seed thinness: the prediction was wrong, and wrong cheaply

Seeds 1 and 2 came out noticeably thinner than 4 and 7. Predicted before
testing: it is the bulb COUNT. Six bulbs are spread over whatever seat
cloud the tree happens to have, so a crown with fewer branchlets (124
against 148) gets the same six spread further apart, leaving gaps that one
generation of six children cannot bridge. Test designed to separate count
from size: more bulbs, bigger bulbs, more children, and both.

Wrong. It is size, and size is free.

On both thin seeds `bulb` 3.2 gives a visibly fuller crown at the same card
count -- seed 1 goes 34 to 34, seed 2 goes 37 to 36. Raising `bulbs` to 9
or `spawn` to 9 buys comparable fullness for fifteen to nineteen extra
cards. On the seeds that were already full, 2.5 through 3.8 moves from airy
to full with the count flat at 37-38 and no tipping into a cloud.

So the thinness was never about how many shapes there were. A crown is thin
when its shapes do not reach each other, and reach is a length, not a
count. The lever that costs nothing was the one I did not predict.

`bulb` 3.2 rather than 3.8: both fix the thin seeds, and the standing
complaint on this work has been too much volume, not too little.

---

## More polygons in the canopy: the wedge becomes a lumpy shell

The shell was four by three vertices bowed once, which is a wedge however it
is turned, and the cascade's cards are now large enough on screen that being
a wedge was all there was to see.

Facets are per generation: a bulb carries a 20x16 mesh, a speck 5x4, and the
generations run between, so vertices go where they are looked at. Three
rules give the surface relief, each a function of position on the patch:
ribs radiating from the middle as a cosine in the angle -- zero at the
centre, zero at the rim, strongest halfway out, so the shell gains swells
and hollows without its edge or middle moving -- a slow sway at a per-card
phase so no two shells agree, and a scalloped rim on the same angular count,
which makes the outline lobed in GEOMETRY rather than only in the alpha and
so survives the shell turning edge-on.

The useful negative result, which the sweep was built to catch: 14x11
facets on a smooth bow is indistinguishable from the old 4x3 wedge. The
vertices alone change nothing. A smooth bowl is a smooth bowl at any
tessellation, and all the difference comes from the relief those vertices
describe. Had I raised `facets` alone and looked at the tree, I would have
concluded that polygons do not help.

With the ribs in, each mass has light on its swells and shade in its
hollows and reads as a volume rather than a sheet. The darks that come with
it are structured -- hollows between ribs -- rather than the flat grey of
the burial fault earlier, which is the difference between shading that
reveals volume and shading that hides it.

A second octave of ribs is in, at a frequency deliberately not a multiple of
the first so the two never line up into a regular flute.

Cost, for the record: a 20x16 bulb is 320 vertices and about 570 triangles,
six of them per tree, with thirty-odd specks at twenty vertices each --
some three thousand vertices for a whole canopy. There is a great deal of
room left here.

---

## Where the polygons actually go, measured at a framing that can see them

Neither existing close camera could see the thing being swept: `close` and
`under` both frame wood, and at tree scale a 20x16 lobed shell and a 4x3
wedge make silhouettes too similar to separate. Three sweeps said
"difference is subtle" when what they were really saying was "this view
cannot resolve it". A framing that holds one whole bulb settled it at once.

With that view:

- A 20x16 SMOOTH bow is indistinguishable from the 4x3 wedge. Identical.
  A smooth bowl is a smooth bowl at any tessellation. This is the control
  the whole exercise needed, and without it "more polygons" would have been
  recorded as either a success or a failure on no evidence either way.
- `ribs` at 7 with `lobe` 0.5 puts a gentle swell across the surface.
- `ribs` 9 with `lobe` 0.7 at 28x22 gives a real fold: a bright crest and a
  shaded flank, read off the geometry rather than painted.
- The second octave (`fine`) is a small effect next to the rib amplitude.
  Kept, because it costs nothing and breaks the regularity, but it is not
  what makes the difference and should not be credited with it.

So the answer to "more polygons" is that polygons are necessary and not
sufficient, and the amplitude of what they describe is the lever. Adopted:
facets0 28, ribs 9, lobe 0.7, fine 0.55, scallop 0.25.

Still true of the result, and worth saying: at this framing the shells read
as broad planes with leafy edges, because the plume texture's interior is
nearly uniform in tone, so relief only shows where the surface turns far
enough to catch different light. The geometry now has form the texture does
not yet answer to.

RETRACTED, the adopted setting in the entry above: facets0 28, ribs 9,
lobe 0.7, scallop 0.25 is a regression and is not the default.

It was chosen at the new canopy framing, where it is plainly the strongest,
and I did not look at the tree afterwards. At tree distance it is shredded:
spiky torn flags instead of broad leafy masses, visibly worse than the
smooth shells it replaced. Which is the same mistake as the one that entry
is about, run backwards. The tree view could not resolve the shells, so I
built a close view -- and then judged entirely from the close view. A canopy
is looked at from across a clearing and from underneath it, and a setting
has to survive both; neither framing is the real one.

Swept again with both cameras in the same pass:

  scallop  0.25  shredded at distance        0      broad masses kept
  lobe     0.7   busy up close               0.45   crest and flank legible

`scallop` is what does the shredding, as pushing a rim in and out on an
angular count would be expected to: it puts spikes on the silhouette, and
the silhouette is nearly all there is at distance. `lobe` costs much less
at distance because it moves the surface rather than the outline.

Adopted instead, strong at both scales: ribs 7, lobe 0.45, scallop 0.1,
facets0 28, fine 0.55. The rib relief survives; the scalloped rim mostly
does not, and the argument for it -- that geometry keeps a broken outline
edge-on where alpha has none -- turns out to be worth far less than the
cost it imposes on every other view.

---

## Shading that knows where the ribs are

With the shells lobed, the ribs showed only where the light happened to
fall across them. Nothing in the shading knew they were there: a texture
cell is shared by every card in the tree and cannot know the shape of the
card it lands on, so the geometry had form the texture could not answer to.

A vertex can know. `pocket` is a discrete Laplacian of the shell's own
displacement, taken against the four neighbours in the grid -- positive on
a rib's crest, negative in the hollow between two, zero on anything flat.
It costs nothing, it points the right way for every shell in the tree at
once, and it holds when the sun moves, which is the argument for baking it
rather than leaving it to a light.

Swept at both framings, having learned that lesson the expensive way one
entry ago. At 0 the shell is a flat pale sheet up close; at 0.35 there is
a hint; at 0.6 the crest brightens and the hollows darken and the surface
reads as modelled. At tree scale the whole crown gains internal relief
rather than noise, because the term follows the geometry instead of a
random number.

Centred on 1, so it brightens a crest as much as it darkens a hollow. That
is the same correction an earlier round needed when every shading term
could only multiply down and contrast FELL as the dial rose.

Adopted: pocket 0.6 with lobe 0.6. The larger lobe is safe here only
because scallop stays low -- lobe moves the surface and scallop moves the
outline, and it is the outline that shreds at distance.

---

## Interior tone in the plume cell: a negative result, kept as one

The shells had form the shading could not answer to, and `pocket` fixed
that at the vertex. The remaining idea was the texture's side of it: tone
within a cluster is a random draw across a band, which is dither -- it
varies without meaning anything. Tie it to how ENCLOSED each site is
(occupied sites within two steps, weighted by nearness) and the voids
should read as light cutting into mass rather than as speckle.

In the atlas cell it does exactly that, plainly. On a tree it does nothing.

Three attempts, each measured rather than eyeballed:

  baseline, random tone            tree sd 28.58   close sd 44.46
  enclosure, jitter cut to 20            23.80           36.46
  enclosure centred, jitter back         26.57           40.76
  enclosure plus the per-site term       28.95           44.85

The first two were my own faults and worth separating from the result. Cutting
`jit` to buy `pack` traded away variation for no reason -- leaf-level and
site-level tone are independent. And `pack` was not mean-centred, so it
darkened every cell by the average enclosure: a structure term acting as an
exposure change, the third one-sided shading term in this run. The last row
is the fair test, and it is neutral: +1.3% of spread, and at a zoom where a
leaf is fifty pixels across the two pictures are indistinguishable.

sd cannot tell structured variation from noise, so the number alone would
not settle it either way; the pictures agree with it, which is what settles
it. Reverted. `jit` stays as a dial because a literal 46 buried in a draw
call should have been one anyway, and it defaults to exactly what it
replaced.

Why it fails, which is the part worth keeping: by the time a cluster is on a
shell, its tone has been through `pocket`, the burial term, `blush` and the
actual light, and those multiply a range the texture only contributes a
fraction of. In this design volume comes from geometry and baked vertex
tint; the texture's job is silhouette and density. Adding tonal structure to
the texture is spending effort where it cannot show, and two earlier rounds
of this same work -- the painterly-core attempts -- were the same mistake
without the measurement to catch it.

---

## The long secondaries are the tree's, not the foliage's

Told the branchlets were too long, I shortened the branchlets: 0.18 to 0.06,
then swept 0.04, 0.03, 0.02. The last four are indistinguishable. At 0.06
the branchlets are already too small to see, and I had been cutting
something that stopped mattering several commits ago, when the cascade took
the foliage off them and put it on bulbs.

The long bare limbs are the TREE's, from `trees.js`:

    length(c) = reach * (twig + sqrt(c / n))

A shoot's length falls as the square root of the strands it carries, so a
child with a third of its parent's strands still runs about two thirds as
far. Every limb is nearly as long as the one it left, and the wood keeps
extending outward. Measured: a primary carrying 9 of 18 runs 1.066 and its
child carrying 3 runs 0.722 -- an extension of 68%.

The exponent is now a dial, `fall`, defaulting to 0.5 so that every other
page in the repository grows exactly the tree it grew before:

    fall  primary  secondary  extension
    0.5    1.066     0.722       68%
    0.9    0.869     0.482       55%
    1.1    0.789     0.413       52%
    1.4    0.720     0.365       51%

The trunk does not move at any setting, since c = n there and the term is
1 whatever the exponent. The tree keeps its height and loses its reach,
which is what "the main branches should be indicative" asks for.

A measurement I built and then threw away, which is worth recording as a
warning: I first tried to express "+50% further extension" as the furthest
branchlet point over the furthest seat. It reads 4% at the old length and
0% at every shorter one -- true, and useless, because the seats already run
out to the branch tips so the denominator contains the thing being
measured. A number can be correct and still answer a question nobody asked.
The eye was comparing a whisker to the limb beside it, not to the crown's
extreme.

Also: `foliage.js` now takes sprout dials off the query, so the wood can be
swept from the harness the way the foliage already could. Each value is a
different tree and needs its own grow, so they cannot share a page load.

---

## Finding the straggly wands, the long way round

Told the secondary branches were too long, I identified them wrongly twice
and spent four sweeps on geometry that was not making them.

They are the branchlet stems, which was the first guess. What talked me out
of it: a pixel diff between `len` 0.18 and 0.02 moved only 670 pixels in one
small patch, which I read as "the branchlets are not what is visible". The
diff was right and the inference was wrong -- those renders were half
resolution with an auto-fitting camera, and a stem is one or two pixels
wide, so the whole visible population of them amounts to a few hundred
pixels however long they are.

On that bad inference I went into `trees.js` and swept three dials there:

- `fall`, the exponent by which a shoot shortens as it carries fewer
  strands. It hits the ratio asked for -- a child goes from 68% of its
  parent to 52% -- and rebuilds the tree into a top-heavy spire.
- `twig`, the constant that keeps the lightest shoots long. On paper it
  shortens a one-strand wand by half while costing the trunk 18%. On the
  tree it left MORE bare wood showing, not less.
- `reach`, which scales every shoot. It shortens the branches by shrinking
  the whole tree, which is not what was asked.

Two instrument faults made all three unreadable. The `whole` camera fits
itself to the subject, so a tree that got smaller was simply drawn larger
and nothing looked shorter; and `from` gates seats to wood THINNER than its
value, so `from: 1.1` -- meant to switch branchlets off -- switched more of
them on. Both tests came back "no visible change", which I took as evidence
about the tree rather than about the test. A null result from an instrument
that cannot move is not a null result.

`from: 0` does bare the tree, but it also removes the foliage, since the
cards hang off the same seats. That comparison showed a small bare stump
beside a full canopy at a framing the viewer had rescaled between them.

What settled it: hold the foliage fixed so the bounds cannot move, and go
to the extreme rather than a plausible middle. At `len` 0.001 against 0.06,
same framing, full resolution, the wands are plainly there and plainly
gone. They are branchlet stems and `len` is the dial.

Adopted 0.04, which keeps a stub of secondary wood without the whiskers.
Noting against the brief's own warning about single numbers: "+50% further
extension" cannot be read literally against limb length, because a limb is
about 0.5 and a branchlet system spans 1.87 * len, so +50% would be `len`
0.13 -- twice what was already called too long. The phrase is about how it
reads, not a ratio to solve for, and the ladder is the honest way to answer
it.

CORRECTION to the two entries above. `len` was never 0.18 and never became
0.06. It has been 0.75 in every commit, and `git show` confirms the commit
whose message says "length drops from 0.18 to 0.06" changed no `len` line
at all. An edit reported writing 0.06 and did not survive, and I believed
the report instead of reading the file back.

What that invalidates:

- Every tree rendered in this session, including the ones sent, had `len`
  0.75. That is twenty times what I thought, and it is the whole reason the
  wands looked long.
- The ladder's first panel carried no override, so it was 0.75 and not the
  0.06 its label claimed. The other three panels were honest.
- The "len 0.06 through 0.02 are indistinguishable" sweep was comparing
  real overrides against each other and was sound; the "current" column in
  every comparison was not.

It also explains the pixel diff that misled me into `trees.js`: 0.18 and
0.02 are both far below the 0.75 the eye was objecting to, so the wands
that bothered anyone were never in that comparison at all. Three sweeps in
the wrong file followed from one unverified write.

`len` is now 0.04, verified by reading the file back rather than trusting
the edit's own report. Which is the rule the rest of this work already
follows for renders and did not follow for source.

---

## The overshoot was the canopy, and +50% is now a number the generator reports

"+300%, not +50%" named the thing exactly, and it was never the branchlets.
The trunk and its limbs stop a third of the way up the picture and the
foliage mass extends about three times that beyond them. The branchlets are
a pixel wide; they could not have been what anyone was answering.

The generator reports it now: the furthest seat from the trunk's foot is
the wood's own reach, a card's furthest corner is the canopy's, and the
ratio is the overshoot. Measured against the eye it tracks well -- the
setting that looked like a canopy sitting on its branches read +47%, and the
one that looked like a cloud on a stick read +130%.

    bulb  3.2  +130%   (what was there)
    bulb  2.0   +82%
    bulb  1.4   +58%
    bulb  1.0   +42%

Traceable cause, worth recording because it is the same shape as several
faults in this run: `bulb` was raised to 3.2 when the canopy looked thin,
and that judgement was made on trees whose branchlets were 0.75 -- long
wands filling the space between bulbs. Remove the wands and the bulbs are
carrying the crown alone, at a size chosen for a tree that no longer exists.

Density and overshoot are not independent. A bulb is sized crownR/sqrt(N),
so adding bulbs fills the crown AND pulls it inward: 6 bulbs read +47% and
12 read +31% at the same `bulb`. Coverage therefore has to be bought with
more shapes and then paid back with a larger `bulb`, which is why the final
value was tuned at the final count rather than carried over from the sweep
that chose the count.

Settled: bulbs 12, bulb 2.0, spawn 8, taper 0.85, flare 0.9. 86 cards,
+51%, a full crown with the limbs reading through it.

---

## Across and up, pulled apart

The vertical fit was settled and the canopy still reached too far out, which
the single radius could not say: it averages the two, so a crown that sits
correctly in height and sprawls across reads as acceptable. Reported apart,
the tree that had just been called right in height was +71% across.

`fan` scales each shape's offset from the crown's own middle in x and z and
leaves y alone. The sweep is as clean a separation as anything in this run:

    fan   across   up
    1.2    +98%   +52%
    1.0    +71%   +52%
    0.85   +51%   +52%
    0.7    +31%   +52%
    0.55   +11%   +52%

`up` does not move at all. Card size had welded the two together -- shrinking
a card pulls the crown in AND down -- which is why every earlier attempt at
one disturbed the other and why the vertical fit kept needing to be redone.
Two complaints, two dials, and now each can be answered without unanswering
the other.

It moves the shapes rather than squashing them, so a card keeps its
proportions and a leaf keeps its own. A horizontal squash of the cards is
the fallback if moving them is ever not enough, and it is the second choice
because it distorts the foliage.

Adopted fan 0.85: across +51%, up +52%.

Not addressed: horizontal POSITION, as distinct from extent. Where the
shapes sit across the crown still comes from furthest-point sampling over
the branchlet seats, so the canopy inherits whatever lopsidedness the wood
has. Worth separating from extent before touching it.

---

## The same rule, applied around the branches: a dome falls out

"Same rule +50% around the branches, that should give you a wide dome" is a
change of rule, not of number, and it is the one that was wanted all along.

The old sizing, crownR / sqrt(N), asks how big a shape must be to tile a
crown of that radius. It is global: it knows the crown's extent and nothing
about where inside it the wood runs. A shape beside a thick cluster of
branches comes out the same size as one on a limb reaching into open air,
the canopy fills the crown's bounding volume, and what it makes is a BALL
with the tree somewhere inside it. Every complaint in the last few rounds
was a consequence -- too tall, too wide, lopsided by seed -- and each was
being answered by moving the ball rather than by changing what made it.

Sized from the distance to the nearest other shape, the number is local.
Where branches crowd it is small; along a lone limb it is large. Each shape
covers its own patch of branch and reaches a little past it, so the canopy
is the branch skeleton DILATED. The branches fan outward and down, so the
dilation closes into a wide dome by itself. Nothing shapes the dome; it is
what dilating that skeleton looks like.

What it fixed without being asked to: `fan`, which existed only to pull a
too-wide ball back in, is back at 1.0 and the spread is right without it.
The vertical and horizontal fits stopped fighting, because they were two
symptoms of one wrong rule rather than two quantities to balance.

A note on the measures, which have now outlived their question twice. `up`
is taken from the trunk's foot, so the trunk's own height sits in the
denominator: with the canopy hugging the branches, +12% does not mean the
foliage barely clears the wood, it means the wood is mostly trunk. It was a
fair proxy while the canopy floated above everything and is measuring
something else now. The pictures carried this sweep.

Settled: bulbs 12, bulb 3.2, fan 1. 91 cards, a wide dome with the limbs
reading through it.

---

## Grain: an experiment that argued against its own hypothesis

Prediction: with a shape's radius set by the distance to its nearest
neighbour, adding shapes should shrink each by the same factor, so coverage
and silhouette hold and only the grain changes. If instead the crown grows
or shrinks with the count, size and density are still coupled.

Wrong, and in the direction that matters. The crown SHRINKS as shapes
multiply -- across +118% at 6 shapes, +85% at 12, +72% at 18 -- so they are
still coupled, now inversely. A finer grain is also a smaller canopy, and
`bulb` has been quietly doing double duty as dilation radius and as the
compensation for that.

Two corrections of my own making along the way, both from reading a number
without checking what it counted:

- 24, 36 and 48 bulbs gave identical figures and I called it a bug, on the
  reasoning that a plateau wobbles. It is the documented clamp: NB is
  min(bulbs, seats.length) and there are only 22 seats. I had read `twigs`
  -- 139 grown branchlet PATHS, several per seat -- as the seat count.
- The ceiling is therefore the seat count, and `every` lifts it: 0.03 gives
  24, 0.02 gives 27, 0.014 gives 43.

And the finding worth keeping: a finer grain looks WORSE. At 27 and 43
shapes the dome breaks into scattered wisps. The shapes are flat shells,
not spheres, so as they shrink their projected coverage falls faster than
the spacing between them closes; the union stops being a surface and
becomes confetti. The rule wants to be coarse. Twelve shapes at 91 cards
stands, now because an alternative was built and looked at rather than
because it was where I stopped.

(One reading needs discounting: `every` 0.03 reports +139% across, which is
a single shape on a far limb dragging the maximum. A max over shapes is not
a description of a canopy's width, which is the third time in this run a
measure has answered a question nobody asked.)

---

## Bigger shapes without a bigger tree

"Bulbs too small." Raising `bulb` alone works and costs the envelope: 3.2
reads +85% across and +37% up, 5.2 reads +159% and +65%, well past the half
again that was asked for two rounds earlier. Two instructions that look
opposed, and they are not -- one is about the SIZE of a shape, the other
about how far the canopy REACHES, and those had been one quantity because
`bulb` was the only dial that moved either.

They separate cleanly:

    bulb 5.2, free                 across +159%  up +65%
    bulb 5.2, fan .8               across +124%  up +65%
    bulb 5.2, fan .7, flare .7     across  +62%  up +40%
    bulb 6.5, fan .7, flare .65    across  +80%  up +49%
    bulb 5.2, fan .6, flare .6     across  +28%  up +28%

`bulb` says how big each shape is; `flare` and `fan` say how far out it
sits. Raise one, lower the others, and the same crown is filled by larger
masses -- bigger lobes, not a bigger tree. Adopted bulb 5.2 with flare and
fan at 0.7: shapes 63% larger than before, envelope back inside what the
branch rule asks for, 88 cards.

The pattern is the same one that has run through this whole stretch, and it
is worth naming once more: nearly every complaint turned out to be two
quantities welded into one dial. Vertical and horizontal fit, welded by
card size. Grain and canopy extent, welded by the sizing rule. Now shape
size and canopy reach. Each time the fix was to find the second dial rather
than to find a better value for the first.

---

## A big shape has to be a cluster, not a bigger shell

"Bulbs too small" has a floor that is not a dial. Raising `bulb` from 3.2 to
5.2 makes the shapes bigger and makes them read as PLATES: at that size a
card is large enough on screen to be seen as the sheet it is, on three of
four seeds. This is the parallel-layers complaint from much earlier in the
run, returning at a larger scale.

Deepening the shell does not rescue it. `bow0` 0.25 to 0.5 helps a little
and past 0.5 the depth exceeds the card's half-extent and the patch folds
into spikes -- the same tube failure recorded when a card was made short
across its bowed axis, arriving now from the other direction. 0.5 is the
ceiling.

What works is making a bulb a CLUSTER of sub-shells rather than one large
shell. Two generations at the same overall size reads as a solid mass where
the single shell reads as a plate, because several small curved surfaces at
different angles present a silhouette and an internal shading gradient
wherever you stand, and one large one presents a flat face or an edge.

The price, measured:

    one shell per bulb              93 cards   plates
    two generations, spawn 5        262 cards  solid, soft
    two generations, spawn 3        117 cards  solid
    two generations, spawn 2         62 cards  thin again

Adopted: gens 2, spawn 3, taper 0.6, bow0 0.5. 117 cards, +62% across,
+66% up.

The result worth keeping is not the setting. It is that the deep nested
flutes in the references are not a stylistic choice: they are what a large
leaf mass must be if it is built from shells. A single shell cannot be both
large and solid, and curving it harder to compensate folds it into spikes
rather than filling it. That also retires a hypothesis that has been open
since the research round -- whether the flutes could be cheated. They
cannot, and the reason is geometric rather than aesthetic.

CORRECTION to the entry above: spawn 3 at 117 cards does NOT read as solid.

I adopted it on the strength of reading one panel as solid, and that panel
was the 262-card version, not the 117. At 117 the same structure is
confetti: the sub-shells at taper 0.6 are too small to merge, so they
scatter into shards instead of filling. Six corrections -- shallower shells,
less tilt, a squarer aspect, more sky-seek, a harder cull -- changed nothing,
because the fault is the size of the pieces and not the angle of them.

Put side by side on the worst seed at full resolution:

    A  one shell, bulb 3.2    94 cards   flat sheets
    B  one shell, bulb 4.2    95 cards   flat sheets, bigger
    C  cluster, spawn 5      262 cards   reads as foliage

The trade is blunt and worth stating as a fact about this approach rather
than a tuning problem: a canopy of big masses built from shells costs about
260 cards. Below that the shells are either large enough to read as the
sheets they are, or small enough to scatter. There is no cheap middle, and
three attempts to find one -- bigger shells, deeper shells, fewer sub-shells
-- each failed in a different way.

Adopted C. The count is nearly three times what the brief has preferred
throughout, and it is the only one of the three that looks like a plant.

---

## What the shards are made of (a prediction mostly wrong, and a close look)

Came to this fresh and went at the shading instead of the placement, since
twenty sweeps had moved the shapes about and the shards had survived all of
them. The code made a case for it: `norm`, the proxy-normal transfer, was
only ever applied to the garnish tier and went away when the garnish did;
the shells write raw surface normals, the materials flip them on every back
face, and `cant` had been raised to scatter the faces.

Predicted: the shards are tonal. Give every shell the canopy's own normal
(`dome`), stop the back-face flip (`uFlip`), and the same 262 shells read as
one lit volume; the 95-card plates stop reading as plates as well.

Mostly wrong, measured on identical geometry in one page load -- mean tone,
its spread, the mean difference between neighbouring 12-pixel patches of
foliage, and the share of patches well below the mean:

                          mean    sd   neighbour   dark
    control              156.9  32.1     20.94     1.8%
    no flip              155.5  31.8     21.01     1.7%
    dome 1               164.9  36.7     19.47     2.1%
    dome 1, no flip      162.6  36.5     19.49     2.0%
    + no self-shadow     170.2  35.1     18.76     5.1%

The flip does nothing here: with and without it the rows are the same.
`dome` takes seven percent off the patch-to-patch difference and visibly
lifts the darkest slivers, so it is worth having, and it is not the cause.

The cause was sitting in the crop at native resolution, which is the first
time in several days anyone has looked at the canopy at the size it is
drawn. The crown is not leaf clusters at awkward angles. It is long smooth
pointed BLADES with no leaf on them: the rib relief on the generation-zero
shells. `ribs` 7 and `lobe` 0.6 were chosen when a bulb was 3.2 and judged
on a tree; the bulb has since gone to 5.2 and its shell to bow 0.4, and each
rib is now a fold the length of a limb. Seven to a shell, twelve shells.
The shards are the ribs that were added so the bulbs would stop being bent
wedges, grown past the scale they were tuned at -- the same fault as the
cull, the leaf count and the burial radius, a fourth time.

They also carry no visible leaf: seen obliquely the dense cell minifies to
its own average, the alpha with it, and a blade comes out solid and grey.

So the six corrections tried against the shards two entries ago could not
have worked. They changed depth, tilt, aspect, seek and cull; none of them
touched the relief, because the shards were assumed to be whole shells seen
edge-on and nobody had looked.

---

## A canopy of flutes: the bulb is a place, not a shell

Two tests followed from seeing that the shards were rib folds. Both in one
page load, same tree, same seed -- the worst one.

- Relief off, everything else as it was: the blades are gone, all of them.
  What is left in their place is the generation-zero shell as it really is,
  a large flat mottled sheet. So that one shell was the source of BOTH
  standing faults: a plate when it is smooth and a spray of blades when it
  is ribbed. Every round since "bulbs too small" has been an attempt to make
  it stop being one or the other.
- `ghost`: the bulb keeps its place and throws its children but is not
  drawn. With the relief gentle or off the canopy is leaf-textured shells
  and nothing else -- no blades, no plates.

What a "child" is turns out to matter. The cascade interpolates aspect,
sky-seek and depth from the bulb's values to the speck's, so with one
generation the children take the speck's: aspect 0.6, bowed 0.9, turned to
the sky. They are FLUTES. The bulb was round, shallow and densely meshed.
The canopy reads when it is built from mid-sized deep flutes and stops
reading when a large round shell is put in the middle of them -- which is
what was said about the reference trees a week ago, deep spoons or flutes as
the sub-plume and the plume made of those, and I had been drawing the plume
as an object.

On the flutes the rib relief was never relief. They are a 5x4 mesh and the
rule asks for seven ribs; a mesh that coarse cannot carry them, so what it
drew was aliasing -- arbitrary folds -- which is where the smaller blades in
the ghost-with-full-relief panel came from. Relief off looks the same as
relief gentle. It is off.

Swept at the cheap end and then across seeds 1, 2, 4 and 7 at full
resolution. All four hold. Ten flutes to a cluster is fuller than eight and
clips less (under 2% of foliage pixels on every seed; eight blows out a
patch on seed 2 at 6%). `dome` at 0.7 against 1.0 changes almost nothing.

Adopted: ghost 1, gens 1, spawn 10, taper 0.7, bulb 6.2, facets 9, lobe 0,
fine 0, scallop 0, dome 1. 98 to 108 cards a tree.

RETRACTED, from two entries back: "a canopy of big masses built from shells
costs about 260 cards ... there is no cheap middle." It cost 260 because the
second generation was there to HIDE a shell that should not have been drawn.
"A single shell cannot be both large and solid" stands; the consequence
drawn from it was wrong. The cluster was right and its centrepiece was the
mistake.

What surprised me: how much of the last several days was one object. The
bent wedge, the ribs added to cure it, the plate, the shards, the second
generation, the 260 cards -- one shell, and a succession of repairs to it,
each of which was sound on its own terms.

What is not right yet: with every shell taking the crown's normal the canopy
is pale and even. It has one gradient across it and little inside it; the
undersides of the flutes do not go dark the way the reference's do. And the
overshoot is back up, +61% to +95% across and +46% to +121% up, because
`bulb` now sizes a thing that is not drawn and the envelope was tuned when
it was.

---

## "Twice as large", done wrongly and then properly

Asked for foliage twice as large against the trunk and branches, with the
structure, distribution and tone kept. Two errors in the first attempt, both
mine and both pointed out from one picture.

It came out four times, not two. I doubled the canopy's LINEAR size. What is
seen is area, and twice as large to the eye is the square root of two.

It also moved. `grand` scaled the hub positions from a point on the crown's
axis -- its base, or its middle, or between -- and the canopy rose as it
grew, until it was a cloud hanging over a tree. No choice of that point
would have held it: a shell rides above its seat by `perk` of its own size,
so larger shells sit higher whatever is done to the hubs. The comparison I
sent was also framed per panel by a camera that fits itself to the subject,
so the trunk shrank in each one and the size could only be read against it.

Rewritten as an exact similarity of the FINISHED canopy: after the cascade,
every drawn shell's place is scaled from the canopy's own centre of gravity
-- lift included -- and its size by the same factor, facing untouched. The
centre of gravity is unchanged by construction, and the generator reports
its height so that can be read off rather than believed. `root` is gone.

Comparisons from here are composed at a common scale, each frame normalised
on the trunk's own root spread and aligned at its foot.

---

## One factor does not suit two trees

With the canopy enlarged about its own centre of gravity -- which holds:
that height reads the same to three decimals at every factor -- the size
itself became the question, and composed at a common scale the answer is
that it is not one number.

At x1.41, twice the area, seed 4 has a generous crown and a clear trunk.
Seed 1 at the same factor is swallowed to its roots, and x1.2 is the one
that looks right there. Its canopy was the larger against its wood before
anything was scaled.

Reported the canopy and the wood as plain lengths on four seeds and looked
for the ratio my two judgements agree on. Wanted canopy radius: 1.21 on
seed 4, 1.20 on seed 1. Against the wood's height, 0.57 and 0.62; against
the limbs' reach, 1.58 and 1.74; against the crown's height, 1.06 and 1.28.
So: canopy radius over wood height, about 0.59.

Predicted from that, before looking, for the two seeds not yet judged:
x1.32 on seed 2 and x1.42 on seed 7.

Seed 2 fits. Seed 7 does not: at x1.41 its canopy pours down one side to
the ground, and x1.2 is right. The ratio is not what the eye was judging,
or not all of it. Seed 7's trunk is short, 0.69 against about 1.0, so its
canopy starts low and anything scaled about the middle reaches the ground.
That is a second condition and an independent one -- how near the canopy's
underside comes to the foot -- and it is a reasonable rule in its own
right for a thing that is walked under.

`fill` and `clear`, then: enlarge to a target ratio, but stop where the
underside would come below a set clearance. The smaller wins. `grand`
multiplies whatever they decide.

Worth recording that the ratio was tested on trees it had not been fitted
to, and that this is the only reason its failure was seen. Fitted to all
four it would have come out as some compromise value and looked fine.

---

## The clearance term was a minimum over shapes, and is gone

Swept `clear` on four seeds with the factor each tree solved to printed
beside it. It is wrong, and the table says so at a glance: seed 4 has the
LOWEST underside of the four, 0.178 of the wood's height, and is capped
below x1 -- and seed 4 is the tree that looked right at x1.41. Its reading
is one stray flute beside the trunk. Seed 7, whose canopy visibly pours to
the ground down one side, reads higher, 0.256.

I had taken the lowest shell. A minimum over shapes describes one shape,
which is the same fault as `across` being dragged seventy points by one
limb, made again two days later.

Tried the simpler thought instead of a sturdier clearance: a canopy of
radius R centred at height h reaches the ground as R approaches h, so
radius over the height of the canopy's own centre, with no extremes in it.
Against the four judgements it gives 0.608, 0.596, 0.597 -- and 0.523 for
seed 7. Against the wood's height, 0.617, 0.589, 0.570 and 0.498. Three
agree on either; seed 7 stands apart on both.

Stopped fitting there. Seed 7's canopy hangs heavily down one side, which
is about where its flutes are and not about how large the canopy is, and
the distribution is something that has been said to be liked. A rule for
size should not be bent to correct a trait of placement on one tree.

Adopted: `fill` 0.59 against the wood's height, `clear` removed rather than
left as a dial that says the wrong thing, and the atlas leaf from 40 to 30
so that leaves stay near the size they were while the flutes grow by a
third or so. Seed 7 will come out heavier than I would choose, and that is
stated rather than tuned away.

The leaf size is a taste call and the one most worth overruling: holding it
keeps the leaves in proportion to the tree and makes each flute a denser
cluster than the one that was approved; letting it grow keeps the flute
exactly as approved and makes the leaves bigger against the trunk.

---

## Wider than tall: the canopy reshaped, and the wood left alone

"Much taller than I'd like and not nearly as wide. Trees rather go
horizontal than vertical."

Part of the height was self-inflicted: `fan` had been left at 0.7 from a
round when the fault was sprawl, and had been squeezing the crown narrow
ever since. The canopy's width against its height, as the spread of its
shells about their middle, read 0.77.

Two places a tall shape can come from, so both were tried on one seed, four
trees grown in parallel.

Predicted, before looking: laying the canopy flat on the present wood would
get the proportions and leave flutes hanging out past upright limbs with
nothing under them -- the cloud turned on its side -- and the version that
read as a tree would be the one whose wood reached sideways.

Wrong on both halves.

On the present wood, `lay` (shells' places stretched across and drawn in by
the same factor in height, about the centre of gravity, shells themselves
unsquashed):

    as it was             0.77
    squeeze released      1.10
    laid x1.2             1.59
    laid x1.4             2.16
    laid x1.6             2.82

Up to x1.4 it reads as a broad crown and it reads as ATTACHED; the outer
flutes hang past the limbs and look like boughs drooping, not like a cloud.
By x1.6 it thins and begins to scatter.

Growing the wood outward made every tree worse. Wider forks with no
preference for climbing gave a stump; a shorter leader with longer limbs
tangled; a slight downward lean flung the foliage off to one side. The
sprout rule's forks and corners do not lean out when asked, they
reorganise, and what comes back is a different tree and not a broader one.
(The wood is also boxed: shoots stop 0.9 from the axis and 1.9 up, and the
limbs reach 0.6 to 0.76, so there is room they do not use.) That is a limit
of the wood generator and a separate job.

So the canopy is reshaped and the wood is not touched: fan 1, lay 1.3.

---

## Boughs, the first try: the whiskers grown back

Left to work on taste, the first thing that bothered me at full size was
that the flutes FLOAT. Enlarging the canopy and laying it flat about its own
centre each moved the clusters off the seats they grew from, and the
branchlets that once spanned that gap had been cut to stubs. At the edges of
the crown there were awnings of foliage in mid-air with no wood under them.

Drew the gap in: a bough from each cluster's seat to the cluster's middle,
as thick as the wood at that seat, with a twig from it to every flute.

It is wrong, and it is the thing that was cut two rounds ago: a spray of
hair-thin wires fanning out under the crown and ending in the air.

- Seats sit near the TIPS of limbs, by the rule that places them, where the
  wood is a few thousandths across. "No thicker than the wood it leaves"
  made every bough a wire.
- The twigs were aimed at a flute's seat point. A flute rides above that by
  `perk` of its size, more than half, so they stopped under the foliage.
- A twig to every flute is a hundred of them.

Rewritten as limbs, and few: one to a cluster, with a thickness of its own
set by how far it reaches, leaving the tree where the tree is at least that
thick (walking back down its own branch from the seat until it is), running
to the underside of where its flutes actually ride, going into the cluster
and stopping, with only a short fork to the nearest three. Pale like the
wood. Not yet looked at; committed so that the wires are not what the
repository grows.

---

## Limbs: the canopy is carried

The rewrite of the boughs holds. One stout limb to a cluster, leaving the
tree where the tree is thick enough to bear it and running out to the
underside of where its flutes ride: on four seeds the foliage now sits on a
scaffold instead of hanging beside a stump. On three of them the scaffold is
plainly visible running out under the canopy, which is the horizontal habit
that could not be got out of the sprout rule, arrived at from the leaves'
side.

First they were a darker, yellower brown than the trunk -- the stem
material's base, chosen long ago for hairline twigs against the sky -- and
read as parts attached. Measured rather than tinted by eye: the clay is
0xe7e0d4 and the limbs were coming out near (156,141,124). The tint is now
what takes the stem base to nine tenths of the clay, per channel in linear
light, and they are the tree's own wood.

Not right yet: the short forks at a limb's end are spindly where a gap in
the foliage shows them, and on one seed a cluster grown from a seat low on
the trunk sits in front of it.

Also noticed with the limbs in: one flute on each of two seeds is blown to
white with no leaf in it. Five baked terms multiply into a shell's tint,
each centred on 1, and a shell that is high, exposed, lit along its top and
on a crest takes all five at their bright end together. `cap` puts a
ceiling on the product with a knee at four fifths of it, so nothing below
that moves. Off by default until it has been swept.

---

## Seen from the ground: spokes, and a ceiling that was the wrong tool

Every judgement of this tree so far has been made from one raised
three-quarter view. Added the views it will actually be seen from -- eye
level, low and looking up, and two turned -- and two things changed.

The limbs. From above they read as a scaffold. From eye level and below they
are a dozen long straight spokes fanning from one place, umbrella ribs:
every cluster had been given a limb of its own all the way back to the
trunk, so they run side by side, cross, and none is stout because none
carries more than one cluster. A tree forks. Rewritten so that clusters
rooting near one another and setting off the same way are gathered, and a
gathering gets one bough out to a fork and a branch from the fork to each,
with thickness by the pipe rule -- a parent's cross-section the sum of its
children's. Which is also where stoutness comes from.

What the low view showed that the raised one had been hiding, to the good:
the flutes' undersides go properly dark against lit tops. The crown has
depth from the ground. It only ever looked flat from above.

The ceiling. `cap` was put on the baked tint to stop one flute a tree
blowing out to white. Swept on the worst seed:

                    clipped   mean    sd
    no ceiling       1.69%   160.1   34.0
    cap 1.35         1.36%   150.0   28.1
    cap 1.2          1.28%   145.8   27.0
    cap 1.05         1.18%   140.5   25.9

At its hardest it takes a third of a point off the clipping and twenty
levels off the mean and a quarter off the spread. It taxes the whole canopy
and does not touch the fault, so the fault is not the tint. A flute does not
go pure white with no leaf in it from a tint of 1.6; it does from a
highlight. The shells were given gloss on purpose, and since `dome` every
point of a flute shares the crown's normal, so a whole flute meets the
highlight at once where a streak used to rake across it. `cap` is removed,
and roughness is being swept instead.

---

## Roughness was the tool; and limbs gathered by which way they lie

Roughness swept in place of the ceiling, on two seeds from two views, as
clipped share of foliage pixels, mean and spread:

    roughness   seed 1 raised    seed 1 eye       seed 4 raised    seed 4 eye
    0.4         1.69 160.3 33.9  6.66 164.0 40.0  2.30 163.0 34.6  4.83 161.1 39.2
    0.6         0.37 160.1 32.4  0.82 159.5 33.8  0.11 160.9 30.9  0.21 158.5 33.3
    0.8         0.28 158.8 31.7  0.21 156.0 31.5  0.01 159.1 30.5  0.05 155.5 30.8

At 0.6 the clipping all but goes and the mean does not move. That is the
opposite profile from `cap`, which moved the mean twenty levels and the
clipping a third of a point: one removes the fault and leaves the canopy
alone, the other taxed the canopy and left the fault. Adopted 0.6; at 0.8
the last of the silver goes with the last of the clipping.

And another thing the raised view was hiding: from eye level the clipping
was 5 to 7 percent, three times what it was from above.

The sharing rule as first written gathered almost nothing: twelve clusters
on twelve limbs on one seed, on ten on the other. It asked that gathered
clusters ROOT near one another, and each roots far out on a thin shoot of
its own. But the one bough that did gather is the best thing in the picture
-- stout, rising, forking into its clusters -- so the idea is right and the
criterion was wrong. Clusters share a bough because they lie the same side
of the tree. They are now taken in order round the trunk and the ring cut at
its widest gaps, about `share` clusters to a bough, the bough rooted on
whichever member's branch reaches wood thick enough nearest to where it is
going.

---

## Wood through the foliage, not up to it

The direction given: do not be afraid to impale the foliage on the branches;
it need not sit at the tips alone; the tips want smaller flutes, and that is
the percolation that was asked for at the start.

It corrects something that was backwards. A limb had been a road TO a
cluster: foliage at its end, bare wood behind. So the order is inverted. The
clusters still say where the canopy's masses go and how large they are, but
they are no longer drawn. The limbs are built first, to each cluster's middle
and on past it to a tip, and the flutes are hung on the limbs.

Predicted: masses that read as carried rather than floating, wood visible
between them, and the canopy's outline unchanged since the clusters are where
they were.

Three rounds, four seeds each (1, 2, 4, 7), judged from eye level and below.

**First: flutes strung along the limb by size** (large round the middle,
middling further out, small past the tip, and three large ones on each
bough's outer half). What broke:

- the ones on the boughs slid down and sat round the top of the trunk on
  every seed, like a collar; the fork, the best wood in the tree, was hidden;
- strung out singly the flutes are separate plates, and a plate seen edge-on
  from the ground is a flake in the air. It is only where several cross that
  they make a body;
- the big ones were still centred on the cluster, which is at the END of its
  limb. Everything was still at the tips; it was only looser.

The outline did not hold either. The crown lost its top and thinned.

**Second: masses.** A mass is a few flutes of one size gathered at one place
on the wood. Each branch carries its cluster's own mass, further masses back
along the wood every `pitch` sizes for as long as the reach lasts, a middling
one between the middle and the tip, and a small one at the tip, each size on
the atlas cell drawn for it so that a leaf does not change size, only the
flute. Nothing hangs within `clearT` sizes of where a bough leaves the trunk.
The collar went and the percolation shows at every tip. But at five large
flutes to a cluster it was a sapling; the count per limb came out at 13 or
14 on every limb of every seed, because the inner masses almost never fired
(their condition wanted more bare reach than any limb had).

**Third: fuller** (7 / 5 / 5 to a branch, inner masses on a looser
condition; 220 to 230 flutes hung, 160 to 190 drawn after the cull), and two
things tried beside it.

`shed`. One cluster on seed 2 and two on seed 4 sit low and inside, in front
of the trunk; this was noted two entries ago and left. A rule for it that
does not say where a cluster may be: each is asked how much of it lies under
clusters clear above it, and one more than half covered is let go, limb and
all. A tree does not keep what it shades. Cover as measured:

    seed 4   0  0.58  0  0  0  0  0.87  0  0  0  0  0
    seed 2   0  0  0  0  3.2  0  0.43  0.93  0  0  0  0.81

Mostly nought, with a few clear exceptions, which is what a threshold wants.
At 0.5 it takes two on seed 4 and three on seed 2. The trunk and fork stand
clear on both and the crown reads as a wide flat-topped thing on boughs
rather than as a bush with a tree inside.

Limbs 1.4 times as thick. At 1.0 they were of one gauge end to end and read
as wire; at 1.4 the taper shows and they read as wood.

Both adopted. What surprised: shedding five clusters of twenty-four made the
two crowns look FULLER, not thinner. What they had been adding was not
canopy but clutter at the one place the eye goes to read the tree's
structure.

What is still wrong: the flutes hang from the limbs like washing, crest a
fifth of a size BELOW the wood, so from eye level the upper limbs run bare
along the top of their own foliage. `sit` is how far the crest rides above
the wood and is being swept next.

The overshoot figures (`across`, `up`) are now meaningless as printed: they
describe the drawn shells against the tree's own wood, and the shells now
include tips half a size and more past the clusters. They are not being used
to judge this.

---

## A mass is built, not shaded; and one tree, not two

Three directions arrived while the last entry's work was running, and they
turned it over.

1. Pictures of how masses are blocked in elsewhere, given for the sense of
   volume and expressly not as targets, with the warning that foliage so
   dense it covers everything would be a cheap way out. Read for what they
   share, as geometry: few masses and large; each closed, wider than tall,
   flat underneath; each with a lit side and a dark side of its own; wood
   entering from below; sky between them; small ones out on the ends of the
   limbs.
2. Fix the volume in the model before fixing it in the shading: shade first
   and there is nothing to shade.
3. The canopy's branches read as a second tree placed on top of the first.
   Consider the whole topology of what a tree is. (And: the flute is not
   required. It is not rejected either.)

### What was tried, in order

**A dome of flutes.** Each mass's flutes laid over a low dome and turned out
of it, with the shading normal taken from the mass rather than the crown
(`lump`) and the belly toned down (`belly`). A fan of open hoods: an outside
drawn round nothing. And it was the wrong order of work, as direction 2 says.
`lump` and `belly` are left in at 0. They are the next step, not this one.

**One built surface per mass**: the envelope of a loaf and a handful of balls
set over it (whatever lies furthest out along each line from the middle, by
an eighth-power mean so lumps meet in a crease). Predicted: a closed swelling
body that plain light would model. It was, and plain light did, which nothing
before it had managed. But it came out a low rumpled pad; its one texture
cell was stretched over three times the surface the cell was drawn for; and
with flutes laid back over it the flutes were all that could be seen, so the
picture was the shards again with something hidden behind them. Kept as
`body`, off.

**The puff.** The atom changed instead. A flute is an open trough; a puff is
a closed cap, the same patch drawn down over most of an egg, its crown turned
out of the mass and its open rim buried in it. A mass is a cluster of puffs
over a loaf standing on the wood. A puff is about the surface a flute was, so
it sits on the same atlas cell with the leaves the size they were (the cell
is drawn squashed for a card, and a cap is rounder than a card, so it takes
three quarters of the cell's width: `cropU`).

First render: volume, unmistakably, under the ordinary light. And exactly
the thing warned against: one solid cloud, no wood, no sky. Ten puffs to a
mass on a loaf as big as the cluster it replaced, plus the inner masses.

Smaller loaves, fewer puffs, uneven sizes: the masses stood apart, with wood
and sky between, stepping down in size along each limb. But the puffs were
balloons: too round, too smooth, and where a small mass had only three, their
open rims showed like broken shells.

**Knobs.** The same rule one step down: a puff carries a few knobs and its
surface is whatever lies furthest out, the egg or a knob. Caps drawn deeper
(to about 146 degrees) so the rim is a small opening at the back. Masses
given a flat underside by keeping their puffs above the loaf's widest. This
is the state committed. Seen from eye level and from low on four seeds, in
plain light and with the light brought round to one side as a check: each
mass is a lumped body with flanks, a crown and an underside, and takes a lit
side and a dark side from the light alone. Nothing in the shading was changed
to get that.

### One tree

The fault was in where a branch began. It was walked back from its cluster's
seat until the wood was thick enough to bear it, and for a stout branch that
is the trunk: so the canopy stood on pale pipes springing from the top of the
trunk while the tree's own limbs stood bare beside them, ending in points.
Gathering clusters by which way they lay round the trunk made it worse; that
is how a second tree would be laid out.

A branch is the continuation of a limb or leaves its side. So:

- a branch starts on its own limb, walking back from the limb's TIP;
- first version stopped where the limb was as thick as the branch wanted.
  That failed for a reason worth keeping: a limb in this tree holds its girth
  between forks and fines to a point only over its last stretch, so "thick
  enough" was usually not found on the limb at all and the walk ran back to
  the fork. The second tree was still there;
- now it stops where the fining stops, and the branch is as thick as the
  limb is THERE, however much thicker it would like to be;
- clusters seated on one limb share its continuation; others share nothing.

`slender`: a shoot more than fifty times as long as it is thick carries
nothing. One cluster had been seated on a sprout low on the trunk and laid
out a unit away, on a hair.

### What surprised

- How little the volume needed from shading once it existed. Three rounds of
  normals and tints were spent last week trying to make sheets look like
  bodies.
- That the dense version and the sparse version are the same rule with two
  numbers changed. The puff is not what covered everything; the count was.
- The limbs' taper. I had assumed wood fines steadily toward its end and
  wrote the first root rule on that assumption without looking.

### What is wrong or unknown

- `slender` at 50 dropped 1, 2, 4 and 1 clusters of about ten on the four
  seeds. Four is too many: seed 4's crown is lopsided for it. The ratio was
  picked from one bad case, not from the distribution, which has not been
  looked at. Next.
- Branches are now thin where the limbs they continue are thin. That is
  honest, but some masses sit on wood that looks too slight for them.
- The leaf texture on a large smooth cap reads as a printed pattern more
  than as leaves. Not touched; structure first.
- The silhouette of a mass is now geometry, with no leaf in it except where
  a cap's rim shows. Whether flutes come back as an edge to the masses is
  open. The smallest masses were going to stay flutes and were made puffs
  when the flutes at the tips read as litter.
- `shed`, `fill`, `lay` were tuned for clusters of flutes and have not been
  looked at again.
- The `across` and `up` figures are still printed and still mean nothing.

**`slender`, from the distribution this time.** Length over thickness for
every branch that stands alone, four seeds:

    seed 1   14  26  36  31  26  24
    seed 2   28  47  20  23  10  48  23  169
    seed 4   31  198  31  378  55  68
    seed 7   27  49  31  208  54  24

Ordinary branches run from 10 to about 70. Then nothing until 169, 198, 208
and 378. At 50 the rule was cutting into the ordinary ones (54, 55 and 68
went), which is what left seed 4 lopsided. The threshold belongs in the empty
stretch: 100. It now takes 0, 1, 2 and 1, and seed 4's crown has both its
sides. `puffs-four-seeds.png` is at this setting.

---

## The foliage belongs to the core

Direction, on the last sheet, with a rectangle drawn round the trunk and its
limbs: the shapes of the foliage are liked, but the core of the tree is in
the rectangle and everything that is foliage exists on secondary branches
sprouting out above it.

That is the fault of the last entry one level up. Rooting the canopy's
branches on the tree's own limbs made it one tree in its joints and left it
two in its shape: a trunk and limbs with nothing on them, and above them, on
stalks, everything else. The canopy was still laid out first, as a cloud
sized and widened and lifted as a thing of its own, and wood was then sent to
reach it. Every rule about the canopy's size since `fill` has been a rule
about that cloud.

So the order is turned round. The wood says where the foliage is.

- A limb's mass sits ON THE END OF THE LIMB, the wood running up into it from
  underneath and stopping inside it.
- The limb is carried on by a continuation no longer than half the limb
  (`ext`; the "+50% but no more" asked for some entries back, which the cloud
  never honoured), leaving along the limb's own line and levelling outward.
  That carries only the smaller masses.
- Predicted: a crown lower and narrower than the cloud's, sitting on the
  limbs; the trunk and fork clear.

**First: the cloud's sizes on the core's limbs.** The limbs ran up into the
foliage as predicted, and the foliage fused into one lump. The clusters'
sizes were sizes for a layout whose neighbours stood a canopy's width apart;
limb ends stand a hand apart.

**A mass sized by its room**: `massK` of the way to the nearest other mass.
At 0.9, sizes of 0.2 to 0.5 against the cloud's 0.5 to 1.0, and the picture
became a tree with a few separate masses on the ends of its limbs. Too few:
three or four, with several of the core's largest limbs bare. Which limbs
bore foliage was still being decided by the cloud (a dozen seats picked to be
far apart, each one's limb favoured).

**Every limb, not a sample.** Every limb with thin wood is a candidate; there
turn out to be only 9 to 11 of them a tree. Thinned by `shed` as before,
asked now of the limb's end: is there sky over it.

`join`, limb ends within a share of the tree's height holding up one mass
between them, was tried at 10, 16 and 25 percent:

    join    masses before shed, seeds 2 and 4
    0.10    9   9      (nothing joins)
    0.16    5   6
    0.25    3   2

At 25 percent a mass appeared halfway down seed 4's trunk. A joined mass was
being set at the middle of its limb ends, joining was by chains (a near b, b
near c), and the middle of a chain of limb ends is a point in the air or, as
here, in the trunk. Two changes: a joined mass is set on the member's end
nearest the middle, never on the middle; and `join` is left at 0.10, where it
only gathers strands of one horn that end a finger apart.

### What came of it

The measure that was built four entries ago to hold the canopy to the wood,
and then declared meaningless because nothing could make it behave, reads on
its own now: the foliage stands 38, 43, 42 and 25 percent beyond the wood
across, on the four seeds. Nothing was tuned toward it. It is what +50% on
the limbs, less a little, comes to.

What surprised: how few limbs there are. I had been treating the wood as
something with dozens of ends to choose among. Nine to eleven, and the tree
is those.

### What is wrong or unknown

- The continuations are short enough (half of a short limb) that the middling
  and small masses mostly sit against the big one's flank rather than
  standing clear of it. The stepping-down along a limb that showed so plainly
  on the long stalks is mostly hidden. Lengthening them is not open; the
  limit was asked for. Smaller main masses would show it, at the cost of
  foliage.
- The crown is now about as wide as the roots' spread and the core is most of
  the picture. Earlier directions asked for twice the foliage and a wide
  dome; they were given about the cloud, and this entry's direction is later.
  Whether the balance is now right is a question for the person looking.
- `slender` (mass size over wood thickness, as it now is) runs 12 to 92 over
  the four seeds with no gap in it, so there is no threshold to set and it is
  off. The hairs it was written for were long stalks, and there are none.
- `fill`, `lay`, `grand`, `flare`, `perk`, `share`, `forkAt`, `tipLen`,
  `pitch`, `nIn`, `inner` now reach nothing in the default tree. They are the
  cloud's dials. Left in with the old path (`onCore: 0`) so the two can be
  set side by side; to be cleared out once this is settled.

---

## The secondary branches, put back as branches

Direction on the last sheet: the secondary branches had been removed
entirely, and that was not what was meant. They have a use. What they should
not be is a second, thinner tree sprouting from the core's centre.

True on both counts. The last entry kept a "continuation" of half a limb, and
measured the limb as the straight distance from the trunk's axis to its end,
which is a third to a half of what the limb is. A stub of that length ended
inside its own limb's mass on every limb of every seed. And the entry even
said so, under what was wrong, and offered no way out because the limit on
length had been asked for. The limit was never the problem. The measure was.

Limbs measured along their own wood, from where they thin to a limb at all,
four seeds: 0.63 to 1.56, most near 1.0. Half of that is a branch.

What a secondary branch is for: to carry the tree outward from where the core
stops, and to carry the stepping-down of the foliage. So:

- a limb forks at its end into a fan of two branches, leaving along the
  limb's own line and turning OUTWARD, away from the trunk and a little above
  level. Not up: up from every limb at once is what made a second tree;
- each is half its limb long and bears a middling mass at its end;
- each forks once more, partway, into a twig half its length bearing a small
  mass;
- a branch that would end inside another limb's mass is not grown;
- the limb's own mass sits a little out along the fan, so the limb enters its
  inner flank and the branches leave through its outer one.

Predicted: the core unchanged and still most of the tree; the crown wider by
about the length of the branches; three sizes of mass readable along every
limb, with wood showing between them.

Seen, four seeds from eye level and low: that, on all four. Trunk, limb, main
mass, branch, middling mass, twig, small mass, in that order outward along
each limb, and each joint is a fork of the thing before it. The foliage
stands 62 to 66 percent beyond the core's wood across (38 to 43 before the
branches). Seed 4, the thinnest, went from three masses and a scrap to a
crown.

Not yet looked at: branches longer than half (0.8 and 1.1 were rendered and
not judged, since half is what was asked for and it works); three to a fan;
shoots leaving a limb's SIDE partway along rather than only its end, which is
the other place a branch comes from and would put foliage lower on the long
limbs.

Still open from before: the outline of a mass has no leaf in it; the texture
on a large cap reads as print; nothing has been done to the shading.

---

## Much more foliage, carried on the branches

Direction: either way, the ratio of trunk to foliage is far too much in the
trunk's favour. Much more foliage.

A measure of the foliage that is actually drawn was missing (`canopyR` is the
cloud's, and the cloud is not drawn), so one was added: `crownR`, the spread
of the puffs about their own middle against the wood's height, and
`leafArea`, the sum of their faces. On the last sheet's trees `crownR` was
0.31 to 0.37. The cloud whose size was last approved was held at 0.59. So the
complaint has a number: the crown had shrunk to a little over half of what
was once asked for.

Where more can go. Not at the fork: masses sized much beyond their room there
fuse and bury the limbs, which is the entry before last. Out on the secondary
branches there is room, and that is what the branches are for. So the masses
out there stop being small: a branch's mass is 0.8 of its limb's (was 0.58),
a twig's 0.58 (was 0.34), each on the atlas cell drawn for the size nearest
its own. Fans of three (were two), spread wider. And the limb's own mass
larger against its room.

Range rendered on four seeds, `leafArea` and `crownR`, seeds 2 and 4:

                                        seed 2          seed 4
    last sheet                          1.1   0.37      1.1   0.32
    larger masses, fans of two          3.3   0.43      2.2   0.37
    larger masses, fans of three        --    --        2.8   0.37
    larger still (default now)          4.1   0.44      3.3   0.38
    largest (massK 2.0, cap 1.3)        --    --        5.6   0.39

(seed 2's two missing rows: the pictures were not written before the run was
stopped; the figures for 1 and 7 are of the same order.)

Area goes up five times from first row to last and `crownR` hardly at all
past the second row. That is worth saying plainly because it is the single
number being wary of: the spread of the crown is set by how far the wood
reaches, and past a point more foliage does not make the crown wider, it
fills it in. At the largest setting the fork and the upper limbs are gone and
the tree is a cloud on a trunk, which was warned against. The default is set
one step short of that: three times the area of the last sheet, the limbs
and branches still showing through from eye level and from low.

Seen on four seeds: crowns about twice the width of their trunks, seated on
the limbs, lobed, with the smaller masses outermost.

What broke: one of four renders timed out taking its picture, with four
software renders running at once on the heavier geometry. Run alone it was
fine. The canopy is now 200 to 300 puffs of some 300 vertices each.

Open: the crown cannot get wider than it is without longer wood. If the
ratio is still short, the next thing is not more puffs but the reach, which
means either the half-a-limb limit on the branches or the box the core's
limbs are grown in (0.9 either side), and both of those are decisions, not
tunings.

---

## Branches all the way up the trunk, each reaching for its own sky

Direction, with a photograph of a small tree and the same photograph drawn
over: the trunk in one line running up through the whole of it, and branches
leaving that line at every height from near the bottom to the top, each with
foliage. In words: the trunk keeps being avoided, so everything is a tuft
above a bare fork; that is not how trees organise themselves; the lowest
secondary branches are in play too and bear foliage. And consider light: the
foliage is a crude and sporadic cone because the lower branches compete with
the upper ones for it and have to fan out further than their upper peers.

Two things in this log are wrong by that, and they are wrong together.

**Retracted: `shed`**, adopted in "Wood through the foliage" and applied in
every entry since. It dropped any cluster, and later any limb, that had
crown standing over it, on the grounds that a tree does not keep what it
shades. A tree does not keep a SHOOT that stays shaded. A branch that is
shaded grows on until it is not. The brief this repository opens with says
so in its own terms -- an edge that goes without when other bodies are ahead
of it grows on its open side only -- and I applied the opposite for six
entries and praised the result for looking tidy.

**And foliage only above the fork.** Every layout has taken its candidates
from the ends of the core's limbs, all of which stand at the top.

The rule now:

- candidates are every end of the core's limbs AND branches leaving the
  trunk's own side, `sprouts` of them between `low` of the way up it and its
  fork, turned round it by the golden angle;
- taken from the top down, each is run outward from where it starts until
  the place it has reached has no foliage standing over it, and there it
  bears. A limb end already in the open bears where it is;
- `ragged` makes the reach uneven.

Predicted: foliage down the trunk; the lower a branch leaves, the further it
reaches; an outline that narrows upward, unevenly.

**First render: a mushroom.** The direction was right and three numbers ran
away. A mass was sized by its room, the lowest branches had reached furthest
and so had most room and came out at the cap (1.2); a larger mass cast a
larger shade on everything under it, which then had to reach further and had
more room still. And the trunk's branches all left at one height, because
"the ground" was taken as the mean of where strands start, and a strand that
forked off another starts at its fork: the mean is a height halfway up the
tree. Leaf area nine to eleven, three times the last sheet's, in one fused
body.

Corrected: the ground is where the lowest strand leaves it; a mass is no
larger than 0.7; the shade a branch casts counts less of its fan; fans of two
again.

**Second render, four seeds**, how far each bearing branch reached, by the
height it starts at (seed 2):

    height   1.47 1.40 1.38 1.25 1.10 1.10 1.06 1.03 0.76 0.52 0.48 0.44
    reach    0    0    0    0    0.37 0    0.23 0.65 1.16 1.17 1.19 0.83

Nought at the top, rising downward, uneven. That is the cone, and nothing
describes a cone anywhere in the rule. On all four seeds: pads at several
heights, the trunk showing between them, the lowest furthest out.

`crownR`, the spread of the drawn foliage against the wood's height: 0.51 to
0.60, from 0.31 to 0.44 on the last sheet. The cloud whose size was last
approved was held at 0.59. The last entry said the crown could not get wider
without longer wood and offered two decisions to choose between. Neither was
needed. The width was in the lower branches all along and I had been deleting
them.

Leaf area 3.5 to 3.8, about what the last sheet had. It is not more foliage
that changed the balance against the trunk. It is where it is.

### What is wrong

- The branches from the trunk's side are tubes drawn by the foliage's
  generator. The core's limbs are grown; these are not. They leave where a
  rule says and go straight out. Their right home is the growth of the wood
  itself (`trees.js`), where they would bend, thicken the trunk below them
  and be shaped by what they meet. As they stand they are a stand-in.
- The lowest reach 1.1 to 1.2, on one slender stem each, bare until the pad.
  Too long and too plain for what they carry; one on seed 1 is a bare rod.
- Up to three candidates a tree still cannot get clear within `reachMax` and
  bear nothing.
- Still untouched: mass outlines have no leaf in them; the texture on large
  caps; the shading.

---

## Large convex, small concave: three ways of breaking a bulb

Direction: the problem is now what the foliage is made of. Small convex
shapes read as bolls of cotton. The convex shapes should be LARGE bulbs, and
concave shapes should percolate out of them to make the tree jagged.

That names what went wrong three entries back and has been compounding since.
When a mass became puffs, and the puffs were too round, I put knobs on them:
small convex on small convex. Two jobs, the volume and the edge, had been
given to one kind of shape. They are two kinds. A mass is now one to three
large smooth bulbs (`ont`); what follows is what was tried for the concave
part, in order, and what was said about each.

**Hollow tongues.** The flute, come back as the thing it was first asked to
be: an open trough rooted in a bulb's surface, leaning up and away, hollow
side out, with smaller ones off the ends of those. I judged the first render
harshly: flat dark shards between intact balloons, the small ones detached
like confetti. The person looking called it a good start and said the ones
floating free are liked, since they make it painterly; what was missing was
that the bulbs themselves were not broken.

**Blades.** Meanwhile I had read "concave" as a form whose SIDES curve
inward to a point, and built that: pointed blades with hollow flanks standing
out of whole bulbs, smaller ones off their sides. I looked at it, wrote it
off as thistles, switched it off, and said so. Wrong call: it was liked, as a
different kind of tree from the tongues. Kept.

**Bites.** To break the bulb itself: a ball set just outside its surface
takes out whatever of the bulb lies inside the ball, leaving a hollow with a
sharp rim, and where two hollows meet, a point. A hollow tongue stands on
each bite's rim, turned back toward it. With every bite lipped and every lip
sprouting it was over a thousand shells and the big forms went under; at
about two thirds of that they hold.

**A ball of concave surfaces.** Suggested next: a bulb "that is being vacuum
sucked". I took that as bites over the WHOLE of a bulb and set it rendering.
Before it finished: no, an ASSEMBLY of concaves, like a ball made out of
cupcake papers. That is a different construction and the difference matters:
mine was one solid with hollows cut in, and cut that hard there is little
solid left (it came out as shrunken crumpled forms, mostly wood showing). The
asked-for thing has no solid at all. Built as asked: each bulb is nine or so
pleated cups set round its middle and opening straight out, lips crossing.

That one, bare, is the best tree this run has made. Flat tiered pads with
pleated, ragged rims; no balloon anywhere in it; the hollows read as depth
and the rims as leaf.

All three are kept and chosen by `cut` (`bites`, `blades`, `cups`; and
`carved` for my misreading), since each makes a tree of its own.
`kinds-seed4.png` and `kinds-seed2.png` show them side by side.

### What broke

- **Four dials of mine silently replaced four that already existed.** The
  defaults are one long object, and `pitch`, `inner`, `fan` and `rise` were
  each in it twice: once from long ago, once added by me this session with a
  different meaning. The later one wins. So since "Wood through the foliage"
  the branchlets' own `pitch` has been mine; since the secondary branches
  came back, the cloud's horizontal `fan` has been 0.55 or 0.6 instead of 1;
  and since the tiers, the branchlets' `rise` has been 0.16 instead of 0.5.
  With branchlets a twenty-fifth of a unit long and the cloud no longer
  drawn, nothing judged in those entries can have depended on it. But I did
  not know that when I wrote them. Mine are renamed (`pitchM`, `innerM`,
  `fanA`, `riseB`), the old ones have their values back, and the file was
  checked for any other name used twice: none.
- Twice in this entry I judged a render worse than the person it was for
  did, and once acted on it by switching the thing off.

### Open

- Balance within each kind. Asked for and not done: how many tongues to how
  much bulb, how many blades, how deep the cups.
- The trunk branches are still drawn tubes, not grown wood.
- The carved bulbs smear their texture inside the hollows.
- Nothing has been done to the shading. The cups and bites now give light
  something to do; the tongues still take the crown's borrowed normal and
  come out as flat tone.

---

## Cups give way to each other

Said of the cup kind: the cups intersect each other and that is not yet
convincing, unless a far more sophisticated generator noticed the
intersections and drew bespoke textures to explain them.

The second rule this repository opens with already covers it, and I had not
applied it to foliage at all: where two bodies grow into each other, both are
moved. So the cups of one mass give way. Each owns whatever is nearer the
middle of its own hollow than of any neighbour's; a wall that would cross
into a neighbour's share is laid back against the boundary between them, a
hair short of it; and the crease is darkened a little by how far the wall was
moved. Two cups then meet in one crease and neither is cut. No texture has to
explain anything, because nothing passes through anything.

Predicted: at close range, crossing arcs replaced by shared creases; from
tree distance, crisper cells.

Seen, two seeds, the two versions side by side: close up, yes. The long
curved lines where one wall ran on through another are gone and there are
seams in their place. From tree distance the two are very hard to tell apart.
The crossings had mostly been hidden by the ragged leaf edge already. So this
is a rule that is right and makes little difference to the picture; it is on
by default (`yield`) because it costs nothing and removes the thing that was
objected to.

What it costs close up: a wall laid back against a boundary is flat, and the
part of the cup's patch that was laid back has its texture pressed into the
seam. Some seams show as small flat panes.

What it does not do: cups of DIFFERENT masses still cross where masses meet.
Only the cups of one mass know of each other.

---

## Branches that part from the trunk, not pegs in it

Said of the trunk's branches: they should not sprout perpendicular from the
trunk, at least not at the joint. Running roughly level further out is fine,
so long as it is clear where the branch BENT OUT of the trunk rather than
sprouted from it.

They were pegs: each began at a point in the trunk at the height it was to
bear at, and left sideways. A branch parts from a trunk running nearly with
it and turns away afterwards. So each now has two directions, one at each
end, and a curve between: it starts `elbow` of the tree's height below where
it turns out, at about thirty degrees to the trunk's own line there, and
arrives going the way it carries on. Thicker where it joins.

A leafless view was added (`leafless`), because the joint cannot be judged
through foliage and I had been trying to.

**First render: right on one branch and wrong on the next**, and the wood
alone showed why. The branch was footed by the girth of ONE strand of the
trunk, and the trunk is several strands side by side; so it began deep inside
the trunk, made its whole bend in there, and came out through the bark
already level. The surface of the trunk at a height, on a side, is now taken
as the furthest any strand reaches that way.

**Second:** the elbow is in the open on all four seeds. But the thickening
at the joint, as first set, was wide enough to read as a fin on the side of
the trunk. Brought down by more than half.

And in the leafless view of seed 7, a hair: a limb's end, shaded, a few
thousandths thick, sent a unit out to find the sky. The old slenderness rule
had stopped applying when the layout changed, so it is asked again, of reach
over thickness, every bearing branch on four seeds:

    0 0 0 3 4 9 9 11 23 33 49 | 98
    0 0 0 0 20 25 28 36 39 43 46
    0 0 4 14 14 17 41 41 50 54 64 | 113
    0 0 0 4 11 19 20 26 34 35 35 | 106

Nothing between 64 and 98. The threshold is 80.

### Still wrong

- One branch on seed 1 still appears to leave the trunk level; its elbow is
  on the far side from the view.
- They are still drawn tubes on a grown trunk. The trunk does not swell below
  them, and they do not bend round anything. A collar is a patch on that.

---

## Uneven on purpose

Direction: more variation in the size of the bulbs. Repetition is the death
of nature.

Every tier had been one recipe: a mass, two branch masses at one fixed share
of it, two twig masses at another, and the bulbs within a mass inside a fifth
of each other. Sizes are now drawn between bounds, evenly in ratio (as often
halved as doubled), at every level, with one dial (`uneven`) that opens the
bounds or shuts them:

- a mass against its room, 0.6 to 1.5;
- how many bulbs a mass has (one to five), and their sizes: one leads and
  each after it is 0.5 to 0.9 of the one before, so a mass is a large bulb
  with lesser ones about it and not three alike;
- a fan: one to four branches, each 0.65 to 1.3 of the usual length, each
  carrying its own share (a branch mass anywhere from under half the limb's
  to slightly over it); a quarter of twigs not grown at all;
- cups, bites, tongues and blades each within their own bounds.

Seen, four seeds, cups: large pads and small on the same tree, a small one
at the top of one and a heavy one low on another, stretches with little on
them. Main masses on seed 4 went from 0.2 to 0.7 with most at 0.4 to 0.7, to
0.2 to 0.94 with no size favoured.

At `uneven` 1.6 it breaks: the bounds compound (mass by bulb by cup), and a
single cup comes out several times the usual size, a flat sheet with its
texture stretched over it. At 1 one cup on seed 2 did the same in a small
way; cups and bulbs now take the atlas cell drawn for their own size and not
for their mass's, which is the same rule the masses already followed.

On the other two kinds the same dial is harsher than on the cups, seed 2:
with blades, one bulb leads so far that it is most of the tree's left side;
with bites, the largest loose tongues are panes. The bounds were chosen
looking at cups. They want narrowing for the kinds whose bulbs are smooth,
and that has not been done.

### What broke

The new dial was first named `vary`. There was already a `vary`. The one
already there won, and its value is small, so the spread was raised to a
small power and sizes moved by a twentieth; I noticed only because the list
of sizes printed beside the render had hardly changed. This is the mistake
recorded two entries ago, made again, a day after writing it down and
writing the check for it. The check is now run before a render, not after
one fails, and it also lists any dial used but never given a default (one:
`biteSpiral`, now given).

---

## Convex wants a narrow spread; concave takes a wide one

Said of the last sheet: the unevenness clearly only works in concave; convex
probably needs lower variance.

That is the right cut, and a better one than the per-kind narrowing I had
proposed. A hollow form at twice the size is still a broken edge. A smooth
bulb at twice the size is a bigger balloon, and one of them takes over the
tree. So the draws are split by what they size, not by which tree they are
on:

- CONVEX: how large a mass is, how many bulbs it has, how far one leads the
  rest, and the share a branch or twig mass takes. Drawn through bounds
  narrowed by `convexU`.
- CONCAVE, and the branching: bites, cups, tongues, blades; how many a fan
  has and how long. Full bounds, as before.

`convexU` is 0.35 where the bulbs are smooth (bites, blades) and 1 for the
cups, which have no convex surface at all.

Seen, two seeds, full against narrow: with blades the one bulb that had been
most of seed 2's left side is gone and the bulbs run within about a third of
each other; with bites the same, and the tongues are as various as they were.

Not looked at: whether 0.35 is the right narrowness or only a working one.
One value was tried.

---

## Larger toward the trunk; and one leaf size on everything

Two directions.

**The variance should follow how far toward the centre a bulb is: more
central, more resources, larger; but stochastically.** Done as asked, as a
shift in the middle of each draw and not as a rule each one obeys: the middle
is `central` (2.2) times as large at the trunk's axis as at the crown's
furthest reach, by distance from the axis measured level, and the draw is
then made as before. The same weighting carries out along a fan, so a branch
mass and a twig mass are smaller again for being further out.

Seen, two seeds, with and without: the masses by the trunk are the large
ones and the outer pads the small ones, unevenly. On seed 4 one large mass
now stands in front of the trunk's lower right and hides it from the usual
view. That is what the rule says; whether it is wanted there is another
matter.

Not looked at: "centre" was taken as the trunk's axis. Distance along the
wood from the trunk is the other reading, and for the low branches that
reach far out the two disagree.

**The texture scales with the assets, and it should not: they are the same
leaves.** True, and older than the unevenness that exposed it. There were
four cells in the atlas, and a shape took the one drawn for its size
RELATIVE TO ITS OWN MASS. A leaf was one size within a mass and another on
the next. With masses near one size it passed; with sizes made uneven on
purpose it could not.

A cell is now drawn for a size in the world: sixteen of them, the first for
a shape 2.7 across and each after it 0.8 of the one before, and in every one
a leaf is the same length in the world. The generator measures each shape's
own width along its surface and takes the nearest cell. Close up, before and
after: a large cup had carried leaves several times the size of a small
cup's, and now carries many of the same.

How far it is true, from the count of shapes in each cell on seed 4 (largest
shapes first):

    0 1 1 6 18 36 46 72 80 94 | 62 76 78 71 50 134

In the cells to the right of the bar a leaf at its true size does not fit
the cell and is drawn as large as fits. That is 471 shapes of 825: over half.
So the leaf is one size on everything from the largest bulb down to a shape
about a quarter of a unit across, and below that it still shrinks with the
shape, though no longer in step with its mass. The last cell alone holds 134
shapes, some of them smaller than the smallest size a cell is drawn for.

That is a real limit and not a tuning: a shape three leaves across cannot
show ten. What would move it is fewer, larger leaves in the small cells,
which the cell's own layout (a lattice of knots, squashed for the card's
aspect) does not allow past about a fifth of the cell; or shapes that small
not being cut from a cell at all but being single leaves, which is what they
nearly are.

---

## Nothing far out of its own tree's range

Said of seed 4, with the mass at its lower right circled: a massive flute in
this tree, and it indicates poor balance.

It is the mass I noted in the last entry as hiding the trunk, described as
"what the rule says", and left. It was not what any one rule says. It is what
four of them say multiplied: a mass drawn large, times standing near the
trunk, times a bulb that leads its mass, times a cup drawn large among its
bulb's. Each is a modest spread. Measured, cup radius over every cup in the
tree, four seeds:

              median   90th    largest   largest / median
    seed 1    0.075    0.179   0.445     5.9
    seed 2    0.063    0.153   0.412     6.5
    seed 4    0.069    0.195   0.544     7.9
    seed 7    0.088    0.189   0.517     5.9

The largest cup on seed 4 was 1.1 across on a tree about two tall. That is
not one of the tree's cups drawn large; it is a thing of another order, and
there was one such on every seed.

Unevenness is wanted between things of a kind. So two limits, both read off
the tree itself and neither a size:

- a mass is no more than `overMass` (1.45) times the MIDDLE mass of its own
  tree;
- a bulb together with its cup is no more than `overPart` (1.4) times what
  its mass would ordinarily give. Loose tongues likewise.

After, same measure:

    seed 1    0.074    0.170   0.272     3.7
    seed 2    0.058    0.127   0.233     4.0
    seed 4    0.064    0.161   0.280     4.3
    seed 7    0.073    0.164   0.300     4.1

The middle and the ninetieth hardly move; only the top comes off. Seen, four
seeds from two sides: seed 4's lower right mass is of a size with its
neighbours and the trunk stands clear behind it; the trees are still plainly
uneven.

A figure was added for how far the foliage's middle stands off the trunk's
axis, against the crown's own spread (`lean`): 0.39, 0.18, 0.37, 0.53 before
and 0.31, 0.14, 0.36, 0.32 after (seeds 1, 2, 4, 7). It fell on every seed
without being aimed at, most where one mass had been heaviest. It is printed
and not steered by: a tree is allowed to lean, and a number that forbade it
would be found a way round.

Not done: the same measure on the bitten and bladed kinds, whose bulbs are
drawn through the narrower spread and may not need the limit at all.

---

## Left to my own taste: pads with a top and an underside, boughs, and no scraps

Direction: use your own taste; you have seen what I consider good trees, and
I do not want to be in your way.

What I had seen approved: pads on branches at several heights with the trunk
showing between; large forms broken by hollow ones; pieces loose in the air;
unevenness without one thing of another order; one leaf on everything. What
still bothered me, in the order it bothered me, and what was done:

**The trunk's branches were thin pale rods.** They are now as thick as what
they carry (thickness follows the mass borne, tapering to about half by the
time it gets there), kinked at two or three places past the elbow instead of
one sweep, and a shade warmer, since beside the trunk the drawn wood read
cold. First setting: far too stout, slabs laid against the trunk, a foot
nearly the trunk's own girth. Brought down by a third, the cap by nearly
half, and the foot sunk into the trunk by most of its own girth so the joint
is a swelling of the trunk's side. Judged on the wood alone, four seeds.

**A long reach for a scrap.** A branch placed last and lowest could run a
unit out and find room for only the least mass there is. One whose reach is
more than three and a half times the mass it would bear is not grown. It
takes one branch on one seed of four; it is a rule for the case and not a
habit.

**Half the pieces wore shrunken leaves** (last entry but one: a true-size
leaf does not fit a shape under a quarter of a unit). No cup is now drawn
smaller than that; where a bulb's cups would be, it has fewer of them at
that size, about the same surface. Shapes by cell, seed 4, before and after
(a leaf is true size up to the bar):

    0 1 1 6 18 36 46 72 80 94 62 | 76 78 71 50 134
    0 0 0 0 15 19 28 60 103 183 206 | 3 0 0 0 0

409 shapes of 825 past the bar, then 3 of 617. (The bar is one cell further
right than I put it in that entry; I had miscounted which cell was the last
to hold a true leaf.) A small bulb is now a sprig of three or four cups, not
a ball of nine, which is also a better small thing. Fewer pieces altogether:
about 620 a tree from about 830.

**A pad had no top and no underside.** Each piece is toned by how high it
stands in the mass it belongs to, light along the pad's crown and dark under
its skirts, and a little darker again for how much of the crown stands over
it. This is the first thing done to shading since the model was put first,
and it is baked, not a normal trick: it follows the structure that is there.
It did more for the reading of the tiers than anything since the tiers.

**The cups kind was thin beside the other two**: eleven cups to a bulb for
nine.

Seen: wood, cups, bitten and blades, four seeds each from eye level and one
seed turned. All twelve hold. The three kinds are plainly three trees.

### What I would still change

- The brightest loose tongues at the top of a crown burn out to near white.
  They take the pad's top-light and the sky's on top of their own.
- On the bitten kind a large bulb low on seed 4 is smooth over most of its
  face: six bites to a bulb whatever its size. The count wants to follow the
  surface, as the cups' now does.
- The drawn branches are smooth where the grown trunk is rough. Warmer and
  better proportioned, they are still a different material at arm's length.

---

## Company: how close the neighbours stand

Direction: the secondary branches start too low. Hard to put a number on,
but think of someone walking through a forest: the trunks are taller there
because the trees compete for light; in a young or sparse wood each tree has
all the light to itself. And: it is encouraging that the problem is now one
about trees, plural.

Two things were wrong, one plain and one of kind.

Plain: the branches' feet. A branch was made to part from the trunk a fixed
drop below where it turned out, the drop was an eighth of the tree's height,
and the lowest branch turned out a quarter of the way up. So it footed at
the root flare.

Of kind: every tree has been grown as if it stood alone in a field. The rule
that places foliage asks only what of THIS tree stands over a branch. Light
also comes from the side, and whether it does depends on what stands beside.

`company`, 0 alone to 1 in a close stand. It is one number read by the wood
and the foliage both:

- foliage: the height below which nothing leaves the tree (0.3 of the way
  from the ground to the tops of the limbs when alone, 0.78 in a close
  stand); no branch foots lower than a little under that; the core's own
  limbs that end below it bear nothing; and reach is halved at 1, because
  the room is the neighbours'. Branches may now leave anywhere from that
  height to near the tops of the limbs, off the outer face of whatever wood
  stands there. They had been confined to the trunk below its fork, a band a
  hand tall.
- wood: the trunk forks higher, and its limbs go up more than out and spread
  less.

Organisms are still single. Nothing here puts two trees together; it is one
tree told how much light its sides get.

Predicted: alone, low and wide; in a stand, bare trunk and a crown on top.

Seen, two seeds at 0, 0.35 and 0.8, wood and leaf: that, plainly, and the
wood does more of it than I expected: the tree at 0.8 is a different
silhouette before a leaf is on it. Height the lowest branch leaves at, on
trees about 1.9 tall: 0.59 and 0.58 alone; 0.96 and 0.86 at 0.35; 1.19 and
1.32 at 0.8. The default is 0.35, seen on four seeds in all three kinds:
clear trunk to about half the tree's height, something to walk under.

(The range pictures are each fitted to their own frame and are NOT at one
scale. The wood differs between them, so the roots cannot be used to bring
them to one, as before.)

### Limits and breakage

- A crowded tree is not TALLER here. The wood is grown inside a box of fixed
  height, so it is the same height with more of it trunk. Real height would
  be the scene's to give, or the box's, and the box is the wood's and was
  not touched.
- The default wood of this bench has changed with it (first fork at 0.37 of
  the trunk for 0.25, limbs steeper, narrower), so seeds 1, 2, 4 and 7 are
  not the trees of earlier sheets. `company=0` in the query gives the old
  wood back exactly.
- "The ground" was the lowest point any strand leaves it. On seed 1 one
  strand leaves a third of a unit below the other eighteen (0.03 against
  0.35 to 0.39), and everything measured from the ground sat low. It is now
  the sixth-lowest part of them. That is the second time this one quantity
  has been wrong; the first it was a mean.
- Alone, on seed 4, one branch leaving a limb's face is a short fat stub:
  thick for the mass it carries and too short to taper.
- Loose tongues are no longer lit above a pad, only darkened under one. They
  had been burning out to white.

---

## The trunk runs up into the crown

Said of the last sheets: now the foliage is placed above the trunk again, at
any length.

True at every setting, and for a plain reason. The lowest height a branch
might leave at was measured from the ground to the TOPS OF THE LIMBS, and at
every value of `company` that came out above where the trunk opens: nothing
left the trunk itself. And every branch rose as it went out. So the crown sat
on the trunk like a cap, whatever the trunk's length: the fault of six
entries ago, arrived at from the other side.

What was done, and it took three tries.

**The band measured on the trunk, and branches that arch down.** The band's
foot is a share of the way up the trunk. A branch no longer rises as it goes:
the lower it leaves, the more it arches over and down (`droopB`), so its pad
hangs beside the trunk and below where it parted. Nothing sinks further than
a third of the way from the band's foot to the ground.

First render: two branches sank to the roots. "The trunk" had been taken to
end at the middle height at which the limbs thin, which is a hand above the
root collar (0.41 to 0.61, on trees whose trunks plainly stand to about 1.0).
That quantity was named `yF`, for fork, in the entry that introduced the
tiers, and has been wrong since. Nothing before now leaned on it hard enough
to show.

**Where the trunk ends, measured.** Going up from the ground, how widely the
tree's wood stands about its own middle; the narrowest place is the trunk's
waist, with the roots flaring below and the limbs parting above; the trunk
ends where the wood first stands 1.7 times as wide as at the waist. Four
seeds: waist at 0.68, 0.77, 0.84, 0.45; trunk ends at 0.92, 1.09, 1.08,
0.65. Those agree with the pictures.

Second render: right heights, and one, three, one and three branches off the
trunk where five or six had been proposed. The rest were dropped as shaded.

**Side light.** The shade a pad cast fell straight down however far below
it a place was, so the crown shaded the whole of the trunk's upper part, and
a branch off it had to reach clean past the crown or was not grown. Light
also comes in under a pad from the side, more the further below it. The
shade now narrows with the drop (`sideLight`). Four, five, five and four
branches off the trunk, leaving between 0.57 and 1.3.

Seen, four seeds, wood and leaf, and one seed across the range: the trunk
goes up into the crown and is flanked by it; the lower pads hang below where
their branches part; roots and lower trunk clear on all four. Alone, low and
wide; in a close stand, more trunk and a narrower crown.

### What broke, and what is not right

- A dial named `open` already existed. The check said so; it was run in the
  same command as the render and did not stop it. Third time. It is now a
  script the render is chained behind, and it refuses.
- With side light let in, seed 2 at the default is dense: the upper trunk is
  hidden entirely and the crown is close to one body. Seed 4 keeps its gaps.
  This is the warning from the cotton-candy entry, approached again, and one
  number (`sideLight`, tried at one value) governs it.
- The wood's own response to `company` was softened in the same change
  (fork, steepness and spread each move by about two thirds of what they
  did), so the range is gentler than the last entry's pictures.
- In the leafless view some drawn branches near the trunk's top are broad
  and flat where they leave a limb's face.

---

## No wood is added

Said, with three photographs of old bare trees: a compelling canopy ought to
be fakeable around whichever bare tree is wanted, and it is clearly not
happening; the secondary wood and the primary wood conflict too much; and
set beside trees like these, what is being made is a cheap attempt at an
interesting one.

The photographs, for what they share as geometry and not as things to copy:
a trunk as wide as a third of its height, its surface in ropes that wind
round it; every limb a continuation of some of those ropes, leaving thick,
bending and twisting as it goes, forking, and fining over its whole length
to a point; nothing of one gauge anywhere; nothing smooth; no place where a
thin thing meets a thick one without having grown out of it. Almost no
foliage, and what there is sits close on the wood in a dense dark body with
bare points standing out of it.

Against that, what the last eight entries built is plain. The tree in this
repository is grown: strands in a bundle, parting into limbs that end in
points. Onto it I DREW wood: boughs, forks, twigs, then branches off the
trunk with elbows, collars, kinks, a warmer tint, a foot sunk into the
bark. Each entry made the drawn wood better proportioned and none made it
the same material. Where the two met the tree read as mended. Every one of
those entries has a line under "what is wrong" saying so, and each time I
went on to improve the patch.

So no wood is added. The canopy is seated on the wood that is there:

- at the ends of its limbs, as before;
- at places ALONG its limbs, taken furthest-from-the-rest first until none
  is further than a tenth of the tree's height from one taken;
- a place does not reach for light, having nothing to reach with;
- the lesser masses of a fan stand off the main one by about its own size,
  touching it, with nothing drawn to them.

Predicted: one material; the limbs' points standing through the foliage;
less foliage, and where it is decided by the tree.

**First render**: all of that, and too little. With no reach, a shaded
place bore nothing, and half the places on a tree are shaded: five to eight
masses, all on top. **Second**: shade is not all or nothing. A place in part
shade bears a lesser mass by how much of it is shaded, and only one shaded
nearly altogether bears none. Ten to sixteen masses a tree.

Seen, four seeds, three kinds: the tree reads as one thing for the first
time since the boughs. Horns stand out of the crown and below it. The
crown's outline is the wood's: where a tree leans or throws one limb wide,
the foliage is there and not in a dome about the middle. Which is the
answer to "around whichever bare tree": the canopy now has no shape of its
own to impose.

What this gives up, said plainly: the cone. Lower branches that reach
further than upper ones, asked for with the photograph of the small tree and
built over four entries, needed something to reach WITH, and the only thing
on offer was drawn wood. On these trees the lower limbs are short horns and
stay short. A crown that widens downward has to come from wood that grows
that way, which is the wood's rule to change, not the foliage's. `company`
still works on both: it moves the height below which nothing bears.

The drawn branches are kept behind `secondary: 1`, as a record.

### Broke

The along-limb places were given no outward direction and the placement loop
asked each for one: three seeds of four failed to draw. Caught by the page's
own error, in the log, before any picture was looked at.

---

## Corrected: it is the trunks. A first range on the bare wood

Corrected at once on the last entry: I had it backwards. The point of the
photographs was not where foliage sits. It was that OUR TRUNKS ARE NOT GOOD
ENOUGH, and that the secondary branches were a cheap, tacked-on answer to
that which then got in the way of everything else.

So the last entry's change stands (the drawn wood is off) and its reading
does not. I had written that the grown tree was the real thing and the drawn
wood the cheap one. The drawn wood was cheap; that does not make the grown
tree good. Set against the photographs as geometry, the bare trees here are:
a trunk a fifth as wide as the tree is tall, where those are a third; its
surface smooth plates with ragged seams, where those are ropes winding round
the trunk's line; limbs of nearly one girth that fine only over their last
stretch, where those taper over their whole length and twist as they go.

The work moves to the wood. First step, as the brief asks: one rule at a
time, the range each gives, side by side. The growing already has dials for
some of this, which the foliage bench had never let through; they are now
read off the query (`g_twist`, `g_wind`, `foot`, `g_mixed`, and others).

Predicted: `twist` (turns of the bundle about the trunk's line, 0.5) winds
the ropes; `wind` (the same along a limb, 1.1) twists the limbs; `foot` (the
trunk's radius at the ground, 0.2) gives girth; `mixed` gives strands of
unequal weight and so ropes of unequal weight.

Seed 4, bare, from two sides and close on the trunk:

- **twist 2**: the largest change for one dial. The trunk's surface breaks
  into bands that run diagonally round it, with dark creases between; it
  bulges and is no longer a column. Limbs unchanged.
- **wind 3**: little. The limbs kink slightly more near their ends. Whatever
  winding there is inside a limb, its surface does not show it.
- **foot 0.3**: girth, as predicted, and two things not predicted. The limbs
  thicken with the trunk and come out as broad flat paddles; and the tree is
  pressed against the top of the box the wood is grown in, so the limbs are
  short. The roots thicken in proportion and that part is good.
- **all three with mixed weights**: a heavy wound trunk carrying a few thin
  limbs. The trunk is closest of the five to what was shown; the tree as a
  whole is a post with a tuft of wood on it.

`mixed` on its own did not draw: an error in this bench's own reporting, not
in the wood (a figure it prints was missing). Not chased yet.

What the range does not reach at any setting, and so wants a rule and not a
dial:

- limbs that taper over their whole length. The wood's stated rule is the
  opposite (a strand keeps its girth and gets finer by dividing), and it is
  a deliberate one;
- ropes that stand proud of the trunk as ridges. The surface draws the
  bundle as plates;
- a limb's girth independent of the trunk's. At present thickening one
  thickens the other;
- height. The box.

Nothing has been adopted. The bench's defaults are as they were.

---

## No ranks: what leaves at a fork is drawn over a range

Said of the last entry, pointing back at the photographs: look more closely.
It is not only that each branch is gnarled. It is the VARIANCE: branch sizes
are distributed stochastically on a gradient. There are no branch
categories.

That is a better reading than mine, which had listed girth, winding and
taper and missed it. And it names something in the wood's own rule. A fork
gave a third of what the shoot carried, give or take a third of that, to the
new shoot. Every limb is then about a third of what it left, and the tree
sorts itself into ranks: trunk, limbs, branches.

Before touching anything, what a tree here actually is, as the girth of what
left at each fork against the trunk's, four seeds: six to thirteen forks a
tree; two or three of them on the trunk, all between 0.47 and 0.67; and
half or more of the rest at 0.24, which is one strand of eighteen. So two
sizes, mostly, and not many of anything. There cannot be a gradient among
ten things of which six are the smallest thing there is.

`range` (in the sprouting of the tree's lines; 0, the default, changes
nothing anywhere):

- what leaves at a fork is drawn evenly in ratio between one strand and a
  little over half of what is there: as often a twentieth as a half;
- between its corners a shoot may throw a SPUR, up to a fifth of itself; at
  a corner, anything. Every fork had been held to the corners, and a trunk
  could then fork four times in its length whatever was asked;
- the stretch before the next fork goes with the size of what just left;
- how far the new shoot runs is drawn as well as read off its weight;
- where the first fork comes is drawn.

And with it, from dials that were there: 40 strands for 18, so there are
sizes to draw; forks closer together; small shoots short and large ones
long; and the trunk's bundle wound two turns.

Three mistakes on the way, each found by printing the forks before
rendering anything: the helper was given a name already used further down
the same function; the first draw was skewed toward LARGE shares by an
exponent written the wrong way up; and a large fork waiting for its corner
blocked every small one behind it.

After, same four seeds: ten to thirty-four forks a tree. On the trunk
itself, seed 4: 0.39 0.27 0.32 0.61 0.16 0.39 0.16; seed 1: 0.50 0.27 0.16
0.22 0.27. No two alike and nothing favoured, except at the bottom: most of
what leaves the lesser shoots is still a single strand (0.16), because a
single strand is the least there is. The floor has moved from a quarter of
the trunk's girth to a sixth; it has not gone.

Seen, four seeds bare and in leaf: a wound trunk throwing points of every
size from its sides and top; a spur beside a limb; nothing in tiers. The
first render of it had everything short, a stump crowned with spikes; with
the large ones given their length it is a tree again, though still more
trunk than limb. Seeds 2 and 7 drew few forks (ten and eleven) and are
poles with a few arms; seeds 4 and 1 are thick with them. That spread
between trees is itself the thing asked for, and it also means one seed in
two is plain.

Adopted as this bench's wood (the old wood is one query away, and is
written out in `foliage.js`). `trees.js` behaves as it did for every other
page.

### Also

- The error that stopped one seed in the last entry and one in this was
  mine, in the foliage: a strand that is all root never leaves the ground,
  and the measure of where the ground is read past its end. It took a stack
  trace to find; the bench now prints one.
- A render of this wood takes two minutes, not eight. I have not found out
  why, and have not checked whether the earlier renders were slow for a
  reason that mattered.

### Open

- Limbs still hold their girth and fine only at the end.
- The single-strand floor. Strands of unequal weight would break it up.
- Whether the foliage's settings, all tuned on the old wood, still suit.
  The leafed sheet is the first look and nothing was changed for it.

---

## Lengths drawn too, inside a dome

Direction: beside variance in girth, variance in length. But more
constrained, so that a branch cannot wander far from the fictional dome.

A shoot's length was read off its weight, give or take a third: heavy long,
light short. So lengths fell into the classes the girths had been in. Two
additions to the sprouting rule, both off by default:

`lengths`. A shoot runs anywhere from 1/(1+lengths) to (1+lengths) times
what its weight would give, drawn evenly in ratio.

`dome`. An egg standing on the ground at the tree's foot, `domeR` wide and
`domeH` high. Nothing draws it. Each shoot is given its own share of it,
between four fifths and a little over the whole, and stops there if it has
not stopped already; and at its corners a shoot prefers the way that keeps
it in. (The box the wood was always grown in is still there outside it.)

Measured on the lines alone before anything was drawn, four seeds. Length
of the shoots that carry a single strand, which were the tightest class:

    as adopted last entry      0.16 to 0.40
    lengths 1                  0.16 to 0.56
    lengths 1.5                0.16 to 0.72

and the longest shoot of any weight on seed 4 went from 0.64 to 1.36.
Furthest tip as a share of the dome: without the dome one seed of four had
two tips at 1.16; with it, none past 0.96 on any seed. So the dome is doing
what was asked, and more strictly than I wrote it: "a little over the
whole" does not happen, because the old box catches those first.

Seen, four seeds bare and in leaf, and two seeds before and after: long
limbs sweep out beside spurs a quarter their length off the same stretch of
trunk; the trees are less stump and more crown than in the last entry; the
outlines are compact and differ, tree to tree, in which side is long.

Adopted for this bench at `lengths` 1.5 with the dome on.

Lengths come in steps of 0.08, the stride the lines are walked at, so the
shortest shoot there can be is 0.16 and every length is a multiple. Among a
few dozen shoots it does not show. It is there.

Not looked at: the dome's own proportions (one setting, 1.05 by 1.95); and
whether `company` should press on the dome's width, which it plainly
should and does not.

---

## Company presses on the dome; and the range is not one tree

The last entry ended on something plainly missing: a crowded tree should
have a narrower dome. `company` now sets the dome's width as well: unchanged
at the bench's default (0.35), wider alone, a little over half as wide at 1.

Predicted: alone, low and wide; in a close stand, a narrow column.

Seen, seeds 4 and 1 at 0, 0.35 and 0.8, bare and in leaf. The close stand is
as predicted on both: a narrow upright tree, its limbs held in. Alone is
not. Seed 1 alone is wide, its crown thrown to one side. Seed 4 alone is a
tall spike with eleven forks where the default has twenty-three: the
opposite of what was meant.

Two reasons, neither of them the dome's.

- The wood is still grown inside a square box 0.9 either side of the foot.
  A dome wider than that changes nothing; the box stops the shoot first. So
  "wider alone" is not something this setting can deliver.
- The three values are not one tree under three conditions. `company` also
  moves where the trunk first forks and how its limbs rise, and those are
  read early in the same stream of draws that decides every fork after. So
  each value is a different tree altogether: forks 11, 23, 8 on seed 4 and
  28, 34, 13 on seed 1, in no order. The pictures in the earlier company
  entry had the same property and I read them as a progression.

The trunk-top measure from four entries ago is also unsteady on this wood:
0.74 at the default and 1.56 alone on seed 4. With spurs leaving the trunk
all the way up, "where the wood first spreads from its waist" is no longer a
clean place.

Kept, because the close-stand end works and the default is untouched. But
`company` as it stands is a way of getting a narrower tree, not a dial that
takes one tree from open ground into a stand.

To make it that: the draws that decide a tree's forks would have to be kept
apart from the settings that crowd it, so the same tree is pressed and not
re-rolled; and the box would have to give way to the dome.

---

## Where the size variance went

Asked: what happened to the variance in the flutes' sizes; has it become too
much to juggle?

It had gone, and I had not noticed. Measured on the trees as they stood,
cup radius over every cup, seeds 4 and 1:

                  median   90th    largest   largest / median
    seed 4        0.080    0.112   0.171     2.1
    seed 1        0.080    0.123   0.190     2.4
    seed 4, `uneven` off   0.080   0.112   0.140   1.8

The median is 0.080 on both, to three places. That is `cupMin`, the floor
put in so that no cup wears shrunken leaves. More than half the cups in a
tree were sitting on it. And with unevenness switched off altogether the
figures hardly move: the dial was still there and no longer did anything.
When the cap was put on, four entries ago, the same ratio was about 4.

Nobody took it out. Three things, each reasonable where it was made, met:

- the floor on a cup's size (for the leaves);
- two caps on how large a mass or a cup may be (for the one massive piece);
- and then the masses themselves got small. Seated on the wood a tenth of a
  tree's height apart, and sized by the room to the nearest other, they ran
  0.20 to 0.48 where they had run 0.20 to 0.94. Then the new wood gave more
  places to seat. A small mass makes small cups, and small cups are floored.

Between a floor and a ceiling that close there is nothing left to vary. So
yes, to the second question: it was a juggling failure. Each change was
checked for what it was meant to fix and not for what it did to the others.
The size figures were printed beside every one of those renders.

Put back by letting the masses be large again: fewer seats (a sixth of the
tree's height apart) and a mass sized at about twice the room to its
nearest neighbour, so that neighbours overlap, as masses on a tree do.

                  masses          median   90th    largest   largest / median
    seed 4        0.31 to 0.83    0.084    0.183   0.329     3.9
    seed 1        0.31 to 0.67    0.081    0.146   0.242     3.0

Seen, both seeds beside what they were: large cups and small on the same
tree again, the wood still showing below and through. One step further
(masses to 1.28) and the canopy covers the tree, which has been warned
against; not taken.

The floor still holds the median. What came back is the upper half of the
range. A cup cannot be smaller than a few leaves, so smallness has to come
from fewer cups to a bulb, which it does, and which reads as a sprig and
not as a small cup.

What to keep from this: the three numbers (median, ninetieth, largest over
median) are the thing to look at after ANY change to layout or wood, not
only after a change to sizes.

---

## Rebuilt: the canopy in three hundred lines

Said: now the textures do not compensate for scale; and that this is
concerning, because it says we are sitting in a pile of spaghetti. Refactor,
and simplify the model itself where it can be, at the cost of modest
concessions.

Both halves were right. The leaves had gone wrong again within one entry of
the sizes being put back, and for the reason the sizes had gone: a result
that depended on several things agreeing. A leaf's size depended on a floor
under the cups, on sixteen atlas cells, on a width measured off each shape
to pick a cell, and on a crop factor; and inside a cell the leaves were laid
in a clump pattern that was a share of the CELL, so even with the leaf right
the clumps and the ragged edge grew with the shape.

What the generator was: one function, 1,701 lines, 219 settings, most of it
ways of building a canopy that had been switched off and left wired in
(branchlets, the cascade of hubs, the cloud and its sizing, three kinds of
drawn wood, bodies, puffs, knobs, a carved bulb). Four times a new setting
took the name of an old one.

It is not patched. It is replaced: `canopy.js` (296 lines, 82 settings in
named groups) and `leafsheet.js` (104). The old files are in
`runs/028-foliage/retired/`, since this log refers to their settings.

### The two things that are now true by construction

**A leaf is one size.** There is one sheet of leaves, and it tiles. A
surface's texture coordinates are distances along that surface, in the
world's units. Nothing about how large a shape is enters into it, so there
is nothing to keep in step. The floor on cup size, the atlas cells, the
measured widths and the caps that guarded them are gone, not tuned.

The ragged edge is made at the leaf's own scale as well: every leaf on the
sheet carries a rank, and toward a surface's rim the bar is raised, so
leaves drop out one at a time.

**A setting that does not exist is an error.** Settings are in groups
(`size.room`, `cups.wide`), and passing a name that is not there stops the
build and says so. The name-clash check that I kept forgetting to run is not
needed, because a clash cannot be made.

And one thing by habit made unavoidable: every size passes through one draw,
and every build returns the spread of the masses and of the pieces. It is
printed with every render whether or not sizes were what changed.

### What it is

Seven steps, each a short function: read what the tree offers; seat masses
on its thin wood, each as far from the rest as can be found; size them by
room, nearness to the trunk and what stands over them; fan lesser masses off
each; make each mass of a few bulbs and whatever the cut breaks them with;
and emit every piece through one routine that writes all the geometry there
is.

### What was given up

- Cups pass through each other again. Making them give way was right and
  showed only close up.
- The edge of a shape is finer and more even than it was. The old clump
  pattern gave big ragged lobes on big shapes, which was exactly the
  scale-dependence complained of, and some of the airiness.
- There is no smallest piece. A very small one is a leaf or two.
- One rule for where the lowest foliage sits (a share of the tree's height,
  raised by `company`). The measured trunk-top, which had become unsteady,
  is gone.
- The drawn branches are gone altogether, not merely off.
- The cull of buried pieces is gone. More is drawn that cannot be seen.

### What broke on the way, and what was found

- Blades came out streaked. They were a cone squeezed out of a disc, on
  which "distance along the surface" is nearly the same thing in both
  directions. A blade is now a strip wrapped round its axis.
- The canopy sat on the trunk. "Thin wood" had always been judged by the
  girth of the one strand a place was on, and at forty strands every strand
  is thin, in the middle of the trunk as much as at a limb's end. It had
  been so in the old code too, masked by a second rule for limb ends. It is
  now how much wood stands together at a place: the strands passing within
  a short distance, as one girth.
- As first set it was one solid body over the fork: an even sheet covers
  more than the old gappy cells did. Fewer and smaller masses, one lesser
  mass to each instead of two, a sparser sheet and a wider rim.

### Measured, four seeds, three cuts

Leaf size: one, by construction; seen close on a large bulb beside a small
one. Pieces, largest over middle: cups 2.9 to 4.0, bites 4.5 to 5.9, blades
7.9 to 9.1 (a blade's width against a bulb's). Masses 0.21 to 0.74. Three to
seven hundred pieces a tree.

### Not right

- Inside a bite the leaves smear: the surface turns sharply at a bite's rim
  and twenty facets across a bulb is too few to follow it.
- Hollow pieces seen from behind are dark. They always were.
- The crown again sits mostly above the fork. That is where this wood's thin
  wood is; it is the wood's to change.
- `company` still re-rolls the tree and the box still bounds the dome. Both
  are in the bench's wood, which this entry did not touch.

---

## Play: three rules, ten recipes

Asked, after the rebuild: it was not only forgetting, you were plainly not
enjoying the trees; they should be something you can be creative with; so,
can you have fun with them now?

The honest account of the last many entries is repair. An idea in the old
generator cost an afternoon of finding out what else it disturbed, so I had
stopped having them. The test of the rebuild is what an idea costs now.

Three, which came to eighteen lines between them:

- **What is concave bears smaller copies of itself.** A cup has a brood of
  cups on its lip, and they theirs (`cups.again`, `brood`, `step`); a blade
  has blades off its flanks, and they theirs (`blades.again`, `side`); a
  tongue has a tongue off its end, and that one another (`tongues.chain`).
  The second two were there one level deep. They are now a depth.
- **Which way things lean** (`lean.up`, `lean.out`, `cups.up`): to the sky,
  straight out of the bulb, or, negative, hanging.
- **Colour by age** (`tone.young`): a tint reached by whatever is borne
  deepest.

Ten recipes (`play.json`, lettered, since naming a thing turns exploring
into imitating), on two trees, from eye level and close. No prediction was
written down for most of them; that was rather the point. What came out, by
geometry:

- **b** tongues in chains of seven, each nine tenths of the last, leaning
  down. Curtains: strings of small troughs hanging from every mass, on one
  tree to within a hand of the ground. The outline of the tree turns over,
  wider below than above, with no rule about outlines anywhere.
- **c** long flat blades with eight blades to a flank and those with eight
  again. Each blade comes out as a spray with a rib and ranks of fine
  barbs, standing well clear of small bulbs. Nothing in the rule says rib
  or rank. The tint puts the finest barbs a shade yellower.
- **d** low wide masses of shallow wide cups. Flat ragged tufts in layers;
  less like plates than I expected, because a shallow cup with its rim
  eaten is mostly rim.
- **e** three cups to a bulb, three on each lip, three deep. They stop
  reading as cups at all. The crown is a fine even grain with pale flecks
  where the last brood catches the tint: the recursion made a texture and
  not a form.
- **f** one seat, one bulb 1.7 across, twenty-two deep bites. A single
  scooped body larger than the tree's trunk, standing off to one side on
  the one seat it was given.
- **g** one bulb to a mass, many narrow round blades straight out, no lean.
  Spined balls, as written.
- **h** narrow cups two bulbs deep, mouths to the sky. Each mass is a sheaf
  of upright slats spreading from a point.
- **i** long bent blades hanging. Bulbs with whiskers trailing under and
  out from them.
- **j** bitten bulbs with chains of six tongues leaning up. Tall ragged
  spires over a low body.

### What surprised

That **c** and **e** are the same rule (bear smaller copies of yourself)
and are the two furthest apart of the ten: one makes the most articulate
thing here and the other dissolves into grain. What decides it is how much
smaller each copy is and whether the copies keep a direction.

That hanging is so strong. One number changed sign.

### What broke

- **f**: the leaves smear into swirls over the whole body. The smear inside
  a bite, noted last entry as a small flaw, is the same flaw; at this size
  it is the picture. And one seat is simply the highest thin place, so the
  body sits where that happens to be.
- **h**: the slats are streaked lengthwise. A deep narrow cup is a cone
  squeezed out of a disc, which is what the blades were before they were
  made a wrapped strip. The cup wants the same treatment once it is deep.
- **e** is 1.1 to 1.4 million vertices. A brood of three, three deep, on
  every cup of every bulb.
- The `spread` figure means nothing under recursion: 52 on **c**, where it
  compares a third-order barb with a bulb. It was built to catch one piece
  out of scale among its peers and should be taken per kind of piece.

Nothing here is adopted as a default. The three rules are in, switched off
(depth 1, 0 and 1 as before; no tint).

---

## Two of the ten kept; and what the marks say

The sheet of five came back marked: **b** (chains of tongues, hanging) and
**j** (chains of tongues, standing) ticked; **c** (blades bearing blades)
and **e** (cups bearing cups) crossed; **h** (deep narrow cups) in between.

**c** was the one I had put forward. So my eye and the eye these are for
part company there, which is worth more than the two ticks.

What the ticks share against the crosses, as geometry: in **b** and **j**
everything is a leaf-covered trough, the smallest of them several leaves
across, run on in lines out of the mass. In **c** and **e** the rule makes
parts FINER THAN A LEAF: barbs narrower than one, cups smaller than one.
At that size a part carries no leaves, only a tint, and reads as another
material stuck on. I had been pleased by the structure and had not looked at
what it was made of.

Kept from that: nothing finer than a leaf.

Done:

- **b** and **j** are cuts, `hanging` and `standing`. A cut is now a recipe,
  and what breaks the bulbs is a setting of its own (`body`), since these
  two are cups and bites again with their tongues run on. Four seeds each:
  both hold. Hanging turns every tree's outline over, wider below than
  above, and on the open-armed trees the strings hang clear of the trunk.
  Standing makes a low lumped body with ragged spires over it, tallest
  where the tree is tallest.
- Cups bearing cups, and the tint by age, are taken out: only the crossed
  recipes used them. Blades bearing blades stays as a depth, because the
  `blades` cut uses it one deep.
- **h**: a cup deeper than it is wide is now a strip wrapped round its axis,
  as a blade is. The streaks are gone. What is left is plainer to see and
  worse: dark upright tubes with their tops cut off level. Wrapped, the
  wall no longer narrows to a ragged lip, the rim is one straight edge with
  its leaves thinned, and what faces out is the back of the cup, which is
  dark like every hollow piece seen from behind. Left as a recipe. It is
  not a kind.

`play.json` is as it was drawn; recipes c and e in it name settings that no
longer exist and will now be refused, which is the guard doing its job.

---

## The sprays again: toned as blades, and no two alike

Said of recipe **c**, which had been crossed out: not bad in fact, but too
homogeneous, and it probably needs a different texture treatment to work.

Two separate faults, then, and the second is the one I had arrived at from
the other side ("nothing finer than a leaf").

**Texture.** A blade narrower than a leaf was wearing scraps of the leaf
sheet: a barb a third of a leaf wide shows a third of a leaf, cut off. Such
a blade now wears no sheet. It is toned as one thing: dark at its foot,
light at its tip, a little lighter along the middle of each face than at
its edges, and each order of blade a shade lighter than the one it left
(`blades.plain`, the width in leaf-lengths below which this applies). It is
a second mesh and a second, sheetless material. So the earlier rule gets
its other half: what is finer than a leaf does not wear leaves; it is one.

**Sameness.** Every spray had eight barbs a flank, two deep, on every bulb.
With `blades.ragged`: how many sprays a mass has is drawn (a third to twice
as many, so some masses are nearly bare); how deep each goes is drawn when
it is rooted (some are a plain blade, some go one order, some two); how many
barbs a blade bears is drawn; a quarter of places along it are left empty;
and a barb's length is drawn from a little over half to more than half
again.

Seen, two trees, the three stages side by side and close:

- toned: the scraps are gone. A spray is clean wedges, light at the points.
  From tree distance the change is small; close, it is the difference
  between litter and a made thing.
- uneven: one tall full spray stands over a tree, a few middling ones
  beside it, and the rest of the bulbs carry single blades or nothing. A
  fifth as many pieces (about 2,100 for 9,800).

What I am not sure of. Drawn unevenly it is sparse, and the sprays that are
left read as bare thorned stems as much as foliage: one flat grey-blue,
close to the wood's own value. The tone may want to be a leaf's lightest
and not its middle. And the drawing-down is steeper than I meant: each draw
is centred near one, but they multiply through two orders, and a fifth of
the pieces is the result. One number each; neither tried at a second value.

Both settings are off by default, so the `blades` cut is as it was. The
recipe is `c2` in `play.json`. It is not a cut.

---

## Corrected again: it was the cups bearing cups

The marks had been misread, by both of us in turn. The recipe taken for my
pick was **e** (cups bearing cups, a fine even grain), not **c**. So the
last entry answered a remark about **e** by working on **c**.

Said, with that cleared up:

- **c**, bulbs with stalks, does not work at all. Bulbs and stalks might
  pass as a shrub, but on a trunk they make THREE wildly different
  elements, where every recipe that works has two (foliage and trunk), or
  two kinds of foliage that mesh. That is a sharper test than my "nothing
  finer than a leaf", and it explains the same crosses: a barb is not too
  fine, it is a third thing.
- **e** was liked. It is what is too homogeneous, and wants a different
  texture treatment.

**Retracted: the last entry's two settings, `blades.ragged` and
`blades.plain`**, and its recipe c2 and pictures. They served only the
stalks. Removed.

**Restored: cups bearing cups**, deleted two entries ago on the strength of
the misread cross.

### The sameness

Every cup had gone three deep, everywhere. Now how deep a MASS goes is set
by where it is: shallow near the trunk, deeper toward the crown's edge, and
not reliably either. Within that each cup's own depth is drawn; how many it
bears is drawn; places on its lip are left bare; each of a brood is its own
share of its parent. Seen: large cups show in the middle of the crown and
the fine ones lie outward, in patches. About two fifths as many pieces as
when even. This is, finally, the thing asked for in the first line of this
run: large shapes with smaller ones percolating outward.

### The texture, three tries

1. Small cups toned as one thing instead of wearing leaves, at a generous
   threshold. Pale paper cones all over the crown: a third element, by the
   test just given. And the deep-cup wrapping from two entries ago gave
   them level-cut tops.
2. **The wrapping is retracted.** It cured streaks on recipe h and made
   dark tubes with flat tops, on h and here. Removed; the streaks on deep
   cups are back and are the lesser fault.
3. Only the very finest cups (under seven tenths of a leaf across) go
   plain, in a gentle tone, and their lips are cut into five to seven deep
   lobes, since a thing too small to carry leaves has to be leaf-shaped
   itself. Seen, four trees: small pale stars scattered through the outer
   crown among leafed cups of several sizes.

That third one is the `nested` cut. Whether the stars are a third element is
the question to put to it, and not one I can answer for the eye it is for;
the same cut with `sheet.fine: 0` has no stars and is the fallback.

A general setting came of it, used here only: `sheet.fine`, the width under
which a piece wears no leaves.

---

## The sheet lies true: round pieces turned, and unrolled

Said of the nested sheets: the textures are skewed and distorted.

They were, on every kind, and I had been listing it as a minor flaw ("the
leaves smear inside a bite", "streaks on deep cups") for four entries. The
rebuild made a leaf's SIZE depend on nothing. Its SHAPE still depended on
how each piece happened to be drawn.

A measure first, since this has twice been found by the person looking
before by me. For every facet, a small square of the sheet becomes some
parallelogram on the surface; its long side over its short is how far a
leaf there is pulled out of shape (1 is not at all). By kind of piece,
weighed by area, the middle and the ninetieth part, seed 4, before:

    nested   cup    3.88   8.94
    cups     cup    1.36   1.93      tongue  1.07  1.20
    bites    bulb   2.25  11.16      tongue  1.06  1.19
    blades   bulb   1.36   8.12      blade   1.69  2.94

A typical leaf on a nested cup was pulled to nearly four times its length,
and a tenth of a bitten bulb's by eleven. Tongues, which are plain troughs,
were fine all along.

Cause: bulbs and cups were a square squeezed onto a disc, and the sheet was
laid by distance along the square's two directions. On a disc those are not
round and along; near the rim they are nearly the same direction.

Now every round piece is TURNED: a line swept about an axis, one direction
truly round it and closing on itself, the other truly from pole to rim. And
the sheet is laid on it the way a cone unrolls flat: each point so far from
the pole along the surface, and round by its angle times the share of a full
turn the piece takes up when flattened. For a cone that is exact. For a bowl
it is out by how far each ring is from the piece's average. After:

    nested   cup    1.22   1.39
    cups     cup    1.07   1.14      tongue  1.07  1.21
    bites    bulb   1.25   2.31      tongue  1.06  1.19
    blades   bulb   1.16   1.27      blade   1.30  1.72
    standing bulb   1.18   1.59

The same on seed 1 to within 0.1. Size stays within eight percent of true.
Seen close, before and after: leaves on cup walls are leaves.

What is still out: a bitten bulb at its ninetieth part (2.3), where the
surface drops into a bite and no flat laying follows it; and a blade (1.7),
whose hollow flank is furthest from a cone.

`stat.sheet` carries these figures on every build from now on.

Came with it: a cup's lip, with its leaves laid truly, showed as one level
line, so the lip is cut, some places a share lower than others
(`cups.notch`). The bulb's cap stops a little higher (it had wrapped far
under itself, where a pole pinches).

Tried and taken back in the same sitting: lighting a leaf alike from behind.
It was not asked for, and it took the dark out of every hollow seen from
outside, which is most of the crown's contrast; the whole tree went pale.
Reverted before anything was sent.

The pictures in the two entries before this one show the old laying.
`kind-nested.png` is redrawn.

---

## Six kinds, eighteen fresh trees, on ground that is not level

Asked: show the six kinds on fresh trunks (new seeds of the same wood, not a
trunk kept for each kind), each in three environments chosen arbitrarily.
I first took "environment" to mean `company` and had twelve trees grown
before being told it meant TERRAIN. Those were thrown away.

The bench had only ever stood its tree on level ground. Sketchbook page 11
grew trees on seven uneven grounds; those are now in the bench
(`ground=slope`, `cliff`, `boulder`, `cleft`, `bank`, `stone`, `cracked`),
copied, since page 11 keeps them to itself. A ground is the place and not
an organism: tilted planes and faceted stones. The tree's shoots keep off
it and its roots are walked over it.

Three grounds for each kind, drawn by a seeded shuffle; seeds 41 to 58,
none used before. The draw was lopsided, as draws are: cliff five times,
cracked four, and cleft, bank and boulder once each.

Nothing was predicted beyond "it should run"; the canopy has never met this
wood. All eighteen grew and drew, no errors.

Seen:

- The kinds hold as kinds on trees they were not tuned on. Each row is
  plainly one thing across its three.
- The terrain shows in the roots and hardly anywhere else: over the lip of
  the cliff and down its face, astride the boulder, into the scooped bank,
  along the cracks. Above the root collar a tree on a cliff and a tree on
  cracked rock are the same sort of tree.
- These trees are poles. A tall wound trunk, a few short limbs near the
  top, the crown on it like a cap. Much more so than the four seeds I have
  been looking at for weeks, of which two (1 and 4) are broad and
  many-limbed and were the two I mostly showed. Eighteen at once is the
  fairer sample, and it says the wood's usual tree is narrower and plainer
  than I had been treating it as. The ground is raised under them, which
  takes height from the box the wood grows in, and may be part of it.
- So "foliage only above the trunk", raised twice before and answered with
  drawn wood both times, is back on fifteen of eighteen, and is the wood's.

Measured on every one: leaf stretch at its worst tenth 1.17 to 1.39 on the
cup kinds, 1.6 to 1.7 on blades and standing, 2.2 to 2.3 on bites, as on
the test seeds. Masses 0.20 to 0.57. Pieces from 312 (cups) to 3,973
(hanging).

Each panel is fitted to its own frame; they are not at one scale.

---

## Four habits of trunk, from settings the wood already had

Asked: can the trees be refactored further, or is that wrangling too far to
be useful; and a thought, that trunk and branch properties might be matched
to the kinds of foliage to set them further apart. Not six trunks: three or
four, distinct, each given to the foliage it plausibly belongs with.

On the first, looked at before answering. `trees.js` is 713 lines; `grow` is
one function of 580 with 69 settings, lines up to 880 characters. But it is
not what the foliage generator was. No setting is defined twice, none is
unread, and there are no switched-off ways of building a tree left wired in.
It is dense, not rotten. Seven pages load it and each expects the same tree
from the same seed.

On the second, tried at once, because it needed no refactor: `habit` in the
bench, four presets of settings the wood already had, described by what
they do to the wood.

    stout      broad foot, short heavy trunk wound hard, parting low into few thick limbs
    pole       slender, a long way up before it parts, limbs steep and held in
    spreading  short trunk parting early into long near-level limbs, wider than tall
    forked     no leader: the trunk divides into near-equal stems, and they again

One new setting in the wood (`wide`, `high`: the room the lines are grown
in, which was a fixed 0.9 by 1.9; unchanged by default).

Predicted: four silhouettes that could be told apart bare.

Seen, two fresh seeds each (61 to 68), bare and with a kind of foliage:

- **pole**: as written, both seeds. With standing spires on it, the best
  match of the eight: an upright thing on an upright thing.
- **stout**: squat and heavy, as written, and nearly limbless. One seed is a
  stump with two nubs. A short trunk with a low first fork leaves no length
  for limbs, and the thick foot spends the strands on roots.
- **spreading**: not what was written. Low, and many-limbed, but the limbs
  still go up and out at a middling angle and stop short; roots are most of
  the picture. `up` near nought and more room did not make level limbs.
- **forked**: one seed divides into two stems that arch apart and is the
  most particular tree of the eight; the other is a pole.

So: two habits of four come out as meant, two do not, and of sixteen
pictures perhaps four are trees one would choose. The settings reach
"slender and tall" and "squat". They do not reach "long level limbs" or
"reliably divided", and nothing reaches limbs that taper.

Nothing here is a default.

---

## A stub for dry ground, a spire for cold

Said of the four habits: liked. Then: what about stubs, for desert-like
vegetation; and something for cold, not a generic conifer but a tree built
for cold from first principles, with the logic already here, tuned if need
be.

Reasoned from the place and not from a picture.

**Dry.** What stores water is thick; what loses it is surface. So: a
swollen foot, a trunk hardly taller than it is wide and no thinner at its
top, a few limbs that stop almost as they start, and foliage in a few small
tight masses close on the wood.

**Cold.** Snow has to slide off, and the sun is low. So: one stem, straight,
the whole height; many slight side shoots from near the ground to the top;
they hang; and the lower they are the longer, both so that snow shed from
above falls clear and so that none stands in the low light of the one over
it. Foliage in small flat pads along the shoots, turned down and out.

**First try, with existing settings only.** Dry: a mound of stilt roots with
one tuft on top; the tree was perched high on a foot that wide and the roots
were most of it. Cold: side shoots all the way down, which no tree here has
had, but they curved UP, and the leader wandered. Nothing in the wood bears
a shoot down or holds a leader up: a shoot turns only at its corners, toward
whatever is most open, which is up and out.

**Three settings added to the sprouting of the lines** (all nought, or as it
was, by default):

- `sag`: a side shoot is borne down, steadily, as it runs;
- `plumb`: the leader rights itself;
- `taper`: how much thinner the trunk's line is at its top than its foot
  (it was always half).

**Second try**, same four seeds (71 to 74):

`stub` (taper 0.1, low perch, short roots, few strands): a barrel of a
trunk with ragged plates, two to four nubs at its top, short thick roots.
Three canopies tried on it, each a few small masses with no lesser ones:
small cups; small bulbs with blades; bitten bulbs with short standing
chains. All three sit on it as a small crown on a large body. The bladed
one is the most of a piece.

`spire` (48 strands, forks every little way, nearly always a single strand,
sag 1.4, plumb 2, a narrow tall dome that stops each shoot): on one seed a
straight stem with hanging shoots its whole length, long low and short
high; in leaf, a ragged cone with foliage to the ground. On the other the
stem is less straight and the top shoots arch over, and the cone is a
column. The outline is the dome's doing: each shoot would run long and is
stopped by it. That is a stand-in for the light rule and should be said so.

What surprised: that the cold tree is the first here with foliage down its
trunk, the thing asked for four times and answered each time with drawn
wood. It took a tree whose WOOD goes there.

Not right: the spire's foliage is the ordinary leaf sheet in pads, and at
tree distance a cone of pads is not very different from a bush; what would
set it apart is foliage that lies ALONG a shoot in a strip, which no piece
here does. The stub's roots still leave the trunk as arched legs on one
seed. Two seeds each is a look, not a range.

The canopy settings used are in `habitats.json`. Neither habit is a
default.

---

## Banked: whorled wood with shelves. Not the cold tree

Said of the cold trees: concede it. Whatever grows in the cold, here or on
another habitable planet, converges on the cone; we will not out-invent
it. So I built it on purpose from our own parts: in the wood, `whorl` (the
leader gives off its branches in rings and goes on straight), `tier` (how
far apart the rings), `take` (what each branch takes), `age` (lower rings
are older and run longer); a habit using them with `sag` and `plumb`; and
a canopy of flat shelves of needles (the leaf sheet itself narrowed:
`lobes` 0, `broad` 0.07), mouths up, darker (`tone.tint`, new).

Four fresh seeds (81 to 84). Bare: a straight leader with rings of drooping
branches the whole height, lower ones longer: the skeleton asked for. In
leaf: tiered, layered, dark, and as wide at the top as at the foot.

Said of those: beautiful, bank them; but it is the same mistake again,
building a cold-resistant tree out of an ontology that would need to CHEAT
and be simpler.

Banked under names that say what they are: the habit is `whorled`, the
canopy `shelves`. Pictures `kind-shelves.png`, `whorled-bare.png`.

Before being stopped I had begun to taper the crown by making shelves near
the leader smaller (`size.central` below 1). It did not taper it: the
shelves near the leader are at every height, not only the top.

---

## Skirts: the cold tree, put in rather than grown

So it is cheated, deliberately, and simply. `skirts` is a canopy that grows
nothing: a stack of drooping skirts round the leader, each one cone of
needles from the trunk to a ragged rim, the lowest widest and narrowing
upward. All it reads of the tree is its height and where the leader stands
at each height. It breaks the brief's first rule (no shape is put in), at
the person's direction, and the code says so where it does it.

About forty lines. One kind of piece. The leaf sheet is laid on each skirt
as a cone unrolls, which for a cone is exact: stretch 1.05 to 1.13.

A trunk to hang it on, `mast`: a straight leader the whole height, a few
short limbs at the very top.

First render, four fresh seeds (91 to 94): unmistakably the thing, at once.
Too clean: evenly spaced, level, and the top tiers flat discs on a bare
pole. On `whorled` wood the branches poke out through the skirts.

Second: steeper toward the top (`steep`), uneven spacing (`uneven`), each
skirt tilted a little (`tilt`), more scallop and wave. Thirteen skirts,
a little narrower and deeper, is the default. Seen, four seeds: pointed,
staggered, each tree leaning its tiers differently.

Still a little too tidy for this world, and the topmost skirt is a small
cap on the leader's tip.

What it says about the others: every kind until now has been grown from the
wood, and that is why the wood mattered so much. This one would sit on any
straight pole. For a cold tree that is right; nothing about it should be
particular.

---

## Ragged pines, on a slim mast

Said of the skirts: no elaborate trunks for a tree like that, it is a
waste; but such cartoony ones will not do either. Gritty, rugged pines are
needed too. And, mid-way: stop generating massive trunk fountains.

Kept the cheat and broke it the way weather breaks a real one. In
`skirts` (all off by default):

- `fill`, `clumps`: a tier is not a ring but a few arcs covering a share of
  it, each with its own reach and droop;
- `miss`: some tiers are simply gone;
- `lee`: higher up, what is left is on one side, and less of it;
- `inner`: a clump starts part way out, so the inner wood is bare and the
  needles are at the ends;
- `layers`: a clump is a few stacked layers, so it has thickness and is a
  tuft rather than a fan;
- `follow`: seat clumps at the ends of the tree's own branches. Tried on
  `whorled` wood: the branches spiked far past the foliage and the trunk
  was a fountain of roots. Kept, off.

`ragged` is the cut. `mast` is slimmed (18 strands, foot 0.1): a single
pole with a few short roots. The pines go on that and nothing else.

Fixed on the way: every tree on the bench wore the IDENTICAL canopy, since
its seed was fixed per page and not taken from the tree's. Pictures before
this entry that show several seeds with one canopy kind have that fault.

Seen, four seeds, ragged and skirts side by side: the skirts are full
cones, the ragged ones broken, bare-trunked low, one leaning wide on a
single long tier, each different.

---

## Fronds: the cheat made of separate parts

Shown: screenshots of painted conifer forests from games of 2004, 2008 and
2022, as a bar to beat at least the oldest. Then: never mind colour yet,
structure only, colours the same.

Read as geometry, what those have and ours lacked:

- every tier is many separate drooping fronds, each a long narrow strip,
  so the outline is serrated at every scale and there is sky between;
- the leaf texture has a DIRECTION: needles run along the frond in two
  ranks off its middle. Ours was random needle noise, which reads as fur;
- (light along each frond, colour per tree, and a warm straight trunk:
  noted, left for when colour is worked on.)

Done, in the skirt cheat:

- `skirts.fronds`, `skirts.frond`: a tier is that many fronds, each a strip
  that many times as wide as long, drooping, curling a little sideways,
  twisted, edges hanging lower than the middle, widest a third of the way
  out;
- `sheet.comb`: leaves set along one axis of the sheet, each half pointing
  its own way off the middle;
- `align` on a piece: the sheet is laid square to it with its middle on the
  piece's middle, so the comb's rib runs down the frond.

Also put in and not used yet: `tone.alt`, `tone.vary`, `tone.tip` (each
tree moved toward another colour; lighter tips) and `bark=` in the bench's
query. All off.

`fronds` is the cut. Four seeds on the slim mast. First setting: the
structure is right at once (combed fronds, ragged at every scale, sky
through), but wispy at tree distance with the leader bare above. Second,
adopted: nineteen tiers of about ten fronds, each a quarter as wide as
long, and the top tiers not thinned away. Stretch of the sheet on a frond
1.15, worst tenth 1.36.

Still short of the bar, as structure: the fronds are all one length within
a tier, so each tier is a clean umbrella; the trunk shows only at the foot;
there is no tree here old enough to have lost a limb.

**Too dainty.** Said of the fronds: dainty beside the references. True: each
of theirs is a big broad card, a third to half as wide as long, with
leaflets large enough to count from a distance.

Fewer and bigger: eleven tiers of about seven fronds, each frond nearly half
as wide as it is long, laid in two layers (`frondLayers`) so it has
thickness, and the leaflets on the sheet about twice the size.

First go overshot: the leaflets came out broad and round, and the trees read
as leafy, with the rib-and-ranks lost (`fronds-round-leaflets-rejected.png`).
Leaflets made long, narrow and pointed again at their larger size: chunky
and still combed. Adopted.

Left: the topmost tier floats as a small tuft on a bare stretch of leader.

**Four more things, from asset sheets of single painted conifers.** Shown
without comment; read as geometry against ours:

1. no tiers: fronds leave the trunk at every height a few at a time, at
   scattered angles. Ours were rings, each an umbrella;
2. lengths vary a lot: some fronds reach well past the outline, others are
   stubs;
3. a frond is narrow at the trunk and widest toward its end, a drooping fan.
   Ours were widest near the trunk;
4. the trunk is a plain tapered column, bare for its lowest quarter or so,
   a thin spike of leader above. Ours still had a small fountain of roots.

Done: `skirts.reachVar` (fronds from 1/(1+v) to 1+v of the reach),
`skirts.flare` (above 1, widest out toward the end), and a frond count per
tier allowed under four, so forty "tiers" of two or three fronds each is a
scatter and not a stack. `mast` trunk: foot a little broader, roots a
twentieth as long.

First go (`fronds-scattered-wide.png`): the tiers are gone and the outline
is ragged, but the crown is wider than tall and sits low. Second, adopted:
narrower and drooping more. Four seeds: narrow, irregular cones of
scattered fan-ended fronds.

Not right: the foot. With roots that short the trunk ends in a blocky stump
with a few thin spikes; the references' trunks just flare a little into the
ground. That is the wood's way of making a foot, and has not been touched.

**Told to be harder on myself.** Fair: the last entry called the cones
"much closer" to the references when only the outline was. Against them,
plainly:

- each frond was a flat paddle. Theirs are a rib carrying many smaller
  drooping sprays, which is where the feathered edge and the depth come
  from. Edge-on ours read as planks;
- the leaflets were fat flat dabs. Theirs are fine needle strokes;
- few big fronds and an empty middle, where theirs are many, dense at the
  trunk and thinning outward;
- the trunk wrong at both ends: a pale blocky stump on stilts below, a fat
  pole through the crown above;
- the bare lower trunk hidden by the lowest fronds drooping to the ground.

Done: a frond is now a rib (`skirts.sprays` side sprays, each its own
smaller drooping frond, `sprayLen`, the rib narrower by `ribShare`); finer
needles on the sheet; foliage starts higher and droops less.

First render (`fronds-sprays-sparse-fat-trunk.png`): edges feathered, which
is the one thing that came right. Otherwise worse: the crown went thin and
see-through, and the trunk, made broader in the last entry, was a seventh of
the tree's height across at the foot (theirs about a twentieth) and became
the subject. Second: trunk half as wide, nearly twice the fronds. Adopted.

Still wrong, as structure:

- the four trees are one shape at four sizes. Same proportions, same
  density, same droop. The references vary in width and fullness tree to
  tree; ours vary only in where single fronds stick out;
- the leader shows as a pale pole through the upper crown;
- 1,340 pieces and 169,000 vertices a tree. A painted tree of that kind is
  a few hundred cards. This is the expensive way to get the look.
- the crown has no dark core and no lit outside. That is partly value,
  which is not being touched, but partly structure: the inner fronds are
  as open and as far out as the outer.

**Another reference: a single stylised conifer**, and it argues against the
last entry. Its character comes from FEW big pieces: about ten clear tiers
of broad flat drooping fronds with the trunk showing between every tier,
each frond with a sawtooth edge and a ragged tip, and a thick trunk that
carries the tree, on a solid flared foot. A few dozen cards.

`tiered`, a cut: ten tiers of about five fronds, each half as wide as long,
edges cut into teeth (`skirts.saw`, `sawN`). 39 pieces and 6,825 vertices a
tree, against 1,365 and 172,000 for `fronds`.

The structure was right on the first render. The texture was not: worst
tenth of each frond stretched 4.9 times, streaked in the close-up
(`tiered-close-streaked-before.png`). The teeth make the patch's columns
zig-zag, and the sheet followed them. My first fix (lay it by length along
the frond's middle) left 4.5: it was the other direction, since teeth
alternate sides and each row was centred on its own middle and not on the
rib. Measured from the rib, it is 1.38 to 1.45 on four seeds, the same as
any other frond. The same laying is used by `fronds` and did not change it.

Trunk: `foot` 0.11 with a little `flare` in the wood. On two seeds a solid
flared foot, as the reference; on two a stump on stilts, as before. Not
solved; the wood decides it.

Also wrong: the top two or three tiers are scraps, a few small fronds on a
long bare leader; the reference keeps a full small tier near the top.

**Not shaggy.** Said: the textures are bad and the frond shapes too; they
need to look shaggy, as in the examples. In those, a frond is clumps of long
thin drooping needles and its edge dissolves into tufts. Ours were short
crisp leaflets in ranks, cut into clean teeth.

- `sheet.tuft`, `fan`: each place on the sheet a clump of long needles
  fanned out, not one leaf. First try: the needles were too wide and too
  many per clump, and fused into solid flat wedges, like cut paper or
  feathers (`tiered-wedges-close-before.png`), one flat tone.
- `sheet.bend`, `root`: needles thinner, fewer to a clump with a wider fan
  so there are gaps, each curved a little and shaded from dark at its root
  to light at its tip (value within the sheet; colour untouched). Now they
  read as needles.
- Found on the way: a clump's needles were drawn afresh for each copy across
  the sheet's edges, so the copies differed and the sheet did not tile.
  Chosen once now.
- Frond edges: teeth of uneven depth, edges hanging further
  (`skirts.hang`), and the rim dissolved over more than twice the width.
- A brace too many in the sheet code broke a render; caught by the syntax
  check, not the picture.

Still wrong: the needles are straight and stiff and cross one another, so
a frond reads as straw or cross-hatching where the references read as soft
drooping clumps; each frond is still plainly a flat plane with a dark lower
edge; and two of four trunks still stand on stilts.

---

## Painted branches on cards

Said: mucking about at far too tiny increments to be useful.

True, and the reason is the thing being tuned. A frond was a geometric strip
with a tiling needle sheet laid over it, and every round adjusted needle
size, tooth depth, edge droop. No setting of that makes a frond look like
the references' fronds, because their look is in the PAINTING: each card
wears a picture of a whole branch, rib, branchlets, needle clumps, a dark
core and a ragged outline, on very plain geometry.

So that, in one step:

- `leafsheet.js`, `sprays()`: eight whole branch sprays painted into one
  texture, each in a cell twice as tall as wide. A rib; fourteen to eighteen
  branchlets alternating off it, longest at the base, curving back toward
  the tip; second-order twigs off each; needles in pairs along every twig
  sweeping forward, a terminal tuft at each end. Three passes: a dark core
  offset underneath, the mid tone, light needles on the outer parts only.
  The alpha is the needles' own outline.
- `canopy.js`: `skirts.cards` makes each frond a bent card wearing one of
  the eight, from base to tip; `skirts.cross` crosses a narrower upright
  card through it, so it has a body end-on. The card's coordinates are its
  cell; it is NOT one world size, which is what a painted card is.
- `painted` is the cut: about a hundred cards a tree on the slim mast.

Three renders:

1. The sprays were skeletons, thin twigs with sparse short needles
   (`painted-first-weeping.png` is the second, but shows the shape). Cards
   and geometry worked at once.
2. Dense sprays: a tree, shaggy, reading as painted conifer for the first
   time. But each needle station radiated in all directions
   (`painted-sprays-atlas-bottlebrush.png`): tinsel, a bottle-brush. And
   every frond one long narrow feather: weeping.
3. Needles sweep forward along their twig; half the paintings wider; cards
   of two widths, the wide ones on the wide paintings; the crossed card
   narrower. Adopted.

What is still wrong:

- each spray is a lance with a dark midrib, so in the upper crown fronds
  read as large leaves, palm- or fern-like, more than as branches;
- every frond droops on the same curve;
- the top fronds splay upward round the leader like a crown of a palm;
- from near, the crowded lowest tier reads as a smooth mound;
- the old dense `fronds` cut costs 1,365 pieces for a worse result.

---

## Shingles, coarse

Said of the painted sprays: they look like palm leaves. With three more
references (two single conifers and a stand of them): the cards are not
sprays but SHINGLES. Broad, wider than long, hanging steeply down from the
trunk, no midrib, a ragged pointed lower edge, overlapping tier over tier
like scales, so a tree is layered drapery in a tight cone. And, mid-way:
the shingles are coarse, rough, bushy, shaggy; that is what makes them work.

- `leafsheet.js`, `shingles()`: sixteen square paintings, each a fan of
  fingers hanging from one point at the top, middle ones longest.
- `skirts.shingle`: a card hangs from the trunk steeply down and out
  (`steepS`), widening downward, cupped round the trunk (`cup`), wearing
  one of the sixteen with its top at the trunk.
- `shingled`, the cut: seventeen tiers of about seven, a hundred cards.

First render (`shingled-smooth-before.png`): the arrangement was right at
once (a tight layered cone, nothing like a palm) but each finger was one
smooth gradient shape: spiky and slick, the opposite of shaggy.

Second: a finger is a run of small lobed leaflets down both sides and one
at its tip, each its own value, over a dark under-layer offset beneath.
Coarse and broken at every edge. Adopted.

Measured against the references, what is still wrong:

- the dark under-layer shows between the leaflets as black cracks, so the
  surface reads as crackle or camouflage more than as leaves;
- the trunk is almost entirely hidden. The references show a third of it
  bare in a stand and some even in the single trees;
- the top two tiers float clear of the rest on a bare stretch of leader;
- one value range throughout: no lit outer tips against a dark interior at
  the scale of the whole tree, which the references have even before
  colour.

**Not snow.** Said: don't like the borders; we are not doing snow yet. The
leaflets ran from dark at the root to pale at the point, over a near-black
under-layer offset beneath them, so every shingle had a light rim and a
dark outline: frost. The under-layer now sits right beneath, only a little
darker than the leaflets, and the leaflets vary in value among themselves
and not from root to tip. Colour unchanged. In the same step: foliage
starts higher (`low` 0.34) and the topmost tiers are pulled down (`top`
0.93, less uneven), so the lower trunk shows and the top is closed.

Seen, four seeds: the frost is gone; a dense dark shaggy cone. What it
cost: the tree is now one value throughout, a flat dark shape with no lit
side and no depth, and close up the leaflets read as a mottled pattern
more than as foliage. That wants light and dark at the scale of the whole
tree (outer tips of a tier against its shadowed underside), not at the
scale of a leaflet. On two seeds the lowest shingles still reach the
ground; on one the bare leader still pokes above the top tier.

**Corrected: burnt, not frosted.** Said: it is not frosted borders but
BURNT borders; probably taken from the reference with scorched edges, which
is realistic but too early to account for. Not taken from it: an artefact
of mine, and the last entry misread it as frost and half fixed it.

Measured on one painted shingle, zoomed: every leaflet had a dark rim. Two
causes. The under-layer was drawn larger than the leaflets (and, until the
last entry, offset beneath), so it showed round each one. And the texture's
background under the cut-out was dark slate: mean colour at the cut-out
edge 60, 77, 82, which filtering blends into every edge seen from any
distance. Now the under-layer is drawn smaller than its leaflet and near its
value, filling gaps only, and the background is the leaflets' own middle
tone: edge mean 83, 103, 109. The same background fix in the spray texture.

What is left dark at a shingle's edge is single leaflets drawn dark at
random, which do not join into a rim; and the shaded undersides of tiers,
which are shading and not texture.

**A shingle is a branching twig.** Shown: one painted shingle with red lines
drawn over it (a short rib forking into limbs that run out and droop, the
middle carrying on down, each forking again) and purple lines round the
foliage (ragged lobes following those branches, with gaps between them and
points hanging from their lower edges). And two sheets of stylised dark
conifers whose foliage is exactly that: ragged clumps hanging under visible
branches.

The fan of straight fingers from one point is gone. A shingle is now grown:
a rib, two limbs leaving it nearly level and a middle one down, each
drooping as it runs and forking two or three times; the twigs drawn dark;
leaflets hung along every twig, mostly pointing down, longest toward the
twigs' ends. The under-layer stays inside the leaflets.

Three renders. First: the branching was right but squat, in the top two
fifths of each cell, and the foliage fused into blobs
(`shingled-atlas-squat-before.png`), so each card was half empty on the
tree. Second: full height, narrower bands along the twigs; but limbs ran
out of their cells and were cut off straight at the sides. Third: limbs
held in; measured, no opaque pixel on any cell's side or bottom edge.

On the tree: tiers of drooping lobed clumps, gaps and twigs showing between
them, more so with fewer tiers (`s92 sparser`, last panels). At tree
distance the branching inside a shingle is mostly lost; it shows as
ragged lobes with dark slits between, which is what it should come to.
Still a flat value throughout, and still 100 cards of one size.

**A little more play in the angles**, asked for as "only a tiny bit": a
shingle's steepness now varies by a fifth either way (was three twentieths),
it may lean a little sideways (new, about eight degrees either way), and its
turn about its own length is half as much again. One extra draw per shingle,
so every tree's layout below this point is re-rolled as well; the
difference between this sheet and the last is not all the angles.

## Pines: fuller top, and a mast that sways (tube cheat)

Asked: more at the top, and the trunk more gnarly and twisty, "even
corkscrewing, but in a mild manner".

**Top.** The tiers now run to 0.99 of the height, and their width falls
off more slowly toward the top (`point` 0.78: at the top a tier is a
fifth of the bottom's width, not a twentieth). Every tier carries the same
number of fronds (`thin` 0). The crown is now foliage to the tip, not a
bare leader with a little cap.

**Trunk, first try: wind the leader.** New sprout setting `helix`: the
leader is pushed sideways, the push turning round it `helixF` times per
unit of height. Predicted a gentle corkscrew. The line did corkscrew, but
the stem grown on it frayed into ribbons with holes, and the top broke into
loose bits, at every twist tried (2.5, 1.7, 1.3) and with fewer, fatter
strands (6–7) as well (`mast-frayed-before.png`). Why: at a foot of 0.065
each of 18 strands is about 0.013 across, one cell of the mesh (0.011), and
winding them pulls them apart below what the mesh can hold.

**Trunk, second try: the cheat.** For `habit=mast` the grown bundle is now
read for its line only (the middle of the trunk's strands, height by height,
following the leader and not the limbs, carried down to the ground) and the
stem is drawn as one tapering tube round it: three ridges turning 1.5 times
up the height, standing proud toward the foot as buttresses; a little
swelling and thinning along the length; a few small knots; a flared foot;
a sharp tip. Limbs are dropped; the skirts hide where they would be. Put in
by hand, so a cheat, like the skirts, and used only by the pines (`tube` 0
elsewhere). The skirts still follow the grown strands, which share the
tube's line.

What came out (`mast-tube.png`, `mast-tube-near.png`): one unbroken stem
on every seed, an S-sway of about a trunk's width either way, toes at the
foot. Stronger setting (`helix=3&t_spin=2.2`, `mast-tube-stronger.png`)
leans the whole tree and on one seed swings the trunk out of the skirts.

What broke on the way: the tube was empty at first (a smooth-union of the
knots had its two terms swapped, so the farthest knot won everywhere); then
the foot was a flat-topped puck, because the line started above the ground
and the flared end capped off as a ball; then the tip was a blunt stub.
All three fixed.

Not good enough yet: the ridges barely read. At this thickness they are
one or two mesh cells deep, and show as faint banding, not as wood
twisting. So the stem reads as smooth and swaying rather than gnarly. The
knots at first read as round cysts; now smaller and kept off the foot. The
trunk colour is the old pale clay, unchanged.

`trees.js`: the helix's phase is drawn only when `helix` is set, so no
other tree's random stream moves.

## Pines: thinner trunk, more foliage

Asked: "too much girth and not enough foliage."

Trunk foot 0.11 → 0.07, its flare at the ground halved (0.8 → 0.5).
Foliage: each shingle is one card, so more foliage is more cards. Tiers
17 → 27, shingles per tier 7 → 13, tier width 0.30 → 0.35 of the height:
about three times the cards. A middle setting (22 tiers, 10 per tier) was
rendered beside it (`mast-more-foliage.png`: bare, before, middle, full,
then the full setting on three more seeds).

What came out: a full cone with ragged, drooping edges; trunk visible only
below the lowest tier. The sway of the trunk now shows mostly as a lean
of the whole cone, the stem itself hidden. Edges still break up; the body
risks reading as one dense mass, with gaps between tiers now few. Flat
value throughout, as before.

## Pines: shingle size and density as two settings

Asked: the last round raised the count but not the size of the shingles;
better if one could set the balance.

Until now a shingle was as long as its tier reached, and density came
only from `n` tiers × `fronds` per tier, so size and count could not be
traded. Two settings now, on the skirts, with shingles:

- `grain`: how long a shingle is, a share of the tree's height (about
  half that by the top), and never so long it would hang to the ground.
- `cover`: how many shingles deep the cone lies.

Counts follow from them: tiers are walked up from the lowest, each a
shingle's hang over `cover` above the last; each tier gets as many as fill
its ring `cover` times. A shingle longer than its tier's reach hangs
steeper, so the outline keeps its width. `grain` 0 is the old way.

Predicted: at fixed cover, bigger grain gives fewer, larger shingles at
about the same fullness. First grid (`grain-cover-first.png`): the
direction held, but my cover scale was far too low (2.5 still sparse;
the tree before was about 18 deep by the same count), and long shingles
on the lowest tier hung to the ground. Capped the hang; second grid at
cover 5–12 (`grain-cover.png`).

What surprised: grain's range came out compressed. The ground cap limits
the lowest tiers and the length halves toward the top, so the median
shingle only goes from 0.31 (grain 0.35) to 0.50 (grain 0.8) half-width.
To get much larger shingles low down, the crown would have to start
higher or widen at its foot.

Now `shingled` is grain 0.6, cover 5: 124 shingles where there were 357,
in about eleven tiers, the median shingle 0.43 half-width against 0.31
(`grain-cover-seeds.png`). Fuller-looking silhouettes in larger, clearly
separate ragged tiers, with gaps showing the trunk near the top. The
`cover` number is a model's count, not measured overlap: read the
pictures, not it.

## Pines: shingles lie unevenly (`clump`)

Asked: "Foliage is too homogenously distributed."

New skirts setting `clump` (with `grain`; nought is the even spread of
the last entry). Predicted: swellings and hollows on the cone, uneven
gaps between tiers, shingles gathered round each ring.

First version (`clump-first.png`): eight broad blobs over height and
the way round, half raising the vigour there and half lowering it (fewer,
shorter shingles in a hollow); the steps between tiers drawn uneven; each
tier's shingles pulled toward two or three places on its ring. At strong
settings the outline went lopsided, but the cone still read as evenly
peppered. Why: a gap in one ring is filled from the front by the shingles
of the far side and the sides. Gaps in a ring don't show; gaps through
the whole tree do.

Second version (`clump-range.png`, 1.2 and 1.8 on four seeds): each
tier now also draws its own strength (from about a third to twice; more
and longer shingles, or fewer and shorter), and hollows empty harder.
Trees now differ from each other and within themselves: a heavy low skirt
under a thin upper crown, a bare stretch of trunk between tiers, one side
hollowed to the trunk. What broke: a strong low tier escaped the ground
cap (the length was scaled after it) and sat on the ground as a solid
cone; the cap is now applied last.

Default `shingled`: clump 1.3 (`clump-seeds.png`, six seeds against the
even version). Still in places a continuous surface of shingles (s92,
s5), and the flat value throughout makes any mass read as one. The
blobs are put in, like the rest of the skirts.

## Pines: no giant shingles (`longest`)

Asked: "The very large flutes look terrible."

Measured first: with grain 0.6 and clump 1.3, shingle half-widths ran
middle 0.28–0.37, ninetieth part ~0.48, largest 0.58–0.67 (before
`grain`: 0.20 / 0.31 / 0.41). Each shingle's painting grows with it, so
the largest wore leaflets twice the size of the rest: the same-leaves
rule broken by size alone.

New skirts setting `longest` (0.42 of the tree's height): a ceiling on a
shingle's length, applied before the counts, so a tier whose shingles
would have been longer gets more of the capped size instead. Tier
strength and swellings now stretch a shingle far less (tier strength to
the 0.2 power, was 0.4; swellings 0.15, was 0.35); they work by count.

Now (`longest-seeds.png`, `longest-s92.png`): largest 0.39–0.43,
ninetieth 0.35–0.41, middle 0.27–0.33, the middle about as before. The
big drooping sheets at the lowest tiers are gone; tiers read as separate
masses with the same leaflets throughout.

Still there: where a card is seen nearly edge-on it smears into long thin
streaks, most visible at the tier edges and along the leader at the top.

## Pines: shingles of many builds, ruffled

Asked: the shingles themselves are too smooth and repetitive.

Looked at the painting flat first (`shingle-atlas-before.png`): all 16
cells were one recipe: three limbs in the same A-shaped spread, nearly
symmetric, the same size, one leaflet size, an even mottle. On the tree,
each card a smooth curved shell, always the same way round.

Painting: 25 cells (5×5), each drawing its own build: two to five limbs
and how far they splay, one side up to 40% longer than the other, droop
from half to nearly twice as much as before, forking two or three deep,
leaflets from three quarters to one and a third the size and from a
quarter to two fifths as wide as long, between 5% and 35% of them left
out, and each limb its own value (±7) so its lobes read as a tuft apart.
Every cell is fitted into its square from the top, leaflets included:
measured, no opaque pixel on any cell's sides or foot
(`shingle-atlas-varied.png`).

Cards: mirrored at random (so fifty faces), ruffled across their width in
one to two and a half waves, deepening toward the foot (5–12% of the
length), and hanging lower on one side by up to 14%.

What broke: the varied cells carry less painting. Measured, 16% of the
atlas painted against 26% before, and the trees came out visibly thinner.
`cover` raised from 5 to 7.5 to give the fullness back
(`shingle-varied-seeds.png`, before/now pairs; `shingle-varied-near.png`).

Near, the shingles now read as separate ragged hanging lobes of
different shapes. Still there: cards seen nearly edge-on smear into long
thin streaks, worst at the top along the leader.

## Pines: a pass by eye

Asked: "use your taste." What looked worst, in order, and what was done:

**Streaks at the top.** A top shingle was long for how little it reaches,
so it hung nearly plumb and was seen edge-on. Shingle length now falls to
a quarter by the top (was 45%), steepness is held to 66° (was 77°), and a
shingle may be turned about its own length by up to 30° either way (was
11°), cupped a little more (0.4).

**One value everywhere.** `grade`: a shingle runs from 0.58 at its root to
1.14 at its tip. The root is what the tier above covers; the tip hangs
into the open. Value only, the hue untouched. Tiers now read light over
dark, each with a lit hanging edge.

**Bald tops.** The top fifth of the crown is never thinned or hollowed.
`bud`: five short shingles held steeply against the leader close the tip.

Those showed two more faults. The crown left the stem near the top (the
skirts followed the middle of all strands, limbs included; the tube
follows the leader): the tube's line is now kept on the tree and the
skirts hang on it. And each painted shingle began with a bare stem,
which at the top showed as a broom of dark lines: the stem is no longer
painted. The tube's tip, thinner than the mesh could hold, had broken
into specks: its least radius is now 0.012.

**Bone-white stem.** Under dark needles the pale clay read as bone. Two
barks tried (`taste-bark.png`): a warm dark brown and a cool dark grey.
The brown is kept, as the pines' default only (`habit=mast`; `bark=` in
the query still overrides). This is a colour change, the first here; the
needles' colour is as it was.

`taste-pass.png`, `taste-pass-near.png`: before and now.

Still not right: the stem's ridges remain faint; where a hollow opens, the
shaded roots of the shingles behind show as dark hatching; and the lower
hem of the lowest tier is fairly even from tree to tree.

**After the pass:** the thickened tip stood out of the crown as a blunt
stub (`taste-pass-near.png`, middle and right). The bud is now seated on
the very tip of the stem's line, not at the crown's top height
(`taste-pass-final.png`, four seeds and two tops). A short stub still
shows on some. In sunlight the bark comes out lighter and pinker than the
colour it was given.

## Pines: limbs (the tree was a coat on a pole)

Asked: "Still feels dead to me", and: "it's not in the colour it's in the
structure."

Read of it: every shingle hung straight off the stem at one steep pitch,
foot to tip. No part of the tree reached anywhere, and there was no wood
but the pole.

**Try 1: bend the shingles.** `pitch`: a shingle leaves the stem below
level at the foot of the crown and above level at its top, and turns
toward level along its length (`sweep`), its sides drooping from its
spine. Predicted a spiky crown and a jagged outline. Got a bottle-brush
(`limbs-try1-brush.png`): about 1,300 cards in 46 tiers, because a level
card takes up little height and the tiers were spaced by that. Re-spaced
to whorls (`limbs-try2-bent-cards.png`): fans of streaks, a black top
where upward cards show their undersides, a lumpy outline. A card reads
only when it hangs facing out. Laid level it is edge-on; reaching up it
is seen from beneath. Retracted: the shingle is not what should bend.

**Try 2: limbs, and shingles hung from them.** With `pitch`, a tier is now
a whorl of limbs (`limbs`, about seven): thin dark wood leaving the stem
at the tier's pitch (0.7 below level at the foot of the crown, 0.6 above
at its top) and turning toward level by its tip, so the low ones sag
and lift at their ends and the high ones reach up and arch over. Shingles
hang from the limb, down and outward, alternately to either side
(`every` 0.045 of the height apart) and one off its tip, all much of a
size. Limbs are longer to one side of the tree (`flag` 0.2), leave at
slightly different heights within a whorl, and stop at 0.88 of the height;
above that the stem's tip carries a few hanging shingles and makes the
point. First render far too bare (`limbs-try3-bare.png`, ~100 shingles,
washing on a line); then more and larger shingles per limb.

What came out (`limbs-seeds.png`, six seeds against the last version;
`limbs-near.png`): 220–530 shingles on 8–13 whorls. The stem's sway
shows; the limbs carry the gesture; foliage lies at many depths, with
gaps one sees wood through; the outline is a ragged cone of limb tips and
hanging ends, different on every seed.

Not right yet: near, a full whorl reads as a rake of parallel rods, all
one thickness and nearly straight; limbs come out a lighter, more orange
brown than the stem; some crowns are still flat-shouldered under the tip;
shingle size is back down (middle half-width ~0.25) because a hanger is
sized to its limb.

The limbs and their pitch are put in, like everything in the skirts.

### 028 — pines: no limbs; the bough is the shingle

**The limbs of the entry above are retracted.** Lennart: "Pines don't
have limbs, at least not limbs that aren't already considered flutes.
The corsican pine and similar do have trunks that split and fork and
such but the pines with a single trunk shouldn't have limbs." A single
stem carries its foliage directly. Wood that leaves the stem, with
foliage hung from it, is a second kind of part, and the tree then has
three kinds (stem, limb, foliage) where it should have two. Forking
belongs to the stem itself and to another kind of pine, not tried here.

**Predicted:** with the wood taken out and the same arcs kept, each arc
would read as one long fringed mass leaving the stem, if its shingles
overlap along it from the stem outward; the pitch-by-height and the sweep
would then show as the lie of the foliage itself.

**What changed.** `wood` is off (the tube is emitted only if a colour is
given for it); `limbs` is now `boughs`. A bough is an arc that is not
drawn. Shingles are set along it from 0.1 of its length, `every` 0.03 of
the height apart, so each overlaps the next; every third one and the last
lie forward along the arc, the others fall to either side. Pitch runs
from 0.7 below level at the foot of the crown to 0.2 below at the top
(was 0.6 above: the top boughs rose past the tip and cut a notch into
it). The stem's tip carries seven hanging shingles, each at least 0.21 of
the height long.

**What came out** (`boughs-seeds-a.png`, `boughs-seeds-b.png`: the limbed
version beside six seeds; `boughs-near.png`): 280–620 shingles in 8–13
tiers, middle half-width 0.21–0.24. Each tier reads as a few broad
fringed masses that leave the stem sagging and lift at their ends. No
wood shows but the stem. The outline is a ragged cone, wider and fuller
low, different on each seed; where a tier is weak the stem's sway shows
through bare (seeds 12, 5, 97).

**Surprised:** taking the wood out lost nothing of the gesture. The rods
were carrying none of it; the overlap of the shingles along the arc was.

**Broke, and fixed:** a thin dark line ran from the foot of seed 92 to
the edge of the frame. It was not the tree: no piece reached there. The
floor is a disc of 64 wedges, and at double resolution the software
renderer left a hairline open along one spoke that passes the camera, so
the dark behind showed through. A second disc lies under the first with
its spokes between the first one's. A guard was also added so that a
bough sagged nearly to the ground carries no shingle there; it was added
while looking for the line and did not cause or cure it.

**Not right yet:** the tip is a bare spike of stem with a few shingles
hung close against it, a narrower and stiffer thing than the tiers below;
on seeds 12 and 5 a weak tier leaves the crown as two separate masses on
a bare stem, which is more gap than was meant; at the rims of the upper
tiers some shingles are seen edge-on as pale streaks; shingle size is
still below what the earlier ring-hung version carried; the stem's ridges
stay faint.

### 028 — pines: balance

Lennart, of the boughs above: "it's the right direction but balance wise
this is still garbage." Read against the sheets, what was out of balance:
the crown broke into two or three separate masses on a bare stem; the
stem stayed thick up inside the crown; the tip was a bare spike; a few
boughs reached far beyond their tier and left shingles hanging alone in
the air; and the crown was nearly as wide as tall.

**Predicted:** a single ragged cone on every seed, the stem seen at the
foot and in glimpses, if the unevenness thins tiers instead of removing
them and nothing reaches far past its tier.

**What changed.**
- `clump` 1.0 → 0.55. A tier's strength now runs 0.6–1.9 of the usual
  (was 0.3–2.2), and no less than 0.9 in the lowest fifth of the crown. A
  hollow drops a bough with a chance of at most 0.75 (was 0.98), and a
  quarter of that at the crown's foot.
- No bough longer than 1.25 of its tier's length; `flag` 0.2 → 0.12,
  `reachVar` 0.25 → 0.15.
- `wide` 0.35 → 0.29; crown from 0.33 to 0.92 of the height (was 0.34 to
  0.88).
- The tip: thirteen hanging shingles in two rings, shorter ones meeting
  just over the stem's end and longer ones a little below (was seven in
  one ring, from which the stem stood out bare).
- Shingles: `least` 0.3 of the height long at the foot of the crown,
  three quarters of that at its top; `every` 0.048; the ones lying forward
  along a bough droop at least 0.7 below level (was 0.45, seen edge-on as
  pale streaks).
- The stem: `t_slim`, the power of its taper, 1.3 for `mast` (was 0.9),
  so it is about a fifth thinner at mid height and under half as thick
  near the top.

**What came out** (`balance-a.png`, `balance-b.png`: seeds 91 and 12 as
they were, beside six seeds now): 240–410 shingles in 12–16 tiers, middle
half-width 0.23–0.25. Every seed is one cone, about two thirds as wide as
tall, widest at its foot, ending in a pointed tuft. The stem shows below
the crown and in places through it.

**Not right yet:** on seeds 33 and 5 the stem shows through one long gap
running half the crown's height, more than a glimpse; on seed 12 the
lowest tier stands out wider than the cone above it, as a separate
skirt; shingle size is unchanged in effect (the larger `least` was offset
by fewer, shorter boughs); shingles on the far side, seen from within
through the lower gaps, are much darker than the rest and read as loose
dark pieces at the rim.

### 028 — the backdrop hid the pines

Lennart: "I think the environment prevents you from accurately reading
the pines. It's a teal background and the trees themselves are also
teal." True, and it had been so for every pine sheet so far: a dark teal
sky over a teal floor, behind teal foliage. Outline, gaps and far-side
shingles could not be told from what stood behind them.

The bench now stands on pale warm paper (`sky=`, `floor=` to change it).
The foliage's colour is untouched.

**The entry above read wrongly.** "Every seed is one cone" does not hold
on paper (`paper-before-a.png`, `paper-before-b.png`, the same recipe):
seed 12 has a waist and a separate wide skirt under it; seed 33 has a
bite out of one side from a third to two thirds of its height, the stem
bare in it; the outlines are fringes of thin blades, which are shingles
lying along their boughs seen edge-on; and inside the outline the tiers
do not read, the crown is one even mass.

**Changed, now that it can be seen:**
- every shingle hangs steeply (at least 0.95 below level), those lying
  along the bough too;
- hollows are about half as tall, so one takes a bite from a tier or
  two; a tier's strength is no less than 0.75 of the usual;
- fewer and fuller tiers: `cover` 2.2 → 1.8, `boughs` 6 → 7, and a tier's
  boughs leave the stem within 0.045 of the height of each other (was
  0.07).

**What came out** (`paper-after-a.png`, `paper-after-b.png`): 290–390
shingles in 10–13 tiers. The tiers read as layers of hanging drapes, each
lapping the one below, with shadow between. The outline is scalloped by
the hanging ends, not bladed.

**Not right yet:** seed 97 has one tier missing at a third of its height
and reads as two crowns, one on the other; seed 91 has a mass standing
out sideways at the foot of the crown and a blunt, wide top with no tip
to it; seed 12 has a lobe at the lower right; the hang is now so even
that every tree droops alike, and the lift at the ends of the low boughs
no longer shows.

### 028 — pines: needles, and boughs that lie

Lennart: "Well. Make them look like pines then." On paper the trees of
the entry above were cones hung with drapes of lobed leaflets. Two things
kept them from reading as conifers, neither of them balance: what was
painted on a shingle, and that every shingle hung like a curtain.

**Predicted:** sprays of bristling shoots, laid along boughs that leave
the stem a little below level, would read as needled tiers with dark
undersides; and laid flat they would again show edge-on at the outline
unless each is crossed.

**What changed.**
- The painting (`sheet.cards.needles`): the leaflets are gone. A shingle
  is a spray: one leading shoot from the root, or two forking, with side
  shoots leaving left and right in turn, longer near the root, some
  carrying side shoots of their own. Every shoot is a dark body with short
  stiff slivers out of both sides leaning toward its end, a darker set
  under a lighter, and a fan of them off its tip. The spray is drawn up to
  fill its cell.
- `drape` 0.3: the least a shingle hangs below level (was 0.95), rising
  with the square of height to 1.0 at the top of the tree, so the lower
  two thirds are layers and the top is a point.
- `crossed`: a shingle lying along its bough is two, rolled 0.5–0.8
  either way about its own length, so from the side it is not an edge.
- Boughs leave the stem 0.55 below level at the foot of the crown (was
  0.7) and 0.15 above at its top; `wide` 0.29 → 0.23.

**Tries** (`needles-try1.png`): the first sprays kept the hanging-limb
skeleton and came out as pairs of legs; the top of seed 91 was a flat
head, level shingles 0.22 of the height long on boughs meant to be a
tenth of it. (`needles-try2-solid.png`): true sprays, drawn up to fill
the cell, three orders deep: half of them solid pads of fur, the trees
mounds as wide as tall with no air in them.

**What came out** (`needles-a.png`, `needles-b.png`, six seeds;
`needles-near.png`; `needles-sprays.png`, the 25 paintings): 430–620
shingles in 12–16 tiers. Tiers of sprays lie outward and down, lit above
and dark beneath, each lapping the next; the edge everywhere is needle
points; the top third narrows to a point.

**Surprised:** how much of "pine" was the painting. The same boughs
with leaflets on them were never going to read, however they were
balanced.

**Not right yet:** the crowns are too full: almost no sky or stem shows
through them (the stem on seed 92 only), and they are still about four
fifths as wide as tall; seeds 91 and 33 end in a blunt dome with a small
crown of spikes on it, not a leader; low tiers on seeds 92 and 33 stand
out as single long shelves to one side; near, the top third is a pelt of
overlapping sprays with no boughs to be told apart; the stem's tip shows
bare between the topmost shingles.

### 028 — pines: few pieces (`aprons`)

Lennart, of the needled boughs above: "What works with WoW is that they
consolidate the flutes into simpler but still vibrant meshes. You're not
doing that, you're relying on quantity of branches to get it done." True:
430–620 small cards, and every fault so far had been answered with more
of them.

**Predicted:** a tier made of two to four broad surfaces would read as
boughs if the liveliness that was in the count went into two other
places: what is painted on the surface, and the line of its rim.

**What it is** (cut `aprons`; `shingled` is kept as it was).
- An apron is one surface that leaves the stem along a third or so of
  the way round, runs out and down (`sag`: 0.9 below level at the foot of
  the crown, 0.75 at its middle, 1.1 at its top), lifts a little toward
  its rim (`lift`), and is longest at its middle, drawing back to nothing
  at its two ends, so all of its free edge is rim and none is a straight
  cut. Its rim runs in and out and up and down in a few slow waves.
- Under each, turned part of the way to its neighbour, a shorter, steeper,
  darker one (`under`), so a tier has a body.
- The tip is three narrow aprons from a point just over the stem's end
  and two longer beneath them.
- It wears a strip (`sheet.cards.kind: 'fringe'`): one painting twice as
  wide as tall that meets itself at its sides, needle sprays in three
  ranks, the hindmost darkest, their ends at different depths. It is laid
  on by distance in from the rim and distance round it, both in the
  world's units (`strip`), so needles are one size on a long apron and a
  short one, and the painting's ragged lower edge is the apron's edge.

**Try 1** (`aprons-try1-plates.png`): 25–29 pieces. Already tiers of
boughs, but level plates seen edge-on, far apart on a bare stem, under a
closed cone for a tip that read as a paper hat.

**What came out** (`aprons-a.png`, `aprons-b.png`, six seeds;
`aprons-near.png`; `aprons-fringe.png`, the painting): 45–75 pieces in
9–11 tiers, where the needled boughs took 430–620. Tall narrow spires,
about half as wide as tall; tiers lap each other with dark between; the
outline is hanging points; the stem shows at the foot and here and there
through the crown; the tip is a point.

**Surprised:** the first three-piece tiers, wrong as they were, read as
boughs at once, which no number of cards had done.

**Not right yet:** where an apron is seen edge-on at the outline it is a
straight dark sliver (seeds 91, 12); near the stem the painting is drawn
together to a point and reads as smooth streaks, not needles; a few pale
flat patches with a straight side show at the ends of low aprons (seeds
33, 92); every apron is the same kind of lobe, so tiers differ in size
and turn but not in character; the stem's tip still shows between the
topmost three.

### 028 — pines: thick boughs

Lennart: "I think part of the problem is that the flutes are flat
sheets, but in reality the pine branches are quite thick."

**Predicted:** an apron given a body (a lit top, a dark underside, and
layers between, all wearing the fringe) would read as a heavy bough in
face view, and seen side-on at the outline as a wedge, not a sliver.

**What changed** (`thick`, `layers`; cut `aprons`). Each apron is
`layers` copies of its surface, each set in along the inward normal of
its arc (in and down off it, so the underside stays under even where the
apron hangs steep), the deepest by `thick` of the height. Thickest at
the middle of its length and width, thinner toward the stem, its ends
and its rim. Each deeper layer is a little shorter, darker (to 0.62 of
the top), and lit as an underside. The tip's lobes stay single: set in,
they passed through the stem and stood up as a hollow cylinder, an open
hat on the tree (seen on the first try, fixed).

**Try 1** (`thick-try1-a.png`): `thick` 0.075, three layers. The tiers
had a dark underside in face view, but side-on at the outline they were
still thin wedges: 0.075 of the height is thin next to a bough a third
of it long.

**What came out** (`thick-a.png`, `thick-b.png`, flat beside six seeds;
`thick-near.png`): `thick` 0.13, four layers, 90–130 pieces. Each tier is
a heavy drooping mass, lit on its upper face and dark under its lip; the
outline is rounder and heavier; side-on slivers are mostly gone.

**Not right yet:** in places a front apron reads as one smooth curtain
from its tier nearly to the ground (seed 91), its painting drawn into
long streaks near the stem; the crowns have lost most of their air: the
stem shows only at the foot; a few dark wedges remain at the outline
(seeds 12, 5, left side); with the extra layers the cone is wider again.

### 028 — one flute, alone: a folded wedge

Lennart: "Design a 3D flute first which should look like a folded wedge
like coarse and natural pagoda corner roof." So no tree this time: one
flute, looked at from four sides (cut `pagoda1`, `skirts.solo`;
`flute-bench.cjs` puts the camera round it).

**Predicted:** a ridge leaving the stem, two roof planes falling from it
to eaves that close to a point at its end, and a lining under them,
would read as a body from every side, where the aprons read as sheets
seen edge-on.

**What it is** (`flute` in skirts; settings `skirts.fl`).
- A ridge leaves the stem along its heading, runs down nearly straight
  (`sag` 0.35 of its length by its end), and over its last 45% flicks up
  (`up`), as a roof's corner does.
- Two planes fall from it, one each side, at a slope (`fold` 1.1), dished:
  steep off the ridge, flatter toward the eave. Each eave is `wide` 0.3 of
  the length out at the stem and closes to the tip, so from above it is a
  wedge; near the tip the eaves curl up too (`curl`).
- A lining under the planes, darker (0.6) and lit as an underside
  (`lin`), so from below it is a dark hollow.
- Coarse (`coarse`, `scallop`): the ridge wanders, one side is wider than
  the other, the eaves are cut back in a few broad bays.
- Each plane wears the fringe painted by distance in from its eave
  (`paint`, a new `eave` way of laying it), so the eave is ragged needles.
  The painting's upper half is now filled (`sheet.cards.solid`) and
  covered in a mat of needles all lying toward the rim, so a plane is
  closed near its ridge but not a flat panel.

**Tries:** the first was a broad flat triangle; near the ridge the
painting was its flat dark fill, a smooth grey panel. The second was
narrower and steeper, but the ridge sagged in its middle: from the side a
hammock, not a roof, and its last third pinched to a hair.

**What came out** (`flute-views.png`: seed 92 from the side, from beyond
its tip, from above, from below; `flute-range.png`: three seeds side-on
and from above): from the side a thick root running down from the stem
and turning up to a point; from beyond the tip a pitched fold with ragged
eaves; from below a dark hollow.

**Not right yet:** on seeds 91 and 12 the eave dips to a V in the
middle, so side-on it still half-reads as a hammock; the lining shows
below the near eave as a flat dark triangle (seed 91); the tip is a
single fine point, where the corner of a coarse roof would be blunter;
it has not yet been put on a tree, many to a tier, which is where it has
to work.

## 028 — the eave made of corners, and a hand per tree

**Asked:** ragged borders that stay jagged. Noise along the rim makes it
blurry and soft, not jagged. The jaggedness has to come from how the
folds are built, so the edges they make between them give each tree its
own look.

**Prediction:** if each stretch of eave is its own small fold (a tooth
that comes to a point and is cut back to a notch before the next one
starts), the outline will be a sawtooth of hard corners whatever the
painting does. If each tree draws one set of numbers for its teeth and
every flute uses it, two trees will differ in kind (few deep teeth
against many shallow ones) and not only by chance.

**What changed** (`canopy.js`, cut `pagoda1`, `fl.teeth` > 0):
- A per-tree `HAND`, drawn once from the seed: how many teeth to a side
  (`teeth`), how deep the notches go (`notch`), how far a tooth's crease
  leans back toward the stem (`rake`), how far its point is flicked
  upward (`flick`), how much tooth sizes vary (`vary`), where on the tooth
  the point sits (`skew`), and how much each tooth is folded on its own
  crease (`pleat`). Each side of each flute lays out its teeth from it:
  sizes shrink toward the tip, notch depth follows the size of the teeth
  next to it.
- The plane is cut in toward the ridge at every notch, the cut taken
  along the raked crease so a tooth's point trails outward and back.
  Each tooth is folded down on itself (`pleat`) and its point lifted
  (`flick`), so the teeth are small roof corners and not flat
  serrations.
- The painting is now laid straight on a toothed plane (`uvAt`): along
  by length, inward by distance from that row's eave. On the first try
  it followed the zigzag grid and the needles came out marbled and
  swirled.
- The lining has no teeth. It sits inside the notches, narrowed by the
  notch depth. Toothed, it showed from below as loose dark slivers.
- The root of the flute is narrower (0.28 of full width at the stem, not
  0.6). It stood up from above as a squared flat end.

**What came out** (`flute-teeth-views.png`: seed 92 from the side, from
beyond the tip, from above, from below; `flute-teeth-range.png`: seeds
92, 91, 12, 5 from the side and from above): from above the eaves are
a run of hard points and notches. Seed 92 (about 4 teeth to a side, deep
notches) has a few big hooked corners. Seed 5 (about 7, shallower) has a
comb of narrow fingers, more broken up. From the side the lower edge
hangs in tufts, not in one curve. The painting stays sharp at every tooth
edge.

**Surprised:** the outline from above is far more jagged than from the
side. Side-on, the teeth overlap in depth and partly close the notches
again, so the side silhouette is only slightly more ragged than before.

**Not right yet:** from below the toothed upper planes show through
the notches as dark fragments, which is busier than the plain dark
hollow was; at the root a small squared end still stands up
from above (smaller than before); seed 5's fingers are thin enough to
read as loose strands rather than corners of one fold; and it is still
one flute on a bare stem. Whether each tree's hand shows only becomes
clear once the toothed flutes are on whole trees.

(The two sheets above were rendered before the root was narrowed;
`flute-teeth-root.png` shows seeds 92 and 5 before and after it.)

## 028 — toothed flutes on whole trees

**Asked:** put the toothed flutes on whole trees.

**Prediction:** a tree made of whorls of flutes, longest at the foot and
shorter toward the top, will have a jagged cone outline. If the whorls
stack closely enough, the notches of one tier will show the tier below
instead of the sky, so the body stays closed while the outline stays
broken. Trees whose hands differ (few deep teeth against many shallow)
should look different at a glance.

**What changed** (`canopy.js`, cut `pagodas`, setting `skirts.flutes`):
tiers are stacked up the stem the same way as the aprons. Each tier is a
whorl of about `flutes` flutes at even angles, each turned a little at
random. Their length follows the crown's reach, so the outline is a
cone. They droop at the foot (`sag` ×1.5) and run nearly level near the
top, flicking up at the tip (`up` rising with height). The `clump`
hollows leave some flutes out. The tip is four short flutes hanging
steeply over the stem's end, with a ring of five longer ones below
them. Every flute's teeth come from the one hand per tree. Must be run
on the `mast` stem: on the default habit the flutes hang off a thick
cell-grown trunk with roots and limbs (first render, discarded).

**Varied:** 6 flutes to a whorl, thinning to two thirds at the top,
`wide` 0.3, `cover` 1.6, against 7 to a whorl, not thinning, `wide`
0.38, `cover` 2.1 (`pagodas-whorls.png`, seeds 92, 91, 12, 5, top row
against bottom row).

**What came out:** the sparse version reads as a tree built in shelves,
but the stem shows all the way up, the upper half is a skeleton of
separate flutes, and the flutes are narrow at the stem, so there are
gaps between them there. The dense version closes the body and hides
the stem above the lowest tier, and the outline stays jagged: hooked
points all round, no smooth edge anywhere. The dense version is now the
default for `pagodas`. Trees differ in kind: seed 91 is a rounded head
of many small ruffled points, seeds 92 and 12 have broad hooked shelves
with deep bays, seed 5 has a tidy narrow cone (`pagodas-near.png`, top
half of each).

**Surprised:** the tip came for free. Four short flutes hanging from the
stem's end make a pitched spire with flicked corners, and that is the
cleanest part of every tree.

**Not right yet:** about 120 flutes, 460–530 pieces to a tree. That is
quantity again, the thing the aprons were meant to get away from. Close
up, the dense trees go busy: the overlapping teeth add up to a speckle,
and seed 91 is nearly a scribble. This is the diffuseness the asker
warned about, coming back from the number of flutes rather than from
noise. The tiers lose their stacked shelving in the dense version. The
stem still shows under the spire on seed 5. The next thing to try is
fewer, larger flutes (3 or 4 to a whorl, each much wider), so each
tooth is big enough to read as a corner at tree scale.

## 028 — the whorls follow the stem

**Observed (by the asker):** the flutes no longer follow the trunk's line.

**Why:** each flute sat on the stem, but its frame was the world's: the
ridge ran out level and the planes fell straight down, whatever way the
stem was going there. Where the stem leaned or bent, every whorl still
lay flat, so the crown stood as an upright cone that ignored the stem,
and the dense whorls hid the stem's bends altogether.

**Prediction:** if each whorl is set square to the stem's own direction
where it leaves it, the crown will lean where the stem leans and its
outline will carry the stem's S-bends up through the canopy.

**What changed** (`canopy.js`, `flute` and the `flutes` whorls): a
flute takes an up of its own (`U`). Its ridge runs out square to it, its
planes fall away against it, and its lighting reference turns with it.
The whorls take `U` from the stem's direction over a short span around
their height (`fl.follow`: 1 wholly the stem's way, 0 level as before).
The tip's flutes take the stem's last direction.

**What came out** (`pagodas-follow.png`: seeds 92, 91, 12, 5. Top row
level, as before; middle row following, now the default; bottom row
following with the sparser whorls): the crowns lean with their stems.
Seed 5's head swings back over its base along the stem's curve, seed
92's upper crown shifts with the stem's bend, seed 12 tilts. The outline
is no longer one upright cone per tree. In the sparse row each tier is
plainly tilted to the stem, and the stem's S reads through the whole
tree.

**Not right yet:** the stems of these seeds bend only gently, so the
effect is moderate; on seed 5 the stem shows beside the spire where the
top whorls tilt away from it; the piece count and close-up busyness from
the last entry are unchanged.

## 028 — the crown closes fast at the top

**Observed (by the asker, against two photographs of single conifers in a
field):** the tops taper at an even rate and are too broad. In the photos
the outline starts closing faster near the top. The asker's guess: the
flutes take their length from their place in the run of tiers, so they
shorten too late.

**Why, found in the code:** yes. Length came from a tier's place on a
ladder that ran only to 92% of the height (`top`), along a straight
taper that still gave flutes a fifth of full length at its last rung.
Over that sat a ring of fixed-length flutes (0.11 and 0.15 of the
height) at the stem's tip. The outline never closed. Measured off the
photos, a crown's width as a share of its widest is about 0.1 at a tenth
of the way down from the tip, 0.37 at a quarter, 0.79 at half: nearly
straight sides low down and a fast pinch at the top. The photos' crowns
are also about 0.6 as wide as they are tall; ours were about 1.0.

**Prediction:** reading each flute's length off an outline measured from
the stem's real tip, with that profile, will give a spire, and the crown
will need narrowing overall to match the photos' proportions.

**What changed** (`canopy.js`, `fl.shape` 1, on by default for
`pagodas`): a flute's length is the outline's width at its root's depth
below the stem's tip, `1 - (1 - d)^belly`, narrowed again in the top
`spire` share. Tiers now run to just under the tip. Smaller whorls near
the top get fewer flutes. The crown's overall reach is narrowed (`wide`
0.28 → 0.19). Over the top fifth the flutes turn from hanging off the
leader to rising along it, get wider for their length and a fuller root,
and start on the stem rather than beside it. The cap over the tip is
short (0.055 of the height).

**Tries:** with the profile alone, at the old width, the crowns came out
round and squat and the top fifth was bare stem (`spire-range.png` is
the next try; the very first is not kept). Up-pointing flutes at the
very tip read as horns, so they went back to a short hanging cap. Tiny
spire whorls at full count doubled the pieces (to 800–1100), so they were
thinned. Rising flutes made the guard on length divide by a negative
number, and seed 91 rendered blank. That is fixed.

**What came out** (`spire-range.png`: straight taper at the old width,
the closing outline at 0.19, and at 0.16 with `belly` 1.6;
`spire-final.png`: the default now, whole and close up): the crowns are
widest low, nearly straight-sided up their lower half, and pinch fast
into a narrow spire. Their proportions are close to the photos'. They
still lean with their stems.

**Not right yet:** close up, the top fifth of the stem still shows
through the spire flutes, worst on seed 12. The stem there is already
as thin as the mesh holds, so the spire needs more cover, not a thinner
stem. Pieces are 580–670 a tree, up from about 500. The busyness close up
is unchanged.

## 028 — the pinnacle: the top is fresh growth, not stem

**Asked:** the top of a pine is not trunk with flutes on it. It is fresh
growth, a flute of its own kind: a radially folded, still coarse
pinnacle standing on the top. As it is replaced from above, it seems
to open and become a hanging shingle. (This fits how such trees grow:
each year a new leader with its whorl of buds stands above last year's,
whose shoots open out and droop with age.)

**Prediction:** one closed folded piece round the leader's tip, toothed
at its foot by the tree's hand, with the flutes coming out from under it
rising and close, then opening and hanging lower down, will give a top
that is part of the crown and no longer bare stem.

**What changed** (`canopy.js`, `fl.crown`: the pinnacle's height as a
share of the tree's, 0.11 for `pagodas`; `folds`, `valley`, `shells`):
- The pinnacle is a ring of folds round the stem's axis. Each fold is a
  ridge running down from a sharp point and widening (radius ∝ depth^0.7).
  Between ridges the surface is set in to a valley (`valley` 0.35), so
  its cross-section is a coarse star. Fold count is `folds` (6) scaled
  by the hand's teeth, 4–9. Ridges vary in radius and length.
- Its foot is toothed as a flute's eave is: each ridge ends in a point
  flicked out and up (the hand's `flick`), and the rim is cut up toward
  each valley (the hand's `notch`).
- It is three shells (`shells`), each a short closed cone with its own
  toothed foot, set into the one above and turned half a fold. Every
  level of every shell is centred on the stem at that depth, so the
  pinnacle bends with the leader. The shells' width comes from the same
  outline as the flutes.
- Each shell is painted up from its foot: open fringe at the rim,
  closing to the needle mat near its top, which the shell above covers.
- Tiers stop under the lowest shell's foot. The zone where flutes rise
  along the stem now starts there, so the flutes nearest the pinnacle
  rise close to it and the older ones below open and hang.

**Tries** (`pinnacle-first.png`, close up: top row the old hanging cap,
middle the first pinnacle, bottom a taller one): the first pinnacle was
one tall cone built straight along the stem's direction at its tip. It
was taller than the needle painting reaches up from its rim, so it wore
the painting's dark fill: a smooth dark horn, standing on the crown like
a hat. On seed 91 the curved leader came out through its side. The
nested shells answer all three. With the shells' painting kept to its
open fringe the stem showed through the gaps between sprays, hence the
closed upper part.

**What came out** (`pinnacle-shells.png`: whole and close up): a coarse
needled spike that is one piece with the crown, toothed at each shell's
foot, bending with the leader. Pieces dropped to 410–510 a tree (from
580–670), since the pinnacle replaces the many small spire flutes.

**Not right yet:** a short length of stem still shows just under the
pinnacle on seeds 91 and 5, and lower down inside the crown on 12 and 5.
On seed 5 the pinnacle leans hard to one side, which reads as a broken
top. Its folds are not yet visible as folds from the eye camera; at
that distance it reads as a needled spike.

## 028 — the pinnacle on crossed sheets

**Asked:** instead of building the pinnacle as a cone, do it the old way:
crossed sheets.

**Prediction:** three flat sheets standing through the leader's tip, each
wearing a painting of a tree's top, will read as a spire from any side.
The painting can carry a finer, more jagged outline than the shells
could, at a handful of pieces.

**What changed:**
- `leafsheet.js`, `fringe` with `pin`: a band under the needle sheet
  holds four painted tops (`pinnacle-paintings.png`). Each is a dark
  leader thinning to a tuft. Whorls of short needled shoots come off it,
  closer together near the tip, rising there, running out level lower
  down and bending down a little. Their ends make a jagged outline that
  widens toward the foot. The sheet's own 0..1 is moved to its upper
  half (texture offset and repeat), so every other piece wears the
  fringe as before.
- `canopy.js`, `fl.cross` (3 for `pagodas`): as many sheets stand
  through the leader at even angles. Each wears one of the four tops,
  centred on the stem at every height so it bends with it, from a
  little over the tip down to where the flutes begin. The width comes
  from the crown's outline there. This replaces the shells (`fl.cross`
  0 brings them back).
- The sheets are lit as the skin of a round body (`soft` 0.92), and the
  same from both faces: they carry rim 2, and the card shader undoes the
  renderer's turning of a back face's normal for such pieces. Without
  this, a sheet seen from behind was lit as if it faced away from the
  light, and three of four spires came out nearly black.
- `foliage.js`, the `mast` trunk: `cut` 0.16. The wood is drawn only to
  that far below its line's top, so the painted leader is the only
  leader in the spire. The crown still hangs on the whole line. This
  changes every recipe drawn on `mast`; their tips are covered by their
  own caps.

**Tries** (`pinnacle-crossed-first.png`): the first sheets were painted
too dark and lit dark from behind, nearly black against the crown, and
the drawn stem ran up through every spire as a brown rod. Lifting the
painting's values and lighting the sheets as a round body changed
little. The back-face fix is what cured it.

**What came out** (`pinnacle-crossed.png`): a slender spire of fine
jagged shoots on every tree, lit evenly, lighter than the crown below,
which reads as the year's fresh growth. 380–475 pieces a tree, the
fewest yet for this recipe.

**Not right yet:** the spire is drawn in a finer, crisper hand than the
broad brushed flutes below it, so it reads as a different material, a
fishbone stuck on top. Its lightness is from lighting, not chosen, and
may want pulling down toward the crown. A short length of bare stem
still shows between the spire's foot and the crown on seed 91. All
trees share the four paintings, so the spire does not carry the tree's
hand.

## 028 — the crossed sheets wear the flutes' fringe

**Asked:** don't reinvent the flute from first principles for the
pinnacle; dress the crossed sheets in the same ragged fringe.

**Retracted:** the four painted tops of the last entry (`pin` in
`leafsheet.js`, now removed, with the texture offset that made room
for them). They were a new drawing in a different hand, and read as a
different material on top of the tree.

**What changed** (`canopy.js`, `crossed`): each of the three sheets is two
halves either side of the leader. Each half is an eave: nothing at the
tip, widening to the foot as depth^0.85 out to the crown's outline
there (each half a little wider or narrower than the others), painted in
from its outer edge with the fringe exactly as a flute's plane is (`fl.paint`).
Lit as before: as a round body, the same from both faces.

**What came out** (`pinnacle-fringe.png`): the spire is the same stuff
as the crown, ragged-edged needle fringe closing to the needle mat
toward the leader, and its outline is broken by the fringe's own tufts.
386–478 pieces a tree.

**Not right yet:** it is still lighter than the crown below (the
two-faced lighting), which reads as fresh growth, but that is not
chosen. On seeds 91 and 5 the drawn stem's end shows through the
spire's lower part. Its edges are the fringe's raggedness only, not
toothed by the tree's hand as the flutes' eaves are.

## 028 — no discolouration at the top

**Asked:** no discolouration: the spire was paler and greyer than the
crown.

**Why:** not its colour but its light. The sheets' normals were bent
toward the direction from a point well below the spire, so they faced up
into the key light and caught its glare, while the crown's visible
faces are steep flanks, partly shaded by the tiers above. Lowering the
sheets' value by a fifth changed almost nothing, which is how this
showed itself. A brightness measure taken off the renders was also
wrong: it read the same number on every seed, before and after, so it
was catching something fixed in the frame, not the spire. It was
dropped, and the result judged by eye.

**What changed** (`canopy.js`, `crossed`): the sheets are lit from a
centre inside the spire, six tenths of the way down it, so their normals
face out sideways as the crown's flanks do; value back to 0.9.

**What came out** (`pinnacle-matched.png`): the spire is the crown's
colour, lit on one flank and shaded on the other like the tiers under
it. Nothing at the top stands out by colour.

**Not right yet:** as before, the drawn stem's end shows through the
spire's foot on seeds 91 and 5, and the spire's edges are the fringe's
raggedness only.

## 028 — the proto pine, pinned; a manifold of variations begins

**Asked:** pin this tree as the first pine, the proto pine, and start
many workers making variations on it, of trunk and of foliage: a single
fork halfway with both leaders curving back up, and the range that real
pines show (four photographs were given: a broad open dome of tufts on a
short trunk; a tall clean stem with a few long level limbs each ending
in a flat pad; a dense column of upright tufts; an old, leaning,
many-limbed trunk under a flat-topped canopy of pads).

**What changed:** `canopy.js` has a `proto` cut, a frozen copy of
`pagodas`, grown on `habit=mast`, kept on the branch `proto-pine`. It renders
pixel-identical to `pagodas` on seeds 92 and 91 (386 and 462 pieces).
`proto-pine.png` is its reference sheet, seeds 92, 91, 12 and 5, whole
and near the top. The render rig used all through 028 is now in the
repository, `tools/shots.cjs` and `tools/sheet.py`, and finds its own
checkout, so any copy of the repository can render.

**How the variations are run:** one worker per variation, each in its
own session and machine, each on its own branch `pines/<name>`, each
writing its notes to `runs/028-foliage/variants/<name>.md` rather than
here, so the branches do not collide in this log. Every new setting
defaults to what the proto does, and each worker checks the proto still
renders the same. Results are gathered here as they are reviewed.

**Known in the proto, not fixed:** the drawn stem's end shows through
the spire's foot on seeds 91 and 5; the spire's edges are the fringe's
raggedness only; close up, the crown is busy.

## 028 — the pine manifold, gathered: twelve variations on one branch

**Asked:** the variations of the proto pine, merged so that every one of
them can be grown from one checkout, with the proto unchanged.

**Where:** branch `pines/all`. Each variation's own notes, rounds and
sheets are in `runs/028-foliage/variants/<name>.md` and `.png`, and on
its own branch `pines/<name>`. `variants/overview.png` shows all of them
on seed 92.

**How it was checked:** after each merge, the proto on seeds 92 and 91
against the pinned renders (pixel-identical every time), and the
variation against a fresh checkout of its own branch (pixel-identical
for all but brushes, which now wears the pines' dark bark instead of
the pale clay its branch showed it in). At the end all of them were
checked again together.

**How to grow each** (cut = the name, unless said):

| variation | query | what it is, in geometry |
|---|---|---|
| windswept | `habit=windswept` | stem leaning and bowed one way, dog-legged where its top died back; whorls long to the lee, starved to the wind, the spire sheared flat |
| pads | `habit=pads` | tall clean stem parting above half its height into a few long, nearly level limbs, each ending in one flat rosette |
| tiers | `habit=tiers` | a few flat storeys of shelves stacked close, bare stem between, the stretches growing longer with height |
| brushes | `habit=brushes` | crooked trunk parting low into zig-zag limbs, a ball of short flutes at every limb's end, no spire |
| parasol | `habit=mast&t_spray=4&t_taper=0.85&helix=0` | tall bare pole; at two thirds of its height its own line forks into 8 to 12 rising limbs under one wide, flat-bottomed, low-domed canopy |
| ancient | `habit=ancient&bark=8e4f3a&barkDeep=2c1612` (camera `wide`) | short, wound, leaning grown wood dividing at once into four heavy limbs; flat pads stacked at their ends meet as one table |
| chubby | `habit=chubby` | the proto's tube grown from a thicker foot; few fat whorls, each a stack of eaves going darker underneath |
| dome | `habit=dome` | short trunk parting low into a fan of limbs; at each end a lobed clump of scales over a painted core |
| candles | `habit=mast` | a narrow column of upright, toothed-tipped tufts set in bunches from shared feet |
| fork | `habit=fork` | the proto with one thinner leader leaving the stem halfway and carrying its own smaller crown; the two crowns give way to each other |
| mound | `habit=mound` (cameras `eyew`, `abovew`, `nearw`) | no trunk: stems sprawl from one foot and turn up; their coats of upturned flutes run together into one low cushion, flutes of two stems pushing each other aside |
| weeping | `habit=weeping` | **rejected** after round 2 (see `variants/weeping.md`); its code stays, off by default |

**Round 3, asked of some workers directly:** no new trunks built from
scratch and no new textures; a trunk has to be the proto's own trunk
system, its topology changed if need be, because that system is also
how the roots are handled. On that:
- **Retracted** (marked in the variants' notes): ancient's limb tubes
  (`t_boughs`/`t_limbs`, `t_girth`) and its plated bark (`t_plates`, the
  bark tile and shader in `foliage.html`); its wood is now drawn as it
  grew, and its lines are only read off it for the canopy. Chubby's
  `t_flareH` and `t_spur`, and `t_fat` on the mast's tube. Parasol's
  own habit and its limbs snapped to strands.
- **Added:** parasol's fork of the mast's own line. On its branch this
  is `t_fork`; here it is **`t_spray`** (with `sprayAt`, `sprayOpen`,
  `sprayLift`, `spraySplit`, `sprayDepth`, `sprayR`), because the fork
  variation already owns `t_fork`.
- **Not yet asked of:** pads (`t_limbs`), brushes (`t_forks`), dome
  (`t_axes`), fork (`t_fork`) and mound (`t_stems`) still draw their
  limbs or stems with trunk code of their own. By the round-3 rule
  these would go the same way.

**Merge renames, for anyone reading a branch's notes against this one:**
brushes' `t_limbs` is `t_forks`; parasol's first `t_limbs`/`t_depth`
became `t_spray`/`t_depth`, both since retracted; ancient's `t_limbs` and
skirts `pads` were `t_boughs` and skirts `table`, the first since
retracted. The pines' dark bark is now given to any wood drawn as a tube
(`window.__tube`, set by `foliage.js`), not to a list of habit names.

**Surprised:** the twelve workers reached for the same thing about a
dozen times: a second way to draw wood. Five separate limb-tube systems
arrived, each sound alone, two of them under the same name. That is
what the round-3 rule cut back.

**Broke in merging, and fixed:** a resolver dropped other branches' new
defaults from the one shared defaults line; a block landed inside
another's function; a shared closing line of one cut went missing at a
conflict's edge, three times; a colour was missed and found only by
pixel difference.

**Still not right, across the set** (each variation's notes have the
full list):
- fork's second leader leaves in the plane of the first, so from some
  sides there is only one crown (seed 92 from `eye`);
- brushes leaves a ball floating clear of any wood on seed 92;
- candles fills the `eye` frame top to bottom, and its head bunch is
  darker than the body;
- dome's clumps run back into one mass on seed 92;
- parasol's sprays are placed by rule and look alike from seed to seed;
- mound's stem tips do not show through its skin;
- ancient's limb ends stand through the table on seeds 12 and 91.

## 028 — fork, round 3 merged; a merge bug in brushes found and fixed

**Fork, round 3** (the trunk rule): `forkTube()` and `t_fork`, `t_crotch`
and `t_leadcut` are retracted. The mast's own tube now takes `t_grown`
(1 in `habit=fork`): each limb of the grown wood carrying a fifth of the
strands or more gets a line read off its own strands, and is drawn with
the stem's own tube, at the stem's girth by height times the square root
of its share, wearing the same ridges and spiral; foot, flare, roots and
knots are the stem's. Renders pixel-identical to `pines/fork`. Seed 92's
branch is still hidden from `eye`: the wood picks the direction, and
turning it would be placing it.

**Retracted from the entry above:** "brushes leaves a ball floating
clear of any wood on seed 92". That was my merge, not the variation.
Since parasol's round 3 was merged, the wood used when a tree has no
parasol spray fell back past brushes' limbs (`t_forks`), so on the
merged branch brushes stood without them, and its balls hung in the
air. My check compared it with its branch, saw a difference, and put it
down to the bark colour without looking; on seed 91, which I checked,
there are hardly any limbs to miss. The wood now composes in order
(stem, pads' limbs, brushes' limbs, fork's grown limb, parasol's spray),
and brushes matches its branch in shape on seeds 91 and 92, differing
only in bark colour. The overview sheet is re-rendered.

## 028 — do the pines' trunks have roots? Only the one that is not a tube

**Asked:** are these trunks really the proto's trunk? Show their roots;
if they have none, that is the answer.

**Prediction:** the mast's tube reads its line "off the wood above its
roots" and carries it straight down into the ground, then replaces the
grown wood with itself. So the proto has no roots, and nothing that
borrows its tube has any either, whatever the notes say about "the
stem's roots, untouched".

**What changed** (looking tools only, no tree changes): `bare=1` in the
page query hides the foliage; cameras `foot` and `footw` in
`tools/shots.cjs` look low and close at the base.

**What came out** (`variants/feet.png`, seed 92, `footw`, wood only):
- The mast's grown wood under the proto (`t_tube=0`) has a root: one
  spur running out over the ground from a ragged foot.
- The proto's drawn tube has none. Its foot is a smooth, round bell
  whose rim sinks into the ground. The grown root is gone.
- chubby, fork, tiers, windswept, parasol, pads, brushes and dome (the
  last three as on their trunk-rule branches) all stand on that same
  bell: no roots. chubby's bell is wider and ridged; the rest are the
  proto's.
- mound's stems rise from a smooth blob: no roots.
- ancient, the one tree whose wood is drawn as it grew, has roots:
  several, thick, running out and down into the ground, its foot
  buttressed between them.

**So:** the tube trunk, the proto's included, is the cheat it was
declared to be, and it throws the roots away. "The proto's trunk system"
in the trunk rule was read by every worker as the tube, and the tube
has no roots to keep. The wood that does is the grown wood.

**Open:** the merge of pads', brushes' and dome's trunk-rule rounds is
held until this is decided.

## mound, round 3 merged: grown wood, with roots

mound's third round (worker on `pines/mound`) dropped its own stems
function, which drew stems up from a smooth blob, and grows its wood
the way ancient does, from the sprout, with no tube. Merged into
`pines/all`.

**What came out** (`roots/s92_mound3-footw`, seed 92, wood only): a low
spread of many stems that lean out and taper to points, on a mass of
roots that runs out over the ground on every side. Mound and ancient
are now the two pines with roots.

**Merge casualties, restored:** taking mound's side of the second
conflict dropped ancient's axes reader (ancient lost its canopy) and
windswept's line that hands the wood's wind to the canopy (windswept
changed). The full regression caught both. Both lines are back, and
both trees match HEAD pixel for pixel again.

**Bark:** dark pine bark used to come from `T.tube`, and mound no longer
has a tube, so it rendered pale. Its habit now carries `pine: 1`, and
the page reads that flag as well as the tube. With it, mound matches
its branch pixel for pixel.

**Checks:** the proto and all eleven other variants are unchanged
against HEAD. Mound and ancient match their branches.

**Still open:** the roots decision from the entry above. pads, brushes
and dome stay held.

## the ruling on roots: every tube trunk is disqualified

The user, on the feet sheet: "A trunk without roots is no trunk at all.
So any trunk that didn't have roots is disqualified and has to start
again. That doesn't mean we get to copy the proto trunk from the
originals 1 on 1, I expect the trunk topology to be used to knead the
trunks for the intended species."

**Retracted:** the tube trunk (`T.tube`) as an allowed cheat for pines
(`variants/BRIEF.md`, and every entry since "028 — toothed flutes on
whole trees" that treats it as the pines' trunk). With it go:
- the proto's trunk (the pin stays as a record of the canopy);
- the trunks of windswept, pads, tiers, brushes, parasol, chubby, dome,
  candles and fork.

The held trunk-rule rounds of pads, brushes and dome are retired
unmerged, because they were tube rounds.

**Still standing:** ancient and mound, whose wood is drawn as it grew,
roots included.

**Next:** round 4 (`variants/ROOTS.md`). Each disqualified variation
kneads its own trunk out of the grown wood's topology: roots, foot,
trunk, partings. The proto is remade the same way on a new habit
`proto`. The gate is roots visible at the foot on all four seeds,
wood alone.

## round 4: dome, rooted, merged

The first trunk of round 4 to come back (worker on `pines/dome`; notes in
`variants/dome.md`, "round 4: rooted").

**What came out** (`variants/dome-roots.png`, wood alone at `footw`; the
old tube below it):
- **Trunk:** short and stout, about as tall as it is wide at the foot.
  It swells into a buttressed foot.
- **Roots:** 8 to 14 per seed, splaying out over the ground on every
  side. Each is thick where it leaves and thins outward; some fork.
- **Limbs:** just above the foot the trunk parts at once into a fan of
  thick limbs that lean up and out.
- **With the canopy** (`variants/dome.png`): a broad, low dome, wider
  than tall, with the fan showing under its rim and the roots under the
  trunk.
- **The old tube:** a smooth bell under thin branching rods.

The gate passed on 92, 91, 12 and 5. I looked at the sheet myself.

**How it was kneaded:**
- **Strands:** 24 instead of 40, with the foot at 0.14 instead of 0.075.
  At 40 strands on a thin foot, roots and twigs frayed into ribbons
  about one mesh cell thick. Fewer, fatter strands make solid cords.
- **Perch:** 0.6. At the default the roots stood as stilts under a
  lifted body; at 0.6 they set the foot on the ground as buttresses.
- **Fan:** spread 1.1 and up 0.2 open it.
- **Canopy:** lines are read off the wood by mound's `stems()`
  (`sub: 3`).
- **Bark:** `pine: 1`.

**Weak:**
- The limbs are horn-shaped, fat and then pointed, more than they
  branch.
- The clumps merge more than they did on the tube wood: the canopy
  reads as one lumpy mass with hollows.
- A few thin strand tips still fray.
- On seed 5 the lower limbs reach out and down.

**Retracted at this merge:** the `T.tube && T.axes` block in
`foliage.js` (dome's old branching tubes), with its `t_axes` and
`t_blend` options.

**Checks:** dome matches its branch pixel for pixel on seed 92. Every
other tree, the proto included, is unchanged against HEAD.

## round 4: parasol, brushes and windswept, rooted, merged

All three passed the gate. I looked at each `-roots.png` myself: roots
show on 92, 91, 12 and 5, and no foot is a bell. Each is merged from its
branch, and each matches that branch pixel for pixel on seed 92. Every
other tree is unchanged.

**parasol** (habit `parasol`, cut `parasol`; `variants/parasol.md`):
- **Trunk:** a thick, dark, ridged pole for about two thirds of the
  height. It parts at the top into a short crown of thick rising limbs
  under the flat-bottomed parasol.
- **Roots:** the foot swells into 4 to 6 thick roots that run out flat
  over the ground, tapering, sometimes forking.
- **How it was kneaded:** foot 0.13; perch 1.2; 22 strands; first
  0.48; share 0.45; sag -3, which lifts the side shoots so they flare
  and turn up under the low ceiling; roots 0.45; feet 5.
- **Canopy:** `para.leader`, so the leader's tip counts as a tip. This
  stopped a spike through the top on seeds 92 and 12.
- **Weak:**
  - the pole is beefier than slim, because thinner strands fray;
  - the limb crown is short and mostly hidden inside the parasol;
  - a stray strand pokes through the top on seed 92;
  - some root tips break into loose bits (seeds 91 and 12).

**brushes** (habit `brushes`; `variants/brushes.md`):
- **Trunk:** a crooked, knobbled column. It parts at a quarter to a
  third of the height into two or three limbs that fork again and
  zig-zag out and up with hard elbows.
- **Roots:** a knot of three or four crooked roots, thick at the foot,
  sprawling out and down over the ground.
- **How it was kneaded:** foot 0.075; feet 3; roots 0.5; first 0.15;
  share 0.32; corners as before; no helix; 14 strands, so that a twig of
  one strand is still solid.
- **Canopy:** lines read by `stems()`, with a brush at each line's end.
- **Weak:**
  - the finest twig ends break into dashes;
  - the strand seams read as torn on seed 92;
  - seed 91 leans hard, with all its roots to one side;
  - only 5 to 7 brushes a tree, so seed 5 is nearly bare.

**windswept** (habit `windswept`; `variants/windswept.md`):
- **Trunk:** the sprout's own wood, grown in the wind. It is about
  twice the tube's girth at the foot. It leans downwind from the ground
  and bows harder above the crown's foot.
- **Roots:** two or three fat roots.
- **New growth rule, `windRoot`** (0.6; in `trees.js` the sprout passes
  `gale` to the tree; both are off by default). A root heading into the
  wind runs e^k as far, and one heading with it e^-k. So the long roots
  all run upwind, and the lee side under the lean has only short spurs.
  From above, the roots fan to windward and the crown streams to
  leeward, on one line through the foot.
- **Weak:**
  - the crown is sparser than in round 3;
  - the leader's top frays into thin prongs above the spire (92, 12);
  - seed 92's roots are the thinnest;
  - the dog-leg is still hidden in the crown;
  - the sheet needs camera `wide`.

**Not yet retracted:** parasol's `t_spray` block and brushes' `t_forks`
and `t_ltaper`. They are tangled into the shared tube block, which the
proto cut on `habit=mast` still uses. They come out in one pass when the
round is in.

## round 4: fork, candles and chubby, rooted, merged

All three passed the gate. I looked at each `-roots.png` myself: roots
show on 92, 91, 12 and 5. Each is merged and matches its branch pixel
for pixel on seed 92. Every other tree is unchanged. Fork and candles
conflicted with the earlier merges only in neighbouring habit lines,
and in one canopy defaults line where candles adds `cd.topSink`. Both
sides were kept.

**fork** (habit `fork`, cut `fork`; `variants/fork.md`):
- **Trunk:** short and fat below the crown, corded, with long shallow
  grooves winding about a turn per height. The main stem goes straight
  on and thins fast. About halfway, a smaller branch carrying a third
  of the strands leaves at 40 to 60 degrees and bends up beside it.
- **Roots:** the foot is buttressed, with three to five roots running
  one to two trunk-widths out; some fork once.
- **How it was kneaded:**
  - Foot 0.17 on 40 strands, then foot 0.12, both shredded the trunk
    into slabs.
  - Foot 0.15 on 14 strands closed the surface into cords. Each strand
    is then about three mesh cells thick, not one and a half.
  - Taper 0.95 stopped the leader tips poking through the spires as
    spikes.
- **Lines:** ancient's `axes` block.
- **Weak:**
  - a torn patch where the trunk meets a root on 91 and 12;
  - the fork lies in one plane, so its branch hides from some cameras;
  - hairline leader tips in the spires on 91 and 5.

**candles** (habit `candles`, cut `candles`; `variants/candles.md`):
- **Trunk:** a straight, thick, ridged pole on 36 strands. It swells at
  the foot into a skirt that parts into three to five roots. They taper
  to points over about a tree's width, and some dip in at their ends.
  About a fifth of the height shows as bare trunk under the column of
  bunches.
- **Canopy:** `cd.topSink` (shared default 0.45, candles 1.1) and
  `cap` 0.14 settle the head bunch.
- **Weak:**
  - seed 12 has only two visible roots, both on one side, so it looks
    propped;
  - seams and small tears at the foot close up.

**chubby** (habit `chubby`, cut `chubby`; `variants/chubby.md`):
- **Trunk:** about half the crown's width at the foot, made of thick
  cords wound round each other. Above the foot it is a twisted cone
  narrowing to a point inside the spire. Under the crown it reads as a
  squat, splayed foot below the lowest tier.
- **Roots:** four to six flat, broad roots running out about half the
  crown's reach.
- **How it was kneaded:** foot 0.24; perch 0.8; 24 strands; roots
  0.45; feet 5; taper 0.95; no limbs (`every` 6); twist 2.5, hug 0.4,
  fill 0.9.
- **Weak, and sent back:** the surface has torn into slabs and flaps,
  worse than on any other rooted tree. Close up at the foot it reads as
  broken, not as bark. Fork's finding (fewer, fatter strands close the
  surface into cords) is the lead.
- **Also weak:** the roots lie flat, with no rise where they leave the
  foot. Seed 12's roots show on one side only.

**Not yet retracted:** fork's `t_grown` block (`glimbs`, `gaxes`,
`limbAtG`, `woodG`) joins parasol's `t_spray` and brushes' `t_forks`
for the single tube cleanup pass.

## round 4: tiers, rooted, merged; storeys now read off the grown wood

Tiers passed the gate. I looked at `variants/tiers-roots.png` myself:
roots show on 92, 91, 12 and 5. Merged; it matches its branch pixel for
pixel on seed 92, and every other tree is unchanged. Its conflict with
the brushes merge was only between neighbouring habit lines; both new
habits were kept.

**What came out** (`variants/tiers.md`, "round 4: rooted"):
- **Trunk:** a thick, slightly tapering bole, about a quarter as wide
  as the lowest storey. It is smooth and columnar low down and gnarled
  higher up, where rings of limbs leave it as short spines.
- **Roots:** five to seven (`roots` 0.5, `feet` 6). They leave the foot
  at the trunk's own girth as buttresses, narrow quickly and run two to
  three trunk-widths out; some fork, and some dip in at their ends.
- **The rings are the sprout's own:** `whorl` 4 limbs every `tier`
  0.3. So the storeys' wood is in the trunk itself.

**What changed in the canopy:** a guarded branch in `storeys()`
(`fl.storey.wood`, `weak`; cut `tiers` sets `wood` 1). Each storey is
placed at a grown ring instead of walked up the stem by a spacing rule:
- a ring's limb girth sets its platform's reach;
- the side its limbs lean to sets how lopsided the platform is;
- a ring much weaker than the rest puts up no storey.

The old spacing rule is retracted for tiers. Off by default, so other
cuts are unchanged.

**Weak:**
- the upper bole is gnarled and partly holed, so between the upper
  storeys it reads rough, not as a clean mast;
- the ring limbs are one- or two-strand spines that do not carry their
  storeys;
- storeys crowd low on 92 and 91, and seed 5 gets only two plus the
  top tuft;
- the trunk is heavy for its platforms;
- on seed 12 the top tuft hangs slightly above the leader's splintered
  top.

## round 4: pads, rooted, merged

Pads passed the gate. I looked at `variants/pads-roots.png` myself:
roots show on 92, 91, 12 and 5, and seed 12's are the thinnest. Merged;
it matches its branch pixel for pixel on seed 92, and every other tree
is unchanged. Its conflict was only between neighbouring habit lines.
Its held `t_read` round is retired unmerged.

**What came out** (`variants/pads.md`, round 4):
- **Trunk:** a grown, S-bent, gnarled pole, about a fifth as thick at
  its foot as the tree is tall.
- **Roots:** the foot swells into three to six roots; seed 12 has one
  heavy root and thin ones.
- **Limbs:** from about half height, four to six long limbs leave one
  at a time and bow out nearly level, with two or three shorter ones
  near the top. A pad sits at each limb's end, and a smaller one caps
  the leader.

**Surprise:** grown as it grew, the round-2 sprout's crown was a broom
of rising twigs. The tube had been hiding it.

**New shared code** (both guarded; unset means the old behaviour):
- `sideEvery` in the sprout (`trees.js`): a side shoot forks that many
  times less often. Pads uses 4. This removed the broom.
- `axes: { least }` in the shared axes reader: the fewest strands a limb
  may carry and still be read as a line, so every limb end gets a pad.
  ancient's `axes: 1` is unchanged.

The limbs were then brought out level with `sag` 0.6 and `reach` 1.0,
and foot 0.12 slims the pole.

**Weak:**
- holes through the torn bark on the upper stem of 91 and 12;
- a gnarled pole more than a tall clean one;
- pads crowd on 5 and 12;
- a few bare twigs;
- the leader's tip frays into slivers under the crown pad.

**For the tube cleanup:** pads' `limbs`, `limbR`, `limbTip`, `limbMin`,
the `LB` reading, `limbD`, the `wood0`/`wood` fillet, and the `top`
field on `t.axes[0]`.

## round 4: the proto, rooted, merged (habit `proto`, cut `rooted`)

The proto worker (`pines/proto`, `variants/proto.md`) remade the proto
pine on grown wood. It is a new habit, `proto`, with a new cut,
`rooted`. The old `proto` cut on `habit=mast` stays untouched as the
record of the pin, its trunk retracted. The gate passed: I looked at
`variants/proto-roots.png` myself, and roots show on 92, 91, 12 and 5.
Merged; it matches its branch pixel for pixel on seed 92, and every
other tree is unchanged.

**What came out:**
- **Trunk:** one straight leader, a fat column about a seventh of the
  tree's height across at the foot, thinning in a steep cone (`foot`
  0.2, `taper` 0.85) so its top hides inside the spire.
- **Roots:** heavy flanged feet, three to five roots per seed:
  - 92: four, splayed round three sides;
  - 91: four, fanned forward and to both sides;
  - 12: three or four, two heavy front legs and one behind;
  - 5: five, evenly round.

**Kneaded over six rounds.** The ones that mattered:
- Roots in families of much one size (`rank` low), going out each their
  own way (`clumps`).
- `cling` 0.88 → 0.35, so each root runs out from where its family sits
  in the foot instead of being pulled toward a shared heading.
- **Surprise:** that last change also rearranged the torn slabs up the
  stem. The strands settle against where their roots are anchored.

**Canopy:** cut `rooted` is the proto's, plus a new `fl.crossUp`
(default 0; `rooted` sets 0.06). It raises the spire's tip over the
grown leader's thicker top.

**Weak, and sent back for a cleanup round:**
- two dotted mesh patches on the trunk above the foot on 92, visible
  even at `eye`;
- the leader shows through the spire as a brown cone in `near`,
  clearly on 12 and 92;
- the trunk surface is torn into flat-faced slabs with dark seams,
  gritty rather than a bold smooth mass;
- blocky collars on 91;
- seed 12's roots grip two ways only;
- the skirt whorls are still placed by height, not on limbs the wood
  grew. tiers now shows that they can be.

## round 4b: chubby's surface, merged

Chubby's round 4b (`variants/chubby.md`, "round 4b: surface"):
- foot 0.24 → 0.18
- perch 0.8 → 1.4
- strands 24 → 12

**What came out** (`variants/chubby-roots.png`, `chubby-surface.png`):
- **Trunk:** a twisted column of a few round cords, thinner than round
  4's but still heavy.
- **Roots:** four to six. Each leaves the foot about a third of the
  trunk's width above the ground, arches out and down, and runs along
  the ground to a point. The tree stands up on its roots.

**Surprise:** the tearing came from the very wide foot, not from strand
thickness alone; round 4's strands were already about three mesh cells
thick. A wide foot pulls its outer strands apart where they leave for
the roots. A narrower foot closed the surface, and a higher perch made
the roots arch.

**Weak:**
- small torn knots where roots leave the foot on 91 and 5;
- a perforated patch on 12's trunk;
- less fat than round 4, because a wider foot brings the tearing back;
- the leader shows in the spire on 91, and as a streak on 12.

**Checks:** merged; matches its branch pixel for pixel on seed 92.
Every other tree, the old proto and the new `rooted` proto included, is
unchanged.

## rocks: a bench of risers, and the first cliff rules (`runs/029-rocks`)

A new run, apart from the trees: rock formations to stand with the pines.
`geology.js` grows them. `rocks.html` and `tools/shots.cjs` render them,
and `tools/section.cjs` cuts them in (z, y).

**The stage** is a profile along u, run in from the front. It is a row of
treads, each at its own tilt, with risers between them at their own
height and angle. The risers' lines wander, and the whole is rolled a
little. That gives slopes, terraces and sloped terraces, and each
riser's height is the canvas a cliff grows on.

**The cliff** is these rules, applied in order on every riser:

1. **Beds.** Hard beds are thin straps; soft beds are thick. Each bed
   pinches and swells along x.
2. **Joints.** Each bed has its own joint spacing, wider in hard beds.
   Each joint leans and wiggles.
3. **Weathering.** Soft beds retreat behind the face and hard ones stand
   proud. Edges round and rough; bed planes groove.
4. **Fall.** A cell between two joints falls when the bed under it has
   worn back, when what held it fell, or at a base rate. It leaves a
   socket.
5. **Settle.** A fallen cell becomes a boulder that is the piece cut
   from the wall, not a box. It tumbles by how far it fell, runs out,
   wears, and sinks. Boulders that overlap by more than 27% push each
   other apart.

**Seen so far, one rule at a time** (sheets are in
`runs/029-rocks/exp/`):

- **Bed scale** (fine, beefy, massive; `e1-sheet`). Massive reads best:
  the volume reads without the noise. The faces were flat veneers,
  though, and the joints hairlines.
- **Swell** (`e2`). It is barely visible at the sizes tried.
- **Mouth opening** (`widen`; `e3y`). A joint is widest where it is open
  to the air. It shows, faintly, at the face and the top.
- **Fall.** No blocks fell in thick beds. This was not a bug: a fall
  needed the bed's base inside the face, and thick beds rarely have one.
  A new rule, **snap**, lets a slab whose bed plane is underground break
  where it leaves the ground. Fine beds now drop 45 blocks, beefy 12,
  massive 3: few big blocks from massive rock, as wanted.
- **Flat pink puddles on the treads.** These came from two faults:
  - Under its foot, a face followed the tread out, so it ran forward
    under the tread. Now a face goes straight down below its foot.
  - A hard bed under a retreated soft one jutted a few cm out of the
    ground.

  The second called for a new rule, **apron** (`e4`). Soil banks up
  against every face's foot: higher under a taller face, lumpy along it.
  At 0.1 to 0.12 it roots the cliffs. At 0.2 its ripples show as
  stripes across the treads behind.
- **Boulder seating.** Boulders were seated on the true ground, not the
  drawn one, so one floated in section. They now sit on the drawn
  ground.
- **Fade** (`e5b`). Cliffs were cut off square at the stage's ends. A
  riser's height now swells along its length and dies into the slope
  before the ends, each riser at its own place. At 0.45 the bench
  becomes a spur whose rock shows only where it is steep. At 0.9 it is a
  ridge with an outcrop on its nose. With it come two further rules:
  - A face too low to stand goes under the soil rather than standing
    proud as a skin.
  - A block whose cell is less than 40% rock crumbles and does not
    become a boulder. This removes a flat pale veneer "boulder".
- **Meshing at the soil line** (`end4`). Rock is cut 3 cm under the drawn
  ground inside its own distance, so its edge where it meets the soil is
  closed. Faces that are only crossed by the ground are no longer
  dropped one by one.
- **Wafers.** Behind a fading crest, where the drawn soil is within 6 cm
  of the rock's top, the rock stays under. Otherwise it showed as thin
  fins.
  - A first try put this rule on every column. That cut the faces
    themselves, which stand where the two grounds agree, and streaked
    them. Retracted the same hour; the rule now lives in the top cap,
    behind the crest only.

**Weak:**

- At the end walls of a fading cliff, the beds' different retreats leave
  thin horizontal fins (combs) where the face runs along x.
- The cap rock exposed behind each crest is flat, and its edge where the
  soil takes over reads as cut paper.
- The faces are still smooth slabs between joints.
- Scenes take 12 to 33 s each.

**Next:** boulder clusters and tors on flat and rolling ground, sunk at
angles. Those carry no risers, so they test the rules without the bench.

## round 4b: the proto's cleanup, merged

`pines/proto` 7ecb1bd. Only the `proto` habit's dials changed:
- `first` 1 and `range` 0, so the leader no longer parts;
- `taper` 1;
- `strands` 32 → 14;
- no bark cells.

From `variants/proto.md` ("round 4b: cleanup"):
- **Patches.** The dotted patches were bark cells, not shell plates. With
  them gone, the flat, dark-seamed slabs went too.
- **Spire.** The cone in s91's spire had been the leader and a limb side
  by side. It is now a single line. At DPR 2 near, a thin spike still
  shows in the dark lower spire.
- **Strands.** At 14 strands the surface closes into a few broad cords
  wound round the column. The roots stay at four or five per seed and
  are chunkier, with blunt square ends.
- **Broke.** A ring of small dark perforations runs round the collar
  where the flanges meet the trunk, clearest on 12 and 92.

The roots gate passes on all four seeds (`variants/proto-roots.png`).

Checks:
- `rooted` on `habit=proto`, s92: merged and branch are pixel-identical.
- `proto` on `habit=mast`, s91 and s92: identical before and after the
  merge.
- No other habit is touched.

The tube's old options can now be retracted. That pass is still to do.

## rocks: tors from a sinking weathering front (`Tor` in `geology.js`)

Boulder clusters on flat ground, with no riser under them. A body of rock
is cut into cells by three joint sets:
- strike joints, upright;
- cross joints, upright, each strip's own, so they stop at the strike
  joints, staggered;
- sheets, near flat, thickening with depth.

A weathering front, a rolling surface, has sunk through it:
- A cell whose middle is above the front has rotted to grit and is gone.
- The rest are eaten from their joints inward, more near the front and
  more from above than below.
- What has a gap under it drops onto what is below and tilts toward its
  lower support.

Rules, one at a time (sheets are in `runs/029-rocks/exp/`):

- **Rounding** (`t1`: 0.12, 0.35, 0.7).
  - Predicted: crates, then pads, then balls.
  - Got: crates, then pads, then loaves. The anisotropy kept the high end
    from becoming balls.
  - But the whole formation was a one-to-two-layer pavement on a grid,
    with crisp, even gaps.
- **The front sinks deepest where joints are densest** (`t2`, relief
  0.8, 1.6, 2.4). The front's height is now read off local joint density;
  spacing drifts along each axis, and the cross joints are staggered.
  - At 2.4, stacks of two to four pillowed blocks stand where the joints
    are sparse. Beefy, faintly comical.
  - Still a field: single loaves pave the ground all round.
- **Stripping depth, plus sheets that follow the front and are staggered
  per column** (`t3`, strip 0.1, 0.4, 0.7).
  - At 0.4 the cluster gets an edge: a few stacks on bare ground, stray
    loaves round them.
  - At 0.7 only low remnants are left.
- **Joints shut with depth** (`t4`). Almost no visible change: everything
  visible lies within about 0.8 of the front, where joints gape anyway.
  Kept on, since it is the true rule.
- **Oblique cross joints** (`t5`, 0, 20°, 40°). In plan the cells become
  lozenges, and the stacks lose their crate corners. From the side they
  are still layered pillows.

**Weak:**
- The stacks read as stacked cushions: every layer is the same kind of
  pillow, with a thin dark lip under each one.
- No core is perched or balanced. The drop-and-tilt rule moved 22–59
  cores, but almost none tilt visibly: their supports are the same
  footprint as themselves.
- The surface mottling is fine-grained and blotchy, nearer noise than
  grit.
- No flared or undercut base at the ground line yet.

## foliage textures: distortion audit and fixes, merged (`pines/texture`)

The full account is in `variants/texture.md`.

**Viewing aids:**
- `uvcheck=1` swaps every painting for a directional checker.
- `UVSTAT=1` makes `shots.cjs` print per-kind stretch, shear, px per
  world unit and clamped share.

With both off, they change nothing.

**Found, on all 13 cuts:**
1. Needles were drawn out about 2:1 along every eave; 4:1 on candles and
   10:1 on brushes. The across period was the aprons' 1.24, not
   2 × `paint`.
2. Flute depth was measured from above, not on the surface.
3. Spires used nominal lengths, so windswept's sheared spire was
   stretched 3.3.
4. Linings were sheared 30–40°.
5. Chevrons appeared on the tooth flanks of every toothed flute.
6. Pieces deeper than the painting were clamped into streaks: candles'
   tufts and brushes.
7. Dome's bunch cores were painted at a size that scaled with the bunch,
   with a seam.

**Fixed, one commit each:**
- a square across period;
- flutes, linings and spires laid by distances on the surface;
- toothed flutes laid in from halfway between eave and teeth
  (`fl.envS` 0.5);
- pieces deeper than the painting fold through the closed mat instead of
  clamping;
- the core painted by meridian length.

**Results:**
- Every cut changes appearance, by 3–13% of the frame at eye.
- Needles are finer and unsmeared; spires show separate sprays.
- Silhouettes and `STAT` are unchanged.

**Remaining:**
- tooth-flank shear of 27–46° on flutes, pads worst;
- candle tufts stretched 6.3;
- core poles pinch;
- brushes and candles wear the painting 5× and 2× finer than the other
  cuts;
- the pinnacle and the aprons are untouched.

**Merge check:** dome and candles, s91, are pixel-identical between the
merge and the branch. `rooted` differs only by the proto's round-4b
dials, which the branch predates.

## rocks: the cliffs and tors are set aside; slate ridges on the wood's topology (`slate.js`)

**The user's ruling:**

> The rocks are terrible to start from but I might have instructed you
> poorly. Rounded boulders are fine in some Mesa valley but not
> versatile. I want ridges jagged, coarse large slate but with the
> topology sensibility we use for the trees

So the bedded cliffs (`Cliff`) and the pillowed tors (`Tor`) in
`geology.js` are **set aside as a starting point**. They stay in the
file as a record. What carries over is the stage, the mesher and the
viewer.

**The new rule set** (`runs/029-rocks/slate.js`). It reads the wood rule
across: one kind of part, packed side by side along one axis, pointed at
every end, parting into spurs, with tips at different heights.

1. **March.** A bundle is marched along its strike, holding an ordered
   row of slabs. Each slab is a lens along the strike: it is born with
   no thickness, swells to its own, and pinches out. The row is packed,
   so a slab that swells pushes its neighbours aside and none shares
   another's room.
2. **Stand.** A slab stands as high as its own thickness lets it, plus a
   share of what its two neighbours stand (`hold`). Nothing else sets a
   height.
3. **Part.** The row may split between two slabs into two bundles that
   turn away from each other, each fed its share.
4. **Splay.** The row dips one way; slabs further from its middle lean
   further out.
5. **Break.** Each slab has its own cross joints, all raked one way. Each
   piece between two joints has lost some height and ends on one slanted
   plane.

**Seen, one rule at a time** (sheets in `runs/029-rocks/exp/`):

- **Hold** (`slate1-hold`: 0.5, 0.8, 0.92; drawn with the first version
  of the rules).
  - Predicted: separate low fins, then a stepped crest with a skirt,
    then a level massif.
  - Got: one low packed bundle; a stepped crest with short flank slabs;
    and a tall fan of blades. High hold amplifies the thick slabs' lead
    instead of levelling it.
- **A slab's outline was an arch.** Its height followed its lens, so the
  ridge was a row of rounded headstones. Three changes:
  - a slab now holds most of its height to its ends (`shoulder`);
  - it ends on a raked break face where it gets too thin to stand,
    instead of feathering out;
  - each piece takes one height, the slab's at the piece's middle, so
    its top is a plane.
- **Saw** (`slate2-saw`: 0, 0.5, 1): how far the pieces' slants are
  biased one way. At 0 the tops slant either way; at 1 they are a row of
  raked teeth, as predicted.
- **Long ridges with one parting** (`slate3-ridge`, three seeds): 34 to
  38 slabs, crest about 3.8 to 4.0. The parting shows from above as two
  rows turning apart.

**Faults that were mine, not the rules':**

- **Ribbing on the faces.** Distance off a slab was measured against a
  kinked polyline. It is now measured in each station's own smooth
  frame, the two answers mixed.
- **Perforated thin slabs.** Nothing is thinner than 0.14 now.
- **Hatched break faces.** I blamed, in turn, the along-slab coordinate
  flipping between stations, shadow acne, and the occlusion. All three
  were wrong. The distance jumped across a joint where a tall piece
  meets a short one. Each piece is now bounded by its own joints as well
  as by its break.

**Weak:**

- No rooting yet. The slabs stand in bare ground, with no skirt of
  shortened, splayed parts at the base beyond the short flank slabs, and
  no fallen plates.
- Faces are plain flats with a few broad steps and pale joint lines.
  There is no difference yet between a cleavage face and a break face
  beyond a paler tone at the tips.
- Arrises are slightly soft at the mesh size.
- A long ridge takes 66 to 82 s to build.
- Not yet tried on slopes or terrace risers.

## rocks: the slate is cut, not filled (`runs/029-rocks/facets.js`)

The user's ruling on the distance-field slate: "you're building rocks with
clay but rocks have faces more than just volume so we have to think in
segmentation and not with voxel like volumes". The distance-field slabs in
`slate.js` (`sd`, `color`, the surface-net meshing) are **set aside** as a
way to make the rock. The bundle rules in the same file (march, stand,
part, splay) are kept: they still say where each slab runs, how thick it
is and how high it stands.

**What replaces the filling.** A solid is a list of flat faces. It starts
as a box and is only ever cut by planes (`cut`); each cut leaves one new
face, tagged with the kind of cut it was. A slab is segmented:

- **Joints** cut it across, each plane raked along the slab at its own
  angle; the two ends are raked hard inward.
- **Sheets** split it through its thickness, the same share along the
  whole slab. An outer sheet may have peeled lower than the inner ones.
- **Break**: each piece of each sheet ends above on two planes that meet
  in a point, one steep and one shallow.
- **Chip**: part way down the shallow side the break may turn steep.

Faces are kept by kind (split, joint, break, chip) and toned by it.

**Prediction, stated before the first render:** flat faces and true
arrises; the stepped sheets would read on the big faces; the risk was a
clean primitive placed on a clean primitive.

**What came out** (`exp/facets1-first.png`, seeds 3, 7, 11):

- The first version, with one flat slanted top per piece and all joints
  raked alike, was a row of flat-topped towers. That was the predicted
  risk and it was real. Varied rakes and the two-plane point removed it.
- Now: pointed plates standing in a row, leaning apart across the
  bundle, with pale stepped break edges where a sheet has peeled. About
  200 pieces and 2000 triangles for an 11.5 long ridge; it builds in a
  quarter of a second, against 66 to 82 s for the filled one.

**Surprised:** how much of the earlier trouble was the filling itself.
Ribbing, hatching, soft arrises and perforation all have no counterpart
here. And that the peeled sheets do most of the work of making a face
read as slate.

**Weak:**

- The pieces are too alike: nearly every one is a triangle or a
  five-sided point of about the same size, so a slab reads as a row of
  separate points more than as one long plate broken across.
- The foot is a clean line on bare ground. No skirt, no fallen plates.
- Seen along the strike the bundle is a fan of thin blades.
- Every face is a plain flat; nothing yet answers "nothing that reads as
  a clean primitive".
- Not yet on slopes or risers.

## rocks: a thick mass shattered into fitted blocks (`Shatter` in `runs/029-rocks/facets.js`)

After the first faceted sheet the user sent four pictures and no words.
Read by their geometry, not as things to copy:

- blocks thick in all three directions, not blades;
- neighbours meeting along tight cracks, so the whole reads as one mass
  that has been segmented;
- few large faces per block, the arrises cut back into narrow bevels and
  some corners gone whole;
- cracks that stop at other cracks;
- sizes running from large blocks down to rubble lying at the foot.

The pointed sheets of the entry above (`Segment`) fail the first two.
They are **set aside** as the default; the code stays.

**The rules now.** The bundle is the same but its slabs are thick (about
0.35 to 1.1). Each slab is:

- **Shattered**: split again and again by a plane of one of three sets
  (the split of the slate, joints across it, floors between), always
  across whichever way the block is most over size, each split stopping
  at the block it is in. `L`, `T`, `H` are the size at which splitting
  stops; `fine` and `coarse` let some go one further or stop early.
- **Survive**: a block is there if its middle is under what the slab
  still stands to at that place. A block the top passes through is split
  on instead of lost whole.
- **Hold**: taken from the bottom up, a block stays only if it is on the
  ground or on a block that is held.
- **Jog**: each held block is shifted a few centimetres off its place.
- **Knock** and **wear**: some corners go; every arris is cut back by a
  narrow face that leans to one side and runs out toward one end.
- **Fall**: a block that is not held, and a share of those the slab has
  lost, lie at the foot on their own side: on the split face, tilted,
  part sunk. The volume two blocks share is measured exactly (one is cut
  by the other's faces); one that would share more than 27% moves out.

**Prediction:** a jointed mass with a stepped top; the risk was a heap.

**What came out** (`exp/blocks1-first.png`, seeds 3, 7, 11):

- First try, blocks 0.95 x 0.5 x 0.75: the predicted heap, and low,
  because any large block whose middle was above the top was lost whole.
  Then, with the top splitting blocks, an even cobble wall.
- With blocks 1.7 x 0.55 x 1.3 and floors tilted with the saw: stacked
  tilted plates-as-blocks, raked one way, the split faces large on the
  flanks. 140 to 190 standing blocks, 9 to 24 fallen, worst shared
  volume 0.26.

**Surprised:** the floors. Tilting the third set by the same angle the
old breaks used turns the whole ridge into inclined courses, and the
skyline's teeth are the upper ends of courses. That was not asked of it.

**Broke:** floating blocks, before the hold rule. Thin slivers where two
floors of different tilt cross; anything under 0.16 of its own length
across is now not a block.

**Weak:**

- The skyline is raked but not yet jagged: no block stands well proud.
- Slabs of different lean cross below ground; the 27% rule is checked
  for fallen blocks only, not between standing ones.
- Fallen plates are few and all of one size; none has broken on landing.
- Still only on rolling ground. Nothing on a riser yet.
- The plate-length experiment for the pointed sheets
  (`exp/facets2-plate.png`) was rendered but not read before the
  pictures arrived.

## rocks: two ranges of the shattered ridge (floor tilt, block size)

Both on seed 7, one rule changed at a time.

**Floor tilt** (`exp/blocks2-floor.png`: 0, 14, 27, 40 degrees).
Predicted: at 0 a level-topped coursed wall that reads as a toy; at 40
blades again and more falling.

- 0: upright blocks in rough courses, and the top is *not* level: a few
  tall blocks stand well proud. The chunkiest of the four. The "toy"
  half of the prediction was wrong.
- 14: the same, the courses just leaning.
- 27: everything raked one way; no block stands proud.
- 40: long thin splinters, 247 blocks. The "blades" half was right.

**Block size** (`exp/blocks3-size.png`: x0.6, x1, x1.6, x2.4 of
1.7 x 0.55 x 1.3). Predicted: small gives a cobble heap, large gives few
blocks with a jagged top.

- x0.6: 543 blocks, splintery, nothing reads as a block.
- x1: the first sheet.
- x1.6: 70 blocks; big flat split faces on the flanks, clusters of
  smaller blocks between the big ones.
- x2.4: 34 blocks, mostly one block through the slab's whole height.
  Heavy, but the ridge is now a row of separate stones.

**Taken from these:** blocks 2.6 x 0.85 x 2.0 (about x1.5), floors at
half the saw's tilt (about 14 degrees), `fine` 0.3 so some blocks split
once more. `exp/blocks4-ridge.png` is that on seeds 3, 7, 11: 51 to 80
blocks, one or two standing proud on each.

**Weak:** with blocks this large the ridge is lower and less of a long
line; it reads more as an outcrop than a ridge. Height and length are
the march's business and have not been retuned for thick slabs.

## rocks: the block rules on a riser, master joints, clefts

**The delta as the mass** (`Risers` in `facets.js`). Where the stage steps
up, the mass is the ground itself: a few thick layers standing behind
the riser's face and leaning as it leans, each shattered by the same
rules. A block is there if it is behind the face and under the upper
tread. The face used for that test is set back or forward along the
riser, so in places the front layer is gone. One last layer stands half
in the soil and is never gone, so a gap shows rock, not soil. Blocks are
sized to the riser; a step under 0.9 high gets no rock.

**Three rules added on the way:**

- **Crop**: a block the top passes through may break there along a
  floor, instead of being kept or lost whole by where its middle is.
- **Master joints**: a few planes that go through the whole body at
  their own angle and stand open. On a riser they hold the way out of
  the face, so each is one straight line across it, well off upright.
  On the ridge they stand across the bundle (`cleft`).
- **No sliver is made**: a split that would leave a sliver or a long
  point is tried again elsewhere, rather than made and the sliver
  dropped. What a master joint leaves thin is still dropped.

**Prediction for the riser:** a face of fitted blocks; the risk was a
built wall.

**What came out** (`exp/blocks5-cliff.png`, `exp/blocks6-cleft.png`):

- Without master joints it *was* a built wall: even courses, flush.
  With two per riser the courses are crossed by long oblique lines and
  wedge-shaped blocks sit along them. That is the single change that
  did most.
- One riser 3.2 high: 44 to 50 blocks, the rock standing as a buttress
  in the middle of the bank where the riser is tallest, soil either side
  where it dies out.
- Four risers: rock on the two tall ones only.
- Ridge with two clefts: 65 to 79 blocks.

**Broke, and why:**

- Bare soil showing through the face. The second layer sat behind the
  soil's own face. Fixed by the last layer rule and a deeper set-back.
- The top lower than the tread. The top was read off the ground at the
  block's middle, which for the front layer is part way up the face.
  The face test and the top are now two tests.
- Giant unsplit blocks on a riser leaning 30 degrees. How full a block
  is was measured in a frame that is not square when the layer leans,
  so every split looked like it left a point and was refused.
- Long thin spikes beside clefts, before the thin leavings of master
  joints were dropped.
- A camera fault of mine: the names `wide`, `front`, `low` in `CAMJ` are
  overridden by the tool's own, so several "framed whole" renders were
  not. Sheets from `blocks5` on use other names.

**Weak:**

- Riser, seed 3: dropping what a fissure leaves thin opens a hole to
  the soil and leaves a loose stack beside it.
- The lower of the two rock bands on the four-riser stage is small
  blocks in pieces; sizing blocks to the riser makes a low face fussy.
- The ridge is less of a line than it was; with clefts it is close to a
  jumble on seed 3.
- Fallen blocks are few, lie flat, and none has broken.
- All one grey. Faces differ only by tone of kind.
- Sloped treads and risers at a batter have had one look each, no range.

## rocks: back to one face and segmentation only (`runs/029-rocks/face.js`)

The user's ruling: "You're doing too much at once. Think a semi vertical
cliff face. [...] What makes cliffs interesting is the distribution
between large chunks that may span the whole face and smaller segments.
So segmentation is the game, and only segmentation." Cracks, ridges and
how rubble distributes come after that is understood.

The ridge, risers, hold, fall, wear, master joints and clefts of the three
entries above are **parked**, not retracted. Nothing here uses them.

**The whole rule.** The face (12 wide, 4.5 high, leaning back 10 degrees)
is one piece. A piece is cut in two by a straight crack across its longer
way. A piece wider than the face is high is always cut again. Any other
piece is cut again with probability `again`, whatever its size. Nothing
under about 0.7 across is cut. Each piece stands a few centimetres in or
out with a narrow gap round it, only so it can be seen.

**Prediction:** low `again` gives a few big panels and nothing small;
high gives everything small; about 0.6 to 0.75 gives big pieces beside
nests of small ones. And that with every crack near upright or level it
would read as laid stone at any value.

**What came out** (`exp/face1-again.png`; six seeds counted, two shown):

| again | pieces     | share of face in the 3 largest | pieces of full height |
|-------|------------|--------------------------------|-----------------------|
| 0.3   | 4 to 12    | 0.44 to 0.86                   | 2 to 4                |
| 0.5   | 4 to 28    | 0.40 to 0.83                   | 1 to 4                |
| 0.7   | 29 to 59   | 0.40 to 0.63                   | 0 to 2                |
| 0.85  | 27 to 111  | 0.11 to 0.78                   | 0 to 2                |

- 0.7 is the one with large pieces and small together: one or two
  panels the height of the face, and the small pieces gathered in nests
  beside them, because they all come from one parent.
- Both halves of the prediction held. It does read as laid stone.

**Surprised:** how much one seed differs from the next at the same
number. At 0.5 one seed gives 4 pieces and another 27; at 0.85 one gives
27 and another 111. Whether the first few pieces crack decides nearly
everything, so the number alone does not set the look.

**Weak / open:**

- Every crack is near upright or level, so pieces are near rectangles.
- A crack always stops at the piece it is in; none runs through several.
- The count swings too much with the seed.

## rocks, face: which way a crack runs (`free`)

The user, on the first face sheet: "quadrilaterals aren't required, never
asked for that". Nothing in the rule asked for four sides either; they
came from every crack standing square across its piece.

**The change.** A crack stands square across the piece's own longest
way, turned by up to `free` degrees either side. `again` held at 0.7.

**A fault of mine first.** I took "longest way" as the direction of
greatest extent. For a near-square piece that is its diagonal, so even
at 12 degrees 29% of pieces were triangles and counts rose by half. The
longest way is now taken as square to the narrowest way. With that, 12
degrees gives the earlier sheet again (99% four-sided).

**Prediction:** 12 laid stone; 35 leaning four-siders, still in courses;
60 to 90 triangles and five-siders, with long thin points at 90.

**What came out** (`exp/face2-free.png`; shares over six seeds):

| free | pieces    | 3 sides | 4   | 5   | 6+ | face in the 3 largest |
|------|-----------|---------|-----|-----|----|-----------------------|
| 12   | 27 to 58  | 0%      | 99% | 0%  | 0% | 0.44                  |
| 35   | 37 to 66  | 16%     | 69% | 16% | 0% | 0.35                  |
| 60   | 47 to 79  | 22%     | 56% | 21% | 1% | 0.26                  |
| 90   | 42 to 69  | 26%     | 50% | 22% | 2% | 0.27                  |

- 35: the courses are gone, which I had not predicted. Large wedges
  and leaning four-siders, nests of small pieces between. The first one
  that does not read as laid.
- 60: mostly triangles to the eye; broken glass.
- 90: long slivers running most of the face's length. Thin.

**Surprised:** four-siders stay at half or more however free the crack
is, and almost nothing has six sides. A straight crack right through a
piece can only leave three-, four- and five-siders. Turning the crack
does not get past that; it takes a different kind of crack (one that
bends, or three that meet in a point).

**Weak / open:**

- Past about 40 degrees pieces go thin and pointed.
- No piece with many sides, for the reason above.
- Every crack still stops at the piece it is in.
- The largest pieces shrink as `free` grows (0.44 of the face down to
  0.27), so freedom is paid for in big chunks.

## rocks, face: four corners at least, and three cracks meeting

The user, on the crack-direction sheet: "That's somehow worse, how about
4 corners at least". The triangles and long points were what made it
worse. The `free` sheet stands as a record; 60 and 90 are not a way on.

**Two things, the first a ruling, the second the range looked at:**

- **Every piece has at least four corners.** A corner counts only if
  the sides either side of it are a real length (a quarter of the root
  of the piece's area). A break that would leave a piece with fewer is
  not made; another is tried, and if none will do the piece stays whole.
- **`three`**: the share of breaks that are three cracks meeting at a
  point inside the piece, about a third of a turn apart, instead of one
  crack through. Needed because one crack through a four-cornered piece
  that may not leave a triangle can only leave four-cornered pieces.

`again` 0.7 and `free` 35 held.

**Prediction:** at 0 all four-cornered and leaning, calmer than the
35-degree sheet but back toward laid stone; with three-way breaks
five- and six-cornered pieces and fewer long straight lines; at 1 an
even net of cells.

**What came out** (`exp/face3-corners.png`; shares over six seeds):

| three | pieces    | 4 corners | 5   | 6  | face in the 3 largest | breaks refused |
|-------|-----------|-----------|-----|----|-----------------------|----------------|
| 0     | 39 to 63  | 100%      | 0%  | 0% | 0.32                  | 4              |
| 0.35  | 51 to 90  | 82%       | 18% | 0% | 0.26                  | 5              |
| 0.7   | 52 to 92  | 74%       | 26% | 0% | 0.30                  | 2              |
| 1     | 55 to 93  | 72%       | 27% | 1% | 0.32                  | 0              |

- 0: leaning four-siders, no points. Not laid stone: the 35 degrees of
  turn is enough to keep courses from forming. Calmer, as predicted.
- 0.7 and 1: a piece the height of the face beside mid-sized blocks and
  nests of small five-cornered ones. Cracks end on each other at
  three-way meetings rather than running on as lines.
- 1 is not an even net. The size spread from `again` survives it.

**Surprised:** six corners still almost never. Three cracks in a
four-cornered piece give one five and two fours, and the fours then
breed fours. And that the largest pieces do not shrink as `three` rises,
unlike with `free`.

**Weak / open:**

- A few long thin four-cornered strips, mostly along the face's foot
  and top (seed 7 at 1).
- The nests of small pieces are close to a net of cells.
- The piece count still swings with the seed (52 to 92 at one setting).
- Every crack still stops at the piece it is in.

## Rocks: a segment is a facet, not a tile (`runs/029-rocks/crag.js`)

**Ruling.** After the four-corner sheet: "you know what a cliff looks
like, clearly a whole slew of requirements that I'm not aware I even
asked are limiting you". The requirements were mine: straight cracks
only, convex pieces, cutting in two, and above all a flat panel whose
pieces all face the same way.

**First try, kept as a record** (`wall.js`, `exp/wall1-first.png`).
Bedding lines across the face, joints per bed, cells merged into chunks
with a long-tailed size spread, each chunk one flat front standing out
further the bigger it is. Outlines stepped and were no longer convex,
and three chunks held 0.5 to 0.7 of the face. It still read as plates
on a panel: every front parallel to the face, every step square to it,
so no two surfaces caught the light differently. The fault was not in
how the face was divided but in what a piece was.

**Rule now.** A piece is a block with several faces, and the face of
the cliff is whatever stands furthest out.

- Blocks of every size, areas from a long-tailed spread (`alpha`),
  thrown anywhere on the face; a block may be as tall as the face. A
  grid of small ones underneath so nowhere is bare.
- Every block is bounded by the same sets of planes, each scattered: a
  front turned `yaw` off the face, a side where the front turns into
  the hill, a steep drop at the far end, a ledge on top, an underside.
- A block stands out further the bigger it is (`proud`), give or take a
  share of its own size (`rough`).
- At each point the surface is the block furthest out. Cut exactly:
  each plane kept where it is its block's lowest and no block is
  higher. Nothing else: no noise, no wear, no rubble.

**Predicted:** broad faces at a shared turn where the big blocks stand,
small blocks seen only in the seams between them. Feared: an even
speckle of small blocks over everything, and slivers where two big
blocks cross.

**What came out** (`exp/crag1-seeds.png`, six seeds and two side views;
430 to 500 blocks thrown, 88 to 161 seen):

- Broad faces with a side face and a ledge each, dark undersides, and
  nests of small blocks in the hollows between and under them. The
  small ones do gather in the seams; no even speckle.
- `alpha` (`exp/crag2-alpha.png`, seed 13; other seeds agree):

| alpha | blocks seen | face in the 3 largest | as tall as the face | seen area in blocks under 0.5 |
|-------|-------------|-----------------------|---------------------|-------------------------------|
| 0.6   | 11 to 55    | 0.48 to 0.83          | 2 to 4              | 0 to 0.07                     |
| 0.8   | 46 to 67    | 0.39 to 0.56          | 1 to 3              | 0.07 to 0.11                  |
| 1.0   | 63 to 77    | 0.39 to 0.54          | 1 to 4              | 0.09 to 0.12                  |
| 1.3   | 104 to 133  | 0.37 to 0.44          | 1                   | 0.16 to 0.20                  |
| 1.8   | 169 to 215  | 0.20 to 0.30          | 0                   | 0.26 to 0.36                  |
| 2.6   | 251 to 270  | 0.10 to 0.11          | 0                   | 0.30 to 0.40                  |

  0.6 is a few slabs and nothing between. 1.0 to 1.3 has one mass the
  height of the face, hanging slabs beside it and nests below them. At
  1.8 one face stands in a field of small blocks; at 2.6 the field is
  all there is. Default 1.2.
- `proud` (`exp/crag3-proud-yaw.png`): at 0 size no longer decides who
  is in front and small blocks break up every broad face. 1.0 kept.
- `yaw`: 0 to 16 differ little from the front. 30 broke: one front
  runs the whole right half of the face as a single plane.

**Surprised:** how much comes from so little. Throwing blocks with no
regard for each other and keeping the front gives seams, nests and
hanging slabs without a rule for any of them. And the order blocks are
thrown in does not matter.

**Broke / fixed:** small blocks poking through the middle of a broad
face when their scatter was a fixed amount; scatter is now a share of
the block's own size. Hair gaps between pieces of one facet showed
daylight as dots; a dark sheet behind hides most, some remain at a
distance.

**Weak / open:**

- Mid-sized blocks still sit in the middle of a broad face like a plate
  laid on it (seeds 3, 13).
- Large slabs hang with a hollow under their whole width; nothing asks
  a block to rest on anything.
- Shallow diagonal creases where two broad fronts cross at nearly the
  same depth.
- The foot is one straight line and the top nearly level.
- It is a relief over the face: from the side the depth is about one
  unit and the ends are flat cuts. No true overhang.
- Whether a mass spans the face depends on the seed (none in four of
  six seeds at 1.2).
- All faces are close in tone under this light.

## rocks, crag: the first attempt restored (two changes retracted)

**Ruling.** Shown the first crag picture (seed 3, before any tuning):
"Your first attempt was the best one actually".

**Retracted**, both from the entry above:

- *Scatter as a share of the block's own size.* It was brought in to
  stop small blocks poking through a broad face. It also flattened the
  nests: small blocks all came to sit at nearly one depth, and the big
  ones wandered more. Scatter is again one amount (`rough` 0.25) for
  every block.
- *Default `alpha` 1.2.* Back to 1.0. At 1.2 most seeds had no mass
  the height of the face (four of six); at 1.0 four of six do.

The picture is the same as the first to within 310 of 784,000 pixels;
the difference is the dark sheet behind, which stays.

**What the two changes had cost** (`exp/crag4-first.png`, six seeds at
the restored setting, beside `exp/crag1-seeds.png`): fewer and broader
faces, more of them the full height, and seams whose small blocks stand
at visibly different depths, so the hollows have depth of their own.
Both changes had been made to remove a fault seen in one place, and
each took something from the whole face to do it.

**Still weak at this setting:** seed 7's broad fronts cross in long
shallow diagonals; seed 11 has one front running out past the foot at
the right; seed 3 keeps a low flat shelf along the foot at the left.

## rocks, crag: an outside review, and what the fill-in grid is doing

A second model was asked to challenge `crag.js`. Its points, checked
against the code:

- **The nests are mostly the grid, not the thrown blocks.** Right, and
  it corrects the entry two above, which said the small blocks "gather
  in the seams" by occlusion alone. A grid block has area about 0.65,
  which by the size rule stands at about 0.3 of `proud`. At `alpha` 1.0
  three in four thrown blocks are smaller than that and so stand behind
  it. Measured on six seeds: of 130 to 187 thrown blocks smaller than a
  grid block, 8 to 33 are seen; of 41 to 75 small blocks seen, 21 to 37
  are grid blocks. The grid holds 0.10 to 0.21 of the seen area.
- **A broad front sweeps more depth than size buys.** Right. `recede`
  lets a front fall 1.2 across its width, `proud` is 1.0, so the far
  end of the largest block stands lower than a mid-sized block's
  middle. That is where the plates on broad faces come from, not from
  scatter. Not yet tried as a range.
- **Undersides are twice as tall as ledges** (`under` 2.2 against
  `ledge` 4.5), and nothing sets a block further back the higher it is.
  Both right as readings of the code; whether they are faults is for
  looking, not for the numbers.
- **"No true overhang" was wrongly put.** The face leans back 10
  degrees, so every underside already faces down. What a relief over
  the face cannot have is a hollow cut in behind a block, or real ends.
- Skirt walls drawn twice with one normal, the dark sheet standing in
  front of the deepest rock, a clamped width still credited at its
  unclamped area: true, small, none visible in the sheets.

**Range run on the first point** (`exp/crag5-grid.png`, seeds 3 and 13;
`gridAt` sets the grid at a depth of its own, default unchanged).
Predicted: with the grid set back the seams would empty into dark
hollows or show a wider spread of small sizes.

| grid stands | blocks seen | of them grid | small blocks seen |
|-------------|-------------|--------------|-------------------|
| by its size | 57 to 83    | 26 to 37     | 41 to 59          |
| at 0        | 50 to 83    | 17 to 25     | 37 to 62          |
| at -0.4     | 44 to 69    | 3 to 7       | 29 to 46          |
| at -0.8     | 40 to 63    | 0 to 3       | 26 to 40          |

**Surprised:** the picture hardly changes. Half the small blocks go and
the face reads the same from here; the seams are a little plainer and
no hollow opens. The grid is half the count and little of the look. So
the count of small segments was a poor judge of the face, and the
review's "the grid is hijacking the segmentation" holds for the numbers
more than for the eye. Default left as it was.

**Open, from the review, each a single rule to try in turn:** `recede`
against `proud`; setting blocks back with height; `ledge` against
`under`; letting block tops set the skyline.

## rocks, crag: how far a wide front may fall away (`recede`)

**Ruling on the review above:** "Gemini is not your master. He's just
something that riffs and helps you get out of a rut." The entry above
reads as a list of verdicts; it should be read as one idea taken from a
riff and tried. This is that idea.

**Idea:** plates on broad faces come from a wide front falling away
further (1.2) than size makes it stand out (1.0).
**Predicted:** less falling away keeps broad faces whole but flattens
them toward the face, back to plates on a panel.

**What came out** (`exp/crag6-recede.png`, seeds 3 and 13, `recede`
0.3, 0.6, 1.2, 2.4): the idea is wrong and the prediction's second half
is what happened. At 0.3 the broad fronts lie parallel to the face and
to each other, and every block a little further out shows as an
outlined rectangle on them: more plates, not fewer (seed 3, right
half). 1.2 and 2.4 are nearly the same picture, since at 16 degrees of
turn only a block wider than about 4 is held back at all. Counts barely
move (75 to 89 blocks seen on seed 3 across the range).

**So:** the turn of the fronts is what hides one block on another, by
giving the two different light and a slanting line where they cross. A
plate shows where two fronts are nearly parallel. Default left at 1.2.

## rocks, crag: more than five faces to a block (`more`, `cutAt`, `cut`)

**Ruling.** "I'd say the main problem is that the 4 corners is still
strongly enforced, whereas if you allowed more faces, even occasionally
you'd get something more interesting." True of the code: every block
was front, side, drop, ledge, underside, so every front had four
corners. Measured before the change: all of 57 to 83 fronts seen, four
corners.

**Rule.** A share of blocks (`more`) have one to three further planes
(six in ten have one, three in ten two, one in ten three). Each starts
on a line across the front at any angle, some way out from the block's
middle toward its edge (`cutAt`, as a share of that way), and beyond
the line the front falls away, anywhere from gently to steeply (`cut`,
0.3 to 4). The blocks themselves are unchanged by it: the same seed
gives the same blocks with or without.

**Predicted:** corners cut off the fronts; some fronts split in two
along a slanting ridge. Feared: broad faces lost to a scatter of
slanting chips.

**What came out.**

- `more` with the line near the edge (`exp/crag7-more.png`, 0, 0.25,
  0.5, 1; line at 0.45 to 0.9): fronts with five corners go from none
  to about a third at 0.5 and two thirds at 1, six corners to about
  one in eight. To the eye it is slight: corners nicked, a slab's lower
  edge now slanting. The big masses still read as upright rectangles.
- Where the line sits (`exp/crag8-cutat.png`, `more` 0.6): moved in
  to 0.2 to 0.8, a cut takes a real share of a front. A block the
  height of the face gets a slanting top; a broad front gains a second
  large face turned another way and a ridge between them. Through the
  middle (0 to 0.6) broad faces break up into slanting pieces and the
  three largest blocks' share falls (0.47 to 0.32 on seed 3).
- Six seeds at `more` 0.5, line 0.2 to 0.8 (`exp/crag9-faces.png`):
  faces seen rise from 196-385 to 231-436; the three largest blocks'
  share holds on five seeds of six (seed 3: 0.47 to 0.36); blocks the
  height of the face unchanged on all six.

**Surprised:** counting corners of the front misleads. Moving the line
inward gives FEWER five-cornered fronts (41 to 34 of the seen blocks on
seed 3), because a deep cut leaves a four-cornered remainder, yet the
face is plainly more varied: the gain is in the new face, not in the
old one's corner count. Also more blocks are seen (75 to 102 on seed
3): a cut front uncovers what stood behind it.

**Default now** `more` 0.5, line 0.2 to 0.8. `more: 0` gives the face
as it was.

**Weak / open:** seeds 11 and 17 change little, since their cuts fall
on blocks that are mostly hidden. The cut lines take any angle, unlike
every other plane here, which belongs to a shared set; nothing has been
tried on giving them a set of their own. Some cuts leave a thin
slanting sliver beside a ledge (seed 19, upper right).

## rocks, crag: blocks that crowd each other are moved by it (`press`)

**Ruling.** "even more urgent is to make it feel like the different
outcrops are shirking up against each other rather than the idea that a
thin laser cut through polystyrene arbitrarily. These are geological
forces that have been fighting each other for millions of years, and
... the front fell off showing us the silent mayhem underneath."

Until now a block was thrown and never answered its neighbours; the
face only kept whichever was in front. That is the brief's second rule
left unkept: where two bodies meet, both are moved.

**Rule.** Two thrown blocks whose ground overlaps, and that stand at
about the same depth (`rival` 0.35), part along the shorter way out of
each other; the smaller gives more. The shove lands where they overlap,
which is off each block's middle, so it also turns the block in the
face, ledge and sides and all (`turn`, never past 30 degrees), and each
front rises toward the contact (`lift`). All pairs are worked out at
once and applied together, four times, so the order of the blocks does
not matter. The fill-in grid is not moved. `press` scales the whole.

**Predicted:** big masses hardly move and stay upright; the mid and
small blocks on their flanks are turned so ledges no longer lie level;
a raised lip where two meet. Feared: a heap of tilted crates.

**What came out** (`exp/crag10-press.png`, seeds 3 and 13, `press` 0,
0.5, 1, 2; `exp/crag11-pressed.png`, six seeds at 1 with two side
views). Turn of the blocks seen, median and nine-in-ten, six seeds:

| press | median turn | nine in ten under | blocks seen | face in the 3 largest |
|-------|-------------|-------------------|-------------|-----------------------|
| 0     | 0           | 0                 | 64 to 109   | 0.34 to 0.52          |
| 0.5   | 1 to 3      | 6 to 9            | 60 to 107   | 0.34 to 0.53          |
| 1     | 2 to 5      | 8 to 17           | 54 to 102   | 0.32 to 0.57          |
| 2     | 4 to 8      | 20 to 30          | 54 to 113   | 0.32 to 0.61          |

- At 1 the largest masses lean a few degrees and one against another;
  slabs beside them are turned 10 to 17 degrees, so their ledges and
  undersides run at slants that differ from block to block; wedge-shaped
  dark gaps open between two that have turned apart (seeds 3, 11, 17).
- At 2 the small blocks reach the 30 degree stop and the seams become a
  heap; the large masses still stand.
- Not a heap of crates at 1: turn is small where blocks are big, and
  large where they are small and crowded.

**Broke, twice, both the same fault.** The rise toward a contact is
added to every plane of a block alike. A block whose gentlest side fell
away more slowly than the rise then had no end on that side and ran
across the whole face (first sheet: 25 blocks seen of 102, one holding
0.8 of the face). Capped first at a fixed slope, which missed blocks
whose side was already nearly level with the front as thrown (one in
seed 13 had a side falling only 0.2); now capped at half of what the
block's own gentlest side falls. That such nearly endless blocks exist
unpressed is a fault of the throw (side slope is set against the front,
and its scatter has a long low tail), left as it is.

**Surprised:** how much pressing changes which block is in front. Two
large blocks that stood on the same ground part, and a third that was
hidden behind both shows (seed 13: a square slab at the lower right
that was not seen before).

**Weak / open:**

- Where two blocks meet is still a knife line where one plane crosses
  another. They have moved because of each other, but nothing at the
  meeting itself shows it: no shared plane, nothing crushed between.
- The raised lip is too slight to see from the front.
- Seed 19: one broad front runs out past the left end and the foot.
- Seed 7 stays flat: three broad fronts nearly parallel, hardly turned.
- A square plate still sits on a broad front (seed 3, centre).
- The further faces from the last entry still take any angle; giving
  them a shared direction is not yet tried.

**Default now** `press` 1. `press: 0` gives the face as it was.

## rocks, crag: an intrusion costs a broken strip (`shatter`)

**Ruling.** "I think the points where one face intrudes on another
should come at a cost. like sub fractures or something."

**Rule.** For each pair of thrown blocks on the same ground at about
the same depth, the cost is how far one stands into the other, and the
smaller block bears the larger share of it. For its two heaviest costs
(if heavy enough) a block loses a strip along the side facing that
intruder, as deep as the cost times `shatter`. The strip is broken
crosswise into two to five fragments, each sunk a little, tipped toward
the intruder and jostled. Between the block and its fragments, and
between fragment and fragment, a crack 0.05 wide stands open. Costs are
measured as the blocks were thrown; the strip is placed where the
blocks stand after pressing.

**Predicted:** the largest masses stay whole; mid-sized blocks get a
broken edge of a few fragments facing what bore into them; cracks read
as dark lines running away from a contact. Feared: every block edged
with the same row of teeth.

**What came out** (`exp/crag12-shatter.png`, seeds 3 and 13, `shatter`
0, 0.15, 0.3, 0.6; `exp/crag13-shattered.png`, six seeds at 0.3):

| shatter | blocks seen | blocks broken | fragments seen | face held by fragments | face in the 3 largest |
|---------|-------------|---------------|----------------|------------------------|-----------------------|
| 0       | 54 to 102   | 0             | 0              | 0                      | 0.32 to 0.57          |
| 0.3     | 127 to 165  | 11 to 25      | 39 to 81       | 0.08 to 0.37           | 0.24 to 0.43          |

- Where it shows it reads as rock that has broken under load: a net of
  open cracks across the middle of the face, wedge and trapezoid
  fragments at slightly different depths and tips (seeds 7, 11, 13).
- The prediction that the largest stay whole was wrong. Two large
  blocks on the same ground are near equals, so they split the cost
  and both break. On seeds 7 and 13 the share of the three largest
  falls by about 0.2, and seed 13 loses one of its two masses the
  height of the face.
- Seeds 3 and 19 hardly change: their fragments are mostly behind
  other blocks.

**Broke:** nothing ran away this time; fragments carry the same cap on
tipping as the pressed blocks.

**Weak / open:**

- Rows of teeth, as feared, where a long strip is cut into near-equal
  pieces (seed 7, the slab across the middle: five tiles in a row).
- A break can show with no intruder in sight. The cost is counted
  between blocks as thrown, and the intruder may since have been
  shoved aside or be hidden, so some cracks cross a broad front with
  nothing bearing on it.
- Every crack is the same width and every fragment is broken once;
  nothing is finer close to the contact than away from it.
- How much breaks swings with the seed (0.08 to 0.37 of the face).
- Near-equal large blocks breaking each other costs the face its
  largest masses, which is the contrast this whole exercise is about.

**Default now** `shatter` 0.3. `shatter: 0` gives the face as it was.

## rocks, crag: the broken strip retracted; where pointed faces come from

**Ruling.** On the sheet of broken strips: "No that's a step back.
Triangles never feel natural." This is the second time (the first:
"how about 4 corners at least"). Taken as standing: no piece of the
face should come to a point.

**Retracted:** `shatter` as a default (entry above). It stays in the
code, off. Its strips were aimed straight at the intruder and turned up
to 12 degrees, and its cross breaks up to 18, so fragments were wedges.

**A measure, with its limits.** Each face as seen (the visible pieces of
one plane of one block, taken together) is called pointed if it is
convex and has a corner under 45 degrees. Faces that are not convex are
not judged, and a sliver too small to notice counts the same as a wedge
a third of the face high, so the share of area is the number to read,
and the sheet before either. Six seeds, summed:

| rules on                      | faces seen | pointed | pointed share of area |
|-------------------------------|------------|---------|-----------------------|
| thrown blocks only            | 804        | 124     | 3.3%                  |
| + further faces, any angle    | 943        | 144     | 4.0%                  |
| + pressing                    | 873        | 149     | 4.3%                  |
| + broken strips, aimed        | 1166       | 176     | 7.0%                  |
| + broken strips, own way      | 1210       | 152     | 4.9%                  |

- Pointed faces were there from the first attempt. Most are sides,
  ledges and undersides (111 of 124): the step between a block and
  what stands behind it tapers to nothing wherever the two fronts are
  not parallel. Fronts themselves are rarely pointed (9).
- Further faces and pressing each add a little. The aimed strips nearly
  doubled the pointed area, and their fragments are the largest single
  group (52). That agrees with the eye.

**Tried: strips along the block's own directions** (`aim: 'own'`,
`exp/crag14-aim.png`, seeds 13 and 7: none, aimed, own). The strip is
taken off whichever of the block's own four sides most faces the
intruder, and broken square across. Fragments are four-cornered and
none of the large wedges remain; pointed area falls from 7.0% to 4.9%.
What is left of the fault: rows of near-equal pieces along a long strip
(seed 7), and the same loss of the largest masses (three largest hold
0.33 against 0.43). Off by default until judged.

**Tried: further faces along two shared directions**
(`cutDir: 'set'`, `exp/crag15-cutdir.png`, seeds 3, 13, 11). The cliff
has one direction a little off upright and one a little off level; a
further face must follow one of them and cross the front from one side
to the opposite side, never take a corner. Predicted: fewer pointed
faces, since a corner taken off is a three-cornered face. Result:
pointed further faces fall from 25 to 16, but more of them are seen
(107 to 135) and the pointed area hardly moves (4.3% to 3.9%). The
sheets differ without one being plainly better. Left at any angle,
which is what was last looked at and let stand.

**So:** the pointed faces that offend are the large ones, and those
came from the aimed strips. The small tapering steps were always there
and are a consequence of fronts turned against each other, which is
also what makes the face read as rock.

## rocks, crag: the cost of an intrusion is not a subdivision

**Ruling.** On the strips broken along a block's own directions and the
shared-direction faces: "These are strong regressions. The subfractures
clearly can't be subdivisions in that sense."

**Retracted:** the strip broken along the block's own directions, as a
thing to build on (entry above, "Tried"). It has four-cornered pieces
and is still wrong, so corners were never the whole of it: dividing a
block by lines and standing the pieces apart is cut polystyrene whatever
the pieces' shape. It is the same fault as the tiled face this work
began with. `shatter` stays in the code, off, marked retracted.

**Tried and dropped: the cost paid in thrown blocks** (`crush`,
`exp/crag16-crush.png`). Nothing divided; smaller blocks thrown where
two blocks meet, more the deeper the intrusion. Predicted nests that
hide the line where one plane crosses another; feared plates along
edges. First run: the small blocks fell anywhere on the ground two
large blocks share, which is most of a broad face, and sat on it as
plates. Second run: each had to straddle the line where one front gives
way to the other. They then stood in a row along that line, like studs
on a seam. Dropped, off, left in the code as a record. What it shows:
adding separate pieces at a contact reads as things put there, however
they are placed.

**Rule now: the block gives way** (`chip`). An intrusion costs the
block its plain front and nothing else; nothing is cut off and nothing
added. For its two heaviest intrusions, a block's front gains one to
three further faces along its own side that most faces the intruder.
Each starts on a line along that side (within 8 degrees), set in from
where the intruder's edge now is by up to the cost, and falls away
toward the intruder. This is the earlier "more faces" rule given a
cause and a direction: the same kind of plane, placed by what bears on
the block.

**Predicted:** blocks with shoulders turned toward their neighbours;
steps between blocks softened into two or three faces; large masses
unchanged in extent. Feared: every block rounded the same way, and
thin tapering strips.

**What came out** (`exp/crag17-giveway.png`, seeds 3 and 13, `chip` 0,
0.4, 0.8, 1.6; `exp/crag18-givenway.png`, six seeds at 0.4):

- Blocks read as bodies of several faces that have yielded on the side
  where another stands: a mass leaning on its neighbour now turns a
  shoulder to it (seed 3, right; seed 13, left). No cracks, no pieces.
- 23 to 38 of the 86 to 112 blocks seen have given way at 0.4. Three
  largest hold 0.33 to 0.46 of the face against 0.32 to 0.57 before;
  blocks the height of the face 11 against 9 over six seeds, so the
  large masses stand.
- Above 0.8 nothing more changes: the cost is capped at half the block.

**The pointed measure disagrees with the eye, and is reported as is:**
pointed share of area rises from 4.3% to 6.4% at 0.4 (8.2% at 0.8).
The new pointed faces are the further faces themselves (25 to 65):
strips that taper where their line, turned a few degrees, runs out
against the block's edge. Large pointed faces (over 0.5 in area) go
from 5 to 7 over six seeds. So the feared tapering strips are real and
mostly small.

**Weak / open:**

- Seed 19, lower left: one long wedge along the foot. Seed 11, right:
  two long tapering faces. These are large enough to see.
- A block that gives way on a side where it is hidden pays nothing
  that shows; a third of the faces added are not seen.
- The lines are within 8 degrees of the block's side. At 0 they could
  not taper; not yet tried.

**Default:** `chip` 0 until looked at.

## rocks, crag: blocks that bend (`morph`)

**Ruling.** "Now let's see if we can morph the blocks themselves.
giving them turns and articulation but only subtle."

Until now a block was one rigid crate: one front plane, straight sides,
whatever was done to it afterwards.

**Rule.** Seven in ten of the blocks at least 1.0 long bend at one
joint across their length (three in ten of those over 2.5 long, at
two). Beyond a joint the block is turned in the face (up to 6 degrees),
its front is folded about the joint line (slope up to 0.07, about 4
degrees), and it is up to 6% wider or narrower. `morph` scales the
three together; 1 is those figures. The front before a joint and the
front after it are the same height all along the joint line, so the
surface bends there with no step, gap or crack. It is made as two or
three convex parts that end on the joint, but it is one body, moved,
pressed and counted as one.

**Predicted:** at 1, sides with a slight kink and broad fronts in two
tones across a shallow crease, hardly noticed from the usual distance;
exaggerated, crooked columns. Feared: creases reading as cracks, and
small steps where a turned part no longer lines up with the one before.

**What came out** (`exp/crag19-morph.png`, seeds 3 and 13, `morph` 0,
1, 2, 4; `exp/crag20-morph-near.png`, nearer view at 0 and 2). Six
seeds: 124 to 133 of about 520 blocks seen are bent at every setting;
the three largest blocks' share (0.43) and the count of blocks the
height of the face (9) do not move from 0 to 2.

- 1: as predicted, close to invisible at the usual distance. Outlines
  of the larger blocks are no longer made of two straight parallel
  sides; a few upper corners have moved.
- 2: seen without looking for it. A tall block's upper half stands a
  little off its lower half; a large mass's edge changes direction
  part way down (seed 3, right); a slab's upper outline tips (seed 13,
  upper right).
- 4: no longer subtle. Blocks narrow visibly toward one end and the
  joints show as lines.
- The creases do not read as cracks: across a joint the front only
  changes tone slightly.

**What broke, small:** where a part beyond a joint is narrower or
turned, its side no longer meets the side before it, and a shoulder or
a notch a few hundredths deep shows at the joint (near view, seed 13,
the tall block at centre). It is the feared step. It reads as a joint
in the block, but it is a small dark mark that was not asked for.

**Also fixed here:** the dots along the joins between pieces of one
face. Each piece is now drawn a hair larger in its own plane. This is
drawing only; the cut is unchanged.

**Weak / open:**

- "Subtle" may be too subtle at 1 to be worth having; 2 is the least
  that shows from the usual distance.
- A joint always runs across the block's longer way. A block never
  bends about its length, and never twists.
- Further faces do not turn with the part they are on, so that they
  stay level across the joint.

**Default now** `morph` 1. `morph: 0` gives rigid blocks.

## rocks, crag: outcrops, and small rock only where they meet

**Ruling.** "It's gotten too diffuse and noisy, we're not making clear
choices."

**Looked at first.** The first version beside the default of the entry
above, and each added rule alone on the first version. The first
version had one grain: every block upright, every ledge level, every
front facing nearly the same way. Each rule added since acts on every
block a little, each with its own random sign: a further face at any
angle on half the blocks, a turn of 3 to 11 degrees on every pressed
block, a bend on a quarter. Summed, every edge runs its own way and
every front faces its own way. Six seeds, faces under 0.2% of the cliff
each: 207 in the first version, 270 after the three rules; share of the
cliff held by faces of 5% or more: 0.40 down to 0.29.

So the fault is where the variation was put: in every block, a little.

**Two rules, each a choice of where things differ.**

1. `bodies` (3). The cliff is three bodies of rock. Two lines cross the
   face, each leaning up to about 30 degrees off upright; a block
   belongs to the body its middle lies in. A body has one attitude that
   all its blocks share: how far its grain is turned in the face
   (`bodyTilt`, about 10 degrees either way), which way its fronts
   face, how far it stands forward or back (`bodyStep`). Blocks differ
   between bodies, not within one.
2. `sort` (1). Within `band` (0.7) of a line between bodies no block of
   area `bigFrom` (1.0) or more is thrown, and further in none smaller.
   Rock is broken small where bodies meet and whole inside them.

`plain` (0.55) is also there: below that size a block gets no further
face, no rise toward a contact and no bend. And `turn` is 0: pressing
no longer turns a block, since the turn is now the body's.

**Predicted:** a few bodies that can be told apart by the run of their
ledges, calm inside, with a band of small blocks along each line where
two meet. Feared: the band reading as a straight filled seam.

**What came out** (`exp/crag21-outcrops.png`: seeds 3, 13, 7; before,
outcrops alone, outcrops and sorted, and that with the three earlier
rules back on the large blocks. `exp/crag22-outcrops-seeds.png`: six
seeds at the new default).

- Outcrops alone hardly read. Ten degrees between one body's ledges and
  the next is lost among the small blocks, and the step in depth does
  not show from in front. Prediction wrong for this rule by itself.
- Sorting is what clears the picture. Six seeds: blocks seen 86 to 68,
  faces under 0.2% each 270 to 169, share held by faces of 5% or more
  0.29 to 0.45, pointed area 4.8% to 3.8%. Seed 13 is three masses and
  little else; seeds 7 and 11 have calm slabs with a broken patch
  beside them.
- No straight seam: the small rock comes as patches, since the large
  blocks reach over the lines from both sides.

**Surprised:** how little the shared attitude does alone, and that once
the small blocks are gone from inside a body its tilt does show (seed
11, the leaning slabs at centre).

**The three earlier rules on this base**, each alone, large blocks
only: pressing without turn keeps the picture clear and deepens the
shadow between masses; a bend at strength 2 is mild; further faces at
any angle put a slanting crease across a mass and bring back pointed
faces (seed 7, centre). All three together are less clear than none
(fourth column).

**Weak / open:**

- Large fronts are now bare, and where several lie at about the same
  depth they read as flat overlapping sheets (seed 19).
- The broken rock is a patch, not yet something that follows the
  meeting of two bodies.
- Whether a cliff has two, three or four bodies is fixed at three.
- Bodies differ in tilt by chance only; two neighbours can come out
  nearly alike.

**Default now:** `bodies` 3, `sort` 1; `more`, `press` and `morph` 0.
The three are kept as switches, to come back one at a time. The
defaults of the entry above are `bodies: 0, sort: 0, plain: 0, turn: 1,
press: 1, more: 0.5, morph: 1`.

## rocks, crag: the whole cliff bent along very long curves (`sway`, `bow`)

**Ruling.** "What I would like now is very large curves, so in reality
it only means a few degrees curvature across the current wall you
have. [...] a long time ago, when things were cooling, things were
swaying and sagging tectonically [...] The curves can run in any
direction but this is the opportunity to add character and cohesion
and flow to it."

**Rule.** The finished cliff is bent, all of it together, along two
folds, each in a direction drawn at random and each 1.2 to 3 times the
wall's diagonal long, so the wall holds a fifth of a wave to most of
one.

- `sway`: in the face. Along the fold's direction everything is turned
  a little more the further along it lies; every line across the wall
  runs in one shallow arc or a slow S. The figure is the difference in
  turn between the two ends of the wall, in degrees.
- `bow`: in depth. Along another direction the face swells out and
  sinks in; the figure is the difference in slope end to end.

It is done to the finished surface, not to the blocks one by one, so
nothing moves against anything else: no new gap, overlap or face.
Edges are drawn in short steps so that they can curve, and each point
of a front is lit as the bent surface faces there, so a large front is
very slightly curved, with its edges still sharp. The wall is let down
by as much as the bend raised its foot.

**Predicted:** at a few degrees, nothing seen on any one block, but
ledges at one end of the wall running at a different angle from those
at the other; at fifteen, long edges visibly curved. Feared: lost
among the blocks' own scatter of directions, which is larger than the
bend.

**What came out** (`exp/crag23-sway.png`: seeds 13, 11, 7 at 0, 8 and
15 degrees of both; `exp/crag24-sway-parts.png`: from the side, each
fold alone at 15; `exp/crag25-sway-seeds.png`: six seeds at 8).

- 5 degrees: there, but found only by comparing.
- 8: the long edges show it. The top edge of a slab that runs most of
  the wall's width is an arc; the sides of a mass the height of the
  face lean and curve together; the top outline of the wall rises and
  falls once. Large fronts shade slightly from one end to the other.
- 15: plain. Everything leans along one curve, and it reads as one
  body of rock that was bent before it broke.
- The fear did not hold where it mattered: the sorted cliff's large
  blocks have long edges, and a long edge shows a curve that no number
  of short ones would.
- The fold in depth is the weaker of the two from in front; it shows
  as the change of shade over large fronts and, from the side, in the
  outline.

**Surprised:** how much the fold's direction decides. Across a long
level slab (seed 13) it makes a sagging beam; along a set of leaning
slabs (seed 11) it fans them.

**What broke:** the outline of the wall bends with the rock, since the
wall is a patch with ends. At 15 the top corners drop and the ends
lean, and the wall reads as a bent slab of cliff, not a stretch of a
longer one (seed 11). At 8 it passes.

**Weak / open:**

- One fold of each kind. Two in the face, crossing, might be the
  "sway" over the "sag".
- The bend is the same for all three bodies. If the bodies broke and
  tilted after the bending, each could carry its own piece of the
  curve, displaced; not tried.
- Fold directions (degrees from level, share of a wave across the
  wall), in face / in depth: seed 3: 173, 0.45 / 90, 0.19; 7: 77, 0.2 /
  117, 0.3; 11: 99, 0.32 / 65, 0.4; 13: 130, 0.3 / 70, 0.29; 17: 164,
  0.44 / 100, 0.2; 19: 6, 0.33 / 37, 0.8.

**Default now** `sway` 8, `bow` 8. `sway: 0, bow: 0` gives the cliff
of the entry above, drawn exactly as before.

## rocks, crag: each outcrop carries its own piece of the curve (`slip`)

**Ruling.** "give each outcrop its own displaced piece of the curve".

**Rule.** The rock was bent first and broke into its bodies afterwards,
and each body has since turned and slid. So a body does not carry the
stretch of the curve that lies where it now stands but another one:
the stretch `slip` further along (half to one and a half times that,
in any direction), turned as far as the body's grain is turned. Each
body is left standing where the whole cliff's curve puts its middle,
facing as that curve turns it there; what differs from body to body is
how it is bent about its own middle. Each body is worked out whole, as
if the others were not there, bent its own way, and where two then
overlap the one in front shows.

**First attempt, broken.** Shifting the curve under a body without
holding the body's middle in place moved whole bodies by several
units: one cliff sank to a third of its height, another flew apart
(not kept as a picture). The curve's far reaches turn and move things
much more than the stretch the wall sits on. Hence the rule above: the
body keeps its place and takes only the shape.

**Predicted:** across a meeting of two bodies the long edges stop
running on in one arc: one side bends one way, the other the other way
or hardly. At 8 degrees, slight. Feared: gaps opening between bodies.

**What came out** (`exp/crag26-slip.png`: seeds 13, 11, 7, bend 8 and
15, one shared curve beside each body its own;
`exp/crag27-slip-seeds.png`: six seeds at the default).

- At 8 the difference from the shared curve is found only by
  comparing: a long slab's top edge runs straighter or leans the other
  way, a set of leaning slabs fans a little more.
- At 15 it shows: seed 13's long slab sags where under the shared curve
  it arched, while the mass beside it keeps its own lean; seed 11's
  left body swells apart from the rest.
- No gap between bodies in six seeds at 8, from in front or from the
  side.

**What it costs:** the one sweep across the whole wall. Under the
shared curve seed 7's top outline at 15 is a single arch; with each
body its own it is three shorter, flatter runs. Bodies gain character
and the wall loses some of its flow.

**What broke, at 15 only:** on seed 11 a sliver of a slab stands above
the wall's top at the left, where a body bent up past its neighbour.

**Weak / open:**

- At the strength asked for (a few degrees) this rule changes little.
  It would need a stronger bend, or longer bodies, to be seen without
  comparing.
- A body's piece of the curve is held at the body's middle, so two
  bodies still agree where their middles are and differ most at their
  far ends, not at their meeting.

**Default now** `slip` 4. `slip: 0` gives the one shared curve of the
entry above.

## rocks, crag: outside review; a body keeps its own facing, not only its own bend

**Ruling.** "Gemini?" An outside model was given the generator, the
two sheets of the entry above and the list of what is weak, and asked
to riff. Taken as a riff, not as verdicts.

**What it said that checked out against the code:**

- The form of `slip` in the entry above held each body to the shared
  curve in place AND in facing and slope at its middle. That leaves
  only the difference in how sharply the two stretches bend, a few
  hundredths across a body. This is why it could not be seen. Also,
  turning each body's stretch with the body's grain scrambled the one
  direction that the wall shares.
- Large fronts read as flat sheets by construction: the wider a block,
  the less its front may turn (`recede / w`), and every large block is
  set at nearly the same depth (`proud * g`, g close to 1).
- Sorting goes by a block's middle only, so a large block just outside
  the band reaches over the line and buries it. That is why the broken
  rock is a patch and not a trace of the meeting.
- The two dividing lines lean little off upright, so nearly every
  cliff is three upright bays; two lines can cross inside the wall and
  make a fourth small body; and nothing makes neighbours differ.
- The wall's own outline is a ruled box: level top, upright ends.

**Not taken:** that the bend should move blocks one by one and leave
their edges straight. Tried in thought before the bend was built: at a
few degrees a block-by-block turn is lost in the blocks' own scatter;
the long curved edge is what shows.

**Changed, one thing:** `slip`. A body is still left standing where
the shared curve puts its middle, but it now faces and slopes as its
own stretch does, and the stretch lies on the same folds as the
wall's. (`held: true` gives the form of the entry above, which is
retracted as the default: too slight to see.)

**Predicted:** at a meeting, lines change direction by a few degrees
and one front stands off the other in depth. Feared again: gaps.

**What came out** (`exp/crag28-slip-own-facing.png`, same layout as
`crag26`; `exp/crag29-slip-own-facing-seeds.png`).

- At 8 it can now be seen without the comparison, where a long edge
  meets a neighbour: seed 13's long slab lies a few degrees off the
  line of the mass beside it, where under the shared curve the two
  lean together.
- At 15 the bodies stand visibly at odds: seed 13's left body is
  turned up toward the right and stands off the ground at its far
  end; seed 11's bodies lean apart at the top.
- No gap between bodies in six seeds at 8, from in front or the side.

**Weak / open:** still slight at 8 on cliffs with no long edge near a
meeting (seed 7). The other points above are not acted on; each is a
rule of its own.

## rocks, crag: making the small rock follow the meeting of two bodies; three forms, none kept on

**Ruling.** "do the sorting fix, then the stepped layers". The fix, from
the review above: sorting goes by a block's middle, so a large block
lies over the line between two bodies and buries it; make large blocks
respect the line.

**Predicted:** a strip of small rock along each line, with the masses
of the two bodies facing each other across it. Feared: masses shrink,
since three bodies in this wall are each only about four wide.

**Three forms.**

1. `fit` (graded): a block's reach toward the nearest line must lie
   between `least` and `fit` times its middle's distance from it.
   Blocks small at the line, larger away from it.
   `exp/crag32-fit-graded.png`. **Broke the picture:** most of what is
   accepted sits near the lower bound, so the wall fills with middling
   blocks and the masses go (seed 11: the three largest hold 0.11 of
   the face, from 0.40). Off, kept as a record.
2. Cut at the line: a large block got one more plane, a wall along the
   line. Not kept in the code. The strip showed, but a mass crossed by
   a leaning line became a large three-cornered or wedge face (seed 13,
   lower right), and the straight slanting edges read as sawn. Pointed
   area on seed 11 rose from 2.9% to 6.5%.
3. `stop` (trim): the side of a large block that faces the line is
   moved in, its upright side or its top or foot, whichever costs
   less, until the block is `stop` clear of the line (negative: it may
   reach that far over). It stays four-sided. One that would lose more
   than half is not thrown. `exp/crag30-stop.png`: seeds 13, 11, 7, 3
   at off, -0.4, 0, 0.4.

**What the third form does.** The strip is there: at 0 a run of small
blocks follows the line between masses (seed 13 centre, seed 7 left of
centre). No pointed faces added. But six seeds, off / -0.4 / 0 / 0.4:
blocks seen 68 / 82 / 102 / 118; share of the three largest 0.44 /
0.33 / 0.30 / 0.28. Seed 13 loses the mass that held a third of its
face; seed 11 loses its run of leaning slabs. The fear held.

**Why:** the lines lean, so a block the height of the face cannot
stand beside one without being cut short or narrowed; and a body four
wide cannot hold a mass five wide. The masses that made the approved
picture are exactly the ones that lay over the lines.

**With two bodies** (`exp/crag31-stop-two-bodies.png`) the same rule
costs little (blocks seen 73 to 81 at `stop` 0) and seed 11 comes out
as one body of small level slabs against one of large leaning ones,
with a plain meeting. So the fix and the three-bay skeleton are at
odds; it is the skeleton that would have to give.

**Default:** `stop` off (`null`). The approved picture is kept.
`stop: 0` turns the third form on.

**Open:** fewer, wider bodies, or lines that lean more so bodies lie
over and under each other; then `stop` again.

## rocks, crag: large blocks in two layers (`layers`)

**Ruling.** "do the sorting fix, then the stepped layers". From the
review: large fronts read as flat overlapping sheets because each is
one plane and all stand at about one depth; let a large block come in
stepped layers, each stopping short of the one behind. It answers "the
front fell off".

(Correction to the entry above: blocks seen at `stop` 0.4 is 120, not
118.)

**Rule.** Half of the large blocks (`layers` 0.5; large as for `plain`)
stand in two layers. The outer layer has the block's own front and
covers 35% to 70% of it (`keep`); it ends on a line parallel to one of
the block's own four sides, any of them, with a wall sloped as that
side is. The rest of the block is the same front `shelf` (0.3) further
back. One body with a step in its face: nothing is parted from it and
nothing new is added beside it.

**Predicted:** a large front becomes two panels with a step between,
lit or in shadow as the step faces. Feared: plates stuck on a panel,
as the first wall of this run was; and a look of boarding where steps
repeat.

**What came out** (`exp/crag33-layers.png`: seeds 13, 7, 19, 11, 3;
off, half set back, half standing forward, all standing forward.
`exp/crag34-layers-seeds.png`: six seeds at the default;
`exp/crag35-layers-side.png`: the same from the side).

- First run, every large block, up to three layers: the boarding
  feared. Two steps on one side of a block make narrow parallel bands
  (seed 13, the mass at the right: two upright ribs; the long slab:
  three boards). Six seeds: faces 123 to 174. Kept as `threeFrom`
  (now 99: never three).
- One step, with the block as thrown as the OUTER layer and the rest
  set back: the lowered part lets the corners of the blocks behind
  come through as pointed pieces (seed 3, the mass at the right).
  Pointed area 3.8% to 5.9%. Kept as `proudLayer: false`.
- One step, with the block as thrown as the layer at the BACK and the
  outer layer standing forward of it: nothing behind is uncovered.
  Pointed area 4.7%; blocks seen 68 to 67; the three largest 0.44 to
  0.46 of the face; faces 123 to 137. This is the default.
- What it does to the picture: the large fronts are no longer bare
  single planes. Seed 19's sheets now have steps and one panel plainly
  in front; seed 7 has a dark slab standing out at centre; seed 13's
  tall mass has an upright step down its face.

**Surprised:** which layer is called the block matters more than the
depth of the step. Setting back uncovers; standing forward covers.

**What broke / weak:**

- Seed 7: the panel standing forward at centre is large, square and
  flat, and reads close to a plate stuck on.
- A step is always straight and parallel to a side of its own block,
  so on an upright block it is an upright or level line. With all
  large blocks layered the steps start to look ruled.
- The step is the same kind wherever it falls: no difference between
  one that faces down (in shadow) and one that faces up.

**Default now** `layers` 0.5, one step, standing forward. `layers: 0`
gives the cliff of the entries above.

## Rocks: blocks that make room for each other (`pack`)

**Ruling** (with two near views, one with an upright and a leaning
outline drawn over two blocks that pass through each other): "It's a
blind dumb algorithm that intersect stuff that breaks the idea that
these are forces working against each other".

**Diagnosis.** True, and by construction. Every block was thrown
without regard to any other and the face was the outermost surface of
the pile. Where two blocks shared ground, each ran on through the
other as if it were not there, and the line where their fronts crossed
came out as an edge on the face that belongs to neither. This also
broke the brief's own rule: bodies may share about 27% of their
volume, never ignore each other. Measured over six seeds (`tools/
crossings.cjs`): 928 pairs of seen blocks share ground, 503 of them
over 30% of the smaller block, and in 121 pairs the two fronts cross
inside the shared part.

**Rule.** Blocks are placed one at a time, largest first. A new block
may share at most `share` (0.27) of the smaller front with any block
already there, and `shareAll` (0.45) with all of them together. If it
shares more it is moved the shortest way out of the neighbour it
shares most with (`shove` 0.6 of that way, up to `tries` 24 times);
failing that it is made smaller by a fifth, up to five times; failing
that it is left out. Where it still shares ground with a neighbour it
is moved in depth by the least amount that puts its front wholly in
front of or wholly behind that neighbour's all along the shared part
(`tuck` 0.06 clear). One flat block at the back closes what is left
open. `pack: false` gives the cliff of the entries above.

**Prediction.** No front crosses another; fewer and larger blocks;
dark gaps where blocks meet; small rock is the first to be left out.

**What happened** (six seeds, `exp/crag36-pack.png`, near views
`exp/crag37-pack-near.png`, from the side `exp/crag38-pack-side.png`):

| | through each other | packed |
|---|---|---|
| blocks seen | 399 | 169 |
| pairs sharing ground | 928 | 258 |
| pairs sharing over 30% of the smaller | 503 | 27 |
| pairs whose fronts cross in the shared part | 121 | 0 |
| three largest, share of face | 0.46 | 0.58 |
| pointed area | 4.7% | 8.1% |

- Placed 19 to 70 blocks a seed out of some 250 to 340 thrown; 230 to
  267 left out. Depth moves: median 0.08 to 0.27, at most 0.66. The
  flat back shows on under 0.5% of the face.
- Seeds 3, 11, 17: each block is a whole solid with its own sides
  showing, and blocks sit on, under and against each other with deep
  shadow between. Seed 11 has a long slab lying across a leaning one
  with a hollow under it; seed 3 a long low block along the foot with
  others standing on it.
- Seeds 7 and 19: two or three very large fronts fill the face and
  almost nothing else found room. Bare.

**What broke on the way.** The first depth rule put every new block
under the one already there. Fronts are ramps, not level, so "under
all along" meant going back by 1.5 to 3.8; blocks sank below the back
and the flat back showed over 30% to 70% of some cliffs. Replaced by
the least move that clears, in front or behind.

**Surprised:** how much of the earlier cliffs' busyness was crossings
and not blocks. With crossings gone, 169 blocks read as fewer still.

**Weak:**

- Too few small blocks. Largest first leaves little room, and a block
  that cannot get clear is dropped, not wedged in.
- Seeds 7 and 19 are bare: nothing leans on the largest fronts.
- Pointed area went up (4.7% to 8.1%): a corner of one block showing
  past the edge of another comes to a point.
- 27 pairs still share more than 30%: placing uses the block's
  rectangle, the count uses the front as built.
- Only the new block moves. The brief says both are moved. The one
  already there is not pushed, turned or broken by what arrives.
- Sorting by size toward the lines between outcrops still runs before
  packing and its strip is thinner now, since small rock is what gets
  left out.

**Default now** `pack: true`.

## Rocks: large blocks fold where they are borne on (`crease`)

**Ruling:** "I feel the large blocks should crease, but not crack".

**Reading of it.** A large block answers the blocks against it by
folding: its surface turns along a line and stays one surface. No
step, no gap, no piece standing apart. The stepped layers of two
entries back put a step across a large front, which is a break in it,
so `layers` is now 0 by default (0.5 gives them back).

**Rule.** For each neighbour a large block shares ground with (largest
meetings first, at most `creases` 2 to a block) a line is laid across
its front, square to the way from the block's middle to the meeting
and `creaseAt` (0.25 to 0.6) of the way in from the meeting. From the
line toward the neighbour the whole block, sides and top with the
front, is turned about the line by up to `crease` degrees (16, each
fold 0.6 to 1.4 of that): back if the neighbour lies on it, forward if
it lies over the neighbour. Both sides agree all along the line. The
turn is held to what keeps the block's front wholly in front of or
wholly behind every neighbour's front, as packing left it. Not laid: a
line that only takes a corner; a second line that crosses the first
inside the block; a line that leaves under `creaseShow` (6%) of the
front showing on a side, or leaves what shows coming to a point.

**Prediction.** Large fronts become two or three broad facets that
catch the light differently; block outlines kink where they fold;
still no front crossing another; pointed area no worse.

**What happened** (six seeds; `exp/crag39-crease.png` from in front,
`exp/crag40-crease-near.png` near, `exp/crag41-crease-angle.png` at
0, 8, 16 and 26 degrees from the side):

- 46 of 56 large blocks seen are folded, 61 folds, median 11 degrees,
  the top quarter 16 and over. Fronts crossing: still 0. Pointed area
  4.5% (no folds 4.3%; stepped 8.1%).
- Seed 3: the long low block along the foot bows forward at one end
  and its lower edge kinks. Seed 13: the tall mass turns about an
  upright line. Seed 19: the block at the foot has a folded top and
  the mass behind it a broad slanting facet. Seed 7: the slab at
  centre folds along its length.

**What broke on the way, in order:**

1. Only the front turned, by at most 0.45, with two folds free to
   cross. Seen as faint patches of tone, and two crossed folds made a
   two-by-two patchwork. Pointed area 11.2%.
2. Whole block turns, lines askew, second fold may not cross the
   first. Folds show in outlines. But a front's seen part came to a
   point where a fold fell under a neighbour (seed 17, a block
   tapering to its foot). Fixed by the test on what shows.
3. Turning only the front and holding the sides still: the top and
   side faces become wedges; pointed area 9.9%. Kept as
   `creaseSides: false`.

**Surprised, and unresolved.** There is almost no room to fold.
Packing leaves 0.06 between fronts, and a block's sloping sides reach
out over its neighbours' ground. If a fold is held to what ALL of a
neighbour allows, sloping sides included (`creaseSkirt: true`), 38
folds remain with a median of 6 degrees and they cannot be seen; 8, 16
and 26 degrees give the same picture. With the fold held only by
fronts (the default), the folded block's sloping sides rise with it
and spread: 10.7% of the front area of the blocks that did not fold is
covered by neighbours that did. So the visible folds are bought by
letting a folded block lie further over its neighbours. That is still
one body ignoring another, at the sides instead of the fronts.

**Weak:**

- The above. The honest form would fold the block BEFORE its depth is
  settled, so that packing makes room for the folded body.
- Many lines still run within a few degrees of the block's own sides
  (the askew line often only takes a corner and the square one is
  used instead).
- At 26 degrees pieces swing wide and spikes appear at the upper left
  of seeds 3 and 13.
- Folds follow from meetings, so a large front with no neighbour on
  it stays one flat plane (seed 7's left mass, seed 19's left mass).

**Default now** `crease` 16, `layers` 0.

## Rocks: a new start. The rock as one filled volume (`mass.js`)

**Ruling** on the folds of the entry above: "Very minor. Do you want
to start from scratch building a cliff face with entirely new
ontology?"

**Why the crag ran out.** In it a block has its whole shape before it
meets anything. Every relation between blocks since (pressing, giving
way, packing, tucking, folding) was a repair made after the fact, and
each came out small because the shapes were already fixed. The crag
stays as it is (`crag.js`, sheets `crag01` to `crag41`).

**The new idea, three statements.**

1. The rock is one box of ground wholly filled by bodies. Nothing
   overlaps, nothing is empty.
2. A body has no shape of its own. It is a centre of growth with a
   strength. All bodies grow alike, faster along a grain the rock
   shares (`tall` 1.5 up the grain, `thin` 0.8 in depth, leaning
   `tilt` 10 and `dip` 6 degrees). Where two meet, the wall stands
   where their growth balances, nearer the weaker. So every face of a
   body is where one particular neighbour pressed back.
3. The front fell off. Every body that reached the old front falls,
   whole. Then any body with more than `loose` (0.5) of its surface
   bare falls too, until all that stand are held. A body reaching back
   into the hill is always held. Nothing is cut.

Strengths are long-tailed (`alpha` 2, from `rmin` 0.22 to `rmax` 1.6);
a weak centre inside a stronger body's core is not set (`apart` 0.8).

**Checked, not just looked at:** the bodies' volumes add up to the
box's to the last digit shown (251.79) on three seeds, so the filling
is exact.

**Prediction.** No face runs through another, by construction. Faces
with more than four corners are the rule. Small bodies sit where large
ones meet. Hollows where bodies fell.

**What happened** (six seeds: `exp/mass01-seeds.png` from in front,
`exp/mass02-seeds-side.png` from the side; `exp/mass03-loose.png` is
`loose` at 0.3, 0.4, 0.5, 0.7):

- 120 to 317 bodies a seed; 24 to 53 fall with the front and 2 to 12
  more after; 43 to 72 are seen.
- Corners per face over six seeds (faces of 0.03 and over): three 103,
  four 307, five 255, six 138, seven and more 58. So 88% have four or
  more and nearly half have five or more. Faces coming to a point:
  7% to 15% of the area, worse than the crag's 4%.
- Three largest bodies: 0.19 to 0.41 of the face.
- The surface is one unbroken skin of flat faces at many angles.
  Hollows with five to seven sides where bodies fell (seed 17 right of
  centre, seed 19 centre). Large many-sided fronts beside clusters of
  small ones.
- `loose` 0.3: more falls after the front, and what stands is large
  rounded masses with deep hollows between. 0.7: almost nothing
  further falls, the face is shallower, and thin leftovers appear.

**Surprised:** how round it is. Walls between bodies meet at wide
angles all round, so a body's front is a low dome of facets, not a
slab with a front and sides.

**What broke / weak:**

- It does not read as blocks. Two standing neighbours meet flush:
  their fronts share an edge with no gap, no step and no shadow. What
  shows is a crumpled faceted sheet with hollows in it.
- No ledges, no undersides, no upright sides. The grain stretches the
  bodies but hardly shows.
- Three-cornered faces: 12% of faces.
- Leftovers at the box's ends: a sliver lying on the ground (seed 17,
  left), spikes at the top corners (seeds 3 and 19).
- The outline is still the box: straight top, straight ends.

**Open, in the order I would take them:** make the grain decisive, so
that walls are few directions and not all directions; let standing
bodies shift once their neighbours have gone, which opens the seams
between them; then what the falling rule should listen to (weight and
what is underneath, not only bare surface).

## Mass: borders that open as wedges (`gape`, `rain`)

**Ruling** on the first look: "I love it already but you're right,
this looks like a beautifully crumpled piece of paper and now the
challenge is to make the individual rocks look distinct without
letting go of the overal aesthetic. So overhangs and curve-arounds and
cracks but not ontological cracks imposed buy simply wedges within the
borders".

**Rule.** Nothing new is cut. Where the wall between two standing
bodies comes out into the open air, each body draws back from that
wall about a line lying in the wall, `bite` (0.35 to 0.8) of the way
in from the open edge, by up to `gape` degrees (22; each body its own
0.4 to 1.0 of that). The gap is a wedge: widest at the surface, shut
at the line. `rain` (1): a body gives most where the wall is on top of
it and only 15% of that where the wall is beneath it, so the body
above keeps its edge and the one below slopes away under it.

**Prediction.** Every rock gets a dark line round it and shows its own
side turning in from its front; a lit sloping shoulder under a dark
edge wherever one body sits on another; the faces stay as they were.

**What happened** (six seeds; `exp/mass04-wedges.png` shut beside
open, `exp/mass05-wedges-front.png` from in front,
`exp/mass06-wedge-range-near.png` near at 0, 12, 22 all alike, 22 tops
give most, 34):

- 1546 wedges over 968 standing bodies. They take about 3% of the
  standing rock (5.0 of 186 on seed 3 at 14 degrees).
- Each rock now reads as its own solid: a dark V along every border
  that reaches the air, and a narrow face turning in from the front.
- Corners per face, six seeds: three 135, four 438, five 443, six 263,
  seven and more 126, of 1405. Pointed area 10.8% (shut 11.3%).
- 12 degrees: hairlines. 22: clear lines, bevels just visible. 34:
  borders become faces in their own right and small bodies start to
  look like loose stones.
- `rain` 1 against 0 at 22 degrees: the difference is slight. Under
  edges are a little crisper; it is not yet an overhang.

**What broke on the way.**

- With the ends and top of the box counted as open air, wedges ran in
  from the ends and daylight showed through the cliff. Only the front
  and fallen bodies count now.
- Gaps between bodies that reach into the hill can open deeper than
  the soil behind, and soil showed through (seed 3, upper right; 54
  to 167 of 10800 rays). A dark sheet now stands at the hill line.
  The hole is still there, dark instead of pale, with a ragged edge.

**Surprised:** how little rock has to go (3%) for the sheet to become
separate stones.

**Weak:**

- Every border opens, and by much the same amount, so the face has
  the evenness of a dry-laid wall. The first look had borders you
  could not see at all, and that was part of what was liked.
- Overhangs are not here yet. A wedge is at most a notch under an
  edge; no body stands out over the one below.
- Seed 3's dark ragged hole. Soil shows in the gaps at the foot.
- Slivers at the left end of seed 17 and the top corners of 3 and 19
  are still there.

## Mass: welded lumps (`cling`), and a rule that did little (`crumble`)

**Ruling** on the wedges: "It already looks good initially but if you
keep staring at long enough it looks like one of those fake slate
facades you see in tacky bathrooms."

**Diagnosis.** Two things make cladding: every stone outlined by the
same groove, and all of them lying in one flat layer. This entry takes
the first.

**Rule (`cling`).** A body is welded to the strongest body pressing on
it, if that one is at least `cling` (1.5) times as strong. The
strongest in a neighbourhood is welded to nothing and is the core of a
lump: itself and all welded to it, directly or through others. Borders
inside a lump stay shut; only a border between two lumps can open as a
wedge. A lump has one tone, each body within 2.5% of it. `cling` 0 is
the entry above.

**Prediction.** Fewer and larger rocks, each a crumpled many-faced
mass, with open joints only between them; the joints not straight,
since they follow the borders of many small bodies.

**What happened** (`exp/mass07-welded-range.png`: nothing welded,
2.5, 1.5, any stronger; `exp/mass08-welded-seeds.png`: six seeds at
1.5, from the side and from in front):

- Six seeds at 1.5: 968 standing bodies in 126 lumps, 85 of them seen
  (14 a cliff, against 56 separate bodies before). The largest lump
  of each cliff holds 15 to 44 bodies. Wedges 1546 to 838.
- 1.5 is a mixture: broad masses with creases in them, clusters of
  small separate stones, joints that turn corners. At "any stronger"
  a cliff has 4 to 11 lumps and is nearly the crumpled sheet again
  with a few lines in it. At 2.5 it is close to every stone apart.
- Pointed area unchanged (11.2%).

**Tried and left off (`crumble`).** Weak lumps lose bodies more
easily than strong ones (the weakest falls at `crumble` of its
surface bare, the strongest at `loose`). Predicted: weak lumps draw
back, strong ones stand out, relief at the scale of lumps. What
happened (`exp/mass09-crumble.png`, 0.5 to 0.12): 5 to 24 more bodies
fall a cliff and the face hardly changes. The rock is only about two
bodies deep in front of the hill and most bodies reach the hill and
are held, so there is nothing more to lose. Default 0.5, which is off.

**Weak:**

- It is still one flat layer: the second half of the diagnosis is
  untouched. Nothing stands far out and nothing lies far back,
  because the rock in front of the hill is two bodies deep.
- A lump's joint is a thin line (22 degrees); with fewer of them they
  could open wider.
- Seed 3's dark hole, the soil at the foot and the slivers at the
  box's ends, as before.

## Mass: real depth. The air takes weak lumps from any side (`weak`)

**Ruling**, with a sketch of four upright cuts through a cliff (open
air left, rock right): "Yes, real depth can manifest in at least 4
ways (but more if you count vertical folds, these examples are still
horizontal folds)". The four, by their geometry: a face that only
jogs in and out a little; a top that stands far out over a deep
recess, with a stepped foot; a mass standing in front of the wall
with a cleft between them open to the sky; a mass hanging from the
top with a hollow behind it open downward, and a long foot.

**What they have in common.** Rock has gone from places the front
cannot reach: under a roof, behind a standing mass, behind a hanging
one. So what goes cannot be decided from the front alone, and it has
to go in pieces larger than a body.

**Rule.** The rock is now 3.1 deep in front of the hill (`front` 3.4,
`hill` 0.3, `back` -1.3; before it was 2.3 and most of that held). A
body whose middle lies behind `hill` is the hill and never goes.

1. The old front goes: every body that reached it.
2. The air gets in from any side it can reach, the old top included.
   A lump whose core is among the weakest `weak` (0.6) of all lumps
   goes whole as soon as any body of it is touched by air.
3. A body no longer joined through standing bodies to the hill or to
   the ground falls (a wall under `grip` 0.05 holds nothing).
4. A body with more than `loose` of its surface bare falls.

2 to 4 repeat until nothing changes. Wedges and welding as before.

**Prediction.** Strong lumps left standing out, some with nothing
under them, some with air behind them; the hill bare where everything
in front was weak; relief of one to two units in an upright cut.

**What happened** (`exp/mass10-weak.png`: `weak` 0, 0.4, 0.6, 0.8;
`exp/mass11-deep-cuts.png`: six upright cuts through each of six
seeds; `exp/mass12-deep-seeds.png`: six seeds from the side and from
in front; cuts drawn by `tools/slices.cjs`):

- Six seeds: 1721 bodies, 608 of them hill. 264 went with the front,
  162 as weak lumps, 190 as loose, 1 for want of support. 89 lumps
  seen.
- Over 72 upright cuts (12 a seed): how far out the rock reaches
  varies within a cut by 0.5 at least, 1.3 at the median, 2.5 at
  most. In 41 cuts the rock somewhere reaches 0.6 or more further out
  than it does lower down. In 4 cuts only the hill is left.
- Seen in the cuts: a top mass over a notch with a separate piece at
  the foot (seed 7 cut 1; seed 19 cut 6); a mass hanging clear of the
  ground (seed 3 cut 6; seed 7 cut 6); a low mass standing in front
  with the hill rising behind it (seed 7 cuts 4 and 5; seed 13 cut
  2); the bare hill (seed 17 cuts 5 and 6).
- In the pictures: seed 3 has a hollow at the left with masses over
  it; seed 7 a dark mass standing out at the right over a recess;
  seed 11 a mass jutting at the upper left.

**Not trusted:** I also counted cuts with air behind standing rock on
three or more levels: 60 of 72. That number is inflated by the thin
wedges between lumps and says little about clefts.

**What broke on the way.** First every body touching the old top fell,
the hill's too. Bodies are tall, so that took one to three units off
the height and left the hill a row of points. Now the top stands and
is only open to the air.

**Surprised:** almost nothing falls for want of support (1 body in six
cliffs). Lumps interlock enough that taking the weak ones leaves the
strong ones held.

**Weak:**

- A wide cleft open to the sky, between a standing mass and the wall,
  does not really occur. What stands in front is still joined to the
  hill at some level, and the gaps behind it are narrow.
- A long foot running out along the ground does not occur either.
- The ends of the box are flat cut planes and are large now that the
  rock is deep; the top is a straight line where strong lumps reach it.
- Where everything in front was weak the bare hill shows as a plain
  leaning slab.
- All of this is depth in upright cuts. Nothing yet makes a fold that
  runs upright (a buttress, a chimney) on purpose.

## Mass: a way of looking behind (`behind`)

**[RETRACTED as a view, see "Mass: red for the room behind". It drew
hidden faces, and nearly all of those are the sides of joints. Ruling:
"The red viewer registers the wrong thing. It doesn't register
layering but artefacts". The code for it is gone; sheet mass13 is what
it drew.]**

**Ruling:** "You need to be able to see behind rocks so create an
effect where anything curving behind the visible surface is a red
colour blend".

Not a growth rule; a way of looking. With `"behind": true` on a scene
(or a number for its strength, 0.4 by default) the viewer draws every
open-air face of the rock a second time, in red, only where it lies
further away than what is already seen there. Each hidden layer adds
to the red. Left out: the box's own top and ends, and anything below
the ground. It casts no shadow and changes nothing in the picture
without it. (`rocks.html`, `mass.js` scene; `exp/mass13-behind.png`:
six seeds from the side, from in front and from the other side.)

**What it shows that the plain pictures did not:**

- **[RETRACTED, see the next entry: the band is joints, not a trough.]**
  A red band just behind the upper edge of nearly every cliff: weak
  rock has gone from the top behind the masses at the front, so there
  is a trough open to the sky behind the rim (widest on seeds 7 and
  11).
- **[RETRACTED, see the next entry: these are joint faces, not the
  back walls of hollows.]**
  Broad single red faces behind standing masses: seed 3 upper centre,
  seed 7 at the right behind the dark mass, seed 13 lower left. These
  are the back walls of hollows that the mass in front hides.
- Thin red lines along joints: the wedges, as expected.
- Seed 17: a red ring all round one body, which is a body with open
  wedges on every side and held only at its back.

**Weak:** where three or four layers lie behind each other the red
saturates and the layers cannot be told apart. A thin wedge and a wide
hollow are the same red; only the width of the patch tells them apart.

## Mass: what the red is made of (`behindOf`)

**[`behindOf` is gone with the view it split; sheet mass14 is what it
drew. The finding stands: that view was showing joint faces.]**

The entry above read the red by eye and got two things wrong. Checked
by drawing the red in two parts (`"behindOf": "wedge"` for the faces a
joint opened, anything else for the faces left where rock went;
`exp/mass14-behind-of.png`, seeds 7, 11, 17 from in front: all, joints
only, gone rock only).

- Nearly all the red is joint faces. With the joints taken out, each
  cliff keeps only a few small red patches.
- The band along the top is joints opened downward from the top
  surface, between the rim masses and the rock behind them. In the top
  fifth of the six cliffs the joint faces have 25 to 47 units of area;
  the faces left by weak rock that went have 3 to 8. There is no
  trough.
- The broad red faces behind front masses (seed 7 upper centre and
  right) are also joint faces: a wall lying roughly along the cliff,
  opened a few degrees. A slot, not a hollow.

So from in front almost nothing that fell is hidden: every hollow is
seen straight on, and no rock stands in front of one. This agrees with
the upright cuts (a wide cleft behind a standing mass and a hollow
behind a hanging mass do not occur).

**Weak, restated:** the red makes a slot a few degrees wide look as
large as the wall it runs along. The amount of red says how much joint
surface is hidden, not how much room there is behind a rock.

## Mass: red for the room behind (`behind`, second form)

**[RETRACTED as a view, see "Mass: where a player could get in or
behind". It measured air along the line of sight, which is mostly
joints half a unit wide. Ruling: "What I mean is that I'm not seeing
anything I'd anticipate a player crawling in or behind". The code for
it is gone; sheet mass15 is what it drew.]**

**Ruling:** "The red viewer registers the wrong thing. It doesn't
register layering but artefacts".

The first form drew hidden faces. A face is hidden whether there is a
hand's width of air in front of it or a room, so what it showed was
the construction (joint sides), not rock standing in front of rock.

**What it is now.** Still a way of looking, not a rule. For every
point of the picture the line of sight is followed through all the
standing bodies, and the open air shut in between one piece of rock
and the next piece behind it is added up. Air in front of the first
rock and beyond the last does not count, nor anything below the
ground. The picture is reddened by that length: a gap of 0.5 (or the
number given as `behind`) is 63% red, a shut joint is none.
(`room` in `mass.js` scene, `behind()` in `rocks.html`; the renderer
prints a `ROOM` line per picture.)

`exp/mass15-room.png`: six seeds from one side, from in front, from
the other side.

**What it shows:**

- Share of the rock in a picture with more than 0.1 of room behind
  it: 13% to 27%. Mean room 0.04 to 0.12; the most on one line 1.3 to
  3.6.
- A band at the top of every cliff, strongest at the rim and fading
  downward. Checked on seed 3, centre: one gap on each line, 0.10 wide
  at height 3, 0.24 at 3.5, 0.47 at 4.3, and the upright cuts there
  (6 and 7 of 12) show a long narrow V between the rim mass and the
  hill, open at the top. These are the joints opened from the top
  surface. Real room, but narrow, and the same on every cliff.
- Separate strong patches lower down, where a mass stands or hangs
  with air behind it: seed 3 lower left from in front (the cut there
  shows a low mass standing clear of the wall), seed 7 lower left from
  the far side, the foot of seed 17, seed 19 lower right. Not each
  checked in a cut.
- The side views are redder than the front view on most seeds: a mass
  standing out hides the recess next to it.

**Surprised:** how regular the top band is. Opening the joints from
the top was meant to let the rim masses lean apart; it gives every
cliff the same slot behind its rim.

**Weak:**

- It is a measure along the line of sight, so it changes with where
  you stand: a narrow room seen along its length is redder than a wide
  one seen across.
- Several gaps on one line are added into one number. It does not say
  how thick the rock in front is.
- Soil is not counted as anything: a gap that the soil behind partly
  fills still reads as room.
- Two to three seconds a picture.

`exp-mass-behind-of.json` now draws this view too (`behindOf` is
ignored).

## Mass: where a player could get in or behind (`Nooks`, `behind` third form)

**[SET ASIDE as the way to depth, see "Fold: the face as one sheet".
Ruling: "The idea doesn't work. We're meant to make inward folds and
creases, not assign little bodies or air pockets". The measurements
here stand as measurements of the mass cliff.]**

**Ruling:** "What I mean is that I'm not seeing anything I'd anticipate
a player crawling in or behind".

So the thing to look for is not hidden surface and not air, but room
for a body. **Assumed, not given:** one unit is a metre, a crawling
player is a ball 0.6 across. A post 1.8 tall now stands in front of
the cliff in these pictures to show that scale.

**The view** (`Mass.Nooks`, a way of looking, not a rule). The air
round the standing rock is cut into cells of 0.075. A ball 0.6 across
is moved in from the open air in front and above, wherever it fits
between rock, ground and the two ends (the rock is taken to go on past
the ends). Where the ball's centre has rock in the way looking
straight out from the cliff, what it covers is BEHIND; where not, but
there is rock overhead and still rock overhead one ball further out,
it is UNDER. Pictures: red through the rock where the line of sight
passes through BEHIND, a third as much for UNDER. Cuts
(`tools/slices.cjs`): red and pale red. Numbers: volume behind, and
each separate place with its extent along the cliff, up, and in depth.
The ball is not held to the ground, so a pocket high on the face
counts.

**The cliffs as they were** (six seeds): volume behind 0 to 2.0, in 0
to 3 places, none more than 1.7 along or 1.6 up. Two of six have
nothing at all. The ruling is right, and the number agrees with the
cuts: one mass standing clear of the wall at the foot of seed 3, and
little else.

**Why.** A hollow is as large as what went, and what goes is a whole
lump, about 2.4 across, when the air reaches it. For rock to be left
standing in front of a hollow there must be room for two lumps in
front of the hill. There was room for about one and a third.

**One rule changed: how much rock lies in front of the hill**
(`front`). Prediction before running: with room for two or three lumps
in depth, weak lumps behind strong ones go when the air reaches them
from the top, leaving clefts and rooms a lump wide, more rooms than
crawlways. (`exp-mass-front.json`; `exp/mass16-front.png` from the
side, `mass17-front-ff.png` from in front, `mass18-front-cuts.png`
upright cuts of seed 3 at each depth.)

Volume behind / places, seeds 3, 7, 11, 13, 17, 19:

| front | 3 | 7 | 11 | 13 | 17 | 19 |
|---|---|---|---|---|---|---|
| 3.4 | 2.0 / 2 | 0.9 / 2 | 0 / 0 | 1.6 / 3 | 1.2 / 1 | 0 / 0 |
| 4.6 | 0 / 0 | 7.0 / 2 | 1.6 / 2 | 2.5 / 3 | 0.6 / 1 | 10.0 / 5 |
| 5.8 | 48.5 / 2 | 32.6 / 4 | 42.3 / 3 | 22.6 / 5 | 2.2 / 3 | 29.9 / 4 |
| 7 | 22.3 / 6 | 38.8 / 4 | 18.5 / 2 | 3.8 / 5 | 37.7 / 2 | 29.4 / 4 |

**What appears at 5.8 and 7** (from the cuts of seed 3):

- A cleft the full height of the cliff behind a standing mass, open to
  the sky, about one unit wide (cut 6 at 5.8; cut 5 at 7).
- Rooms about 2 across at the foot with rock in front and overhead
  (cuts 7 to 10 at 5.8). In the cut they are closed all round; the way
  in is from along the cliff or down the cleft.
- Troughs behind the rim, open to the sky (cut 1 at 5.8).
- The largest connected place on seed 3 at 5.8 runs 7 along, 6 up and
  4.3 in depth.

**Surprised:** the jump between 4.6 and 5.8 is far larger than the
step before it, and it is not steady: seed 3 has nothing at 4.6 and
the most at 5.8; seed 13 falls back to 3.8 at 7; seed 17 has almost
nothing until 7.

**Weak / broke:**

- The red shows through rock. From outside most of these places are
  behind a closed wall: the pictures at 5.8 and 7 show few dark mouths.
  Nothing here measures whether the way in can be seen.
- The places are large: rooms and shafts, not crawlways. Their size is
  the size of a lump.
- The deeper cliffs have flatter, more closed fronts and larger flat
  cut ends.
- Which seed gets a place, and how much, is erratic.
- The scale is my assumption.

`front` is left at 3.4. `exp-mass-behind.json` and
`exp-mass-behind-of.json` now draw this view.

## Mass: rock depth 5.8, and a viewer to turn it in

**[SET ASIDE as the way to depth, see "Fold: the face as one sheet".
Ruling: "The idea doesn't work. We're meant to make inward folds and
creases, not assign little bodies or air pockets". The measurements
here stand as measurements of the mass cliff.]**

**Ruling:** "eh sure 5.8 but maybe I need a 3D viewer".

- `front` is now 5.8 by default. Scenes that gave no `front` (all the
  earlier mass experiments) now grow the deeper cliff; the earlier
  sheets were made at 3.4.
- `runs/029-rocks/viewer.html`: one cliff, turned by dragging, zoomed
  by wheel or pinch, moved by shift-drag or two fingers. Controls:
  seed, rock depth, size of the player, the red on or off, and a cut
  that slices the cliff upright anywhere along its length and fills
  the section (hill lighter, player space red), which is the same
  picture as `tools/slices.cjs` but movable. It loads `geology.js` and
  `mass.js` from beside it, so it shows whatever the rule now is.
- In the viewer the red is the outside of the player space drawn as a
  see-through skin, not the per-line-of-sight blend of the still
  pictures. It shows the same space; it does not get redder with
  depth.

Not done: nothing yet about whether the way into a place can be seen
from outside.

## Fold: the face as one sheet with more of itself than it needs (`fold.js`)

**Ruling:** "The idea doesn't work. We're meant to make inward folds
and creases, not assign little bodies or air pockets".

Depth in the mass cliff came from taking bodies away and looking at
the holes. That is the wrong kind of depth. A recess, an overhang, a
rock standing in front, are to be the SURFACE going in and coming out
again: folds of one thing. This is also what the brief says a sheet
does when it has more cells than a flat sheet needs.

**The rule** (`runs/029-rocks/fold.js`, scene key `fold`):

- The face and top of a block of ground are one sheet of linked cells,
  from the foot up the leaning front, over the brow and back to the
  hill. Its four borders are held. The brow is not.
- The sheet is laid out in plates (centres with long-tailed strengths,
  as before, but on the sheet). Inside a plate it resists bending;
  along a border between plates it hardly does.
- Every link grows to `more` times its length. The borders do not
  move, so the sheet buckles and then folds.
- Rock is behind the sheet, air in front. Two parts with rock between
  them keep `thick` (0.7) apart; two parts with air between them may
  close to under a cell. Nothing passes through anything.

The red is back to what it first was, and now fits: the same surface
drawn again in red where it lies behind what is seen. With one folded
surface there are no joint faces to confuse it.

**Prediction before running:** small `more` gives a face that jogs in
and out; more gives folds that turn over, so overhangs and tucked-in
creases along plate borders; too much tangles.

**`more` 1.1, 1.2, 1.3, 1.45, seeds 3 and 7** (`exp-fold-more.json`;
`exp/fold01-more.png` from the side and from in front;
`exp/fold02-more-cuts.png` upright cuts of seed 3, one row per value):

- 1.1: broad plates a couple of units across, meeting in narrow tucked
  creases. Red only as thin lines in the creases.
- 1.2 and 1.3: the creases deepen and some turn over. In the cuts: a
  brow standing out over a hollow face with a foot running out (cuts 2
  to 4), which is the second of the four sketched forms. Red bands a
  hand to an arm wide where a plate has gone in behind its neighbour.
- 1.45: large parts of the sheet lie behind other parts. The surface
  is crumpled more than folded.
- Surface made: 93, 107, 131, 167 against 84 flat. Share of it facing
  downward: 7%, 15%, 19%, 22%.

**Broke on the way, and why:**

- Bending held only by the distance between cells across an edge does
  nothing at small angles: the sheet rippled at the scale of a cell.
  Replaced by the reference rule (a cell moves toward the middle of
  its linked cells, along the sheet's normal).
- With the air gap far smaller than a cell, one part of the sheet
  slipped between the cells of another and the rock/air sides swapped.
- Each cell pushed by fifty others at once overshot and the sheet blew
  up into a ball. The pushes are now averaged.

**Weak:**

- It reads as soft: draped, pillowed plates with rounded turns. Stone
  wants flat plates and hard edges. The plates bend because nothing
  but the smoothing keeps them flat.
- The creases are saw-toothed, following the cells along the plate
  borders.
- White patches inside the rock in some cuts at 1.3 and 1.45 (seed 3,
  cut 7): either the sheet has crossed itself or a fold running upright
  is cut across. Not yet told apart.
- The block is plainly a block: flat top line, flat dark ends.
- All four sketched forms are not there. No mass standing free in
  front, none hanging.
- Slow: about ten seconds a cliff.

The mass cliff and its viewer are left as they are.

## Under: the folds as a layer of their own, the rocks built round it

**Ruling:** "I think you need a meta layer for just the folds, around
which you then build the rocks. If you try to make the rocks the fold
it becomes a mess".

The fold sheet with plates (last entry) asked one thing to be both the
fold and the rock, and was soft and tangled. Now they are two things.

**The rule** (`mass.js`, `under` on a mass spec):

- The folds come first: one smooth sheet with more of itself than it
  needs (`fold.js`, no plates). It has no rocks in it and is never
  drawn.
- The rock is the box of bodies as before, upright, large enough to
  hold the sheet. What went is every body whose middle lies in front
  of the sheet. Nothing is cut: the face is the walls of the bodies
  left standing. Joints between lumps open as before. The weak-lump
  and loose-body rules are off.
- The red (`behind`) draws the fold layer itself where it lies behind
  the rocks that are seen.

**Broke first:** with cells of 0.22 the fold layer did not fold. It
crinkled at the scale of two cells and stayed 3% to 16% squeezed,
whatever the stiffness (0.03 to 1) or thickness. A sheet of small
cells puts its extra surface into small wrinkles and stays there.
**What worked:** cells the size of a rock (0.7), so that it cannot
fold finer than that; `more` 1.5, `stiff` 0.5. Then the upright cuts
show bellies standing out over an undercut foot, a brow, a notch
behind the rim.

**Seeds 3, 7, 13** (`exp-under.json`; `exp/under01.png` from the side,
`under02-ff.png` from in front; left the fold layer alone, middle the
rocks round it, right the same with the layer in red):

- The mass of rock follows the layer: where the layer bellies out the
  rocks stand out, where it draws in they are set back. The cliff is no
  longer one flat front.
- The rocks themselves look as they did: flat-faced, distinct.

**Weak:**

- The rocks blur the folds. A body stays if its middle is behind the
  sheet, so it stands out in front of the sheet by half its size, and
  the bodies are about as large as the folds. In the red pictures most
  of the layer is hidden behind rock. The fold can be felt in the bulk
  but not read as a fold.
- Thin pointed bodies lie at the foot.
- Black gaps along the top where the layer dips behind the rim and the
  dark backing shows.
- Flat slabs at the two ends.
- The layer's own folds are broad swells and hollows. Few turn over,
  and one cut in eight shows the layer crossing itself.
- Slow in the page: about a minute for nine pictures.

## Under: the fold layer as the outside, rocks fitted into it (`fit`)

**Ruling:** "the fold mesh should be the exterior not the rebar. It's a
mesh in which you fit the rocks, which allows for large rocks as well.
And sure you're allowed a tolerance there's no need to fit it
perfectly because the folds themselves aren't that interesting".

In the last entry a body stood if its middle was behind the sheet, so
every body at the face stood half out of it: the sheet was a frame
inside the rock. Now it is the skin.

**The rule** (`fit` on a mass spec with `under`, 0.7): no body may sit
astride the sheet. A centre is only set down where its core (`fit` of
its strength, in the grain's measure, tried in 14 directions) lies
wholly on one side, in rock or in air. The box has room in front of
and above the sheet, so the air has bodies too. Bodies on the two
sides press on each other across the sheet, and when the air's bodies
go, the walls they leave lie near it. Still nothing is cut. A large
body goes wherever the rock is deep enough to hold its core.

**Measured** (`tools/fitcheck.cjs`; rock standing outside the sheet,
and sheet left unfilled, each as a mean thickness over the sheet's
surface; seeds 3, 7, 13):

| `fit` | outside | unfilled |
|---|---|---|
| 0 (astride) | 0.25, 0.14, 0.19 | 0.15, 0.23, 0.28 |
| 0.5 | 0.10, 0.10, 0.11 | 0.17, 0.15, 0.15 |
| 0.7 | 0.10, 0.06, 0.08 | 0.11, 0.16, 0.13 |
| 0.9 | 0.11, 0.09, 0.11 | 0.11, 0.15, 0.12 |

(The first three rows were measured before the fix for stones at the
foot; the 0.7 row after it.) 0.5 to 0.9 are much alike. The cuts say
the same and more plainly (`exp/under04-fit-cuts.png`, seed 3, the
sheet's line in red; top row astride, bottom row fitted): fitted, the
outline of the rock runs along the red line with bodies inside it;
astride, bodies stand through it.

`exp/under03-fit.png`: three seeds, from the side and from in front;
fold layer, rocks fitted into it, the same with the layer in red.

**Broke on the way:** stones lying loose on the ground in front of the
cliff (bodies with their middle below the ground counted as rock
wherever they were; now only under where rock stands). A black
rectangle above the cliff (the dark backing rose with the taller box).

**Weak:**

- It reads as a wall of stacked stones more than as a cliff: the
  bodies at the face are mostly small and middling, all much alike.
  The large bodies are there, but deep, because a large core only
  rarely lands just inside the sheet. So "large rocks as well" is not
  yet seen at the face.
- The top is a row of points.
- The red is no longer telling anything: the layer lies just behind
  the rock nearly everywhere, so nearly everything is red.
- The fold layer is as it was: broad swells, few turned over.

## Under: largest first, close under the mesh (`hug`)

**Ruling:** "yes, largest first, close under the mesh", to the proposal
to place rocks largest first, each as close under the mesh as it will
go, so that the big ones come to the face and the small ones fill what
is left between them.

**Prediction:** the large bodies, which only rarely landed just inside
the sheet, will now stand at the face, and the face will read as a few
large rocks with small ones between them.

**The rule** (`hug` on a mass spec with `under`, on):

- Strongest first. A centre that would have fallen in the rock is
  brought straight to the nearest place on the sheet (`Fold.near`) and
  then back along that line until its core clears the sheet and no
  stronger body's core is in the way.
- Each such body has a twin in the air, straight across the sheet from
  it, set so that the wall between the two stands on the sheet and lies
  flat against it. When the twin goes, that wall is the body's outer
  face. A twin whose own core would touch rock across a narrow cleft is
  made weaker and brought nearer, which keeps the wall where it was.
- A centre that falls in the air is set down where it falls, as before.

**Two versions that broke first.**

1. Bodies hugging the sheet from both sides, no twins: the rock ran out
   between the air's bodies as spikes and pillars.
2. Twins, and nothing else in the air: no rock outside the sheet (0.03
   on all three seeds) but the sheet a third empty (0.32 to 0.36), holes
   inside the rock where a twin could not be got out of it, and tall
   blades above the top, where the open air had no bodies at all. The
   measure of rock outside had never been better and the pictures had
   never been worse.

**Measured** (`tools/fitcheck.cjs`, seeds 3, 7, 13; `top3` is the share
of the seen face taken by its three largest bodies):

| | outside | unfilled | top3 |
|---|---|---|---|
| hug off, rocks to 1.6 | 0.10, 0.06, 0.08 | 0.11, 0.16, 0.13 | 0.14, 0.13, 0.11 |
| hug, rocks to 1.6 | 0.08, 0.08, 0.08 | 0.15, 0.15, 0.15 | 0.16, 0.12, 0.14 |
| hug, rocks to 2.2 | 0.10, 0.09, 0.08 | 0.16, 0.18, 0.15 | 0.22, 0.21, 0.14 |
| hug, rocks to 2.8 | 0.12, 0.13, 0.11 | 0.13, 0.19, 0.11 | 0.21, 0.21, 0.34 |

**What it does** (`exp/under05-hug.png` from the side,
`exp/under05-hug-ff.png` from in front; hug off, then hug with rocks to
1.6, 2.2, 2.8; `exp/under06-hug-cuts.png`, seed 13, the sheet in red):

- The prediction held only in part. At the old size the hug by itself
  changes little that can be seen: the faces at the front are somewhat
  more upright and flat-on, no larger. A body's face on the sheet can be
  no wider than the body, and its centre has to stand most of its own
  strength behind the sheet, so its face comes out near 0.7 of that.
  Where a body stands was not what kept the faces small; their size was.
- With larger bodies allowed (`rmax`), it does what was asked. In the
  cuts at 2.8 a single body fills a whole section from foot to top, its
  outline running along the sheet and going straight across the
  sheet's small jogs, with one or two small bodies in the corners it
  leaves. From the side, seed 13 at 2.8 has one broad rounded mass in
  the middle of the face, about a third of its width, with small
  bodies around it.
- 2.2 is now what `under` uses if nothing is said: at 2.8 a cliff this
  size has room for only a handful of bodies (59 to 79 seen, 4 to 13
  lumps).

**Tolerance** (`exp/under07-tol.png`): letting the core be smaller
(`fit` 0.35 at 1.6, 0.5 at 2.8), so that a body may stand nearer the
sheet and show a wider face, breaks. A strong body with a small core
finds room in a thin place, above the top or in a narrow fold, and
its cell then stands far out of the sheet: a block as wide as a third
of the cliff standing above its top (seed 7 at 0.35, seed 3 at 2.8
and 0.5). `fit` stays 0.7.

**Weak:**

- Still a wall of stacked stones at 1.6 and 2.2; only at 2.8 does a
  rock become large against the cliff, and then there are few others.
- The top is still a row of points, at every size.
- A small stone hangs in the air in front of the face in one cut
  (seed 13, 1.6): nothing under `under` asks whether a body is held.
- Small white gaps inside the rock in the cuts at 1.6: cells of the
  air's bodies reaching in.
- Slower again: the nearest place on the sheet is found by trying
  every triangle.

## Under: a second reading asked for, and two faults it found

The user had four questions put to Gemini (a riff, not a ruling):
whether dividing space into cells can ever stop looking like stacked
stones; whether fitting has flattened the folds away; whether a larger
cliff is a dodge; what should decide the top. Its claims about the code
were checked against the code before anything was done.

**Found to be true, and mended:**

- The wall between a body and its twin did not lie on the sheet. The
  twin was set straight across the sheet as the eye sees it, but walls
  stand where bodies balance in the grain's measure, which is half
  again as long up the grain and a fifth shorter in depth; on a sloping
  part of the sheet the wall stood up to some 35 degrees off it. A body
  is now brought back along the line that stands square to the sheet in
  the grain's measure.
- The box ran a whole unit behind the sheet's pinned back edge, all of
  it counted as rock up to the top. Bodies there reached up into thinly
  filled air: the slab at the right of every cut in the last entry,
  rising above the red line's end. The box now ends at the sheet
  (`behind`, 0).

`exp/under08-fixes.png` (three seeds: before; wall mended; and no slab),
`exp/under09-fixes-cut.png` (seed 13). The slab is gone from the cuts
and the top stands lower and less toothed on seeds 7 and 13; seed 3
keeps two blades at one end. Measured (default, seeds 3, 7, 13):
outside 0.08, 0.06, 0.08; unfilled 0.12, 0.16, 0.12.

**Found to be true, not mended:**

- A strong body's core is taller than the cliff (0.7 x 2.8 x 1.5 up the
  grain is 2.9 either way, on a cliff 4.5 high); it passes only because
  the ground below counts as rock. So the strongest bodies can only
  stand low, half in the ground.
- Strengths are dealt out by volume before any is set down, and one that
  finds no room is not replaced.
- The fold layer's bending rule draws a cell toward the middle of its
  neighbours; with no plates it is equally stiff everywhere, and with
  cells of 0.7 a face 4.5 high is seven cells: too few to turn a fold
  over. Its lines in every cut are outward swells with small jogs. None
  of the four sketched forms is there to be flattened.

**Its larger argument, not acted on yet:** that cells cannot crease or
wrap, and that rocks should be grown instead as closed coarse skins of
flat faces, swelling inside the sheet until they meet it and each
other, both giving way. Open.

## Fold layer alone: until its cuts show depth larger than a rock

Agreed with the user after the second reading: work on the fold layer
alone until its cuts show the four sketched forms, and only then decide
between cells and grown rocks. No rocks in this entry until the end.

The layer as `under` had been using it (no plates, cells of 0.7, `more`
1.5) makes outward swells with small jogs and nothing turned over
(row 1 of `exp/fold03-forms-cuts.png`). Four rules were changed, one at
a time, each cut eight times through seed 3 (rows 2 to 7):

1. **Fine cells, few large plates** (`cell` 0.25, 14 plates of 1.5 to
   3.5, stiff inside, weak hinges between). Predicted: the surplus goes
   into a few folds along plate borders, large against a rock. Held:
   a rounded top standing out over a face that slopes back to a foot.
   Also thin places where the sheet lies against itself and shuts air
   in.
2. **An air gap that stays open** (`open` 0.5: two parts of the sheet
   with air between them come no nearer than that). Predicted: no more
   shut-in air, creases wide enough to get into. Held.
3. **Growth upward only** (`moreAlong` set so that nothing is gained
   along the cliff). Predicted: folds whose axes run along the cliff.
   Held: the same profile carries from cut to cut, a top standing out
   over a hollowed face with a foot running out.
4. **A roof** (`roof` 0.3: the sheet may not rise more than that above
   the top). Surprise that led to it: I had expected to need a limit on
   how far OUT the sheet may stand, and added one; it did nothing,
   because the sheet never stood further out than 0.9. The surplus was
   going up, as a head rising a unit and more above the top. With the
   roof it has to go into the face. (The outward limit was taken out
   again.)

**`more` with all four** (rows 5 to 7): at 1.6 the top stands out over
a hollowed face. At 2 the recess under the top is as deep as the top
is thick, the foot stands up as a body of its own in some cuts, and
the top has a notch behind its front edge. At 2.5 the sheet shuts
round tubes of air against the pinned back edge in every cut: too
much.

**Three seeds at `more` 2 upward and 1.15 along**
(`exp/fold04-forms-seeds.png`; `exp/fold05-forms.png` the sheet itself,
at 1.6 and 2):

- A face that steps in and out by a third of a unit: the end cuts of
  every seed.
- A mass at the top standing one to two units out over a recess as
  deep, with a foot running out or standing up: seed 3 cuts 2 to 5,
  seed 13 cuts 2 and 6.
- A rounded mass at the front on a narrower neck, with a cleft behind
  it open upward, a half to one unit wide and one to two deep: seed 3
  cuts 4 to 6. On seed 7 (cuts 5 to 7) the same, but what is behind
  the front mass is a wide bowl two units across, and the front mass
  curls over at its tip.
- A mass hanging from the top over a hollow, with a long sloping foot:
  seed 13 cut 6, seed 7 cut 6.
- With 1.15 along there are also places where the profile changes
  within one cut's spacing, so some folds run up the face; none was
  looked at closely.

Surface: 155 against 84 flat; 27 to 31% of it faces downward.

**Weak, and what broke:**

- Some links end at two to three times their length (`worstStrain` 2
  to 2.3 at `more` 2): the sheet is not settled everywhere, or is held
  stretched across a place it cannot get out of. Not yet found where.
- White specks along the foot in the pictures of the sheet.
- Seen as a surface it is draped cloth: smooth rolls. That is what it
  is for; it is not meant to be looked at.

**The present rocks in this mesh** (`exp/fold06-forms-rocks.png`, mesh
beside rocks; `exp/fold07-forms-rocks-cut.png`, seed 7, mesh in red):
they do not follow it. In the cuts the horn at the front is left
half empty or is one body standing through the red line, gaps run
between bodies inside the mesh, and blades stand above the top. From
in front the rolls and hollows of the mesh can hardly be told. The
measure says otherwise (outside 0.08, unfilled 0.10 on seed 3, as good
as on the old layer): it averages over the whole sheet and does not
see that the misses are exactly at the folds. So the cells are what
is in the way now, and not the mesh.

## Approved, and the same made quick

**Ruling**, on the present rocks fitted into the new fold layer
(`exp/fold06-forms-rocks.png`, which the last entry called a miss):
"This is good actually, it's convincing. What's good about it is that
it looks like a manual artist designed the crude placement and a team
placed the rocks. So yeah we're there, we've done it. Now we need to
figure out how to do the same result but quick and dirty."

So the last entry's conclusion is **retracted**: the cells are not in
the way. That the rocks do not follow the mesh closely is what makes it
read as placed by hand. Growing rocks as skins inside the mesh is
dropped. Performance work is now asked for.

**Where the time went** (seed 3, in node): 5.3 s a cliff. The fold
layer 4.4 s of it, and 85% of that in one rule, keeping parts of the
sheet apart. The rocks 0.9 s, half of it finding the nearest place on
the sheet by trying every triangle.

**What was cut:**

- The fold layer settles 300 rounds instead of 1150 (`steps` 40, `its`
  6, `rest` 60), keeps its parts apart every second round (`skip` 2),
  and has cells of 0.3 instead of 0.25.
- The nearest place on the sheet is looked for in widening rings of a
  coarse grid: 26 millionths of a second against 253. Checked against
  the sheet's own cells on 3000 places: never beaten.

**Result:** 0.85 s a cliff in node (fold 0.46, rocks 0.38); 0.6 to
1.1 s in the page, against about 6.

- `exp/quick03-fold-cuts.png`: six cheaper settings of the fold layer,
  seed 3 (w4 is the one taken). All keep a top standing out over a
  recess with a foot. Fewer rounds make the folds a little shallower;
  keeping apart only every second round leaves a few places where the
  sheet pinches to a point; cells of 0.35 shut round tubes of air
  again, so 0.3 is as coarse as it goes with an air gap of 0.5.
- `exp/quick01-against-approved.png`: seeds 3, 7, 13, the approved
  pictures beside the quick ones. Not the same cliffs, since the sheet
  takes another path; the same kind: a dark recessed band along the
  face under a row of rocks standing out, large rocks at the face.
- `exp/quick02-more-seeds.png`: seeds 21, 34, 55.

This is now what `under: true` builds. Earlier `under` scenes in this
log were made with the old layer
(`{"plates":0,"cell":0.7,"more":1.5,"stiff":0.5}`).

**Weak:**

- Seed 3 quick has a flat slab at one end as tall as the cliff, and a
  sliver lying at the foot. Blades still stand above the top on some
  seeds (7, 34).
- Keeping the sheet apart is still most of what time is left.

## Shear: the folds with no sheet and nothing to settle (`shear.js`)

**Ruling:** "Ideally we find a brutally efficient algorithm that can
build these meta folds without needing an initial mesh at all."

**The rule** (`runs/029-rocks/shear.js`; on a mass spec,
`under: { by: 'shear' }`):

- A block of ground: flat top, a front leaning back, a rounded brow.
- A shear slides all of space straight along one direction, each
  place by an amount that depends only on where it lies across that
  direction (two long waves). In and out by height; up and down by
  depth.
- Several, one after another (`order`, `zyzy`): what one pushed out,
  the next carries up or down, and the one after pushes in or out
  again.
- Because a place slides only along the direction its amount does not
  depend on, each shear can be undone exactly. To ask whether a place
  is rock, slide it back through the shears, last first, and see where
  in the block it came from. There are no cells, no links, nothing is
  built or settled, nothing can pass through anything and no air can
  be shut in.

**Prediction before running:** one shear only makes the face jog in
and out and can turn nothing over; two begin to; three or four give a
top over a recess, a mass in front with a cleft behind, a mass hanging
over a hollow.

**Held** (`exp/shear01-order-cuts.png`, seed 3, one to six shears;
`exp/shear02-seeds-cuts.png`, seeds 3, 7, 13 at four):

- One: a face leaning in and out, nowhere overhanging by more than
  its own slope. Two: tops begin to lean out. Three and four: a mass
  one to two units out over a recess as deep with a long foot (seed 3
  cut 1, seed 7 cuts 2 and 3); a rounded mass at the front with a
  trough behind it open upward (seed 3 cuts 3 and 4, seed 7 cut 7); a
  lobe hanging forward and down from the top (seed 7 cut 6, seed 13
  cut 6). Six: more of the same, not different in kind.
- Where a recess reaches the part kept as hill, it ends in a straight
  upright wall.

**Cost:** nothing to build but a look over a coarse grid for how high
and far out the rock reaches, 10 to 20 thousandths of a second. Asking
about a place: a quarter of a millionth of a second. A whole cliff
with its rocks: 0.2 to 0.9 s, all of it now the rocks. (The sheet,
made quick, was 0.46 s for the folds alone; as first made, 4.4 s.)

**With rocks** (`exp/shear03-rocks.png`, six seeds from the side and
from in front; `exp/shear04-rocks-cut.png`, seed 34): the same kind of
cliff as the approved one. Seeds 34 and 21 have a recess at mid height
a third of the cliff deep under rocks standing out; seed 55 a top
leaning out along most of its length.

**Broke on the way:**

- A sharp brow was drawn out into thin horns; the block's brow is now
  round (`brow` 0.6).
- A recess went right through to the back and the backing showed (seed
  13). The last unit of depth is now hill and is not moved (`hill`).

**Weak:**

- Thin parts. The shears can draw rock out into a tongue or horn a
  quarter of a unit thick: a curl standing a unit and a half above
  the top (seed 13 cut 1), an apron running out along the ground (seed
  3), a blob cut off at the ground (seed 13 cut 5). Fitted with rocks
  these become pillars above the top (seeds 7, 13, 55), a flat skirt
  on the ground (seed 3) and stones lying loose in front (seeds 13,
  34, 55). The sheet could not do this: its two sides had to keep a
  unit of rock between them.
- The forms are smoother and more even than the sheet's, being waves:
  no plates, no creases. Under rocks this is hardly seen.
- No shear along the cliff was tried (`x` in `order`), so no folds
  running up the face.
- `near` finds a place on the face down the slope from a point, not
  the nearest one.

`under: true` still builds the sheet, which is what was approved.

## Shear: more variation from one cross-section to the next

**Ruling:** "I like the idea but more variation on the cross-sections
then."

With four shears acting all along the cliff, every cut of one cliff was
the same figure at another phase: the same waves, shifted. Three rules
changed, in this order.

1. **A shear acts along a stretch of the cliff, not all of it**
   (`vary` 1: each is at its strongest along one stretch and nothing
   along another, by a slow wave of its own), and there are eight of
   them instead of four (`order` `zyzyzyzy`). Predicted: different
   stretches are made by different shears, so cuts differ in kind and
   not only in phase. Held (`exp/shear05-stretches-cuts.png`, seed 7,
   ten cuts a row; row 1 as it was, row 2 this): along one cliff, a
   plain leaning face, a face with two lobes one above the other, a
   shelf standing out over a foot, a notch cut down into the top
   behind a standing front.
   First tried as a strength that only dipped (to 0.15 of itself):
   that made the cuts differ by going plain, most of seed 3 a bare
   bulge. A shear has to be stronger where it acts, not only weaker
   where it does not.
2. **Wave shapes** (`shapes`): plain; straight limbs with sharp turns;
   flats with quick steps. And wavelengths from 2 to 7 instead of 3 to
   6, changing along the cliff every 4 to 10 instead of 6 to 14 (rows
   3 and 4). Adds straight slopes, corners and small ledges to the
   outlines. Also drew the rock out into blades and wisps, worse with a
   shear along the cliff or more strength (rows 5 and 6: ribbons a
   tenth of a unit thick).
3. **Every wave about as steep as every other** (`steep`, in place of
   one size for all): a long wave moves things far, a short one a
   little. It was the short waves moving things as far as the long
   ones that made blades. `exp/shear06-steep-cuts.png`, seed 3: 0.7,
   1, 1.3, then 1 with six shears and with wavelengths 3 to 8. At 0.7
   nearly everything is thick; at 1.3 wisps again. 0.85 taken.

**As it now is** (`exp/shear07-varied-seeds-cuts.png`, seeds 3, 7, 13,
ten cuts each): no two neighbouring cuts of a cliff are the same
figure. In one cliff: a slope with a beak at its top, a plain upright
face, a top with a V cut into it, a mass with a prow standing a unit
and a half out at mid height, a lobe hanging from the top over a
second lobe rising from the foot.

**With rocks** (`exp/shear08-varied-rocks.png`, six seeds): the cliffs
now change along their length. Seed 34 has, at one end, a mass
standing in front of a hollow that runs in under the top, and a plain
wall at the other; seed 3 two large rounded masses with a recess
between. Fewer stones lying loose in front than in the last entry.
Still 0.3 to 1.2 s a cliff, the folds 0.05 s of it.

**Weak:**

- Thin parts are fewer, not gone: two tongues at the foot (seed 13
  cut 6), ribbons above the top (seed 13 cut 10); with rocks, blades
  above the top at one end of seeds 7 and 34, a flat skirt on the
  ground on seed 3, one loose stone on seed 21.
- A shear along the cliff (`x`) still only makes things worse.

The shear pictures of the last entry (`shear01` to `shear04`) were made
with four shears of one size (`amp`), which is gone; they cannot be
made again exactly.

## Shear variation: every step shown with its rocks

**Ruling:** "we won't continue until I've seen every single result",
then "third attempt. I'm not moving on until I see every single
result."

What had been shown for the steps of the variation work was cuts of the
folds alone; the cliff with rocks had only been rendered for the state
before and the state after. That gap is closed here. No rule changed.

`runs/029-rocks/exp/variation/` holds 28 numbered pictures, one per
result, in the order made. Each has its cuts (air left, rock grey) and
under them the cliff with rocks from the side and from in front:

- 1 to 6: how the folds build up, one to six slides, seed 3.
- 7 to 9: four slides all along the cliff, six seeds (the state that
  drew "more variation on the cross-sections").
- 10 to 15: first try, strength only dips, seeds 3 and 7 (retracted in
  the entry above; shown, not revived).
- 16 to 20: each slide along a stretch, seeds 3 and 7.
- 21 to 25: every wave equally steep, at 0.7, 1 and 1.3 and two
  variants, seeds 3 and 7.
- 26 to 28: as it now is, six seeds (cuts of seeds 21, 34 and 55 are
  new; the three before had only been cut for seeds 3, 7 and 13).
- 29: the cut through seed 34 with rocks, as kept before.

The retracted steps (10 to 20) and the state before (1 to 9) are not in
`shear.js` any more. They were replayed with scratch copies of the rule
as it stood at each step, checked to reproduce the earlier cuts byte
for byte, and the copies were not kept in the repository. Results 21
to 28 are reproducible from `shear.js` as committed.

## Debris: small stones that come off the face and lie where they stop (`debris.js`)

**Ruling:** "It's beautiful. What I do feel is missing now is finer
debris accumulating in the places where you expect it to fall." And,
while the first pictures were being made: "make sure that anything that
falls on the floor vanishes, that makes it easier to spot (not a game
rule but a viewer rule)".

**The rule.** Nothing is strewn. A stone comes off the standing rock
anywhere the bare face is steeper than a stone can lie on (`rest`, 38
degrees) and the weather can get at it (a clear way straight out, or
straight up, or between). It drops straight down until something is
under it. Then it looks one stone's width to every side; if from one of
those places it would end lower than `rest` allows, it goes to the
lowest and looks again. Where no side is low enough it stays. Sizes are
long-tailed (0.03 to 0.22). A stone's form is a block in the rock's
grain broken eight times. Stones give way to rock and to each other as
balls 0.7 of their size, so neighbours share a little room and nothing
passes through anything.

**Predicted, before the first picture:** an apron at the foot, deepest
under the tallest steep faces and no steeper than `rest`; heaps on
shelves under steep faces; the floors of clefts filled; nothing on
steep faces. Expected to break: stones perched on single stones, heaps
against the two ends of the box, the apron hiding the foot.

**What held** (`exp/debris01-seeds-a.jpg`, `-b.jpg`: six seeds;
`exp/debris05-cuts.jpg`: cuts): all four. In the cuts the stones lie on
the ground against the foot, on shelves, in the notches where two rocks
lean apart, and on sloping tops up to about `rest`; no steep face
carries any. `exp/debris03-rest.jpg`: at 28 degrees the heaps are low
and run out wide, at 48 they stand tall against the wall and stay on
slopes that are bare at 28.

**What surprised.**
- Most of what gathers on the rock is not on shelves but along the
  borders between neighbouring rocks: the wedge-shaped gaps collect a
  string of stones each, so the borders are drawn in rubble.
- Under a rock that stands out over the ground the stones land in a row
  that follows the outline of its edge and leave the ground under it
  bare (seed 7, `exp/debris06-floor.jpg`).
- A rim of stones on the cliff top beside every rock that stands above
  it (seed 3). It follows from the rule; whether it is wanted is open.
- About half of all places tried give no stone: no room in a tight gap,
  or shut in.

**What broke, and what was changed.**
- Stones gathered in hollows shut in behind the rock. Hence the weather
  condition; before it, any steep face gave stones.
- `n` first counted places tried, so a third fewer stones lay than
  asked. It now counts stones that come off.
- With few or shallow breaks the stones were small dice
  (`exp/debris04-size-and-form.jpg`, rows 2 and 3). Breaks now go 0.35
  to 0.8 of the way out from the middle, eight of them.

**A way of looking, not a rule.** Each stone knows whether it lies on
the floor (the ground, or stones that lie on the ground) or on the
rock. The page leaves the floor ones out unless `debrisFloor` is set on
the scene (`exp/debris06-floor.jpg`: the same stones, drawn and left
out). In the cuts they are drawn pale. Of 3000 stones, 750 to 1090 lie
on the floor.

**Measures** (beside the pictures, not to judge by): 3000 stones take
0.23 to 0.36 s per cliff, 8000 take 0.8 s, 20000 take 2.4 s
(`exp/debris02-amount.jpg`). A stone is about 35 triangles: 3000 stones
are 106 thousand triangles against about 3 thousand for the rock.

**Weak, and open.**
- The triangle count, if the stones are to be kept as they are.
- A stone gives way as a ball but is drawn flat and angular: corners
  can stand a little into rock or into a neighbour, and a stone does
  not tip to the slope it lies on.
- Every steep place gives stones alike. Nothing ties the amount to how
  broken the rock above is, and large stones run no farther than small.
- Only on a cliff built `under` a fold layer.
- The amount: 3000 is kept as the default; 8000 reads as gathered
  rather than scattered, at three times the cost.

## Sediment: the deposit first, then the same division as the cliff, finer (`sediment.js`)

**Retracted: the loose stones of the entry above** (`debris.js`,
`exp/debris0*.jpg`). The user on seeing them: "It looks pretty
terrible, like polysterene pebble garnish. they have no weight so they
balance large stacks rather than settle deeply". Looked at very close,
that was right: strings of stones wedged up steep seams, stones on
their corners with daylight under them, loose airy heaps, single stones
perched on small facets. `debris.js` stays as a record and is not a
starting point. A rewrite that gave each stone weight (looking further
for lower ground, nestling, tipping to the slope) was begun and dropped
unrendered when the user gave the direction below.

**The direction (the user's):** "The solution is simple actually, you
apply the same voronoi foam you have in the cliffs, but apply it as
sediment."

**Predicted before running:** a deposit that is first a filled body
(where it lies and how deep) and only then divided into fitted pieces
cannot balance or show daylight, because no piece is ever placed. It
should sit deep in clefts and against the back of shelves, and read as
packed.

**The rule, two parts.**
- *Where it lies.* Material comes off bare steep faces the weather can
  reach, as before. Each little of it drops to the floor under it and
  moves to the lowest side for as long as that is lower than `rest`
  allows. Kept as depths over a level grid (`grid` 0.06), with several
  floors in a column under overhangs. It fills from the bottom.
- *What it is made of.* Centres through the deposit and the air just
  over it, many small and few large, largest first, each only where its
  piece lies wholly in the deposit or wholly out of it (`fit`). Each
  takes the room nearer to it than to any other, by size, as the
  cliff's rocks do. Pieces centred in the deposit are the stones; the
  top of the deposit is the walls they had against the air pieces. A
  stone that would reach into a rock is cut off flat at that rock's
  face. Walls between stones open as wedges at the surface, the cliff's
  own rule.

**What came out** (`exp/sediment01` to `12`, each numbered in its
title; `exp-sediment.json`):
- Packed banks in gullies, clefts and at the back of shelves, on all
  six seeds (`sediment01`, `02`, `03`). Stones lie with a whole side on
  the rock. Against the rejected stones at the same places:
  `sediment04`.
- More material fills a cleft from the bottom and then runs over onto
  the slope below (`sediment05`, `06`).
- A steeper resting slope keeps more on the rock: 2.8, 3.5, 3.9 of 6
  units at 25, 38, 50 degrees (`sediment07`).
- In cut (`sediment12`): stones cover most of what settled; a thin pale
  skin is left where the deposit is too shallow for any piece.

**What surprised.**
- Coarse pieces nearly empty the picture (`sediment08`): 2117 stones at
  the default size, 489 at 0.05 to 0.35, 104 at 0.08 to 0.5, from the
  same deposit. Large pieces only fit where the deposit is deep, and on
  a cliff it rarely is. The deposit decides the stone size, not the
  other way round.
- Flat pieces read as settled; pieces as thick as wide, or in the
  cliff's own upright grain, stand up like shards (`sediment09`).

**What broke, and what was done.**
- Stones strung up steep narrow clefts again. Cause: a cleft narrower
  than a grid square showed as a row of pits. A square is now open at a
  height if it is open there at its middle or towards any corner
  (`wide`).
- With the ground pile left out, stones on a rock foot buried in that
  pile stood as a sheer wall. They now count with the ground pile
  (rock lower than the top of the pile within `near`).
- Lone stones on thin patches. A stone with no other stone against it
  is left out (`strays` keeps them; `sediment10`).

**A way of looking, not a rule.** The pile on the ground is left out
unless `sedimentFloor` is set (`sediment11`). It settles all the same.
Asking for it sets more centres, so the stones on the rock are then
divided differently, though they lie in the same places.

**Measures** (beside the pictures, not to judge by): at the default (6
units) 1.3 to 2.1 s per cliff in the page, 1600 to 2100 stones drawn,
34 to 45 thousand triangles against about 6 thousand for the rock. 24
units: 6 s, 150 thousand triangles. About half of what comes off
reaches the ground.

**Weak, and open.**
- Cost. Slower than the rock it lies on, and several times its
  triangles.
- Small groups of two or three stones still lie on slopes where the
  deposit is thin.
- At the cliff's two ends material banks against the end of the box.
- The amount is one number for the whole cliff; nothing ties it to how
  broken the rock above a place is.
- Stones are cut flat against one rock face each; next to a rock's
  corner a small gap can show.
- Only on a cliff built `under` a fold layer.

## Sediment: only its surface, as one skin (`sediment.js`, default)

**Retracted: the deposit divided into separate stones** (the entry
above; kept as `stones: true`). Ruling: "doesn't look good because
we're generating individual pebbles. It's sediment so we only need the
surface foam that implies rubble lies there." The settling is not
retracted: where the material lies and how deep is the same.

**Prediction.** If only the surface of the settled deposit is made, as
the border between a layer of centres just under it and centres in the
air over it, it will read as ground with a broken top: creases between
pieces, no gaps, no stone standing free. It should also cost less, as
nothing under the surface is built.

**The rule.** One layer of centres under the settled surface, largest
first, a large one only where the deposit is deep enough (`fit`). Over
each, `caps` centres in the air at the mirrored height, spread about
it. Where the ground falls away beside a piece, a centre in that air
(`guard`). Each centre takes the room nearest it; the room of the
under centres, where it faces air, is the skin. Pictures:
`runs/029-rocks/exp/skin01` to `skin07`.

**What came out.**
- One surface. Pieces meet in creases; in cut (`skin07`) the skin lies
  on the settled surface and nothing is built beneath it.
- `caps: 1` gives flat tilted facets joined edge to edge, with small
  steps between them: the nearest thing to the cliff's own face at a
  finer size. 3 to 12 give each piece a domed, faceted top with deep
  creases between (`skin04`).
- Putting the under centres deeper (`depth` 0.8) makes the creases
  shallow and the surface calmer (`skin05`).

**What surprised.** The prediction held only in part. With several
caps the tops dome, the creases between them go dark, and close up the
skin reads as closely packed small stones after all (`skin03`, seed 7
most). It is one surface in the geometry and a field of knobs to the
eye. From the whole-cliff distance less shows than with the stones
(`skin02`).

**What broke, and what was done.**
- Centres were set inside bare rock: 80 thousand of them, 10 s. Now
  only over columns that hold deposit.
- Holes and flying slivers: 798 faces against the box or against
  unbuilt room, in open air, were not drawn. They are drawn now, and
  deposit thinner than `thin` gets no skin.
- With nothing holding it, the skin bulged into lumps. Centres are now
  paired across the settled surface, as the cliff's are across its
  fold layer.
- Paired one to one it read as separate flat plates with slabs
  floating at the edges; hence `guard` and `caps`.
- On thin deposit the caps sank the skin into the rock; hence `fit`
  and `rise`.

**Measures** (beside the pictures, not to judge by): six seeds at the
default, 729 to 953 pieces, 24 to 33 thousand triangles, 0.72 to 1.0 s
in the page; the stones were 2117 pieces, 45 thousand, 2.2 s on seed
34. `caps: 1`: 14 thousand, 0.55 s. Fine (0.02 to 0.12): 83 thousand.
Coarse (0.05 to 0.35): 11 thousand. 24 units: 59 thousand, 2.3 s.

**Weak, and open.**
- Close up the default still reads as pebbles (above). Whether flat
  facets (`caps: 1`) or a shallower relief is the surface meant is not
  settled.
- With the ground pile drawn (`skin06`) it is a band of knobs along
  the foot.
- 69 to 196 lone pieces are left out per cliff, so thin patches show
  nothing.
- Still several times the rock's triangles.
- Still banks against the ends of the box.

## Sediment: one soft body with large slabs lying in it (`sediment.js`, default)

**Set aside: the skin of facets** (the entry above; kept as
`skin: true`). Ruling on it: "It's sediment, that means there's an
infinite gradient of debris that has settled in the crevasses. So it
should look like thick oatmeal with large shards embedded into it".
The settling is again unchanged.

**Prediction.** Debris of every size means most of it is too fine to
be a thing. If the settled top is drawn as one smooth surface, and
only the few large pieces of the same size range are made as bodies
lying in that surface, it will read as a filled mass and not as
stones; pieces a little too small to be bodies should show as swells
in it.

**The rule.** One point over every square that holds deposit, evened
out with what is beside it; thinning to nothing over bare rock at the
same level, running level into rock that stands higher, none beside a
drop. Pieces by one size law (`pieces`, `grade`): one smaller than
`shard` raises the surface over it (`lump`); a larger one is a flat
long slab, set where the deposit is deep enough to hold it, at a slant
in the surface, part of it out. Pictures: `runs/029-rocks/exp/mass01`
to `mass08`.

**What came out.**
- A soft mass that fills hollows, gullies and shelves and thins out
  cleanly on the rock; flat angular slabs lie in it at slants
  (`mass04`, seed 7 most clearly; `mass05` for none, flat, steep, few,
  many).
- With the ground pile drawn it is an apron along the foot, not a band
  of knobs. (Not pictured: ruled out while this was being made, "No
  floor pile up, it only distracts". It stays off.)
- Lumps twice as tall stand up as cones (`mass06`): the swell is one
  smooth bump per piece, and tall it is a spike.
- Flat-shaded, the same surface shows its triangles and reads as noise
  (`mass06`).

**What surprised.** Almost all the cost is the settling: the surface
and slabs take about 70 ms and 14 to 19 thousand triangles; the stones
were 83 thousand and the skin 47 thousand for the same deposit.

**What broke, and what was done.**
- Borders toothed along the squares. The surface is now carried on
  under the rock, so the border is where the two cross.
- Curtains hanging a metre down. One border point was shared by
  deposits at different heights beside the same open column; each
  level now has its own.
- Flaps hanging over drops. The deposit is none beside a drop.
- Slabs poking out of bare rock where the deposit was too thin to
  show. A slab is set only where the deposit is twice `thin` deep and
  the surface there is clear of rock.

**Measures** (beside the pictures, not to judge by): six seeds at the
default (12 units): 4.2 to 5.7 thousand squares, 52 to 78 slabs, 257
to 339 lumps, 13.6 to 19.3 thousand triangles, 0.71 to 0.99 s, of
which settling 0.64 to 0.90 s.

**Weak, and open.**
- The slabs are the same grey and the same kind of faceted body as the
  cliff's rocks; a slab beside a rock can be taken for part of it.
- They are flat tablets with blunt ends more than pointed pieces, and
  on some cliffs few are in view (seed 34's shelves).
- On steep rock a thin patch ends in a ragged lower border (`mass01`,
  the cleft).
- Under a low roof the border against the roof is stepped (`mass04`,
  seed 55 first).
- The lumps are faint from any distance.
- Changing a slab number moves all slabs: they share one stream of
  chance.
- Settling is the cost and has not been made quicker.
- Still banks against the ends of the box.

## Sediment: many more slabs, of mixed sizes, free to pass through anything

**Ruling.** "This works but I want way more shards of various sizes,
they're allowed to intersect with anything as well, that's the beauty
of this putty it resolves that you have to abide by physics".

This sets aside, for the slabs in the sediment only, the rule that
bodies give way to each other: a slab may pass through another slab,
through the soft body and into the rock under it. The soft body is
what they are stuck in. The cliff's own rocks are not changed.

**Prediction.** With the spacing dropped and the smaller pieces of
the size law also made as slabs, each with its own proportions, a
deposit will read as a mass with broken pieces of every size stuck in
it at all angles, and crossings will read as pieces jammed together,
not as errors.

**What changed.** Pieces 0.04 to 0.5 (were 0.05 to 0.45), graded a
little coarser; a piece is a slab from 0.07 up (was 0.14); four times
the cover (`cover` 4, was 1); no spacing (`clear` 0; `clear` 0.8 gives
the old spacing); a slab needs the deposit only half its thickness
deep (was all of it); length, thickness and breadth each drawn from a
range per slab; slant up to 45 degrees (was 35). Pictures:
`runs/029-rocks/exp/shards01` to `shards06`.

**What came out.** 606 to 801 slabs a cliff (were 52 to 78). Deep
deposits read as a jam of flat pieces at all angles with the soft
body showing between them (`shards04`, seed 7). Crossings are not
seen as such: two slabs through each other read as one broken piece.
From the front the deposits now show at whole-cliff distance as
rough patches (`shards02`).

**What surprised.** At eight times the cover (`shards05`) the soft
body is nearly gone from view and the deposit is a heap of plates;
the mass needs to show between the pieces for them to look stuck in
something.

**Measures** (beside the pictures): 30 to 40 thousand triangles for
the sediment (were 14 to 19), 0.74 to 0.79 s, still nearly all
settling.

**Weak, and open.**
- A slab on a steep part of the surface can stand almost on end: one
  upright post at the top of seed 3 (`shards04`, first).
- Thin deposits still carry few (seed 34's shelf, `shards01`).
- Slabs are still the rock's grey and kind of body.
- Changing any slab number moves all of them.

## Sediment: only the largest fifth of the pieces, set until they cover

**Ruling.** "It's too detailed. Because the smooth putty does most of
the work you can cut the 80% smallest debris and make sure the
remaining 20% covers most of the surface".

**Prediction.** Keeping the largest fifth of the size law and setting
them one after another on surface no slab lies over yet, until most of
it is covered, will give far fewer pieces and a calmer deposit.

**What happened first, and broke.** Taken to the letter (the largest
fifth of last time's sizes, lying as they did, until 70% was covered)
it took 733 to 1052 pieces a cliff: more than before, not fewer. A
slanted, half-sunk slab covers little of the surface it lies in, and
much of a slab in a narrow deposit lies over rock. The count only
comes down if the pieces are larger and lie on the surface.

**The rule now.** Sizes 0.06 to 0.7, graded coarser (`grade` 1); only
the largest `keep` 0.2 by number are made, so the smallest is 0.22.
Each is set on a square that no slab lies over yet; after each, every
square whose upright line runs through the slab over the surface
counts as covered; it stops when `cover` 0.6 of what shows of the
deposit is covered. They lie flatter (`tilt` 25, `roll` 15) and
higher in the surface (`sunk` -0.5 to 0.1). No lumps are left: the
pieces that made them are among those cut. Pictures:
`runs/029-rocks/exp/fewer01` to `fewer05`.

**What came out.** 158 to 213 pieces a cliff (were 606 to 801), 17 to
23 thousand triangles (were 30 to 40), 0.62 to 0.90 s, still nearly
all settling. Deposits read as a few large plates lying across each
other with the soft body between and under them (`fewer04`, seed 7).

**What surprised.** How much the lie decides the count: sunk deeper,
the same sizes need 394 pieces for the same cover; lying flatter, 145
(`fewer05`).

**Weak, and open.**
- The pieces are now the size of the cliff's smaller rocks and the
  same grey, and on some deposits they read as more rock, not as
  debris lying in something (`fewer04`, seeds 3 and 21).
- At 60% covered, with pieces this large, less of the soft body shows
  than before; at 30% it shows well but the pieces are sparse
  (`fewer05`).
- A long piece can stick out of a cleft like a shelf (`fewer01`, the
  cleft).
- `cover` is a count of squares by the grid, and it stops the
  setting; it is not a measure of how the result looks.

## Sediment: the pieces as blocks, not thin plates

**Ruling.** "They're too flat/thin, flat thin works without the putty
but the putty holds them upright making it very jagged and probably
that's what hogs all the detail. Or at least makes it hard to decimate
it later".

**Prediction.** A piece about as thick as it is broad shows much the
same outline whichever way it is stuck in, so the deposit will have
fewer thin edges standing up, and fewer triangles for the same cover.

**What changed.** The piece is no longer the room of one centre among
random others, drawn out flat (that gives plates and blades; kept as
`block: false`). It is a block: six sides, each leaning off square by
up to `block` 0.35, and three corners knocked off (`facets` 9). A
little longer than broad than thick (`long` 1 to 1.4, `broad` 0.75 to
1.1, `thick` 0.6 to 0.9; thick was 0.25 to 0.55). Slant 20 degrees,
middle between a little over and a little under the surface (`sunk`
-0.2 to 0.4). Sizes, the largest fifth and 60% cover as before.
Pictures: `runs/029-rocks/exp/blocks01` to `blocks05`.

**Tried on the way.** Only thickening the old shape: still slivers and
blades among them, because a room cut by random walls is often a wedge
whatever it is stretched to.

**What came out.** 107 to 167 blocks a cliff (were 158 to 213), 2.5 to
3.9 thousand triangles for them (were 4.8 to 5.8), about 23 a block.
No thin edges standing up; where blocks pass through each other it
reads as one broken lump (`blocks04`, seed 7).

**What surprised.** The soft surface is now by far the larger part:
12 to 17 thousand triangles of 14.5 to 20.7 thousand. If the deposit
is to be made lighter, that is where it is, not the blocks.

**Weak, and open.**
- With six near-square sides the blocks look cut, like bricks, more
  than broken (`blocks05`: more askew is less so, at more triangles).
- They are still the size and grey of the cliff's smaller rocks; on
  seeds 3 and 21 the deposit reads as more rock (`blocks04`).
- Little of the soft body shows where blocks lie close.
- Sunk deeper, three times as many blocks are needed for the same
  cover (`blocks05`).

## Sediment: made light. Coarse body, fewer and larger blocks, edges clipped

**Ruling.** "Don't worry about the colours. You're right on the cut,
the edges need clipping but that can be relatively simple. Soft body
should be largely hidden. We need to decimate it and find much simpler
topology, I'm willing to make drastic compromises on the realism and
detail because I know how heavy this is performance wise".

**Prediction.** The soft surface was most of the triangles and is to be
mostly out of sight, so it can be made of squares three times as wide
at a ninth of the triangles without the picture changing much; the
settling, run on the same squares, gets quicker by about as much. To
hide it the blocks have to cover more, which costs blocks unless they
are larger.

**What changed**, one after another, each measured before the next:
1. `grid` 0.06 to 0.18, for the settling and the surface alike.
2. Edges clipped: after the six sides, two to four of the eight edges
   that are not underneath are cut back across the corner (`clip`,
   `chamfer`). The three random corner cuts are dropped (`facets` 6).
3. What cannot be seen is not made (`cull`): a surface triangle with
   all three corners inside one block; a side of a block wholly under
   the surface or in the rock. Compared against the same views without
   it: at most 25 pixels in a million differ, in 5 of 12 views.
4. `cover` 0.6 to 0.9, and only the largest tenth of the pieces
   (`keep` 0.1, sizes 0.34 to 0.7) so that this does not cost blocks.
5. A block that would hide less bare surface than 0.3 of its own
   breadth is not made (`gain`): such a one is mostly in the rock or
   over others. Placing gives up after 20 misses in a row (`misses`).

**What came out**, six seeds (3, 7, 13, 21, 34, 55):

| | before | now |
|---|---|---|
| triangles, whole deposit | 14.5 to 20.7 thousand | 2.6 to 3.6 thousand |
| of which the soft surface | 12 to 17 thousand | 1.0 to 1.6 thousand |
| blocks | 107 to 167 | 76 to 104 |
| under a block, of what shows | 60% | 80 to 86% |
| time | 0.61 to 0.81 s | 0.10 to 0.15 s |

The cliffs themselves are 3.1 to 8.9 thousand triangles, so the
deposit was two to five times its cliff and is now a third to four
fifths of it. Pictures: `runs/029-rocks/exp/light01` to `light06`
(`light02` draws the triangles as lines; the viewer takes `wire` on a
scene for that).

**What surprised.**
- On its own the coarse surface is hard to tell from the fine one: a
  plain smooth sheet either way. Its detail was never seen.
- Without rule 5 one cliff (seed 55) needed 232 blocks for 90%: most
  went into narrow clefts, each hiding one square. With it, 83.
- Clipping no edges at all saves another 700 triangles and reads as
  boxes (`light06`, d); five or six clipped reads least as cut (f) at
  450 more than as set.

**What broke, and is weak.**
- The stated 90% is not reached with rule 5: 80 to 86%. The rest is
  narrow clefts where the soft body shows bare.
- The coarse squares hold less: 3.3 to 5.3 cubic metres stay on the
  rock where 4.5 to 6.3 did; more goes over the edge.
- A block may stick a corner out through a thin wall of rock, away
  from its deposit (`light05`, f: a wedge and a chip on bare rock).
- Blocks are now 0.34 to 0.7 across, the size of the cliff's smaller
  rocks, and where two lie nearly in the same place their edges double
  (`light01`, h).

## Sediment: nothing faces down. Blocks as caps

**Ruling.** "the sediment doesn't need undercutting, I think that
should drastically simplify the topology".

**Read as.** No part of the deposit faces down or hangs over. The soft
surface never did; the blocks did, each a tilted box with an underside
and one or two sides leaning out over the surface. (The deposit under
overhanging rock is left as it is: that is the rock's undercut, not
the deposit's.)

**Prediction.** A block with no underside and no overhanging side is a
top and a ring of sides: about half the triangles of a box with
clipped edges. Sides that slope in do the clipping, so the separate
clip cuts can go.

**What changed.** A block is a cap (`cap`): a top, four or five sides
sloping in from upright by 8 to 45 degrees (`sides`, `lean`), no
underside, going 0.8 of its thickness into the body (`root`). A side
that would lean out over the surface is stood upright. The slope a cap
is set to is held to the rest angle. No separate clip cuts (`clip` 0).
Hidden surface triangles are now also found at the border ring.

**Tried on the way.** First caps came out nearly twice the size of the
boxes (sides set at the box's full reach, then flaring): half as many
blocks, and they read as more cliff. Brought back with `reach`.

**What came out**, six seeds:

| | boxes (before) | caps (now) | caps, no soft surface |
|---|---|---|---|
| triangles, whole deposit | 2.6 to 3.6 thousand | 1.4 to 1.9 thousand | 0.6 to 0.9 thousand |
| of which the soft surface | 1.0 to 1.6 thousand | 0.7 to 1.1 thousand | none |
| blocks | 76 to 104 | 67 to 88 | 61 to 87 |
| triangles a block | about 20 | about 10 | about 10 |
| faces looking down | 289 to 397 | 0 | 0 |
| under a block, of what shows | 80 to 86% | 84 to 90% | 84 to 90% |

Time is unchanged, 0.06 to 0.14 s. Pictures:
`runs/029-rocks/exp/caps01` to `caps07`.

**What surprised.**
- The soft surface is now the larger part again, and most of what is
  left of it is its border ring, which lies in the rock by design and
  so is never inside a block. Without the ring (`rim: false`) the
  surface is 150 triangles and the place looked at is hard to tell
  apart (`caps07`, a against c).
- With no soft surface at all (`body: false`, each cap run down to the
  rock) the deposit is 600 to 900 triangles and still reads as a
  deposit (`caps01`, right column; `caps05`). What goes is the fill
  between blocks: the gaps show rock.

**What broke, and is weak.**
- No dark gaps under blocks any more: flatter to look at than the
  tilted boxes (`caps01`, a against b).
- Some caps come to a sharp point where two sloping sides meet at a
  high corner (`caps01`, e, at the skyline).
- Blocks only: a cap over deep deposit flares wide on its way down to
  the rock and can come out as one very large flat face (`caps01`, f).
- Not decided here: which of the three is kept. As set it is caps over
  the soft surface.

## Sediment: whole cliffs, large

Asked for a better view of the cliffs. One cliff a frame, from the
front and both sides, six seeds (`runs/029-rocks/exp/view01` to
`view06`), and seeds 7 and 34 bare against the three ways of drawing
the deposit (`view07`, `view08`).

**Seen at this size, and weak.** Where the coarse soft surface crosses
a sloping rock face its border is saw-toothed, a flat sheet with teeth
a square wide lying out on the rock (`view02`, right of the middle;
`view07`, b and c). Blocks only does not have it (`view07`, d).

## Sediment: a material of its own

Ruling: "This sediment looks texturally too much like the cliffs and
thus it disappears." An outside opinion was asked for, as a riff; what
it said and what was taken from it is below. Geometry is not touched
here: every panel of `mat01` to `mat04` is the same mesh.

**Prediction, before running.** A change of tone alone would not be
enough, because block and cliff are both flat grey facets of the same
size, and that likeness is in the facets, not the grey. Something
smaller than a facet, drawn inside the faces, would be what separates
them.

**What was tried, one at a time** (`runs/029-rocks/exp/mat01`):
- *Tone* (`soil`, `top`, `bvar`): the soft surface and the upward
  faces of blocks go toward a warmer, lighter colour between the cliff
  and the ground; blocks differ from each other more.
- *Contact* (`foot`, `seam`): a block is darker where it goes into the
  deposit; the soft surface is darker where it is thin, along its
  border.
- *Grain* (`sedimentLook` in the scene, drawn per pixel): packed cells
  in world space, `grain` of them to the metre, three tones, dark
  between cells, optional fine dots (`stipple`), light turned a little
  by each cell (`bump`), a second lot `finer` times smaller, all faded
  out with distance. On the soft surface only (`grainOn: 'soft'`) or on
  the blocks too.

None of this is the default yet. With no `sedimentLook` and the look
options at 0 the picture is as before.

**What came out.**
- Tone and contact alone (`mat01` b, c; `mat03` b, `mat04` b): the
  deposit can be found, but it still reads as more facets, some of
  them beige. The prediction held.
- Grain on the soft surface only (`mat01` d): almost no change. The
  soft surface is hidden by design, so a material that lives on it has
  nowhere to show.
- Grain on the blocks too (`mat01` e, `mat03` c to e, `mat04` c to e):
  the deposit separates from the cliff at once, close and at whole
  cliff. Each block stops reading as one stone and reads as a lump of
  packed smaller ones.
- The grain alone, with no change of tone (`mat01` f), already does
  most of it.
- Range (`mat02`): 14 to the metre reads as fist-sized stones, 28 as
  coarse gravel, 50 without dots as grit that turns to an even grey a
  few metres off; two sizes at once (9 and 31) reads as mixed debris
  and holds up best at whole-cliff distance.

**What surprised.** That the grain does not need the tone. And that
putting it on the blocks changes what a block is: with it, the blocks
are no longer the large shards in the putty but pieces of the putty.

**What broke, and is weak.**
- On the upright sides of blocks the coarser grains read as a faced
  wall of set stones, regular and mortared (`mat01` e, `mat02` a).
- The grain is one size everywhere, whatever the size of the block.
- Cost is not measured. It is 27 cell look-ups a pixel, twice that
  with two sizes, only on the deposit's pixels. Baking it into a tiling
  picture would be the cheap form.
- The outside opinion's main point was not taken: show the soft
  surface over most of the deposit and halve the blocks. That is
  against the ruling that the soft body is largely hidden, and is left
  with the user.
- Not tried: slope-dependent variation on the soft surface; darkening
  the cliff itself next to the deposit.

## Sediment: the grain is retracted. The surface itself as fitted pieces

**Retracted, by ruling:** the per-pixel grain of the entry above. The
ruling: no textures, and if anything were ever baked it would be baked
from the many-sided rubble itself so the two agree. "What I want is
cheap rubble. And that does mean actual polygon detail and no
textures." The grain is taken out of the viewer (it is in commit
ee36f41); `mat01` to `mat04` stay as the record. The tone options stay,
off.

The ruling goes on: the soft body is the cheap way to get where fine
rubble lies without sifting particles; the deposit is a material that
fills crevasses, and "it's top surface is rocks. If the sediment is
placed properly the rocks don't require physics, it's just a deep
voronoi foam or crinkled sheet."

**The rule** (`foam: true`, with `body: false`). The settling is as it
was. Centres are set over the settled surface as the blocks were, each
no nearer another than `pack` of the mean of their two sizes. Then each
piece is cut as the room its centre has among those beside it: a top of
its own, lifted and tipped; toward each neighbour a side that starts
under the surface on the line between the two and leans in, so that two
pieces meet in a cleft; where there is no neighbour near, a side a
little way out. No underside, no soft surface. Nothing is stacked or
settled piece by piece.

**Expected, before the first picture.** Cheaper than blocks over a soft
surface, since the surface goes. And a worry: with level tops it would
read as paving.

**What came out** (`runs/029-rocks/exp/foam01` to `foam05`), six seeds:

| | pieces | triangles |
|---|---|---|
| before: blocks over the soft surface | 67 to 88 | 1364 to 1941 |
| fitted, largest tenth of sizes | 51 to 70 | 679 to 952 |
| fitted, largest quarter | 76 to 118 | 1058 to 1588 |
| fitted, largest half | 133 to 184 | 2002 to 2723 |
| fitted, largest quarter, soft surface under | the same | 2085 to 3030 |

About fourteen triangles a piece. Time as before, about 0.1 s.

- At the largest tenth the pieces are the size of the cliff's own
  faces and the deposit reads as more cliff (`foam01` b).
- At the largest quarter it reads as packed stones with stepped tops
  and clefts between (`foam01` c). At the largest half the small
  pieces stand as a field of stubs (`foam01` d).
- It did not come out as paving: tops at different heights and tipped
  are enough. With tops not tipped it begins to (`foam02` g).
- With the soft surface under it the clefts are filled level and the
  pieces stand out of a smooth floor (`foam01` f), at twice the cost.

**What surprised.** The first run let a piece with nothing beside it
run out to its full size, twice what a piece among others gets, and
those lay on the cliff as large flat faces. A side is now put wherever
no neighbour is near in a direction (`alone`).

**What broke, and is weak.**
- Small dark openings where three pieces do not quite close, with
  rock in shadow behind (`foam01` c, middle).
- It is the cliff's grey and the cliff's kind of facet. Only the size
  of piece tells it from the cliff, and on seeds 3, 21 and 55 the
  close views are hard to read for that reason (`foam03` c to h).
- Some sides are very long where a piece runs down to the rock under
  deep deposit.
- Not the default. `foam` is off as set.

## Sediment: the foam, conjoined

Ruling: "the foam isn't conjoined enough." Read as: the pieces stand
apart, with open clefts and gaps between them, where they should be
one sheet with creases.

**Prediction.** Two things keep them apart, and they are separate. The
seams did not agree where three pieces meet, which leaves openings;
and each seam lay deep under the surface with steep sides, so every
piece stood alone on its own foot. Close the first, raise the second,
and the pieces should fuse. The risk: fused far enough it stops being
stones and is a lumpy ground.

**Changed, one at a time** (`runs/029-rocks/exp/join01`, same centres
in every panel):
- *Seams that close* (`share: 'power'`): where the seam lies between
  two pieces is now such that the seams of three meet in one point. A
  side of its own is put only where a piece has no neighbour in that
  direction, at `alone` 0.75 of its size. Squares with no piece over
  them at all: 11 to 16% before, 3 to 7% now, six seeds. What is left
  is thin deposit at the border where no piece is set.
- *The seam's height* (`groove`): from 0.3 of a piece's size under the
  surface, through 0.1 and 0, to 0.08 over it.
- *How far the sides lean in* (`flank`): 8 to 30 degrees, 20 to 45,
  35 to 60; and nearly upright, where tops touch edge to edge.
- *Tops nearer one height* (`lift` 0.1 to 0.25 of the size).

Taken for the other sheets (`join02` to `join05`): seam 0.08 over the
surface, sides 20 to 45, tops 0.1 to 0.25. Not the default.

| largest of sizes | pieces | triangles |
|---|---|---|
| tenth | 51 to 71 | 605 to 812 |
| quarter | 77 to 118 | 972 to 1317 |
| half | 135 to 186 | 1704 to 2388 |

**What came out.** With the seam at or over the surface and the sides
leaning 20 degrees or more the pieces read as one crumpled sheet,
creased where they meet (`join01` e, h). With upright sides and tops
touching it reads as set paving on a slope (`join01` g). The prediction
held on both counts; where stones end and lumpy ground begins is
between `join01` e and f.

**What broke.** Sides that lean in spread going down. A piece that ran
down to the rock came out of the side of the deposit as a blade a
metre and more long (seen on whole cliffs, not in the close view). A
piece now goes only `keel` 0.3 of its size under the surface. Largest
triangle 0.9 to 1.7 square metres before, 0.5 to 1.1 after.

**Weak.**
- A few blades and flat flags are left (`join04` c, lower left; a,
  right of the middle).
- The pieces are still separate solids pushed through each other, not
  one mesh with shared corners. It looks joined; it could not be
  thinned or smoothed as one surface.
- Still the cliff's grey; told from the cliff by piece size only.

## Sediment: sizes in classes, and a few pieces taller

Ruling, on the conjoined foam: "I like this though. I do want a bit
more variance in size. But I'm starting to think discrete size
categories are better unless you have a satisfying size curve. And the
foam could probably cheat a bit further by making a few blocks slightly
taller to make it a bit more noisy."

**Why the sizes were even.** Sizes came off one curve in no order. A
large centre set late finds neighbours already close on every side and
its piece is cut down to their size, so whatever the curve says the
pieces come out much alike.

**Prediction.** It is the order, more than the curve. A few sizes set
largest first should show as sizes; a curve set largest first would
too, and would cost about the same.

**Sizes** (`classes: [[size, share], ...]`, `jitter`). Each size is set
until its share of what shows lies under it, then the next smaller.
Six seeds, `runs/029-rocks/exp/size01`:

| | pieces | triangles |
|---|---|---|
| one curve, no order (before) | 77 to 118 | 923 to 1347 |
| 0.5, 0.3, 0.17, about a third each | 116 to 154 | 1344 to 1862 |
| the same, more of the small | 131 to 178 | 1507 to 2211 |
| two sizes, 0.5 and 0.2 | 120 to 163 | 1432 to 1931 |
| four sizes, each spread, a quarter each | 118 to 162 | 1385 to 1888 |
| three sizes, the largest 0.7 | 76 to 110 | 897 to 1273 |

- The prediction held: set largest first, the sizes show (`size01` b
  against a). Three sizes read as three; two read as stones in gravel;
  four spread sizes are the nearest thing here to a curve and do not
  look better for it, to my eye.
- The cost is the small ones. A third of the surface under the
  smallest size is two thirds of the pieces.
- With the largest at 0.7 the large pieces are slabs the size of the
  cliff's faces and read as cliff (`size01` f).

**A few taller** (`tall`, `tallBy`, `tallFlank`). That share of the
pieces have their tops 0.45 to 0.7 of their size up, where the rest
have 0.1 to 0.25, and steeper sides. `size02`: one in ten, five, three;
much taller; sides leaning like the rest; sides upright. It costs
nothing, the pieces are the same.

Taken for the other sheets (`size03` to `size05`): three sizes about a
third each, one in seven taller. 116 to 154 pieces, 1361 to 1883
triangles. Not the default.

**What surprised.** The blades went with the smaller largest size:
none on six whole cliffs.

**Weak.**
- A large piece made taller is a block half a metre across standing
  out of the deposit (`size02` c, lower right). Which pieces are made
  taller is by chance, not by size.
- About 400 triangles more than the foam the ruling liked.
- Small dark openings beside large pieces are still there in places
  (`size01` e, middle).

## Sediment: the approved foam is the default. Large pieces cut in two

"Looks good." Three sizes about a third each, one piece in seven
taller, is now what `sediment: true` gives (`foam: true, body: false`,
seam 0.08 over the surface, sides 20 to 45, tops 0.1 to 0.25). The
blocks over a soft surface are still there as `foam: false, body: true,
classes: null`, and give the numbers they gave.

Ruling: "it'd be cool if some of the large blocks are cut in half but
only offset by a tiny amount in position and scale but not angle. It
implies a water crack but the rock is heavy and lodged enough to bear
it stable."

**The rule** (`crack`: that share of the pieces of the largest size).
The piece is cut across its top near the middle, in a direction taken
at random. The cut is a narrow cleft a quarter of the piece's size
deep, its walls leaning apart by 4 to 8 degrees. The second half is
moved by 3 to 8 hundredths of the size up or down and half that along
the cut, and made between 7% smaller and 5% larger. Neither half is
turned: the two tops stay parallel.

**Prediction.** Read as one stone broken while the tops stay parallel
and the step is small; read as two stones as soon as either gives.

**What came out** (`runs/029-rocks/exp/crack01` to `crack04`). Ten
triangles a cut piece. Half of the large pieces cut: 7 to 9 pieces a
cliff, 1442 to 1949 triangles against 1361 to 1883.
- On a tall piece seen from the side it reads as meant: one block, a
  dark line down its top and face, one half a little proud
  (`crack01` c, d).
- With the halves not moved at all the cleft alone already says it
  (`crack01` e). Moved three times as far it is two stones
  (`crack01` f). The prediction held.

**Weak.**
- On low pieces seen from above the cut is a thin line in grey on
  grey and is hard to find; on five of six seeds I could not pick it
  out with certainty in the close view aimed at it (`crack02`). At
  whole-cliff distance it does not show at all.
- Which large pieces are cut is by chance. A tall one shows it best.
- `crack` is off as set.

The viewer's cameras can now name the point looked at directly (a
seventh number).

## Sediment: the cleft is retracted. One flat cut, the upper half slid along it

**Retracted, by ruling.** The cut of the last entry was a narrow
V-shaped cleft with the halves nudged apart. It was first not findable
("It's hard to spot at all I can't find any"), and when made findable
by a deeper cleft with darkened walls (tried, never committed) it was
not what was asked: "I didn't want a cleft. I want a cut through a
large boulder and then have one side offset on the other, like two
stacked books misaligned slightly. But the cut can be any angle it's
still an airtight fit." The cleft, `crackDeep`, `crackLean` and the
darkened walls are gone from the code. `crack01` to `crack04` show the
retracted cleft.

**The rule now** (`crack`, a share of the largest pieces, still off as
set). One flat cut through the piece, at any angle between level with
the piece's top and straight through it (`crackTip`), through a point
part way up what shows (`crackUp`) and near the middle (`crackOff`).
The half over the cut is slid along the cut, up or down its slope and
up to 30 degrees aside (`crackSkew`), by 14 to 22% of the piece's size
(`crackSlip`), and made up to 5% larger or smaller about the middle of
the cut face. It is not turned and does not leave the cut: the two
faces stay against each other with no gap. A cut that would take off
less than 12% of the size is not made (`crackThin`). `crackMark`
colours cut pieces so they can be found; it is a way of looking.

**Prediction.** With no gap to go dark, the cut shows only as the
strip of cut face the slide uncovers: a ledge on one side, an overhang
on the other. Expected to read on tall pieces, whose sides show, and
only where that strip is shaded differently from the faces beside it;
under about 5% slide not findable, over about 25% two stones.

**What came out** (`runs/029-rocks/exp/crack05` to `crack08`). Half
the large pieces cut: 6 to 8 a cliff, 1452 to 1981 triangles against
1361 to 1883 uncut.
- On a tall piece seen close, slide against angle (`crack05`): a cut
  straight through the top gives a dark strip across the face at every
  slide, widening with it (3, 6, 9). A cut level with the top gives a
  plate lying on the piece, its edge a thin line, findable from 12%
  (4, 7). At 45 degrees the strip faces the light and is the weakest
  of the three (2, 5, 8). At 22% the piece is still one block in two
  parts; the upper bound of the prediction was not reached.
- On six cliffs, close (`crack06`): where the uncovered strip is an
  overhang it is plain (seed 13, right piece). On most other cut
  pieces it is grey on grey and I can find it only with the coloured
  copy beside it. The prediction held, and more narrowly than hoped.
- On whole cliffs (`crack07`, `crack08`) cut pieces cannot be told
  from uncut ones.

**What broke on the way.** Sliding in a direction taken at random
within the cut spent half the slide along the cut's own line, where
it uncovers nothing; it now goes up or down the slope. Level cuts
near the top of a low piece took off wafers that stuck out as blades;
the thin-half rule removed most. One thin blade still shows on seed
34 (18).

**Weak.**
- Findable without help only on some pieces, by the light. The strip
  is 7 to 11 cm on a half-metre block and the same grey as the rest.
- Each cut adds a whole cut face to both halves though only the
  uncovered strip shows.
- An upper half slid outward overhangs: a face that looks down, which
  the sediment otherwise never has.

## Cliff: a clean cut through a large body, the half above slid along it

**A misreading, corrected.** The two entries before this put the cut
in the sediment's half-metre pieces. The ruling, with a drawing over a
whole cliff: "This is what I mean, a full cut throughout. ... Then the
two halves shift, but only slightly". The lines drawn cross the
cliff's own large bodies, metres long. The sediment's `crack` stays in
the code, off; it is not what was asked for.

**The rule** (`split` in `mass.js`: how many bodies; 0 as set). After
the wedges, the standing bodies of which most can be seen from
straight in front, that many of them, are each cut clean through by
one flat cut through the middle. The cut comes out through the face as
a line at any angle and leans up to 25 degrees out of square to the
face. The half above the cut slides along the cut by 4 to 8% of the
length of the cut across the face, down the cut's slope where it has
one and aside by chance. Neither half is turned; the two cut faces
stay against each other. The sliding half is moved as it is, so it
goes a little into its neighbours on one side and leaves a slot as
wide as the slide on the other. `splitMark` colours the two halves so
they can be found.

**Prediction.** At 4 to 8% the slide is 10 to 30 cm on a body metres
across. With no gap, the cut shows as a thin line where one half
stands a little proud, and as a notch where the line meets the body's
outline. Findable on a whole cliff, but not at a glance.

**What came out** (`runs/029-rocks/exp/split01` to `split03`). Three
bodies cut on six cliffs: 3 more standing bodies and 80 to 150 more
triangles a cliff (3161 to 9044 against 3079 to 8928).
- The cut shows as predicted: a fine line across the body with a small
  step, clearest where the step is in shade (seed 7, picture 3; seed
  55, picture 17). At 3% it is at the edge of what can be found; at
  12% the halves read as two bodies leaning on each other (2 to 4).
- Six cuts on one cliff break up the large plain masses that carry it
  (6). One to three keeps them.

**What broke.**
- Choosing by the area a body turns to the front chose bodies standing
  behind others. Now a point of a face counts only if nothing stands
  between it and the front.
- The sediment is settled on the cliff as cut, and a cut body changes
  where it lies and how much: 111 to 150 pieces against 116 to 154,
  and differently placed. The slots the slide opens take material.

**Weak.**
- Some chosen bodies are still half hidden (seed 3), so their cut is
  mostly out of sight.
- Where the sliding half goes into a neighbour, thin slivers of face
  show along the join.
- The cut passes near the middle whatever the body's form; on a long
  body it can take off an end.

## Cliff: the cut's edges clipped; three cuts are the default

**Rulings.** "Sediment is allowed to cover the crack, that's
realistic." So the sediment settling differently on a cut cliff, and
into the slots, is not a fault; that line of the last entry's "what
broke" stands as a description only. "I think the cracks should get
their edges lightly clipped, that would make it more readable." And:
"overall, this looks great".

**The rule added** (`splitClip`, metres; 0.08 as set). Where the rim
of a cut face meets a face that stands in the open air, the edge
between them is clipped by a narrow flat, the same width on both
faces. Both halves get it, so the cut is a shallow notch along the
whole length it shows.

**Prediction.** The notch's two flats face away from the faces beside
them, so one of them is shaded differently whatever the light: the
cut should read as a line along its whole length, not only where the
slide leaves a step.

**What came out** (`runs/029-rocks/exp/split04` to `split06`).
- It held. Unclipped, the cut on seed 7 shows only where the step is
  shaded (1, 2). At 4 cm it is a thin line (3, 4), at 8 cm a line
  that can be followed across the body from the whole-cliff view
  (5, 6), at 15 cm a groove wide enough to read as a gap between two
  bodies (7, 8).
- On six cliffs at 8 cm the cuts can be found in the plain pictures
  without the coloured copy (9 to 20), except where the body is
  mostly behind others (seed 3, the middle one).
- 80 to 130 more triangles a cliff for the clipping (3284 to 9152
  with three clipped cuts, against 3079 to 8928 uncut).

`split` is now 3 as set: every cliff has three cut bodies unless told
otherwise.

**Weak.**
- A body chosen can still be half hidden.
- Thin slivers show where the sliding half goes into a neighbour.
- The flat is one width whatever the size of the body.

## Cliff: the cut clipped on one half; the sediment is laid first and the cuts keep clear of it

**Rulings.** "It makes the crack too wide. Only one side should clip,
I don't care which." And: "Sediment should cover and not crack, if it
obfuscates the crack then leave the crack altogether if you can get
away, it's all not high stakes, we're just adding flourish".

**Retracted and removed.** The cut in the sediment's own pieces
(`crack` in `sediment.js`, the two entries headed "Sediment: ... cut
in two" and "the cleft is retracted") is taken out of the code: the
sediment is not cracked. `crack01` to `crack08` stay as the record.

**What changed.**
- Only the half under the cut has its rim clipped. The notch is half
  as wide.
- Order. The sediment is now settled on the rock while it is whole,
  and the cuts are made after. A body is left whole, and the next one
  taken, if a piece of sediment lies on the line of the cut or on both
  halves; if it lies on the half over the cut only, the half under the
  cut is the one that moves, the other way, which looks the same. So
  no piece of sediment is on a cut, moved, or left in the air.
- A body of which less than 1.5 square metres can be seen is not cut.

**Prediction.** The sediment comes out exactly as on the uncut cliff.
Some of the most-seen bodies will be passed over, since sediment
gathers against the large ones.

**What came out** (`runs/029-rocks/exp/split07` to `split09`).
- Sediment: 116 to 154 pieces, 1361 to 1883 triangles, the same
  numbers as with no cuts at all. Held.
- Three cuts on each of six cliffs; 1 to 8 bodies passed over to get
  them (8 on seed 7, where the hollow in the middle is full of
  sediment). The cuts that remain are more often on bodies at the
  sides and the foot than on the ones in the middle of the picture.
- Clipped on one half, the cut is a thin line that can still be
  followed across the body in the whole-cliff view (1, 3, 9) and is
  plain nearer (13 to 18).
- 3211 to 9100 triangles a cliff with three cuts, against 3079 to
  8928 with none.

**Weak.**
- Because the bodies with most sediment against them are passed over,
  the cut is seldom on the largest body in view.
- A sliding half still goes a little into its neighbours; thin
  slivers show along some joins.

## Cliff: the cut's edge chipped, not grooved

**Ruling.** "There shouldn't be air between the cracks. clipping the
edges means clipping the corner. And maybe you can clip both sides as
long as you clip it unevenly, so a segmented clipping with some
variation".

**What was wrong.** The even clip took as much off the cut face as off
the outer face, the whole length of the cut. Seen side on, at the
body's outline, that was a notch of sky between the two halves
(`split09`, 17). The even clip is retracted.

**The rule now** (CHIPPED in `mass.js`). The edge where a cut face
comes out into the open is taken stretch by stretch, from one corner
of the cut face to the next. On each stretch either half may lose its
corner (nine times in ten). A chip is a wedge: nothing at a point part
way along the stretch, widening to 8 to 20 cm across the outer face at
one end, where it takes the corner off too. It goes 0.6 of that into
the cut. On one stretch the two halves are chipped toward opposite
ends, so where one is wide the other is narrow or whole.

**Prediction.** No sky between the halves except at a chip's wide end
seen exactly side on. The line is uneven, and fainter from far off
than the even groove was, since most of its length is now narrow.

**What came out** (`runs/029-rocks/exp/split10` to `split12`).
- Close (13 to 24): the cut is a tight line with dark wedges along it,
  of different lengths and on either side (seed 3, 13; seed 7, 15;
  seed 13, 17). No sky between the halves on the spire of seed 34
  (21), where there was before.
- Tried first at 0.35 deep and 6 to 16 cm: the chips' flats lay too
  nearly in the outer face to shade differently and the cut all but
  vanished. 0.6 and 8 to 20 cm is what reads.
- From the whole-cliff view (1 to 12) the cut is fainter than with the
  even groove, as predicted; on seeds 21 and 55 I find it only with
  the coloured copy.
- 3223 to 9112 triangles a cliff with three cuts, against 3079 to
  8928 with none. Sediment unchanged.

**Weak.**
- Faint from far off. The chip is what shows; between chips the cut is
  shut and has no line at all unless the slide leaves a step.
- A stretch is one face-edge of the cut; on a body with few large
  faces there are only two or three chips.

## Terraces: a bare flight of rock steps does not read (kept in the code, off; not the direction)

Asked for: terrain from the cliffs, terraced slopes. First reading, wrong: a staircase made wholly of rock. The block in
`shear.js` became a flight of blocks (`steps`, `rise`, `tread`), each standing on the one before and set back from it.

Prediction: at a tread about one body deep (1.8 to 3.4 m) the steps are swallowed; from about twice a body (4.5 m up)
they read as level benches.

What came out (three steps; treads 2–3, 4–5.5, 6.5–8.5 m; seeds 3, 7, 13; `exp/terrace01.jpg`, cross-sections in
`exp/terrace02.png`): the prediction fails at every depth. No tread is level anywhere. Before the shears the flight is
three clean steps; after them its top is a row of peaks and hollows two metres up and down. The up-and-down shears were
made to fold a face; they die away only toward the back of the block, so on a tread, which is all top and far from the
back, they act at full strength. A single cliff hides this: its top is three metres deep and the hill begins behind it.

## Cliff: walls shut against each other are not drawn

Counted while the flight was heavy: about 70% of a cliff's triangles were walls between two standing bodies that still
lie against each other. A body's wall is now left out when all of it lies flat against what is left of the neighbour's
wall toward it (`shut`, on). Where one of the two has drawn back further, or a half has slid, the wall is kept whole.

Six plain cliffs with their three cuts, before and after: 4810 → 3383, 3223 → 2224, 5299 → 3332, 9112 → 4427,
5844 → 4038, 4632 → 2844 triangles. A three-step flight: 19161 → 7903.
Checked by rendering both ways from three sides and comparing the pictures: 300 to 700 pixels of 1.1 million differ,
in patches of at most 85; the ones looked at are hairlines of light at a foot and one facet a shade lighter. No hole seen.
Build time is unchanged: the bodies are all still made.

## Terrain: a rock band in a hillside

The user's drawing: a hill, smooth ground above and below, and a band of rock where the hill steps down, the band
pinching out where the two slopes meet. Three rules, none of which touches how the rock itself is made.

1. The block's height dies out toward its ends (`die`, `ends`, `gone` in `shear.js`): steeply at the very end, evenly
   into the full height. The shears move it less where it is low. So the cliff does not end in a wall.
2. Ground lies on top of the rock (`hill.soil` in the scene): at the block's height, out over the rock wherever there
   is rock no deeper than 0.6 m under it, rolling over into the rock a little short of where that rock ends.
3. The cliff stands in a bench cut into a smooth slope (`hill.slope`, `tread`, `lean`, `roll`). Behind the hill line the
   ground is the hill. The block's top, its foot and the ground before the foot fall only a quarter as steeply, so the
   ground before the foot runs out nearly level until the hill has come down to it. For the rock this is one last
   shear, straight down by the block's height there: upright stays upright.
   Also: the up-and-down shears now start a metre behind the face and not at the back (`under.hill: 2`), so the top is
   level for most of its depth.

Tried first and dropped: sliding everything up by the slope alone. That raises the ground behind the cliff by the
cliff's height for as far back as the ground goes, so the hill had a loaf-shaped welt on it with rock on one side.
Tried and dropped: letting bodies go that stand mostly outside the rock, to be rid of blades at the ends. At half it
did nothing to them; at 0.7 it took rock from under the ground on top and left that hanging.

What came out (20 m long, 4.5 m high, hill 25°; seeds 3, 7, 13, 21, 34, 55; `exp/hill01.jpg` from in front,
`hill02.jpg` from the side and above, `hill03.jpg` from one end): a band of rock in a scoop on a smooth slope, highest
in the middle and down to nothing at both ends, ground above it coming forward between the rocks to the brow.
Rock 2897 to 5182 triangles, rubble 1613 to 2316, built in 0.7 to 2 s. The ground on top is 2400 to 2800 triangles of
a plain grid and is terrain, not part of the rock.

Surprised by: the ground on top comes down over the brow in tongues between the rocks, which nobody asked for and
which does the job of the overlap in the drawing.

Weak or broken:
- Rocks along the brow stand one to two metres proud of the hill, some as blades, most at the ends (seeds 3, 7).
- The bench is a smooth scoop with a ruled look; its lip is a plain crease.
- Toward the ends everything is slid down by a height that changes quickly along the cliff, so the rubble there lies
  at a steeper tilt than it settled at, and flat faces are bent a little (5 cm in most places, more at the very tips).
- The ground on top follows the envelope, not the bodies: where a body is missing under it, its edge hangs.
- One band only. Several up one hill, and bands that are not straight, are not tried.

## New chapter: terrain. Hills and rock made to fit each other (opened, nothing built)

The rock band in a hillside was accepted as good enough. The user's brief for what comes next, in their words:

> start a new chapter where we think about terrain topology hills matching with rocks such that we can start
> generating actual terrain. I think this is a balancing act where we have to avoid swinging too far either: in a
> terragen like terrain world which is boring; too abstract, animal crossing or RTS like terrain. The holy grail sits
> in something in between, like modern zelda and world of warcraft like terrain where there's confident choices that
> also have to negotiate with nature.

Read as geometry (my reading, not yet agreed):
- The one extreme is ground of every steepness everywhere, with no place different in kind from the next.
- The other is level floors at a few fixed heights joined by walls of one height, with nothing bent.
- Between them: ground of only two kinds, gentle enough to stand on or too steep to, with little in between; where
  each lies is decided firmly, and the lines between them, the heights and the floors themselves are bent by the hill.

What is in hand: a line along which the ground steps down by a height that changes along it and dies out at its ends,
with rock on the step and a bench before it. Where the height is nothing, the ground is whole and can be walked through.

**Retracted** (the two paragraphs from here to "Open"): this treats the ground as one height for each place, and so did the first experiment proposed with it, in plan and height only. Ruling: "Heightmaps won't work, the terrain will have too much overhang, we've ran lots of experiments on this alreayd". The cliff itself is already made without one.

Proposed first rule, not yet tried: ground steeper than it can stand does not stay ground. A smooth hill is given; where
it is steeper than a set angle it gives way into a nearly level bench and a riser, the riser taking the height the
bench did not lose. Then the lines of the risers are not drawn by anyone: they run where the hill is steep, lie one
above another where it is steepest, and end where it eases. One number, the height a riser is allowed, should run the
range from many low steps to a few high walls.

Open:
- A rock band is built along a straight line 20 m long. Risers will curve and run for hundreds of metres.
- A band is 3,000 to 5,000 triangles. Terrain needs many; whether each is built or a few are reused is undecided.
- Whether the ways through between levels come out often enough by themselves, or have to be a rule of their own.

## Terrain: rock is one material; earth is the next, and the main one

**Ruling:** "We just built a material, an important one, nowt we need the framework and other materials with earth,
soil being the main one".

Read as: the cliff work made one material, rock. Terrain is several materials and a way for them to share a place.
Proposed, not agreed:
- Every material answers the same three things: where it is, given what is already there; what it will not do; how
  its surface is drawn. Rock: wherever the folded block is; it holds any steepness and stands over hollows; drawn as
  fitted bodies. Rubble: where what comes off steep rock settles; drawn as a foam of pieces. Earth: comes down
  everywhere and settles; it holds nothing steeper than its angle of rest and never hangs; drawn as one smooth body.
- They are laid one after another, each on what the ones before left. Rock first.
- Where rock shows is then nobody's choice: it shows where earth cannot stay. One number, how much earth there is,
  should run from bare rock, through rock with earth in its hollows and on its ledges, to rock all but buried.

**First try at earth** (`from: 'above'` in `sediment.js`, `o.earth` in the scene; both off unless asked): the
sediment's own settling, which already keeps several floors over one place and so works under rock that hangs over,
but supplied from above everywhere alike, at 33°, and drawn as the soft body alone with no pieces.

Prediction: a little fills hollows on top and lies on ledges; more buries the top and banks up the foot; much leaves
only the steepest and proudest rock.

What came out (the hill band, seeds 7 and 13; none, 20, 70, 200 m³; `exp/earth01.jpg` from in front, `earth02.jpg`
from one end): from in front the range is as predicted. At 20 the rock is hardly changed; at 70 a mantle lies on the
top and comes down between the rocks; at 200 only the proudest third of the band shows.

Broken, and it is the point of the try:
- The earth is a tray. It rains on the squares the sediment keeps, and the level floor before the cliff holds all of
  it, so it lies there as a slab with a bank round its border; six sevenths of it is on the floor. On the hill that
  slab is lifted off the ground at the ends. A deposit must have no outer border: the ground it lies on is the same
  earth. The hill's ground is still a separate sheet drawn by the viewer, and that is what has to change first.
- It is slid down with the rock by the bench's last shear, after it has settled level, so it is not at rest.
- 9,000 to 13,000 triangles as drawn: the surface is the settling grid, 18 cm squares, far finer than earth needs.

## Terrain: a whole piece of land of rock and earth, with ground on shelves and under them (`runs/030-terrain`)

**Ruling** on the earth try: "I think you're starting too small. A hillscape that is also able to lean on rocks which
means yes, barely natural realms are possible, meadows on an overhanging lip with meadows underneath. Just an example.
Hard task, as this has no obvious solutions".

So not one band with earth on it, but a piece of land, 120 m square, in which ground can lie over ground.

> **Retracted in part** (see "Terrain: the land leans on its rock", below). The way the land is kept, as columns of
> open stretches, stands. The valley rule in this entry does not: one smooth trough, cut less wide in rock than in
> earth by `hard`. It left layers 3 to 6 m thick standing 20 m out as rounded tongues, which is not rock a boulder
> can be fitted into. The code for it is in commit ea7e5cd.

**How the land is kept.** No height for a place. Every place in plan has a column, and a column holds any number of
open stretches one above another, each with rock under it, rock or sky over it, and its own depth of earth. (The
sediment already kept its deposit this way; here it is the whole land, on 1 m squares.)

**The rules** (`terrain.js`):
- The land before: smooth hills, all earth, except where there is rock.
- The rock: layers lying in the hills one above another, each tilted a little and each a lens, thinned away to nothing
  over part of the land; then folded by a few shears, undone to ask about a place, as in the cliff.
- The cut: a valley taken out along a wandering line. Earth goes as far as the valley is wide. Rock does not: in rock
  the valley is only `hard` of that width. Between the two the layers are left standing out, with the earth gone from
  over, between and under them.
- Earth stands no steeper than 33°. Where it is steeper toward a neighbouring column it runs that way, onto whatever
  open stretch lies at that height: a shelf, the ground under a shelf, or down a drop. Never through rock.
- A little comes back down on everything open to the sky (0.3 m) and settles again.

**Prediction:** with rock cut as wide as earth, a plain valley with rock showing in stripes flush with its sides. As
rock is cut less, first ledges, then shelves with ground on them and ground under their lips.

**What came out** (`hard` 1, 0.7, 0.45, 0.25; seeds 3, 7, 13; `runs/030-terrain/exp/land01.jpg` to `land03.jpg`): as
predicted, on all three seeds. Ground on a shelf (gentle earth with at least 2 m of air somewhere under it), in m² of
plan: seed 3: 6, 627, 1935, 3029; seed 7: 5, 722, 2093, 3048; seed 13: 21, 454, 1593, 2429. Gentle ground with rock
over it: 6, 201, 534, 816; 20, 181, 356, 635; 7, 93, 171, 455. The pictures agree with the counts: at 0.45 and 0.25
there are lips of rock several metres thick standing ten to twenty metres out over the valley, green on top and
green or tan under them. Built and drawn in about 3 s; 80,000 to 137,000 triangles as drawn.

**Surprised by:** how little it took. The staircase that failed as bare rock is here without being asked for: the
layers are the risers and the earth lying on each one is the tread.
And the land's cut sides: the layers inside the hills can be read off them.

**Weak or broken:**
- The rock is a smooth skin found on a 1 m grid: rounded tongues, no boulders, no faces. The cliff's fitted bodies
  are not in it yet. This is the land's arrangement only.
- Lips stand out twenty metres with nothing under them. Nothing here asks whether rock can carry itself.
- Ground that is both on a shelf and under another lip, the user's own example, is rare: 0 to 31 m². The layers stand
  out by about the same distance, so the one above seldom reaches over the one below.
- Steep earth is a flat ramp at exactly 33° everywhere. Nothing rounds it.
- Earth 0.3 m deep on a 1 m grid colours the rock tops in patches.
- The valley is the only choice made, and it is one smooth trough. The view from inside is one fixed camera and sits
  badly on seeds 7 and 13.
- The earlier try (earth rained on the one band) and the hill band's own ground on top are other answers to the same
  question and are not joined to this.

## Terrain: the cliff's boulders put into the land's rock, in one window

> **Retracted** (see "Terrain: the land leans on its rock", below). Ruling on the picture: "Forget slow it looks
> terrible". The window, the smooth rock beside it and the rounded tongues it was cut into are all gone. What stands
> from this entry: the cliff's builder can be handed any envelope.

**Ruling:** "Let's roll with a his for a moment and apply our rocks" (read: roll with this).

The cliff's builder (`029-rocks/mass.js`) reads only six things from its envelope: is a place rock, the nearest place
on the face, how high and how far out the rock reaches, how deep the block is, and its height. So it can be handed any
envelope (`under.env`). Here it is handed the land's rock inside a window on one side of the valley (`rocks` in
`terrain.js`): 24 m along the valley, 30 m back into the hill, 40 m tall. The builder works at its own size and the
window is `scale` of its metres to one, so its numbers stay as they were set for the cliff. Inside the window the land's
smooth rock is drawn back 1.2 m and darkened, as what shows behind a gap. Earth is left as it is and laps onto the
boulders. A boulder face wholly under the earth is not drawn.

Prediction: lips and ledges made of fitted boulders, opened along their borders, joining the smooth rock at the
window's ends without a step.

**What came out** (`hard` 0.45; seed 3 window at x −32, seed 7 at x 20; `runs/030-terrain/exp/rocks01.jpg`):
- At three times a cliff's size the lips came out with almost nothing in them. Not looked into further; at twice it works.
- At twice, first run: the lips inside the window were gone and their backing showed as black slabs. 142 boulders had
  fallen for want of anything to hold on to: the window's back wall was still inside the zone where the earth is taken,
  so no boulder of a lip reached a held one. Now a boulder at the window's back or ends is held, because the rock goes
  on there. None fall for that reason since.
- As it stands: the lips in the window are stacks of boulders, undersides and all, with the earth lying on them and
  under them as before. 951 and 936 boulders standing; 33,730 and 37,277 triangles; 12 to 15 s for the one window.
  A count on seed 3: of rock that is in the open, 88% lies inside a standing boulder; of rock under earth, 90%.

**Weak or broken:**
- One window. The whole of one valley side would be five of them and a minute to build; all the land's rock, far more.
  The builder's time grows faster than the number of boulders (3,000 centres: 14 s; 1,400: 3.5 s).
- Black ovals on the lips' tops, a few metres across: places no boulder fills, with the backing showing. They read as holes.
- The join at the window's ends is a change from facets to smooth skin, plain to see.
- Most of the triangles are boulders deep in the hill that only just reach the open. Nothing says "only make what shows".
- The boulders know nothing of the layers: a lip three metres thick is filled with lumps, not with slabs lying along it.

## Terrain: the land leans on its rock

**Ruling** (on `runs/030-terrain/exp/rocks01.jpg`): "Forget slow it looks terrible".

**Why it looked terrible.** Not the boulders. The land's rock was layers 3 to 6 m thick, standing 20 m out of one
smooth trough as rounded tongues. A boulder's middle has to lie wholly inside the rock, so only the smallest fitted,
and they crusted a tube. The hill band read well because its rock was a block 4.5 m high and several deep. So the
rock was changed first, and the boulders put back after.

**The rule now.** (The `hard` trough is retracted; see the note under the land's first entry.)
- Layers are thick: 7 to 11 m, with 4 to 7 m of earth between (`thick`, `gap`).
- There is no trough. Each layer breaks off at its own face, a distance from the valley's line: `bed` for the lowest,
  and a `bench` more for each one above, both changing along the valley (`along`). An upper layer may stand at most
  0.15 of a bench past the one below.
- Faces are set in the rock before it is folded, so the folds lean them. Folds are gentler (`steep` 0.2).
- Earth over a layer's top is gone as far as the next face up, and `under` further (3 to 9 m), in under its lip.
- A layer ends blunt, not as a feather edge (`blunt`, `least` 4 m). Rock thinner than about 2 m, and rock that nothing
  holds up, is taken away. Rock stays 1.5 m under the hills' surface (`cover`).
- Earth settles as before, now looking at every stretch of the column beside it that it could run into.

Prediction: valley sides as steps of thick rock with square faces and flat ground on each step, lips a few metres deep
with ground under them, and faces a boulder can be fitted into.

**Boulders on the whole land** (`rocks` in `terrain.js`; no windows). One build for the land. Centres are set down
only near the open: within `skin` 6 m of open air for rock, within `near` 5 m of rock for the air and earth beside it.
Each body starts as a box a little larger than its own strength, so one at the edge of the filled part cannot grow
into the empty part. A boulder face with every corner more than 1.5 m from open air is not drawn. The land's smooth
rock is drawn back up to 3 m and darkened, as what shows behind a gap; where earth meets rock the earth is drawn where
it is and a dark copy goes back to that backing.

**What came out** (seeds 3, 7, 13, each 160 m square: `exp/land04.jpg`, `land05.jpg`, `land06.jpg`):
- The valley's sides are bands of rock 7 to 11 m high with near-square faces built of boulders, flat ground on each
  band's top, green slopes of earth where a layer is missing. Seed 7 is the strongest: two and three bands one above
  another, curving with the valley, with a separate block standing off the land's edge.
- Seed 3: 2,230 boulders standing, 44,765 triangles drawn (51,630 not drawn), 64 s in all. Seed 7: 3,111; 55,883
  (74,413); 80 s. Seed 13: 2,871; 56,522 (68,641); 100 s. The land's smooth surface is 168,000 to 175,000 triangles,
  three times the rock.
- Ground in m², seeds 3, 7, 13: in all 13,063, 14,186, 9,489; on a shelf 885, 703, 902; under rock 97, 187, 110;
  both on a shelf and under a lip 2, 5, 2.

**One change after: which way the grain runs** (`exp/land07.jpg`, seed 7). With the grain standing (`tall` 1.5, as
on the cliff) a face is tall posts with dark gaps between. With it lying (`tall` 0.75) a face is rounder blocks stacked
in courses, the gaps mostly shut, the dark recess under the lower band gone. It costs nearly twice the boulders
(5,715; 95,091 triangles) and five times the building time (320 s against 60).

**Tried on the way and dropped.**
- Layers standing square out of the old smooth trough (`out`): the trough was steeper than earth can stand, earth
  slumped over everything and the rock hardly showed.
- `steep` 0.45 with layers tapering to nothing: layers curled up like petals.
- Backing 1.2 m behind the surface: it stood in front of the second row of boulders and showed as black hollows.

**Mistakes of mine found here.**
- An old flaw in the cliff's builder: a centre that fell exactly on the sheet gave a line of no length, and once such
  a centre was taken every later one was refused. The first full land set down two boulders. Guarded; the cliffs
  come out the same to the last point (seeds 3, 7, 13).
- The rule against thin rock read its own marks as rock that had passed, so only the first box of a thin patch went;
  and the rule for the least thickness had a sign wrong. Together they left a black lattice hanging over seed 13's valley.
- Boulders at the edge of the filled part grew 20 to 30 m into empty air, until each was given a box to start from.
- Close cameras chosen by a clear sight line alone sat within a metre or two of rock. They now want clear air all round.

**Surprised me.** How much of the look was the rock's shape and how little the boulders: the same builder, the same
numbers, and the faces read as walls once the rock was thick and square. And that half or more of the triangles were
deep in the hill.

**Weak or broken.**
- Earth where a layer is missing, and over the top layer, is a flat ramp at 33°. On seed 13 these ramps are most of
  what the close views show.
- Dark recesses under some lips, where the backing shows across several metres.
- A body nothing cuts keeps flat sides of its starting box. That is a shape put in, and it shows on the largest ones.
- Standing grain: tall blades on faces, small shards poking through the meadows. The strongest boulders are as tall as
  a layer, 14 to 16 m.
- Ground both on a shelf and under a lip is still rare, 2 to 5 m².
- One valley. Away from it the hills are untouched and have no rock showing.
- Teeth 1 m wide on the edges of earth. No rubble in the land yet.
- 64 to 100 s for a land; 340 s with the grain lying.

## Terrain: layers that are not all alike

**Question** (on `land04`–`07`): "It looks great already but my main worry is that the even bands are suspiciously
exactly what we've been developing the cliffs on, do we need variety in band-width or cliff height."

The worry was right. Layers 7 to 11 m thick with 4 to 7 m between was a range I had narrowed to what was known to work.

Prediction: the boulders take any height of face from 4.5 to 26 m, and nothing else in the land minds.

**What was changed, one thing at a time** (all off unless asked for; the land of the last entry is unchanged):
1. Heights between layers: `layers` 0 (as many as the hills hold), `thick` 4.5 to 26, `gap` 2 to 12, drawn by ratio with
   most near the low end (`skew` 1.3), so a few are large.
2. Along one layer: it thins by up to 0.6 of itself and thickens again (`swell`), never to under 6 m (`thinnest`).
3. Step widths drawn from 4 to 36 m. Dropped: once (4) was in, step width already varied with the gap.

**What broke, and it was not the boulders** (`exp/land11.jpg`, pictures 83–88):
- Seed 3 drew a layer 22 m thick with 11 m of earth over it. That earth, cut back only as far as a narrow bench,
  slumped over the face and buried it: almost no rock left showing. The even land had hidden this: with 5 m of earth
  on a 15 m bench the earth stays on the bench. Now (4) `clear` 1: a layer stands back from the one below by its bench
  and by what the earth between them needs to come to rest.
- A lip thinner than about 6 m came out as a smooth black slab with a few boulders on it. Cause: a strong centre can
  only be set down where the rock is deep enough for it, so it goes elsewhere, and thin rock is left with the few weak
  ones that happened to fall there; and since each body now starts from a box its own size, they no longer grow to
  fill what is empty. Now (5) a second pass in the builder (`sat`, `satMin`): any place in rock near the open, and the
  strongest centre that will still go there, until 60 places in a row are found full. Not below 0.45 of the
  builder's metres (1.1 m here): without that floor a small land went from 381 boulders to 5,038.
  Cliffs come out the same to the last point.
  (RETRACTED IN PART, see "Terrain: what the black was": that was not the cause in thin layers. There the search for
  the nearest rock surface found nothing, so no body was ever set down, weak or strong.)

**What came out** (`exp/land08.jpg` seed 7, `land09.jpg` seed 3, `land10.jpg` seed 13; pictures 29–82; columns: even,
heights varied with `clear`, and that with `swell` and the fill):
- Seed 7 (4.6, 13.1, 7.6, 12.0 m): a wall 13 m high over a ledge under 5 m, thinner bands above. The boulders stand
  as well on the ledge as on the wall.
- Seed 3 (22.1, 7.8 m): two walls about 20 m high facing each other across the valley, and little else.
- Seed 13 (16.9, 5.8, 4.7, 9.5 m): one tall face and three low ones.
- With the fill: seed 7 from 3,048 boulders and 56,872 triangles to 4,529 and 88,017, 97 s to 173 s. Seed 3: 1,659
  and 25,592 to 2,281 and 38,087. Seed 13: 2,803 and 50,915 to 4,380 and 92,518.

**Surprised me.** That the even look rested on two things I had not seen: thin gaps on wide benches, and rock always
thick enough for the big centres. The prediction was half right: the boulders did not mind, the land did.

**Weak or broken.**
- Lips under about 4.5 m are still black where the fill's smallest body will not go (pictures 127, 128).
  (RETRACTED, see "Terrain: what the black was": the smallest body would go; it was never tried there.)
- The fill half again to twice the triangles, and near twice the time.
- Varied lands show more plain earth slope than even ones; seed 3 is mostly that.
- `swell` alone changes little that can be seen from 64 m.

## Terrain: what a lip lets go lies below it, and stones come up above it

**Asked for:** "Another separate feature is the percolation top and bottom. Scattered rocks above but also, heavier rocks
dropped down, so you can see where the overhang hangs above they dropped parts of itself through erosion in a streak
below".

Both are done to the boulders already standing, after the build (`shed`, `heave` in `rocks`; off unless asked for).

**Below** (`shed` 0.5: on half the land, in stretches 25 to 60 m long). There, a body of a lip with open air straight
under it lets go, and whatever then holds on to nothing goes with it. Each falls straight to the ground under it, goes
on down the steepest way while that is steeper than 22°, for up to 4 times its own size, and lies turned over, sunk in
by 0.2 to 0.45 of its height. A body under 1.5 m is not set down. The walls it left behind are drawn.
Prediction: under a shedding stretch a line of blocks down the fall of the ground, the largest furthest, and a bite
out of the lip over them.

**Above** (`heave` 0.5: on half the land, in patches 15 to 40 m across). A standing body with less than 1 m of earth
over its top and open sky over that may come up, the lighter the likelier: it stands 0.3 to 0.6 of its height out of
the ground, leaning up to 25°.
Prediction: stones on the shelf tops and along the brows, thinning out where the earth deepens.

**What came out** (seed 7, even layers: `exp/land12.jpg` nothing against shed, pictures 89–100; `land13.jpg` come up,
and both, 101–112. All together on the varied lands: `land14.jpg` seed 7, `land15.jpg` seed 3, `land16.jpg` seed 13,
pictures 113–130):
- Shed, seed 7: 80 let go, 77 set down, the farthest 7.7 m from where it fell. Under the lower band a row of blocks
  along the foot (picture 100); in the band a dark notch with a slab under it (98).
- Come up, seed 7: 62. On the shelf tops and at the brows (106, 110).
- Together on varied layers: seed 7, 137 let go, 102 set down, 102 came up; seed 3, 53, 26, 71; seed 13, 124, 105, 139.

**Tried and changed.** With up to 2 m of earth allowed, stones came up all over the open hills, far from any face,
because rock lies 1.5 m under the hills everywhere a layer is. At 1 m they keep to the shelves and brows.

**A change to every land:** a body that falls for want of anything to hold on to (9 to 28 a land) used to vanish. It is
now set down like the rest, if it is large enough.

**Weak or broken.**
- The blocks gather at the foot of the earth under a lip, in a row along it. A streak running down, with the largest
  furthest, I cannot show: not measured, and not plain in the pictures.
- Where a body left a lip the recess is black.
- A stone that has come up keeps the flat top it had under the earth and the flat sides it shared with its
  neighbours, so it reads as a cut block. A few still stand alone far out on a hill (picture 102).
- A block is turned once at random and may rest on an edge. It does not press the earth down, and may stand in a wall.
- In "both", the stones that came up are not the same ones as in "come up" alone: the two draw from one run of chances.
- The close views were not aimed at the shedding stretches.

## Terrain: a step as wide as its face is high

**Said** (on `land08`–`16`): "I get the feeling that more height should imply more width as well".

So far a step's width was drawn without regard to the face under it: seed 7's wall of 13 m had the same step on it as
the ledge of under 5 m, and seed 3's two walls of 20 m faced each other across a floor 20 m wide.

**The rule** (`tread` [1.2, 2.5]; off unless asked for). A bench is that many times the thickness of the layer it lies
on. The floor's half width is half as many times the lowest layer's. Where in the range, by the same chance that drew
the width before, so the layers themselves are the same as in the last entry. (The earth's run-out, `clear`, is still
added.)

Prediction: tall faces with broad steps on them and a broad floor before them, low ledges with narrow ones; seed 3's
two walls stand further apart.

**What came out** (everything of the last entry on, with and without `tread`: `exp/land17.jpg` seed 7, `land18.jpg`
seed 3, `land19.jpg` seed 13; pictures 131–166):
- Seed 3 (22.1, 7.8 m): step on the tall layer 13 m before, 33 m now; floor half width 10 m, now 17 m. The walls stand
  apart and more of each shows (144, 148, 150). 2,248 boulders before, 3,276 now.
- Seed 7 (4.6, 13.1, 7.6, 12.0 m): steps 13, 13, 10 m before; 7, 19, 9 m now. The wall has the broad step, the ledge
  the narrow one. The floor, going by the 4.6 m ledge, is now 4 m to a side: a slot (136, 142).
- Seed 13 (16.9, 5.8, 4.7, 9.5 m): steps 24, 12, 23 m before; 42, 8, 11 m now. Little to see of it: the widths are
  what the rule says but the land reads much as it did.

**Weak or broken.**
- A low lowest layer makes the valley's floor a slot. Whether the floor should go by the lowest face alone is open.
- Only the step and the floor go by height. How far a lip reaches (`under`), and how long a stretch of face runs
  before it changes (`along`), are still drawn apart from it.
- On seed 13 the close views show mostly plain slope, as before.
- Seed 7 with everything on is crowded with loose blocks (127 set down, 135 came up).

## Terrain: a face hollowed under its lip

**Said** (on `land17`–`19`): "Width could also mean concave if you take a generous lip".

A tall face had so far only one way to be wide: a broad step on top of it. The other way is depth: the top of the
layer left standing as a lip, and the face under it eaten back.

**The rule** (`hollow` 0.6; off unless asked for). A layer's face is eaten back by up to that share of the layer's
own thickness. The eating is greatest at the layer's foot and nothing at its top, and it comes and goes along the face
in stretches (the same kind of stretches a lip's reach is drawn in); where a stretch has none the face is as before.
Where the layer already has an undercut the deeper of the two holds. Earth is taken from the hollow as it is from an
undercut, and settles back into it at its angle of rest.

Prediction: a tall face leans out over a hollow at its foot as deep as 0.6 of its height (13 m under seed 3's 22 m
layer), with earth lying in the hollow; a low ledge hardly changes; the boulders hold in the roof.

**What came out** (everything of the earlier entries on; T = wide steps as in the last entry, H = hollowed without
wide steps, J = both; `exp/land20.jpg` seed 3, `land21.jpg` seed 7, `land22.jpg` seed 13; pictures 167–244):

| land | ground m² | on a shelf | under rock | boulders | triangles | let go | set down | came up | s |
|---|---|---|---|---|---|---|---|---|---|
| T3 | 7,838 | 419 | 57 | 3,276 | 61,709 | 59 | 30 | 113 | 109 |
| H3 | 10,573 | 289 | 209 | 3,051 | 49,604 | 60 | 43 | 67 | 97 |
| J3 | 8,304 | 484 | 165 | 3,410 | 65,212 | 83 | 60 | 135 | 122 |
| T7 | 13,440 | 700 | 202 | 4,974 | 98,721 | 169 | 127 | 135 | 192 |
| H7 | 11,411 | 538 | 138 | 4,528 | 95,293 | 140 | 120 | 94 | 173 |
| J7 | 13,190 | 819 | 266 | 4,905 | 99,216 | 189 | 158 | 132 | 198 |
| T13 | 7,273 | 804 | 102 | 4,448 | 93,189 | 52 | 41 | 121 | 218 |
| H13 | 9,852 | 1,096 | 320 | 4,303 | 97,269 | 136 | 110 | 139 | 190 |
| J13 | 7,349 | 852 | 115 | 4,097 | 87,424 | 65 | 52 | 112 | 185 |

- In the cut the tall layers are no longer upright blocks: their faces run back toward the foot, so the block is
  wider at its top than at its base (171, 172 against 170; 198, 201 against 197, 200).
- Seed 3, the 22 m layer, seen from the ground: a wall of boulders that leans out over the viewer and arches
  overhead (183, 186), where the wide-step land has an upright wall (182, 185). Ground under rock 57 m² with wide
  steps, 209 m² hollowed, 165 m² with both.
- Seed 7: the two tall layers (13.1, 12.0 m) overhang along their length, and the low ledge is unchanged, as said
  (213, 216). Ground under rock went down in H7 (138 against 202 m²) and up in J7 (266): H7 is without the wide
  steps, and its floor is a different width, so the two are not the same land with one rule changed.
- The boulders held in the roofs: no more let go than the land's own differences explain, except seed 13, where H
  let go 136 against 52.

**Surprised.** The hollow shows more from the ground than in the cut. In the cut it is a slant of some degrees; from
below it is rock overhead.

**Weak or broken.**
- Earth settles into the foot of the hollow at its angle of rest, so the deepest part of each hollow is buried. The
  13 m the rule eats at the foot of seed 3's tall layer is mostly earth again; what is left open is the upper part.
- The fall-off from foot to top (the square of the share of height left above) is a profile I chose. It is the
  nearest thing in the land rule to shape put in. A rule that would give it instead: beds of differing hardness
  inside one layer, the soft ones eaten further.
- Black openings under the roofs where the boulders do not reach back to the eaten face (181, 190, 210, 216).
  (RETRACTED, see "Terrain: what the black was": the boulders reached; the openings had three other causes.)
- With both rules on, seen from the cameras found for the wide-step land, the hollow is less plain than alone
  (184, 187 against 183, 186): the cameras stand further off, on the broad step.
- Seed 13 shows little of it. Its close views are plain slope in all three (236–238).
- H and J differ from T in more than the one rule only where said; but H is hollow without wide steps, so T against
  J is the comparison with one rule changed.
- Seed 7's fourth low view of H is not on a sheet.

## Terrain: what the black was

**Said**: "Yeah I like this just work wherever you want to take this". Every picture I had picked as good had a black
opening in it, so that first.

**How I looked.** A count first, and it misled: for every point of the land's smooth rock, is there a boulder within
1.5 m? It said 120 m² of 10,257 were bare on seed 7, about 1%, and I took the black for something else. Then the
pictures themselves with the dark surface behind the boulders painted red and the reverse sides of faces blue: one
view was 12% red. The count was too easy on distance, and the views look where the bare rock is. From then on the
measure was the share of a picture that is red, read beside the picture.

**Four causes, none of them what I had written before.**
1. *Layers hardly thicker than `least` took no bodies at all.* The land tells the builder how deep in the rock a
   place is, and for a layer 4.6 m thick with `least` 4 that figure stops rising 0.6 m in. A body is set down on the
   line back from the nearest rock surface, the surface is found by stepping down that figure, and where the figure
   is level the search stopped where it stood and the body was refused. So seed 7's ledge stood as bare dark rock
   10 m long (245, 247). Now, where stepping fails: the nearest way out along fourteen straight lines.
2. *The fill stopped before it found the thin rock.* It ends when 60 places in a row are found full, and thin rock
   is a small share of all rock. Now the land also hands the builder every other box of its grid that is rock one
   box in from the open air (`spots`), each to be tried once. 176 to 644 more bodies a land.
3. *A body that let go left a hole with nothing behind it.* Bodies are only made near the open, and a large one is
   as deep as that whole skin. Tried and retracted the same day: the dark surface drawn back past the place the body
   left (it tore into spikes); bodies made deeper under shedding lips, and only bodies with bodies behind them let
   go (69 of 155 were refused on seed 7 and the holes that remained were as bare). Now a body that lets go BREAKS,
   along a plane through its middle that faces the nearest way out of the rock. The half toward the open is set
   down below. The other half stays, and its broken side is the scar.
4. *Faces left out as buried that were not.* A face was left out if all its corners lay more than 1.5 m inside the
   land's smooth rock. But the bodies of the air reach into that rock in places, and a face looking into such a
   bite is in the open. Now: a body of the air is open if its middle lies in open air or it borders an open one, and
   a face toward an open one, with a corner well inside the rock, is drawn.

**What came out** (`exp/land23.jpg`, pictures 245–264: the same lands from the same cameras, before and after).
Share of the picture that is the dark surface, before and after:

| view | before | after |
|---|---|---|
| seed 7 hollowed, low view u (245, 246) | 11.6% | 0.5% |
| seed 7 hollowed, low view w (247, 248) | 12.5% | 0.8% |
| seed 7 hollowed, from above a (251, 252) | 1.5% | 0.1% |
| seed 3 hollowed, low view u (253, 254) | 2.8% | 0.4% |
| seed 3 hollowed, low view v (255, 256) | 1.6% | 0.3% |
| seed 3 both, from above b (257, 258) | 1.5% | 0.4% |

What it costs, same lands: seed 3 from 3,410 standing bodies and 65,212 triangles to 4,058 and 76,306, 122 s to
147 s; seed 7 from 4,905 and 99,216 to 6,225 and 130,604, 198 s to 260 s; seed 13 from 4,097 and 87,424 to 5,108 and
118,768, 185 s to 214 s. The cliffs of 029 come out the same to the last point.

**Surprised.** That the thin ledges had never been a matter of size. I had explained them twice (strong centres
want deep rock; the smallest body will not go) and both explanations fitted the pictures.

**Weak or broken.**
- Every land with boulders now comes out with other boulders than before. The pictures up to 244 cannot be remade
  exactly.
- Small dark openings are left (246, middle). One view went the other way before cause 4 was dealt with (seed 3 both,
  low view u, 0.2% to 1.2%) and was not measured again after.
- A broken body's neighbours show their plain walls where the half went; those walls do not open into wedges as
  other borders do.
- More bodies, more triangles: a quarter to a third.

## Terrain: the hollow bed by bed, and the land seen standing on it

In the last entry but one I wrote that how the hollow falls off from foot to top was a profile I had chosen, the
nearest thing in the land rule to shape put in, and that beds of differing hardness would give it from a rule.

**The rule** (`beds` [4, 10], with `hollow` now meaning reach; off unless asked for). A layer is a pile of beds, each
drawn 4 to 10 m thick by ratio, the last taking what is left, each with a softness drawn evenly from 0 to 1. A bed is
eaten back by its softness, times `hollow`, times the rock that lies over it in its own layer: a roof reaches no
further than there is rock in it to carry it. So the top bed is never eaten, and a layer too thin for two beds keeps
its face. Along the face the eating comes and goes as before.

Prediction: tall faces in two to four flat-fronted bands; under a harder bed a hollow with a level roof; where a hard
bed lies under a softer one, a ledge part way up; the top band always furthest out; hollows above the foot stay open,
where the smooth hollow's deepest part is buried by earth; low ledges unchanged.

**What came out** (the smooth hollow at 0.6, beds at reach 1, beds at reach 2; everything else on, and the boulders
as after the last entry; `exp/land24.jpg` seed 3, `land25.jpg` seed 7, `land26.jpg` seed 13; pictures 265–354):

| land | ground m² | on a shelf | under rock | standing bodies | triangles | let go | set down | came up | s |
|---|---|---|---|---|---|---|---|---|---|
| seed 3 smooth | 8,304 | 484 | 165 | 4,058 | 76,306 | 93 | 48 | 156 | 147 |
| seed 3 beds 1 | 8,133 | 470 | 133 | 3,961 | 76,315 | 83 | 44 | 152 | 131 |
| seed 3 beds 2 | 8,049 | 554 | 204 | 4,246 | 84,048 | 92 | 60 | 135 | 142 |
| seed 7 smooth | 13,190 | 819 | 266 | 6,225 | 130,604 | 212 | 149 | 185 | 260 |
| seed 7 beds 1 | 13,457 | 718 | 228 | 5,890 | 125,974 | 207 | 144 | 181 | 228 |
| seed 7 beds 2 | 13,067 | 800 | 236 | 6,216 | 136,951 | 207 | 162 | 197 | 255 |
| seed 13 smooth | 7,349 | 852 | 115 | 5,108 | 118,768 | 83 | 58 | 163 | 214 |
| seed 13 beds 1 | 7,365 | 826 | 102 | 5,780 | 123,682 | 73 | 47 | 171 | 293 |
| seed 13 beds 2 | 7,406 | 859 | 116 | 5,708 | 126,488 | 77 | 50 | 169 | 271 |

- The piles: seed 3's 22.1 m layer is 7.0 m (softness 0.62), 5.6 m (0.13), 9.5 m. Seed 7's 13.1 m layer is 4.1 m
  (0.39) under 9.0 m; its 12.0 m layer 7.3 m (0.78) under 4.7 m. Seed 13's 16.9 m layer is 7.3 m (0.50) under 9.6 m.
  Every other layer is one bed.
- In the cut, a tall block now has a square notch at its foot under an upright upper part, where the smooth hollow
  gives a slant (270 against 268; 329, 330 against 328). That much of the prediction held.
- **No ledge part way up, anywhere.** The rule multiplies a bed's softness by the rock over it, and that grows toward
  the foot, so the foot bed is nearly always the one eaten furthest. In the four layers with more than one bed, none
  has an upper bed eaten further than the one below it. The rule gave back the shape I had drawn by hand: deepest at
  the foot, nothing at the top.
- From above and from across the land the three cannot be told apart (274–279, 304–309, 334–339). Ground under
  rock is a little less with beds at reach 1 than with the smooth hollow, and about the same at reach 2 except on
  seed 3.

**Standing views** (new: `tools/standing.cjs`, and the viewer now takes how many degrees high a view is). The eye
2 m over ground a person could stand on, 45° high, looking nearly level. Every such place is tried in twelve
directions with a fan of sight lines; kept are views with rock, sky and ground all in them, most of all where rock is
met from beneath. The first run of it did not know the boulders, and half its views looked into a loose block a few
metres off; now the boulders are built there too and marked on the grid. Places under rock that pass are few: 2 to 8
a land, against 1,000 to 1,300 in the open.

**Surprised.** The strongest forms in these pictures are not the hollows. They are the thinner layers higher up,
standing out past the earth under them as slabs with open air beneath: seed 3's 7.8 m layer seen from under it
(280–282, 287, 289), and on seed 13 a slab that sweeps overhead with grass under it and beyond it (346–354). Those
were in the land all along, from the lip's undercut and the earth settling away, and no view from above had shown
them. What a picture shows depended far more on where the eye stood than on which of the three rules made the land.

**Weak or broken.**
- The beds rule earns little as it stands: it replaces a curve I chose by a rule, and the rule returns the same
  curve in steps. Ledges part way up need softness to count for more than the weight above, or beds whose softness
  is far apart (hard or soft, little between).
- Pieces of rock hang in the air off the land's edge (283). Found: they are bodies standing just outside the
  land's cut side, where the rock goes on by its rule but the land does not. Not yet dealt with in these pictures.
  The dark pieces under the land's base in the cuts are the same thing downward.
  **RETRACTED (see "Terrain: rock the earth ran out from under").** The pieces in the air are not bodies seeded
  past the cut side. They are the land's own rock, with bodies on it. The pieces under the base are a different
  thing: the builder's floor lies under the land's.
- Some standing views are still too near the rock to read (286, 288, 290, 320).
- Seed 13 has no second place under rock, seed 7 with beds at reach 1 neither (343–345, 314 are empty).
- Only one range of bed thickness and three seeds.

## Terrain: rock the earth ran out from under

Pictures 355–376, `runs/030-terrain/exp/land27.jpg`. Before on the left, after on the right. Smooth hollow, seeds 3
and 13 (seed 7 had nothing hanging and its land is the same as before, box for box).

**What I had said, and it was wrong.** The last entry gave the pieces in the air of 283 as bodies standing just
outside the land's cut side. That is retracted there. I acted on it twice before looking properly:

1. *Rock asked at the land's edge for a point past it.* Predicted: a body seeded past the side stands only if the
   land is rock at the side. Result: more of them stood, as slabs up the cut side, and the pieces of 283 were where
   they had been. Not kept.
2. *No centre set past a side of the box* (in the builder, for lands only; the cliffs' three signatures unchanged).
   Bodies seeded past a side: 29, 25, 27 on seeds 3, 7, 13, then 0. The pieces of 283 were where they had been, to
   the corner. And before the change no body seeded past a side had drawn a face more than 3 m from rock. It mended
   nothing that could be seen. Not kept: `mass.js` is as it was.

A measure misled again. "Standing bodies with no rock of the land at or round their middle" read 0 on seed 3 with
the pieces plainly in the picture. It asked whether the bodies were by rock. They were. It was the rock that was in
the air. What showed it was the picture in the diagnostic colours: the pieces have the land's dark backing inside
them.

**What it was.** The land's rule "nothing hangs in the air" lets rock be joined to the ground through rock or
through earth, and asked the earth as it lay at first. Then the earth settles. A piece of a layer that was held
only by earth beside or under it can have that earth run out, and it stayed where it was. Counted after settling
(joined to the base through rock, or earth as it now lies, box to box by their faces):

| seed | pieces | boxes (1 m) | where |
|---|---|---|---|
| 3 | 3 | 37, 47, 91 | two at the cut side 8 m over the lip (283, 355, 357, 359); one a block 5 m tall about a metre over a hill-top (361) |
| 7 | 0 | 0 | |
| 13 | 1 | 261 | 13 m by 9 m and 5 m thick, with earth and grass on it, beyond a brow (363, 365) |

**The rule now.** After the earth has come to rest the rock is asked again, with the earth as it lies. Rock joined
to the ground neither way is gone, the earth is laid and settled afresh without it, and so on until nothing is
left hanging (`hungLater` in the land's counts: 175, 0, 261 boxes). One round was enough on both seeds.

**And under the base.** A separate thing. The builder's own floor lies 1.5 m under the land's, and the land's cut
sides are drawn from 1 m up, so bodies showed under the land in every cut (367, 369): 3,397, 3,201 and 2,548
corners drawn below zero on seeds 3, 7, 13. Faces of bodies are now cut off at the level where the land's sides
begin. The first cut, at zero, left thin points showing between zero and 1 m; the picture showed them, the count
of corners below zero did not.

**Result.**
- The pieces are gone in every view of them (356, 358, 360, 362, 364, 366), and the cuts end in a straight line
  (368, 370).
- The slab that sweeps overhead on seed 13 (346–354) is still there. It was never one of these.
- The piece cut off by the picture's edge at the left of 371 and 372 is not hanging: it is a slab of the upper
  layer joined to the hill at one end and standing out over the slope for most of its length (375, 376).
- Land, before to after. Seed 3: ground 8,304 to 8,323 m², bare rock top 935 to 894. Seed 13: ground 7,349 to
  7,353, under rock 115 to 111, bare rock top 1,852 to 1,807.
- Dark backing showing, seed 3, six views, before and after: 0.08–0.63% and 0.04–0.77% of the picture. No worse.

**Surprised.**
- The block over the hill-top (361) did not read as hanging at all. It read as a standing stone, with a shadow
  under it, and I would have kept it if asked from the picture. It is a metre clear of the ground all round. The
  rule takes it with the others.
- How much of the land's rock rests on earth and nothing else. Joined through rock alone, seed 3 has 43,978 boxes
  not joined to the base, in four large pieces; seed 7 119,882; seed 13 74,192. Whole layers lie on the earth
  between them. That is as the layers were made, and it is why this could happen: the earth is the only thing
  holding most of the rock up, and the earth moves.

**Weak or broken.**
- On the two lands that changed, every boulder is different again from pictures 245–354, though only 175 and 261
  boxes of rock went. The filling stops after 60 misses in a row, which is chance: standing bodies went from 4,058
  to 3,799 on seed 3 and from 5,108 to 5,568 on seed 13. A count that swings 6 to 9% on nothing is a weak stopping
  rule.
- "Joined" is box to box by faces. A piece touching earth along one row of boxes counts as held.
- Earth that lay on a piece that went is not set down anywhere. It is gone with it.
- Checked on three seeds and one setting of the hollow.

## Terrain: the face is not a flat wall. Eight rules for it, each alone

Pictures 377–533, `runs/030-terrain/exp/land28.jpg` to `land39.jpg`.

The wall the boulders stand against is flat: in plan one smooth curve following the valley's line, in section
upright over a hollow. So the boulders carry all of the form, or the wall has to carry a little of it. This entry
tries eight ways for the wall to carry a little, each alone, each at three strengths, on the land as it stood
(seed 3: faces 22.1 and 7.8 m high). Some come of a rule of the rock. Some were asked for as ways through the land
and are put there. All are off unless asked for, and with all off the land is what it was, box for box (rock and
earth compared on seeds 3 and 7).

**The rules.** Each says where a layer's face stands, from two things about a place in the unfolded rock: how far
it is behind the plain face, and how high over the layer's foot.

- `joints` (a share of the face's height). Two sets of upright planes cross the rock, 60 to 90 degrees apart, that
  far from one another, never under 4 m. A block between them is there whole or gone whole, by where its middle
  lies to the plain face.
- `uneven` (with `joints`). Each plane is moved from its even place by up to half that share of the spacing.
- `fray` (with `joints`; a share of the face's height). Each block holds out or gives way by its own chance, up to
  that far before or behind the face.
- `gully` [how far back, as a share of the height; floor slope; how far apart in face heights]. At places along a
  face a notch goes back into it, pointed in plan, its floor rising from the face's foot.
- `lean` (degrees). The face stands back as it rises.
- `ramp` [slope; width as a share of the height]. A ledge climbs the face from foot to top and down again.
- `steps` [how many; tread per riser]. The face is so many risers, each a tread behind the one below.
- `bends`, with `wander`. How far the valley's line swings and how long a swing is.

`ramp`, `steps` and `bends` are shape put in. Nothing in the rock makes a ledge climb at 18 degrees. They are here
because ways up and turns were asked for, and they should be read as choices laid on the land, not as findings.

**Predicted, before any picture.**
- Joints: straight stretches meeting at corners; fine teeth at 0.25, a few large corners at 1.0; and where a face
  runs slantwise to both sets, an even sawtooth.
- Fray: square recesses and blocks standing free, with the hollow eating the free blocks' feet.
- Gully: pointed notches with sloping earth floors one could go up; the earth may bury them.
- Lean: softer, the lip lost, earth taking the face over.
- Ramp: a ledge crossing the tall face slantwise, the hollow biting at its foot; too thin to see on the low face.
- Steps: terraces with earth on the treads; at five risers nothing left of a low face.
- Winding: faces standing out from alternate sides, closing the view along the valley.
- Uneven (written after the first pictures): that it would break the even sawtooth.
- No prediction was written before the boulder versions.

**The bare land, seed 3** (straight down, whole piece, and nearer from two sides; plain is 377–380):

| land | pictures | thin | hung at first | hung after settling | ground m² | on a shelf | under rock | bare rock top |
|---|---|---|---|---|---|---|---|---|
| plain | 377–380 | 528 | 0 | 175 | 8,323 | 484 | 165 | 894 |
| joints 0.25 | 381–384 | 610 | 49 | 90 | 8,679 | 715 | 279 | 1,020 |
| joints 0.5 | 385–388 | 592 | 49 | 90 | 8,020 | 594 | 84 | 1,086 |
| joints 1.0 | 389–392 | 705 | 58 | 109 | 8,353 | 952 | 369 | 984 |
| joints 0.5, fray 0.3 | 393–396 | 603 | 61 | 90 | 8,397 | 758 | 189 | 1,190 |
| fray 0.6 | 397–400 | 686 | 62 | 90 | 8,300 | 883 | 277 | 1,204 |
| fray 1.0 | 401–404 | 1,024 | 277 | 64 | 8,583 | 1,021 | 537 | 1,490 |
| gully back 0.5 | 405–408 | 739 | 0 | 175 | 8,093 | 517 | 128 | 917 |
| gully back 1.0 | 409–412 | 591 | 1 | 157 | 7,995 | 545 | 120 | 919 |
| gully back 2.0 | 413–416 | 712 | 0 | 147 | 7,548 | 554 | 81 | 928 |
| lean 10 | 417–420 | 533 | 0 | 166 | 8,082 | 445 | 83 | 1,021 |
| lean 20 | 421–424 | 543 | 15 | 131 | 7,966 | 418 | 61 | 1,137 |
| lean 35 | 425–428 | 577 | 0 | 120 | 7,768 | 418 | 68 | 1,372 |
| ledge at 12 | 429–432 | 547 | 1 | 161 | 8,009 | 430 | 123 | 1,034 |
| ledge at 18 | 433–436 | 585 | 0 | 128 | 7,968 | 354 | 135 | 1,098 |
| ledge at 26 | 437–440 | 648 | 0 | 128 | 7,836 | 390 | 125 | 1,068 |
| 2 risers | 441–444 | 594 | 0 | 147 | 7,835 | 429 | 119 | 999 |
| 3 risers | 445–448 | 646 | 3 | 124 | 7,704 | 414 | 67 | 1,088 |
| 5 risers | 449–452 | 660 | 1 | 119 | 7,540 | 422 | 36 | 1,247 |
| swing 28 m, 70–110 | 453–456 | 520 | 0 | 0 | 5,659 | 787 | 141 | 1,138 |
| swing 45 m, 70–110 | 457–460 | 621 | 0 | 185 | 4,446 | 727 | 39 | 1,171 |
| swing 45 m, 45–70 | 461–464 | 694 | 41 | 3,008 | 3,745 | 437 | 43 | 990 |

What each does to the wall, by looking:

- *Joints.* As predicted. The face runs in flat stretches that meet at corners, some standing out and some going
  in. At 0.25 the teeth are fine and all alike. At 0.5 the tall face has one nose standing out and two corners
  going in. At 1.0 there are a few large corners with a flat wall either side (391, 392), and a stretch of the low
  face is gone, leaving a group standing alone before it.
- *Fray.* At 0.3 square recesses and one or two blocks standing forward with grass on top. At 1.0 the face is no
  longer a face: a field of separate blocks. The hollow goes in under some of the forward blocks (399), as
  predicted; none is eaten through.
- *Gully.* At 1.0 a notch divides the tall face into two faces at different angles with a slope of earth coming
  down between them. At 2.0 the face is in pieces with earth between. The floors lie near 30 degrees, steeper than
  the ground round them, and earth from above runs down them and over the feet of the faces beside.
- *Lean.* At 10 degrees hardly to be told from plain. At 20 and 35 the earth above runs down over the slanting rock
  and most of the face is covered. The wall goes; nothing comes in its place.
- *Ledge.* Not as predicted. The ledge is covered by earth from above along its whole length. What is left to see
  is a face whose top edge comes down slantwise until the face ends in a point, with a slope of earth past the
  point. No way across the face can be seen.
- *Steps.* Two risers: a wall with one level of grass part way up. Five: a hill of small risers, no wall. The low
  face at 7.8 m in two risers of 3.9 m is mostly under earth.
- *Winding.* It is not a change to the face at all. It is another land: long faces curving round, ground from
  8,323 down to 3,745 m². At the tightest setting 3,008 boxes of rock were found hanging after the earth settled
  and went.

**With the boulders, seed 3** (`land35.jpg`, 465–485; whole piece and nearer from two sides):

| land | pictures | standing bodies | triangles | let go | set down | came up | s |
|---|---|---|---|---|---|---|---|
| plain | 465–467 | 3,799 | 72,403 | 89 | 41 | 147 | 113 |
| joints 0.5 | 468–470 | 4,391 | 81,767 | 95 | 59 | 162 | 150 |
| joints 1.0 | 471–473 | 4,941 | 96,240 | 144 | 80 | 155 | 161 |
| joints 0.5, fray 0.3 | 474–476 | 4,716 | 93,539 | 149 | 94 | 166 | 185 |
| gully back 1.0 | 477–479 | 3,949 | 72,872 | 78 | 39 | 153 | 122 |
| 2 risers | 480–482 | 3,488 | 63,874 | 34 | 23 | 99 | 93 |
| ledge at 18 | 483–485 | 3,847 | 70,021 | 47 | 36 | 153 | 114 |

- The corners of the jointed faces hold under the boulders. Where the plain wall is one plane of bodies side by
  side (466), the jointed one has a nose with bodies on three sides of it and recesses with bodies facing each
  other across them (469). It costs 13% more triangles at 0.5 and 33% at 1.0.
- Fray at 0.3 is the heaviest-looking of the seven: separate standing masses with gaps between, some forward of
  the line and some behind (475). It no longer reads as one wall with things against it.
- The gully is the least change: the tall face in two parts with a strip of earth between (478). Triangles as plain.
- Two risers lost rock. The long low face of 466 is gone in 481 but for two small groups: its two half-height
  risers are under the earth. The tall face is two short walls one behind the other.
- The ledge at 18 degrees gives the tall face as a three-cornered wall, full height at one end and coming down to
  nothing at the other (484). The low face is gone but for one group round a hollow.

**Other lands** (`land36.jpg` seed 7, 486–501; `land37.jpg` seed 13, 502–517; bare; joints 0.5, gully back 1.0,
2 risers):

| land | thin | hung at first | hung after settling | ground m² | on a shelf | under rock | bare rock top |
|---|---|---|---|---|---|---|---|
| seed 7 plain | 168 | 0 | 0 | 13,190 | 819 | 266 | 1,376 |
| seed 7 joints | 311 | 1 | 0 | 12,710 | 1,142 | 316 | 1,592 |
| seed 7 gully | 369 | 0 | 0 | 12,646 | 677 | 193 | 1,610 |
| seed 7 2 risers | 470 | 0 | 0 | 12,133 | 530 | 184 | 1,795 |
| seed 13 plain | 585 | 0 | 261 | 7,353 | 845 | 111 | 1,807 |
| seed 13 joints | 782 | 148 | 9,920 | 7,350 | 585 | 184 | 1,734 |
| seed 13 gully | 624 | 0 | 261 | 7,389 | 780 | 112 | 1,865 |
| seed 13 2 risers | 690 | 0 | 83 | 7,187 | 670 | 92 | 2,222 |

- Seed 7, joints: in plan the faces turn into runs at two fixed directions (490). It holds together.
- Seed 13, joints: two things broke. The slab that stood out over the slope at the top left (504) is gone (508):
  9,920 boxes were found hanging after settling. It was joined to the hill at one end only, and a block went from
  that end. And the long straight faces that run slantwise to both sets of planes are an even stair in plan, tooth
  after tooth alike (506, 507). The second was predicted.
- Gully and two risers change both lands little and break nothing.

**Uneven spacing** (`land38.jpg` seed 3, 518–529; `land39.jpg` seed 13, 530–533; joints 0.5; with it at 0 the
jointed land is as before, box for box):

| land | thin | hung at first | hung after settling | ground m² | on a shelf | under rock | bare rock top |
|---|---|---|---|---|---|---|---|
| seed 3 uneven 0.3 | 631 | 61 | 97 | 8,157 | 551 | 108 | 1,088 |
| seed 3 uneven 0.6 | 705 | 71 | 98 | 8,074 | 535 | 148 | 1,072 |
| seed 3 uneven 0.9 | 725 | 24 | 182 | 8,165 | 603 | 213 | 1,033 |
| seed 13 uneven 0.9 | 779 | 114 | 9,902 | 7,021 | 576 | 192 | 1,704 |

The prediction was wrong. On seed 3 the corners move a little and nothing else can be told apart. On seed 13 the
slanting faces are still a stair; its teeth are of differing sizes and it is still a stair (506 against 530). The
stair does not come of even spacing. It comes of two fixed directions and a block kept or lost whole: a face
slanting across both must step at every block. The slab is lost as before.

**Surprised.**
- The ledge. I meant a way across a face and got a face that comes down to a point, which is nearer to the drawing
  this chapter began with (a band of rock on a hillside that thins out to nothing) than anything made on purpose
  for it.
- How little a lean leaves. A few degrees off upright and the earth has the face.
- Two risers read as nearly nothing on the bare land and took away most of a face once the boulders were on. The
  bare picture did not say that the low risers were under earth.
- Fray at 0.3 changed more with the boulders on than joints at 1.0 did.
- Uneven spacing doing nothing to the stair.

**Weak or broken.**
- Joints make a stair of any face slanting across both sets, and uneven spacing does not mend it. Open: let a face
  follow one set for a stretch and step only now and then; or turn the sets with the valley's line, which is
  nearer to putting the shape in.
- Joints can cut the one join of a slab that hangs by an end, and the whole slab goes (seed 13). The rule that
  takes hanging rock is right to take it. What is weak is a slab held by one end.
- Fray's free blocks stand to the full height of the face with flat tops. They are the layer cut by planes, and
  they look it.
- The gully's floor is a flat plane at a fixed slope, and no ground one could walk: steeper than the earth lies.
- The ledge is covered by the earth above it. A ledge that stays open would need the earth above held back.
- Steps bury low faces. Nothing stops a riser being lower than the earth is deep.
- Winding at the tightest setting lost 3,008 boxes to the hang check. Not looked into.
- Boulders tried on seed 3 only, six settings of twenty-one. Cameras `a` and `v` of the first pass showed little
  and were dropped for two at middle distance; the plan view is cut to the land.
- Every rule tried alone. Nothing here says what two of them do together.

## Terrain: master joints, to take the stair out of a jointed face

Pictures 534–581, `runs/030-terrain/exp/land40.jpg` to `land43.jpg`.

The last entry found that joints make a stair of any face running slantwise across both sets, and that uneven
spacing does not mend it: the stair comes of two fixed directions and a block kept or lost whole.

**The rule** (`master` [how many times further apart the cross set is; degrees]; needs `joints`; off unless asked
for, and with it off every land is as before, box for box, checked on seeds 7 and 13). The first set is the
master joints and lies within that many degrees of the valley's run: a valley follows its master joints. The
cross joints are that many times further apart than the master joints. So a block is long along the valley and
short across it.

The direction is tied to the valley. That is close to putting the shape in, and it is the reason the rule works.
The reading I give it is the other way round: the joints were there first, and the valley found them.

**Predicted, before any picture.** Faces in long straight runs along the valley, with a step at each cross joint.
Where the valley's line bends the steps get deeper and fewer, so a bend is a few large corners. At ratio 5 the
tall face might be one straight wall, flatter than the plain one. On seed 13 the stair gives way to a few large
steps.

**Bare land** (joints 0.5, spread 20; left column of each sheet is the even joints from 385–388, 490–493,
506–509):

| land | pictures | thin | hung at first | hung after settling | ground m² | on a shelf | under rock | bare rock top |
|---|---|---|---|---|---|---|---|---|
| seed 3 cross ×2 | 534–537 | 497 | 0 | 167 | 7,879 | 769 | 68 | 1,014 |
| seed 3 cross ×3 | 538–541 | 680 | 154 | 277 | 8,015 | 918 | 379 | 1,019 |
| seed 3 cross ×5 | 542–545 | 434 | 0 | 76 | 7,600 | 679 | 218 | 1,020 |
| seed 7 cross ×2 | 546–549 | 332 | 0 | 0 | 12,738 | 1,182 | 242 | 1,617 |
| seed 7 cross ×3 | 550–553 | 269 | 0 | 0 | 12,332 | 1,244 | 200 | 1,703 |
| seed 7 cross ×5 | 554–557 | 183 | 0 | 0 | 12,244 | 1,112 | 282 | 1,575 |
| seed 13 cross ×2 | 558–561 | 719 | 35 | 4,019 | 7,486 | 907 | 198 | 1,798 |
| seed 13 cross ×3 | 562–565 | 599 | 0 | 3,521 | 7,663 | 849 | 243 | 1,972 |
| seed 13 cross ×5 | 566–569 | 514 | 102 | 10,214 | 6,717 | 546 | 165 | 1,560 |

- As predicted on all three lands, the faces run long and straight along the valley and step at the cross joints.
  On seed 13 the stair is gone at ×3 and ×5 (562, 566 against 506). At ×2 some of it is left (558, lower left).
- Seed 3: the two pointed noses of the even joints (387) become one long flat face meeting another at a single
  corner (540). At ×5 the tall face's front is one straight wall with one step in it (545): the flatter wall I
  predicted, though it is not quite flat.
- Seed 7 at ×5: a large square recess with a nose beside it (556). In plan the land is drawn in right-ish angles
  (554).
- Seed 13: the slab that stands out over the slope at the top left, lost to the even joints, is back at ×2 and ×3
  (560, 564) and lost again at ×5 (568).

**With the boulders** (`land43.jpg`, 570–581, cross ×3; seed 3 plain and even are 465–470):

| land | pictures | standing bodies | triangles | let go | set down | came up | s |
|---|---|---|---|---|---|---|---|
| seed 3 plain | 465–467 | 3,799 | 72,403 | 89 | 41 | 147 | 113 |
| seed 3 even | 468–470 | 4,391 | 81,767 | 95 | 59 | 162 | 150 |
| seed 3 cross ×3 | 570–572 | 4,466 | 91,704 | 143 | 87 | 163 | 215 |
| seed 13 plain | 573–575 | 5,568 | 119,799 | 76 | 54 | 172 | 326 |
| seed 13 even | 576–578 | 6,552 | 135,205 | 265 | 200 | 166 | 439 |
| seed 13 cross ×3 | 579–581 | 6,939 | 152,250 | 278 | 208 | 188 | 457 |

- Seed 3 (571): the tall face is two long flat walls meeting at one corner, with boulders filling the corner's
  foot. The low face in front is in pieces. 572: a long straight wall with a single step back, the kind of wall I
  was after.
- Seed 13 (580): long straight runs of wall with steps at the cross joints and the slab at the top left kept. The
  stair of 577 is gone.
- 26 to 27% more triangles than plain on both lands.

**Surprised.**
- Seed 13's slab coming back at ×3. The even joints cut its one join to the hill; with longer blocks along the
  valley the join falls inside a block.
- How square seed 7 goes at ×5. The cross set lies 60 to 90 degrees from the master, and nearer 90 the land reads
  as walls set out by hand.

**Weak or broken.**
- The master set's direction is taken from the valley. It is the rule that makes the faces follow the valley, so
  it puts in something of the result.
- Near right-angled corners at high ratios read as built, not grown. The cross set's angle (60 to 90) is the knob
  for that and has not been tried.
- The low faces break up into pieces under any jointing: a block that is half in front of the plain face goes
  whole, and on a thin layer that is most of it.
- Seed 13 at ×2 and ×3 still lost 3,500 to 4,000 boxes to the hang check after settling. I have not looked at
  which.
- Boulders tried at one setting on two lands.

## Terrain: the rock folded with the hills

Pictures 582–626, `runs/030-terrain/exp/land44.jpg` to `land47.jpg`.

Asked: the walls do not play with the hills. Looking at the rule, they cannot. The hills are two long waves of
earth. The rock is flat layers (a little tilt, and three small folds of their own with waves 30 to 80 m and a lift
of 1 to 2.5 m) that the hills merely cut. Where a face stands is set by its distance from the valley's line. So a
face crosses a hill-top and a hollow alike, and the hill is earth lying on it.

**The rule** (`fold`, a share; off unless asked for, and with it off the land is as before, box for box, checked on
seeds 3 and 13). Before the shears, the rock is lifted and lowered by the hills' own two waves, that share of
them. A layer then arches over a hill as the ground does. With `layers` 0 the layers are counted up to
`base + relief × (1 − fold)` in place of `base + relief`, so that no layer is counted that would lie wholly above
the ground.

**Predicted, before any picture.** Where the valley crosses a hill the faces rise in an arch and come down to the
valley's floor on either side, pinching out in the hollows. The grass on top of a face is the hill's own slope
carried on. Faces step back one behind another like nested shells. At 1.5 the rock arches more than the hill and
comes through on the crests. With the hills only ±8 m against faces up to 22 m, 0.5 may hardly show.

**Bare land** (plain is 377–380, 486–489, 502–505):

| land | pictures | thin | hung after settling | ground m² | on a shelf | under rock | bare rock top |
|---|---|---|---|---|---|---|---|
| seed 3 plain | 377–380 | 528 | 175 | 8,323 | 484 | 165 | 894 |
| seed 3 fold 0.5 | 582–585 | 409 | 913 | 7,764 | 441 | 100 | 888 |
| seed 3 fold 1.0 | 586–589 | 297 | 655 | 7,006 | 344 | 28 | 1,024 |
| seed 3 fold 1.5 | 590–593 | 247 | 401 | 6,177 | 271 | 33 | 1,541 |
| seed 7 plain | 486–489 | 168 | 0 | 13,190 | 819 | 266 | 1,376 |
| seed 7 fold 0.5 | 594–597 | 140 | 0 | 12,131 | 542 | 301 | 1,377 |
| seed 7 fold 1.0 | 598–601 | 182 | 0 | 11,014 | 333 | 275 | 1,235 |
| seed 7 fold 1.5 | 602–605 | 252 | 0 | 10,352 | 199 | 207 | 1,674 |
| seed 13 plain | 502–505 | 585 | 261 | 7,353 | 845 | 111 | 1,807 |
| seed 13 fold 0.5 | 606–609 | 443 | 2,326 | 6,816 | 467 | 105 | 1,485 |
| seed 13 fold 1.0 | 610–613 | 361 | 2,414 | 6,352 | 408 | 116 | 1,756 |
| seed 13 fold 1.5 | 614–617 | 371 | 2,834 | 5,804 | 300 | 131 | 2,138 |

- 0.5 hardly shows, as predicted.
- At 1.0 on seed 7 the bands sweep: each face's top edge rises over the hill and comes down again, the face swelling
  and thinning along its length, and two bands one over the other run in the same curve (600, 601). This is the
  nearest to what was asked. Seed 3 at 1.0: the tall face's top edge sags in its middle and rises at both ends, and
  the upper face is a curved lip with a hollow under it (588).
- The arch coming down to the valley floor in the hollows: only in places. The bands thin along their length more
  than they end.
- At 1.5 the rock comes through as predicted, but not as faces: as broad bare slabs lying on the slope, the top of a
  layer with the earth gone off it (seed 3 592, seed 13 614–616, three-cornered grey sheets). The hills' slopes are
  near 36 degrees at their steepest; the rock under them, bent by 1.5 of that, lies steeper than earth will rest,
  so the earth slides off it.
- Ground falls as the fold grows on every land (seed 3 8,323 to 6,177 m²), and shelves with it.
- On the land's cut sides the layers can be seen bending (624, lower left).

**With the boulders** (`land47.jpg`, 618–626, fold 1.0):

| land | pictures | standing bodies | triangles | let go | set down | came up | s |
|---|---|---|---|---|---|---|---|
| seed 3 plain | 465–467 | 3,799 | 72,403 | 89 | 41 | 147 | 113 |
| seed 3 fold 1.0 | 618–620 | 3,322 | 61,062 | 60 | 29 | 142 | 148 |
| seed 7 plain | 621–623 | 6,225 | 126,071 | 212 | 149 | 185 | 325 |
| seed 7 fold 1.0 | 624–626 | 5,345 | 108,489 | 138 | 100 | 166 | 276 |

- 625 against 622: the plain band is a level wall along the hill; the folded band rises up over the hill in an S and
  comes down past it, with the band under it following the same curve. Fewer triangles than plain, not more.
- 620: a face running along the side of a hill, its top following the hill's slope down.

**Surprised.**
- That the bare slabs at 1.5 look like a thing of their own and not a fault: the rock's top surface, not its cut
  edge, showing as smooth tilted sheets.
- That folding costs triangles instead of adding them: less rock is cut open, because more of it lies under the
  hills' slopes.

**Weak or broken.**
- The fold uses the hills' own function. That is the point of it, but it means the rock does not make the hills:
  both are drawn from the same waves.
- The hills are ±8 m. The arches are as gentle as the hills are. Nothing was tried with larger hills.
- Seed 13 lost 2,300 to 2,800 boxes to the hang check after settling, against 261 plain. Not looked into.
- Ground falls by up to a quarter at 1.5.
- The bare slabs are smooth tops with nothing on them; the boulders were not tried there.
- One rule, alone. Not tried with the master joints.

## Terrain: larger hills under the fold, and less fold under larger hills

Pictures 627–698, `runs/030-terrain/exp/land48.jpg` to `land53.jpg`. Bare land only from here on, as asked: the
boulders take five to fifteen times as long to make and cover the form that is being judged. They come back once
the land reads.

**First: larger hills, fold 1.0** (`relief` 12, 16, 24 m either way; left column of each sheet is 8, from 586–617).

Predicted, before any picture: the arches taller, and the bands coming down to the valley's floor in the hollows
and ending there. But at 16 m the hills' steepest slopes are near 54 degrees, past the 33 at which earth rests, so
the earth will run off the crests and leave the rock bare on the hills' flanks; at 24 m the hills may be more rock
than earth.

| land | pictures | thin | hung after settling | ground m² | on a shelf | under rock | bare rock top |
|---|---|---|---|---|---|---|---|
| seed 3 hills 12 | 627–630 | 401 | 700 | 4,124 | 157 | 23 | 1,542 |
| seed 3 hills 16 | 631–634 | 302 | 673 | 2,314 | 47 | 37 | 2,148 |
| seed 3 hills 24 | 635–638 | 311 | 725 | 1,125 | 25 | 28 | 3,506 |
| seed 7 hills 12 | 639–642 | 219 | 141 | 7,117 | 184 | 187 | 1,566 |
| seed 7 hills 16 | 643–646 | 285 | 73 | 3,365 | 76 | 186 | 2,592 |
| seed 7 hills 24 | 647–650 | 500 | 1 | 790 | 41 | 77 | 4,538 |
| seed 13 hills 12 | 651–654 | 226 | 2,559 | 5,471 | 407 | 144 | 2,265 |
| seed 13 hills 16 | 655–658 | 262 | 2,702 | 4,587 | 354 | 152 | 2,902 |
| seed 13 hills 24 | 659–662 | 367 | 3,014 | 2,037 | 256 | 168 | 3,983 |

- Seed 7: as predicted. At 12 the bands rise over the hill and come down past it (641). At 16 the two bands rise to a
  point over the hill and come down to nothing at either end, one inside the other (645, 646). At 24 the band is a
  tall curved blade standing on the hill's flank (649), and the hills round it are peaks with bare grey flanks.
- Seeds 3 and 13: not as predicted. The faces do not arch; the tops of the layers come bare, as broad tilted sheets
  of rock (633, 637 a grey dish; 653, 657 a three-cornered sheet; 662 a long bare ramp). Where the valley runs
  along a hill's flank there is no arch to cut, only the slope of the layer.
- Ground falls fast: at 24 m a tenth to a quarter of what it was. The hills are too steep to stand on, rock or not.

**Then: hills of 16 m, the rock folded less** (fold 0, 0.5, 0.75; right column of each sheet is 1.0).

Predicted, before any picture: at 0 the bands stay level while the hills rise and fall in earth over them. At 0.5
the bands arch half as much; the rock's top lies at about half the hills' slope, near 27 degrees, under 33, so the
bare sheets go and the slopes stay green, while most of the arch is kept.

| land | pictures | thin | hung after settling | ground m² | on a shelf | under rock | bare rock top |
|---|---|---|---|---|---|---|---|
| seed 3 fold 0 | 663–666 | 492 | 0 | 4,943 | 562 | 249 | 911 |
| seed 3 fold 0.5 | 667–670 | 261 | 218 | 3,263 | 204 | 29 | 1,309 |
| seed 3 fold 0.75 | 671–674 | 253 | 1,046 | 2,734 | 95 | 59 | 1,657 |
| seed 7 fold 0 | 675–678 | 300 | 0 | 4,865 | 413 | 236 | 1,655 |
| seed 7 fold 0.5 | 679–682 | 184 | 0 | 5,196 | 462 | 318 | 1,913 |
| seed 7 fold 0.75 | 683–686 | 236 | 0 | 3,836 | 273 | 193 | 2,312 |
| seed 13 fold 0 | 687–690 | 351 | 3,407 | 4,602 | 422 | 224 | 2,136 |
| seed 13 fold 0.5 | 691–694 | 401 | 254 | 5,176 | 640 | 133 | 2,286 |
| seed 13 fold 0.75 | 695–698 | 317 | 2,264 | 4,725 | 362 | 141 | 2,463 |

- At 0, as predicted: level bands set into tall grassed hills (677). On seed 3 the tall face is a long level shelf
  with a deep hollow under it, the hill rising behind (665).
- At 0.5 the arch is kept on seed 7 (681): an S rising over the hill and ending in a point. The bare sheets are
  fewer but not gone: bare rock top falls with less fold on every land, but at 0.5 it is still more than at 0, and
  there is a broad bare patch beside the arch in 681. The prediction was half right.
- 0.75 is hardly to be told from 1.0.
- Ground stays near half of what the 8 m hills gave, at every fold. It is the hills that are steep, not the rock.

**Surprised.**
- 645: the shape that was asked for came, on one land of three. What makes it is the valley crossing a hill square
  on. Where the valley runs along a hill (seeds 3 and 13) the fold gives bare sheets, not arches.
- Fold 0 under big hills is not dull: level bands inside tall hills read as strongly as the arches, in another way.

**Weak or broken.**
- Whether a face arches depends on how the valley's line happens to cross the hills. Nothing ties the two.
- The hills are two sine waves. At 16 m they read as a regular swell, the same everywhere (the stripes of light and
  dark green straight down, 643, 675).
- The bare sheets are smooth planes with nothing on them.
- Seed 13 loses thousands of boxes to the hang check at most settings. Still not looked into.

## Land as surfaces: one curve, two hill surfaces, the wall where they part

The voxel land layered slabs and settled earth like clay. The user asked for clearer decisions between hill and wall,
made mathematically, with a vocabulary beyond slabs: half moons, convex and concave. So a new start in
`runs/031-land/land.js`, with no voxels. Bare land only, no boulders.

- Two hill surfaces, each the sum of two long waves: a lower one D and an upper one U, standing `step` (14 m) over it.
- A curve in plan, as a signed distance. Inside it the ground is max(U, D), outside it D.
- The wall is the strip on the curve from D up to max(U, D). It is cut exactly on a 1 m grid by marching triangles; the
  crossing points are shared by the three meshes (outside, inside, wall), which keep their own normals, so the brow and
  foot are sharp creases.
- The plan curves are given (edge, lobe, bay, half moon), as asked for: they are the vocabulary. What is not given is
  the wall: its height and where it exists come from the two surfaces.

Prediction, before rendering: with the lower ground flat, the wall stands at an even height along each curve. As the
lower hills grow toward the step, the wall's height swings along its length. Past that, it pinches out to nothing in
places and the lower hill rolls up onto the top with no wall; the edge is then crisp wall in stretches joined by smooth
grass seams.

Pictures 699–746 (`runs/031-land/exp/land54–57.jpg`): four curves, the lower hills at 0, 0.5, 1 and 1.5 of the step,
three views each. Seed 3.

| curve | wall length | mean height, lift 0 / 0.5 / 1 / 1.5 | tallest |
|---|---|---|---|
| edge | 170 m | 13.1 / 12.1 / 11.0 / 10.9 | 13.5 / 18.1 / 23.4 / 28.6 |
| lobe | 286 m | 14.6 / 14.0 / 13.4 / 13.2 | 16.6 / 19.8 / 26.4 / 32.9 |
| bay | 206 m | 13.0 / 12.3 / 11.6 / 10.9 | 15.0 / 19.4 / 26.3 / 33.3 |
| moon | 398 m | 14.0 / 12.5 / 11.1 / 10.2 | 16.6 / 18.4 / 24.8 / 31.2 |

About 52–55 thousand triangles each, 514–1,746 of them wall. Under 0.1 s to build.

The prediction held. The decision between hill and wall is crisp everywhere: green or grey, never a smear between.
Pinch-outs where a lower hill meets the top: the edge at 706 and 709, the bay at 730 and 733, and the half moon's
horn at 744 and 745, where the horn goes into the hill and is gone.

What surprised: the lobe at lift 1 and 1.5 (718, 721). Its wall becomes a deep face that is tallest in the middle and
runs out to nothing at both ends, the outline of a half moon standing on its side, made by a round plan meeting a wave
crossing under it. Nobody drew that crescent; it is the difference of two surfaces along a circle.

What is weak:
- Every wall is a vertical extrusion of its plan curve. It does not lean, overhang, bulge or hollow.
- The brow and foot are hard right angles everywhere. No brow is rounded and no foot has a slope of fallen ground.
- The upper surface is close to flat (swell 0.2), so each top reads as a plateau.
- The hills are two sine waves: regular, the same everywhere.
- Where the lower ground stands above the upper inside the curve, the ground just takes the higher. There is no
  reverse wall, facing in.
- The plan curves are given, not grown out of anything.
- One seed.

Next, toward the user's picture of a pile of apple parts, or a sagged pile for a valley: cut one smooth body with a
family of cuts (planes and circular arcs), then move each piece by a rigid motion that keeps it fitted against its
neighbour. A circular cut lets its piece turn about the arc's axis and stay flush: a slump, tilted back, with a half-moon
face. The skin of each piece becomes hill, the exposed cut faces become wall, and the brow is where they meet. A sagged
valley is many such turns toward one line.

## Land as bodies laid down in order (set aside)

The user asked for a new ontology, not a tweak of the two intersected surfaces: plateaus and hills that flow around and
on top of each other, with the plateau that will not budge as only one setting of a parameter. First try, in
`runs/032-bodies/bodies.js`: the land is bodies laid down in order (a bed, a mound, a slab disc). Each is written in its
own coordinates, and a stiffness k says whose: at 1 the world's (it keeps its form and cuts into what is there), at 0
the ground's beneath it (height is distance off that ground, plan place is the point on the ground below, so it drapes
and its cut faces stand square to the ground). Every face is its own smooth field on a 3D grid, meshed by marching
tetrahedra and clipped exactly against the others, so creases between faces stay sharp.

Pictures 747–770 (`runs/032-bodies/exp/land58–59.jpg`): hill then plateau, and plateau then hill, the second body's k
at 1, 0.66, 0.33, 0.

- At k 1 both orders give the same land (747, 759): the old trick, as one end of the range. That part holds.
- At k 0 the plateau rides up over the hill as a raised shell (756, 757), and the hill climbs onto the plateau and lies
  against its wall (768, 769).
- What broke: the draped faces are shredded and terraced (753, 756, 766, 769). The place on the ground below jumps
  where the ground has a crease (the foot of the hill, the foot of the wall), and the nearest-seed distance carries
  half-metre errors. A soft body also clings to a vertical wall as readily as to flat ground.
- Set aside before fixing, because the user gave a better picture: the land as flesh under tension, where a cut
  releases the tension and one lip rises and the other falls. That adds nothing on top; it releases what is there.
  Next entry.

## Land as flesh under tension: one cut, the release reaching near or far

The user's picture: the landscape starts as smooth hills with tension and forces already working under the skin. A
scalpel cuts across, the force underneath at once pulls one side down or pushes it up, and there is the wall. In
`runs/033-flesh/flesh.js`:

- The skin is two long waves (8 m). The tension is a second smooth field.
- The cut is one stroke, a gentle arc 130 m long. Along it the two sides slip past each other by the tension there
  (at most 16 m). Which side rises follows the tension's sign; the slip is greatest at the stroke's middle and runs to
  nothing at its ends, the way a cut opens.
- Each side moves by half the slip at the cut, dying away into the tissue over `reach` metres.
- The release is up and down only, so the wall is the upright strip of the cut between the two brows. Under 0.1 s.

The rule varied: reach 5, 15, 40 m and the whole side. Seeds 1 (one side rises all along), 3 (the rising side changes
once along the stroke), 4 (twice).

Prediction, before rendering: the wall's height does not change with reach. At a short reach the risen side rolls up
into a lip at the brow and falls back behind it, and the fallen side sags into a trough at the foot, both blending into
the hills within a few reaches. At the whole side, each side moves as a tilted block with its hills intact. Where the
tension changes sign the wall comes down to nothing and stands up again on the other side, and lip and trough swap.

Pictures 771–797 (`runs/033-flesh/exp/land60–62.jpg`; 795–797 are sections across the cut's middle, height about
twice true scale). Wall 130 m long on every run; mean height 7.1 / 4.5 / 5.4 m, tallest 11.5 / 12.5 / 14.3 m on seeds
1 / 3 / 4, the same at every reach, as predicted.

- The lip and the sag are there in section (797): at 5 m the risen side stands up in a sharp ridge right at the brow
  and drops back to the rest skin within about 15 m; the fallen side bends down into the foot.
- What surprised: the fallen side does not sag into a trough as such; it dives. The skin turns down steeply just before
  the foot, so from the fallen side the wall reads taller than the slip and its foot is a rolled edge, not a crease
  (771, 787: the dark band along the stroke). The brow stays a hard line; the foot goes soft. That is the flesh look.
- Seed 1 seen from the fallen side (783–786): the wall's top follows the waves the cut passes through, so a wall of one
  slip rides up and down as a winding band.
- Seed 4 (779–782): the wall twists through nothing and stands up on the other side, as predicted.
- What broke: "the whole side" is not a block. For one finite cut there is no side to move: the release has to fade
  somewhere, and taking the place along the arc as its angle about the arc's centre puts a fold where that centre falls
  inside the land (778, 782) and dark smears where the angle runs fast (774, 786, 790). A side can only move whole when
  cuts close round it. The plateau that will not budge needs a piece cut free, not a long reach.
- What is weak: at 16 m slip on a 160 m land the walls are slivers from far off; only one cut; up and down only, so no
  gape and no overhang; the stroke's path is given, not found.

Next, one at a time: several cuts that meet and close round pieces, so a piece can move whole (the plateau, and the
pile of apple parts); then sideways release, so a cut can gape into a gorge or close into an overhang; then cuts that
run where the tension tears, so the plan comes out of the forces.

## Flesh: the release solved, and cuts that meet and close round pieces

The user is taken with the flesh model. The last entry's break said a side can only move whole when cuts close round
it, so the next rule is several cuts. That needed the release to stop being drawn by hand, so it is now solved, in
`runs/034-flesh-cuts/flesh2.js`:

- The skin is an elastic sheet lying on soft tissue. Its rise u solves -lap(u) + u / reach^2 = 0 on a 1 m grid. Nodes
  are joined to their neighbours except across a cut. This is solved by conjugate gradients in about 0.2 s.
- Locked in the skin is a stress with two parts: a shear (`throw`) and a pressure from below (`push`). The shear's
  divergence is the pressure, so the intact skin is in balance. A cut lets go on each face the stress it carried there.
- No taper, no shape of release, no rule for which side rises. A stroke's slip dies at its ends because the sheet is
  joined round them. A piece cut free rises, sinks or tips by the net push and twist on it.
- The skin is split exactly along every cut that runs through a triangle. At a point on a cut, each side takes the
  height of its nearest node on that side. The wall is the upright strip between the two brows.

Prediction, before rendering:
- One stroke tapers to nothing at its ends with no taper written in.
- Two crossing strokes make four wedges that each go their own way, and the walls change height where they meet.
- In a closed loop, the inside moves more and more as one piece as reach grows: nearly flat, up or down, with a ring
  of opposite movement outside, tipped a little by the shear.
- A loop with a stroke through it gives two halves that each go their own way.

Pictures 798–848 (`runs/034-flesh-cuts/exp/land63–67.jpg`): the four layouts on seeds 1, 3, 4 at reach 25 (two views),
the loop at reach 12, 30, 80, 250 (two views), and sections through the loop's middle at true scale.

- The single stroke tapers by itself to a fine point at both ends (802, 814): the taper the last entry wrote by hand
  is what the equation does.
- Crossing strokes: the four wedges sit at four heights, and a wall steps where the strokes cross (807, 819).
- The loop does become a piece. At reach 25, seed 3's piece stands up whole, its wall tallest on one side and running
  out on the other: a tipped, raised disc (816). As reach grows the wall evens into a band of one height: the whole
  piece offset from the land around it (827–829, 836–837; in section 847 the 250 m line runs parallel to the rest
  skin inside the loop). The plateau that will not budge is a piece cut free with a long reach.
- No ring of opposite movement shows at long reach: the outside's share is spread so wide it is nothing anywhere.
- The loop split in two gives two pieces at two heights with a wall between them (805, 817). This is the first
  apple-parts arrangement to come out of a rule, not out of placing.
- What surprised: at a short reach (822, 826, 830, 834, 842) a free piece does not rise or tip. It twists. The wall
  is tall where the inside stands over the outside, runs to nothing, and stands up again the other way, so the cut
  reads as a ribbon turned through half a turn. In section (846, 847 at 12 m) both lips of every cut curl, the risen
  one into a sharp crest at the brow and the fallen one into a hook: the lips of a wound.
- What broke:
  - At short reach the brows are ragged: the height at a cut point is copied from the nearest node on its side, and where
    the sheet is steep that is a step. The 12 m sections show it as a saw edge at each lip.
  - Thin white cracks open where a stroke meets the loop (813, 817): junction points take an average, not the true
    height.
  - Near a stroke's tips the skin pinches steeply, which shows as dark smears (798, 800, 801).
- What is weak:
  - The cuts are given: an arc, a cross, a loop.
  - Up and down only, so no gape and no overhang.
  - The pressure and shear are scaled by reach, so reach changes how much moves as well as how far.

## Flesh: the release sideways too, open strokes only

Asked for: the sideways release. No closed loops: a loop is the intersected plateau again, at more effort. In
`runs/035-flesh-sideways/flesh3.js`:
- The stress now also lies in the plane of the skin: a tension or compression (`open`, from -1 all compression to 1
  all tension, with long waves of the other mixed in between) and a shear that turns with direction (`twist`).
- The sideways move (vx, vz) is solved by the same equation as the rise, once per direction, with the plane stress
  each face carried let go on it.
- Each side now has its own cut face, from its brow down to the bottom of the cut (`depth`, 30 m), where both faces
  meet. Each face bows like the side of a crack: steep from the brow, curving in to the bottom.
- Two repairs on the way:
  - Each point on a cut is now carried on from the two nodes behind it on its own side.
  - Where a stroke ends inside a triangle, the two lips are bridged by skin and the wedge is closed by an end cap.
    Before this, a slit showed at every tip, and one triangle stayed unsplit where the stroke passed exactly through a
    node; strokes are now set off the nodes. The single stroke now closes with no open edge.

Prediction, before rendering:
- Under tension, the cut gapes into a V trench, widest at the stroke's middle and closing at its ends, with both faces
  seen facing each other.
- Under compression, the higher lip slides out over the lower and its face leans out over it.
- Risk: where the up-and-down slip is near nothing but the lips are pushed together, the two skins pass through each
  other almost flat.

Pictures 849–932 (`runs/035-flesh-sideways/exp/land68–74.jpg`):
- 849–884: one stroke, seeds 1, 3, 4 × open -1, -0.4, 0.4, 1; far, close, and close from the other side.
- 885–896: sections across the cut's middle, at true scale.
- 897–932: crossing, side-by-side and branching strokes on seed 3; far, close, and close from the other side.

Measures for one stroke (seeds 1 / 3 / 4):
- all tension: opens 15.1 / 7.2 / 10.3 m
- all compression: overlaps 12.9 / 18.4 / 13.7 m, with 4,857 / 7,182 / 6,219 m² of face hanging over

The prediction held.
- Under tension each cut is a slot canyon: two faces leaning apart, meeting in a V at the bottom, widest at the middle
  and pinched to nothing at the tips (864, 876; sections 887, 888, 891, 892, 895, 896).
- Under compression, the faces cross in an X in section (885, 889, 893): the risen lip stands out over the lower
  skin, which runs in under it, and its face is undercut. The first overhang in this work that comes from a rule.
- What surprised:
  - Where two strokes cross, the wedge between them stands up as a horn, a fin of rock taller than either wall
    (921–924; from the front, a triangular prow 909–912).
  - The wedge between a branch and its stroke becomes a leaf-shaped face (917–920).
  - Two strokes side by side make two scarps stepping the same way, a stair of two, not a trench between them
    (913–916).
- What broke:
  - The predicted risk. Where the lips are pushed together but the up-and-down slip passes through nothing (seed 1),
    the two skins run through each other as flaps (861, 862). Nothing tells the lip that is shoved over that it has to
    climb.
  - The brows are scalloped at every grid step (865, 913). The released stress is laid on a staircase of grid edges, so
    the nodes along a cut take uneven loads.
  - White streaks inside some faces (869, 881), and the junction cracks remain.
  - The cut's depth is a given number.
- What is weak: the overhangs are lips a few metres deep; and from the higher side (the "other side" sheets) most of
  this cannot be seen at all.

Next: make closing feed climbing, so the lip shoved over has to ride up over the other (the push across the cut turns
into lift on the side that overrides). That should both deepen the overhangs and end the flaps. And lay the released
stress on the cut itself rather than on grid edges, to take the scallops out.

## Flesh: closing climbs; cuts that turn corners or stop against each other

The user: keep going. Intersection is what will not work well, because nature does not do intersection well, so allow
sharp-cornered slices. Then, mid-run: or a cut stops at another cut, and the flesh sags or lifts right up against it,
a hard connection but not an intersection. Crossing strokes are dropped. In `runs/036-flesh-climb/flesh4.js`:
- The rule varied, CLIMB: where a cut is pushed shut, each stroke has one side that overrides along its whole length.
  That side is the one which already stands higher, weighed by how far it is pushed over. Where the lips overlap, the
  overriding lip is lifted and the one beneath pressed down, each by climb × overlap / 2, and the rise is solved
  again.
- New strokes:
  - `corner`: two straight legs meeting at a 70° turn.
  - `zigzag`: four legs turning ±60°.
  - `tee`: a straight stroke, and a second that runs up to it and stops, overshooting by 0.3 m so the joint always
    splits cleanly; the stub's slip is nothing at its tip.
- Repair: the released stress is evened out along each cut over the neighbouring nodes on the same side.

Prediction, before rendering:
- At climb 0 the land is as last time, flaps and all.
- As climb grows, the overriding lip rides higher along each stroke and the one beneath sags into a trough before it.
  The flaps shrink.
- At a corner, both legs override on the same side, so the slice inside the corner is lifted whole as a sharp-cornered
  prow or pressed down beneath both legs.
- At the tee, the stub's lip lifts or sags right up against the main cut and stops there, with no fin.

Pictures 933–1004 (`runs/036-flesh-climb/exp/land75–80.jpg`):
- 933–980: seed 3, mostly closing (open -0.6); rows smooth, corner, zigzag, tee; columns climb 0, 0.5, 1, 2; close,
  close from the other side, far.
- 981–988: sections, true scale.
- 989–1004: corner and tee on seeds 1 and 4, closing and opening, climb 1.

Measures, mostly closing, seeds 1 / 3 / 4: the share of the overlapping length where the overriding lip does not stand
at least 0.5 m higher (skins passing through each other).

| layout | climb 0 | climb 1 | climb 2 |
|---|---|---|---|
| smooth | 0.20 / 0 / 0.27 | 0.14 / 0 / 0.18 | 0.09 / 0 / 0.13 |
| corner | 0.41 / 0.70 / 0.25 | 0.18 / 0.37 / 0.21 | 0 / 0.23 / 0.17 |
| zigzag | 0.15 / 0.29 / 0.24 | 0.06 / 0.14 / 0.15 | 0 / 0.01 / 0.11 |
| tee | 0.16 / 0.33 / 0.28 | 0.07 / 0.01 / 0.21 | – |

Tallest wall on seed 3 goes 8 → 22 → 36 m on the smooth stroke from climb 0 to 2. Overhang area barely changes
(6,370 → 5,319 m²): the lip rises and still leans out.

- Climbing does what was predicted. In section (981–984) the overriding lip rises and leans over, its face undercut,
  and the lower side is pressed down and tilts into the foot of the wall: a trough in front of the scarp, from one rule.
- The flaps shrink but do not go: on seed 3's corner a quarter of the overlap still has the lips level at climb 2.
  There the up-and-down shear leans hard the other way along one leg, and one side per stroke cannot suit both legs.
- What surprised:
  - The zigzag (941–944, 973–976) is a wall of flat panels meeting at sharp creases, each panel leaning its own way,
    standing up taller with climb: a folded screen.
  - The tee does what the user described. The slice between the stub and the main cut is lifted right up against the
    main cut, so the main cut's wall is tall on the stub's side of the joint and low beyond it, changing height
    abruptly at the joint (977–980, 945–948). On seed 4 the lifted slice ends at the joint in a sharp triangular prow
    (995, 996). There is no fin and no crossing.
  - Seen from the overriding side (961–964), the lifted lip is a smooth swelling of the hill rising to the brow and
    then gone: the flesh lifted against the cut.
- What broke:
  - The scallops are not gone. Evening out the load did little, and they grow with climb (944, 952, 960, 964 top
    edges), so they come from how heights are given to points on the cut, not from the load.
  - Seed 1's tee (991, 992) has long dark steep strips across the skin, not looked into yet.
  - Seed 1's corner shows almost nothing from this side (989, 990).
- What is weak: one overriding side per stroke, even round a corner; the cut's depth is still a given number; strokes
  are still drawn.

Next: take the scallops out where they come from (give the points along a cut their heights from the cut, smoothed
along it, not from single grid nodes); let a stroke's overriding side change at a corner; and look at seed 1's tee.

## Flesh: corner sharpness (runs/037-flesh-corners, flesh5.js, sheets land81–87)

Rule varied: how sharply one stroke turns. Two straight 70 m legs meet at the centre and turn 30°, 60°, 90°, 120°, 150°
(150° leaves a 30° wedge between them). Seeds 1, 3, 4; pushed shut (open −0.6) and pulled open (+0.6); climb 1.
Two changes made alongside, both to the model rather than varied:
- The overriding side is chosen leg by leg (`over: 'leg'`), so it may switch at a corner.
- Cliff tops: a point where skin meets a cut takes its values from a weighted plane fitted to the nodes near it on its
  own side (`brow: 'fit'`), not from two nodes carried along one grid edge.

Prediction, written before the run: gentle turns behave like one long stroke. As the turn sharpens, the tongue of flesh
inside the corner is let go from two sides, so it moves as one piece: up into a pointed promontory or down into a
pointed floor. The per-leg choice would switch sides more often at sharp turns. 150° would break at the point, where the
tongue is a cell or two wide.

What came out:
- The tongue does move as one piece. Pushed shut: seed 3 lifts it about 20 m above both sides at 90° and 120°, a flat-topped
  wedge with a square point (83: 1027, 1028); seed 4 drops it, so both outer sides stand over a pointed floor
  (1032, 1033). Seed 1 switches sides at the corner at 60°, 120° and 150° (sides `-+`), and the tongue steps down from
  one leg's cliff to the other's instead of rising or falling whole. Pulled open, seed 3 at 90° and 120° gives the same
  raised wedge between two V slots (86: 1072, 1073).
- At 30° the corner barely shows. Pulled open, seed 3 opens each leg as its own lens and the corner itself stays shut
  (85: 1055).
- Switches did not grow with sharpness. They follow the seed (seed 1 three of five, seeds 3 and 4 none when pushed).
- 150° is the most interesting, not the most broken. Pulled open, the tongue 15 m from the point is a fin about 3 m
  wide between two slots (86: 1069, 1074, 1079). Pushed shut, it is narrower still.
- Cliff tops: the notches were not in the line of cliff-top points on average (mean wobble 0.03 m), only at single
  points, up to 0.68 m, where the node behind lay across the cut and the old rule fell back to a flat value. The fit
  takes the worst to 0.15 m and removes the vertical creases those notches drew down the walls (87). Read the worst
  case, not the mean: the mean said there was nothing to fix.

What broke:
- At 150° pushed shut, the two legs' walls cross each other inside the tongue (83: 1024, 1029, 1034). Each leg's lips
  override over more than the tongue is wide, so one wall passes through the other. The two legs do not know about
  each other; their overlaps should be capped by the width of flesh between them.
- One wall at seed 1, 30°, pulled open shows a pale vertical streak (85: 1050), probably a few wall faces turned the
  wrong way. Not looked into.
- Seed 1's tee junction strips (land80) were not looked at this round.

Open: cap a lip's overlap by the flesh beside it, so a thin tongue cannot be pushed through its neighbour; then see
whether a sharp wedge pushed shut gives a blade standing proud instead.

## Flesh: lips that meet flesh (runs/038-flesh-contact, flesh6.js, sheets land88–90)

Rule varied: how far a lip may go over the other side. Before, as far as the closing pushed it, so at a 150° corner
the two outer lips crossed each other above the thin wedge between the legs (land83).
- `free`: as before.
- `cap`: a lip may go over at most half the width of flesh it goes over, measured from the cut to the next cut of
  another leg. Where it would go further, a push on the lip going over holds it back. The push is solved again, up to
  twelve rounds, and the worst excess left is 0.25 m.
- `bulge`: as `cap`, but the overlap held back lifts the strip it was pushed against, by the overlap times depth over
  the strip's width.
Corners of 120° and 150°, seeds 1, 3, 4, pushed shut, climb 1.

Prediction: the cap stops the crossing and leaves the wedge a narrow sunk strip. The bulge turns it into a blade.

What came out:
- The first try pushed both lips apart, the one going over and the one beneath. It blew up: the wedge, pushed from
  both legs, is a thin strip with little holding it, and it slid further each round (rise range ±30 km). Pushing only
  the lip that goes over, the one that has run into something, converges.
- Cap: seed 3 at 150° no longer crosses. Two walls stand about 3 m apart with the wedge sunk between them (88: 1110).
  At 120° almost nothing is held back (seed 3: none), because the wedge is wide enough there.
- Bulge: seed 3 at 150° lifts the wedge about 10 m above the higher side, a blade with a sharp tip rising from the point
  of the corner (88: 1111; 90: 1129). Seed 4 hardly rises, since its held-back overlap is smaller and its strip
  wider. Seed 1 switches sides at the corner, so little is held back and nothing changes.

What broke:
- Small ragged skin pieces at the foot of seed 3's blade (90: 1129), where the lifted strip meets the end of the first
  leg's wall.
- With `cap`, the lip beneath may still slide under both neighbours (seed 4, 88: 1113). That is allowed: going
  under is not crossing.

## Flesh: tiers, cliffs that cannot hold their height (runs/039-flesh-tiers, flesh7.js, sheets land91–94)

Rule varied: `hold`, the tallest cliff the flesh can stand: none, 16 m, 10 m, 6 m. Where a cliff is taller, the higher
side cracks behind its brow, `back` = 0.6 times its height back. The strip between crack and cliff is pressed down
until the cliff in front holds. The crack's own step may then be too tall and crack again, up to four times. Nothing
places a tier: where each crack goes and how far each strip sinks follow from the cliff heights. One curved stroke,
pushed shut, climb 1, seeds 1, 3, 4.

Prediction: a staircase descending to the cut, about height/hold steps, treads about 0.6 times the riser apart and
following the cut's curve.

Three tries before this one worked:
1. The crack as a cut with a load on the strip, sized as the climb load is. A narrow strip is soft, so it sank about
   five times too far and the cliffs grew (tallest 21.6 → 40).
2. The crack as a set slip, the flesh kept joined across it. That splits evenly: the strip goes down half and the block
   behind goes up half, so each tier fed the next and heights ran away (to 7 km).
3. Parting the rise at the crack (not the sideways movement) and pressing only the strip, with each point's load reset
   from what the cliff still has too much (secant, five rounds). That works, once the overriding sides are kept from the
   first build. Otherwise a strip pressed low enough flips which lip overrides, and the climb then lifts the other side
   without limit.

What came out:
- Seed 3 makes the staircase: one tier at 10 m and two at 6 m. Each wall is shorter than the last and follows the cut's
  curve, with flat treads between (91: 1139, 1140; 92: 1175, 1176). The upper walls taper out sooner, because the
  cliff is too tall over a shorter stretch each time, so the steps nest like lenses.
- Seed 4's strip sinks below the lower side's foot, leaving the overriding lip as a flap over a trough. Behind it the
  tiers climb away from the cut in steps of about 4–6 m (91: 1144). Up to four tiers at 6 m, short and stacked near the
  edge of the land (92: 1180).
- Seed 1's cliff is under 17 m, so nothing at 16 m. At 10 and 6 m its cracks appear on the far stretch of the stroke.

What broke:
- Seed 3 at 16 m: cracking freed the strip, the strip rose instead of falling, and the feedback stopped because pushing
  did not lower the cliff. The result is a raised ridge strip behind an unchanged cliff (91: 1138; tallest 21.6 →
  22.8). Freeing a strip lifts it before any load acts, and the rule has no answer for that yet.
- Holds are only roughly met: tallest 8.8 m at hold 6, 12.8 at hold 10.
- Slow: up to 25 builds, about 15 s for one landscape.

Open: let the crack free the strip only downward (a strip that would rise stays joined), and try `back` as the varied
rule, from narrow treads (steep stairs) to wide ones (broad benches). Layers (bands of harder and softer flesh at
fixed heights, so walls step back where soft) are the other way to tiers, and the next thing to try.

## Flesh: steps, measured then placed (runs/040-flesh-steps, flesh8.js, sheets land95–98)

flesh7's tiers kept running away, so flesh8 grows the land once, measures every cliff, and works out the cracks and
drops in one pass. Where a cliff is taller than `hold`, the high side breaks behind the brow into strips. Strip k drops
by e_k = height − k·hold, and crack k sits `back`·e_k further back than crack k−1. Every step is `hold` tall except the
last, and the strips narrow going up. The land is grown again with the cracks in it. A crack lets go of no stress: it
parts the skin, and its drops are added to the rise after the solve. Built on flesh6 (the contact cap). Two builds,
about 1.3 s.

Before this, two more tries in flesh7's way failed and were dropped:
- The load reset from a first move that was measured, not assumed: still ran away (heights of hundreds of metres to
  tens of kilometres).
- Fixing the strip's front a set distance below the block behind it: stable on one seed, wrong on another, and 90 s
  per landscape.
Measuring once and placing directly was the simpler answer and should have come first.

Rule varied: `back`, 0.3, 0.6, 1.2, at hold 6 m; seeds 1, 3, 4; one stroke pushed shut, climb 1.

Prediction: small `back` gives a steep stair of narrow ledges, large `back` broad benches; each wall about 6 m.

What came out:
- Walls are 6–9 m everywhere (tallest 8.0 to 9.2, against 16.9 to 31.4 without steps). Every ledge tilts back into the
  hill, because each strip keeps the slope it had before it dropped (96: 1187, 1188). The top surface sloped away from
  the brow, so the dropped strips slope back toward the higher land.
- Seed 3 at back 1.2 is a stepped amphitheatre: three walls nested along the curve, with green ledges between
  (95: 1200; 98: 1229).
- Seed 4 gives four tiers whose upper walls fan out and end short, like layered shelves (95: 1203).
- Seed 1's cliff is lower, and its steps form on the far stretch.

What broke:
- Points right at a crack first took the wrong drop (the rule's own sum and the crack polyline disagreed by
  centimetres), which drew green spikes along every step. Fixed by reading the side from the crack itself within
  2.5 m of it. Its first version compared against a point too far from the crack, and every point near a crack kept
  its full height.
- Green ramps: where a crack is cut short (by another cut or the land's edge) the drop still happens, so the skin
  stretches down a slope instead of a wall (98: 1232, 1234).
- With the bulge from flesh6, the corner sprouts a needle (98: 1236). The lift divides by the width left between the
  legs, which goes to nothing at the point.
- Pale slits remain at a few points along the step walls.

Seen standing in the land (98): the steps read as stepped, ruined ground. But each landscape is still one feature on
smooth hills, under flat shading. The next gain for the look is more than one cut working across the whole land, not
more detail on one.

## 041 Cracks across the whole land (flesh9)

`runs/041-flesh-network/flesh9.js`. Up to now each landscape had one cut, placed by a stroke. Here the cracks are
grown. The hill's own stress picks where they start and which way they run. Each crack seeds where the stress is
strongest and at least `space` (20 m) from any crack already there. It grows in 1 m steps across the largest
principal stress, from both ends. It stops at the land's edge or where it meets an earlier crack, and stepping just
past makes a T. An earlier crack relieves the stress across itself within about `shade` (10 m), so the next crack
turns to meet it square or runs alongside it. Then the steps of 040 (hold 6 m, back 0.6) are laid along every crack.

Rule varied: crack count 3, 6, 12; seeds 1, 3, 4.

Prediction: with more cracks the land breaks into blocks that meet in T's. Steps hold the walls near 6–9 m. At 12 the
blocks become small enough that some float free of the rest.

Fixes needed before it ran:
- Stopping a crack where the drive faded left short, isolated slits. Growing to the edge or to a T, with the stress
  shadow steering, gives cracks of 100–280 m.
- Seed 4 at 12 cracks blew up (heights of 1e14). The contact cap and the climb fed each other inside enclosed
  pieces. Now a cap round that makes the worst crossing worse is undone and the loop stops, and the climb respects
  the cap. That brought it to 167 m.
- Pieces cut off from the main body by cracks (plates) had no ground to stand on. Now each plate's mean lift is
  taken out, so it floats at the level of its surroundings. That brought it to 46 m.

What came out:
- Long sweeping escarpments that bend with the hill, often two or three running side by side, and stepped bands
  between them (99: 1238, 1239; 101: 1258, 1262).
- Seed 3 gives a fan of curved cracks nested in one hollow. From the ground it is a curving wall with ledges stepping
  up behind it (101: 1263, 1264).
- Seed 4 pulls its cracks into one converging bundle that runs downhill. Many thin tilted slabs, standing like
  shelves (99: 1243–1245; 101: 1269–1274).
- Six cracks already crosses the whole land. Going to 12 mostly adds short cracks in the gaps (seeds 1 and 3 change
  little from 6 to 12).
- From the ground, this is the first round that reads as a landscape rather than one feature on a hill (101).

What broke:
- Seed 4 at 12 cracks is 46 m tall against a hold of 6. Steps are measured once, before the second build, and the
  crowding of 45 crack runs there lets walls grow past what was measured.
- Plates almost never enclose (32 in s4c12, 1 elsewhere). Most cracks run to the edge, so the land splits into
  strips, not blocks. The prediction's blocks did not come.
- Needle spikes at a few crack tips and corners (101: 1256, 1259, 1260).
- Green ramps where a crack is cut short remain, as in 040.
- Seed 4's cracks bunch: the stress there points one way over a wide area, and `space` alone does not spread them.
- Shading is still flat, and wall faces read as one dark grey.

Open: layers (strata) in the walls; ending ramps and needles; spreading cracks by more than distance.

## 042 Sag and lift spots after the cuts (flesh9)

Same file, `runs/041-flesh-network/flesh9.js`, new rule: `spots`, `sag`, `blot`. In 041 every wall kept nearly
one height along its length. The stress that sets a wall's height varies over 70–160 m, so along any one crack
it hardly changes. Here 30 soft round loads, each pushing down or pulling up, are laid on in the last solve, after the
cracks and steps are in. Each has its own seed and is about 12 m across. On uncut ground a spot only dents or swells
the hill. At a crack the two sides no longer share it, so the side it sits on moves more, and the wall there grows or
shrinks. The cracks and steps are still found from the land without spots, so the spots do not move them.

Rule varied: `sag` 0, 3, 6, 12 m; seeds 1, 3, 4; 6 grown cracks, hold 6.

Prediction: walls swell and taper along their length by about `sag`, and some fade out and change sides. The ground
between cracks gets gentle dents and swells.

First try, broken: load set as `sag` times the sheet's ground spring. The sheet spreads a load over its 25 m reach,
so a 12 m spot moved the ground by a tenth of `sag`. At 32 the taller walls (90th percentile) went only from 7 to
10 m. Rescaled so a spot alone moves uncut ground by about `sag` (load 2·sag/R² at its centre).

What came out (taller walls = 90th percentile of height along all cracks; at 0 they are 7–10 m):
- 3: 8–12 m. Walls rise and fall gently along their length. Some fade into the slope at one end
  (103: 1288, 1292; 104).
- 6: 11–15 m. The clearest result. One wall in seed 1 swells into a tall arched crest and drops away at both ends
  (103: 1289). Seed 3's nested walls grow tall at one end and die out at the other (103: 1293). Seed 4's
  slabs vary in height from one to the next.
- 12: 23–25 m, tallest 43–46 m. The spots take over. The land heaves into domes and pits about 50 m high, and the
  cracks become creases in the lumps (103: 1290, 1294, 1298).
- The coefficient of variation along a crack hardly moved (0.44 to 0.50 on seed 1). The steps already spread wall
  heights between 0 and 6 m, which hides the swelling. The pictures and the taller-wall count show it; this number
  does not.

What broke:
- At 6 and above the uncut land is visibly lumpy where spots sit away from any crack. Those spots do nothing for
  the walls and only add bumps.
- Step walls are no longer held to `hold`: the spots act after the steps were measured, so a stepped wall can be
  12 m tall.
- Ground cameras placed from the unspotted land ended up inside a wall (seed 3). Re-placed from each land's own
  ground.
- Needles and ramps from 040–041 remain.

Open: spots only near cracks, or scaled by distance to one, so the walls vary and the open land stays smooth;
steps measured after the spots.

## 043 The cliff's boulders in a flesh land (`runs/043-flesh-rocks/fleshrocks.js`)

Asked: put the rocks on one of the flesh lands first. Land: seed 1, 6 grown cracks, hold 6, sag 6 (042). The land is
grown as before and not changed. The cliff's builder (029-rocks/mass.js) is handed an envelope made from it, as the
terrain's rock was in 030:
- Inside the land: a line straight up from a place crosses the skin and walls an odd number of times (1 m boxes).
- Rock: inside, within `band` of a wall, within `open` of open air beside it (level with it, not above), and more
  than `cover` 1.2 m under the surface straight above. Open air is air wider than `slot` 2 m and joined to the sky.
  The rest of the inside is earth, drawn as the green skin, which laps over the rock's top.
- The builder at 3.5 m to its unit. The land's wall is kept 1.5 m back as a darker backing for the gaps.

Prediction: walls become faces of fitted boulders, with turf coming over their brows. The tallest walls are built of
the largest bodies.

Three tries, all of seed 1 (`exp/land105.jpg`, 1311–1325; `land106.jpg`, 1326):
- First: rock was anything within 6 m of a wall and 4 m of any air, with the builder at 2.5 m. That made 30,000
  centres, 13,700 boulders and 306,000 triangles, and took 9.5 minutes. A cross-section showed why. Many cracks are
  1 m slots running 30 m down, and rock lined them all the way down. Air pockets shut inside the land grew rock too.
  The meadows by small step cracks had rock under them, because the sky over them counted as open. At 3.5 m to the
  unit and with rock only within 4 m of air, it was 3,700 boulders and 48 s, but grey shards still stood all over
  the meadows and the backing showed as black holes.
- Second: only air beside a place counts, and only air in slots at least 2 m wide that are joined to the sky.
  76,000 m³ of rock, 793 boulders, 25,000 triangles, 18 s. The meadow shards are gone. Most walls are stacked
  boulders with turf over the brow (1317, 1323).
- Third (kept as default): 7 m of rock behind a face, within 8 m of a wall. 143,000 m³, 1,792 boulders, 42,000
  triangles, 23 s. Walls fill out further, and the tall arched wall gets large boulders on its lower half (1315, 1321).

Surprised by: how much of the first try's cost was rock nobody could see, down the sides of narrow cracks.

What broke or is weak:
- The upper curve of the tallest wall (the arched crest from 042) stays smooth backing. Its rock is a thin wedge
  under a face that leans back, and the builder sets a body only where its core fits in the rock.
- A few shards still come up through the turf near step cracks, more with 7 m of rock than with 4.
- The largest bodies are 8–10 m and read as single giant stones at the foot of walls (1315). That may suit the
  chunky style, but it was not chosen.
- Needles from 040–041 still stand.
- One land only.

## 043 ruling: the boulders on the flesh land look terrible

**Ruling** (on `runs/043-flesh-rocks/exp/land105.jpg`, `land106.jpg`): "That looks terrible."

My reading of why, from the pictures:
- The flesh land's strength is long, smooth, sweeping walls. The boulders break each wall into a row of lumps, so the
  sweep that made 041–042 read as landscape is lost.
- The scale does not match. Walls are 6–15 m, and bodies 4–10 m, so a wall is one or two stones high: a heap, not a face.
- Two drawing languages side by side: soft continuous turf, and hard faceted stones with dark gaps, shards and black
  backing between them.
- It is the same failure as 030 ("Forget slow it looks terrible"). The builder reads well only on thick, squarish rock.
  These walls are thin ribbons.

The code stays in `runs/043-flesh-rocks` as a record. Boulders on the flesh land are set aside.

Addendum. **Ruling:** "Indeed the terrain is at least 2 to 4 times too small compared to the rocks but that's not the
only problem." Looking again at 1326 for the rest:
- The rock sits in trenches. It fills the gaps between green ribbons instead of standing as faces, so the land reads
  as strips of turf with rubble in the seams.
- The turf is paper. At every brow it is a sheet of no thickness, curling over the rock as a thin lip.
- The rock knows nothing of the land. Upright posts of random size are packed into curving bands, with no bedding and
  nothing lying along the wall.
- Nothing joins rock to ground. There is no scree at the foot and no soil banked against it: grass meets stone along
  a hard line, or slides under it.
- Many walls are left as they were. The step walls and thin walls stay smooth dark planes beside the stones.
- Stray stones lie on the turf, and needles stand.
- All of it is one dark grey under flat light. Lit faces and shaded gaps barely differ.
- Too many narrow parallel steps: busy and striped, close to the "too diffuse and noisy" ruled against earlier.

## 044 No fences (flesh9, `fence`; `runs/044-flesh-fences`)

**Ruling**, with two drawn cross-sections: "trenches work (so one cut down and followed by one cut up). But fences (one
cut up, one cut down, or one cut up, one cut up, one cut down, one cut down) don't work. Nature doesn't do fences.
Gravity abhors it."

Counted first, along straight lines every 2 m across the land: in the 042 lands a wall pair less than 40 m apart is a
fence (the strip between them higher than both sides) about as often as a trench: 95 to 259 fences per land, 4 m
tall on average. Mapped, they are not scattered. Whole strips between two neighbouring cracks stand up, next to
strips that are sunk. Each crack takes its high side from the stress where it runs, so two cracks side by side often
face away from each other.

First rule, dropped: gravity at the wall (`slump`, kept in the code, off). A wall's high edge is pulled down by its
height. As a load it blew up at every strength (heights of 1e20 and more): the sheet gives far more to a load along a
whole free edge than at one node, so each round overshot. With the edge tied to the low side inside the solve it was
stable, but it took fences, trenches and single steps down together. At 0.03, fences fell from 259 to 49, but walls
fell from 1,108 to 610 and the tallest from 24 m to 16 m. At 1 there were no walls. It does not tell a fence from a step.

The rule kept (`fence`: the widest strip that counts). From the high side of a wall, walk straight across the strip
to the next crack. If that crack drops again going the same way, the strip stands above both sides: it sinks by the
lower of the two walls, to the level of its higher side. A trench is never touched. Three passes, so a stack goes
down one strip at a time. The first version lowered each node of the strip by its own amount, and a strip's ends,
where its crack stops, stood as sheer curtains of stretched turf. Now the strip is tied down to its sunk height and
the sheet is solved, so the sink fades out where the strip joins the land. Applied in both builds, so the steps are
measured on the land without fences. About 0.1 s.

Rule varied: `fence` 0, 20, 40, 80 m; seeds 1 and 4.

Prediction: the cross-sections lose their raised blocks and spikes and keep steps, trenches and sawtooth.

What came out (sections 1327, 1328; views 1329–1352):
- At 20 and 40 m the sections read like the drawing that works: steps down, trenches, sawtooth (1327). Seed 1's
  arched crest from 042 is gone. In its place the land steps down from a plateau (1334, 1335).
- Seed 4's standing slabs sink into a stepped trench (land110).
- 20 and 40 m differ little. 80 m sinks whole wide blocks and leaves new bumps and spikes (1328, second line).
- The transect count was no judge here. It went up, because it counts any drop over 2 m between nodes, crack or no
  crack. The sections and pictures show the fences gone.

What broke or is weak:
- A few narrow fences remain (seed 4, 1328, third line, about 11 m wide). The walk stops at the first crack it meets,
  and a step crack with a small drop can hide the wall behind it.
- Fewer walls in all. Where a fence was, there is now a green slope, and some views are softer and emptier (1335).
- Where a sunk strip joins the land, the turf runs down a long ramp.
- The scale is unchanged: still 2 to 4 times too small for the rocks (ruling on 043).

## 045 Strata: a new family of cliffs, many parallel beds bent together (`runs/045-strata/strata.js`)

**Asked for**, beside the 044 work: a new family of cliffs. The cliffs so far are bodies of rock fitted into an
envelope, evenly shaped and clipped. This one is layered: "the layers are parallel but the direction can vary and
wave", like a layered cake, with two pictures of tilted and stepped layered rock as the sense of it.

**The rule.** A field: any place can be asked whether it is rock, as with the shears (`shear.js`); nothing is built
first. In order:

1. **The stack.** A list of beds along one coordinate `b`: a hard bed and a soft one in turn (thicknesses `hard`
   0.12–0.4 m, `soft` 0.15–0.7 m), in bundles of 3 to 8 pairs that swell and thin together, now and then a hard bed 3
   to 6 times the rest (`thick` 0.08). 238 beds, 119 hard.
2. **Their lie.** `dip` from level and `strike` against the cliff's line.
3. **Bent together.** Every bed is pushed along the stack's direction by the same amount, which depends only on where
   a place lies in the beds' plane: three long waves (`fold` 8–26 m), the shears' three wave shapes, strong along some
   stretches and weak along others. All beds move together at any one place, so a bed is as thick in a trough as on a
   crest. This is one shear, along the beds' normal.
4. **The ground it was in.** A block 16 m long and 6 high, its front leaning back at 78 degrees and wandering in and out
   by about a metre, a round brow, the height dying out over 2.5–4.5 m at each end, and a level floor in front.
5. **Worn bed by bed.** Each bed is its own solid: its slab, cut where the block is at the bed's upper side, so a bed
   ends in a wall square to itself. The rock is the union of a place's own bed and the one each side. No bed stands out
   past the block by more than half its thickness (`over`), and each slab's edges are round, by 0.3 of its thickness.
6. **Soft beds go deeper** (`bite` 0.35 m at the softest, more along some stretches), their walls sloping in.
7. **Joints.** A hard bed is cracked square across into blocks 1.5 to 4 times its thickness long; each block has gone
   back by its own amount (most hardly, a few by up to half the bed's thickness), and each crack is a narrow groove.
8. Colour by hardness, pale for hard and dark for soft, each bed a shade of its own.

**Prediction.** Flat beds give a stepped face of ledges over notches. Beds on end, running into the cliff, give ribs
down the face and the same ribs continuing across the floor. Bent beds show as bands that curve together on the face
and as closed loops on the floor where it cuts through a fold.

**What came out** (`exp/strata01-range-a.jpg`, `-b.jpg`; scenes in `exp-range.json`; each from three-quarters and low
near the foot):

- dip 4 (seed 3): not flat. The folds alone tilt beds by up to about 20 degrees, so the block is a low dome of ledges.
  The floor cuts the dome in rings. The face is a stack of ledges over dark notches, with one thick pale bed standing as
  a plain wall two metres high.
- dip 30 (seed 3): the beds come down across the face in curves; on the floor they fan out as a set of arcs.
- dip 75, strike 70 (seeds 3 and 7): upright ribs, pale and proud, dark grooves between, running from the top of the
  cliff down into the floor and out across it as long parallel ridges. Seed 7 bends them into a recumbent S on the face.
- dip 60 with short folds (6–14 m) and steeper limbs (seed 7): bands nested round a tight fold on the face; on the
  floor, ribs in swirls.
- dip 20, strike -80 (seed 13): beds running along the face and bent into a broad trough: long ledges and notches that
  rise and fall together along the cliff.

**Broke on the way, and mended:**

- Asking each place only about its own bed made the field jump at every boundary between beds, and the mesher drew
  every step as a comb. Each bed as its own solid, joined to its neighbours, gives walls square to the bed with no comb.
- A thick bed lying across the block's face stood out of it by its whole thickness, leaving flakes in the air above the
  top and on the floor. Limited to half its thickness (`over`).
- Teeth along every thin lip. Not in the field: slices at 1 cm are smooth. Not the mesher skipping far cells (turning
  the skip off changed no triangle), nor too coarse a mesh (they survive at 3 cm), nor the joints. It is the mesher's one
  point per cell stepping a sharp lip, made much worse by shading: neighbouring points' facings, taken over a quarter of
  a cell, flip between a lip's top and its side. Now (`relax`, `nw`) each point goes twice to the middle of its
  neighbours and is put back on the surface, and facing is taken over a whole cell
  (`exp/strata02-teeth.jpg`: as it was, and now). Over two cells the lips go soft.

**Cost:** 18 to 25 s a cliff in the page, 300 to 430 thousand triangles; about two thirds of it the relaxing. Not
worked on.

**Weak:**

- At one end of seed 7 a single thick pale bed stands as a tall plain slab where the cliff should have died out.
- Tops are flat: the block's top cuts every bed at one height. Nothing lies on top.
- The floor is all one level of rock under one flat sand; its ribs are 10 cm high.
- Soft beds are darker in tone only; they are not rougher, nor do they slump into slopes; nothing falls from the face.
- The beds' thicknesses are close to the mesh's cell (5 cm) at their thinnest.

**Ruling** on the first range (`exp/strata01-range-a.jpg`, `-b.jpg`): "beautiful, I was about to come back and mention
the galapagos coast but you're already nailing it".
