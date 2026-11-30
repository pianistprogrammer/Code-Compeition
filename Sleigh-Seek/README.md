# Sleigh & Seek — team Hotfix

Everything for the Sleigh & Seek bot competition: the extracted docs, and the bot we build for team **Hotfix**.

## Layout

| path | what it is |
| --- | --- |
| `01-start.md` | Docs — Start: the story, your first bot, starter kits, player kit |
| `02-rules.md` | Docs — Rules: the map, the draft, moving, catching, halves and games, faults, practice, tournament |
| `03-bot-protocol.md` | Docs — Bot protocol: message flow, timeouts and faults, determinism, slow tiles, message reference, shared types |
| `04-sandbox-and-languages.md` | Docs — Sandbox and languages: limits, per-language build/run, uploads, packages |
| `05-practice-leaderboard-criteria.md` | Reverse engineering of the practice leaderboard: how the dashboard scores and ranks, re-derived from `/api/leaderboard`, the shipped frontend and the engine |
| `06-local-vs-leaderboard.md` | Why local scores differ from the site: Hotfix@2/@3 paired game-log breakdown, remaining server-side aggregation unknowns |
| `07-smart-replay-findings.md` | Smart-opponent replay/log findings, specific loss examples, and rejected local safer-start tests |
| `08-experiment-log.md` | Every experiment tried, what failed and why, the v3/v4 mechanisms that worked, testing rules and the rollback target |
| `player-kit/` | The organizers' player kit, exactly as downloaded (`player-kit.zip`): the engine this site runs, the protocol, a local runner (`play.py`), the replay viewer, and every starter kit |
| `bot/` | Our bot, from the **TypeScript** starter kit (`bot.ts` + the kit's README) |

The four docs files are the full text of the site's docs pages (`/docs`, `/docs/rules`, `/docs/protocol`, `/docs/limits`), with all tables and JSON examples.

## Our bot

- Language: **TypeScript**, run as `["node", "bot.ts"]` — Node 24 strips the types, so there is no build step and no dependencies.
- Our Elf bot routes to its nearest carried gift via weighted shortest paths, honoring slow tiles and roadblocks. Goblins pursue visible Elves on weighted shortest paths. The Elf draft now clusters gift destinations and picks safer starts on larger teams; `slow_tiles` and `goblin_setup` still use the starter's defaults. The next work is threat-aware Elf routing and more effective Goblin setup.
- Run it locally: `cd bot && node bot.ts` (it speaks JSON lines on stdin/stdout; logs go to stderr).
- Test against other bots with the [player kit](https://sns-24c7513f.germanywestcentral.cloudapp.azure.com/player-kit.zip): `python play.py <path>/bot.ts random` etc.
- Upload: zip the **contents** of `bot/` with `bot.ts` at the root, then pick language `typescript` and entry file `bot.ts` on the team page. Latest upload wins, up to 10 an hour.
- **Upload approval:** Before *each* future upload, ask Jerry for permission for that specific version. First test it locally against the preceding bot on fixed seeds; report wins/draws/losses, points percentage, deliveries and forfeits. Wait for an explicit yes before submitting. Local scores are not equivalent to the practice leaderboard: the site's built-in opponents and practice seeds are not included in the player kit.

## Key numbers (from the docs)

- 5 s to start (`init` → `ready`) and per draft step; **100 ms per tick**; 1 CPU; 512 MB; no network; `/tmp` writable to 64 MB.
- Up to 4 Elves, up to 32 Goblins, 400–1500 nodes, one game = two halves on the same seeded map (you play Elves in one, Goblins in the other).
- Practice: one game per built-in bot (heuristic, reference, smart) on each of 12 maps; ranked by points per game, then margin.

## At a glance

- The game: two sides on a node/road map — Elves deliver gifts, Goblins catch Elves to steal and destroy them. Your bot plays both sides in two halves of the same seeded map; whoever delivers more as the Elves wins.
- A bot is a JSON-lines process: one object per line in on stdin, one out on stdout; stderr is free for logs.
- Languages the site accepts: Python, TypeScript/JavaScript, C++, Java, C#. Uploads: zip/tar.gz ≤ 10 MB, latest 5 versions kept.
