# Experiment log — what worked, what failed, and the rules that keep us from going backwards

Every entry here is a claim backed by a reproducible local run or a specific
leaderboard API field. Where something is a guess, it says so.

## The scoreboard so far

| version | points | margin | W | D | L | what changed | live? |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| Hotfix@1 | 0% | very negative | 0 | 0 | 100% | Elf routing only, naive Goblins | yes, lost all 36 |
| Hotfix@2 | 25.0% | −19.35% | 25% | 0% | 75% | + Goblin pursuit | yes |
| Hotfix@3 | 35.0% | −10.52% | 35% | 0% | 65% | + clustered loadout, safer starts on 3–4 Elf maps | yes |
| Hotfix@4 | 40.8% | −8.42% | 40% | 2% | 58% | + balanced Goblin coverage on walls & 4-Elf spatial | yes |
| Hotfix@5 | **54.2%** | **+5.96%** | 53% | 2% | 45% | + Goblin-aware Elf routing (`elfSafeHop`), roadblocks, spread starts, ETA pursuit | yes |

Each step is a real improvement, and each is `pending: false` with
**zero forfeits** across all of Hotfix's practice logs.

### The biggest lesson of the day: fix the side that is actually losing

Three consecutive attempts to improve the **Goblin** side (roadblocks, spread
starts, widening coverage) all failed out-of-sample, and the best of them was
worth ~2 points. The single largest gain came from noticing that **39% of our
gifts were being destroyed** while our Elves walked straight into Goblins, and
then fixing the **Elf** side: **+13.4 points in one change**.

Micro-tuning a side that is already near its local optimum yields noise.
Measuring *where the points are actually leaking* before optimising is what
produced the leap.

### Never judge a `pending` row

Partway through Hotfix@5's run the board showed **10.0%**, and a rollback was
nearly triggered. The final value was **54.2%**. Early pending samples mix a few
completed halves with maps whose long halves are still running. Always wait for
`pending: false` and a full 72 half logs before judging, reverting, or
celebrating.

## Hotfix@6: the local score stopped being a guide

`bb21c9f` fixed a real modelling bug — a Goblin walking a road was treated as
already standing at the road's far end, so Elves misjudged in-transit threats —
and added the 3-tick dwell window from the rules.

| | Hotfix@5 | Hotfix@6 |
| --- | ---: | ---: |
| points | **54.2%** | **50.0%** |
| margin | +5.96% | +5.17% |
| local vs previous bot | 100% | 61.1% (`0-71`) and 61.1% (`144-215`) |

The change did exactly what it was designed to do, and still lost points:

| vs `smart` | v5 | v6 |
| --- | --- | --- |
| grid | 1W/3L, 237 gifts | 1W/3L, **270** |
| spatial | 0W/4L, 393 | **1W/3L**, **433** |
| walls | **4W/0L**, 325 | 2W/2L, 317 |
| total | 5W/7L | 4W/8L |

It *won back a spatial game* and raised Elf output on grid and spatial, then
lost **two wall games** to the same over-caution. Net −4.2 points.

### The measurement lesson

Local scores against **our own bot** have no predictive value for the
leaderboard. In this session: 100% local → +13.4 points; 61.1% local → −4.2
points; 54.9%/60.4% local selection → failed holdouts. Local testing is a
**filter** (crashes, forfeits, tick timing, obvious regressions), never a
forecast. Only the site measures the site.

The one structural fix would be reconstructing `smart` from its published logs
(both bots' moves are recorded every tick) so a local proxy could stand in for
the real opponent. Until that exists, every candidate against `smart` is a
live-only experiment with a rollback and an upload slot attached.



## Rule 1 — Never upload an untested change, and never upload without approval

Jerry requires **explicit permission for each specific archive**. Work is
committed to `Jerry` first; the upload is a separate, approved act. The upload
is also the *only* honest test of the real opponents.

## Rule 2 — A local win rate is not a leaderboard prediction

The player kit ships the rules, engine, map generator and time limits — but
**not** the site's `heuristic`, `reference` and `smart` policies, and not the
practice seeds. Local games therefore measure *our bot vs our previous bot*,
which is a much weaker opponent than the site's.

This is why the numbers legitimately differ:

| benchmark | opponent | Hotfix@3 |
| --- | --- | --- |
| local head-to-head | Hotfix@2 | 83.3% |
| local head-to-head | Hotfix@3 (v4 candidate) | 58.3% |
| site visible practice games | 3 built-in bots | 20/36 = 55.6% |
| site leaderboard (final) | server aggregate | **35.0%** |

Two separate gaps, and only one of them is "the seed":
- **Opponent difference** — local plays our own bot; the site plays `smart` et al.
- **An unexplained site-side aggregation gap** — the final board does not
  reconstruct from the 36 visible games. See
  [06-local-vs-leaderboard.md](./06-local-vs-leaderboard.md). Do not claim a
  local result predicts a board score.

## Rule 3 — A local head-to-head is only usable if it is called honestly

Use a **frozen copy of the previous version** as the baseline (`v4-frozen.ts`),
report **W/D/L, points %, deliveries and forfeits**, and always include a
control if the harness is new. The v5 sweep's control was v4 against itself:
`0 wins / 72 draws / 0 losses`, 50.0%, identical deliveries — which is what
an honest harness must produce.

## Rule 4 — Select on one seed block, confirm on an untouched one

Every idea below looked good on the seeds it was tuned on and several did not
survive a fresh block. This has already saved us at least two bad uploads.

Use: selection `0-71`, holdout `144-215` (never used for tuning v4).

## What failed, and why it matters

| experiment | selection result | holdout | verdict |
| --- | --- | --- | --- |
| Move Elves away from Goblins within 2 ticks of a start (broad) | lost to v3 | — | **rejected**; sacrifices early deliveries |
| Move only Elves starting *on* a Goblin or stacked | 43.1% vs v3 | — | **rejected**; the start collision is real but the fix costs more than it saves |
| Balanced Goblin coverage on **all** maps | 59.7% vs v3 | **47.2%** | rejected at the time |
| Legal Goblin roadblocks (connectivity-checked) | 55.6% vs the same build without them | **41.7%** | **rejected**; cost real points |
| Assignment penalty 0 / 3 / 10 / 14 (vs 6) | 41.7 / 50.0 / 45.8 / 41.7% | — | **rejected**; 6 is already best |
| Restrict coverage to wall maps only | 48.6% | — | rejected |
| Balanced coverage on **all** multi-Elf maps (re-tested vs frozen v4) | 54.9%, +132 margin | **46.5%, +35** | **rejected**; below the 50% control out-of-sample |
| Spatial coverage from 2 Elves (re-tested vs frozen v4) | 51.4%, +44 margin | **49.3%, −20** | **rejected**; below control out-of-sample |

**Lesson:** the two failures that looked most promising were both
*plausible-sounding* mechanisms (roadblocks, avoiding Goblin starts). Neither
survived an independent seed block. Plausibility is not evidence, and a single
36-map result is noise-prone: the same build moved 59.7% → 47.2% between
blocks, and the v5 sweep moved 54.9% → 46.5%.

### The v5 parameter sweep (2026-11-30)

Nine variants of v4, each a single substitution, played head-to-head against a
frozen v4 on selection seeds `0-71`, then the survivors on the untouched
holdout `144-215`:

| variant | selection | holdout | verdict |
| --- | ---: | ---: | --- |
| control: v4 vs v4 | 50.0% (0/72/0, identical deliveries) | — | harness is honest |
| assignment penalty 3 | 50.0%, +18 | — | no better than 6 |
| assignment penalty 10 | 45.8%, −78 | — | worse |
| assignment penalty 14 | 41.7%, −119 | — | worse |
| assignment penalty 0 | 41.7%, −228 | — | much worse |
| coverage on all multi-Elf maps | 54.9%, +132 | **46.5%** | rejected |
| spatial coverage from 2 Elves | 51.4%, +44 | **49.3%** | rejected |
| coverage on wall maps only | 48.6%, −24 | — | rejected |

**Conclusions that should stop future repeats of this work:**

1. **The 6-tick assignment penalty is at a genuine local optimum.** Every other
   value is worse, and the degradation is monotonic away from 6. Do not re-tune
   it without a new mechanism underneath.
2. **The v4 map scoping is load-bearing, not incidental.** Removing it helps in
   selection and hurts out-of-sample, which is the signature of variance rather
   than signal. Leave it alone.
3. **A ~±4 point swing is noise at 72 maps.** Any future candidate needs a
   clearly larger selection margin *and* to survive the holdout, or it is not
   distinguishable from chance.

### ETA-aware assignment — the one candidate that survived

v4 assigns a Goblin to the Elf with the smallest *path distance*. That ignores
*when* the target will be anywhere. An Elf mid-road can only be caught where it
**arrives** (`transit.to`), and only from the tick it gets there. The change
subtracts the Elf's remaining transit ticks (`weight - progress`) from the
cost, so Goblins prefer targets that will be standing still soon.

It adds **no new tunable constant** — the lead time comes straight from the
observation — which is why it was worth testing after six failures.

| block | points | margin | W/D/L | forfeits |
| --- | ---: | ---: | --- | ---: |
| `0-71` selection | 52.1% | −3 | 9/57/6 | 0 |
| `144-215` holdout | 53.5% | +14 | 9/59/4 | 0 |
| `216-287` fresh block | 50.7% | +205 | 34/5/33 | 0 |
| **combined, 216 maps** | **52.1%** | **+216** | **52/121/43** | **0** |

All three blocks are at or above 50%, which no other variant managed, and the
direction is consistent. But be honest about the size: **+2 local points**, about
**+1 gift per map** of margin. On 95 decisive games it is 52 wins to 43 losses —
weak evidence, not a proven gain. It is a low-risk candidate, not a jump.

## What worked, and the mechanism

1. **Elf routing** (v1) — shortest weighted path to a carried gift, honouring
   slow tiles and roadblocks.
2. **Goblin pursuit** (v2) — a reverse multi-source shortest-path field toward
   the nearest visible Elf, so up to 32 Goblins cost one search per tick
   instead of one per unit.
3. **Clustered loadout + starts** (v3) — group gift destinations by graph
   distance so each Elf carries a coherent route, put a remote gift first in
   the carry list (a catch then costs us a less convenient gift), and start
   larger teams near their cluster while avoiding Goblin starts.
4. **Balanced Goblin coverage, scoped** (v4) — assign each Goblin to an Elf
   rather than all of them chasing whichever Elf is nearest, with a
   **6-tick penalty** per Goblin already assigned to that Elf. Enabled on wall
   maps with ≥2 Elves and spatial maps with 4 Elves.

**The v4 gain was entirely defensive.** Our Elf side is behaviourally
identical between v3 and v4 (2,898 deliveries on the same 36 maps); opponent
deliveries fell **2,875 → 2,757**. So v5 should not touch the Elf side without
evidence.

## The site-side numbers worth remembering

- Practice = 12 maps × 3 built-in bots × 2 halves = **36 visible games**
  (72 half logs), maps fresh per server run.
- `points = wins + ½·draws` over games; `margin` = our Elf deliveries minus the
  opponent's, as a share of that map's gifts, averaged per game.
- Final board for @2/@3 does **not** match the 36 visible games; both are
  arithmetic-compatible with a 60-game denominator (see doc 06). Unresolved,
  and not something we can fix from the bot side.
- **A Goblin forfeit is the worst outcome available**: the Elves get every
  undestroyed gift. Always check `forfeits` before celebrating a local score.

## Rollback

Hotfix@4 = commit `7f6182d`, `sha256 9e9947571f45ad6af16dced9028e6d9abf842d975fe9c6f706e633acaea78fd4`.
If any future candidate scores below **40.8% / −8.42%**, restore that commit,
re-run the fixed-seed check, and upload the restored build rather than
debugging live.

## Tooling

`sweep_v5.py` generates single-substitution variants of `bot.ts`, plays each
head-to-head against a frozen baseline on fixed seeds, and ranks by points then
deliveries margin. It prints forfeits per variant so a broken candidate cannot
be mistaken for a strong one.
