# Code-Competition — CEE+ Programming Competition 2026

Notes and extracted documentation for the two tracks of the CEE+ Programming Competition 2026.

## Contents

- `docs/Sleigh-Seek/` — the bot competition: write one bot that plays both the Elves and the Goblins
  - `01-start.md` — Start: the story, your first bot, starter kits, player kit
  - `02-rules.md` — Rules: the map, the draft, moving, catching, halves and games, faults, practice, tournament
  - `03-bot-protocol.md` — Bot protocol: message flow, timeouts and faults, determinism, slow tiles, message reference, shared types
  - `04-sandbox-and-languages.md` — Sandbox, languages and uploads: limits, per-language build/run, uploads, packages
- `docs/ElfOS/` — the design track: build ElfOS, the operating system for Santa's workshop
  - `01-the-elves-need-an-elfos.md` — the full Work Zone article (challenge, deliverables, submission, rules, scoring, jury)
- `docs/README.md` — index of both tracks

All pages were extracted in full (prose, lists, tables and JSON examples).

## Sleigh & Seek — quick summary

- Elves deliver gifts, Goblins catch them to steal and destroy gifts; your one bot plays both
  sides in two halves of the same seeded map, and whoever delivers more gifts as the Elves wins.
- A bot is a JSON-lines process: one JSON object per line on stdin, one per line on stdout;
  stderr is free for logs.
- 5 s to start and per draft step, 100 ms per tick; 1 CPU, 512 MB, no network in the sandbox.
- Languages: Python, TypeScript/JavaScript, C++, Java, C#. Upload a zip/tar.gz of ≤ 10 MB.

## ElfOS — quick summary

- Design and build a modern, intuitive, visually impressive digital platform for the North Pole.
- Deliver: product identity, main dashboard, one functional module of your choice, an interactive
  browser prototype (mock data fine), and a ≤ 3-minute video pitch.
- Submit a public Prototype URL and a Video URL; jury needs no accounts. Deadline 5PM sharp.
- Scoring: Design & UX 30% · Creativity & Innovation 30% · Implementation & AI Usage 30% · Presentation 10%.

## Sources

- Sleigh & Seek docs: <https://sns-24c7513f.germanywestcentral.cloudapp.azure.com/docs> (login required)
- ElfOS article: <https://workzone.one.int.sap/site#workzone-home&/articles/csCmrKSCZEFhzwY4X0p001> (SAP internal, login required)
