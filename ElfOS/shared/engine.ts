import { initialScenario, CHRISTMAS_DEADLINE } from "./scenario";
import type {
  Scenario,
  Mission,
  Road,
  Priority,
  Command,
  IncidentKind,
  Team,
} from "./schema";
import { missionDraftSchema } from "./schema";
export { initialScenario };
export class DomainError extends Error {}
export interface RouteMetrics {
  feasible: boolean;
  minutes: number;
  exposure: number;
  snowMinutes: number;
  blocked: string[];
  buffer: number;
}
export interface RouteOption {
  priority: Priority;
  path: string[];
  metrics: RouteMetrics;
}
export function roadBetween(s: Scenario, a: string, b: string) {
  return s.roads.find(
    (r) => (r.from === a && r.to === b) || (r.from === b && r.to === a),
  );
}
export function effectiveRoad(s: Scenario, road: Road) {
  const incidents = s.incidents.filter(
    (i) => !i.resolved && i.roadId === road.id,
  );
  const snow =
    road.snow + (incidents.some((i) => i.kind === "blizzard") ? 1.5 : 0);
  return {
    ...road,
    snow,
    minutes: Math.ceil(road.minutes * (1 + snow)),
    threat: Math.min(
      100,
      road.threat + (incidents.some((i) => i.kind === "ambush") ? 68 : 0),
    ),
    blocked: road.blocked || incidents.some((i) => i.kind === "roadblock"),
  };
}
export function teamAvailable(s: Scenario, teamId: string, mission?: Mission) {
  const team = s.teams.find((t) => t.id === teamId);
  return (
    !!team &&
    team.available &&
    !team.reposition &&
    !s.incidents.some(
      (i) => !i.resolved && i.kind === "unavailable" && i.teamId === team.id,
    ) &&
    (!team.missionId || team.missionId === mission?.id) &&
    (!mission || team.node === mission.node)
  );
}
export function routeMetrics(
  s: Scenario,
  path: string[],
  deadline = CHRISTMAS_DEADLINE,
): RouteMetrics {
  let minutes = 0,
    exposure = 0,
    snowMinutes = 0;
  const blocked: string[] = [];
  let feasible =
    path.length > 0 && path.every((n) => s.nodes.some((x) => x.id === n));
  for (let i = 0; i < path.length - 1; i++) {
    const base = roadBetween(s, path[i], path[i + 1]);
    if (!base) {
      feasible = false;
      continue;
    }
    const road = effectiveRoad(s, base);
    if (road.blocked) {
      blocked.push(road.id);
      feasible = false;
    }
    minutes += road.minutes;
    snowMinutes += road.minutes - base.minutes;
    exposure = Math.max(exposure, road.threat);
  }
  return {
    feasible,
    minutes,
    exposure,
    snowMinutes,
    blocked,
    buffer: deadline - s.clock - minutes,
  };
}
export function missionMetrics(s: Scenario, m: Mission): RouteMetrics {
  if (m.status === "completed")
    return {
      feasible: true,
      minutes: 0,
      exposure: 0,
      snowMinutes: 0,
      blocked: [],
      buffer: (m.completionDeadline ?? m.deadline) - (m.completedAt ?? s.clock),
    };
  if (m.segmentElapsed > 0 && m.route.length > 1) {
    const rest = routeMetrics(s, m.route.slice(1), m.deadline);
    const remaining = m.segmentDuration - m.segmentElapsed;
    return {
      ...rest,
      minutes: rest.minutes + remaining,
      buffer: rest.buffer - remaining,
    };
  }
  return routeMetrics(s, m.route, m.deadline);
}
export function findRoute(
  s: Scenario,
  start: string,
  end: string,
  priority: Priority,
  safeOnly = false,
  crew?: Team,
): string[] | null {
  const distance = new Map(s.nodes.map((n) => [n.id, Infinity]));
  if (!distance.has(start) || !distance.has(end)) return null;
  const previous = new Map<string, string>(),
    remaining = new Set(distance.keys());
  distance.set(start, 0);
  while (remaining.size) {
    const current = [...remaining].sort(
      (a, b) => distance.get(a)! - distance.get(b)! || a.localeCompare(b),
    )[0];
    if (!Number.isFinite(distance.get(current)!)) break;
    if (current === end) {
      const path = [end];
      while (previous.has(path[0])) path.unshift(previous.get(path[0])!);
      return path;
    }
    remaining.delete(current);
    for (const base of s.roads.filter(
      (r) => r.from === current || r.to === current,
    )) {
      const road = effectiveRoad(s, base);
      if (road.blocked || (safeOnly && road.threat >= 65)) continue;
      const next = road.from === current ? road.to : road.from;
      const cost =
        (crew ? crewRoadMinutes(s, crew, base, current) : road.minutes) +
        road.threat *
          (priority === "safest" ? 0.6 : priority === "balanced" ? 0.2 : 0);
      const candidate = distance.get(current)! + cost;
      if (remaining.has(next) && candidate < distance.get(next)!) {
        distance.set(next, candidate);
        previous.set(next, current);
      }
    }
  }
  return null;
}
export function alternatives(s: Scenario, m: Mission): RouteOption[] {
  return [false, true]
    .flatMap((safeOnly) =>
      (["fastest", "safest", "balanced"] as Priority[]).flatMap((priority) => {
        const start = m.segmentElapsed > 0 ? m.route[1] : m.node;
        const path = findRoute(s, start, m.destination, priority, safeOnly);
        const checkpointWait =
          m.segmentElapsed > 0 ? m.segmentDuration - m.segmentElapsed : 0;
        const metrics = path && routeMetrics(s, path, m.deadline);
        return path
          ? [
              {
                priority,
                path,
                metrics: {
                  ...metrics!,
                  minutes: metrics!.minutes + checkpointWait,
                  buffer: metrics!.buffer - checkpointWait,
                },
              },
            ]
          : [];
      }),
    )
    .filter(
      (option, index, all) =>
        all.findIndex((o) => o.path.join("/") === option.path.join("/")) ===
        index,
    );
}
export const plural = (
  count: number,
  singular: string,
  pluralForm = singular + "s",
) => (count === 1 ? singular : pluralForm);
export function crewOperational(s: Scenario, t: Team) {
  return (
    t.available &&
    !s.incidents.some(
      (i) => !i.resolved && i.kind === "unavailable" && i.teamId === t.id,
    )
  );
}
/** Physical cargo is consumed at dispatch, never by a soft planning reservation. */
export function cargoLedger(s: Scenario) {
  const ready = s.batches.reduce((n, b) => n + b.ready, 0);
  const committed = s.missions
    .filter((m) => ["enroute", "holding", "completed"].includes(m.status))
    .reduce((n, m) => n + m.gifts, 0);
  return { ready, committed, available: ready - committed };
}
export function cargoReady(s: Scenario, m: Mission) {
  return m.status !== "planned" || cargoLedger(s).available >= m.gifts;
}
export function needsReview(s: Scenario, m: Mission) {
  if (m.confirmed || ["completed", "cancelled"].includes(m.status))
    return false;
  return (
    m.reviewRequired ??
    (m.status === "holding" ||
      !!m.record ||
      s.incidents.some(
        (i) =>
          i.id !== "I-001" &&
          (i.missionId === m.id ||
            (i.roadId !== null &&
              m.route.some(
                (node, index) =>
                  index < m.route.length - 1 &&
                  roadBetween(s, node, m.route[index + 1])?.id === i.roadId,
              ))),
      ))
  );
}
export function crewMovementReady(s: Scenario, t: Team) {
  const p = t.reposition;
  if (!p) return crewOperational(s, t);
  const metrics = crewRouteMetrics(
    s,
    t,
    p.segmentElapsed > 0 ? p.route.slice(1) : p.route,
  );
  return (
    crewOperational(s, t) &&
    p.status !== "holding" &&
    metrics.feasible &&
    metrics.exposure < 65
  );
}
export function missionCrewState(s: Scenario, m: Mission) {
  const t = s.teams.find((t) => t.id === m.teamId);
  if (!t) return "No crew assigned";
  if (!crewOperational(s, t)) return "Assigned crew unavailable";
  if (t.reposition)
    return crewMovementReady(s, t)
      ? "Reserved crew repositioning to checkpoint"
      : "Reserved crew needs repositioning clearance";
  if (t.node !== m.node) return "Assigned crew awaiting arrival at checkpoint";
  return m.status === "enroute" ? "Crew delivering" : "Crew ready for dispatch";
}
/** Shared conditional timeline. Fleet planning supplies its cumulative soft stock claim. */
export function deliveryProjection(
  s: Scenario,
  m: Mission,
  options: {
    path?: string[];
    crew?: Team;
    stockNeeded?: number;
    repositionMinutes?: number;
  } = {},
) {
  const metrics = options.path
    ? routeMetrics(s, options.path, m.deadline)
    : missionMetrics(s, m);
  const crew = options.crew ?? s.teams.find((t) => t.id === m.teamId);
  const blockers: string[] = [],
    conditions: string[] = [];
  if (!metrics.feasible) blockers.push("Route disconnected or blocked");
  else if (metrics.exposure >= 65)
    blockers.push("Route exceeds the safety limit");
  const wait =
    m.status === "planned"
      ? readyWait(s, options.stockNeeded ?? cargoLedger(s).committed + m.gifts)
      : 0;
  if (wait > 1440 - s.clock)
    blockers.push("Production cannot supply this cargo before midnight");
  let crewWait =
    options.repositionMinutes ??
    (crew?.reposition ? crewTravelMinutes(s, crew) : 0);
  if (crew) {
    if (!crewOperational(s, crew)) blockers.push("Assigned crew unavailable");
    else if (crew.reposition && !crewMovementReady(s, crew))
      blockers.push("Crew repositioning requires clearance");
    else if (
      !crew.reposition &&
      crew.node !== m.node &&
      options.repositionMinutes === undefined
    )
      blockers.push("Crew is not at the departure checkpoint");
    if (crew.missionId && crew.missionId !== m.id)
      blockers.push("Crew committed to another mission");
  } else if (s.teams.some((t) => teamAvailable(s, t.id, m)))
    conditions.push("Assign an available crew at this checkpoint");
  else {
    blockers.push("No crew ready at this checkpoint; review fleet planning");
    crewWait = 0;
  }
  if (!m.confirmed || options.path)
    conditions.push(
      m.segmentElapsed > 0
        ? "Approve recovery at the next checkpoint"
        : "Approve the route before dispatch",
    );
  if (m.status === "holding")
    conditions.push("Resume the mission after clearance");
  const delay = Math.max(wait, crewWait);
  const checkpointWait =
    options.path && m.segmentElapsed > 0
      ? m.segmentDuration - m.segmentElapsed
      : 0;
  const departure = blockers.length
    ? null
    : s.clock + Math.max(delay, checkpointWait);
  const arrival = departure === null ? null : departure + metrics.minutes;
  return {
    travelMinutes: metrics.minutes,
    productionWait: wait > 1440 - s.clock ? null : wait,
    crewWait,
    checkpointWait,
    departure,
    arrival,
    buffer: arrival === null ? null : m.deadline - arrival,
    blockers,
    conditions,
  };
}
export function missionIssue(s: Scenario, m: Mission): string | null {
  if (m.status === "completed" || m.status === "cancelled") return null;
  const metric = missionMetrics(s, m);
  if (!metric.feasible) return "Road closed on planned route";
  const crew = s.teams.find((t) => t.id === m.teamId);
  if (crew && !crewOperational(s, crew)) return "Assigned crew unavailable";
  if (crew?.reposition && !crewMovementReady(s, crew))
    return "Crew repositioning requires clearance";
  if (crew && !crew.reposition && crew.node !== m.node)
    return "Assigned crew awaiting arrival at checkpoint";
  if (metric.buffer < 0) return "Projected arrival after deadline";
  if (metric.exposure >= 45) return "Goblin exposure on planned route";
  if (needsReview(s, m)) return "Route approval requires review";
  const projection = deliveryProjection(s, m);
  if (projection.buffer !== null && projection.buffer < 0)
    return "Projected arrival after deadline";
  if (projection.productionWait === null)
    return "Production cannot meet this delivery";
  if (m.status === "holding") return "Awaiting recovery clearance";
  return null;
}
export interface Recommendation {
  missionId: string;
  title: string;
  reason: string;
  priority: "critical" | "attention" | "ready";
  score: number;
  route: RouteOption | null;
  teamId: string | null;
}
export function recommendations(s: Scenario): Recommendation[] {
  return s.missions
    .filter((m) => m.status !== "completed" && m.status !== "cancelled")
    .flatMap((m) => {
      const metrics = missionMetrics(s, m),
        issue = missionIssue(s, m);
      if (!issue && m.status === "enroute") return [];
      const options = alternatives(s, m).filter(
        (o) => o.metrics.feasible && o.metrics.exposure < 65,
      );
      const buffer = (o: RouteOption) =>
        deliveryProjection(s, m, { path: o.path }).buffer ?? o.metrics.buffer;
      const viable = options.filter((o) => buffer(o) >= 0);
      const route =
        (viable.length ? viable : options).sort(
          (a, b) =>
            a.metrics.exposure +
              Math.max(0, -buffer(a)) * 8 -
              (b.metrics.exposure + Math.max(0, -buffer(b)) * 8) ||
            a.metrics.minutes - b.metrics.minutes,
        )[0] ?? null;
      const team = s.teams.find((t) => teamAvailable(s, t.id, m));
      const projection =
        route && deliveryProjection(s, m, { path: route.path });
      let reason = route
        ? "A " +
          route.metrics.minutes +
          "-minute route with " +
          route.metrics.exposure +
          "/100 peak exposure. " +
          (projection!.buffer !== null
            ? projection!.buffer >= 0
              ? projection!.buffer + " minutes before the deadline."
              : Math.abs(projection!.buffer) +
                " minutes after the deadline. Review the deadline, production wait and crew travel below."
            : "Arrival cannot be estimated until the constraints below are cleared.")
        : findRoute(s, m.node, m.destination, "fastest")
          ? "No acceptable route below the 65-point safety limit. Review the threats on the remaining approaches."
          : "All approaches are closed or disconnected. Review roadblocks and network access.";
      if (projection) {
        if (projection.productionWait)
          reason += " Production wait: " + projection.productionWait + " min.";
        if (projection.crewWait)
          reason +=
            " Reserved crew arrives in " +
            projection.crewWait +
            " min; wait at the checkpoint.";
        reason +=
          " " + [...projection.blockers, ...projection.conditions].join(". ");
      }
      if (m.segmentElapsed > 0)
        reason =
          "The crew will finish its current road before a new route can be applied. " +
          reason;
      if (!team && !m.teamId)
        reason += " No crew is available at this checkpoint.";
      return [
        {
          missionId: m.id,
          title:
            issue ||
            (m.teamId
              ? missionCrewState(s, m)
              : "Ready for a little Christmas magic"),
          reason,
          priority:
            !metrics.feasible || metrics.buffer < 0
              ? ("critical" as const)
              : issue
                ? ("attention" as const)
                : ("ready" as const),
          score:
            (!metrics.feasible ? 10000 : 0) +
            Math.max(0, -metrics.buffer) * 100 +
            metrics.exposure * 10 +
            m.gifts,
          route,
          teamId: team?.id ?? null,
        },
      ];
    })
    .sort((a, b) => b.score - a.score);
}
export function statistics(s: Scenario) {
  const gifts = s.missions
    .filter((m) => m.status !== "cancelled")
    .reduce((n, m) => n + m.gifts, 0);
  const delivered = s.missions
    .filter((m) => m.status === "completed")
    .reduce((n, m) => n + m.gifts, 0);
  const atRisk = s.missions.filter((m) => missionIssue(s, m));
  const productionTotal = s.batches.reduce((n, b) => n + b.quantity, 0),
    productionReady = s.batches.reduce((n, b) => n + b.ready, 0);
  const complete = productionReady === productionTotal && delivered === gifts;
  return {
    gifts,
    delivered,
    outstanding: gifts - delivered,
    complete,
    atRisk,
    atRiskGifts: atRisk.reduce((n, m) => n + m.gifts, 0),
    active: s.missions.filter((m) => m.status === "enroute").length,
    available: s.teams.filter((t) => teamAvailable(s, t.id)).length,
    elves: s.teams.reduce((n, t) => n + t.members.length, 0),
    productionTotal,
    productionReady,
    unallocated: productionTotal - gifts,
    repositioning: s.teams.filter((t) => t.reposition).length,
    readiness: Math.min(
      complete ? 100 : 99,
      Math.round(
        ((productionTotal ? productionReady / productionTotal : 1) * 0.45 +
          (gifts ? delivered / gifts : 1) * 0.55) *
          100,
      ),
    ),
  };
}
function event(
  s: Scenario,
  title: string,
  detail: string,
  missionId: string | null,
  kind: Scenario["events"][number]["kind"],
  teamId?: string,
) {
  teamId ??= s.missions.find((m) => m.id === missionId)?.teamId ?? undefined;
  s.events.push({
    id: "E-" + s.revision + "-" + s.clock + "-" + s.events.length,
    at: s.clock,
    title,
    detail,
    missionId,
    kind,
    ...(teamId ? { teamId } : {}),
  });
  s.events = s.events.slice(-400);
}
function getMission(s: Scenario, id: string) {
  const m = s.missions.find((m) => m.id === id);
  if (!m) throw new DomainError("Mission not found.");
  return m;
}
function editable(m: Mission) {
  if (m.status === "completed" || m.status === "cancelled")
    throw new DomainError("This mission is already complete.");
  if (m.segmentElapsed > 0)
    throw new DomainError("Finish the current road before changing the plan.");
}
function complete(s: Scenario, m: Mission) {
  m.status = "completed";
  m.completedAt = s.clock;
  m.completionDeadline = m.deadline;
  m.segmentElapsed = 0;
  m.segmentDuration = 0;
  if (m.teamId) {
    const team = s.teams.find((t) => t.id === m.teamId)!;
    team.missionId = null;
    team.node = m.destination;
  }
  event(
    s,
    m.name + " completed",
    m.gifts +
      " gifts delivered to " +
      s.nodes.find((n) => n.id === m.destination)!.name +
      ".",
    m.id,
    "delivery",
  );
}
export function execute(input: Scenario, command: Command): Scenario {
  if (command.type === "apply-plan")
    return applyGlobalPlan(input, command.token);
  const s = structuredClone(input);
  s.revision++;
  if (command.type === "advance") {
    for (
      let tick = 0;
      tick < command.minutes && s.clock < CHRISTMAS_DEADLINE;
      tick++
    ) {
      s.clock++;
      for (const b of s.batches)
        b.ready = Math.min(b.quantity, b.ready + b.perMinute);
      advanceCrews(s);
      for (const m of s.missions.filter((m) => m.status === "enroute")) {
        if (m.route.length <= 1) {
          complete(s, m);
          continue;
        }
        if (m.segmentElapsed === 0) {
          const base = roadBetween(s, m.route[0], m.route[1]);
          const r = base && effectiveRoad(s, base);
          if (
            !r ||
            r.blocked ||
            r.threat >= 65 ||
            !m.confirmed ||
            !m.teamId ||
            !teamAvailable(s, m.teamId, m)
          ) {
            m.status = "holding";
            m.confirmed = false;
            event(
              s,
              "Mission holding at checkpoint",
              "North Star has requested a recovery plan before the next road.",
              m.id,
              "incident",
            );
            continue;
          }
          m.segmentDuration = r.minutes;
        }
        m.segmentElapsed++;
        if (m.segmentElapsed >= m.segmentDuration) {
          m.route.shift();
          m.node = m.route[0];
          if (m.record) m.record.visited.push(m.node);
          m.segmentElapsed = 0;
          m.segmentDuration = 0;
          if (m.teamId) s.teams.find((t) => t.id === m.teamId)!.node = m.node;
          if (m.node === m.destination) complete(s, m);
        }
      }
    }
  } else if (command.type === "create") {
    const parsed = missionDraftSchema.safeParse(command.draft);
    if (!parsed.success)
      throw new DomainError(
        "Enter a valid mission name, quantity and deadline.",
      );
    const d = parsed.data;
    if (s.missions.length >= 30)
      throw new DomainError(
        "Mission capacity reached. Reset to begin another night.",
      );
    if (d.origin === d.destination)
      throw new DomainError(
        "Choose different origin and destination checkpoints.",
      );
    if (d.gifts > statistics(s).unallocated)
      throw new DomainError(
        "Not enough unallocated gifts. Cancel an undispatched mission to release its allocation.",
      );
    const route = findRoute(s, d.origin, d.destination, d.priority, true);
    if (!route) throw new DomainError("No safe, connected route is available.");
    const metrics = routeMetrics(s, route, d.deadline);
    if (
      d.deadline <= s.clock ||
      metrics.buffer < readyWait(s, cargoLedger(s).committed + d.gifts)
    )
      throw new DomainError(
        "Choose a feasible deadline after production waiting and travel.",
      );
    let serial = s.revision;
    while (s.missions.some((m) => m.id === "SL-N" + serial)) serial++;
    const m: Mission = {
      id: "SL-N" + serial,
      ...d,
      node: d.origin,
      status: "planned",
      route,
      segmentElapsed: 0,
      segmentDuration: 0,
      confirmed: true,
      completedAt: null,
    };
    if (d.teamId) {
      if (!teamAvailable(s, d.teamId, m))
        throw new DomainError("Choose an available crew at the origin.");
      s.teams.find((t) => t.id === d.teamId)!.missionId = m.id;
    }
    s.missions.push(m);
    event(
      s,
      "Mission created",
      d.gifts +
        " gifts allocated to " +
        d.name +
        ". Safe route approved; dispatch remains your decision.",
      m.id,
      "mission",
    );
  } else if (command.type === "cancel") {
    const m = getMission(s, command.missionId);
    if (m.status !== "planned")
      throw new DomainError("Only an undispatched mission can be cancelled.");
    const releasedCrew = m.teamId;
    if (m.teamId) s.teams.find((t) => t.id === m.teamId)!.missionId = null;
    m.teamId = null;
    m.status = "cancelled";
    m.confirmed = false;
    event(
      s,
      "Mission cancelled",
      m.gifts +
        " gifts released to unallocated stock. Delivered totals unchanged.",
      m.id,
      "mission",
      releasedCrew ?? undefined,
    );
  } else if (
    command.type === "reposition" ||
    command.type === "stop-reposition"
  ) {
    const t = s.teams.find((t) => t.id === command.teamId);
    if (!t) throw new DomainError("Crew not found.");
    if (t.reposition?.segmentElapsed)
      throw new DomainError(
        "Finish the current road before changing crew movement.",
      );
    if (command.type === "stop-reposition") {
      if (!t.reposition)
        throw new DomainError("This crew is not repositioning.");
      delete t.reposition;
      if (t.missionId) {
        getMission(s, t.missionId).teamId = null;
        t.missionId = null;
      }
      event(
        s,
        "Crew reposition cancelled",
        t.name + " remains at its checkpoint.",
        null,
        "team",
        t.id,
      );
    } else {
      const check = structuredClone(s);
      delete check.teams.find((x) => x.id === t.id)!.reposition;
      if (!teamAvailable(check, t.id))
        throw new DomainError(
          "This crew is unavailable or committed to a mission.",
        );
      startReposition(s, t, command.destination);
    }
  } else if (command.type === "resolve") {
    const incident = s.incidents.find((i) => i.id === command.incidentId);
    if (!incident || incident.resolved)
      throw new DomainError("This incident has already been resolved.");
    incident.resolved = true;
    if (
      incident.kind === "deadline" &&
      incident.previousDeadline !== null &&
      incident.missionId
    )
      getMission(s, incident.missionId).deadline = incident.previousDeadline;
    event(
      s,
      "Incident resolved",
      incident.title + ". Route conditions have been recalculated.",
      incident.missionId,
      "incident",
    );
  } else if (command.type === "incident") {
    const m = getMission(s, command.missionId);
    if (m.status === "completed" || m.status === "cancelled")
      throw new DomainError("Choose an unfinished mission.");
    const road =
      roadBetween(
        s,
        m.route[m.segmentElapsed > 0 ? 1 : 0],
        m.route[m.segmentElapsed > 0 ? 2 : 1],
      ) ?? roadBetween(s, m.route[0], m.route[1]);
    const names: Record<IncidentKind, string> = {
      ambush: "Goblin ambush",
      blizzard: "Blizzard front",
      roadblock: "Roadblock reported",
      unavailable: "Crew unavailable",
      deadline: "Urgent delivery deadline",
    };
    const team =
      s.teams.find((t) => t.id === m.teamId) ??
      s.teams.find((t) => teamAvailable(s, t.id, m));
    if (command.kind === "unavailable" && !team)
      throw new DomainError("No crew at this checkpoint to affect.");
    if (["ambush", "blizzard", "roadblock"].includes(command.kind) && !road)
      throw new DomainError("No remaining road to affect.");
    const targetRoad = ["ambush", "blizzard", "roadblock"].includes(
      command.kind,
    )
      ? road!.id
      : null;
    if (
      s.incidents.some(
        (i) =>
          !i.resolved &&
          i.kind === command.kind &&
          (targetRoad
            ? i.roadId === targetRoad
            : command.kind === "unavailable"
              ? i.teamId === team?.id
              : i.missionId === m.id),
      )
    )
      throw new DomainError("This incident is already active here.");
    if (s.incidents.length >= 100)
      throw new DomainError(
        "Scenario incident limit reached. Reset to begin another exercise.",
      );
    const previousDeadline = command.kind === "deadline" ? m.deadline : null;
    if (command.kind === "deadline")
      m.deadline = Math.max(s.clock + 5, m.deadline - 25);
    const detail =
      command.kind === "deadline"
        ? "The mission now has a tighter delivery window."
        : command.kind === "unavailable"
          ? team!.name +
            " is temporarily unavailable. Find a replacement at the checkpoint."
          : s.nodes.find((n) => n.id === road!.from)!.name +
            " → " +
            s.nodes.find((n) => n.id === road!.to)!.name +
            ": " +
            (command.kind === "blizzard"
              ? "snow adds 150% of base travel time."
              : command.kind === "roadblock"
                ? "road closed to deliveries."
                : "goblin exposure increased by 68 points.");
    s.incidents.push({
      id: "I-" + s.revision,
      kind: command.kind,
      title: names[command.kind],
      detail,
      roadId: targetRoad,
      teamId: command.kind === "unavailable" ? team!.id : null,
      missionId: m.id,
      at: s.clock,
      resolved: false,
      previousDeadline,
    });
    for (const affected of s.missions)
      if (
        affected.status !== "completed" &&
        affected.status !== "cancelled" &&
        (targetRoad
          ? affected.route.some(
              (n, i) =>
                i < affected.route.length - 1 &&
                roadBetween(s, n, affected.route[i + 1])?.id === targetRoad,
            )
          : affected.id === m.id)
      ) {
        affected.confirmed = false;
        affected.reviewRequired = true;
      }
    event(s, names[command.kind], detail, m.id, "incident");
  } else {
    const m = getMission(s, command.missionId);
    editable(m);
    if (command.type === "assign") {
      if (!teamAvailable(s, command.teamId, m))
        throw new DomainError(
          "This crew is unavailable, assigned elsewhere, or at another checkpoint.",
        );
      if (m.teamId === command.teamId)
        throw new DomainError("This crew is already assigned.");
      if (m.teamId) {
        s.teams.find((t) => t.id === m.teamId)!.missionId = null;
        event(
          s,
          "Crew reservation released",
          "Replacement crew assigned to " + m.name + ".",
          m.id,
          "team",
          m.teamId,
        );
      }
      m.teamId = command.teamId;
      s.teams.find((t) => t.id === command.teamId)!.missionId = m.id;
      event(
        s,
        "Crew assigned",
        s.teams.find((t) => t.id === command.teamId)!.name +
          " assigned to " +
          m.name +
          ".",
        m.id,
        "team",
      );
    } else if (command.type === "route") {
      if (
        command.path[0] !== m.node ||
        command.path.at(-1) !== m.destination ||
        new Set(command.path).size !== command.path.length
      )
        throw new DomainError(
          "Route must connect the current checkpoint to the destination without loops.",
        );
      const metrics = routeMetrics(s, command.path, m.deadline);
      if (!metrics.feasible || metrics.exposure >= 65)
        throw new DomainError(
          "This route is blocked or unsafe (65-point safety limit). Recalculate the plan.",
        );
      const before = missionMetrics(s, m);
      const original = m.record?.original ?? {
        path: [...m.route],
        minutes: before.minutes,
        exposure: before.exposure,
        at: s.clock,
      };
      m.record = {
        original,
        approved: {
          path: [...command.path],
          minutes: metrics.minutes,
          exposure: metrics.exposure,
          at: s.clock,
        },
        dispatchedAt: m.record?.dispatchedAt ?? null,
        visited: m.record?.visited ?? [m.node],
      };
      m.route = [...command.path];
      m.priority = command.priority;
      m.confirmed = true;
      m.reviewRequired = false;
      if (m.status === "enroute") m.status = "holding";
      event(
        s,
        "Recovery plan approved",
        metrics.minutes +
          " min estimated travel · " +
          metrics.exposure +
          "/100 peak exposure. Completed gifts unchanged.",
        m.id,
        "route",
      );
    } else {
      if (m.status === "enroute")
        throw new DomainError("Mission is already underway.");
      if (s.clock >= CHRISTMAS_DEADLINE)
        throw new DomainError(
          "Christmas Eve has ended. Reset the scenario before starting another delivery.",
        );
      if (!m.confirmed)
        throw new DomainError("Review and approve a route before dispatch.");
      if (!m.teamId || !teamAvailable(s, m.teamId, m))
        throw new DomainError(
          "Assign an available crew at this checkpoint first.",
        );
      const metrics = missionMetrics(s, m);
      if (!metrics.feasible || metrics.exposure >= 65)
        throw new DomainError(
          "Route is blocked or at/above the 65-point safety limit. Choose a recovery route.",
        );
      if (!cargoReady(s, m))
        throw new DomainError(
          "Not enough quality-checked gifts. Advance workshop production before dispatch.",
        );
      if (!m.record) {
        const snapshot = {
          path: [...m.route],
          minutes: metrics.minutes,
          exposure: metrics.exposure,
          at: s.clock,
        };
        m.record = {
          original: snapshot,
          approved: structuredClone(snapshot),
          dispatchedAt: s.clock,
          visited: [m.node],
        };
      } else if (m.record.dispatchedAt === null)
        m.record.dispatchedAt = s.clock;
      m.status = "enroute";
      event(
        s,
        "Mission dispatched",
        m.gifts +
          " gifts in transit. Delivery will be counted only on arrival.",
        m.id,
        "mission",
      );
    }
  }
  return s;
}
export function missionPosition(s: Scenario, m: Mission) {
  const from = s.nodes.find((n) => n.id === m.node)!;
  const to = s.nodes.find((n) => n.id === m.route[1]);
  const t =
    to && m.segmentDuration > 0 ? m.segmentElapsed / m.segmentDuration : 0;
  return {
    x: from.x + (to ? to.x - from.x : 0) * t,
    y: from.y + (to ? to.y - from.y : 0) * t,
  };
}
export function timeLabel(minutes: number) {
  return (
    String(Math.floor(minutes / 60) % 24).padStart(2, "0") +
    ":" +
    String(minutes % 60).padStart(2, "0")
  );
}
export function assertScenario(s: Scenario) {
  const unique = (ids: string[]) => new Set(ids).size === ids.length;
  if (
    !unique(s.nodes.map((n) => n.id)) ||
    !unique(s.roads.map((r) => r.id)) ||
    !unique(s.missions.map((m) => m.id)) ||
    !unique(s.teams.map((t) => t.id))
  )
    throw new DomainError("Duplicate entity identifiers.");
  const nodes = new Set(s.nodes.map((n) => n.id));
  if (
    s.roads.some(
      (r) => !nodes.has(r.from) || !nodes.has(r.to) || r.from === r.to,
    )
  )
    throw new DomainError("Invalid graph endpoints.");
  for (const m of s.missions) {
    if (
      m.record &&
      [
        ...m.record.original.path,
        ...m.record.approved.path,
        ...m.record.visited,
      ].some((id) => !nodes.has(id))
    )
      throw new DomainError("Invalid recorded journey location.");
    if (
      !nodes.has(m.node) ||
      !nodes.has(m.destination) ||
      m.route[0] !== m.node ||
      m.route.at(-1) !== m.destination ||
      !m.route.every((n) => nodes.has(n)) ||
      m.segmentElapsed > m.segmentDuration
    )
      throw new DomainError("Invalid mission position.");
    if (
      m.route.some(
        (n, i) => i < m.route.length - 1 && !roadBetween(s, n, m.route[i + 1]),
      )
    )
      throw new DomainError("Disconnected mission route.");
    if (m.teamId && !s.teams.some((t) => t.id === m.teamId))
      throw new DomainError("Unknown mission crew.");
    if (
      m.status === "completed" &&
      (m.node !== m.destination || m.completedAt === null)
    )
      throw new DomainError("Invalid delivery state.");
    if (
      m.status !== "completed" &&
      m.status !== "cancelled" &&
      m.teamId &&
      !s.teams.some((t) => t.id === m.teamId && t.missionId === m.id)
    )
      throw new DomainError("Conflicting crew assignment.");
  }
  for (const t of s.teams)
    if (
      !nodes.has(t.node) ||
      (t.missionId &&
        !s.missions.some(
          (m) =>
            m.id === t.missionId &&
            m.teamId === t.id &&
            m.status !== "completed" &&
            m.status !== "cancelled",
        ))
    )
      throw new DomainError("Invalid crew allocation.");
  for (const t of s.teams) {
    const p = t.reposition;
    if (
      p &&
      (p.route[0] !== t.node ||
        p.route.at(-1) !== p.destination ||
        !nodes.has(p.destination) ||
        p.segmentElapsed > p.segmentDuration ||
        new Set(p.route).size !== p.route.length ||
        p.route.some(
          (n, i) =>
            !nodes.has(n) ||
            (i < p.route.length - 1 && !roadBetween(s, n, p.route[i + 1])),
        ) ||
        (t.missionId &&
          s.missions.find((m) => m.id === t.missionId)?.node !== p.destination))
    )
      throw new DomainError("Invalid crew movement.");
  }
  if (statistics(s).unallocated < 0)
    throw new DomainError("Gift allocations exceed production stock.");
  if (s.batches.some((b) => b.ready > b.quantity))
    throw new DomainError("Invalid production totals.");
  if (cargoLedger(s).available < 0)
    throw new DomainError("Committed cargo exceeds quality-checked stock.");
  for (const i of s.incidents)
    if (
      (i.roadId && !s.roads.some((r) => r.id === i.roadId)) ||
      (i.teamId && !s.teams.some((t) => t.id === i.teamId)) ||
      (i.missionId && !s.missions.some((m) => m.id === i.missionId))
    )
      throw new DomainError("Invalid incident reference.");
}

function startReposition(s: Scenario, t: Team, destination: string) {
  if (t.node === destination)
    throw new DomainError("Crew is already at this checkpoint.");
  const route = findRoute(s, t.node, destination, "balanced", true, t);
  if (!route)
    throw new DomainError("No safe route is available for this crew.");
  const metrics = crewRouteMetrics(s, t, route);
  if (metrics.buffer < 0)
    throw new DomainError("Crew cannot arrive before midnight.");
  t.reposition = {
    destination,
    route,
    segmentElapsed: 0,
    segmentDuration: 0,
    startedAt: s.clock,
    status: "moving",
  };
  event(
    s,
    "Crew reposition started",
    t.name +
      " → " +
      s.nodes.find((n) => n.id === destination)!.name +
      ". " +
      metrics.minutes +
      " min estimated travel.",
    t.missionId,
    "team",
    t.id,
  );
}
function advanceCrews(s: Scenario) {
  for (const t of s.teams) {
    const p = t.reposition;
    if (!p || p.status !== "moving") continue;
    if (p.segmentElapsed === 0) {
      const base = roadBetween(s, p.route[0], p.route[1]);
      const r = base && effectiveRoad(s, base);
      if (
        !r ||
        r.blocked ||
        r.threat >= 65 ||
        !t.available ||
        s.incidents.some(
          (i) => !i.resolved && i.kind === "unavailable" && i.teamId === t.id,
        )
      ) {
        p.status = "holding";
        event(
          s,
          "Crew holding at checkpoint",
          t.name +
            " needs a safe repositioning route or clearance. Review Elf Headquarters.",
          t.missionId,
          "team",
          t.id,
        );
        continue;
      }
      p.segmentDuration = crewRoadMinutes(s, t, base!);
    }
    p.segmentElapsed++;
    if (p.segmentElapsed >= p.segmentDuration) {
      p.route.shift();
      t.node = p.route[0];
      p.segmentElapsed = 0;
      p.segmentDuration = 0;
      if (t.node === p.destination) {
        delete t.reposition;
        event(
          s,
          "Crew arrived at checkpoint",
          t.name +
            " reached " +
            s.nodes.find((n) => n.id === t.node)!.name +
            (t.missionId
              ? ". Reserved for " + t.missionId + "."
              : ". Available for assignment."),
          t.missionId,
          "team",
          t.id,
        );
      }
    }
  }
}
export function crewPosition(s: Scenario, t: Team) {
  const m = s.missions.find(
    (m) => m.id === t.missionId && m.status === "enroute",
  );
  if (m) return missionPosition(s, m);
  const p = t.reposition,
    from = s.nodes.find((n) => n.id === t.node)!;
  const to = p && s.nodes.find((n) => n.id === p.route[1]);
  const f =
    p && p.segmentDuration > 0 ? p.segmentElapsed / p.segmentDuration : 0;
  return {
    x: from.x + (to ? to.x - from.x : 0) * f,
    y: from.y + (to ? to.y - from.y : 0) * f,
  };
}
export function crewTravelMinutes(s: Scenario, t: Team) {
  const p = t.reposition;
  if (!p) return 0;
  return p.segmentElapsed > 0
    ? p.segmentDuration -
        p.segmentElapsed +
        crewRouteMetrics(s, t, p.route.slice(1)).minutes
    : crewRouteMetrics(s, t, p.route).minutes;
}

export interface PlanRow {
  missionId: string;
  teamId: string | null;
  status: "proposed" | "committed" | "unresolved";
  path: string[];
  reposition: string[];
  priority: Priority;
  minutes: number;
  buffer: number;
  exposure: number;
  beforeExposure: number;
  wait: number;
  reason: string;
  feasible: boolean;
  repositionExposure: number;
}
export interface GlobalPlan {
  token: string;
  at: number;
  rows: PlanRow[];
  available: number;
  assigned: number;
  gifts: number;
}
// Canonical, dual rolling fingerprint: detects changed content as well as revision.
// It is a stale-preview guard, not an authentication mechanism.
function stateToken(s: Scenario) {
  const canonical = (v: unknown): string =>
    Array.isArray(v)
      ? "[" + v.map(canonical).join(",") + "]"
      : v !== null && typeof v === "object"
        ? "{" +
          Object.entries(v)
            .filter(([, x]) => x !== undefined)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([k, x]) => JSON.stringify(k) + ":" + canonical(x))
            .join(",") +
          "}"
        : JSON.stringify(v);
  const value = canonical(s);
  let a = 2166136261,
    b = 5381;
  for (let i = 0; i < value.length; i++) {
    a = Math.imul(a ^ value.charCodeAt(i), 16777619);
    b = Math.imul(b, 33) ^ value.charCodeAt(i);
  }
  return (
    s.revision +
    ":" +
    value.length +
    ":" +
    (a >>> 0).toString(16) +
    ":" +
    (b >>> 0).toString(16)
  );
}
export function globalPlan(s: Scenario): GlobalPlan {
  const rows: PlanRow[] = [],
    used = new Set<string>();
  let stockClaimed = cargoLedger(s).committed;
  const missions = s.missions
    .filter((m) => m.status !== "completed" && m.status !== "cancelled")
    .sort(
      (a, b) =>
        a.deadline - b.deadline ||
        b.gifts - a.gifts ||
        a.id.localeCompare(b.id),
    );
  for (const m of missions) {
    const current = missionMetrics(s, m);
    const base: PlanRow = {
      missionId: m.id,
      teamId: m.teamId,
      status: "unresolved",
      path: [...m.route],
      reposition: [],
      priority: m.priority,
      minutes: current.minutes,
      buffer: current.buffer,
      exposure: current.exposure,
      beforeExposure: current.exposure,
      wait: 0,
      reason: "",
      feasible: false,
      repositionExposure: 0,
    };
    const assigned = s.teams.find((t) => t.id === m.teamId);
    if (m.segmentElapsed > 0 || assigned?.reposition) {
      if (m.teamId) used.add(m.teamId);
      const timeline = deliveryProjection(s, m, {
        stockNeeded: stockClaimed + m.gifts,
      });
      const wait = timeline.productionWait ?? 1441;
      if (m.status === "planned") stockClaimed += m.gifts;
      const delay = Math.max(timeline.crewWait, wait);
      rows.push({
        ...base,
        status: "committed",
        minutes: current.minutes + delay,
        buffer: current.buffer - delay,
        wait,
        feasible:
          timeline.blockers.length === 0 &&
          current.buffer >= delay &&
          assigned?.reposition?.status !== "holding" &&
          (!assigned?.reposition ||
            crewRouteMetrics(s, assigned, assigned.reposition.route).feasible),
        reason:
          (assigned?.reposition
            ? "Existing crew movement retained. Dispatch after arrival and quality checks; inspect any checkpoint hold in Headquarters."
            : "Occupied road retained until its checkpoint. " +
              (missionIssue(s, m) || "Current delivery continues.")) +
          " " +
          [...timeline.blockers, ...timeline.conditions].join(". "),
      });
      continue;
    }
    const wait =
      m.status === "planned" ? readyWait(s, stockClaimed + m.gifts) : 0;
    const options = (["fastest", "balanced", "safest"] as Priority[]).flatMap(
      (priority) => {
        const path = findRoute(s, m.node, m.destination, priority, true);
        return path
          ? [{ priority, path, metrics: routeMetrics(s, path, m.deadline) }]
          : [];
      },
    );
    const candidates: PlanRow[] = [];
    let eligibleCrews = 0,
      reachableCrews = 0,
      bestMinutes = Infinity,
      minimumReposition = Infinity;
    for (const t of s.teams) {
      if (
        used.has(t.id) ||
        t.reposition ||
        !t.available ||
        (t.missionId && t.missionId !== m.id) ||
        s.incidents.some(
          (i) => !i.resolved && i.kind === "unavailable" && i.teamId === t.id,
        )
      )
        continue;
      eligibleCrews++;
      const reposition = findRoute(s, t.node, m.node, "balanced", true, t);
      if (!reposition) continue;
      reachableCrews++;
      const repositionMetric = crewRouteMetrics(s, t, reposition);
      const travel = repositionMetric.minutes;
      minimumReposition = Math.min(minimumReposition, travel);
      for (const o of options) {
        const timeline = deliveryProjection(s, m, {
          path: o.path,
          crew: t,
          stockNeeded: stockClaimed + m.gifts,
          repositionMinutes: travel,
        });
        const minutes =
          timeline.arrival === null ? Infinity : timeline.arrival - s.clock;
        bestMinutes = Math.min(bestMinutes, minutes);
        const buffer = m.deadline - s.clock - minutes;
        if (buffer < 0) continue;
        candidates.push({
          ...base,
          status: "proposed",
          teamId: t.id,
          path: o.path,
          priority: o.priority,
          reposition: reposition.length > 1 ? reposition : [],
          minutes,
          buffer,
          exposure: o.metrics.exposure,
          wait,
          feasible: true,
          repositionExposure: repositionMetric.exposure,
          reason:
            (travel
              ? "Reposition " +
                t.name +
                " for " +
                travel +
                " min, then deliver. "
              : t.name + " is at the checkpoint. ") +
            (wait
              ? "Production needs " + wait + " min to cover this allocation. "
              : "Quality-checked gifts cover this allocation. ") +
            "Estimated " +
            buffer +
            " min deadline margin; crew reserved exclusively.",
        });
      }
    }
    candidates.sort(
      (a, b) =>
        a.minutes +
          Math.max(a.exposure, a.repositionExposure) * 0.2 -
          (b.minutes + Math.max(b.exposure, b.repositionExposure) * 0.2) ||
        a.teamId!.localeCompare(b.teamId!) ||
        a.path.join("/").localeCompare(b.path.join("/")),
    );
    const choice = candidates[0];
    if (choice) {
      used.add(choice.teamId!);
      if (m.status === "planned") stockClaimed += m.gifts;
      rows.push(choice);
    } else {
      const shortest = options.length
        ? Math.min(...options.map((o) => o.metrics.minutes))
        : Infinity;
      let reason: string;
      if (!options.length)
        reason = findRoute(s, m.node, m.destination, "fastest")
          ? "No safe road approach: connected paths exceed the 65-point safety limit. Review road threats."
          : "No safe connected road approach: roads are blocked or the destination is disconnected. Review road access.";
      else if (!eligibleCrews)
        reason = !s.teams.some((t) => crewOperational(s, t))
          ? "All crews are unavailable. Resolve crew availability before replanning."
          : "Available crews are reserved, delivering or repositioning. This plan keeps their commitments; no conflict-free crew candidate was found.";
      else if (!reachableCrews)
        reason =
          "No eligible crew has a safe repositioning path to this checkpoint. Review connecting roads.";
      else if (wait > 1440 - s.clock)
        reason =
          "Production cannot supply this allocation before midnight. Review gift allocations and production.";
      else if (s.clock + shortest > m.deadline)
        reason =
          "Even the fastest safe route arrives after the deadline. Review the delivery window; unsafe shortcuts are excluded.";
      else
        reason =
          "No on-time candidate found by this heuristic. " +
          (wait ? "Production waiting: " + wait + " min. " : "") +
          (minimumReposition
            ? "Shortest eligible crew repositioning: " +
              minimumReposition +
              " min. "
            : "") +
          (Number.isFinite(bestMinutes)
            ? "Earliest candidate arrival: " +
              timeLabel(s.clock + bestMinutes) +
              ". "
            : "") +
          "Review the deadline or existing commitments and recalculate.";
      rows.push({
        ...base,
        reason,
      });
    }
  }
  return {
    token: stateToken(s),
    at: s.clock,
    rows,
    available: s.teams.filter((t) => teamAvailable(s, t.id)).length,
    assigned: new Set(
      rows
        .filter((r) => r.status !== "unresolved" && r.teamId)
        .map((r) => r.teamId),
    ).size,
    gifts: rows
      .filter((r) => r.status === "proposed")
      .reduce((n, r) => n + getMission(s, r.missionId).gifts, 0),
  };
}
function readyWait(s: Scenario, needed: number) {
  for (let wait = 0; wait <= 1440 - s.clock; wait++)
    if (
      s.batches.reduce(
        (n, b) => n + Math.min(b.quantity, b.ready + b.perMinute * wait),
        0,
      ) >= needed
    )
      return wait;
  return 1441;
}
function applyGlobalPlan(input: Scenario, token: string): Scenario {
  const plan = globalPlan(input);
  if (plan.token !== token)
    throw new DomainError(
      "This plan is stale. The world changed; calculate a fresh preview.",
    );
  const proposed = plan.rows.filter((r) => r.status === "proposed");
  if (!proposed.length) throw new DomainError("No feasible changes to apply.");
  let s = structuredClone(input);
  for (const row of proposed) {
    s = execute(s, {
      type: "route",
      missionId: row.missionId,
      path: row.path,
      priority: row.priority,
    });
    const m = getMission(s, row.missionId),
      t = s.teams.find((t) => t.id === row.teamId)!;
    if (m.teamId && m.teamId !== t.id) {
      s.teams.find((t) => t.id === m.teamId)!.missionId = null;
      event(
        s,
        "Crew reservation released",
        "Fleet plan assigned a replacement for " + m.name + ".",
        m.id,
        "team",
        m.teamId,
      );
    }
    if (row.reposition.length) startReposition(s, t, m.node);
    m.teamId = t.id;
    t.missionId = m.id;
    event(
      s,
      "Fleet plan crew reserved",
      t.name +
        " reserved for " +
        m.name +
        ". Dispatch after crew arrival and quality checks.",
      m.id,
      "team",
      t.id,
    );
  }
  event(
    s,
    "Christmas plan applied",
    proposed.length +
      " " +
      plural(proposed.length, "mission plan") +
      " updated. Estimated outcomes only; gifts count on arrival.",
    null,
    "system",
  );
  assertScenario(s);
  return s;
}

export function crewBenefit(t: Team) {
  return t.specialty === "Rapid response"
    ? "Repositioning: 1 minute saved on each road."
    : t.specialty === "Mountain operations"
      ? "Repositioning: snow delay is halved, rounded up."
      : t.specialty === "Village deliveries"
        ? "Repositioning: 1 minute saved when entering a village."
        : t.specialty === "Workshop logistics"
          ? "Repositioning: 2 minutes saved on roads touching a depot or workshop."
          : "Standard repositioning time.";
}
export function crewRoadMinutes(
  s: Scenario,
  t: Team,
  base: Road,
  from = t.node,
) {
  const r = effectiveRoad(s, base);
  let saved = 0;
  if (t.specialty === "Rapid response") saved = 1;
  if (t.specialty === "Mountain operations")
    saved = Math.floor((r.minutes - base.minutes) / 2);
  if (
    t.specialty === "Village deliveries" &&
    s.nodes.find((n) => n.id === (base.from === from ? base.to : base.from))
      ?.kind === "village"
  )
    saved = 1;
  if (
    t.specialty === "Workshop logistics" &&
    s.nodes.some(
      (n) =>
        (n.id === base.from || n.id === base.to) &&
        (n.kind === "depot" || n.kind === "workshop"),
    )
  )
    saved = 2;
  return Math.max(1, r.minutes - saved);
}
export function crewRouteMetrics(s: Scenario, t: Team, path: string[]) {
  const metrics = routeMetrics(s, path);
  const minutes = path.slice(0, -1).reduce((sum, from, i) => {
    const road = roadBetween(s, from, path[i + 1]);
    return sum + (road ? crewRoadMinutes(s, t, road, from) : 0);
  }, 0);
  return { ...metrics, minutes, buffer: 1440 - s.clock - minutes };
}
