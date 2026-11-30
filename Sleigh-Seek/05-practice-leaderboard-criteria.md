# Practice leaderboard — what the dashboard actually scores and ranks

Reverse-engineered 2026-11-30 from the running site (`/`, `/api/leaderboard`, `/tournament`), from the
frontend code the site ships (`/static/live.js` + the inline dashboard script), and from the game engine in
the player kit ("the code this site runs"). Where a claim comes from code it says so; where it comes from
observed numbers it says that too. Hotfix's later upload resolved the current practice schedule (see
[§5](#5-how-many-games-per-row--resolved-by-hotfixs-upload)).

## 1. What the dashboard is

`/` is the **practice leaderboard** (`<h2>Practice leaderboard</h2>`, table `#board`). It is not computed in
the browser: the page fetches `GET /api/leaderboard` and renders whatever JSON comes back, so the ranking
lives on the server. The client only formats numbers.

Live API response at the time of writing (`JSON`, 4 rows):

```json
[{"draws":0.0333,"losses":0.4,"margin":4.84,"name":"DREDAN@1","pending":false,"score":0.5833,"wins":0.5667},
 {"draws":0.0,"losses":0.5833,"margin":-0.06,"name":"smart","pending":false,"score":0.4167,"wins":0.4167},
 {"draws":0.0833,"losses":0.9167,"margin":-16.37,"name":"heuristic","pending":false,"score":0.0417,"wins":0.0},
 {"draws":0.0,"losses":1.0,"margin":-33.57,"name":"reference","pending":false,"score":0.0,"wins":0.0}]
```

Field meanings, as rendered by the captured inline script (`#board tbody`):

| API field | column | rendering |
| --- | --- | --- |
| `score` | POINTS | `(100 * score).toFixed(1) + " %"` |
| `margin` | MARGIN | `(margin > 0 ? "+" : "") + margin + " %"` (already a percentage number) |
| `wins` / `draws` / `losses` | W / D / L | `(100 * v).toFixed(0) + " %"` |
| `pending` | PENDING | `"playing…"`, and the page prints "Games are being played…" |
| `"matches" in row` | all of the above | organizer rows show raw counts instead: `points / matches`, and integer W/D/L |

So **every column on the practice leaderboard is a share, not a count** — the percentages are rounding of
`wins/games`, `draws/games`, `losses/games` and `points/games`.

## 2. The stated criteria (page text, verbatim)

> Each team's latest version plays the built-in bots (heuristic, reference, smart): a game on each of 12 maps,
> each map played on both sides (one of each kind of map and number of Elves, random per server: test your bot
> on new random maps with the player kit), in the background. Ranked by points per game (a win 1, a draw ½),
> then by the margin: gifts delivered as Elf minus the built-in bot's, as a share of the map's gifts, per game
> (so every map counts the same). Teams meet each other only in tournaments.

Which decomposes into:

1. **Who plays**: only the team's **latest version** (`<team>@<version>` — the row name is `DREDAN@1`).
2. **Against whom**: the built-in bots, which are themselves leaderboard rows (`smart`, `heuristic`, `reference`).
3. **On what**: 12 practice maps, fresh per server run, one of each (kind of map × number of Elves) combination.
4. **How**: two halves per map (your bot as Elf, your bot as Goblin), i.e. one *game* = both halves.
5. **Points**: win 1, draw ½ → `score = points / games`.
6. **Order**: points per game, then margin.

## 3. What the code confirms

The player kit ships the engine the site runs, so the per-game quantities the dashboard averages are exact:

- A half's result (`protocol/messages.py:137`, `result_view`):
  `{"score": <delivered count>, "delivered": n, "destroyed": n, "ticks": t, "n_gifts": n}`.
  `state.score` is the delivered count — `game/state.py:78` (`score: int = 0 # delivered count`).
- A game is two halves on the same scenario (`play.py`: `r1 = game(...a as elf...)`, `r2 = game(...b as elf...)`
  with one shared `scenario`), and the winner is `A if r1["score"] > r2["score"] else B if ... else "draw"`.
  That is literally "whoever delivers more as Elf", and a tie is a draw.
- Forfeits are not neutral (`protocol/game_loop.py:127-129`):
  - an **Elf** forfeit keeps the gifts delivered before it (score unchanged);
  - a **Goblin** forfeit sets `score = n_gifts - destroyed`, i.e. the Elves get every gift not destroyed yet.
  Both feed the dashboard as delivered counts, so a Goblin-side crash inflates the opponent's share and tanks
  your margin.
- `n_gifts` per map comes from `harness/maps.py:league_config` (gifts ≈ `22 × (n/100)^0.45` per Elf, ×0.8–1.25),
  which is why the margin is normalised per map: it divides by that map's `n_gifts`.

Nothing in the shipped frontend computes a score — REA's pass over the three shipped script files
(`live.js`, the leaderboard inline script, the games inline script; 6 modules, evidence
`ev_66eead5088b982e084acf6c2991aa672cae434da3fd633f674bc07a141a0a064`, parent
`ev_41dcb8f8cbd368519f08eec99497945a503b968f64f2b9672e747162b5c302f9`) found only fetch/render code:
`/api/leaderboard`, `/api/games`, `/api/games.zip`, `/api/events`. The aggregation is server-side and is not
shipped, so it is reconstructed from the API numbers below.

## 4. Re-deriving the numbers (what the dashboard really did)

From the API shares, each row can be turned back into integer counts. Sorted search over game counts:

| row | wins | draws | losses | points | margin | games |
| --- | --- | --- | --- | --- | --- | --- |
| `DREDAN@1` | 34 (56.67 %) | 2 (3.33 %) | 24 (40.00 %) | 35 (58.33 %) | +4.84 % | **60** |
| `smart` | 25 (41.67 %) | 0 | 35 (58.33 %) | 25 (41.67 %) | −0.06 % | 60 |
| `heuristic` | 0 | 5 (8.33 %) | 55 (91.67 %) | 2.5 (4.17 %) | −16.37 % | 60 |
| `reference` | 0 | 0 | 60 (100 %) | 0 | −33.57 % | 60 |

Every displayed figure reproduces exactly: `35/60 = 0.58333 → "58.3 %"`, `34/60 = 0.56667 → "57 %"`,
`2/60 = 0.03333 → "3 %"`, and `points = wins + ½·draws` (`34 + 1 = 35`). The game count is pinned by
`DREDAN@1`: its shares are only integral at multiples of 30, and `60` is the smallest value that fits all four
rows simultaneously.

## 5. How many games per row — resolved by Hotfix's upload

**The visible practice log has 36 games per team version.** Hotfix@1's completed practice has exactly **72 half logs**
in `GET /api/games?kind=practice&limit=2000`: 24 halves against each of `heuristic`, `reference`, and `smart`.
That is 12 maps × 3 built-in opponents × 2 halves = **36 games**, matching the page text.
Hotfix@1 had zero forfeits and lost all 36 games.

The historical API snapshot in §4 did have shares compatible with 60 games for `DREDAN@1`, but it did not
expose its match count or individual games to us. It **does not justify claiming five opponents per map**.
The old shares may represent an earlier scoring cohort or another backend state; their exact denominator
cannot be established from the snapshot alone. Treat §4 as an arithmetic reconstruction of *that snapshot*,
not as the current practice schedule.

**Correction after Hotfix@2/@3:** their final leaderboard percentages do *not* reconstruct from
these 36 visible games (@2: 25.0% board vs 13/36 visible wins; @3: 35.0% board vs 20/36).
So the *visible* schedule is confirmed, but the server's complete board denominator and
aggregation are **not**. See [06-local-vs-leaderboard.md](./06-local-vs-leaderboard.md).
The per-game maths, 1 / ½ weighting, per-map margin, and forfeit handling remain confirmed
at the game level, not as a complete explanation of the leaderboard API.

## 6. Tournament dashboard criteria (same site, different page)

`/tournament` states its own rules, which matter once teams meet:

- A game = both teams on one map, once on each side, won by whoever delivers more as Elf.
- The margin = gifts delivered as Elf minus the opponent's, as a share of each map's gifts, so every game
  counts the same.
- A **set** is a fixed number of games, all played, going round the map kinds and team sizes in their own random
  orders. A set goes to **more games won, then the bigger margin**.
- A **pairing plays a match, best of an odd number of sets**; a drawn set counts for neither; a match still
  level two sets after its length goes to more games won, then the bigger margin.
- Maps are drawn fresh for the tournament. In a round robin, set 1 of every match plays the same maps, set 2 the
  same, and so on; a Swiss round shares its own maps; a double-elimination match plays maps no other match plays.
- Format: round robin or Swiss for a few teams (equal records meet; an odd team out gets a bye worth a win); for
  more teams, groups seeded from **the practice leaderboard** (snake: A B C, then C B A, …), then a double
  elimination and a grand final, where a match still tied at the end goes to the higher seed. Group places that
  split between brackets can play a placement round robin.

## 7. What this means for team Hotfix

- **Optimise points first, margin second.** Points are the primary key; margin only breaks ties. A draw is worth
  half a win, so compare strategies on win + ½·draw rate rather than raw Elf deliveries alone.
- **Both halves determine each game.** Your Elf deliveries and the opponent's Elf deliveries against your Goblins
  are compared; Goblin regressions can turn wins into losses even if your Elf score stays the same.
- **Margin is per map, not per gift.** Every map contributes the same, so a big 40-gift grid and a small map are
  worth the same share; chasing deliveries on large maps is not worth more than on small ones.
- **Never forfeit as Goblin.** A Goblin forfeit hands the Elves every undestroyed gift (`score = n_gifts − destroyed`),
  the worst single result available: it can cost a whole game plus up to 100 % of that map's margin.
- **The latest upload is the only one that plays**, with the last 5 versions kept — so a bad version replaces a
  good one on the dashboard immediately.

## 8. Evidence

| what | where |
| --- | --- |
| Dashboard page text + table | `GET /` (logged in as team Hotfix), 2026-11-30 |
| Exact shares | `GET /api/leaderboard` → 4 rows, 4-dp floats quoted above |
| Renderer (no scoring logic) | inline script on `/`, captured; REA `analyze_javascript_application` evidence `ev_66eead…a0a064`, parent `ev_41dcb8f8…c302f9` (6 modules: `live.js`, `leaderboard.inline.js`, `games.inline.js`) |
| Live-update plumbing | `GET /static/live.js` — streams/buffers per-topic parts, `/api/events` |
| Per-half result fields | player kit `protocol/messages.py:137` `result_view`; `game/state.py:78` |
| Two halves, winner = more deliveries | player kit `play.py` (`r1`/`r2` on one scenario, `won = ...`) |
| Forfeit scoring | player kit `protocol/game_loop.py:127-129` |
| Gifts per map (margin denominator) | player kit `harness/maps.py:league_config` |
| Tournament rules | `GET /tournament` |
| Games list API | `GET /api/games`, `/api/games.zip`, `/api/games/<id>`; Hotfix@1 supplied 72 half logs (36 games, three opponents) after upload |
