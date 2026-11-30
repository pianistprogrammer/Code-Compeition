import { describe, it, expect } from "vitest";
import { createApp } from "../server/app";
import { initialScenario } from "../shared/engine";
describe("Stateless API", () => {
  it("serves an isolated starting scenario and analyzes it", async () => {
    const app = createApp();
    const a = await app.inject({ method: "GET", url: "/api/scenario" });
    expect(a.statusCode).toBe(200);
    const analysis = await app.inject({
      method: "POST",
      url: "/api/analyze",
      payload: { state: a.json(), missionId: "SL-021" },
    });
    expect(analysis.statusCode).toBe(200);
    expect(analysis.json().routes).toHaveLength(2);
    await app.close();
  });
  it("rejects malformed payloads and invalid references", async () => {
    const app = createApp();
    expect(
      (await app.inject({ method: "POST", url: "/api/command", payload: {} }))
        .statusCode,
    ).toBe(400);
    const state = initialScenario();
    state.missions[0].node = "unknown";
    expect(
      (
        await app.inject({
          method: "POST",
          url: "/api/command",
          payload: { state, command: { type: "advance", minutes: 1 } },
        })
      ).statusCode,
    ).toBe(422);
    await app.close();
  });
  it("does not share mutations between clients", async () => {
    const app = createApp();
    const state = initialScenario();
    const a = await app.inject({
      method: "POST",
      url: "/api/command",
      payload: {
        state,
        command: { type: "incident", kind: "roadblock", missionId: "SL-021" },
      },
    });
    expect(a.statusCode).toBe(200);
    expect(a.json().state.incidents).toHaveLength(2);
    const b = await app.inject({ method: "GET", url: "/api/scenario" });
    expect(b.json().incidents).toHaveLength(1);
    expect(b.json().clock).toBe(1080);
    await app.close();
  });
  it("rejects unbounded simulation steps", async () => {
    const app = createApp();
    const response = await app.inject({
      method: "POST",
      url: "/api/command",
      payload: {
        state: initialScenario(),
        command: { type: "advance", minutes: 1e9 },
      },
    });
    expect(response.statusCode).toBe(400);
    await app.close();
  });
});

describe("Phase 3 commands and fleet planning API", () => {
  it("validates gift allocation, creates/cancels a mission, and releases its reservation", async () => {
    const app = createApp();
    let state = initialScenario();
    const draft = {
      name: "Midnight gingerbread",
      origin: "hq",
      destination: "ginger",
      gifts: 80,
      deadline: 1200,
      priority: "safest",
      teamId: "comet",
    };
    const send = async (command: unknown) =>
      app.inject({
        method: "POST",
        url: "/api/command",
        payload: { state, command },
      });
    expect((await send({ type: "create", draft })).statusCode).toBe(422);
    state = (await send({ type: "cancel", missionId: "SL-028" })).json().state;
    const created = await send({ type: "create", draft });
    expect(created.statusCode).toBe(200);
    state = created.json().state;
    expect(created.json().statistics.unallocated).toBe(80);
    expect(
      (await send({ type: "assign", missionId: "SL-021", teamId: "comet" }))
        .statusCode,
    ).toBe(422);
    const cancelled = await send({
      type: "cancel",
      missionId: state.missions.at(-1)!.id,
    });
    expect(cancelled.statusCode).toBe(200);
    expect(cancelled.json().statistics.unallocated).toBe(160);
    expect(
      (await send({ type: "create", draft: { ...draft, gifts: -1 } }))
        .statusCode,
    ).toBe(400);
    await app.close();
  });
  it("moves a crew through the shared engine and serializes it without losing progress", async () => {
    const app = createApp();
    let state = initialScenario();
    for (const command of [
      { type: "reposition", teamId: "copper", destination: "depot" },
      { type: "advance", minutes: 5 },
      { type: "advance", minutes: 5 },
    ]) {
      const response = await app.inject({
        method: "POST",
        url: "/api/command",
        payload: { state, command },
      });
      expect(response.statusCode).toBe(200);
      state = response.json().state;
    }
    expect(state.teams.find((t) => t.id === "copper")).toMatchObject({
      node: "depot",
    });
    expect(
      state.teams.find((t) => t.id === "copper")!.reposition,
    ).toBeUndefined();
    await app.close();
  });
  it("previews and atomically applies a real plan, rejecting stale or malformed requests", async () => {
    const app = createApp();
    const state = initialScenario();
    const preview = await app.inject({
      method: "POST",
      url: "/api/plan",
      payload: { state },
    });
    expect(preview.statusCode).toBe(200);
    const command = { type: "apply-plan", token: preview.json().plan.token };
    const apply = await app.inject({
      method: "POST",
      url: "/api/command",
      payload: { state, command },
    });
    expect(apply.statusCode).toBe(200);
    expect(
      apply.json().state.missions.find((m: { id: string }) => m.id === "SL-021")
        .confirmed,
    ).toBe(true);
    const stale = await app.inject({
      method: "POST",
      url: "/api/command",
      payload: { state: apply.json().state, command },
    });
    expect(stale.statusCode).toBe(422);
    expect(stale.json().error).toContain("stale");
    expect(
      (await app.inject({ method: "POST", url: "/api/plan", payload: {} }))
        .statusCode,
    ).toBe(400);
    const other = (
      await app.inject({ method: "GET", url: "/api/scenario" })
    ).json();
    expect(other.missions[0].confirmed).toBe(false);
    await app.close();
  });
});
