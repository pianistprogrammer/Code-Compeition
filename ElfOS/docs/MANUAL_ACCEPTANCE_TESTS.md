# ElfOS core — manual acceptance tests

Verified in Chrome on 30 November 2026 for Phase 3.1. This guide uses browser controls only; no developer console, source edits or invented stock are needed. All times below are **fictional Christmas Eve, North Pole time**, not the computer's clock. Numbers may use different thousands separators depending on browser language.

**Expected** describes the acceptance criterion. **Observed** records the verification performed for this release. The independent walkthrough records the actual visible text in [audit-observations.json](../artifacts/phase3-1/audit-observations.json); automated browser checks additionally cover navigation, keyboard operation, accessibility, bounded camera movement and both production modes. The [screenshot gallery](../artifacts/phase3-1/index.html) provides visual evidence. An observed pass does not replace your own check of a new build.

## Preparation and exact baseline

Ask the application owner for the running ElfOS URL. Use a fresh browser tab, preferably Chrome, at 100% browser zoom. Start at a desktop width; mobile cases explicitly request a narrower viewport. At narrow widths, open the top-left **Open navigation** menu to reach the workspaces and clock controls. Long desktop mission panels have their own scrollbar; scroll inside the panel to reach crew assignment.

**Reset procedure R:** open navigation if necessary → **Reset demo scenario** → **Reset scenario**. Wait for North Pole Overview. The simulation is paused. Do not use Resume simulation during numeric tests; use **+ 5m** (accessible name: **Advance simulation 5 minutes**). Reset replaces the current scenario and session replay; use a separate browser profile if you want to retain another exercise.

**Baseline B** means R has just completed, with no subsequent simulation commands:

| Visible item | Exact starting state |
|---|---|
| Clock / countdown | 18:00 / 6h 00m until Christmas |
| Readiness | 73% |
| Delivered / obligations | 740 / 1,320 gifts |
| Wishes at risk | 240 gifts, Bellhaven SL-021 |
| Workshop | 94%; 1,240 quality checked of 1,320 planned |
| Batches | Woodland friends 534/600; lanterns complete at 420; woollen wonders 286/300 |
| Allocation | 0 unallocated gifts; all 1,320 already have destinations |
| Staffing | 4 crews, 12 elves; 3 available; Holly Express delivering |
| Missions | SL-021 Bellhaven: 240, planned, unassigned, deadline 18:45; SL-024 Hollywick: 180, in transit, deadline 19:00; SL-028 Harbor: 160, planned, unassigned, deadline 19:30; SL-019 and SL-016: completed, 320 + 420 |
| Incident | Goblin activity at Frostbridge, Pinewatch–Frostbridge exposure 76/100 |
| Territory / history | 11 checkpoints, 17 roads; 4 starting events; one current replay snapshot |

Readiness is rounded from **45% × (quality-checked / production total) + 55% × (delivered / non-cancelled obligations)**. At B, this is 73%. Allocated stock and quality-checked stock are different: cancellation frees allocation; advancing time finishes production. Neither dispatch nor route approval counts as delivery.

## 1. Main Bellhaven rescue workflow

### B-01 — Dashboard and navigation

**Preconditions/start:** B, paused. **Path:** North Pole Overview.

1. Compare the hero, metric strip, sidebar watch and workshop with B. **Expected:** the figures agree; workshop ends after its three batch rows without a large blank extension.
2. Select **Review 1 mission** or **Review recovery plan**. **Expected:** Sleigh Control opens at the top with The Bellhaven run selected; 240 gifts and 18:45 deadline.
3. Return to Overview; select a crew in **Meet your night shift**, then an elf. **Expected:** Headquarters opens the intended crew; a named role/story appears.
4. Return and select **Full log**. **Expected:** Operations Log shows the starting events.

**Domain:** navigation changes no clock, stock or delivery totals. **Observed:** starting numbers, navigation and profile links passed. **Cleanup:** R.

### B-02 — Approve, assign, dispatch and complete the rescue

**Preconditions/start:** B. **Path:** Overview → Review recovery plan → Sleigh Control → SL-021.

1. Inspect **Planned approach**. **Expected:** North Pole → Pinewatch → Frostbridge → Bellhaven, 24 min, 76/100 exposure. Dispatch is disabled; approval and crew checks are pending.
2. Select **Compare recovery routes**. **Expected:** the safer approach is North Pole → Ribbon Depot → Frostbridge → Bellhaven, **32 min, 12/100 exposure, 13 min deadline margin**. The original route remains visible for comparison.
3. Select **Approve recovery plan**. **Expected:** dialog closes, approved path changes, delivered remains 740; dispatch still needs a crew.
4. In **Available crew**, choose **Comet Crew** and select **Assign**. **Expected:** all three dispatch checks pass, Comet is assigned, and dispatch is enabled.
5. Select **Dispatch mission**, then Overview. **Expected:** delivered is still **740**. Comet is delivering, and the loaded sleigh follows the road.
6. Select +5m twice. **Expected at 18:10:** Hollywick's existing mission completes; delivered becomes **920**. The activity feed records its arrival.
7. Select +5m five more times. **Expected at 18:35:** delivered becomes **1,160**. Open SL-021 in Sleigh Control.
8. Read **Delivery confirmed**. **Expected:** 240 gifts, actual arrival **18:32**, **13 min early**, Comet Crew, elapsed **32 min**, recorded exposure **76 → 12**, travel estimate **24 → 32**. Dismiss the delivery notice if it covers a control.

**Domain:** approval records the route; assignment reserves one crew; dispatch begins travel; arrival alone adds 240 gifts. The two original completed missions remain unchanged. **Observed:** all values passed in the independent walkthrough and both hosting suites. **Cleanup:** retain this state for L-01 or use R.

### B-03 — North Star recommendation and optional guide

**Preconditions/start:** B. **Path:** Overview → **Guided rescue ~3 min**.

1. Select **Inspect Bellhaven**, then **Open North Star** in the guide. **Expected:** each step changes the real workspace; the guide describes the current state.
2. Close the guide. Expand **Preview recommended route** on Bellhaven's recommendation. **Expected:** original/proposed exposure 76/12, travel 24/32 min, +13 min margin, 3 crews at the checkpoint; the preview map highlights the proposed path.
3. Select **Approve this recommendation**. **Expected:** Sleigh Control opens for SL-021 with the safe route approved. Assign and dispatch as in B-02 if continuing.

**Domain:** opening/closing the guide or preview changes no deliveries; approval records the actual plan. **Observed:** passed; guide remains dismissible. **Cleanup:** R.

## 2. Mission creation and cancellation

### M-01 — No stock and understandable validation

**Preconditions/start:** B. **Path:** Sleigh Control → **+ Create mission**.

1. Read the stock banner. **Expected:** **0 gifts available to allocate**, create disabled, explanation that allocations must be released. Waiting for production alone cannot create unallocated stock.
2. Select **Review Harbor of little wishes · 160 gifts**. **Expected:** planner closes and Harbor is selected.
3. Select **Cancel undispatched mission · release 160 gifts**, then **Cancel mission & release gifts**. **Expected:** Harbor says Cancelled; its record remains; delivered stays 740.
4. Open Create mission. **Expected:** **160 available**, 1,160 allocated, 1,240 checked / 1,320 total.
5. Enter name **Gingerbread evening express**. Enter **161** gifts. **Expected:** an explanation says allocation exceeds 160; create disabled.
6. Enter **80** gifts; set destination **North Pole**, leaving origin North Pole. **Expected:** different checkpoints required; create disabled.
7. Set destination **Gingerbread Grove**, deadline **18:15**. **Expected:** allow at least **19 minutes**; create disabled.
8. Set deadline **19:30**. Leave routing priority **Balanced**. **Expected:** **19 min, 0/100 exposure, 71 min margin** via North Pole → Wonderworks → Gingerbread Grove. Create is enabled.

**Domain:** validation and previews allocate nothing. Cancellation releases exactly 160. **Observed:** each invalid and valid state passed. **Cleanup:** leave form open for M-02 or close and R.

### M-02 — A created mission participates in the real operation

**Preconditions/start:** M-01 step 8; 18:00, Harbor cancelled, 160 available, 740 delivered. **Path:** open planner.

1. Choose **Comet Crew** in Optional crew; select **Create mission**. **Expected:** the new mission is selected in Sleigh Control, 80 gifts, approved safe route, reserved Comet, deadline 19:30. The verified reset sequence produced ID **SL-N2**; use its name if your session has other records.
2. Open Create mission again. **Expected:** **80 gifts available**; Comet is absent from Optional crew because it is reserved. Close without creating.
3. Open North Star. **Expected:** the new 80-gift mission is included in recommendations. On Overview, delivered is **740 / 1,240**; obligations reflect Harbor cancellation and the new allocation.
4. Return to the new mission and dispatch. **Expected:** no immediate delivery increase.
5. Advance four +5m steps. **Expected at 18:20:** mission completed; impact shows **18:19 arrival, 19 min journey, 71 min early, 80 gifts, Comet**. Overview shows **1,000 / 1,240**, including Hollywick's 180-gift arrival.

**Domain:** exactly 80 allocated, no duplicate crew reservation, normal recommendations/travel/events/completion. **Observed:** all values passed. **Cleanup:** R.

### M-03 — Cancellation releases the reserved crew

**Preconditions/start:** B. **Path:** Sleigh Control → SL-028 Harbor.

1. Assign Comet with **Assign**. **Expected:** Comet appears assigned; it is no longer free for another mission.
2. Cancel Harbor and confirm. **Expected:** its 160 gifts are released, Comet becomes available at North Pole, delivered remains **740**.
3. Open Create mission. **Expected:** 160 available and Comet can be selected again. Close it; open Operations Log and filter SL-028. **Expected:** cancellation remains in the record.
4. Open a completed mission or the in-transit Hollywick mission. **Expected:** no cancel-undispatched control is offered.

**Domain:** cancellation releases resources without deleting records or reversing deliveries. **Observed:** resource release and retained cancellation passed. **Cleanup:** R.

## 3. Crew management and repositioning

### C-01 — Crews, twelve profiles and assignment

**Preconditions/start:** B. **Path:** Elf Headquarters.

1. Select each crew, then each member. **Expected:** names/roles/stories update; no clock or stock change. Comet: Juniper, Bramble, Wren. Aurora: Astrid, Finch, Rowan, Moss. Holly: Clover, Pip. Copper: Hazel, Flint, Robin. Clothing, skin tones, hats and glasses distinguish portraits.
2. Compare activity. **Expected:** three crews Available; Holly Express Delivering. Crew workload/history is explicitly shared by the team.
3. Select Comet → Eligible mission **The Bellhaven run** → **Assign crew to mission**. **Expected:** assignment appears; reposition controls are removed while committed.
4. Select **Open assigned mission**. **Expected:** SL-021 is selected with Comet assigned. In Harbor's Available crew list, Comet is absent.

**Domain:** one exclusive reservation; no delivery or movement from assignment alone. **Observed:** all twelve profiles, reservation and linked mission passed. **Cleanup:** R.

### C-02 — Real movement, arrival and specialty effects

**Preconditions/start:** B. **Path:** Headquarters → Copper Bells; destination Ribbon Depot.

1. Read route preview. **Expected:** North Pole → Ribbon Depot, **10 min**, **2/100 exposure**. The specialty saves 2 minutes on roads touching a depot/workshop; the loaded road normally takes 12.
2. Select **Start crew repositioning**. **Expected:** Repositioning status and an empty sleigh; crew unavailable for another assignment.
3. Advance +5m. **Expected:** marker moves along the road, 5 min remain; **Stop repositioning at checkpoint** disabled mid-road.
4. Advance +5m again. **Expected at 18:10:** Copper is Available at Ribbon Depot, movement panel gone, arrival in crew history. Delivered is **920**, solely because Hollywick also arrived; Copper carried no gifts.
5. Select Comet, still at North Pole. **Expected:** same depot destination estimates **11 min**, 2/100 exposure; its specialty saves 1 minute per road.

**Domain:** actual node and availability change on arrival; specialty affects empty repositioning only. **Observed:** 10-minute Copper and 11-minute Comet previews, interpolation, locking and arrival passed. **Cleanup:** R.

### C-03 — Safety hold, stop and replan

**Preconditions/start:** B. **Path:** Control → SL-021 → Compare recovery routes → Approve recovery plan; do not assign.

1. Open Headquarters → Comet; choose reposition destination **Bellhaven**. **Expected:** North Pole → Ribbon Depot → Frostbridge → Bellhaven, **29 min**, **12/100**.
2. Start repositioning; **do not advance time**. Return to SL-021 → Simulate an incident → Roadblock → Introduce incident. **Expected:** North Pole–Ribbon Depot is closed.
3. Advance +5m; open Headquarters. **Expected:** **Safety hold**, Comet remains at North Pole, **29 min remaining after clearance**, stop enabled. Delivered remains 740.
4. Select **Stop repositioning at checkpoint**. Wait for the movement panel to disappear. **Expected:** Comet becomes Available; route controls return. Since re-entering Headquarters restores its default destination, the verified preview is now Ribbon Depot via Wonderworks, **19 min / 0 exposure**, around the closure. The stop appears in crew history.

**Domain:** a blocked road is not entered; stopping clears movement at the checkpoint. **Observed:** hold and stop passed. **Cleanup:** R.

### C-04 — Weather cannot rewrite an occupied road's time

**Preconditions/start:** B. **Path:** Headquarters → Copper → Ribbon Depot → Start repositioning → +5m.

1. At 18:05, open Control → Harbor → Simulate an incident → Blizzard front. **Expected preview:** North Pole–Ribbon Depot **12 → 30 min**, exposure 2 → 2, Harbor margin 49 → 31.
2. Introduce incident, then advance +5m. Open Headquarters → Copper. **Expected at 18:10:** already at Ribbon Depot, Available, no movement panel. The trip still took **10 minutes**, locked before the blizzard.

**Domain:** new road conditions affect future entries, not travel already in progress. **Observed:** arrival at 18:10 passed. **Cleanup:** R.

## 4. Global fleet optimization

### F-01 — Review coherent reservations, staleness and production constraints

**Preconditions/start:** B. **Path:** North Star → Preview fleet plan.

1. Read all three rows. **Expected:** **2 proposed missions / 400 gifts; 3 of 4 crews committed; 0 unresolved**. Bellhaven: Aurora Rangers, ETA **18:32**, exposure **76 → 12**, margin **13**. Hollywick: existing Holly Express commitment, ETA **18:10**, margin **50**. Harbor: Comet, **22-minute production wait**, ETA **18:58**, margin **32**, exposure **3 → 3**.
2. Expand proposed and committed route controls. **Expected:** labels distinguish proposed/committed routes; map shows their actual paths. Each row has Open mission for action.
3. Advance +5m. **Expected:** **Preview out of date**, apply disabled, explanation asks to recalculate.
4. Select **Recalculate fleet plan**, then **Apply coordinated plan**. **Expected:** preview closes; Bell and Harbor have approved routes and distinct reserved crews. Delivered stays **740** at 18:05; neither planned delivery launches automatically.
5. In Control, dispatch Bellhaven; select Harbor. **Expected:** Harbor dispatch disabled for quality-checked stock, with production guidance despite route and crew being ready.
6. Advance four +5m steps to **18:25**. **Expected:** Harbor dispatch becomes enabled; the message says all checks are complete. Dispatch it if desired.

**Domain:** application revalidates the plan, reserves each crew once, and preserves Hollywick's occupied road. Production gating prevents double use of ready stock. **Observed:** all row figures, stale rejection, exclusive reservations and readiness gate passed. Engine/API tests separately verify stale-token rejection at the command boundary. **Cleanup:** R.

## 5. All incident types

For each case below, start independently at **B**, with SL-021 selected in Sleigh Control. Open **Simulate an incident**; keep **Affected mission: SL-021**. Selecting a type is preview only. **Introduce incident** applies it. Inspect the result, then open **North Star → Incident center**, resolve the newly named incident, and return to SL-021. Do not resolve the original **Goblin activity at Frostbridge** unless a case asks you to.

### I-01 — Goblin ambush

**Start/path:** B and incident dialog above. Choose **Goblin ambush**.

1. **Expected preview:** target North Pole → Pinewatch; travel 9 → 9 min; exposure **4 → 72/100**; margin 21 → 21.
2. Introduce it. Inspect that road on the map. **Expected:** 72/100; Bell remains blocked from safe dispatch. North Star's safe alternative remains **32 min / 12 exposure / +13 margin**, because the original Frostbridge incident already set peak exposure to 76.
3. Resolve **Goblin ambush**. **Expected:** North Pole–Pinewatch returns to **4/100**; original Frostbridge exposure 76 remains.

**Domain:** +68 threat on the target road, removed on resolution; no gift/clock change. **Observed:** preview, application, recommendation and resolution passed. **Cleanup:** R.

### I-02 — Blizzard front

**Start/path:** B and incident dialog. Choose **Blizzard front**.

1. **Expected preview:** North Pole → Pinewatch **9 → 23 min**, exposure 4 unchanged, deadline margin **21 → 7**.
2. Introduce it. **Expected:** current Bell route becomes **38 min**; North Star proposes **32 min / 12 exposure / +13 margin**.
3. Resolve **Blizzard front**. **Expected:** target 9 min and original Bell route 24 min restored.

**Domain:** snow penalty +1.5, rounded effective time; future journeys and recommendations use it. **Observed:** passed. **Cleanup:** R.

### I-03 — Roadblock

**Start/path:** B and incident dialog. Choose **Roadblock**.

1. **Expected preview:** North Pole → Pinewatch; **Closed after confirmation**, and no accessible current route after closure.
2. Introduce it. **Expected:** **Road closed on planned route**; comparison shows current route unavailable. North Star prioritizes it as Critical and offers the **32-minute depot alternative**.
3. Resolve **Roadblock reported**. **Expected:** road accessible again, 9 min, 4 exposure; original Frostbridge issue remains.

**Domain:** target road excluded from accessible paths; no delivered gifts change. **Observed:** passed. **Cleanup:** R.

### I-04 — Crew unavailable

**Preconditions/start:** B, then assign Comet to SL-021 without dispatch. **Path:** incident dialog → Crew unavailable.

1. **Expected preview:** Comet affected, eligible crews here **3 → 2** (the mission's own reserved crew counts as eligible before the incident).
2. Introduce it. **Expected:** Comet Unavailable in mission/Headquarters/map inspection; dispatch disabled. North Star says **Assigned crew unavailable**, with 2 alternatives at the checkpoint.
3. Resolve **Crew unavailable**. **Expected:** Comet's reservation remains and its status returns to Assigned; the original unsafe route still needs approval.

**Domain:** crew cannot work while incident is active; resolution restores availability without inventing a second assignment. **Observed:** passed. **Cleanup:** R.

### I-05 — Urgent deadline

**Start/path:** B and incident dialog. Choose **Urgent deadline**.

1. **Expected preview:** **18:45 → 18:20**, buffer **21 → −4 min**.
2. Introduce it. **Expected:** displayed deadline 18:20; North Star marks **Projected arrival after deadline**, current 24 min/76 exposure, 4 min late. The displayed urgent alternative is not a safe on-time promise: the original ambush still prevents dispatch. Resolve the incident to restore the rescue window.
3. Resolve **Urgent delivery deadline**. **Expected:** deadline 18:45 and original 21-minute raw route buffer return.

**Domain:** deadline is tightened by 25 minutes (minimum current clock+5), then previous value restored. **Observed:** passed. **Cleanup:** R.

## 6. Simulation and delivery accounting

### S-01 — Workshop, live clock and exact arrival accounting

**Preconditions/start:** B. **Path:** Overview and simulation controls.

1. Select +5m once. **Expected:**18:05; workshop production advances; delivered still 740. Select it again: 18:10, delivered 920, Holly Express available in Hollywick.
2. Check readiness against its displayed formula and current delivered/production counts; it must be derived from those values. No route preview or crew movement can increase deliveries.
3. Reset. Select **4×**, then Resume; wait for the clock to move, then Pause. Repeat with **10×**, then Pause. **Expected:** selected speed is highlighted, actual units move, and pausing stops future ticks. Exact stopped minute depends on how long you wait.
4. Use B-02 for the exact loaded-sleigh accounting check and C-02 for empty-sleigh accounting.

**Domain:** five-minute steps process every minute; live playback uses the same engine. **Observed:** production, 18:10 arrival, 4×/10× playback, pause and reduced-motion behavior passed. **Cleanup:** R.

## 7. Operations Log and replay

### L-01 — Events, mission history and historical isolation

**Preconditions/start:** finish B-02 in the same page session: 18:35, 1,160 delivered; do not reload yet. **Path:** Operations Log.

1. Set **Filter history by mission: SL-021**, **Event category: Delivery**. **Expected:** Bellhaven completion at 18:32, 240 gifts. Change category to All operations to see approval, assignment and dispatch too.
2. Focus Replay timeline and press **Home** (or drag fully left). **Expected:** **Recorded · read only**, historical delivered **740**, historical map, and disabled live +5m/resume controls. Current scenario remains 1,160.
3. Use Next/Previous replay snapshot. Select an event marker. **Expected:** historical time, map, events and totals follow the chosen snapshot. Use Play replay, then Pause replay; snapshots advance independently of the live world.
4. Select **Return to current**. **Expected:**1,160, current-state label, Bellhaven impact with original 76/proposed 12 exposure. Live controls return.
5. Use View mission on a Bellhaven event. **Expected:** correct mission in Sleigh Control. Crew events offer View crew to Headquarters.

**Domain:** replay/filtering cannot mutate missions or deliveries. **Observed:** filter, timeline, step/play/pause, current return, recorded impact and isolation passed. **Cleanup:** retain for P-01 or R.

## 8. Map interaction and visual quality

### A-01 — Complete art and meaningful unit inspection

**Preconditions/start:** B. **Path:** Control's atlas; repeat viewing in Overview, Headquarters and Operations Log. For North Star expand a recommended route or fleet row.

1. At **100% atlas zoom**, inspect all 11 landmarks: HQ clock palace; Aurora telescope/weather station; Wonderworks connected factory/chimneys; Ribbon warehouse/parcels; Bellhaven bell tower; Hollywick timber village; Gingerbread bakery; Harbor lighthouse/dock; Frostbridge river bridge; Pinewatch lookout; Starlight mountain passage.
2. **Expected:** closed natural coastline with surrounding sea, visible eastern shore, all landmarks and names inside frame; roads/overlays meet their original nodes. Toolbar is one row; legend and inspection panels do not cover art.
3. Select North Pole's people/count marker **3**. **Expected:** three stationed crews, individually selectable; inspect Comet to see 3 members and Available. The three old unexplained triangles are gone.
4. Follow B-02 through assignment and dispatch, inspecting between actions. **Expected:** Comet changes Available → Assigned → Delivering; group falls from 3 to 2 at departure; loaded sleigh tracks SL-021. Copper repositioning uses an empty sleigh; unavailable/held units use warning status. A mixed group opens the individual status list.
5. Select a road, goblin threat, snow marker and landmark. **Expected:** correct road time/exposure, incident or location information. Tab to the targets and press Enter/Space; selected/focused geometry is highlighted. Escape closes inspection. Inspector text remains selectable; artwork text does not become accidentally selected.

**Domain:** inspections change no simulation state. **Observed:** desktop and mobile captures reviewed; count/status synchronization and keyboard interaction passed. **Cleanup:** R.

### A-02 — Bounded camera, layers and mobile layout

**Preconditions/start:** B. **Path:** Sleigh Control atlas.

1. Try dragging background at 100%. **Expected:** complete world stays fitted. Use Zoom in six times to reach 250%; further zoom-in disabled.
2. On desktop, drag zoomed background far in every direction. **Expected:** bounded camera cannot move outside the world. Dragging a landmark selects it rather than dragging the map.
3. Select **Reset map view**. **Expected:**100%, full world, zoom-out disabled. Ordinary mouse wheel scrolls the page and leaves map zoom unchanged. Overview never permits map dragging, including when zoomed.
4. Open **Map layers**; toggle Delivery routes, Goblin threats and Risk visualization. **Expected:** matching artwork hides/shows; road exposure bands use actual data. Restore the original choices.
5. Repeat at 1440×900 and 1920×1080, then 390×844. **Expected:**10: 7 artwork without distortion or horizontal document overflow; all 11 names remain inside the frame. Phone labels are enlarged; zoom or tap inspection for fine details. Swipe vertically on the phone map: the page scrolls, camera stays fitted. Map-specific touch dragging is intentionally disabled.

**Domain:** camera/layers are local display state only. **Observed:** dragging extremes, resize, wheel, touch scroll, reset, layer controls and mobile bounds passed. **Cleanup:** R.

## 9. Navigation and scroll restoration

### N-01 — All workspace pairs, plus rapid history

**Preconditions/start:** B; desktop 1440×900. **Path:** sidebar workspaces.

1. Use each source: North Pole Overview, Sleigh Control, Elf Headquarters, North Star, Operations Log. From its **middle**, select each of the other four workspaces. Repeat from its **bottom**. Return to the source before each trial. This is **40 directed transitions**.
2. **Expected after every change:** the destination begins at the top; no old scroll offset remains. On shorter pages use the midpoint/bottom of their available scroll range. Inside-panel scrolling is separate from document scrolling.
3. In Control select Harbor, switch to Headquarters and immediately use browser Back before the page animation ends. **Expected:** Control at top, Harbor still selected. Scroll down and use Forward: Headquarters at top. Repeat at normal navigation speed.
4. At a scrolled location, change an elf profile, inspect a map entity, change a mission filter, open/close Create mission. **Expected:** these local interactions preserve document scroll. A dialog may scroll internally to its own controls.

**Domain:** workspace changes reset only document scroll; selected mission is retained where appropriate. Local state changes do not reset it. **Observed:**40 transitions, interrupted transitions, Back/Forward and local interactions passed after the regression fix. **Cleanup:** R.

### N-02 — Search, command palette, notifications and keyboard

**Preconditions/start:** B. **Path:** Sleigh Control.

1. Select Attention, In transit, Delivered, All missions. **Expected:** respectively 1 Bellhaven, 1 Hollywick, 2 completed, 5 total mission cards.
2. Search **SL-028**: only Harbor. Search **unmatched**: explanatory empty state. Clear search: cards return.
3. Press **Cmd+K** (Mac) or **Ctrl+K**, type **Harbor**, select **Harbor of little wishes SL-028 · 160 gifts**. **Expected:** correct mission opens. Reopen palette and press Escape: dialog closes with no domain change.
4. Select the bell (**Open operational notifications**). **Expected:** North Star opens with the current Frostbridge incident. After a command, dismiss its toast with Dismiss notification; after an arrival, dismiss its delivery notice.
5. Tab/Shift+Tab through sidebar, dialog, form and map controls; activate with Enter/Space where appropriate. **Expected:** visible focus, named controls, native dialog focus containment, usable close controls.

**Domain:** search/navigation/dismissal do not modify operations. **Observed:** search/filter/empty state, palette, notifications, keyboard and automated WCAG A/AA checks passed. Automated checks do not constitute a full assistive-technology certification. **Cleanup:** R.

## 10. Persistence and reset

### P-01 — Current state survives reload; session replay has a clear limit

**Preconditions/start:** completed B-02/L-01:18: 35, 1,160 delivered. **Path:** Operations Log.

1. Reload the browser. **Expected:** current missions, completion impact, clock 18:35 and delivered 1,160 persist. Playback is paused.
2. Inspect replay. **Expected:** one session snapshot and **Advance the simulation to record a journey**. Earlier replay frames do not persist across page reloads; recorded mission/event history does.
3. Start Reset demo scenario, then **Keep this night**. **Expected:** no change.
4. Reset again and confirm **Reset scenario**. **Expected:** Overview, B exactly: 18:00, 740/1,320, 73%, 3 available crews, 5 missions, original Frostbridge incident and one snapshot. New mission records/reservations from the previous exercise are gone.

**Domain:** current scenario is stored per browser and origin; reset replaces it. Replay holds up to 240 session snapshots; events up to 400. **Observed:** reload, retained delivery record, replay restart and confirmed reset passed. **Cleanup:** remain at B.

## 11. Static and backend-supported hosting

### H-01 — Same browser behavior in both production modes

**Preconditions/start:** owner provides two locally hosted production URLs, one backend-supported, one static; no public deployment is necessary. During verification these were **http://127.0.0.1:4174** (Fastify production) and **http://127.0.0.1:4173** (static files). Temporary verification servers may be stopped after testing. Development remains at **http://127.0.0.1:5173**.

1. Open the backend-supported URL, R, and run B-02, M-01/M-02, C-02, F-01, I-01 through I-05 and P-01.
2. Open the static URL in another tab, R, and repeat the same cases. **Expected:** identical starting figures, routes, approvals, resource constraints, completions and reset behavior. Static hosting needs no operations API.
3. Compare behavior after a browser reload on each origin. **Expected:** each retains its own scenario; the two tabs do not share saves across ports/origins.
4. Ask the owner for the accompanying automated production results. **Expected:** all domain/API and browser checks pass; static rescue/new-mission tests make zero /api requests; backend tests exercise /api/analyze and /api/command. All application runtime requests stay on the application's origin.

**Domain:** both modes use the same deterministic engine; backend requests carry isolated client scenarios. **Observed:** complete browser suites passed in both production modes, including accessibility and mobile checks. **Cleanup:** R in each tab, then close test tabs. Do not publish or deploy as part of acceptance.
