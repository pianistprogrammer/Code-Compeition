import { useMemo, useState } from "react";
import {
  ShieldAlert,
  Snowflake,
  Ban,
  UserRoundX,
  AlarmClock,
  ArrowRight,
} from "lucide-react";
import {
  execute,
  missionMetrics,
  deliveryProjection,
  effectiveRoad,
  teamAvailable,
  timeLabel,
} from "../../shared/engine";
import { WorldMap } from "./WorldMap";
import { Modal } from "./Modal";
import { useWorld } from "../state/store";
import type { IncidentKind } from "../../shared/schema";
const choices = [
  {
    id: "ambush",
    name: "Goblin ambush",
    text: "Raise threat exposure on the next road.",
    icon: ShieldAlert,
  },
  {
    id: "blizzard",
    name: "Blizzard front",
    text: "Add snow delays to a road in the mission plan.",
    icon: Snowflake,
  },
  {
    id: "roadblock",
    name: "Roadblock",
    text: "Close a road and find another way through.",
    icon: Ban,
  },
  {
    id: "unavailable",
    name: "Crew unavailable",
    text: "Take a crew offline and coordinate a replacement.",
    icon: UserRoundX,
  },
  {
    id: "deadline",
    name: "Urgent deadline",
    text: "Bring a delivery window forward by up to 25 minutes.",
    icon: AlarmClock,
  },
] as const;
export function CrisisDialog({ onClose }: { onClose: () => void }) {
  const { state, selected, command, busy, replay } = useWorld();
  const missions = state.missions.filter(
    (m) => m.status !== "completed" && m.status !== "cancelled",
  );
  const [kind, setKind] = useState<IncidentKind>("roadblock"),
    [missionId, setMission] = useState(
      missions.find((m) => m.id === selected)?.id || missions[0]?.id || "",
    );
  const preview = useMemo(() => {
    try {
      return {
        state: execute(state, { type: "incident", kind, missionId }),
        error: null,
      };
    } catch (e) {
      return {
        state: null,
        error: e instanceof Error ? e.message : "Preview unavailable.",
      };
    }
  }, [state, kind, missionId]);
  const incident = preview.state?.incidents.at(-1);
  const mission = state.missions.find((m) => m.id === missionId);
  const after = preview.state?.missions.find((m) => m.id === missionId);
  const beforeRoad = incident?.roadId
    ? state.roads.find((r) => r.id === incident.roadId)
    : undefined;
  const roadBefore = beforeRoad ? effectiveRoad(state, beforeRoad) : null;
  const roadAfter =
    beforeRoad && preview.state
      ? effectiveRoad(preview.state, beforeRoad)
      : null;
  const choice = choices.find((c) => c.id === kind)!;
  const Icon = choice.icon;
  return (
    <Modal wide title="Put the North Pole to the test." onClose={onClose}>
      <p className="modal-intro">
        Introduce a controlled incident. The world, routes, and North Star
        recommendations will respond.
      </p>
      <label className="field-label" htmlFor="incident-mission">
        Affected mission
      </label>
      <select
        id="incident-mission"
        className="full-select"
        value={missionId}
        onChange={(e) => setMission(e.target.value)}
      >
        {!missions.length && <option>No unfinished missions</option>}
        {missions.map((m) => (
          <option key={m.id} value={m.id}>
            {m.id} · {m.name}
          </option>
        ))}
      </select>
      <div className="crisis-workspace">
        <div className="crisis-options">
          {choices.map((c) => (
            <button
              key={c.id}
              className={kind === c.id ? "selected" : ""}
              aria-pressed={kind === c.id}
              onClick={() => setKind(c.id)}
            >
              <c.icon size={21} />
              <span>
                <strong>{c.name}</strong>
                <small>{c.text}</small>
              </span>
              <i />
            </button>
          ))}
        </div>
        <aside
          className={"crisis-brief crisis-" + kind}
          aria-label="Incident preview"
        >
          <div className="crisis-emblem">
            <Icon size={48} />
            <span>SCENARIO PREVIEW</span>
          </div>
          <h3>{choice.name}</h3>
          <p>
            {kind === "unavailable"
              ? "Resource disruption"
              : kind === "deadline"
                ? "Time-critical request"
                : kind === "blizzard"
                  ? "Weather advisory"
                  : "Route safety incident"}
          </p>
          {preview.error ? (
            <p className="text-danger">{preview.error}</p>
          ) : (
            preview.state &&
            mission &&
            after && (
              <>
                <div className="preview-map incident-preview-map">
                  <WorldMap
                    state={preview.state}
                    selected={missionId}
                    focusRoutes
                  />
                </div>
                <dl className="crisis-effects">
                  {roadBefore && roadAfter && (
                    <>
                      <div>
                        <dt>Target road</dt>
                        <dd>
                          {
                            state.nodes.find((n) => n.id === roadBefore.from)
                              ?.name
                          }{" "}
                          →{" "}
                          {
                            state.nodes.find((n) => n.id === roadBefore.to)
                              ?.name
                          }
                        </dd>
                      </div>
                      <div>
                        <dt>Travel time</dt>
                        <dd>
                          {roadBefore.minutes} → {roadAfter.minutes} min
                        </dd>
                      </div>
                      <div>
                        <dt>Exposure</dt>
                        <dd>
                          {roadBefore.threat} → {roadAfter.threat}/100
                        </dd>
                      </div>
                      <div>
                        <dt>Access</dt>
                        <dd>
                          {roadAfter.blocked
                            ? "Closed after confirmation"
                            : "Road remains open"}
                        </dd>
                      </div>
                    </>
                  )}
                  {kind === "deadline" && (
                    <div>
                      <dt>Delivery deadline</dt>
                      <dd>
                        {timeLabel(mission.deadline)} →{" "}
                        {timeLabel(after.deadline)}
                      </dd>
                    </div>
                  )}
                  {kind === "unavailable" && (
                    <div>
                      <dt>Crew affected</dt>
                      <dd>
                        {
                          state.teams.find((t) => t.id === incident?.teamId)
                            ?.name
                        }
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt>Travel-only deadline buffer</dt>
                    <dd>
                      {missionMetrics(state, mission).buffer} →{" "}
                      {missionMetrics(preview.state, after).feasible
                        ? missionMetrics(preview.state, after).buffer + " min"
                        : "No accessible route"}
                    </dd>
                  </div>
                  <div>
                    <dt>Available crews here</dt>
                    <dd>
                      {
                        state.teams.filter((t) =>
                          teamAvailable(state, t.id, mission),
                        ).length
                      }{" "}
                      →{" "}
                      {
                        preview.state.teams.filter((t) =>
                          teamAvailable(preview.state!, t.id, after),
                        ).length
                      }
                    </dd>
                  </div>
                </dl>
                <div className="small">
                  Conditional arrival before / after:{" "}
                  {(() => {
                    const before = deliveryProjection(state, mission),
                      next = deliveryProjection(preview.state!, after);
                    return (
                      (before.arrival === null
                        ? "Awaiting clearance"
                        : timeLabel(before.arrival)) +
                      " → " +
                      (next.arrival === null
                        ? "Awaiting clearance"
                        : timeLabel(next.arrival))
                    );
                  })()}
                  <p>
                    Includes current production and crew travel. Route approval
                    and dispatch are required after confirmation.
                  </p>
                </div>
                <p className="small">
                  Preview only. The incident takes effect when you confirm.
                </p>
              </>
            )
          )}
        </aside>
      </div>
      {replay !== null && (
        <p className="form-note">
          Replay is read only. Close this preview and Return to current in
          Operations Log before introducing an incident.
        </p>
      )}
      <div className="modal-actions">
        <button className="button button-secondary" onClick={onClose}>
          Cancel
        </button>
        <button
          className="button button-primary"
          disabled={busy || replay !== null || !missionId || !!preview.error}
          onClick={async () => {
            if (await command({ type: "incident", kind, missionId })) onClose();
          }}
        >
          Introduce incident <ArrowRight size={16} />
        </button>
      </div>
    </Modal>
  );
}
