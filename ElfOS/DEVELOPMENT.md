# ElfOS — North Pole Command Center

**Making Christmas happen.** A fictional operations product with a deterministic digital twin and isolated browser scenarios. Original competition documentation remains unchanged.

## Run locally

Use Node 22.12+ (Node 24 recommended). From ElfOS/:

~~~sh
npm ci
npm run dev
~~~

Open http://127.0.0.1:5173. Vite proxies /api to Fastify on port 3001. Both processes stop with Ctrl+C. Verify your installed Node with `node --version`; use Node 24 LTS through your preferred installer or version manager. No workstation-specific executable path, API key, database or environment file is required. Commands assume a macOS/Linux/WSL shell; use WSL for these scripts on Windows.

For Jerry's accepted Phase 3.1 recording workflow, production startup options and exact scenario figures, start with [VIDEO_PRODUCTION_GUIDE.md](docs/VIDEO_PRODUCTION_GUIDE.md). The [Phase 3.2 report](docs/PHASE3-2.md) documents the current core polish, verification and manual acceptance checklist. The [earlier release review](docs/RELEASE_READINESS.md) and its commit manifest describe the Phase 3.1 handoff only. Earlier phase sections and baseline links below remain historical.

## Checks

~~~sh
npm run typecheck
npm test
npm run test:browser
npm run build
~~~

Browser tests need a running application and installed Google Chrome. They use Playwright's chrome channel, without downloading browsers. Set TEST_URL to test another local deployment. Screenshots and accessibility results are written to artifacts/.

### Phase 3.2 core polish

Shared delivery estimates now account for production and crew waiting; unsafe routes cannot be recommended or approved. Incident review, crew states, cargo planning explanations, completion summaries and saved simulation speed are consistent across workspaces. Bellhaven's recording figures and both hosting modes are preserved. See [PHASE3-2.md](docs/PHASE3-2.md) for actual execution results, remaining limits and the local before/after evidence. Generated screenshots and logs remain ignored.

### Earlier verified delivery

- 37 domain tests and 7 API tests passed (44 total).
- All 22 browser tests passed against the production Fastify build: rescue and arrival accounting, persistence and replay isolation, incident recovery and reset, mobile navigation/search, and accessibility.
- The browser suite also passed against the static build with `TEST_ENGINE=local`; the complete rescue made zero API requests. The rescue checks require all runtime requests to stay on the app's origin in both modes.
- Axe reported no WCAG A/AA rule violations in the five main screens and the route, crisis, and command dialogs. This is automated coverage, not a complete accessibility certification.
- Laptop (1440 × 900), desktop (1920 × 1080), and mobile (390 × 844) screenshots were visually reviewed. Every shared atlas starts with the fitted world; route previews highlight the actual paths.
- TypeScript, the full-stack production build, and the static production build passed. Rollup emits harmless annotation warnings from the installed Zod dependency.
- Production health and asset-serving checks passed. Public output contains only the application and fictional assets; original competition documents and repository metadata are not exposed.

To repeat static workflow verification while serving `dist-static/` on port 4173:

~~~sh
TEST_URL=http://127.0.0.1:4173 TEST_ENGINE=local npm run test:browser -- tests/browser/flows.spec.ts
~~~

## Phase 3 additions

See [the Phase 3 architecture and behavior report](docs/PHASE3.md) for the domain model, resource ledger, deterministic fleet planning algorithm, specialty effects and limitations. The [screenshot gallery](artifacts/phase3/index.html) includes desktop, laptop, mobile and interaction captures. Previous Phase 1/2 screenshot baselines are preserved.

- Mission creation and cancellation reuse the existing mission lifecycle, accounting, incidents, recommendations, simulation, persistence and replay.
- Elf Headquarters adds twelve original illustrated identities, shared crew workload/history, assignment and actual graph-based repositioning. Explicit specialty benefits apply to empty sleighs.
- The Global Christmas Optimizer previews a coherent plan with exclusive crew reservations, production waits, route changes, exposure and deadline estimates. Application revalidates a whole-scenario fingerprint and commits on a clone.
- The atlas camera is fitted at 1×, bounded through 2.5×, and cannot expose empty world space. Overview panning is disabled; touch retains page scrolling. Geometry-based selection and keyboard indicators replace rectangular SVG outlines. Inspection remains copyable outside the artwork.
- Dispatch controls are higher in the mission panel. Sidebar staffing and stock summaries derive from live state. Operations Log supports event-category filtering and links crew events to Headquarters.

## Phase 2 additions

The original graph, lifecycle and hosting modes are retained. Original SVG art now supplies the cinematic hero and illustrated terrain. Map layers and inspectors use live entities; North Star has inline visual comparisons. Mission records preserve the first plan, latest approved plan, departure time and visited checkpoints. Arrival records the deadline then in force, so later incident resolution cannot rewrite historical deadline performance. Existing saved scenarios remain valid because these records are optional.

Incident previews execute the existing pure engine on a copy; approval still goes through the configured backend or static engine. Replay extends the existing snapshot store with event markers, snapshot navigation and historical metrics. The optional guided rescue follows real state without automatic reset or dispatch.

See [before/after visual review](docs/VISUAL_REVIEW.md) and the updated [video handoff](docs/DEMO.md).

## Product surfaces

- **Overview:** derived readiness, delivered gifts, active missions, threats, production, crews, activity, and illustrated territory.
- **Sleigh Control:** mission filtering, interactive SVG map, gift allocation, mission creation/cancellation, graph routing, explainable comparisons, crew assignment, and dispatch.
- **Elf Headquarters:** individual profiles, crew records, local assignment and real repositioning with transparent specialization effects.
- **North Star:** coordinated fleet planning and recommendations ranked by blocked access, lateness, exposure, and gift impact. Five incident types change the domain state.
- **Operations Log:** events and read-only session replay.
- **Global controls:** clock, pause/resume, 1×/4×/10×, five-minute steps, reset, and Cmd/Ctrl+K search.

## Architecture

shared/ holds schemas, the starting scenario, and pure domain functions. server/ exposes a stateless REST API. src/features/ holds the five screens; src/components/ holds the original SVG map and shared controls. Zustand coordinates serialized commands and view state. Statistics are derived from domain entities.

React, Vite, TypeScript, Tailwind's Vite pipeline with custom CSS, Motion, Lucide, Zustand, Fastify, Zod, Vitest, and Playwright. Fonts are bundled locally. No database, authentication, external map service, or external AI API. North Star is a deterministic decision-support engine, not a generative AI service.

### REST API

- GET /api/health: health and engine version.
- GET /api/scenario: fresh independent scenario.
- POST /api/analyze: state and missionId → route alternatives and recommendations.
- POST /api/plan: state → deterministic coordinated plan preview and stale-state token.
- POST /api/command: state and command → validated next state, statistics, and insights.

Requests carry their scenario. The server has no mutable session store. Zod validates structure and limits; domain guards validate references, routes, and allocations. Browser localStorage retains the current scenario. This is a client-owned demo, not a trusted multi-user transaction system.

### Operational rules

The scenario starts at **18:00 on fictional Christmas Eve**, ending at midnight. No real date or random numbers affect outcomes. Each tick is one minute. Speeds select ticks per second; five-minute steps process every intermediate tick.

- Road time = ceiling(base minutes × (1 + snow penalty)). Blizzard adds 1.5 to the penalty. Roadblocks remove roads; ambushes add 68 exposure points, capped at 100.
- Dijkstra minimizes minutes for fastest routes, minutes + 0.6 × road exposure for safer routes, and a 0.2 multiplier for balanced routes. Duplicate paths appear once.
- Displayed exposure is the highest road threat score, not a probability. Recommendations account for deadline feasibility and available crews.
- Crews cannot enter a blocked road or a road with exposure ≥65. Occupied roads retain their departure-time duration; crews finish them before responding at the next checkpoint.
- Route and crew changes happen at checkpoints. Available replacement crews must be at the same checkpoint. A crew cannot serve two unfinished missions.
- Dispatch requires approved safe routing, a valid crew, and enough quality-checked gifts. Only arrival increases delivered totals.
- Resolving an incident removes its effect. Resolving a deadline incident restores the previous deadline.
- Readiness is labelled as 45% production completion + 55% delivered share.

### Practical limits

11 nodes, 17 roads, and five curated missions, with up to 30 mission records including cancellations. No autonomous adversary, extra scenario presets, automatic dispatch, sequential multi-job fleet scheduling or real weather. Crews remain at their destination after delivery until explicitly repositioned. Specialties affect empty-sleigh travel only. Cancel and recreate undispatched missions to revise them. Closing the app pauses the world. The latest scenario persists per browser; 240 replay snapshots remain in the current session only. Five-minute steps record endpoints; continuous playback records each minute. Events are capped at 400. All data is fictional.

See [deployment](docs/DEPLOYMENT.md), [brand guidelines](docs/BRAND.md), and [video handoff](docs/DEMO.md).

## Phase 3.1 core stabilization

See [the release and defect report](docs/PHASE3-1.md), [manual acceptance tests](docs/MANUAL_ACCEPTANCE_TESTS.md), and [updated screenshot gallery](artifacts/phase3-1/index.html). The atlas now has a complete island composition, eleven distinct landmarks and counted crew inspection. Workspace scroll resets cover normal and interrupted transitions; local interactions retain scroll. Planner stock/validation, crew status, dispatch guidance and fleet route labels use current state.

Verification: 44 domain/API tests, 27 browser tests in each production mode, and 78 independent browser observations. New captures include all five workspaces at 1440×900, 1920×1080 and 390×844. The shared domain engine, original graph and both hosting modes remain intact.
