import { crewStatus } from "./CrewStatus";
import { X, ArrowUpRight, Users } from "lucide-react";
import type { Scenario } from "../../shared/schema";
import {
  effectiveRoad,
  crewTravelMinutes,
  crewMovementReady,
  plural,
  crewBenefit,
  missionMetrics,
  missionIssue,
  roadBetween,
  timeLabel,
} from "../../shared/engine";
export type Inspection = {
  type: "road" | "place" | "mission" | "team" | "crews";
  id: string;
} | null;
export function MapInspector({
  state,
  inspection,
  inspect,
  onMission,
}: {
  state: Scenario;
  inspection: NonNullable<Inspection>;
  inspect: (value: Inspection) => void;
  onMission?: (id: string) => void;
}) {
  const base =
    inspection.type === "road"
      ? state.roads.find((r) => r.id === inspection.id)
      : undefined;
  const road = base && effectiveRoad(state, base),
    place =
      inspection.type === "place" || inspection.type === "crews"
        ? state.nodes.find((n) => n.id === inspection.id)
        : undefined,
    mission =
      inspection.type === "mission"
        ? state.missions.find((m) => m.id === inspection.id)
        : undefined,
    crew =
      inspection.type === "team"
        ? state.teams.find((t) => t.id === inspection.id)
        : undefined;
  const roadMissions = road
    ? state.missions.filter(
        (m) =>
          m.status !== "completed" &&
          m.status !== "cancelled" &&
          m.route.some(
            (n, i) =>
              i < m.route.length - 1 &&
              roadBetween(state, n, m.route[i + 1])?.id === road.id,
          ),
      )
    : [];
  const incidents = state.incidents.filter(
    (i) => !i.resolved && i.roadId === road?.id,
  );
  const crews = state.teams.filter(
    (t) =>
      t.node === place?.id &&
      (inspection.type === "crews"
        ? !t.reposition
        : !t.reposition?.segmentElapsed) &&
      !state.missions.some(
        (m) =>
          m.id === t.missionId &&
          (inspection.type === "crews"
            ? m.status === "enroute" || m.status === "holding"
            : m.segmentElapsed > 0),
      ),
  );
  const track = (id: string) => {
    inspect({ type: "mission", id });
    onMission?.(id);
  };
  return (
    <section className="atlas-inspector" aria-label="Map inspection">
      <button
        className="icon-button inspector-close"
        aria-label="Close map inspection"
        onClick={() => inspect(null)}
      >
        <X size={16} />
      </button>
      <span className="eyebrow">
        {inspection.type === "road"
          ? "ROAD CONDITIONS"
          : inspection.type === "place"
            ? "LOCATION BRIEF"
            : inspection.type === "crews"
              ? "CREWS AT CHECKPOINT"
              : inspection.type === "team"
                ? "CREW STATUS"
                : "MISSION TELEMETRY"}
      </span>
      <h3>
        {road
          ? state.nodes.find((n) => n.id === road.from)?.name +
            " — " +
            state.nodes.find((n) => n.id === road.to)?.name
          : place?.name || mission?.name || crew?.name}
      </h3>
      {road && (
        <>
          <div className="inspection-metrics">
            <span>
              <strong>{road.minutes}m</strong>travel time
            </span>
            <span>
              <strong>{road.threat}/100</strong>exposure
            </span>
            <span>
              <strong>+{road.minutes - base!.minutes}m</strong>snow delay
            </span>
          </div>
          <p className={road.blocked ? "text-danger" : ""}>
            {road.blocked
              ? "Road closed · reroute required"
              : road.threat >= 65
                ? "Safety hold · exposure is 65 or higher"
                : "Road accessible"}
          </p>
          <div className="inspector-list">
            <b>Missions on this road</b>
            {roadMissions.map((m) => (
              <button key={m.id} onClick={() => track(m.id)}>
                {m.id} · {m.gifts} gifts <ArrowUpRight size={13} />
              </button>
            ))}
            {!roadMissions.length && <span>No current mission plans.</span>}
            <b>Active incidents</b>
            {incidents.map((i) => (
              <span key={i.id}>{i.title}</span>
            ))}
            {!incidents.length && <span>None recorded.</span>}
          </div>
        </>
      )}
      {place && inspection.type === "crews" && (
        <>
          <p>
            {crews.length} {plural(crews.length, "crew")} stationed at{" "}
            {place.name}. Select a crew for members, assignment and travel
            details.
          </p>
          <div className="inspector-list">
            {crews.map((t) => (
              <button
                key={t.id}
                aria-label={t.name}
                onClick={() => inspect({ type: "team", id: t.id })}
              >
                <span>
                  {t.name}
                  <small>
                    {t.members.length} elves · {t.specialty}
                  </small>
                </span>
                <span
                  className={
                    "crew-state-text status-" + crewStatus(state, t).key
                  }
                >
                  {crewStatus(state, t).label}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
      {place && inspection.type === "place" && (
        <>
          <p>{place.caption}</p>
          <div className="inspection-metrics">
            <span>
              <strong>
                {
                  state.roads.filter(
                    (r) => r.from === place.id || r.to === place.id,
                  ).length
                }
              </strong>
              connections
            </span>
            <span>
              <strong>
                {state.missions
                  .filter(
                    (m) =>
                      m.destination === place.id && m.status === "completed",
                  )
                  .reduce((n, m) => n + m.gifts, 0)}
              </strong>
              gifts delivered
            </span>
          </div>
          <div className="inspector-list">
            <b>Crews at checkpoint</b>
            {crews.map((t) => (
              <button
                key={t.id}
                onClick={() => inspect({ type: "team", id: t.id })}
              >
                {t.name} <ArrowUpRight size={13} />
              </button>
            ))}
            {!crews.length && <span>No crews at this checkpoint.</span>}
            {state.missions
              .filter((m) => m.destination === place.id)
              .map((m) => (
                <button key={m.id} onClick={() => track(m.id)}>
                  {m.id} · {m.status} <ArrowUpRight size={13} />
                </button>
              ))}
          </div>
        </>
      )}
      {mission && (
        <>
          <p>
            {mission.id} ·{" "}
            {mission.status === "enroute" ? "In transit" : mission.status}
          </p>
          <div className="inspection-metrics">
            <span>
              <strong>{mission.gifts}</strong>gifts
            </span>
            <span>
              <strong>{missionMetrics(state, mission).minutes}m</strong>
              remaining
            </span>
            <span>
              <strong>{timeLabel(mission.deadline)}</strong>deadline
            </span>
          </div>
          <p>
            {missionIssue(state, mission) ||
              "No operational blockers detected."}
          </p>
          {mission.teamId && (
            <button
              className="text-button"
              onClick={() => inspect({ type: "team", id: mission.teamId! })}
            >
              {state.teams.find((t) => t.id === mission.teamId)?.name}{" "}
              <Users size={14} />
            </button>
          )}
        </>
      )}
      {crew && (
        <>
          <p>
            {crew.specialty} · {crewBenefit(crew)}
          </p>
          {crew.reposition && (
            <p>
              <b>
                {!crewMovementReady(state, crew)
                  ? "Checkpoint hold"
                  : "Repositioning"}
              </b>{" "}
              →{" "}
              {
                state.nodes.find((n) => n.id === crew.reposition?.destination)
                  ?.name
              }{" "}
              · {crewTravelMinutes(state, crew)} min remaining.{" "}
              {crew.missionId
                ? "Reserved for " + crew.missionId
                : "Unavailable until arrival"}
              .
            </p>
          )}
          <div className="inspection-metrics">
            <span>
              <strong>{crew.members.length}</strong>elves
            </span>
            <span>
              <strong>{crewStatus(state, crew).label}</strong>
              status
            </span>
          </div>
          <p>{crew.members.join(" · ")}</p>
          {!crew.reposition &&
            !["delivering", "holding"].includes(
              crewStatus(state, crew).key,
            ) && (
              <button
                className="text-button"
                onClick={() => inspect({ type: "crews", id: crew.node })}
              >
                All crews at {state.nodes.find((n) => n.id === crew.node)?.name}
              </button>
            )}
          <p>Checkpoint: {state.nodes.find((n) => n.id === crew.node)?.name}</p>
          {crew.missionId && (
            <button
              className="text-button"
              onClick={() => track(crew.missionId!)}
            >
              Inspect {crew.missionId} <ArrowUpRight size={14} />
            </button>
          )}
        </>
      )}
    </section>
  );
}
