import { createApp } from "./app";
import fastifyStatic from "@fastify/static";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
const app = createApp();
const client = resolve("dist/client");
if (existsSync(client)) {
  await app.register(fastifyStatic, { root: client });
  app.setNotFoundHandler((request, reply) =>
    request.url.startsWith("/api/")
      ? reply.code(404).send({ error: "Unknown API endpoint." })
      : reply.sendFile("index.html"),
  );
}
await app.listen({
  port: Number(process.env.PORT || 3001),
  host: process.env.HOST || "127.0.0.1",
});
console.log("ElfOS listening on port " + (process.env.PORT || 3001));
for (const signal of ["SIGINT", "SIGTERM"] as const)
  process.on(signal, async () => {
    await app.close();
    process.exit(0);
  });
