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

- `bot.ts` and the text above are the kit exactly as downloaded from `/starter/typescript.zip` on 2026-11-30, unmodified.
- The kit's `protocol/SPEC.md` is [../03-bot-protocol.md](../03-bot-protocol.md); the `../README.md` it mentions is the [player kit (.zip)](https://sns-24c7513f.germanywestcentral.cloudapp.azure.com/player-kit.zip), which also holds the local runner and replay viewer.
- Node here is v24, so `node bot.ts` runs it with no build step and no dependencies. Node may print a one-off `MODULE_TYPELESS_PACKAGE_JSON` warning on stderr (it reparses the file as an ES module); stderr is free, so it is harmless — add a `package.json` with `{"type": "module"}` only if you want it gone.
- Smoke test (init, draft, one obs, game over) passes: replies `ready`, `loadout`, `slow_tiles`, `elf_starts`, then `{"type":"action","tick":1,"moves":[1]}`.
- Upload: zip the **contents** of this folder with `bot.ts` at the zip's root, choose language `typescript` and entry file `bot.ts` on the team page.
