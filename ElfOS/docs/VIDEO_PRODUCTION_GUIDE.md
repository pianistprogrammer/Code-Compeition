# ElfOS — Video production guide

**Owner: Jerry · Stable core: accepted Phase 3.1 · Handoff reviewed: 30 November 2026.**

Make a premium Christmas product launch built around a real Bellhaven rescue. Target **2:55**, with the application as the primary subject from 0:08 through 2:49. Capture the real interactions first, then edit to the storyboard. This is a production handoff, not a finished video or a public deployment. The application implementation is frozen for this release.

This document supersedes the older cut suggestions in [DEMO.md](DEMO.md). It is self-contained for recording; [VIDEO_VOICEOVER.md](VIDEO_VOICEOVER.md) supplies narration alone, [VIDEO_AGENT_PROMPT.md](VIDEO_AGENT_PROMPT.md) is the paste-ready production brief, and [RELEASE_READINESS.md](RELEASE_READINESS.md) covers the handoff commit. Paths below are relative to **ElfOS/** unless stated otherwise.

**Phase 3.2 recording note:** the core polish preserves the Bellhaven route, arrival, gift totals and storyboard. Updated footage has clearer conditional arrival estimates and unsafe-reference labels; after recovery, the Overview action becomes **Review delivery plans**. Explicitly select **1×** and keep playback paused before the numeric master take: reset now retains the saved speed preference. See [PHASE3-2.md](PHASE3-2.md) for verification and the review checklist. The original Phase 3.1 handoff above remains the pinned recording baseline until the team publishes the patch.

## 1. Official requirements and presentation priorities

Authority: the preserved [original competition article](../01-the-elves-need-an-elfos.md) and [track README](../README.md). The video must be a **maximum three-minute pitch**, present the idea, explain the concept, demonstrate the final working prototype, and briefly introduce the **actual AI tools and technologies used during development**.

The product deliverables are a visual identity (logo, palette, typography), a main dashboard, at least one functional module, and a working browser prototype with navigation and **at least two meaningful interactions**. Mock data is allowed; a backend, authentication and a database are not mandatory. The rescue demonstrates route approval, crew assignment, dispatch, simulation and replay; the planning montage also demonstrates mission creation and fleet preview.

| Judging category | Weight | What this cut demonstrates |
|---|---:|---|
| Design & User Experience | 30% | Existing identity, clear atlas, readable decision and departure controls |
| Creativity & Innovation | 30% | An operational Christmas story, original world artwork, explainable recovery |
| Prototype Implementation & AI Usage | 30% | Real state changes, resource constraints, simulation, actual ChatGPT/Codex development usage |
| Presentation | 10% | A concise problem → decision → outcome story with evidence |

Submission requires **Prototype URL + Video URL**, emailed by the team to **zsofia.stepanne.kolozsvari@sap.com**. The original deadline wording is **“5PM sharp”**; the supplied article does not establish a calendar deadline or timezone. Confirm those with the organizers; do not infer them from the handoff date. Only the team's last submission counts. The prototype must be publicly accessible without accounts or special permissions; check that the jury can also open the video link in a signed-out browser. Localhost is not a submission URL. No final URLs exist as part of this handoff.

English voiceover/subtitles, 16:9 and 1080p are our production choices, not additional official rules. Do not display the original competition documents, employee details, internal source URLs, terminals with personal paths, credentials, or private team conversations in the video. The organizer address belongs in submission instructions, not the closing card.

## 2. Product story and implemented scope

**ElfOS — North Pole Command Center.** Tagline: **Making Christmas happen.** Hero line: **A little wonder. A world to deliver.**

The Chief Elf, dispatch coordinators, workshop leads and delivery crews need one place to connect gifts, quality checks, people, roads and deadlines. ElfOS turns that fictional Christmas Eve operation into an inspectable, controllable world: see a threat, understand the tradeoff, approve a plan, assign a crew, and track an actual arrival. Its snowy roads, elves, gifts and goblin incidents share the fictional setting of the adjacent Sleigh-Seek competition track. ElfOS is a standalone product; it is not connected to the Sleigh-Seek game or its API.

| Implemented workspace | Recordable capabilities |
|---|---|
| North Pole Overview | Derived readiness and delivery metrics, production, staffing, attention items, illustrated atlas and activity |
| Sleigh Control | Mission filters/search, interactive territory, route comparison/approval, crew assignment, dispatch, creation/cancellation, delivery impact |
| Elf Headquarters | Twelve original named profiles in four crews, crew workload/history, eligible assignments, graph-based empty-sleigh repositioning and explicit specialties |
| North Star | Ranked recommendations, visual route analysis, incident center and deterministic Global Christmas Optimizer preview/application |
| Operations Log | Filterable events, mission links and read-only historical replay with a return to the current world |

Global controls include pause/resume, 1×/4×/10× simulation, five-minute steps, reset, and Cmd/Ctrl+K search. Maps have layers, inspection, bounded zoom and desktop panning when zoomed; ordinary wheel/touch scroll remains page scrolling.

Differentiators to show: a cohesive original Christmas identity; geographical routes rather than decorative lines; explainable time/exposure tradeoffs; real crew and stock constraints; gift accounting that changes only on arrival; recorded delivery impact and replay; and the same deterministic domain logic in backend-supported and static builds.

**Outside this release:** Elf Lounge, Gift Grabber, Tree of Wishes, achievements, arcade/gamification, autonomous goblin agents, live weather, a live LLM chatbot, automatic dispatch and a mathematically optimal global schedule. Do not show mockups or voiceover that imply any of these exists.

## 3. Creative direction and recording standard

Use evergreen, ivory and muted gold, warm workshop windows against polar blue, quiet snow and an emotional promise kept. The tone is an elegant illustrated Christmas world with real operational substance. Let music and camera framing provide cinema; let the actual application provide proof. Avoid generic slides, exaggerated alarms and constant cursor movement.

Record a **1920 × 1080 application viewport**, browser zoom **100%**, ideally Chrome in English, at 30 fps or a consistent higher capture rate. Use full-screen browser/app capture to exclude personal chrome, bookmarks and notifications. A 1440 × 900 reference capture is useful for inspection but must not be stretched to 16:9. At 1080p, long pages and the mission panel still scroll: capture deliberate scrolls or cut between stationary views, rather than shrinking the UI. The atlas itself preserves its 10:7 aspect ratio; never stretch it to fill the video.

Keep the atlas at its fitted **100% map zoom** for establishing shots. Use a restrained editorial crop for detail, or the map's actual Zoom in and Reset map view controls when demonstrating inspection. An editor zoom is distinct from a live map action. Capture at native resolution or higher if substantial cropping is needed. Keep captions clear of the mission panel, clock and bottom delivery notice; dismiss notifications or wait for them to clear before clean holds. Park the cursor after each action. Capture 2–3 seconds of handles before and after each useful shot.

Record long takes at normal speed; the storyboard is an edit, not a demand to execute all clicks within each slot. Use straight cuts for actions, short dissolves for atmosphere, and an explicit **Separate planning scenarios** caption between independently reset takes. Never splice a reset fleet preview into the Bellhaven rescue as if the clock and crew reservations were continuous.

Use an original or appropriately licensed warm orchestral/celesta track. Keep narration clearly above music, with restrained bells and interface accents; avoid lyrics. Optional delivery or goblin footage is an illustration, never evidence of application behavior. The suggested cut spends at most about 14 seconds on generated opening/closing imagery; additional optional clips must replace existing shot time, not extend the film or displace the working demo.

## 4. Timed storyboard — 2:55

**175 seconds total; five seconds below the official ceiling.** Narration: **305 written words / 318 pronunciation-adjusted spoken words**. Scene-average spoken rates range from 90 to 135 words per minute. Timing and counts are calculated; no audio has been generated or timed. Record each voiceover scene, then verify actual pacing and encoded duration. Leave pauses for the viewer to read important numbers.

### Scene 1 · 0:00–0:12 · 12 seconds — A promise worth keeping

- **Visual content:** 0:00–0:04: optional North Pole aerial. 0:04–0:08: illuminated workshop. 0:08–0:12: match the warm workshop windows to the real Overview hero. If generated footage is unavailable, use a slow crop of the original HeroArt screenshot.
- **Application screen:** North Pole Overview, reset baseline; leave the simulation paused at 18:00.
- **Mouse and simulation actions:** Keep the pointer parked in an empty margin. No simulation commands.
- **Camera/crop:** Slow cinematic push toward the workshop; dissolve into a full, undistorted application viewport.
- **On-screen caption:** Every wish needs a way home.
- **Transition, music and sound:** Begin with wind and one distant bell. Introduce warm strings and soft celesta; dissolve on the window light.

**Voiceover (23 spoken words):**

> Christmas Eve. Every glowing window holds a wish. But behind the wonder, snowy roads, tight deadlines, and goblin threats put deliveries at risk.

### Scene 2 · 0:12–0:30 · 18 seconds — Meet the command center

- **Visual content:** Show the live wordmark and hero, then the readiness and delivered metrics, workshop production, and atlas. Keep 73% readiness and 740 / 1,320 readable.
- **Application screen:** North Pole Overview; recording workflow A, steps 1–2.
- **Mouse and simulation actions:** Move deliberately from the metric strip toward the atlas; scroll once to the workshop and territory. Clock stays at 18:00.
- **Camera/crop:** Full viewport first, then an editorial crop of the metrics. Return wide before navigation; do not shrink the entire page to fit.
- **On-screen caption:** ElfOS · North Pole Command Center / 73% ready · 740 gifts delivered
- **Transition, music and sound:** Celesta gains a gentle rhythmic pulse. Clean straight cuts between the hero, metrics and atlas.

**Voiceover (34 spoken words):**

> Meet ElfOS, the North Pole Command Center. One shared picture of the night: gifts, crews, roads, and promises still to keep. Built for the Chief Elf and the teams making Christmas happen.

### Scene 3 · 0:30–0:48 · 18 seconds — Bellhaven needs a new approach

- **Visual content:** Open The Bellhaven run, show SL-021 and the 18:45 deadline. Select the Pinewatch–Frostbridge threat and read the real inspection panel. Close the panel.
- **Application screen:** Overview → Review recovery plan → Sleigh Control; workflow A, step 3.
- **Mouse and simulation actions:** Click Review recovery plan. Click the goblin marker named Inspect threat on Pinewatch — Frostbridge. Close map inspection. No clock advancement.
- **Camera/crop:** Hold the whole atlas to establish geography; crop into the selected road and inspector, then the departure checklist. Keep the threat score visible.
- **On-screen caption:** Bellhaven · 240 gifts · Deadline 18:45 / Original exposure: 76/100
- **Transition, music and sound:** Reduce bells; add a restrained low pulse. Cut on the click that selects the threat. Avoid combat sounds or invented destruction.

**Voiceover (32 spoken words):**

> Bellhaven is waiting for two hundred and forty gifts. The original route crosses a goblin threat near Frostbridge. Departure is blocked until we approve a safe route and assign an available crew.

### Scene 4 · 0:48–1:15 · 27 seconds — Understand the tradeoff

- **Visual content:** 0:48–0:58: North Star, Bellhaven inline recommendation and its route. 0:58–1:15: return to Control, compare the original and proposed physical paths, travel times and deadline margin.
- **Application screen:** North Star → Preview recommended route on SL-021 → Review The Bellhaven run → Compare recovery routes; workflow A, steps 4–5.
- **Mouse and simulation actions:** Expand the Bellhaven preview only. Do not approve in North Star. Open the comparison in Control and leave it open for the next scene. Clock remains 18:00.
- **Camera/crop:** Crop the inline analysis, then show the comparison dialog at readable scale. Slowly move from 24 → 32 min to 76 → 12 exposure and +13 min margin.
- **On-screen caption:** 24 → 32 minutes · 76 → 12 peak exposure · 13-minute margin / Exposure is a road threat score, not a probability.
- **Transition, music and sound:** Resolve the low pulse into brighter strings when the depot path appears. Use a short route-line match cut; no fabricated animated UI.

**Voiceover (46 spoken words):**

> North Star turns road conditions into an explainable recommendation. Through Ribbon Depot, the journey takes eight minutes longer, while peak exposure falls from seventy-six to twelve. The estimated arrival still leaves thirteen minutes before the deadline. We can inspect both routes before making the call.

### Scene 5 · 1:15–1:40 · 25 seconds — Make the decision

- **Visual content:** By 1:30: safe route approved, Comet assigned, all three checks complete; click Dispatch mission. Finish on Overview with 740 still delivered.
- **Application screen:** Sleigh Control, then North Pole Overview; workflow A, steps 6–7.
- **Mouse and simulation actions:** Approve recovery plan → Available crew: Comet Crew → Assign → Dispatch mission → North Pole Overview. Scroll inside the mission panel if needed. Keep time paused at 18:00.
- **Camera/crop:** Hold approval click, crew selector and dispatch click long enough to read. Use two clean cuts to omit scrolling. Finish on the unchanged delivered metric.
- **On-screen caption:** Approve → Assign → Dispatch / Departure ≠ delivery
- **Transition, music and sound:** A soft confirmation tone at approval and a gentle sleigh-bell accent at dispatch. Let the score build without implying delivery already happened.

**Voiceover (43 spoken words):**

> Approve the recovery plan. Assign Comet Crew. The departure checks now confirm a safe route, an available crew, and quality-checked gifts. Dispatch begins the journey along the actual road network. The delivered total stays unchanged, because setting off is only the beginning.

### Scene 6 · 1:40–2:00 · 20 seconds — A promise delivered

- **Visual content:** 1:40–1:46: visibly advance the simulation through the route; 1:46–1:54: Bellhaven delivery impact; 1:54–2:00: Operations Log, historical 740 and Return to current 1,160.
- **Application screen:** Overview → Sleigh Control, SL-021 → Operations Log; workflow A, steps 8–10.
- **Mouse and simulation actions:** From 18:00, click +5m twice (18:10, 920), then five more times (18:35, 1,160). Open Bellhaven impact. Filter history by SL-021; focus Replay timeline and press Home; click Return to current. Do not reload.
- **Camera/crop:** Capture the full actions at normal speed; edit out waits. Use the on-screen Simulation advanced caption across time cuts. Crop impact fields and replay caption; do not animate invented counters.
- **On-screen caption:** Simulation advanced / Bellhaven: 240 gifts · 18:32 · 13 min early / Network: 740 + 180 Hollywick + 240 Bellhaven = 1,160
- **Transition, music and sound:** Warm musical lift at the confirmed arrival. A quiet bell, then restrained sound under the replay. No audio clash with narration.

**Voiceover (38 spoken words):**

> Bellhaven receives every gift at eighteen thirty-two, thirteen minutes early. Across the network, delivered gifts reach eleven hundred and sixty. The impact record preserves the outcome, and replay lets us revisit the decisions that brought us here.

### Scene 7 · 2:00–2:25 · 25 seconds — The whole operation

- **Visual content:** 2:00–2:07: Comet and Juniper profile, then Copper’s ten-minute reposition preview. 2:07–2:16: cancelled Harbor allocation, valid Gingerbread planner, then Create mission. 2:16–2:25: default fleet preview, including Harbor’s production wait.
- **Application screen:** Three independent reset takes: Elf Headquarters (B), Sleigh Control mission creation (C), North Star fleet preview (D).
- **Mouse and simulation actions:** Follow B for profiles and reposition preview; C for cancel → create 80-gift mission; D for Preview fleet plan. Keep each selected shot at 18:00. Do not apply the fleet plan. Clearly separate the takes.
- **Camera/crop:** Three readable inserts, with one cropped detail per insert. Capture setup offscreen, then retain the actual cancellation/create clicks. Avoid a rapid tour of every profile.
- **On-screen caption:** Separate planning scenarios / Copper Bells: 10-minute reposition / Release 160 → allocate 80 / Fleet preview: 2 proposed missions · 400 gifts
- **Transition, music and sound:** Light rhythmic montage with soft cuts on music beats. Use a brief ivory title wipe between reset scenarios so continuity is explicit.

**Voiceover (42 spoken words):**

> Behind every delivery is a crew with a story. Headquarters brings their availability and specialist skills into view. Release an unused allocation to plan a new mission. Then preview a coordinated fleet plan that respects crew commitments, production readiness, and delivery deadlines.

### Scene 8 · 2:25–2:45 · 20 seconds — Real engineering, AI-assisted development

- **Visual content:** Keep the real atlas/replay visible beneath two restrained title overlays. First show the implementation stack; then actual AI tools and verified test counts. Do not show editor tabs, private prompts or original competition documents.
- **Application screen:** Use footage already captured from Control, Operations Log and the Overview hero. No new simulation actions.
- **Mouse and simulation actions:** Pointer parked; no live interaction required in this editorial segment.
- **Camera/crop:** Slow crop on the real application; readable title overlay occupying at most a third of the image. No terminal wall or fake architecture dashboard.
- **On-screen caption:** React · TypeScript · Fastify · Zod / Shared engine · Dijkstra routing · Deterministic fleet planning / 44 domain/API tests · 27 browser tests per hosting mode / Development: ChatGPT + Codex
- **Transition, music and sound:** Simplify the arrangement under technical names; crossfade back toward the closing theme.

**Voiceover (45 spoken words):**

> React and TypeScript power the interface. Fastify and Zod support the backend. A shared deterministic engine drives routing and simulation, with session replay and automated tests. We used ChatGPT and Codex to help design, build, test, and refine ElfOS.

### Scene 9 · 2:45–2:55 · 10 seconds — Making Christmas happen

- **Visual content:** 2:45–2:49: real successful delivery impact or Overview hero. 2:49–2:55: exact repository wordmark and tagline over a quiet North Pole closing shot or solid evergreen.
- **Application screen:** Previously captured application image, then editorial brand card using public/brand/wordmark.svg.
- **Mouse and simulation actions:** No pointer or simulation actions on the brand card.
- **Camera/crop:** Gentle pull back; overlay the original SVG at its correct proportions. Hold the final card at least three seconds; fade out completely by 2:55.
- **On-screen caption:** ElfOS — North Pole Command Center / Making Christmas happen.
- **Transition, music and sound:** Resolve the melody with one warm bell. Music and picture end together at 2:55; no trailing credits beyond the time budget.

**Voiceover (15 spoken words):**

> From a thousand moving parts to one promise kept. ElfOS. Making Christmas happen.

## 5. Portable setup

Use **Node.js 24 LTS**, or another supported version meeting the package minimum **22.12+**, with npm. Verify with the commands below. Install Node through your normal installer/version manager; no particular Homebrew location is required. Commands use a macOS/Linux/WSL shell; use WSL for these commands on Windows because package scripts include POSIX environment assignments. No API key, database or environment file is required. Initial dependency installation needs registry access.

After checking out the team-provided stable branch, open a terminal in the repository root:

~~~sh
cd ElfOS
node --version
npm --version
npm ci
~~~

Choose one mode and use its exact URL throughout the take. Browser saves are isolated by origin/port; switching URLs does not carry the scenario or replay across.

### Recommended capture mode: static production

~~~sh
npm run build:static
npx vite preview --outDir dist-static --host 127.0.0.1 --port 4173 --strictPort
~~~

Open **http://127.0.0.1:4173**. Vite is installed by npm ci; the preview serves the built files locally. This runs the shared engine in the browser, with zero operations API requests. Do not open index.html directly from the filesystem. The preview command and filming sequence were verified locally.

### Backend-supported production

~~~sh
npm run build
HOST=127.0.0.1 PORT=4174 npm start
~~~

Open **http://127.0.0.1:4174**. Fastify serves dist/client and the API from one origin; the health route is **http://127.0.0.1:4174/api/health**. This mode demonstrates actual backend command validation. The same filming sequence was verified here.

### Development option

~~~sh
npm run dev
~~~

Open **http://127.0.0.1:5173**. Vite proxies API calls to Fastify on port 3001. Keep those ports free; stop your own server with Ctrl+C when finished. Do not terminate another teammate's process to free a port. Prefer one production mode for clean capture and consistent origins.

Optional release checks, from ElfOS/:

~~~sh
npm test
npm run build
npm run build:static
~~~

For browser checks, install Google Chrome, leave the chosen server running, and use a second terminal:

~~~sh
TEST_URL=http://127.0.0.1:4174 npm run test:browser
~~~

Or, for static:

~~~sh
TEST_URL=http://127.0.0.1:4173 TEST_ENGINE=local npm run test:browser
~~~

Tests can regenerate local screenshots/reports. Keep them outside the handoff commit unless intentionally reviewed. Docker is supplied but has not been run for this handoff. For eventual public hosting, follow [DEPLOYMENT.md](DEPLOYMENT.md): publish only dist-static at the origin root, or serve dist/client through the backend. Neither repository root nor original competition documents are a hosting artifact. Public deployment and email submission are separate team actions.

## 6. Reproducible recording workflows

### Reset and baseline

Use a fresh recording browser profile if you want to preserve someone else's exercise. Select **Reset demo scenario → Reset scenario**. Wait for North Pole Overview. This resets the operation and session replay and leaves simulation paused at 18:00. On narrow screens, first open navigation. Do not introduce/resolve extra incidents or use live playback in the numeric master take.

| Item | Reset value |
|---|---|
| Fictional clock | Christmas Eve, 18:00 NST; 6h 00m remaining |
| Readiness | 73% |
| Delivered / active obligations | 740 / 1,320 gifts |
| Workshop | 1,240 checked / 1,320 total, 94% rounded |
| Unallocated stock | 0 gifts; all production already has destinations |
| People | 4 crews, 12 elves, 3 crews available; Holly Express delivering |
| Bellhaven SL-021 | 240 gifts, planned, no crew, deadline 18:45 |
| Hollywick SL-024 | 180 gifts, already in transit, deadline 19:00 |
| Harbor SL-028 | 160 gifts, planned, no crew, deadline 19:30 |
| Previously completed | 320 + 420 = 740 gifts |

Readiness combines 45% production completion and 55% delivered share. Allocation and quality-checked stock are different constraints: waiting produces ready gifts but does not free an allocation.

### A. Main Bellhaven rescue — one continuous scenario

1. Reset using the procedure above. Keep **1× selected and playback paused**. Capture the logo, hero, readiness, 740 delivered, workshop and whole atlas.
2. Return to the Overview recovery card if you scrolled. Record a clean hold before starting the interaction.
3. Click **Review recovery plan**. Sleigh Control opens **The Bellhaven run, SL-021**. The original planned path is **North Pole → Pinewatch → Frostbridge → Bellhaven**, **24 minutes**, **76/100 peak exposure**, **21-minute raw deadline margin**. Click the goblin marker on Pinewatch–Frostbridge (accessible name **Inspect threat on Pinewatch — Frostbridge**). Read the inspection; click **Close map inspection**. The threat exists at reset; do not add another incident.
4. Navigate to **North Star**. Scroll to the Bellhaven recommendation under **Your next best moves**, then expand **Preview recommended route**. Capture the explanation and real route. **Leave Approve this recommendation untouched** for this cut: early approval would replace the original path before the subsequent comparison shot.
5. In that recommendation, click **Review The Bellhaven run**. In Control, click **Compare recovery routes**. The safer proposed path is **North Pole → Ribbon Depot → Frostbridge → Bellhaven**, **32 minutes**, **12/100 exposure**, **13-minute margin**. Current 24/76 and proposed 32/12 must both be visible. This is a preview; gifts and clock are unchanged.
6. Click **Approve recovery plan**. In **Available crew**, choose **Comet Crew**, then click **Assign**. If necessary scroll inside the right-hand mission panel. The three checks now read **Safe route approved**, **Available crew assigned**, **Gifts quality checked**. Click **Dispatch mission**. It becomes **Mission underway**.
7. Return to **North Pole Overview**. Delivered is still **740** at **18:00**. Approval, reservation and departure do not add deliveries.
8. Use **+5m** (accessible name **Advance simulation 5 minutes**) exactly **seven times**, waiting for each command to finish. After two clicks: **18:10**, **920 delivered** as Hollywick adds 180. After five more: **18:35**, **1,160 delivered** as Bellhaven has added 240. The engine processes every intermediate minute, so Bellhaven's actual arrival is **18:32**, not 18:35. Record the real step changes; label compressed time in the edit.
9. Navigate to **Sleigh Control → SL-021**. The **Delivery confirmed** impact panel shows **240 gifts**, **Comet Crew**, **18:32 arrival**, **13 min early**, **32 min actual elapsed journey**, recorded exposure **76 → 12**, and planning estimate **24 → 32 min**. Dismiss any arrival/command notice obstructing the shot. The exposure comparison is between recorded plans, not a measurement of gifts lost or a probability.
10. Without reloading, open **Operations Log**. Set **Filter history by mission: SL-021**. Optionally choose **Event category: Delivery** to isolate the 18:32 arrival, then return to **All operations**. Focus **Replay timeline** and press **Home**, or drag it fully left. The historical caption reads **740 gifts delivered**, with live clock controls disabled. Click **Return to current**; it reads **1160** again. Filtering and replay never mutate the current operation.

**Optional moving-sleigh insert:** capture a separate reset rescue through dispatch, select **4×** or **10×**, click **Resume simulation**, then **Pause simulation**. One tick is one simulated minute; selected speed is ticks per second. Stop before the deadline if demonstrating the journey. Timing depends on when you pause, so use the paused seven-step take for exact totals and impact continuity. Do not combine uncontrolled live playback with the seven-step recipe and expect the same end clock. Replay is capped at 240 snapshots; five-minute stepping stores endpoints, continuous playback stores minute ticks. Reload retains the live scenario but clears the session replay.

### B. Headquarters and specialist repositioning — separate reset

1. Reset at 18:00 → **Elf Headquarters**. Select **Comet Crew**, then **Juniper** in the member list. Capture the profile and real crew status/history; individual operational statistics are crew-level.
2. In crew operations, select **Reposition destination: Ribbon Depot**. Comet's empty-sleigh preview is **11 min**, **2/100 exposure**; its rapid-response specialty saves one minute on each road.
3. Select **Copper Bells**, keep **Ribbon Depot** as destination. Preview is **10 min**, **2/100 exposure**: its workshop-logistics specialty saves two minutes on roads touching a depot/workshop. This is the recommended short montage shot.
4. For optional completion footage, click **Start crew repositioning**, then +5m twice. Copper reaches **Ribbon Depot at 18:10**. It carries no gifts; any network increase at that time comes from Hollywick. Use the 18:00 preview shot in the storyboard; keep this arrival in a separately labelled insert if used.

Specialties affect empty-sleigh repositioning only. Loaded Bellhaven still takes 32 minutes with Comet; do not claim a specialty shortens that delivery.

### C. Create a mission with real stock — separate reset

1. Reset → **Sleigh Control → + Create mission**. Show **0 gifts available to allocate** if explaining the constraint. Creation cannot succeed yet; waiting for production does not release reserved gifts.
2. Click **Review Harbor of little wishes · 160 gifts**. Click **Cancel undispatched mission · release 160 gifts**, then **Cancel mission & release gifts**. Delivered remains 740; Harbor's cancelled record remains in the log. This intentionally changes the separate scenario's obligations.
3. Open **+ Create mission**. Available is now **160**. Set the exact form:

| Field | Value |
|---|---|
| Mission name | Gingerbread evening express |
| Origin checkpoint | North Pole |
| Destination | Gingerbread Grove |
| Gift allocation | 80 |
| Deadline · North Pole time | 19:30 |
| Routing priority | Balanced |
| Optional crew | Comet Crew |

4. Preview must show **North Pole → Wonderworks → Gingerbread Grove**, **19 min**, **0/100 exposure**, **71 min deadline margin**. Click **Create mission**. A fresh reset yields **SL-N2**; use the mission name if the take was not freshly reset. Comet is reserved, safe routing is approved, and departure checks pass. **80 gifts remain unallocated; active obligations are 1,240**. Creation does not create physical stock or count a delivery.
5. The storyboard can stop at creation. For an optional proof take, click **Dispatch mission**, then +5m **four times**. The new mission arrives **18:19**, **71 min early**. At 18:20 total delivered is **1,000 = 740 + 180 Hollywick + 80 Gingerbread**. This total belongs only to this separate take; Bellhaven was not dispatched here.

### D. Default fleet preview — separate reset

1. Reset → **North Star → Preview fleet plan**. Keep time paused at **18:00**. Do not apply the plan for the video.
2. Capture **2 mission plans / 400 gifts**, **3 / 4 crews committed**, **0 unresolved constraints**. There are three rows because Hollywick is already a commitment:

| Row | Status / crew | Arrival estimate | Margin | Peak exposure / constraint |
|---|---|---|---|---|
| SL-021 Bellhaven | Proposed / Aurora Rangers | 18:32 | 13 min | 76 → 12 |
| SL-024 Hollywick | Existing commitment / Holly Express | 18:10 | 50 min | 0 → 0; occupied road retained |
| SL-028 Harbor | Proposed / Comet Crew | 18:58 | 32 min | 3 → 3; **22-minute production wait** |

3. Optionally expand **Inspect proposed route** within Bellhaven or Harbor, or **Inspect committed route** for Hollywick. Keep the row context visible. Capture the production wait as evidence of resource-aware planning.
4. The preview is an estimate. **Apply coordinated plan** would approve routes, reserve distinct crews and start necessary empty repositioning; deliveries still require manual dispatch after arrival/quality checks. Changing the world makes a preview stale and requires recalculation. After the main rescue the preview is different, so do not present these baseline figures as its continuation.

### Verification provenance

On 30 November 2026, the handoff walkthrough used Playwright with installed Chrome at **1920 × 1080**, fresh isolated browser contexts, and both locally served production outputs. It exercised the exact preview-only North Star → original-vs-proposed Control comparison → approve/Comet/dispatch sequence, the 18:10 and 18:35 totals, impact and replay, plus separately reset crew repositioning, stock release/creation/arrival and default fleet preview. Both passed with **zero page/console errors**; static recorded **zero API requests**, backend **22 API requests**. The portable Vite preview command above was exercised. Details are preserved in [VIDEO_WORKFLOW_VERIFICATION.md](VIDEO_WORKFLOW_VERIFICATION.md); temporary browser observations remain local in .cache.

The accepted Phase 3.1 evidence separately reports **44 domain/API tests**, **27 browser tests in each production mode**, both TypeScript-backed builds, **78 independent observations**, and visual review of all five screens at desktop, laptop and mobile sizes. See [PHASE3-1.md](PHASE3-1.md), [manual acceptance](MANUAL_ACCEPTANCE_TESTS.md), and [verification.json](../artifacts/phase3-1/verification.json). Those complete suites were not rerun merely for documentation changes. Chrome/emulated mobile results are not a physical-device or all-browser certification.

## 7. Optional cinematic generation prompts

These are ready-to-use creative prompts, not assets already generated. Generate only what the available tool can actually produce. Use the same reference frame/seed when supported. All prompts share this style block; prepend it to each shot:

> Original storybook North Pole with premium cinematic craft: carved timber, brushed brass, wool and matte painted surfaces; evergreen #14372D, ivory #F5F0E4, muted gold #DBB878, polar blue #071E2B. Warm amber windows, soft moonlight, restrained aurora and fine snow. Original fictional characters with consistent proportions and costumes; no recognizable franchise character designs, corporate logos, watermarks, text, charts or application interfaces. Elegant, believable motion; no frantic action, horror or glossy plastic. 16:9, compose for 1920 × 1080, consistent 30 fps if supported. Leave negative space for editorial titles. Cinematic footage illustrates the fictional world and does not depict software functionality.

| Clip | Duration | Paste after the shared block |
|---|---:|---|
| North Pole aerial introduction | 4 sec | Slow aerial descent over a small island settlement of snowy conifers, connected timber workshops and warm windows. A distant clock palace anchors the scene. Subtle green aurora, blue hour, warm light reflecting on snow. End facing the brightest workshop window for a match cut into the real product hero. |
| Santa's illuminated workshop | 4 sec | Slow forward dolly toward a handcrafted toy workshop with connected roofs, brass clock, two chimneys and an illuminated loading door. Wrapped parcels in ivory paper and evergreen ribbon, warm dust motes inside, snow drifting outside. Suggest Santa's workshop through architecture and activity; do not copy a film set or show a recognizable branded Santa character. |
| Elves preparing deliveries | 3–4 sec | Original adult-like fictional elves in evergreen wool coats and modest gold trim carefully check parcels and load a wooden sleigh. Consistent faces and costumes across shots, calm teamwork, warm practical lanterns. Gentle lateral camera move across hands, ribbons and a satisfied glance. No floating labels, UI, readable paperwork or invented operational figures. |
| Goblin threat on a snowy road | 2–3 sec | Two small original forest goblins with angular knitted hoods cautiously peer from snowy pines beside a timber bridge. Nonviolent, playful tension, no attack or stolen gifts. Slow sideways reveal, cool moonlight, one faint amber lantern. The road stays geographically generic; do not imply this is a live ElfOS simulation rendering. |
| Successful Christmas delivery | 3–4 sec | An original evergreen-clad elf places an ivory-wrapped parcel with a gold ribbon at a warmly illuminated cottage door, with a small bell tower softly out of focus beyond. Slow close dolly, warm/cool light contrast, visible breath, gentle snowfall and a quiet moment of relief. No invented numerical results or recipient personal details. |
| Closing North Pole scene | 4 sec | Wide calm North Pole at the end of a busy night: glowing workshop windows, soft aurora, a few distant sleigh silhouettes and a clear central area for a brand overlay. Very slow pull back, stable horizon, warm amber light, evergreen and ivory palette. Finish with a near-still composition that can hold. |
| ElfOS logo reveal background | 4–6 sec | Abstract restrained gold starlight gathering above a dark evergreen field, soft drifting snow, one subtle upward trail suggesting guidance. Slow centered camera, premium matte texture, generous clear space. Do not generate letters, a logo or symbols resembling another brand; deliver a clean background plate for the exact supplied ElfOS SVG wordmark to be composited in the editor. |

For the logo reveal, import **public/brand/wordmark.svg** as the exact graphic, preserve aspect ratio and half-mark-width clear space, then add the tagline in Manrope or Fraunces. If a tool needs raster input, rasterize the actual SVG at sufficient resolution instead of regenerating lettering. If cinematic generation is unavailable, use the existing hero/atlas screenshots with slow editorial crops; this is a complete fallback, not a reason to fake generated output. Retain tool provenance and applicable asset/music license records with production materials.

## 8. Branding and reusable assets — verified paths

| Asset | Repository path / use |
|---|---|
| Logo mark and favicon | [public/brand/mark.svg](../public/brand/mark.svg); index.html uses this same mark as favicon |
| Wordmark | [public/brand/wordmark.svg](../public/brand/wordmark.svg); path-based SVG lettering, 250 × 72 intrinsic view, suitable for exact editor overlay |
| Live responsive identity | [src/components/Brand.tsx](../src/components/Brand.tsx); live wordmark and North Star symbol |
| Brand rules | [docs/BRAND.md](BRAND.md) |
| Hero illustration | [src/components/WorldArt.tsx](../src/components/WorldArt.tsx), HeroArt; original polar-night panorama; render through the app or use its screenshot |
| Current terrain and landmarks | [src/components/AtlasArt.tsx](../src/components/AtlasArt.tsx); current AtlasTerrain and Landmark artwork |
| Operational map | [src/components/WorldMap.tsx](../src/components/WorldMap.tsx); graph roads, routes, hazards, camera and inspection; [MapUnits.tsx](../src/components/MapUnits.tsx) supplies units |
| Elf avatars/profiles | [src/features/Headquarters.tsx](../src/features/Headquarters.tsx), Avatar and twelve profile definitions; these are rendered SVG/code, not separate PNG portrait files |
| Styling / motion | [src/styles.css](../src/styles.css), [src/immersive.css](../src/immersive.css), [src/operations.css](../src/operations.css) |
| Font declarations | [src/fonts.css](../src/fonts.css) for Manrope/Fraunces; [src/main.tsx](../src/main.tsx) imports JetBrains Mono |
| Accepted screenshots | [artifacts/phase3-1/index.html](../artifacts/phase3-1/index.html); primary captures plus interaction details |
| Screenshot reproduction | [scripts/capture-phase3-1.mjs](../scripts/capture-phase3-1.mjs); writes generated captures, so use deliberately |
| Icons | lucide-react dependency; node_modules/lucide-react/LICENSE after npm ci |

Font files exist after **npm ci**, relative to ElfOS/. They are dependencies, not files to copy into the commit:

- node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2
- node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2
- node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2
- Licenses: node_modules/@fontsource-variable/manrope/LICENSE, node_modules/@fontsource-variable/fraunces/LICENSE, node_modules/@fontsource/jetbrains-mono/LICENSE.

Use **Manrope** for UI/captions, **Fraunces** for expressive titles, **JetBrains Mono** for mission codes/time. If the editor cannot install WOFF2, obtain the corresponding licensed desktop font or render text in a browser; do not rename WOFF2 to TTF. Preserve font/icon licenses when redistributing individual assets.

Core colors: Polar Night **#091B17**, Evergreen **#14372D**, Pine **#215B48**, Gold **#DBB878**, Ivory **#F5F0E4**, Paper **#F5F4ED**, Alert **#AC4545**. World accents: sky **#071E2B**, river **#163B51**, snow **#EEF5EA**, windows **#FFD98C**. Use red for actual threats; gold for guidance. Keep the exact brand proportions and readable contrast.

Within artifacts/phase3-1/, the exact primary filename pattern is **desktop-, laptop-, mobile-** plus **overview, control, headquarters, intelligence, history**, ending in **.png** (full page) or **-viewport.png** (viewport): 30 captures. For a 16:9 base choose **desktop-overview-viewport.png** and the corresponding desktop viewport files. Full-page PNGs are scroll references, not a single 16:9 video frame. Reusable details include **map-threat-selection.png**, **fleet-plan.png**, **mission-planner.png**, **delivery-impact.png**, **crew-arrival.png**, **replay-outcome.png** and **map-inspection.png**. Screenshots show real application states but are stills; recapture the specified workflow for interaction proof.

The release manifest retains the latest gallery's 41 referenced PNGs, index and two JSON evidence files. Older before/after/Phase 3 baseline folders remain local archives and are excluded from the lean handoff; historical links pointing to those archives will not resolve in that checkout. The Phase 3.1 gallery's current images and all video guide asset links are included. No existing soundtrack, narrated audio, generated cinematic clip or finished video is supplied.

## 9. Engineering and actual AI usage — approved claims

- **Frontend:** React 19, TypeScript, Vite, Zustand state orchestration, Motion, Lucide, custom CSS with Tailwind's Vite plugin. Original SVG/CSS world and identity; bundled local fonts. No external map service or required AI API key.
- **Backend:** Node/Fastify REST API with Zod validation. Scenario-carrying requests are stateless; no server session database. Client-owned demo state is not a trusted multi-user transaction service.
- **Shared engine:** shared/schema.ts, shared/scenario.ts and shared/engine.ts define the model, starting world and deterministic domain operations. The static build runs the same domain logic in the browser; full-stack sends validated commands to the API. Zustand in src/state/store.ts coordinates commands, persistence and replay snapshots.
- **Routing:** weighted, undirected graph of **11 checkpoints and 17 roads**, with Dijkstra pathfinding. Edge cost is effective travel minutes plus road threat × **0 (fastest), 0.2 (balanced), or 0.6 (safest)**. Safe planning excludes blocked roads and threat scores **at or above 65**. Displayed route exposure is the **highest road threat score**, not loss probability. “Safest” is a weighted tradeoff, not a proof of minimum possible peak threat.
- **People and movement:** eligible crews must be at the right checkpoint and cannot serve two unfinished missions. Empty-sleigh repositioning uses real graph travel and documented specialty effects. Occupied roads retain their departure-time duration; route/crew changes apply at checkpoints. Loaded deliveries use ordinary route times.
- **Mission lifecycle:** creation allocates existing gifts; cancellation releases an undispatched allocation; approval records a plan; assignment reserves a crew; dispatch checks safe routing, crew and quality-ready stock. Only arrival increments delivered gifts. Completed impact preserves arrival/deadline and original/approved planning records. New missions can be cancelled and recreated, not edited in place.
- **Fleet planning:** a deterministic heuristic considers deadlines first, larger gift counts as a tie-break, exclusive crews, repositioning and quality-ready production waits. Candidate ranking combines time with 0.2 × maximum delivery/reposition exposure. Applying revalidates a whole-state fingerprint. It is **not a guaranteed mathematical optimum**, does not schedule arbitrary sequential jobs, and **does not automatically dispatch deliveries**.
- **Incidents:** goblin ambush, blizzard, roadblock, crew unavailable and urgent deadline. Preview runs the engine on a copy; explicit confirmation changes the live world. Goblins are incident/threat markers, not autonomous adversaries.
- **History and limits:** current world persists in localStorage per browser origin; session replay has up to **240 snapshots**, events up to **400**, missions up to **30 records including cancellations**. Replay is read-only and lost on reload; persistent mission/event history remains. The simulation stops advancing when the app is closed; the fictional night ends at midnight.
- **Verification:** the accepted release passed 44 domain/API and 27 browser tests per production mode, plus independent walkthrough and screenshot review. Automated accessibility results apply to tested screens/rules, not a blanket certification.
- **Actual AI use:** ChatGPT and Codex assisted product planning/design, implementation, original SVG/CSS artwork, test work and refinement. Describe them as development tools. North Star itself is deterministic operational intelligence, **not an LLM-powered chatbot**. Do not invent model versions, hours saved, team roles or additional tools. If Jerry uses a new video/voice tool, document that actual production usage and its rights separately.

## 10. Final production checklist

- [ ] Final encoded picture **and audio** finish at or before 2:55; strictly under 3:00 including every title, hold, fade and credit. Confirm actual media duration, not just the editor ruler.
- [ ] The idea, operational problem, product concept, identity, main dashboard and functional module are clear.
- [ ] Real browser navigation and at least two meaningful interactions are visible; approval, assignment and dispatch retain the actual clicks and state changes.
- [ ] Bellhaven 24 → 32 minutes, 76 → 12 exposure, 18:32 arrival, 13-minute margin and network 1,160 are used in their correct scenario. Hollywick's 180 gifts are not attributed to Bellhaven.
- [ ] Independent mission/crew/fleet takes are clearly labelled. Fleet numbers come from a reset, and mission creation follows stock release.
- [ ] English narration sounds natural; subtitles match actual audio, preserve brand spelling and fit inside safe margins without covering UI evidence.
- [ ] Timed voiceover has been checked per scene; technical names remain intelligible. Captions and important outcomes have time to be read.
- [ ] Brand palette, proportions, typography and original artwork are consistent. No generated UI or false interactions appear.
- [ ] AI and technical claims follow section 9. No unimplemented features, autonomous goblins, loss probabilities, automatic dispatch or guaranteed-optimum claim appears.
- [ ] Music, voice and visual assets are original or appropriately licensed; record sources and redistribution rights. No copyrighted franchise imitation is used.
- [ ] No company-internal documents, source URLs, employee information, credentials, personal filesystem paths or private notifications appear.
- [ ] Export at 1920 × 1080, 16:9, consistent frame rate; verify clear audio, readable UI/subtitles and no clipping at full-screen and smaller playback sizes. MP4/H.264 with AAC is a practical recommendation, not an official mandate.
- [ ] Final video link and deployed prototype link open without sign-in/special permissions and remain available for judging. The team confirms the deadline and submits both links through the official channel.
- [ ] Jerry reports final filenames, actual duration, tools actually used, license/provenance notes and any unresolved production limitation. No upload/email/deployment is implied by this documentation handoff.

