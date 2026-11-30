# Deployment readiness

No public deployment has been performed. Never publish the repository root or original competition documents.

For the accepted stable core, [PHASE3-1.md](PHASE3-1.md) records 44 domain/API tests and 27 browser tests per production mode. [VIDEO_PRODUCTION_GUIDE.md](VIDEO_PRODUCTION_GUIDE.md) gives portable local recording commands; [RELEASE_READINESS.md](RELEASE_READINESS.md) defines the lean handoff file set. The Phase 3 evidence links below are historical archives and are not included in that lean set.

## Full-stack

From ElfOS/ with Node 24:

~~~sh
npm ci
npm run build
HOST=0.0.0.0 PORT=3000 npm start
~~~

Fastify serves only dist/client/ and /api. Configure a Node host with ElfOS as its working directory, the build command above, npm start, HOST=0.0.0.0, and its supplied PORT. Health check: /api/health. Stateless requests support restarts and replicas without mixing scenarios. No database, credentials, secrets, or persistent disk is needed.

The included Dockerfile copies only built output and production dependencies into its runtime image. Build with ElfOS/ as context. The container definition is supplied for portability; Docker execution is not claimed unless separately verified.

## Static

~~~sh
npm ci
npm run build:static
~~~

Publish only **ElfOS/dist-static/** at the site root. This build executes the identical domain engine in the browser and makes no API requests. It retains the product workflows, but does not demonstrate remote API execution. Hash navigation needs no special rewrites.

Both outputs assume the origin root. Subpath hosting requires changes to Vite base and root-relative brand URLs. A localhost URL is not a public submission.

Before release, run the checks, open the deployed URL in a fresh browser, perform the rescue and reset, and verify no provider account/password is required. Keep it available through judging. Verify the video link separately.

Only fictional product assets are public. Competition markdown, metadata, development traces/screenshots, and employee information must not enter the hosting artifact. Original docs are not imported; the public folder contains brand assets only.


## Phase 3 verification

Both production modes passed the complete 22-test browser suite, including mission creation/cancellation, crew movement, global planning, stale previews, accounting, persistence, reset, replay, mobile layouts and automated accessibility. The 44-test domain/API suite and both TypeScript-backed builds pass. New operations use the same stateless command transport and work in the static build without an API. The guided Bellhaven rescue retains its original timing and totals.

Public-output inspection confirms only application HTML, bundled JavaScript/CSS, local fonts and fictional brand SVGs in dist/client and dist-static. Requests for original documentation or repository metadata return the application's index fallback, not those files. No original competition materials are bundled.

Evidence: [browser logs and screenshot gallery](../artifacts/phase3/index.html), backend-tests.txt, static-tests.txt and deployment-check.json in artifacts/phase3. No public URL has been deployed and Docker execution remains unverified.
