import Fastify from "fastify";
import { z } from "zod";
import { requestSchema, stateSchema } from "../shared/schema";
import {
  initialScenario,
  execute,
  alternatives,
  recommendations,
  statistics,
  assertScenario,
  DomainError,
  globalPlan,
} from "../shared/engine";
export function createApp() {
  const app = Fastify({ logger: false, bodyLimit: 1_048_576 });
  app.addHook("onSend", async (_request, reply) => {
    reply.header("X-Content-Type-Options", "nosniff");
    reply.header("Referrer-Policy", "no-referrer");
  });
  app.get("/api/health", async () => ({
    status: "ready",
    engine: "North Star",
    version: 1,
  }));
  app.get("/api/scenario", async () => initialScenario());
  app.post("/api/command", async (request, reply) => {
    const parsed = requestSchema.safeParse(request.body);
    if (!parsed.success)
      return reply.code(400).send({ error: "Invalid scenario or command." });
    try {
      assertScenario(parsed.data.state);
      const state = execute(parsed.data.state, parsed.data.command);
      assertScenario(state);
      return {
        state,
        insights: recommendations(state),
        statistics: statistics(state),
      };
    } catch (e) {
      if (e instanceof DomainError)
        return reply.code(422).send({ error: e.message });
      throw e;
    }
  });
  app.post("/api/analyze", async (request, reply) => {
    const parsed = z
      .object({ state: stateSchema, missionId: z.string() })
      .safeParse(request.body);
    if (!parsed.success)
      return reply.code(400).send({ error: "Invalid analysis request." });
    try {
      assertScenario(parsed.data.state);
      const m = parsed.data.state.missions.find(
        (m) => m.id === parsed.data.missionId,
      );
      if (!m) return reply.code(404).send({ error: "Mission not found." });
      return {
        routes: alternatives(parsed.data.state, m),
        insights: recommendations(parsed.data.state),
      };
    } catch (e) {
      if (e instanceof DomainError)
        return reply.code(422).send({ error: e.message });
      throw e;
    }
  });
  app.post("/api/plan", async (request, reply) => {
    const parsed = z.object({ state: stateSchema }).safeParse(request.body);
    if (!parsed.success)
      return reply.code(400).send({ error: "Invalid planning request." });
    try {
      assertScenario(parsed.data.state);
      return { plan: globalPlan(parsed.data.state) };
    } catch (e) {
      if (e instanceof DomainError)
        return reply.code(422).send({ error: e.message });
      throw e;
    }
  });
  return app;
}
