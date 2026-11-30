import { describe, it, expect } from "vitest";
import {
  initialScenario,
  findRoute,
  routeMetrics,
  execute,
  statistics,
  missionMetrics,
  recommendations,
  effectiveRoad,
  assertScenario,
  alternatives,
  teamAvailable,
} from "../shared/engine";
import type { Scenario } from "../shared/schema";
const main = (s: Scenario) => s.missions.find((m) => m.id === "SL-021")!;
function prepared() {
  let s = initialScenario();
  s = execute(s, {
    type: "route",
    missionId: "SL-021",
    path: findRoute(s, "hq", "bell", "safest")!,
    priority: "safest",
  });
  return execute(s, { type: "assign", missionId: "SL-021", teamId: "comet" });
}
describe("North Star routing", () => {
  it("finds distinct fastest and safer paths with graph-derived metrics", () => {
    const s = initialScenario();
    const fast = findRoute(s, "hq", "bell", "fastest")!,
      safe = findRoute(s, "hq", "bell", "safest")!;
    expect(fast).toEqual(["hq", "pine", "frost", "bell"]);
    expect(safe).toEqual(["hq", "depot", "frost", "bell"]);
    expect(routeMetrics(s, fast).minutes).toBe(24);
    expect(routeMetrics(s, safe).minutes).toBe(32);
    expect(routeMetrics(s, fast).exposure).toBe(76);
    expect(routeMetrics(s, safe).exposure).toBe(12);
  });
  it("deduplicates identical alternatives", () => {
    const s = initialScenario();
    const routes = alternatives(s, main(s));
    expect(new Set(routes.map((r) => r.path.join("/"))).size).toBe(
      routes.length,
    );
  });
  it("excludes blocked roads and reports unreachable destinations", () => {
    let s = execute(initialScenario(), {
      type: "incident",
      kind: "roadblock",
      missionId: "SL-021",
    });
    expect(findRoute(s, "hq", "bell", "fastest")).not.toEqual([
      "hq",
      "pine",
      "frost",
      "bell",
    ]);
    for (const r of s.roads)
      if (r.to === "bell" || r.from === "bell") r.blocked = true;
    expect(findRoute(s, "hq", "bell", "fastest")).toBeNull();
    expect(alternatives(s, main(s))).toEqual([]);
    expect(
      recommendations(s).find((r) => r.missionId === "SL-021")!.reason,
    ).toContain("All approaches");
  });
  it("changes time and deadline buffer when snow arrives", () => {
    const before = initialScenario();
    const after = execute(before, {
      type: "incident",
      kind: "blizzard",
      missionId: "SL-021",
    });
    expect(missionMetrics(after, main(after)).minutes).toBeGreaterThan(
      missionMetrics(before, main(before)).minutes,
    );
    expect(missionMetrics(after, main(after)).buffer).toBeLessThan(
      missionMetrics(before, main(before)).buffer,
    );
  });
  it("restores road costs only when the relevant incident is resolved", () => {
    let s = initialScenario();
    s = execute(s, { type: "incident", kind: "blizzard", missionId: "SL-021" });
    const snow = s.incidents.at(-1)!;
    s = execute(s, {
      type: "incident",
      kind: "roadblock",
      missionId: "SL-021",
    });
    s = execute(s, { type: "resolve", incidentId: snow.id });
    expect(
      effectiveRoad(
        s,
        s.roads.find((r) => r.id === "hp")!,
      ).blocked,
    ).toBe(true);
    expect(
      effectiveRoad(
        s,
        s.roads.find((r) => r.id === "hp")!,
      ).minutes,
    ).toBe(9);
  });
  it("rejects disconnected, cyclic, and wrong-endpoint routes", () => {
    const s = initialScenario();
    for (const path of [
      ["hq", "bell"],
      ["hq", "pine", "hq", "depot", "frost", "bell"],
      ["pine", "frost", "bell"],
    ])
      expect(() =>
        execute(s, {
          type: "route",
          missionId: "SL-021",
          path,
          priority: "fastest",
        }),
      ).toThrow();
  });
});
describe("Mission lifecycle and deterministic simulation", () => {
  it("does not mutate input and counts gifts only on arrival", () => {
    const initial = prepared();
    const before = statistics(initial).delivered;
    let s = execute(initial, { type: "dispatch", missionId: "SL-021" });
    expect(main(initial).status).toBe("planned");
    expect(statistics(s).delivered).toBe(before);
    s = execute(s, { type: "advance", minutes: 31 });
    expect(main(s).status).toBe("enroute");
    expect(statistics(s).delivered).toBe(before + 180);
    s = execute(s, { type: "advance", minutes: 1 });
    expect(main(s).status).toBe("completed");
    expect(statistics(s).delivered).toBe(before + 180 + 240);
    expect(s.teams.find((t) => t.id === "comet")!.missionId).toBeNull();
    const delivered = statistics(s).delivered;
    s = execute(s, { type: "advance", minutes: 10 });
    expect(statistics(s).delivered).toBe(delivered);
    assertScenario(s);
  });
  it("requires route approval and a crew", () => {
    expect(() =>
      execute(initialScenario(), { type: "dispatch", missionId: "SL-021" }),
    ).toThrow("Review");
    let s = initialScenario();
    s = execute(s, {
      type: "route",
      missionId: "SL-021",
      path: findRoute(s, "hq", "bell", "safest")!,
      priority: "safest",
    });
    expect(() => execute(s, { type: "dispatch", missionId: "SL-021" })).toThrow(
      "crew",
    );
  });
  it("prevents conflicting crew assignments", () => {
    const s = prepared();
    expect(() =>
      execute(s, { type: "assign", missionId: "SL-028", teamId: "comet" }),
    ).toThrow("unavailable");
    expect(() =>
      execute(s, { type: "assign", missionId: "SL-021", teamId: "holly-team" }),
    ).toThrow();
  });
  it("allows replacement of an unavailable crew at a checkpoint", () => {
    let s = prepared();
    s = execute(s, {
      type: "incident",
      kind: "unavailable",
      missionId: "SL-021",
    });
    expect(teamAvailable(s, "comet", main(s))).toBe(false);
    expect(
      recommendations(s).find((r) => r.missionId === "SL-021")!.title,
    ).toContain("crew unavailable");
    s = execute(s, {
      type: "assign",
      missionId: "SL-021",
      teamId: "aurora-team",
    });
    expect(s.teams.find((t) => t.id === "comet")!.missionId).toBeNull();
    assertScenario(s);
  });
  it("locks an occupied road duration and only replans at a checkpoint", () => {
    let s = execute(prepared(), { type: "dispatch", missionId: "SL-021" });
    s = execute(s, { type: "advance", minutes: 3 });
    expect(main(s).segmentDuration).toBe(12);
    expect(() =>
      execute(s, {
        type: "route",
        missionId: "SL-021",
        path: ["hq", "depot", "frost", "bell"],
        priority: "safest",
      }),
    ).toThrow("current road");
    s = execute(s, {
      type: "incident",
      kind: "roadblock",
      missionId: "SL-021",
    });
    s = execute(s, { type: "advance", minutes: 10 });
    expect(main(s).node).toBe("depot");
    expect(main(s).status).toBe("holding");
    expect(statistics(s).delivered).toBe(920);
  });
  it("produces identical outcomes from identical commands", () => {
    const run = () =>
      execute(execute(prepared(), { type: "dispatch", missionId: "SL-021" }), {
        type: "advance",
        minutes: 40,
      });
    expect(run()).toEqual(run());
  });
  it("tightens a deadline and detects lateness", () => {
    const s = execute(initialScenario(), {
      type: "incident",
      kind: "deadline",
      missionId: "SL-021",
    });
    expect(main(s).deadline).toBe(1100);
    expect(missionMetrics(s, main(s)).buffer).toBe(-4);
    expect(recommendations(s)[0].priority).toBe("critical");
  });
  it("does not manufacture additional gifts or complete production twice", () => {
    const s = execute(initialScenario(), { type: "advance", minutes: 60 });
    expect(s.batches.every((b) => b.ready <= b.quantity)).toBe(true);
    expect(statistics(s).gifts).toBe(1320);
  });
  it("rejects repeated dispatch and already completed edits", () => {
    const s = execute(prepared(), { type: "dispatch", missionId: "SL-021" });
    expect(() => execute(s, { type: "dispatch", missionId: "SL-021" })).toThrow(
      "already underway",
    );
    expect(() =>
      execute(s, { type: "assign", missionId: "SL-019", teamId: "copper" }),
    ).toThrow("complete");
  });
});
describe("Recovery and supply accounting", () => {
  it("restores the previous deadline when an urgent request is lifted", () => {
    let s = execute(initialScenario(), {
      type: "incident",
      kind: "deadline",
      missionId: "SL-021",
    });
    s = execute(s, { type: "resolve", incidentId: s.incidents.at(-1)!.id });
    expect(main(s).deadline).toBe(1125);
  });
  it("does not dispatch more gifts than the workshop has prepared", () => {
    let s = execute(prepared(), { type: "dispatch", missionId: "SL-021" });
    s = execute(s, {
      type: "route",
      missionId: "SL-028",
      path: findRoute(s, "hq", "harbor", "safest")!,
      priority: "safest",
    });
    s = execute(s, { type: "assign", missionId: "SL-028", teamId: "copper" });
    expect(() => execute(s, { type: "dispatch", missionId: "SL-028" })).toThrow(
      "quality-checked",
    );
    s = execute(s, { type: "advance", minutes: 22 });
    expect(() =>
      execute(s, { type: "dispatch", missionId: "SL-028" }),
    ).not.toThrow();
  });
});

describe("Recorded delivery impact", () => {
  it("preserves actual planning snapshots and visited checkpoints through completion", () => {
    let s = prepared();
    expect(main(s).record?.original).toMatchObject({
      minutes: 24,
      exposure: 76,
      path: ["hq", "pine", "frost", "bell"],
    });
    expect(main(s).record?.approved).toMatchObject({
      minutes: 32,
      exposure: 12,
      path: ["hq", "depot", "frost", "bell"],
    });
    s = execute(s, { type: "dispatch", missionId: "SL-021" });
    s = execute(s, { type: "advance", minutes: 35 });
    expect(main(s).record?.dispatchedAt).toBe(1080);
    expect(main(s).completedAt).toBe(1112);
    expect(main(s).record?.visited).toEqual(["hq", "depot", "frost", "bell"]);
    expect(main(s).record?.original.exposure).toBe(76);
    expect(statistics(s).delivered).toBe(1160);
  });
  it("retains the first plan across approvals, without inventing historical records", () => {
    let s = prepared();
    expect(() =>
      execute(s, {
        type: "route",
        missionId: "SL-021",
        path: findRoute(s, "hq", "bell", "fastest")!,
        priority: "fastest",
      }),
    ).toThrow("unsafe");
    s = execute(s, { type: "resolve", incidentId: "I-001" });
    s = execute(s, {
      type: "route",
      missionId: "SL-021",
      path: findRoute(s, "hq", "bell", "fastest")!,
      priority: "fastest",
    });
    expect(main(s).record?.original.exposure).toBe(76);
    expect(main(s).record?.approved.exposure).toBeLessThan(65);
    expect(s.missions.find((m) => m.id === "SL-019")?.record).toBeUndefined();
  });
  it("adds and removes an ambush using actual road exposure", () => {
    let s = initialScenario();
    const before = effectiveRoad(
      s,
      s.roads.find((r) => r.id === "hp")!,
    ).threat;
    s = execute(s, { type: "incident", kind: "ambush", missionId: "SL-021" });
    expect(
      effectiveRoad(
        s,
        s.roads.find((r) => r.id === "hp")!,
      ).threat,
    ).toBe(Math.min(100, before + 68));
    s = execute(s, { type: "resolve", incidentId: s.incidents.at(-1)!.id });
    expect(
      effectiveRoad(
        s,
        s.roads.find((r) => r.id === "hp")!,
      ).threat,
    ).toBe(before);
  });
});

it("keeps the deadline that applied at arrival when an incident is later resolved", () => {
  let s = execute(prepared(), {
    type: "incident",
    kind: "deadline",
    missionId: "SL-021",
  });
  const incidentId = s.incidents.at(-1)!.id;
  s = execute(s, {
    type: "route",
    missionId: "SL-021",
    path: findRoute(s, "hq", "bell", "safest")!,
    priority: "safest",
  });
  s = execute(s, { type: "dispatch", missionId: "SL-021" });
  s = execute(s, { type: "advance", minutes: 32 });
  expect(main(s).completionDeadline).toBe(1100);
  expect(missionMetrics(s, main(s)).buffer).toBe(-12);
  s = execute(s, { type: "resolve", incidentId });
  expect(main(s).deadline).toBe(1125);
  expect(missionMetrics(s, main(s)).buffer).toBe(-12);
});
