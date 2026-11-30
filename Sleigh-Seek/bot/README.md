# TypeScript starter bot

Speaks the `protocol/SPEC.md` contract over stdin/stdout. It plays a simple legal move, each unit
stepping to the first node it may move to, and the draft's defaults: the rest is yours.

## Run
Node **>= 23.6** runs TypeScript directly (native type stripping; the site runs Node 24):
```
node bot.ts
```
Older Node (>= 22.6): `node --experimental-strip-types bot.ts`. Or use `npx tsx bot.ts`.

The harness spawns the bot as `["node", "bot.ts"]`; it never needs a build step. No dependencies —
`bot.ts` uses only `node:readline` and erasable-only TS (type annotations + interfaces).

## Write your bot
Edit `chooseMoves(stat, obs)` (and the draft's `loadout`, `slow_tiles`, `goblin_setup` and
`elf_starts` replies, for your own carry lists, slow tiles, Goblin starts and roadblocks, and Elf
starts). One move per unit, in `static.my_units` order: a destination node id (must be in that
unit's `legal_targets`) or `null` to stay. The main loop echoes each `obs`'s `tick` in its `action`:
keep that if you rewrite the loop (an action without it forfeits). Debug with `console.error` —
never `console.log` (stdout is the protocol channel).

Testing against other bots (any player can be the opponent): see `../README.md`.

---

## In this repo (team Hotfix)

- `bot.ts` started from `/starter/typescript.zip` (downloaded 2026-11-30). It routes **Elves** to the nearest gift they carry using weighted shortest paths; Goblins now pursue the nearest visible Elf using one multi-source weighted search per tick. Draft replies still use the starter strategy. The original, unmodified kit is in `../player-kit/starter-kits/typescript/`.
- The static graph is parsed once at `init`. Per move, Dijkstra stops at the first reachable carried gift, accounting for road weights, slow tiles, and Elf-only roadblocks. Its first hop is checked against `legal_targets`; a unit already walking a road stays committed to that road.
- The kit's `protocol/SPEC.md` is [../03-bot-protocol.md](../03-bot-protocol.md); the `../README.md` it mentions is the [player kit (.zip)](https://sns-24c7513f.germanywestcentral.cloudapp.azure.com/player-kit.zip), which also holds the local runner and replay viewer.
- Node here is v24, so `node bot.ts` runs it with no build step and no dependencies. Node may print a one-off `MODULE_TYPELESS_PACKAGE_JSON` warning on stderr (it reparses the file as an ES module); stderr is free, so it is harmless — add a `package.json` with `{"type": "module"}` only if you want it gone.
- Smoke test (init, draft, one obs, game over) passes. A weighted-path check chooses the cheaper two-road route, then switches to the other route when the first is blocked.
- On seeds `0-11` against the player kit's random Goblin: starter Elf delivered **35/1,794** gifts; the Elf router delivered **1,677/1,794**. These are delivery totals, not leaderboard win rates; random opponent choices may differ between runs. Reproduce with `cd ../player-kit && python3 play.py --elf ../bot/bot.ts --goblin random --seeds 0-11`.
- Head-to-head against the original starter on the same 12 seeded maps (both sides swapped): **12 wins, 0 draws, 0 losses**, with no forfeits. Reproduce with `cd ../player-kit && python3 play.py ../bot/bot.ts starter-kits/typescript/bot.ts --seeds 0-11`.
- Live Hotfix@1 (Elf routing, but naive Goblins) lost all 36 practice games: no forfeits, but opposing Elves often delivered nearly every gift. This motivated Goblin pursuit.
- Head-to-head of the new Goblin pursuit against the previous Elf-router version on seeds `0-11`: **12 wins, 0 draws, 0 losses**, no forfeits. Each side has the same Elf code and draft choices; the difference is Goblin movement. The earlier version is available from Git commit `4472056` for reproduction.
- Live **Hotfix@2 final practice result** (2026-11-30): **25.0% points, −19.35% margin, 25% wins / 0% draws / 75% losses**. Use this final value, not the earlier pending figures, as the baseline for the next change.

## Jerry branch: draft upgrade candidate

The next version groups gift destinations into graph-distance clusters at the `loadout` step, puts
remote gifts first in each carry list (so a catch removes a less convenient gift), and, for teams
with three or four Elves, starts near a cluster gift while avoiding Goblin starts and blocked roads.
The one- and two-Elf maps keep the seeded start nodes: forcing a start next to one gift increased
early exposure on those maps. The routing and Goblin pursuit from Hotfix@2 are unchanged.

On fixed seeds `0-35`, this draft upgrade won **30/36** against the Hotfix@2 code
(10/12 on `0-11`, 20/24 on `12-35`), with no forfeits. This is a local head-to-head result,
not a live leaderboard result; the site's built-in bots are stronger than the player kit's
random opponent and can change the ranking.

Uploaded as **Hotfix@3** on 2026-11-30. Its **final** practice result was **35.0% points,
−10.52% margin (35% wins, 0% draws, 65% losses)**: +10.0 percentage points and +8.83 margin
points over Hotfix@2's final 25.0% / −19.35%. The local 30/36 wins = 83.3% score was against
Hotfix@2, **not** the site's built-in opponents, so these percentages measure different matchups
and must not be compared as if they were the same benchmark. The kit cannot reproduce the exact
practice leaderboard offline: the site does not ship its built-in opponents or publish practice
seeds before play.

## Jerry branch: Goblin coverage experiment (not uploaded)

The next candidate assigns Goblins across visible Elves rather than always
chasing the nearest one, with a six-tick cost for each additional Goblin
already assigned to that Elf. This is enabled only on wall maps with at least
two Elves and spatial maps with four Elves; elsewhere the original
Hotfix@3 pursuit is retained. The map is inferred from graph topology in
the handshake (not a hidden site-only field). The grid/spatial/walls
classifier correctly distinguished all 144 generated local maps, seeds
`0-143`. No Elf routing, draft setup, or upload has changed.

Broader all-map pursuit and a legal-roadblocks experiment were also tested.
The former scored only 47.2% on the fourth 36-map local holdout against
Hotfix@3; roadblocks scored 55.6% against the otherwise-identical candidate
on seeds `0-35` but **41.7%** on `36-71`, so both were rejected.
The selective version beat Hotfix@3 on fixed local seeds `0-143`:
**35 wins / 98 draws / 11 losses = 58.3% points**, with **11,547**
Elf deliveries for the candidate vs **11,128** for v3 (419 fewer gifts
delivered by v3 against the candidate's Goblins), and **zero forfeits**.
On `0-71` it scored 17 / 49 / 6 (57.6%); on the untouched `72-143`
holdout it scored 18 / 49 / 5 (59.0%). Most gains came from wall maps:
26 / 14 / 8 over 48 maps. Open grids were unchanged (0 / 48 / 0).
These local matches were against Hotfix@3, **not** the site's smart
opponent, and cannot predict the leaderboard's 35.0% baseline.
- Upload: zip the **contents** of this folder with `bot.ts` at the zip's root, choose language `typescript` and entry file `bot.ts` on the team page.

## Hotfix@4 final result (uploaded 2026-11-30)

The selective Goblin-coverage build above was uploaded with Jerry's explicit
approval. Its practice run is **final** (`pending: false`, 72 half logs,
**0 forfeits**):

| version | points | margin | W | D | L |
| --- | ---: | ---: | ---: | ---: | ---: |
| Hotfix@2 | 25.0% | −19.35% | 25% | 0% | 75% |
| Hotfix@3 | 35.0% | −10.52% | 35% | 0% | 65% |
| **Hotfix@4** | **40.8%** | **−8.42%** | **40%** | **2%** | **58%** |

That is **+5.8 points** and **+2.10 margin points** over Hotfix@3, and
**+15.8 points** / **+10.93 margin points** over Hotfix@2.

### Where the gain came from

Pairing each map's two halves in the accessible practice logs:

| | Hotfix@3 | Hotfix@4 |
| --- | ---: | ---: |
| paired games won / drawn / lost | 20 / 0 / 16 | **23 / 1 / 12** |
| our Elf deliveries | 2,898 | 2,898 |
| opponent Elf deliveries | 2,875 | **2,757** |
| gifts our Goblins destroyed | — | 1,948 |
| gifts opponent Goblins destroyed | — | 1,860 |

Our Elf side behaved **identically** (same draft, same routing, same
36-map delivery total). **The entire v3→v4 gain came from Goblin defence**:
opponents delivered 118 fewer gifts. That is the most useful fact for
planning v5.

By map kind (paired, 12 games each):

| kind | W / D / L | our Elf | opponent Elf | our Goblin destructions |
| --- | --- | ---: | ---: | ---: |
| grid | 8 / 0 / 4 | 790 | 789 | 601 |
| walls | 8 / 1 / 3 | 757 | 714 | 807 |
| spatial | 7 / 0 / 5 | 1,351 | 1,254 | 540 |

**v5 priorities, in order:**
1. **Spatial maps** — worst win rate and the largest opponent Elf total; our
   Goblin destructions there (540) lag walls (807).
2. **Open grids** — deliveries essentially tied (790 vs 789), so grids turn on
   a handful of gifts rather than a structural edge.
3. **Do not touch the Elf side** without evidence: it is identical across v3
   and v4 and is not what moved the score.

### Rollback

The exact v4 source is commit `7f6182d` on `Jerry`
(`sha256 9e9947571f45ad6af16dced9028e6d9abf842d975fe9c6f706e633acaea78fd4`).
If a future candidate scores below **40.8% / −8.42%**, restore that commit,
re-run the local fixed-seed check, and upload the restored build before
continuing.

## Hotfix@5 — Goblin-aware Elf routing (uploaded 2026-11-30, awaiting final)

The Elf side previously routed by shortest weighted path to a carried gift and
**ignored Goblins entirely**. In v4's own logs opposing Goblins destroyed
**1,860** of our gifts — 39% of everything we carried — so this was the largest
pool of recoverable points on the board.

`elfSafeHop` adds the two catch mechanisms the rules define to the Elf's cost
function, using a Goblin distance field (`goblinReach`) and head-on road
detection:

- a Goblin that can stand on our arrival node no later than we arrive,
- a Goblin walking the same road toward us.

`elfRisk` prices one tick of exposure in ticks of detour. On top of that the
build also carries roadblocks, spread Goblin starts, ETA-aware Goblin
assignment, and a widened (walls + spatial) coverage condition.

| local result vs frozen v4 (both sides, fixed seeds) | points | margin | W/D/L | forfeits |
| --- | ---: | ---: | --- | ---: |
| `0-35` | 100.0% | +1,285 | 36/0/0 | 0 |
| `144-215` holdout | **100.0%** | **+2,666** | **72/0/0** | 0 |

Tick timing checked: the same 4-Elf spatial game runs 2.47 s for v4 self-play
vs 5.46 s for v5 self-play, i.e. roughly **1–3 ms** of added work per tick
against a 100 ms budget.

**Uploaded** as `hotfix-v5.zip` from `GA` commit `d3273b3`
(`bot.ts` sha256 `f00c827d94c58adc205f2f115c429c47211daa98e24d9426a5665f500127fcd1`),
with Jerry's explicit approval.

### Hotfix@5 final result: 54.2% points, +5.96% margin

`pending: false`, 72 half logs, **0 forfeits**, 44,362 ticks played:

| version | points | margin | W | D | L |
| --- | ---: | ---: | ---: | ---: | ---: |
| Hotfix@2 | 25.0% | −19.35% | 25% | 0% | 75% |
| Hotfix@3 | 35.0% | −10.52% | 35% | 0% | 65% |
| Hotfix@4 | 40.8% | −8.42% | 40% | 2% | 58% |
| **Hotfix@5** | **54.2%** | **+5.96%** | **53%** | **2%** | **45%** |

**+13.4 points and +14.4 margin points over v4**, the largest single step so
far, and the first positive margin. Goblin-aware Elf routing transferred from
local to live, which the flat "just tune the Goblins" line of work never did.

**Caveat that turned out not to bite, but must stay on record:** the local
100% was against our own predictable v4 Goblins. It transferred because the
site's bots also chase along shortest paths, but at 54.2% rather than 100%.

**Process warning — do not act on early `pending` readings.** Partway through
this run the board showed Hotfix@5 at **10.0%**, and a rollback was nearly
triggered. The final value was **54.2%**. Early pending samples can be drawn
from a handful of unfavourable maps with long halves still running. Always wait
for `pending: false`, and check the half-log count, before judging or reverting.


**Caveat:** the 100% is against **our own v4**, whose Goblins chase the nearest
Elf predictably. The site's `smart` may anticipate better, so expect a large but
smaller gain. Local head-to-head does not predict the leaderboard score.
