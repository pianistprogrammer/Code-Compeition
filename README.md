# Code-Competition — Sleigh & Seek

Notes and extracted documentation for the *Sleigh & Seek* bot programming competition
(<https://sns-24c7513f.germanywestcentral.cloudapp.azure.com>).

## Contents

- `docs/01-start.md` — Start: the story, your first bot, starter kits, player kit
- `docs/02-rules.md` — Rules: the map, the draft, moving, catching, halves and games, faults, practice, tournament
- `docs/03-bot-protocol.md` — Bot protocol: message flow, timeouts and faults, determinism, slow tiles, message reference, shared types
- `docs/04-sandbox-and-languages.md` — Sandbox, languages and uploads: limits, per-language build/run, uploads, packages
- `docs/README.md` — index of the above

All four docs pages of the site were extracted in full (prose, tables and JSON examples).

## Quick summary

- Elves deliver gifts, Goblins catch them to steal and destroy gifts; your one bot plays both
  sides in two halves of the same seeded map, and whoever delivers more gifts as the Elves wins.
- A bot is a JSON-lines process: one JSON object per line on stdin, one per line on stdout;
  stderr is free for logs.
- 5 s to start and per draft step, 100 ms per tick; 1 CPU, 512 MB, no network in the sandbox.
- Languages: Python, TypeScript/JavaScript, C++, Java, C#. Upload a zip/tar.gz of ≤ 10 MB.

Source docs: <https://sns-24c7513f.germanywestcentral.cloudapp.azure.com/docs> (login required).
