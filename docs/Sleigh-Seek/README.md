# Sleigh & Seek — docs

Extracted from <https://sns-24c7513f.germanywestcentral.cloudapp.azure.com/docs> on 2026-11-30, page by page. These four pages are the whole docs section of the site (its nav lists Start → Rules → Bot protocol → Sandbox and languages); each file holds the full text of one page, with its tables and JSON examples.

| file | page | path |
| --- | --- | --- |
| [01-start.md](./01-start.md) | Start | `/docs` |
| [02-rules.md](./02-rules.md) | Rules | `/docs/rules` |
| [03-bot-protocol.md](./03-bot-protocol.md) | Bot protocol | `/docs/protocol` |
| [04-sandbox-and-languages.md](./04-sandbox-and-languages.md) | Sandbox and languages | `/docs/limits` |

## At a glance

- The game: two sides on a node/road map — Elves deliver gifts, Goblins catch Elves to steal and destroy them. Your bot plays both sides in two halves of the same seeded map; whoever delivers more as the Elves wins.
- A bot is a JSON-lines process: one object per line in on stdin, one out on stdout; stderr is free for logs.
- Time: 5 s to start and for each draft step, 100 ms per tick, 1 CPU, 512 MB, no network.
- Languages: Python, TypeScript/JavaScript, C++, Java, C#. Uploads: zip/tar.gz ≤ 10 MB, latest 5 versions kept, 10 uploads an hour.
