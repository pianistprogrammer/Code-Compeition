# Phase 3.1 — Atlas refinement and core stabilization

ElfOS retains all five workspaces, the 11-node/17-road graph, original travel weights, deterministic routing/planning engine, delivery accounting, replay and both hosting modes. Changes are confined to ElfOS. Original competition documents and Sleigh-Seek are untouched. No commit, push or public deployment was performed.

## Defects identified and fixed

| Defect / cause | Final correction |
|---|---|
| Aurora's apparent mushroom was a dome layered above generic buildings | A supported cylindrical observatory with telescope, attached cottage and weather instruments |
| Three North Pole triangles were independently drawn parked crews | Counted people marker with a selectable crew list; no operational information removed |
| Wonderworks layered a factory over generic chalets | One connected factory with chimneys, hall, loading door, toy sign and parcels |
| Repeated terrain geometry and shapes extending beyond the viewBox left a cropped eastern edge | Closed island coastline, ocean border, lake, river, varied mountain groups, conifers/birches and restrained terrain contours |
| Atlas controls consumed two vertical bands | Single compact toolbar (approximately 48px), named controls and native tooltips; wrapping legend below artwork |
| Headquarters used a 1000px map inside a much wider border | Map and containing section now share one responsive 1100px maximum width |
| Navigation retained the previous document scroll | Reset the measured document scrollingElement when the primary workspace changes and when the destination mounts; native history restoration is manual |
| Rapid Back/Forward could cancel an exit animation and reuse a page without mounting it | Workspace-change reset covers that interrupted transition; selected mission remains intact |
| Workshop card stretched to match the tall atlas | Removed flex growth and aligned the overview aside to content height |
| Planner hardcoded Harbor's 160-gift allocation after it could be cancelled/completed | Guidance uses actual undispatched missions and links directly to a releasable allocation; no-stock/no-release state has accurate text |
| Disabled creation gave insufficient explanation | Explicit name, distinct-checkpoint, whole-gift/stock, safe-route, deadline and crew-eligibility reasons; submission also checks current validity |
| Delivering/repositioning crews could be described generically as assigned/unavailable | Shared state-derived crew-status presentation in the atlas, inspectors, Headquarters and mission details |
| Fleet preview called every row's route “proposed” | Controls distinguish proposed, committed and unresolved/current routes |
| Ready dispatch still told users to approve and assign | All-checks-complete departure guidance; production gate remains actionable |
| Roadblock preview displayed a numeric post-closure buffer despite infeasibility | It explicitly states “No accessible route” |
| Phone map labels were excessively small | Increased label sizes; all 11 name bounds verified inside the fitted stage |

No domain/schema/API/algorithm changes were required. The existing 44 domain/API tests remain intact. Existing browser assertions were retained; the old standalone Comet marker locator now opens the counted group and selects Comet.

## Atlas composition

Original SVG artwork uses one consistent angled architectural view, muted evergreen/ochre/snow colors and upper-left lighting. The eleven distinct landmarks are HQ's clock palace, Aurora's observatory, Wonderworks' toy factory, Ribbon's parcel warehouse, Bellhaven's bell tower, Hollywick's timber village, Gingerbread's bakery, Harbor's lighthouse/dock/boat, Frostbridge's river crossing, Pinewatch's braced lookout and Starlight's snowy passage.

Parked crews group by checkpoint. Individual statuses remain inspectable; mixed groups retain their members instead of hiding them. Empty sleighs represent repositioning, loaded sleighs active deliveries. Assigned, available, moving and unavailable/held states derive from the actual scenario. Road hazards and goblin markers remain on their original road geometry. The grouped inspector uses the same stationed-crew criteria as its marker; the separate location inspector can also describe crews at a travel checkpoint.

The camera remains 1000×700 with 10: 7 aspect preservation, 1–2.5× zoom, bounded viewBox, no default-zoom panning and no Overview panning. Wheel/touch retain ordinary page scroll. Layer controls, legend and inspector sit outside artwork. Keyboard focus follows entity geometry; art cannot be accidentally selected or natively dragged, while inspector text is copyable.

## Verification and audit

- **44/44 domain/API tests**: 21 domain, 16 operations, 7 API.
- **27/27 browser tests in each production mode**, including all 22 existing cases and 5 stabilization cases. New coverage includes 40 directed workspace transitions from middle/bottom, local scroll preservation, interrupted Back/Forward, grouped crew status/departure and planner constraints.
- **Independent production browser walkthrough:**78 saved observations, zero page/console errors. This is separate from the existing tests. It exercises the guided rescue, dashboard, route comparison, creation/cancellation, all 12 profiles, assignment conflicts, repositioning/arrival, checkpoint hold/stop, mid-road weather, fleet/staleness/production gate, all 5 incidents, event filtering, replay, persistence, palette, notifications and reset cancellation.
- Bellhaven: 240 gifts at 18:32, 13 minutes early; total 1,160 by 18:35. Dispatch still leaves total 740.
- Created Gingerbread mission: cancel Harbor first, allocate 80, arrive 18:19; total 1,000 by 18:20. No impossible stock prerequisites are prescribed.
- Copper's empty reposition: 10 minutes; Comet's same road: 11. Copper still arrives 18:10 after a mid-road blizzard changes future loaded-road estimates from 12 to 30 minutes.
- Full-stack and static TypeScript/production builds pass. Existing dependency annotation warnings from Zod remain harmless build warnings.
- Chrome axe checks report no tested WCAG A/AA violations. Static workflow checks make zero API requests; backend workflow checks exercise the API. Runtime requests remain on the application origin. Production health responds ready.

See [manual acceptance tests](MANUAL_ACCEPTANCE_TESTS.md) for exact browser steps, starting values, expected state changes, observed results and cleanup. [Raw observations](../artifacts/phase3-1/audit-observations.json) preserve visible UI text and clearly separated corroborating persisted-state values.

## Visual review

All five workspaces were captured and visually inspected at 1440×900, 1920×1080 and 390×844. Full-page and viewport files are supplied for each combination, plus interactions. The [gallery](../artifacts/phase3-1/index.html) links all captures.

- Overview: hero identity preserved; full coast visible; content-sized workshop; readable production and staffing.
- Sleigh Control: all landmarks inside fitted stage; mission checklist and primary dispatch near the top of its scrollable panel; no horizontal page overflow on mobile.
- Headquarters: crew cards/profiles and operation controls align; section border follows atlas width, with no blank internal side gutters.
- North Star: actionable individual analysis and coordinated plan; actual production wait and distinct crew reservations readable at desktop/mobile widths.
- Operations Log: current/historical state is explicit; map, metrics, filters, timeline and event links remain usable.
- Phone atlas: larger labels remain entirely within the stage; native page zoom and atlas controls provide additional detail. No camera drag is bound to touch scrolling.

Baselines in artifacts/before, artifacts/after and artifacts/phase3 are preserved. Reproduce captures with scripts/capture-phase3-1.mjs; use TEST_URL for a local production target. scripts/audit-core.mjs reproduces the independent walkthrough and replaces only the Phase 3.1 observation file.

## Release decision and remaining limits

Ready to commit as a stable **core demo release**. There are no known blocking defects from the tested workflows. No new major features, workspaces, arcade, gamification or autonomous patrols were introduced.

Existing limits remain: client-owned localStorage saves per origin; replay is session-only (240 snapshots), events capped at 400; 30 mission records including cancellations; night ends at midnight. No authentication, shared multi-user state, mission editing after creation or automatic dispatch. Fleet planning is a deterministic heuristic, not a guaranteed optimum or sequential multi-job scheduler. Portraits represent 12 named profiles, but work statistics remain crew-level. Phone labels are enlarged yet detailed map work still benefits from zoom/inspection. Verification used installed Chrome and emulated mobile/touch, not a separate Safari/Firefox or physical-device certification.
