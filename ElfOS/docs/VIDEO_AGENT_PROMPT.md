# Paste-ready prompt for Jerry's video-production agent

You are helping Jerry produce the official competition video for **ElfOS — North Pole Command Center**, tagline **Making Christmas happen.** The checked-out stable core is the accepted Phase 3.1 application. Work from this implementation and its verified documentation. The target is **2:55**, with a hard official maximum of **3:00 including all titles, fades, credits and audio tails**.

Your task is to produce, or concretely assist with producing, a cinematic product-launch video in English, using real application footage as the primary evidence. You may prepare local recordings, screenshots, narration, subtitles, optional cinematic clips and an edited local video using available capabilities. Preserve the application implementation. Publishing, deployment, email submission, Git operations, account changes and paid purchases require Jerry's separate instruction; this prompt does not authorize them.

## Read and inspect first

1. Locate the repository and work exclusively under **ElfOS/**. Read any applicable repository instructions. Do not modify Sleigh-Seek or shared repository configuration. Inspect Git status without switching branches, staging, committing or pushing. Existing unrelated work must remain intact.
2. Read **docs/VIDEO_PRODUCTION_GUIDE.md** completely. It is the authoritative storyboard, exact click sequence, expected values, asset list, approved technical claims, optional cinematic prompts and final checklist.
3. Read **docs/VIDEO_VOICEOVER.md** completely. Use its timestamped narration, keeping any justified edit synchronized with the guide. Current script: **305 written words / 318 pronunciation-adjusted spoken words**. Timing is editorial and calculated; no supplied rendered audio has been measured.
4. Read **docs/VIDEO_WORKFLOW_VERIFICATION.md**, **docs/RELEASE_READINESS.md**, **docs/PHASE3-1.md**, **docs/MANUAL_ACCEPTANCE_TESTS.md**, **docs/DEPLOYMENT.md** and **docs/BRAND.md** as supporting evidence. The older docs/DEMO.md is historical; use the new guide's cut. Read original requirements in **01-the-elves-need-an-elfos.md** and **README.md** locally, but do not expose those documents, their internal URLs or employee details in footage or public hosting.
5. Inspect the actual UI, public/brand/mark.svg, public/brand/wordmark.svg, src/components/WorldArt.tsx, AtlasArt.tsx, WorldMap.tsx, MapUnits.tsx, src/features/Headquarters.tsx and artifacts/phase3-1/index.html. Artwork and portraits are SVG/code rendered by the application; do not pretend separate cinematic assets already exist. Fonts are provided by the Fontsource dependencies after installation.

## Determine real capabilities

Discover available browser/capture, image/video generation, TTS, audio, subtitle and editing/export tools. Use applicable tool/skill instructions. Report what is actually available before choosing a production path. Do not claim you generated, watched, narrated or exported media unless you did. Do not assume a video-generation service, editing app or licensed music library exists.

If you can capture but cannot edit/export, still provide the verified captures, a precise edit decision list, timestamped shot map, narration text, subtitle draft and exact editor assembly instructions. If TTS is unavailable, provide recording-ready narration for Jerry. If cinematic generation is unavailable, use the original hero/atlas imagery with restrained editorial movement. If screen recording is unavailable but screenshots are possible, capture honest stills, identify the missing motion capture, and provide steps for Jerry to record the meaningful interactions. Do not fabricate motion or disguise mock UI as a working prototype.

Store production files under **ElfOS/.cache/video-production/**, which is already ignored, with clear subfolders for captures, audio, cinematic, subtitles, project and exports. Do not overwrite accepted Phase 3.1 screenshot evidence or change .gitignore. Keep a source/license/tool manifest and a shot-to-scenario log. No credentials or private footage may be sent to an external tool.

## Launch portably and verify the real journey

Use Node **24 LTS**, minimum **22.12**, and npm. Use the user's installed Node; never copy another workstation's Homebrew path into commands or documentation. Commands assume a macOS/Linux/WSL shell. From ElfOS/:

~~~sh
npm ci
npm run build:static
npx vite preview --outDir dist-static --host 127.0.0.1 --port 4173 --strictPort
~~~

Open **http://127.0.0.1:4173**. For real backend capture instead, build with **npm run build** and start with **HOST=127.0.0.1 PORT=4174 npm start**, then open **http://127.0.0.1:4174**. Development is **npm run dev**, web port 5173/API port 3001. Do not kill unrelated processes or silently switch origins midway through a take.

Use a dedicated recording browser context at **1920 × 1080**, **100% browser zoom**, fitted **100% atlas zoom**, English locale, consistent frame rate and no personal browser chrome or notifications. Capture useful holds before/after each action; long pages and panels scroll rather than shrinking to unreadable text.

Reproduce guide workflow **A** exactly through visible UI controls:

- Reset demo scenario → Reset scenario. Paused 18:00, readiness 73%, delivered 740/1,320, checked 1,240/1,320, zero unallocated gifts.
- Overview → Review recovery plan → Bellhaven SL-021, 240 gifts, deadline 18:45. Inspect the existing Pinewatch–Frostbridge goblin threat; close inspection.
- North Star → Bellhaven's Preview recommended route. **Preview only; do not approve here.** Review The Bellhaven run → Compare recovery routes. Capture original **24 min / 76 exposure** and proposed **32 min / 12 exposure / 13-minute margin**.
- Approve recovery plan → select Comet Crew → Assign → Dispatch mission. Delivered remains **740**.
- Keep playback paused. Advance +5m twice to **18:10 / 920**, then five more times to **18:35 / 1,160**. Bellhaven's actual arrival is **18:32**, 13 minutes early; the total includes **180 Hollywick + 240 Bellhaven** over the original 740.
- Control → SL-021 → Delivery impact. Operations Log → filter SL-021 → Replay timeline Home → historical **740** → Return to current **1,160**. Do not reload before recording replay.

For moving-sleigh footage, use a separately reset take with 4× or 10× playback, then pause. Do not add seven five-minute steps after uncontrolled playback and expect the master take's timing.

Record guide workflows **B, C and D as independent resets**, clearly captioned **Separate planning scenarios**:

- Headquarters: Comet/Juniper profile, then Copper Bells to Ribbon Depot, **10-minute empty reposition** versus Comet's 11. Loaded Bellhaven is still 32 minutes. Optional Copper arrival after two +5m clicks is 18:10.
- Mission creation: initial stock is zero. Open Create mission → Review Harbor of little wishes · 160 gifts → cancel and confirm to release 160. Create Gingerbread evening express, North Pole → Gingerbread Grove, 80 gifts, deadline 19:30, Balanced, Comet Crew. Preview **19 min / 0 exposure / 71-minute margin**. After creation 80 remain unallocated. Optional dispatch and four +5m clicks gives arrival 18:19 and total **1,000 at 18:20**, not the Bellhaven take's total.
- North Star reset fleet preview: **2 proposed missions / 400 gifts; 3/4 crews committed; 0 unresolved**. Bellhaven: Aurora Rangers, 18:32, 13-minute margin, 76→12. Hollywick: existing commitment, 18:10. Harbor: Comet, **22-minute production wait**, 18:58. **Do not apply** for the storyboard.

Check the expected figures yourself. If a mismatch occurs, inspect whether a reset, clock, selected mission, earlier approval or stock allocation differs. Correct the recording setup; do not change source code, edit browser state behind the UI, or fabricate the expected result. If an implementation issue remains, report it to Jerry while continuing independent production work.

## Assemble the film

Follow the guide's nine scenes: **0:00–0:12, 0:12–0:30, 0:30–0:48, 0:48–1:15, 1:15–1:40, 1:40–2:00, 2:00–2:25, 2:25–2:45, 2:45–2:55**. Use its exact narration and captions as the initial edit. Preserve comprehensible clicks, route tradeoffs and actual impact. Capture long takes and edit deliberately; do not rush the live demonstration just to match the timeline.

Use evergreen, ivory and gold, quiet polar atmosphere, warm windows and a restrained orchestral/celesta score with clear narration. The actual application stays the primary subject. Optional generated footage supplements it; use the seven consistent prompts in the guide only as needed. Use original fictional characters. Overlay the **exact SVG wordmark** in the editor; do not ask a generative tool to spell or redesign the logo.

Render/record narration scene by scene. Spell and pronounce ElfOS correctly (“elf oh ess”), and make ChatGPT, Codex, Fastify, Zod and TypeScript intelligible. The 20-second technical scene requires approximately 135 spoken words per minute across its slot. Measure actual audio; keep natural pauses and fix genuine overruns editorially. Produce English subtitles aligned to the **actual final audio**, preferably both a readable burned-in version and an SRT sidecar. If audio does not exist, label subtitles as a draft rather than claiming synchronization.

## Preserve truthful scope

The app uses React/TypeScript, Fastify/Zod, a shared deterministic engine, Dijkstra routing on 11 nodes/17 roads, risk-aware paths, exclusive crew allocation, production checks, deterministic fleet planning, five incident types and session replay. Accepted Phase 3.1 verification reports **44 domain/API tests and 27 browser tests per production mode**; cite that as recorded release evidence unless you actually rerun it.

North Star is **not an LLM chatbot**. Route exposure is a peak road threat score, **not a loss probability**. The fleet planner is a heuristic, **not guaranteed optimal**, and application **does not automatically dispatch deliveries**. ChatGPT and Codex assisted actual product design/development, artwork, implementation, tests and refinement. Add only production tools you actually used. Do not invent model versions, savings, human contributions or features.

Do not present Elf Lounge, Gift Grabber, Tree of Wishes, achievements, autonomous goblins, arcade or other future ideas as implemented. Do not imply integration with the separate Sleigh-Seek game. Preserve src/, shared/, server/, public/, tests/, scripts/, manifests and configuration; this is a production task, not a development phase.

## Verify and hand off

Watch the complete export at normal speed, with audio, and inspect readable UI/subtitles, numerical continuity, music balance, spelling, transitions and the closing hold. Measure encoded duration; all media must end by **2:55**, with no overflow past the official three-minute limit. A practical delivery is **1920 × 1080 MP4/H.264 + AAC** with consistent frame rate, project/source files, SRT, voiceover audio and a provenance/license list. These format choices are recommendations, not official mandates.

Mandatory presentation content: idea/concept, visual identity, dashboard and functional module, browser navigation, at least two meaningful interactions, actual AI tools/technologies. Judging: Design/UX 30%, Creativity/Innovation 30%, Prototype/AI Usage 30%, Presentation 10%. The team later submits publicly accessible prototype and video URLs; Jerry must confirm the organizer's “5PM sharp” date/timezone. Do not upload, email or deploy without his explicit instruction.

Conclude with links to actual local outputs, measured duration and audio timing, what was captured/generated, real tools used, license status, implementation-preservation check, missing capabilities and precise remaining manual steps. If no final video could be rendered, say that plainly and deliver the most complete reviewable production package available.
