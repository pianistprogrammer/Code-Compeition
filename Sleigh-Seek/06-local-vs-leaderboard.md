# Why local match scores differ from the practice leaderboard

Investigation on 2026-11-30, using the player kit and Hotfix's own completed
practice logs. These are **different benchmarks**, not conflicting measurements
of the same matches.

## The three numbers

| benchmark | opponents | maps | Hotfix@3 |
| --- | --- | --- | --- |
| Local head-to-head (`player-kit/play.py`) | Hotfix@2 | 36 fixed public seeds `0-35`, both sides | **30 wins / 36 = 83.3%**, no forfeits |
| Site's visible practice game logs (`/api/games`) | `heuristic`, `reference`, `smart` | 12 private maps against each bot, both sides (72 half logs) | **20 wins / 36 = 55.6%**, no forfeits |
| Site's final practice leaderboard (`/api/leaderboard`) | server-side aggregation, exact denominator unavailable | server-side | **35.0% points, −10.52% margin** |

The local test only asked whether v3 beats **our own v2**. It did, but v2 was
ranked fourth at 25.0% final points; it is much weaker than the built-in bots.
Local success therefore does not predict a first-place leaderboard score.
The player kit ships the rules, game engine, map generator, and a random policy,
but **not** the site-only built-in `heuristic`, `reference`, and `smart` policies.
The exact practice seeds are also hidden until the games finish. There is no
faithful offline reproduction of that benchmark with the released kit alone.

## Visible practice games, paired by opponent and map

Each game is a pair of half logs on the same map: Hotfix as Elf vs built-in
Goblins, then built-in Elves vs Hotfix Goblins. Compare the two `score` fields
(`score` = gifts delivered as Elf) to decide the winner. The same 12 maps and
opponent Goblin/Elf behavior appear across @2 and @3, making their Elf changes
directly comparable. No game in these two versions forfeited.

| opponent | @2 wins / 12 | @3 wins / 12 | @2 Elf deliveries | @3 Elf deliveries | opponent Elf deliveries, unchanged |
| --- | ---: | ---: | ---: | ---: | ---: |
| heuristic | 5 | 6 | 745 | 889 | 947 |
| reference | 7 | 8 | 899 | 1,034 | 859 |
| smart | 1 | 6 | 787 | 975 | 1,069 |
| **Total** | **13 / 36 (36.1%)** | **20 / 36 (55.6%)** | **2,431** | **2,898** | **2,875** |

So v3's draft increased Elf deliveries by **467 gifts** across these 36
halves, while Goblin defense is unchanged. In the visible logs, smart still
delivers 1,069 gifts as Elf vs our Goblins, compared with our 975 vs smart
Goblins. The greatest remaining opportunity is therefore *not* simply to beat
v2 more often: it is to catch more of the strong built-in Elves and/or protect
our own Elves from their Goblins.

| map kind | @2 wins / 12 | @3 wins / 12 | @3 Elf deliveries / opponent Elf deliveries |
| --- | ---: | ---: | ---: |
| grid | 3 | 8 | 790 / 789 |
| walls | 5 | 5 | 757 / 791 |
| spatial | 5 | 7 | 1,351 / 1,295 |

Wall maps remained unchanged at 5 wins, despite 108 more gifts delivered
as Elf. Goblin defense there and against `smart` is a reasonable next target.

## Important unresolved leaderboard discrepancy

The final leaderboard percentages **do not reconstruct from the visible
36-game log set**: @2 shows 25.0% on the board vs 13/36 = 36.1% in its
visible paired games; @3 shows 35.0% vs 20/36 = 55.6%. The board's margin
also differs from the average of those visible games. Its aggregation is
server-side, and the released frontend only fetches and formats the API result.
The site text describes exactly three built-in opponents on 12 maps, but the
visible logs alone do not explain its board percentages. Possible additional
matches or a different aggregation rule are **hypotheses, not established
facts**. Do not use the 36 visible games to claim the final leaderboard score.

Further check: `GET /api/games?kind=practice&team=Hotfix@3&limit=2000`
returns exactly **72 half logs**, and `offset=216` on the unfiltered API
returns none: this is not a 100-row UI pagination mistake. The board shares
for multiple completed team rows are arithmetically compatible with a
**60-game denominator**: @3's 35.0% would be 21/60 wins, and @2's 25.0%
would be 15/60. Since 20 and 13 of those wins occur in the 36 visible
paired games, that *would imply* 24 unseen games with 1 and 2 additional
wins respectively. Their implied average margins would be about −27.1%
and −37.0% if the same per-map margin formula applies. This supports,
but **does not prove**, the missing-games hypothesis: the leaderboard API
does not include an explicit `matches` count for these rows or expose
the IDs of any additional matches. The documented schedule still says
36 games. Ask organizers for the scoring numerator/denominator or match
IDs before treating 60 as fact.

To settle this, we need either the server's aggregation code or a documented
endpoint exposing the per-row numerator, denominator, and match IDs. No such
code or endpoint was included in the player kit or observed in the shipped
leaderboard script.

## Test policy before the next upload

1. Measure a candidate against the previous bot on fixed seeds (same maps
   and sides). Report W/D/L, points %, deliveries, forfeits, and map kinds.
2. Prefer a second baseline unlike our own bot (e.g. the kit's random policy),
   but **neither local opponent reproduces the site's built-ins**.
3. Ask Jerry for **explicit approval for that particular version** before
   uploading. The upload is the only direct test of its site leaderboard score.
4. Wait for the `pending` flag to clear and record the *final* board result;
   compare that to the previous *final* board result, not to local W/D/L.

Sources: `GET /api/games?kind=practice&limit=2000` (Hotfix@2 and @3:
72 half logs each), `GET /api/leaderboard`, `player-kit/play.py`,
`player-kit/protocol/messages.py`, and `player-kit/README.md`.
