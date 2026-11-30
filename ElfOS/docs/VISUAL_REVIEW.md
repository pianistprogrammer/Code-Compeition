# Phase 2 visual review

The existing application and domain behavior were extended. All artwork is local, original SVG: the panoramic hero, terrain, snow, forest clusters, frozen lake, mountains, architectural landmarks, warm windows and aurora. The graph's 11 nodes, 17 roads and their coordinates are unchanged.

## Before / after captures

Every main screen was captured before implementation and after refinement at **1440 × 900**, **1920 × 1080**, and **390 × 844**. Files use the viewport width as the suffix; full-page captures include content below the viewport.

| View | Before | After |
|---|---|---|
| Overview | [1440](../artifacts/before/overview-1440.png) | [1440](../artifacts/after/overview-1440.png) |
| Sleigh Control | [1440](../artifacts/before/control-1440.png) | [1440](../artifacts/after/control-1440.png) |
| North Star | [1440](../artifacts/before/intelligence-1440.png) | [1440](../artifacts/after/intelligence-1440.png) |
| Operations Log | [1440](../artifacts/before/history-1440.png) | [1440](../artifacts/after/history-1440.png) |

The same names with -1920 and -390 provide desktop and mobile comparisons. Both directories also contain the initial route comparison and incident dialogs.

Additional interaction captures in artifacts/after/: map-inspection.png, intelligence-preview.png, delivery-impact.png, replay-outcome.png, and one incident-kind.png for each of the five incident types.

Regenerate the after captures with a running local app:

~~~sh
node scripts/capture.mjs after
~~~

TEST_URL can point to the local production server. The capture script waits for fonts, the correct screen, and completed navigation transitions. It checks console/page errors. Baseline files are preserved; do not regenerate them from the new app.

## Refinements verified visually

- Light operations workspace paired with a polar-night hero and illustrated winter atlas.
- Larger operational copy, readable map labels, clearer active missions, and a contextual simulation dock.
- Road/location/crew inspectors, discoverable layers, differentiated route patterns, and animated movement tied to the simulation clock.
- North Star exposure comparisons and inline map previews.
- Sticky dialog actions, incident effect previews, and completion summaries from recorded state.
- Historical/live labelling, event markers, snapshot controls, and snapshot-derived replay metrics.

Accessibility checks are automated WCAG A/AA rule scans and keyboard workflow checks, not a complete accessibility certification. Reduced motion disables environmental, route, unit, and page transition motion. Map labels can be enlarged using zoom on small screens.


## Phase 3 review

[Open the Phase 3 screenshot gallery](../artifacts/phase3/index.html). It preserves the Phase 2 baseline above and captures the five workspaces at 1920 × 1080, 1440 × 900 and 390 × 844, plus fleet previews, the mission form, crew arrival, map selection and replay.

The review corrected the inherited map toolbar direction, moved all panels/legends outside the artwork, restored a consistent 10:7 world stage, raised dispatch actions in the mission panel, tightened the staffing sidebar so its clock fits at laptop height, and improved small footer-label contrast. Workforce cards use distinct, consistent local SVG portraits. Keyboard halos, actual road highlights, threat emphasis and circular crew rings replace native rectangular outlines. Map labels remain clickable while native text selection is disabled only inside the artwork.

Reproduce Phase 3 captures using a running build:

~~~sh
node scripts/capture-phase3.mjs
~~~

The script accepts TEST_URL. The gallery links full-resolution images; long captures show the entire page, not the simultaneous viewport. Browser tests additionally check bounded aggressive dragging, zoom limits, reset, resizing, actual label double-clicks, keyboard focus, inspection switching, wheel scrolling and touch swipes.
