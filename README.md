# Code-Competition — CEE+ Programming Competition 2026

Notes, docs and code for the two tracks of the CEE+ Programming Competition 2026.

| folder | track | contents |
| --- | --- | --- |
| [Sleigh-Seek/](./Sleigh-Seek/README.md) | Bot competition — one bot that plays both the Elves and the Goblins | Full docs (start, rules, protocol, sandbox and languages) and our TypeScript bot for team **Hotfix** |
| [ElfOS/](./ElfOS/README.md) | Design track — build ElfOS, the operating system for Santa's workshop | The full Work Zone article: challenge, deliverables, submission, rules, scoring, jury |

Each folder has its own `README.md` as index; the numbered files hold the full page text, tables and examples.

## ElfOS — quick summary

- Design and build a modern, intuitive, visually impressive digital platform for the North Pole.
- Deliver: product identity, main dashboard, one functional module of your choice, an interactive
  browser prototype (mock data fine), and a ≤ 3-minute video pitch.
- Submit a public Prototype URL and a Video URL; jury needs no accounts. Deadline 5PM sharp.
- Scoring: Design & UX 30% · Creativity & Innovation 30% · Implementation & AI Usage 30% · Presentation 10%.

## Sleigh & Seek — quick summary

- Elves deliver gifts, Goblins catch them to steal and destroy gifts; your one bot plays both
  sides in two halves of the same seeded map, and whoever delivers more gifts as the Elves wins.
- A bot is a JSON-lines process: one JSON object per line on stdin, one per line on stdout;
  stderr is free for logs.
- 5 s to start and per draft step, 100 ms per tick; 1 CPU, 512 MB, no network in the sandbox.
- Our entry: TypeScript, `Sleigh-Seek/bot/bot.ts`, run as `node bot.ts` (Node 24, no build step).

## Sources

- Sleigh & Seek docs: <https://sns-24c7513f.germanywestcentral.cloudapp.azure.com/docs> (login required)
- ElfOS article: <https://workzone.one.int.sap/site#workzone-home&/articles/csCmrKSCZEFhzwY4X0p001> (SAP internal, login required)
