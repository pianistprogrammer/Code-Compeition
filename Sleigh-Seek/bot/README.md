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
- Upload: zip the **contents** of this folder with `bot.ts` at the zip's root, choose language `typescript` and entry file `bot.ts` on the team page.
