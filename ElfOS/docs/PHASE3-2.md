# Phase 3.2 — Core functional and UX polish

Reviewed on **30 November 2026**, continuing on **feature/elfos** from the team's committed stable core **d8fda0c**. Changes stay inside ElfOS. The visual identity, original illustrations, atlas geometry, five workspaces, shared engine architecture and two production hosting modes are retained. No Phase 4 features, external services, API keys or dependencies were added. No commit, push, merge or deployment was performed.

## Release verdict

**Ready for the team's manual acceptance review and polished core release.** No known release blocker remains within the tested scope. All seven findings are addressed, the complete regression suites pass, and the Bellhaven recording workflow retains its original figures. Review the checklist below before manually publishing; browser/device and architecture limits remain as documented.

## Confirmed findings, root causes and fixes

| Finding | Root cause | Implemented correction |
|---|---|---|
| **F01 — Harbor ETA ignored production** | Control used current time + road travel; the optimizer separately included production waiting. Recommendation, route and incident buffers also described travel alone without naming that assumption. | Shared deliveryProjection separates road travel, quality-ready production wait, crew travel, occupied-road completion, earliest departure/continuation, conditional arrival, deadline margin, blockers and required actions. Control, recommendation details, route comparisons, planner and incident preview use it. Fleet candidates and existing commitments use the same calculation with their explicit planning stock claims. Raw route metrics are labelled **travel-only**. |
| **F02 — Unsafe “recommended” route and green styling** | North Star ranked all alternatives, including exposure 65+, and its proposed bar always used green. Route approval checked connectivity but did not reject unsafe exposure, although dispatch did. | Recommendations consider only connected routes below 65 and add safe-only candidates when necessary. If none remain, they explain unsafe vs blocked/disconnected access. Unsafe paths can still be inspected as labelled reference routes for the Bellhaven before/after story, but approval is disabled and the engine/API reject them. Reference choices, maps and exposure bars use severity-aware styling. Dispatch retains its independent safety check. |
| **F03 — Incoming replacement called unavailable** | teamAvailable deliberately excludes repositioning crews; missionIssue incorrectly used that eligibility predicate as a general operational status. | Operational availability, immediate dispatch eligibility, reserved movement, movement clearance, checkpoint arrival and delivery are distinguished. A healthy incoming reservation is not an availability alert. It displays **Reserved crew repositioning to checkpoint**, its remaining crew travel and a conditional delivery timeline. An unavailable or obstructed incoming crew still blocks that timeline. |
| **F04 — Generic fleet constraint** | All failed candidate searches fell through to one sentence that conflated route, crew, stock and time constraints. | The planner reports unsafe approaches, blocked/disconnected delivery paths, unavailable crews, existing commitments/resource conflicts, unavailable repositioning paths, production unavailable before midnight, raw travel beyond the deadline, or candidate delays from production/repositioning. Search failure is described as **no on-time candidate found by this heuristic**, with observed timing, rather than a proof of global infeasibility. Partial plans remain applicable only for their proposed rows. |
| **F05 — Unrelated incident advice for a safe late mission** | Every late recommendation appended “consider lifting the incident,” regardless of why it was late. | Advice reports the actual conditional deadline margin, production and crew waits, approval/availability blockers and the delivery window. Safe 3/100 late routes no longer suggest lifting an unrelated incident. |
| **F06 — Required review absent from Attention** | confirmed=false was shared by initial unreviewed plans and incident-invalidated plans; missionIssue ignored review state. The simulation also checked roads/crew but not invalidated approval before entering another road. | An optional v1-compatible reviewRequired flag records mandatory review. Old saves infer review from planning records/incidents. Attention, mission labels, operational alert counts and North Star use the same issue selector. Pending routes are amber, never styled as approved. Incidents require reapproval; resolution alone does not silently approve. An occupied road finishes using its locked duration, then an unapproved mission holds before entering the next road. |
| **F07 — Harbor ready before Bellhaven dispatch, blocked afterward** | The underlying physical cargo policy was valid, but the distinction between soft planning allocations and dispatch consumption was not explained and duplicated calculations obscured it. | Shared cargoLedger/cargoReady supply the physical stock rule and guards. Control explains the difference from fleet-order estimates; the fleet panel explains deadline-order stock claims. Tests cover both dispatch orders, production gating, no double consumption, and all 1,320 deliveries. The existing policy is preserved rather than introducing hidden hard reservations. |

Other confirmed UX issues and corrections:

- **Crew status colors:** both the Overview availability indicator and Sleigh Control's formerly hardcoded green assigned-crew dot now follow real status. Unavailable/held crews use warning red; assigned/repositioning use amber. Headquarters badges also identify unavailable/held states.
- **Gift input:** editable text is kept separately from the numeric draft, allowing an empty field during editing and normalizing leading zeros. Typing 0160 results in 160; whole-number/stock validation still applies.
- **Pluralization:** mission plans, unresolved constraints, crew availability/readiness, stationed crews, completed missions and missions underway have correct singular/plural forms, including zero.
- **Overview recovery CTA:** recovery is offered only when a mission needs it. Otherwise it opens delivery plans; after completion it opens delivery history.
- **Completion:** a 100% dashboard says **Every planned wish delivered**, shows delivered gifts, zero outstanding obligations and workshop completion. North Star's empty state also acknowledges completion. Readiness is capped at 99 until production and active delivery obligations are actually complete, preventing rounding from implying success early. No celebration, confetti, achievement or new artwork was added.
- **Progress text:** the sidebar follows actual delivery progress/completion and later time windows instead of remaining at “First light of delivery.”
- **Speed persistence:** 1×/4×/10× is saved separately; reload/reset retain the preference and leave playback paused. Invalid preference values fall back to 1×.
- **Saved-state recovery:** malformed JSON, incompatible versions, missing required world entities, invalid incident references and overdrawn cargo do not crash the application. A fresh scenario opens with an explicit restoration notice. A valid old v1 save remains supported.
- **Search:** typing “incident” now finds the existing incident action; empty searches have useful feedback. Search copy describes supported missions, destinations, workspaces and incident action. The existing weather display is explicitly labelled as fictional setting information in its tooltip.
- **Replay controls:** incident confirmation and the guided advance action are disabled with explanations while replay is read-only. Opening incident simulation through search pauses the live clock. The cancelled-Bellhaven guide explains that a reset is needed.
- **End of night:** new dispatch is rejected/disabled once the simulation reaches midnight, with a reset explanation instead of launching a delivery that could never advance.

## ETA and allocation contract

**Travel duration** describes roads, including current effective snow delays. For an occupied road, its departure-time duration remains locked; recovery alternatives begin at the **next checkpoint**, not by restarting the occupied road. The projection includes the time required to reach that checkpoint before a new plan can begin.

**Production wait** is the earliest minute at which quality-checked stock covers the relevant cargo claim, bounded by midnight. **Crew wait** is the remaining safe repositioning journey. Production and crew travel happen concurrently: departure uses the **maximum** of the waits, not their sum. **Conditional arrival** additionally requires the displayed approval/assignment/resume actions and timely manual dispatch. When the route is unsafe/disconnected, a crew is unavailable, its movement needs clearance, no local crew is available to assign, or production cannot supply cargo before midnight, the UI withholds an arrival time and explains the blocker.

The planner's form permits assigning a crew later, so creation itself does not promise that crew availability has been solved. It validates the minimum production-plus-travel deadline and labels any outstanding crew prerequisite. Incident previews distinguish travel-only changes from conditional before/after arrivals.

There are three different gift quantities:

1. **Allocated obligations:** all non-cancelled missions reserve quantities from total planned production. Cancelling an undispatched mission releases this allocation; it does not manufacture gifts.
2. **Committed physical cargo:** completed, enroute and holding missions have already consumed their gifts from quality-checked production. Their quantities are counted exactly once. Resuming a held mission does not consume cargo again.
3. **Soft fleet planning claims:** the optimizer considers planned deliveries in deadline order, larger gifts breaking ties, and claims production for accepted proposals. Applying the plan approves routes/reserves crews but does not consume physical cargo or dispatch deliveries. The eventual order of human dispatch can change its estimates.

At reset, **1,240 checked − 920 already committed = 320 free physical gifts**. Applying the default fleet plan does not change that ledger. Either Bellhaven's 240 or Harbor's 160 could depart first, but both cannot depart before more production:

| Context at 18:00 | Harbor result |
|---|---|
| Single mission, crew/route ready, before Bellhaven dispatch | Physical stock allows dispatch; projected arrival 18:36 if dispatched now |
| Fleet preview reserving Bellhaven first | 22-minute production wait + 36-minute route = estimated 18:58 |
| Bellhaven actually dispatched | 80 free physical gifts; Harbor blocked, shared projection now 18:58 with 22-minute production wait |
| Manual five-minute stepping until 18:25, then dispatch | Production is ready; actual departure 18:25 and arrival 19:01 |

This intentional difference is now explicit in the UI. No hard production reservation order or automatic dispatch was added.

## Audit coverage

The independent browser walkthrough uses visible UI commands and records observations separately from the regression suite. The comprehensive suites include normal, negative, keyboard, accessibility and responsive cases. Temporary runners and screenshots remain ignored.

| Surface / interaction family | Coverage |
|---|---|
| Overview | Baseline figures, production, crew links, attention/recovery CTA, completed fleet, correct progress and completion summaries |
| Sleigh Control | Search/empty results and all mission filters; route inspection/comparison; approval, assignment, dispatch/resume; stock constraints; creation/validation/cancellation; completion impact |
| Headquarters | All twelve profiles, four crews, history, eligible assignments, unavailable/reserved/moving/held states, specialist repositioning, arrival, mid-road stop rejection and checkpoint recovery |
| North Star | Ranked advice, safe-only recommendations, no-safe-route state, previews/approval, incoming replacement, individual vs fleet timing, precise constraints, partial plans, commitments and stale preview rejection |
| Operations Log | Mission/category filters, links, timeline Home/next/previous/play/pause, historical metrics/map, return to current, live-state isolation and reload behavior |
| Global controls | Guided rescue, command keyboard shortcut/search/action/empty state, notifications, reset/keep-current, pause/resume/speed/steps, saved speed, midnight guard; informational weather/operator displays |
| Atlas | Road/threat/snow/place/crew selection, counted crew lists, keyboard geometry, layers, zoom/reset, bounded desktop panning, Overview no-pan, wheel/touch scrolling and mobile bounds |
| Incidents | All five previews/applications/resolutions, multiple simultaneous effects, duplicate/repeated resolution rejection, blocked/unsafe recovery, crew replacement, urgent deadline restoration and occupied-road behavior |
| Domain / API boundaries | Unsafe/disconnected/cyclic routes, duplicate crew assignments, invalid/excess stock, unavailable crews/paths, stale plan tokens including same-revision changes, malformed requests and isolated scenarios |
| Persistence | Valid old/new v1 worlds, compound operational state across refresh, corrupt JSON/version/entity/ledger fallback, reset, separately persisted speed and session-only replay |

The independent audit retained **78 recorded observations and zero page/console errors**. It was run against the production backend. Additional browser regressions exercise the exact Phase 3.2 compound scenario and the video-specific preview-before-approval journey in both production modes. Screens were captured for all five workspaces at **1920×1080, 1440×900 and 390×844**, including full-page and viewport images. Visual review focuses on preserved composition, new timing/status text, modal scrolling, completion and severity cues; automated overflow/atlas checks complement it.

## New and updated tests

- **tests/polish.test.ts — 18 new domain/API cases:** production-aware ETA; both dispatch orders and full completion; unavailable/unsafe/unproduced prerequisites; creation deadline with production wait; near-100 rounding; active recovery from the next checkpoint; midnight dispatch; unsafe recommendation/approval/dispatch; safe low-risk lateness; review after blizzard and urgent deadline/resolution; occupied-road hold/resume; exact compound recovery and serialization; overlapping incident restoration; old-save inference and invalid ledger/references; optimizer reason categories and heuristic delays; API safety/stock/review parity.
- **tests/browser/polish.spec.ts — 13 new browser cases per mode:** full fleet, exact compound scenario, unsafe reference/no-route, low-risk late advice, incident-resolution approval, speed persistence, four corrupt/incompatible-save cases, search/replay controls, Jerry's guided/preview workflow, and desktop/mobile comparison accessibility. Each collects and rejects page/console errors.
- **tests/domain.test.ts:** the first-plan retention regression now rejects the previously accepted unsafe approval, resolves the relevant threat, then checks retention across another safe approval. Its original historical-record assertions remain; no regression coverage was removed.

## Actual execution results

Executed against the final implementation on 30 November 2026:

| Check | Actual result | Local evidence |
|---|---|---|
| `npm test` — shared domain and API | **62/62 passed** across four test files: 21 domain, 16 operations, 18 polish, 7 API | [domain-api.log](../artifacts/phase3-2/domain-api.log) |
| `npm run build` — backend production | **Passed**, including TypeScript checking, frontend bundle and server bundle | [build-backend.log](../artifacts/phase3-2/build-backend.log) |
| `npm run build:static` — local-engine production | **Passed**, including TypeScript checking | [build-static.log](../artifacts/phase3-2/build-static.log) |
| Full Playwright suite, production backend at port 4174 | **40/40 passed**, 2.4 minutes | [tests-backend.log](../artifacts/phase3-2/tests-backend.log) |
| Full Playwright suite, static production at port 4173 with `TEST_ENGINE=local` | **40/40 passed**, 2.5 minutes | [tests-static.log](../artifacts/phase3-2/tests-static.log) |
| Independent production-backend walkthrough | **78 observations; zero page/console errors** | [audit-observations.json](../artifacts/phase3-2/audit-observations.json) |
| Responsive and visual review | All five workspaces captured at **1920×1080, 1440×900 and 390×844**; reviewed layouts plus ETA, completion, incoming-crew and unsafe-comparison evidence | [Local gallery](../artifacts/phase3-2/index.html) |
| Accessibility | Tested Axe WCAG A/AA checks passed in both browser runs, including existing workspaces/dialogs and the added desktop/mobile unsafe comparison | Browser-suite logs above |
| Working-tree hygiene | `git diff --check` passed; all changed files inside ElfOS, branch remains `feature/elfos`, staging empty, generated evidence ignored | Local Git inspection |

The 62 domain/API tests exercise the shared engine and stateless API once; both complete browser runs verify that engine through the respective backend and static transports. The static rescue also checks that no API request occurs. Browser error assertions passed in the rescue, creation and all new polish cases. The independent walkthrough and initial layout capture preceded the final crew-dot/completion-copy refinement; both final full browser runs include those changes. No implementation changed after the final builds.

To repeat the browser checks after building and starting each production mode:

```sh
TEST_URL=http://127.0.0.1:4174 npm run test:browser
TEST_URL=http://127.0.0.1:4173 TEST_ENGINE=local npm run test:browser
```

Logs and screenshots are local ignored evidence under **artifacts/phase3-2/**. Useful comparisons:

- [Before: blocked Harbor with 18:36 ETA](../artifacts/phase3-2/before-harbor-eta.png)
- [After: 22-minute wait and 18:58 projected arrival](../artifacts/phase3-2/after-harbor-eta.png)
- [Completed Overview](../artifacts/phase3-2/completed-overview.png)
- [Replacement crew recommendation](../artifacts/phase3-2/replacement-recommendation.png)
- [Desktop unsafe reference](../artifacts/phase3-2/unsafe-comparison-1920.png)
- [Mobile unsafe reference](../artifacts/phase3-2/unsafe-comparison-390.png)
- [Independent observations](../artifacts/phase3-2/audit-observations.json)

Generated evidence is not required to run the app and these links are local review references, not a promise that artifacts are included in a clean checkout. Existing /artifacts/, .cache/, build/test output, dependency and log exclusions remain in force.

## Changed implementation files

| Group | Files |
|---|---|
| Shared domain | shared/engine.ts; shared/schema.ts |
| Shell and persistence | src/App.tsx; src/state/store.ts |
| Existing workspaces | src/features/Control.tsx; Dashboard.tsx; Headquarters.tsx; Intelligence.tsx |
| Shared presentation | src/components/DeliveryEstimate.tsx (new); CrewStatus.ts; CrisisDialog.tsx; GlobalOptimizer.tsx; GuidedRescue.tsx; MapInspector.tsx; MissionPlanner.tsx; RecommendationAnalysis.tsx; WorldMap.tsx |
| Styles | src/operations.css: severity/status and compact estimate styles only |
| Tests | tests/polish.test.ts (new); tests/browser/polish.spec.ts (new); tests/domain.test.ts |
| Documentation | docs/PHASE3-2.md (new), DEVELOPMENT.md and a Phase 3.2 note in docs/VIDEO_PRODUCTION_GUIDE.md |

Package manifests/lockfile, server transport, build/deployment configuration, artwork, font files and original competition documents are unchanged. The historical **STABLE_CORE_FILES.txt** describes the earlier Phase 3.1 handoff; do not use it alone to stage this newer patch, since it predates the new component/tests/report.

## Save compatibility and practical limits

- Schema version remains **1**. reviewRequired is optional: current incident commands write it and approvals clear it. Older saves infer mandatory review from incident/route records without losing missions, gifts, crew travel or completion records. A missing required entity or invalid ledger/reference causes an explained fresh-scenario fallback, rather than partially accepting a broken world. The malformed saved value is not replaced just by opening the app; reset or the next successful command writes the fresh world.
- Speed is stored in **elfos.speed.v1**, independently of **elfos.scenario.v1**. Only 1, 4 and 10 are accepted; playback itself is never resumed automatically. Replay frames remain page-session-only, capped at 240; event history remains capped at 400.
- Production remains a shared fictional pool, not separate inventories transported between physical workshops. Crew reservations are exclusive; production reservations in fleet previews are soft. Planning is a deterministic heuristic, not guaranteed globally optimal or a sequential multi-job scheduler.
- A safe delivery may be late. The application explains the margin and still allows an informed manual dispatch before midnight; it never permits an unsafe shortcut to satisfy a deadline. The human's delay before dispatch can move any conditional arrival estimate.
- Active world incidents are distinct from operational mission alerts. Delivering all allocated gifts does not magically resolve the original Frostbridge incident. North Star preserves the incident center after delivery completion.
- Browser verification uses installed Chrome and emulated mobile/touch. No new Safari/Firefox, physical-device, Docker or public-host deployment certification is claimed. Automated accessibility checks cover tested screens/rules, not a complete assistive-technology certification.
- This remains the existing client-owned demo architecture: no authentication, trusted multi-user database, live weather or external AI service. No new gamification or optional modules were introduced.

## Jerry's recording workflow

The default rescue remains: **18:00 / 740 delivered → original 76 exposure → approve the 32-minute / 12-exposure depot route → assign Comet → dispatch → actual Bellhaven arrival 18:32, 13 minutes early → 420 new gifts including Hollywick → total 1,160 by 18:35**. North Star can still be previewed first without approval, followed by Control's original-vs-proposed comparison. The guided rescue and read-only replay remain available.

The default fleet preview remains **2 proposals / 400 gifts / 3 of 4 crews committed / 0 unresolved**, including Harbor's **22-minute production wait / 18:58** estimate. Mission creation still requires releasing Harbor's allocation first; the Gingerbread demo remains valid.

No narration or storyboard timing change is required. Newly recorded UI footage shows clearer conditional timing, “travel-only” buffers and unsafe-reference labels. The initial unsafe approach is inspectable but no longer approvable; the guide always approves the safer approach already. After rescue, the Overview CTA now says **Review delivery plans** when no mission needs recovery. Capture/reframe longer detail panels as necessary rather than shrinking browser zoom. Old saved speed preferences now survive reload, so explicitly select 1× and keep playback paused for the numeric master take; reset alone does not change speed preference.

The team's d8fda0c recording baseline is unchanged in Git until these working-tree changes are manually committed. Jerry can continue using that pinned release independently.

## Concise manual acceptance checklist

1. **Bellhaven:** reset, 1×/paused; Overview → recovery → North Star preview only → Review The Bellhaven run → comparison. Verify 24/76 vs 32/12; unsafe reference cannot be approved. Approve the safe route, assign Comet, dispatch. Seven +5m steps: 18:35, 1,160. Impact: 240, 18:32, 13 min early. Replay Home: 740; Return to current: 1,160.
2. **Full fleet:** reset → North Star preview/apply; inspect Harbor while physical stock is still free, then dispatch Bellhaven. Harbor now blocks with 22 min production wait and 18:58 projection. Advance to 18:25, dispatch Harbor (projection 19:01), advance to 19:05. Verify 1,320 delivered, 100%, zero outstanding, completed dashboard/history CTA and no new delivery proposals.
3. **Compound scenario:** reset → Copper to Ribbon Depot → two +5m steps. Cancel Harbor; create The Christmas Express from Ribbon Depot to Candlelight Harbor, 160 gifts, 20:00, Copper. Roadblock → compare/approve recovery through Frostbridge. Blizzard → 50 min route, including +18 min; mandatory review in Attention. Make Copper unavailable; verify red status/dot.
4. **Replacement:** preview the fleet; Bellhaven can be unresolved while the custom mission has a valid proposal. Apply: Comet reserves and starts 11-minute repositioning. North Star says incoming/reserved, not unavailable; projected arrival is 19:11 if dispatched promptly on crew arrival. Introduce urgent deadline: deadline 19:35, 24-minute conditional margin, approval required. Refresh: operational state and speed survive, playback remains paused. Wait for Comet, reapprove, then dispatch.
5. **Constraints and restoration:** inspect an unsafe reference; approval stays disabled. Resolve blizzard and roadblock separately; only their own effects disappear and mandatory review remains until approval. Try excessive gifts, a crew already assigned elsewhere, too-early deadlines and dispatch without prerequisites; no invalid mutation should occur.
6. **UX:** test empty/leading-zero gift input, 1 vs 0/multiple counts, no-recovery CTA, progress copy and unavailable indicators in Control/Overview/Headquarters. Cmd/Ctrl+K finds missions and the incident action; an unknown query explains no results. During replay, clock and incident confirmation remain read-only.
7. **Persistence/layout:** choose 4×, reload, confirm it is selected but paused; reset keeps the preference. Use a separate browser profile for malformed/incompatible-save checks. Repeat important controls at 390×844; scroll dialogs/panels, inspect layers, zoom/reset and bounded atlas movement. Verify no console errors or horizontal overflow.

Review the working-tree diff and the final test evidence before manually committing. Generated media/logs remain excluded from Git.
