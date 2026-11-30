import { describe, it, expect } from "vitest";
import {
  initialScenario,
  execute,
  globalPlan,
  findRoute,
  routeMetrics,
  missionMetrics,
  missionIssue,
  missionCrewState,
  deliveryProjection,
  alternatives,
  recommendations,
  statistics,
  cargoLedger,
  cargoReady,
  assertScenario,
  effectiveRoad,
  needsReview,
} from "../shared/engine";
import { stateSchema, type Scenario } from "../shared/schema";
import { createApp } from "../server/app";
const mission = (s: Scenario, id = "SL-021") =>
  s.missions.find((m) => m.id === id)!;
const planned = () => {
  const s = initialScenario();
  return execute(s, { type: "apply-plan", token: globalPlan(s).token });
};
function compound() {
  let s = execute(initialScenario(), {
    type: "reposition",
    teamId: "copper",
    destination: "depot",
  });
  s = execute(s, { type: "advance", minutes: 10 });
  s = execute(s, { type: "cancel", missionId: "SL-028" });
  s = execute(s, {
    type: "create",
    draft: {
      name: "The Christmas Express",
      origin: "depot",
      destination: "harbor",
      gifts: 160,
      deadline: 1200,
      priority: "balanced",
      teamId: "copper",
    },
  });
  const id = s.missions.at(-1)!.id;
  s = execute(s, { type: "incident", kind: "roadblock", missionId: id });
  s = execute(s, {
    type: "route",
    missionId: id,
    path: findRoute(s, "depot", "harbor", "balanced", true)!,
    priority: "balanced",
  });
  return { s, id };
}
describe("Phase 3.2 shared delivery projections and cargo policy", () => {
  it("includes production waits after Bellhaven dispatch and agrees with the fleet estimate", () => {
    const before = initialScenario(),
      fleet = globalPlan(before).rows.find((r) => r.missionId === "SL-028")!;
    expect(fleet).toMatchObject({ wait: 22, minutes: 58 });
    let s = planned();
    expect(cargoLedger(s)).toEqual({
      ready: 1240,
      committed: 920,
      available: 320,
    });
    expect(deliveryProjection(s, mission(s, "SL-028")).arrival).toBe(1116); // single-dispatch physical availability
    s = execute(s, { type: "dispatch", missionId: "SL-021" });
    const harbor = mission(s, "SL-028");
    expect(deliveryProjection(s, harbor)).toMatchObject({
      travelMinutes: 36,
      productionWait: 22,
      departure: 1102,
      arrival: 1138,
      buffer: 32,
    });
    expect(cargoReady(s, harbor)).toBe(false);
    expect(() =>
      execute(s, { type: "dispatch", missionId: harbor.id }),
    ).toThrow("quality-checked");
    expect(deliveryProjection(s, harbor).arrival).toBe(
      before.clock + fleet.minutes,
    );
  });
  it("reserves physical cargo once in either dispatch order and completes the full fleet at 100%", () => {
    let s = planned();
    s = execute(s, { type: "dispatch", missionId: "SL-021" });
    s = execute(s, { type: "advance", minutes: 22 });
    expect(cargoLedger(s)).toEqual({
      ready: 1320,
      committed: 1160,
      available: 160,
    });
    s = execute(s, { type: "dispatch", missionId: "SL-028" });
    s = execute(s, { type: "advance", minutes: 36 });
    expect(statistics(s)).toMatchObject({
      delivered: 1320,
      outstanding: 0,
      readiness: 100,
      complete: true,
    });
    expect(mission(s, "SL-028").completedAt).toBe(1138);
    assertScenario(s);
    let reverse = execute(planned(), { type: "dispatch", missionId: "SL-028" });
    expect(cargoLedger(reverse).available).toBe(160);
    expect(() =>
      execute(reverse, { type: "dispatch", missionId: "SL-021" }),
    ).toThrow("quality-checked");
    reverse = execute(reverse, { type: "advance", minutes: 22 });
    expect(() =>
      execute(reverse, { type: "dispatch", missionId: "SL-021" }),
    ).not.toThrow();
  });
  it("suppresses unconditional arrival for unavailable crews, unsafe roads and unreachable production", () => {
    let s = planned();
    s = execute(s, {
      type: "incident",
      kind: "unavailable",
      missionId: "SL-028",
    });
    expect(deliveryProjection(s, mission(s, "SL-028")).arrival).toBeNull();
    expect(
      deliveryProjection(initialScenario(), mission(initialScenario())).arrival,
    ).toBeNull();
    s = execute(planned(), { type: "dispatch", missionId: "SL-021" });
    s.batches.forEach((b) => (b.perMinute = 0));
    expect(deliveryProjection(s, mission(s, "SL-028"))).toMatchObject({
      arrival: null,
      productionWait: null,
    });
  });
  it("rejects creation deadlines which ignore production waiting", () => {
    let s = execute(initialScenario(), { type: "cancel", missionId: "SL-028" });
    s.batches.forEach((b) => {
      b.ready = Math.min(
        b.ready,
        b.id === "B-41" ? 214 : b.id === "B-43" ? 286 : 420,
      );
      b.perMinute = 1;
    });
    expect(() =>
      execute(s, {
        type: "create",
        draft: {
          name: "Too soon",
          origin: "hq",
          destination: "ginger",
          gifts: 160,
          deadline: 1100,
          priority: "balanced",
          teamId: "comet",
        },
      }),
    ).toThrow("production");
  });
  it("does not round incomplete operations up to 100%", () => {
    const s = initialScenario();
    s.missions.forEach((m) => {
      m.status = "completed";
    });
    s.batches.forEach((b) => (b.ready = b.quantity));
    s.missions[0].status = "planned";
    s.missions[0].gifts = 1;
    expect(statistics(s)).toMatchObject({
      readiness: 99,
      complete: false,
      outstanding: 1,
    });
  });
});
describe("safe advice, approval and compound recovery", () => {
  it("projects active recovery from the next checkpoint without restarting the occupied road", () => {
    let s = execute(planned(), { type: "dispatch", missionId: "SL-021" });
    s = execute(s, { type: "advance", minutes: 3 });
    s = execute(s, { type: "incident", kind: "deadline", missionId: "SL-021" });
    const option = alternatives(s, mission(s)).find(
      (o) => o.metrics.exposure < 65,
    )!;
    expect(option.path[0]).toBe("depot");
    const estimate = deliveryProjection(s, mission(s), { path: option.path });
    expect(estimate).toMatchObject({
      checkpointWait: 9,
      departure: 1092,
      arrival: 1112,
    });
    expect(estimate.conditions).toContain(
      "Approve recovery at the next checkpoint",
    );
  });
  it("rejects departure after the simulation has ended", () => {
    const s = planned();
    s.clock = 1440;
    expect(() => execute(s, { type: "dispatch", missionId: "SL-021" })).toThrow(
      "ended",
    );
  });
  it("never recommends or approves an unsafe alternative even when no safe route remains", () => {
    const s = initialScenario();
    s.roads.forEach((r) => {
      if (r.from === "hq" || r.to === "hq") r.threat = 65;
    });
    const r = recommendations(s).find((r) => r.missionId === "SL-021")!;
    expect(r.route).toBeNull();
    expect(r.reason).toContain("safety limit");
    expect(() =>
      execute(s, {
        type: "route",
        missionId: "SL-021",
        path: ["hq", "depot", "frost", "bell"],
        priority: "safest",
      }),
    ).toThrow("unsafe");
    const unsafe = planned();
    unsafe.roads.find((r) => r.id === "hd")!.threat = 65;
    expect(() =>
      execute(unsafe, { type: "dispatch", missionId: "SL-021" }),
    ).toThrow("safety");
  });
  it("explains safe late deliveries without proposing unrelated incident resolution", () => {
    const s = initialScenario();
    mission(s, "SL-028").deadline = 1090;
    const r = recommendations(s).find((r) => r.missionId === "SL-028")!;
    expect(r.route?.metrics.exposure).toBe(3);
    expect(r.reason).toContain("after the deadline");
    expect(r.reason).not.toMatch(/lift|resolve.*incident/i);
  });
  it.each(["blizzard", "deadline"] as const)(
    "keeps %s review visible after resolution until approval",
    (kind) => {
      let s = planned();
      s = execute(s, { type: "incident", kind, missionId: "SL-028" });
      expect(missionIssue(s, mission(s, "SL-028"))).toBeTruthy();
      expect(statistics(s).atRisk.map((m) => m.id)).toContain("SL-028");
      expect(() =>
        execute(s, { type: "dispatch", missionId: "SL-028" }),
      ).toThrow("approve");
      s = execute(s, { type: "resolve", incidentId: s.incidents.at(-1)!.id });
      expect(needsReview(s, mission(s, "SL-028"))).toBe(true);
      s = execute(s, {
        type: "route",
        missionId: "SL-028",
        path: mission(s, "SL-028").route,
        priority: "balanced",
      });
      expect(needsReview(s, mission(s, "SL-028"))).toBe(false);
    },
  );
  it("finishes an occupied road but holds for invalidated approval before the next road", () => {
    let s = execute(planned(), { type: "dispatch", missionId: "SL-021" });
    s = execute(s, { type: "advance", minutes: 3 });
    s = execute(s, { type: "incident", kind: "deadline", missionId: "SL-021" });
    s = execute(s, { type: "advance", minutes: 10 });
    expect(mission(s)).toMatchObject({
      node: "depot",
      status: "holding",
      confirmed: false,
    });
    expect(statistics(s).delivered).toBe(920);
    s = execute(s, {
      type: "route",
      missionId: "SL-021",
      path: findRoute(s, "depot", "bell", "safest", true)!,
      priority: "safest",
    });
    s = execute(s, { type: "dispatch", missionId: "SL-021" });
    s = execute(s, { type: "advance", minutes: 20 });
    expect(mission(s).status).toBe("completed");
  });
  it("reproduces the custom 18-minute blizzard, replacement reservation and urgent deadline across serialization", () => {
    let { s, id } = compound();
    expect(mission(s, id).route).toEqual(["depot", "frost", "holly", "harbor"]);
    expect(missionMetrics(s, mission(s, id)).minutes).toBe(32);
    s = execute(s, { type: "incident", kind: "blizzard", missionId: id });
    expect(missionMetrics(s, mission(s, id))).toMatchObject({
      minutes: 50,
      snowMinutes: 18,
    });
    s = execute(s, { type: "incident", kind: "unavailable", missionId: id });
    expect(missionIssue(s, mission(s, id))).toBe("Assigned crew unavailable");
    const plan = globalPlan(s);
    expect(plan.rows.find((r) => r.missionId === id)).toMatchObject({
      teamId: "comet",
      minutes: 61,
      status: "proposed",
    });
    expect(plan.rows.find((r) => r.missionId === "SL-021")?.status).toBe(
      "unresolved",
    );
    s = execute(s, { type: "apply-plan", token: plan.token });
    expect(missionIssue(s, mission(s, id))).toBeNull();
    expect(missionCrewState(s, mission(s, id))).toContain("repositioning");
    expect(deliveryProjection(s, mission(s, id))).toMatchObject({
      crewWait: 11,
      arrival: 1151,
      buffer: 49,
    });
    expect(() => execute(s, { type: "dispatch", missionId: id })).toThrow(
      "crew",
    );
    s = execute(s, { type: "incident", kind: "deadline", missionId: id });
    expect(mission(s, id)).toMatchObject({ deadline: 1175, confirmed: false });
    s = stateSchema.parse(JSON.parse(JSON.stringify(s)));
    assertScenario(s);
    expect(deliveryProjection(s, mission(s, id))).toMatchObject({
      arrival: 1151,
      buffer: 24,
    });
    s = execute(s, { type: "advance", minutes: 11 });
    expect(missionCrewState(s, mission(s, id))).toBe("Crew ready for dispatch");
    expect(() => execute(s, { type: "dispatch", missionId: id })).toThrow(
      "approve",
    );
    s = execute(s, {
      type: "route",
      missionId: id,
      path: mission(s, id).route,
      priority: "balanced",
    });
    s = execute(s, { type: "dispatch", missionId: id });
    s = execute(s, { type: "advance", minutes: 50 });
    expect(mission(s, id)).toMatchObject({
      status: "completed",
      completedAt: 1151,
    });
  });
  it("resolves overlapping road incidents independently and rejects duplicate resolution", () => {
    let { s, id } = compound();
    s = execute(s, { type: "incident", kind: "blizzard", missionId: id });
    const snow = s.incidents.at(-1)!;
    s = execute(s, { type: "incident", kind: "ambush", missionId: id });
    const threat = s.incidents.at(-1)!;
    s = execute(s, { type: "resolve", incidentId: snow.id });
    const road = s.roads.find((r) => r.id === snow.roadId)!;
    expect(effectiveRoad(s, road).minutes).toBe(road.minutes);
    expect(effectiveRoad(s, road).threat).toBeGreaterThanOrEqual(65);
    expect(() => execute(s, { type: "resolve", incidentId: snow.id })).toThrow(
      "already",
    );
    s = execute(s, { type: "resolve", incidentId: threat.id });
    expect(effectiveRoad(s, road).threat).toBe(road.threat);
  });
  it("handles old v1 review state and rejects corrupt references/cargo", () => {
    const old = execute(planned(), {
      type: "incident",
      kind: "blizzard",
      missionId: "SL-028",
    });
    delete mission(old, "SL-028").reviewRequired;
    expect(needsReview(stateSchema.parse(old), mission(old, "SL-028"))).toBe(
      true,
    );
    expect(statistics(initialScenario()).atRiskGifts).toBe(240);
    const bad = initialScenario();
    bad.batches.forEach((b) => (b.ready = 0));
    expect(() => assertScenario(bad)).toThrow("cargo");
    const reference = initialScenario();
    reference.incidents[0].roadId = "missing";
    expect(() => assertScenario(reference)).toThrow("reference");
  });
});
describe("optimizer constraint evidence", () => {
  it("distinguishes unavailable crews, reserved crews, unsafe roads and missing connections", () => {
    const reason = (s: Scenario) =>
      globalPlan(s).rows.find((r) => r.missionId === "SL-021")!.reason;
    const unavailable = initialScenario();
    unavailable.teams.forEach((t) => (t.available = false));
    expect(reason(unavailable)).toContain("unavailable");
    let moving = initialScenario();
    for (const t of moving.teams.filter((t) => !t.missionId))
      moving = execute(moving, {
        type: "reposition",
        teamId: t.id,
        destination: "depot",
      });
    expect(reason(moving)).toContain("commitments");
    const unsafe = initialScenario();
    unsafe.roads.forEach((r) => (r.threat = 65));
    expect(reason(unsafe)).toContain("safety limit");
    const disconnected = initialScenario();
    disconnected.roads.forEach((r) => (r.blocked = true));
    expect(reason(disconnected)).toContain("disconnected");
  });
  it("distinguishes production and reposition waiting from raw travel deadline failure", () => {
    let s = planned();
    s = execute(s, { type: "dispatch", missionId: "SL-021" });
    mission(s, "SL-028").deadline = 1130;
    const row = globalPlan(s).rows.find((r) => r.missionId === "SL-028")!;
    expect(row.reason).toContain("Production waiting: 22");
    expect(row.reason).toContain("heuristic");
    s.batches.forEach((b) => (b.perMinute = 0));
    expect(
      globalPlan(s).rows.find((r) => r.missionId === "SL-028")!.reason,
    ).toContain("Production cannot");
    const remote = initialScenario();
    remote.teams
      .filter((t) => !t.missionId)
      .forEach((t) => (t.node = "ginger"));
    mission(remote).deadline = 1113;
    expect(
      globalPlan(remote).rows.find((r) => r.missionId === "SL-021")!.reason,
    ).toContain("repositioning");
  });
});
it("enforces new route safety and review/cargo invariants through the API", async () => {
  const app = createApp();
  try {
    const send = (state: Scenario, command: unknown) =>
      app.inject({
        method: "POST",
        url: "/api/command",
        payload: { state, command },
      });
    expect(
      (
        await send(initialScenario(), {
          type: "route",
          missionId: "SL-021",
          path: ["hq", "pine", "frost", "bell"],
          priority: "fastest",
        })
      ).statusCode,
    ).toBe(422);
    let s = planned();
    s = execute(s, { type: "dispatch", missionId: "SL-021" });
    expect(
      (await send(s, { type: "dispatch", missionId: "SL-028" })).statusCode,
    ).toBe(422);
    s = execute(s, { type: "incident", kind: "deadline", missionId: "SL-028" });
    const response = await send(s, { type: "advance", minutes: 1 });
    expect(response.statusCode).toBe(200);
    expect(
      response
        .json()
        .state.missions.find((m: { id: string }) => m.id === "SL-028")
        .reviewRequired,
    ).toBe(true);
  } finally {
    await app.close();
  }
});
