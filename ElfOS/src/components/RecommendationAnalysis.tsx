import { ArrowRight, Check, Clock3, Shield, Users, MapPin } from "lucide-react";
import type { Mission, Scenario } from "../../shared/schema";
import {
  missionMetrics,
  teamAvailable,
  type Recommendation,
} from "../../shared/engine";
import { useWorld } from "../state/store";
import { WorldMap } from "./WorldMap";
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
          No connected route is available. Resolve a roadblock in the incident
          center, then reassess this mission.
        </p>
      </div>
    );
  const metrics = proposed.metrics;
  return (
    <div className="recommendation-analysis">
      <div className="analysis-exposure">
        <div>
          <Shield size={14} />
          <b>Peak route exposure</b>
          <span>Current / proposed</span>
        </div>
        <div className="exposure-row">
          <span>Current</span>
          <div>
            <i style={{ width: current.exposure + "%" }} />
          </div>
          <strong>{current.exposure}</strong>
        </div>
        <div className="exposure-row proposed">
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
          <span>Deadline buffer</span>
          <strong className={metrics.buffer < 0 ? "text-danger" : ""}>
            {metrics.buffer > 0 ? "+" : ""}
            {metrics.buffer}
            <small> min</small>
          </strong>
        </div>
        <div>
          <Users size={15} />
          <span>At this checkpoint</span>
          <strong>
            {crews.length}
            <small> crews available</small>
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
        <button
          className="button button-primary"
          disabled={busy || mission.segmentElapsed > 0 || !metrics.feasible}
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
