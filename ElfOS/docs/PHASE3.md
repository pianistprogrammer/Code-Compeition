# Phase 3 — Connected operations

Phase 2's visual identity, original SVG world, graph coordinates, curated rescue and two hosting modes are retained. No external services, dependencies or artwork were added. Optional autonomous patrols and scenario presets are deliberately omitted.

## Workflows

**Mission Planner:** Sleigh Control → Create mission. Enter a name, origin, destination, positive integer gift quantity, deadline, routing priority and optional crew. The preview uses the real graph and excludes roads with exposure ≥65. Creation allocates gifts and approves the displayed safe route; dispatch is a separate decision. The original 1,320 gifts are already allocated. Cancel the undispatched Harbor mission to release 160 gifts, then create an exploratory mission. Cancellation is retained in the mission list/log, releases its gift allocation and crew reservation, and never rewrites completed deliveries. An empty-sleigh journey already underway continues safely to its checkpoint.

**Elf Headquarters:** Four crews and twelve named elves, with original SVG portraits and individual roles/stories. Select a crew and member to inspect their current activity, checkpoint, assignment, shared workload, deliveries and event history. Assign an uncommitted crew to a local eligible mission, or reposition it along a safe graph route. A crew in transit cannot be assigned or dispatched elsewhere. On arrival it becomes available, or retains a reservation made by the fleet planner. A held movement can be stopped at its checkpoint, then replanned. Occupied roads must finish first.

**Global Christmas Optimizer:** North Star → Preview fleet plan. Review existing commitments, proposed crew/route allocations, safe approaches, estimated arrival, deadline margin, exposure changes, gift readiness waits, crew utilization and unresolved constraints. Apply coordinated plan approves the proposed routes and reserves crews atomically; remote crews start repositioning. The user dispatches each delivery after crew arrival and production checks. Forecasts are estimates; applying a plan delivers no gifts.

## Shared engine and accounting

shared/schema.ts extends the existing version-1 scenario with optional mission origin, crew movement and event crew ID fields, plus a cancelled mission status. Older valid saved scenarios still load. The same Mission entity participates in metrics, incidents, recommendations, dispatch, movement, completion, persistence and replay. There is no parallel mission model.

Commands are serialized by the existing Zustand transport. Both Fastify and static builds run shared/engine.ts. New commands: create, cancel, reposition, stop-reposition, apply-plan. POST /api/plan previews a fleet plan; POST /api/command validates and applies it. Requests remain isolated, client-owned scenarios with no server session state.

Total unallocated gifts = production quantity − gifts on every non-cancelled mission, including delivered missions. Dispatch separately checks quality-checked stock against completed and in-transit commitments. The fleet planner forecasts production minute by minute while reserving the same ready-stock pool across proposed missions. No command manufactures gifts. Cancellation cannot remove completed or in-transit allocations. Readiness remains 45% production completion + 55% delivered share of current obligations.

The clock advances one minute at a time. Empty and loaded sleighs traverse actual roads; the occupied road's duration is locked until arrival. New closures, high exposure or crew unavailability hold a crew at its next checkpoint. Moving crews are interpolated on the shared map and captured in session replay. Repositioning has no gift cargo and cannot increase delivery totals.

### Specializations

Benefits apply only to empty-sleigh repositioning. Loaded sleighs retain the original delivery times, preserving the guided rescue. Every road takes at least one minute.

| Crew expertise | Actual repositioning effect |
|---|---|
| Rapid response | Subtract 1 minute per road |
| Mountain operations | Halve snow delay, rounding remaining delay up |
| Village deliveries | Subtract 1 minute when entering a village |
| Workshop logistics | Subtract 2 minutes on roads touching a depot or workshop |

Routing, previews and the simulation all use the same benefit calculation. Personal profiles report the crew's shared workload; individual parcel/task ownership is not invented.

## Planning algorithm

The bounded scenario contains at most 30 missions, 20 crews, 50 nodes and 100 roads. Missions are processed by ascending deadline, descending gift quantity, then ID. Occupied roads and existing repositioning commitments stay fixed. For each remaining mission, the planner considers eligible unclaimed crews and up to three safe Dijkstra route candidates. Remote crews receive a safe balanced repositioning approach with their actual specialty-adjusted travel time.

Candidate elapsed time = max(reposition time, production wait) + loaded route time. Candidates outside the deadline are excluded. Among feasible candidates, the score is elapsed minutes + 0.2 × maximum exposure across crew and delivery journeys, with stable deterministic tie-breaks. Each chosen crew is reserved once; already committed crews cannot be borrowed for another mission. The planner does not predict a crew's next job after completing its current one. Unsafe/unreachable/unresourced missions remain explicitly unresolved. This is a greedy heuristic, not a mathematical global optimum.

A canonical dual rolling fingerprint includes all scenario contents and the revision, not merely clock time. Application recalculates the deterministic plan and rejects a changed fingerprint. It applies on a clone and publishes only the fully validated result, so failure has no partial mutations. The fingerprint is a stale-preview guard, not an authentication feature.

## Atlas acceptance

Every shared atlas uses a 1000 × 700 coordinate system and a 10:7 artwork stage. The camera's viewBox is clamped wholly inside that world. Zoom runs from 1× fitted view to 2.5×. Reset returns exactly 0 0 1000 700; aspect preservation keeps the same bounds valid after resize.

Overview panning is always disabled. Elsewhere, mouse dragging works only above 1× and only on noninteractive terrain. Entities cannot start a drag. Wheel input remains ordinary page scrolling. Touch uses vertical page scrolling and native page pinch zoom; deliberate map zoom uses the labelled controls. Touch panning is intentionally disabled.

Only map artwork disables text selection and native dragging. Inspectors remain selectable/copyable. Landmarks have elliptical halos, roads have highlights along their geometry, crews have circular rings, and hazards have warning-zone emphasis. The custom indicators support keyboard focus. Controls, layers, legends and inspectors are in normal flow outside the artwork, leaving Gingerbread Grove unobscured. Panels scroll internally if needed on small screens.

## Limits and release scope

- No autonomous patrol agents or additional scenario presets. Goblin markers represent deterministic incident/road exposure.
- No mission editing after creation; cancel an undispatched mission and recreate it. The 30-mission bound includes cancelled records.
- No automatic dispatch, sequential multi-job scheduling or guaranteed optimum.
- No individual task allocation, team membership editing, login or shared multi-user state.
- Current scenario persists in localStorage; up to 240 replay snapshots are retained only in the current page session. Events are capped at 400. The simulated night ends at midnight.
- Plan estimates assume dispatch as soon as readiness permits and unchanged conditions. Holding/late commitments require intervention.
- Static and backend modes share mechanics; only backend mode demonstrates remote API execution.

See [deployment instructions](DEPLOYMENT.md), [recommended recording](DEMO.md) and the [Phase 3 screenshot gallery](../artifacts/phase3/index.html). All changes are inside ElfOS; original competition documents and Sleigh-Seek remain untouched. No commit, push or public deployment is part of this work.
