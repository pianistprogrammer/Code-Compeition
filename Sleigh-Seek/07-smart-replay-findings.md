# What the smart practice replays show

Read-only inspection of Hotfix@3's 12 paired practice games against `smart`
on 2026-11-30. Replays: `/replay?game=<id>`; full logs:
`/api/games/<id>`. A game consists of our Elf half and our Goblin half
on the same map. Our v3 won 6/12 pairs. The 35.0% final board score is a
different server-side aggregate; see `06-local-vs-leaderboard.md`.

## Concrete failures

| map and replay | our Elf half | smart Elf half | observed issue |
| --- | ---: | ---: | --- |
| grid, 1 Elf, 1,161 nodes ([931](https://sns-24c7513f.germanywestcentral.cloudapp.azure.com/replay?game=g000931), [932](https://sns-24c7513f.germanywestcentral.cloudapp.azure.com/replay?game=g000932)) | 32/74 delivered; smart Goblins took 42 | 57/74 delivered; our Goblins took 17 | 25-gift gap in catches |
| spatial, 2 Elves, 679 nodes ([948](https://sns-24c7513f.germanywestcentral.cloudapp.azure.com/replay?game=g000948), [949](https://sns-24c7513f.germanywestcentral.cloudapp.azure.com/replay?game=g000949)) | 61/103; smart Goblins took 42 | 88/103; ours took 15 | 27-gift gap in catches |
| walls, 4 Elves, 716 nodes ([951](https://sns-24c7513f.germanywestcentral.cloudapp.azure.com/replay?game=g000951), [952](https://sns-24c7513f.germanywestcentral.cloudapp.azure.com/replay?game=g000952)) | 111/203; smart Goblins took 92 | 160/203; ours took 43 | 49-gift gap in catches |
| spatial, 3 Elves, 1,405 nodes ([955](https://sns-24c7513f.germanywestcentral.cloudapp.azure.com/replay?game=g000955), [956](https://sns-24c7513f.germanywestcentral.cloudapp.azure.com/replay?game=g000956)) | 146/211 | 162/211 | 16-gift deficit |

These are **not** proof that smart Goblin movement alone causes the gap:
Elf route choice, loadout, starts and the Goblin responses all differ between
halves. They do show where to look.

In the walls/4-Elf half `g000951`, our start nodes were `[590,0,670,427]`
and `0` was also a smart Goblin start. One gift was lost on tick 1.
In walls/2-Elf `g000939`, both our Elves started on `684`, itself a smart
Goblin start; one gift was lost on tick 1. The engine allows stacked starts,
but these choices are avoidable: the Elf start draft sees the Goblin starts.
The replay viewer at tick 23 of `g000937` shows an Elf passing near several
smart Goblins as a gift is destroyed; the JSON confirms catch events. A
snapshot is useful for spotting congestion, but the precise losses and
timing come from consecutive `frames[*].elves[*].carrying` and `score`.

Our Goblins currently use the site's random default starts, place **zero**
roadblocks in all inspected halves, and run a single shortest-path field
toward the nearest Elf's current node/edge destination. The `smart` opponent's
code is unavailable, so we cannot label its actual pursuit algorithm or
claim a particular move was predictive. The half `g000949` at tick 100
visually shows our Goblins spread across the spatial map while smart's two
Elves had delivered 19 gifts and lost four. By the end they delivered 88/103.
That makes interceptions, more deliberate Goblin starts and legal roadblocks
the next hypotheses to *test*, not established fixes.

## Candidate test discipline

We tested safer-start variants against Hotfix@3 on the same 36 local seeds
`0-35` (both sides). The broad variant, which also moved starts within two
weighted ticks of a Goblin, lost more often; the narrower variant, which
only moved an Elf starting on a Goblin or sharing another Elf's start,
was **1 win / 29 draws / 6 losses (43.1% local points)**, with
3,142 deliveries against v3's 3,178 and zero forfeits. The broad
variant was 1 / 28 / 7 (41.7%). Both variants were **rejected**, and `bot.ts` remains
Hotfix@3. The start collisions are real, but simply moving the Elf away
also sacrifices early deliveries and is not a demonstrated net fix.
Next, test Goblin changes separately so their contribution can be
measured. The site's `smart` policy and practice seeds are unavailable
locally. **Ask Jerry before any new upload**; only an approved upload can
establish the effect on the real smart matchup.
