import { ArrowRight, Check, Clock3, Shield, Users, MapPin } from "lucide-react";
import type { Mission, Scenario } from "../../shared/schema";
import {
  missionMetrics,
  teamAvailable,
  deliveryProjection,
  plural,
  type Recommendation,
} from "../../shared/engine";
import { useWorld } from "../state/store";
import { WorldMap } from "./WorldMap";
import { DeliveryEstimate } from "./DeliveryEstimate";
export function RecommendationAnalysis({
  state,
  mission,
  recommendation,
}: {
  state: Scenario;
  mission: Mission;
  recommendation: Recommendation;
}) {
  const { command, busy, setPlaying, navigate } = useWorld();
  const current = missionMetrics(state, mission),
    proposed = recommendation.route;
  const crews = state.teams.filter((t) => teamAvailable(state, t.id, mission));
  if (!proposed)
    return (
      <div className="analysis-unavailable">
        <MapPin size={22} />
        <p>
          No acceptable safe route is available. Review road access and threat
          conditions in the incident center, then reassess this mission.
        </p>
      </div>
    );
  const metrics = proposed.metrics;
  const estimate = deliveryProjection(state, mission, { path: proposed.path });
  return (
    <div className="recommendation-analysis">
      <div className="analysis-exposure">
        <div>
          <Shield size={14} />
          <b>Peak route exposure</b>
          <span>Current / proposed</span>
        </div>
        <div
          className={
            "exposure-row severity-" +
            (current.exposure >= 65
              ? "danger"
              : current.exposure >= 45
                ? "warning"
                : "safe")
          }
        >
          <span>Current</span>
          <div>
            <i style={{ width: current.exposure + "%" }} />
          </div>
          <strong>{current.exposure}</strong>
        </div>
        <div
          className={
            "exposure-row proposed severity-" +
            (metrics.exposure >= 65
              ? "danger"
              : metrics.exposure >= 45
                ? "warning"
                : "safe")
          }
        >
          <span>Proposed</span>
          <div>
            <i style={{ width: metrics.exposure + "%" }} />
          </div>
          <strong>
            {metrics.exposure}
            <small>/100</small>
          </strong>
        </div>
      </div>
      <div className="analysis-metrics">
        <div>
          <Clock3 size={15} />
          <span>Travel estimate</span>
          <strong>
            {current.feasible ? current.minutes : "—"} <ArrowRight size={13} />{" "}
            {metrics.minutes}
            <small> min</small>
          </strong>
        </div>
        <div>
          <span>Conditional deadline buffer</span>
          <strong
            className={
              estimate.buffer !== null && estimate.buffer < 0
                ? "text-danger"
                : ""
            }
          >
            {estimate.buffer === null
              ? "Awaiting clearance"
              : (estimate.buffer > 0 ? "+" : "") + estimate.buffer + " min"}
          </strong>
        </div>
        <div>
          <Users size={15} />
          <span>At this checkpoint</span>
          <strong>
            {crews.length}
            <small> {plural(crews.length, "crew")} available</small>
          </strong>
        </div>
      </div>
      <details
        className="analysis-preview"
        onToggle={(e) => {
          if (e.currentTarget.open) setPlaying(false);
        }}
      >
        <summary>
          Preview recommended route <MapPin size={15} />
        </summary>
        <div className="preview-map">
          <WorldMap
            state={state}
            selected={mission.id}
            alternative={proposed.path}
            focusRoutes
          />
        </div>
        <p>
          {proposed.path
            .map((id) => state.nodes.find((n) => n.id === id)?.name)
            .join(" → ")}
        </p>
        <p className="small muted">
          Projected plan for {mission.gifts} gifts. Applying it records a plan
          change; delivery totals change only on arrival.
        </p>
        <DeliveryEstimate estimate={estimate} />
        <button
          className="button button-primary"
          disabled={
            busy ||
            mission.segmentElapsed > 0 ||
            !metrics.feasible ||
            metrics.exposure >= 65
          }
          onClick={async () => {
            if (
              await command({
                type: "route",
                missionId: mission.id,
                path: proposed.path,
                priority: proposed.priority,
              })
            )
              navigate("control", mission.id);
          }}
        >
          <Check size={15} /> Approve this recommendation
        </button>
        {mission.segmentElapsed > 0 && (
          <p className="small">
            The crew must reach the next checkpoint before replanning.
          </p>
        )}
      </details>
    </div>
  );
}
