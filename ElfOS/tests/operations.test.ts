import { describe, it, expect } from "vitest";
import {
  initialScenario,
  execute,
  statistics,
  assertScenario,
  findRoute,
  globalPlan,
  crewPosition,
  crewTravelMinutes,
  crewRoadMinutes,
  crewRouteMetrics,
  teamAvailable,
} from "../shared/engine";
import { stateSchema, type MissionDraft } from "../shared/schema";
const draft: MissionDraft = {
  name: "Gingerbread evening express",
  origin: "hq",
  destination: "ginger",
  gifts: 80,
  deadline: 1200,
  priority: "balanced",
  teamId: "comet",
};
const stock = () =>
  execute(initialScenario(), { type: "cancel", missionId: "SL-028" });
const created = () => execute(stock(), { type: "create", draft });

describe("mission allocation and lifecycle", () => {
  it("releases only undispatched allocations and keeps completed accounting", () => {
    const before = initialScenario(),
      s = stock();
    expect(statistics(before).unallocated).toBe(0);
    expect(statistics(s).unallocated).toBe(160);
    expect(statistics(s).delivered).toBe(740);
    expect(s.missions.find((m) => m.id === "SL-028")!.status).toBe("cancelled");
    for (const missionId of ["SL-028", "SL-024", "SL-019"])
      expect(() => execute(s, { type: "cancel", missionId })).toThrow();
    expect(before.missions.find((m) => m.id === "SL-028")!.status).toBe(
      "planned",
    );
    assertScenario(s);
  });
  it("rejects excess or invalid allocations, endpoints, deadlines, crews and names atomically", () => {
    expect(() => execute(initialScenario(), { type: "create", draft })).toThrow(
      "unallocated",
    );
    const s = stock(),
      snapshot = structuredClone(s);
    for (const update of [
      { gifts: 161 },
      { gifts: 0 },
      { gifts: 1.5 },
      { origin: "missing" },
      { destination: "hq" },
      { deadline: 1081 },
      { deadline: 1441 },
      { teamId: "holly-team" },
      { name: "  " },
    ])
      expect(() =>
        execute(s, { type: "create", draft: { ...draft, ...update } }),
      ).toThrow();
    expect(s).toEqual(snapshot);
  });
  it("creates a connected mission, dispatches it, delivers once, and releases crew at destination", () => {
    let s = created();
    const m = s.missions.at(-1)!;
    expect(m.origin).toBe("hq");
    expect(m.confirmed).toBe(true);
    expect(statistics(s).unallocated).toBe(80);
    expect(teamAvailable(s, "comet")).toBe(false);
    expect(() =>
      execute(s, { type: "assign", missionId: "SL-021", teamId: "comet" }),
    ).toThrow();
    s = execute(s, { type: "dispatch", missionId: m.id });
    expect(statistics(s).delivered).toBe(740);
    s = execute(s, { type: "advance", minutes: 60 });
    expect(s.missions.at(-1)!.status).toBe("completed");
    expect(statistics(s).delivered).toBe(1000);
    expect(s.teams.find((t) => t.id === "comet")).toMatchObject({
      node: "ginger",
      missionId: null,
    });
    s = execute(s, { type: "advance", minutes: 20 });
    expect(statistics(s).delivered).toBe(1000);
    assertScenario(stateSchema.parse(s));
  });
  it("cancellation releases reserved crew and cannot be edited or incident-targeted", () => {
    let s = created();
    const id = s.missions.at(-1)!.id;
    s = execute(s, { type: "cancel", missionId: id });
    expect(statistics(s).unallocated).toBe(160);
    expect(teamAvailable(s, "comet")).toBe(true);
    for (const type of ["dispatch", "assign", "incident"] as const)
      expect(() =>
        execute(
          s,
          type === "assign"
            ? { type, missionId: id, teamId: "comet" }
            : type === "incident"
              ? { type, missionId: id, kind: "ambush" }
              : { type, missionId: id },
        ),
      ).toThrow();
  });
  it("rejects unreachable destinations and routes unsafe for dispatch", () => {
    const s = stock();
    s.roads.forEach((r) => {
      if (r.from === "ginger" || r.to === "ginger") r.blocked = true;
    });
    expect(() => execute(s, { type: "create", draft })).toThrow("safe");
  });
  it("asserts supply invariants and scenario isolation", () => {
    const s = created();
    s.missions.at(-1)!.gifts = 9999;
    expect(() => assertScenario(s)).toThrow("allocations");
    expect(statistics(initialScenario()).gifts).toBe(1320);
  });
});
describe("crew movement and specializations", () => {
  it("travels actual roads, locks the crew, interpolates its position, arrives and releases it", () => {
    let s = execute(initialScenario(), {
      type: "reposition",
      teamId: "copper",
      destination: "depot",
    });
    const t = () => s.teams.find((t) => t.id === "copper")!;
    const initial = crewPosition(s, t());
    expect(crewTravelMinutes(s, t())).toBe(10);
    expect(teamAvailable(s, "copper")).toBe(false);
    expect(() =>
      execute(s, { type: "assign", missionId: "SL-028", teamId: "copper" }),
    ).toThrow();
    s = execute(s, { type: "advance", minutes: 5 });
    expect(crewPosition(s, t()).x).toBeGreaterThan(initial.x);
    expect(t().node).toBe("hq");
    expect(() =>
      execute(s, { type: "stop-reposition", teamId: "copper" }),
    ).toThrow("current road");
    s = execute(s, { type: "advance", minutes: 5 });
    expect(t().node).toBe("depot");
    expect(t().reposition).toBeUndefined();
    expect(teamAvailable(s, "copper")).toBe(true);
    assertScenario(s);
  });
  it("preserves occupied road duration, holds at new closures and can stop at a checkpoint", () => {
    let s = execute(initialScenario(), {
      type: "reposition",
      teamId: "comet",
      destination: "bell",
    });
    s = execute(s, { type: "advance", minutes: 1 });
    const t = s.teams.find((t) => t.id === "comet")!;
    const p = t.reposition!;
    const locked = p.segmentDuration;
    const nextRoad = s.roads.find(
      (r) =>
        (r.from === p.route[1] && r.to === p.route[2]) ||
        (r.to === p.route[1] && r.from === p.route[2]),
    )!;
    nextRoad.blocked = true;
    const first = s.roads.find(
      (r) =>
        (r.from === p.route[0] && r.to === p.route[1]) ||
        (r.to === p.route[0] && r.from === p.route[1]),
    )!;
    first.snow = 5;
    s = execute(s, { type: "advance", minutes: locked });
    expect(s.teams.find((t) => t.id === "comet")!.reposition!.status).toBe(
      "holding",
    );
    s = execute(s, { type: "stop-reposition", teamId: "comet" });
    expect(teamAvailable(s, "comet")).toBe(true);
    assertScenario(s);
  });
  it("does not reposition a committed or unavailable crew and blocks midnight overrun", () => {
    expect(() =>
      execute(initialScenario(), {
        type: "reposition",
        teamId: "holly-team",
        destination: "hq",
      }),
    ).toThrow("committed");
    let s = initialScenario();
    s.teams[0].available = false;
    expect(() =>
      execute(s, { type: "reposition", teamId: "comet", destination: "depot" }),
    ).toThrow();
    s = initialScenario();
    s.clock = 1439;
    expect(() =>
      execute(s, { type: "reposition", teamId: "comet", destination: "depot" }),
    ).toThrow("midnight");
  });
  it("applies all four stated reposition benefits and agrees between preview and simulation", () => {
    const s = initialScenario();
    const road = {
      ...s.roads[0],
      from: "hq",
      to: "depot",
      minutes: 10,
      snow: 1,
      blocked: false,
    };
    const team = s.teams[0];
    expect(
      crewRoadMinutes(s, { ...team, specialty: "Rapid response" }, road),
    ).toBe(19);
    expect(
      crewRoadMinutes(s, { ...team, specialty: "Mountain operations" }, road),
    ).toBe(15);
    expect(
      crewRoadMinutes(s, { ...team, specialty: "Workshop logistics" }, road),
    ).toBe(18);
    expect(
      crewRoadMinutes(
        s,
        { ...team, specialty: "Village deliveries" },
        { ...road, to: "ginger" },
      ),
    ).toBe(19);
    for (const t of s.teams.filter((t) => !t.missionId)) {
      const route = findRoute(s, t.node, "bell", "balanced", true, t)!;
      const minutes = crewRouteMetrics(s, t, route).minutes;
      let next = execute(s, {
        type: "reposition",
        teamId: t.id,
        destination: "bell",
      });
      next = execute(next, { type: "advance", minutes });
      expect(next.teams.find((x) => x.id === t.id)!.node).toBe("bell");
      expect(next.teams.find((x) => x.id === t.id)!.reposition).toBeUndefined();
    }
  });
});
describe("coordinated fleet planning", () => {
  it("is deterministic, preserves commitments, reserves crews once and applies actual routes", () => {
    const s = initialScenario(),
      plan = globalPlan(s);
    expect(globalPlan(s)).toEqual(plan);
    const proposals = plan.rows.filter((r) => r.status === "proposed");
    expect(proposals).toHaveLength(2);
    expect(new Set(proposals.map((r) => r.teamId)).size).toBe(2);
    expect(proposals.every((r) => r.exposure < 65 && r.buffer >= 0)).toBe(true);
    expect(
      proposals.find((r) => r.missionId === "SL-028")!.wait,
    ).toBeGreaterThan(0);
    const after = execute(s, { type: "apply-plan", token: plan.token });
    expect(after.missions.find((m) => m.id === "SL-024")).toEqual(
      s.missions.find((m) => m.id === "SL-024"),
    );
    for (const r of proposals)
      expect(after.missions.find((m) => m.id === r.missionId)).toMatchObject({
        route: r.path,
        teamId: r.teamId,
        confirmed: true,
        status: "planned",
      });
    expect(statistics(after).delivered).toBe(740);
    assertScenario(after);
  });
  it("rejects stale plans after time, conditions, reset revision changes, and same-revision content changes", () => {
    const s = initialScenario(),
      token = globalPlan(s).token;
    const states = [
      execute(s, { type: "advance", minutes: 1 }),
      execute(s, { type: "incident", kind: "blizzard", missionId: "SL-021" }),
      execute(s, { type: "cancel", missionId: "SL-028" }),
    ];
    const other = structuredClone(s);
    other.teams[0].available = false;
    states.push(other);
    for (const state of states) {
      const before = structuredClone(state);
      expect(() => execute(state, { type: "apply-plan", token })).toThrow(
        "stale",
      );
      expect(state).toEqual(before);
    }
    const applied = execute(s, { type: "apply-plan", token });
    expect(() =>
      execute(initialScenario(), {
        type: "apply-plan",
        token: globalPlan(applied).token,
      }),
    ).toThrow("stale");
  });
  it("reserves a remote crew, moves it to origin, and prevents dispatch before arrival", () => {
    let s = stock();
    s.teams
      .filter((t) => t.id !== "copper")
      .forEach((t) => (t.available = false));
    s.teams.find((t) => t.id === "copper")!.node = "depot";
    const p = globalPlan(s);
    expect(p.rows[0].reposition.length).toBeGreaterThan(1);
    s = execute(s, { type: "apply-plan", token: p.token });
    expect(() => execute(s, { type: "dispatch", missionId: "SL-021" })).toThrow(
      "crew",
    );
    expect(s.teams.find((t) => t.id === "copper")!.missionId).toBe("SL-021");
    const travel = crewTravelMinutes(
      s,
      s.teams.find((t) => t.id === "copper")!,
    );
    s = execute(s, { type: "advance", minutes: travel });
    expect(() =>
      execute(s, { type: "dispatch", missionId: "SL-021" }),
    ).not.toThrow();
    assertScenario(s);
  });
  it("explains resource and road constraints without inventing assignments", () => {
    const s = initialScenario();
    s.teams.forEach((t) => (t.available = false));
    expect(
      globalPlan(s).rows.filter((r) => r.status === "proposed"),
    ).toHaveLength(0);
    expect(() =>
      execute(s, { type: "apply-plan", token: globalPlan(s).token }),
    ).toThrow("No feasible");
    const blocked = initialScenario();
    blocked.roads.forEach((r) => (r.blocked = true));
    expect(
      globalPlan(blocked).rows.find((r) => r.missionId === "SL-021")!.reason,
    ).toContain("No safe");
  });
  it("accepts the same canonical plan through schema parsing and preserves delivery totals", () => {
    const s = initialScenario(),
      p = globalPlan(s);
    const result = execute(stateSchema.parse(JSON.parse(JSON.stringify(s))), {
      type: "apply-plan",
      token: p.token,
    });
    expect(statistics(result).delivered).toBe(740);
  });
});

it("keeps crew event attribution after reassignment and cancellation", () => {
  let s = created();
  const id = s.missions.at(-1)!.id;
  s = execute(s, { type: "assign", missionId: id, teamId: "copper" });
  s = execute(s, { type: "cancel", missionId: id });
  expect(
    s.events.some((e) => e.title === "Mission created" && e.teamId === "comet"),
  ).toBe(true);
  expect(
    s.events.some(
      (e) => e.title === "Crew reservation released" && e.teamId === "comet",
    ),
  ).toBe(true);
  expect(s.events.at(-1)!.teamId).toBe("copper");
});
