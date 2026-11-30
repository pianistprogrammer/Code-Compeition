import { useState } from "react";
import { ArrowRight, Check, RefreshCw, Globe2 } from "lucide-react";
import { useWorld } from "../state/store";
import type { GlobalPlan } from "../../shared/engine";
import { statistics, timeLabel, plural } from "../../shared/engine";
import { WorldMap } from "./WorldMap";
export function GlobalOptimizer() {
  const { state, plan, command, busy, setPlaying, notify, navigate } =
    useWorld();
  const [preview, setPreview] = useState<GlobalPlan | null>(null),
    [revision, setRevision] = useState(-1),
    [loading, setLoading] = useState(false),
    [selected, setSelected] = useState<string | null>(null);
  const stale = !!preview && revision !== state.revision,
    stats = statistics(state);
  async function calculate() {
    setPlaying(false);
    setLoading(true);
    const rev = useWorld.getState().state.revision;
    try {
      setPreview(await plan());
      setRevision(rev);
      setSelected(null);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Planning unavailable.", true);
    } finally {
      setLoading(false);
    }
  }
  const proposals = preview?.rows.filter((r) => r.status === "proposed") || [];
  const row = preview?.rows.find((r) => r.missionId === selected);
  return (
    <section
      className="global-optimizer"
      aria-label="Global Christmas Optimizer"
    >
      <div className="optimizer-heading">
        <div>
          <span className="eyebrow">
            <Globe2 size={14} />
            GLOBAL CHRISTMAS OPTIMIZER
          </span>
          <h2>One night. One coordinated plan.</h2>
          <p>
            Balance deadlines, safe roads, gift readiness and crew locations
            across the whole operation.
          </p>
        </div>
        <button
          className="button button-primary"
          disabled={loading || busy}
          onClick={calculate}
        >
          <RefreshCw size={16} />
          {loading
            ? "Planning the night…"
            : preview
              ? "Recalculate fleet plan"
              : "Preview fleet plan"}
        </button>
      </div>
      <div className="optimizer-situation">
        <span>
          <b>{state.missions.filter((m) => m.status === "planned").length}</b>{" "}
          planned
        </span>
        <span>
          <b>{stats.active}</b> delivering
        </span>
        <span>
          <b>{stats.available}</b> {plural(stats.available, "crew")} free
        </span>
        <span>
          <b>{stats.repositioning}</b> repositioning
        </span>
        <span>
          <b>{stats.atRiskGifts}</b> gifts at risk
        </span>
      </div>
      {preview && (
        <div className="fleet-preview">
          <div className="fleet-summary">
            <div>
              <span className="eyebrow">
                ESTIMATED OUTCOMES · {timeLabel(preview.at)} NST
              </span>
              <h3>
                {proposals.length} {plural(proposals.length, "mission plan")} ·{" "}
                {preview.gifts} gifts to carry
              </h3>
              <p>
                {preview.assigned} / {state.teams.length} crews committed in the
                proposed plan. {preview.rows.filter((r) => !r.feasible).length}{" "}
                unresolved{" "}
                {plural(
                  preview.rows.filter((r) => !r.feasible).length,
                  "constraint",
                )}
                .
              </p>
            </div>
            <span className="status-label">
              {stale ? "Preview out of date" : "Ready for review"}
            </span>
          </div>
          {!preview.rows.length && (
            <p className="form-note">
              No unfinished deliveries remain. Review completed journeys in
              Operations Log.
            </p>
          )}
          {stale && (
            <p className="form-note" role="status">
              The world changed after this preview. Recalculate to review
              current conditions before applying.
            </p>
          )}
          <div className="fleet-rows">
            {preview.rows.map((r) => {
              const m = state.missions.find((m) => m.id === r.missionId)!;
              const crew = state.teams.find((t) => t.id === r.teamId);
              return (
                <article className={"fleet-row " + r.status} key={r.missionId}>
                  <div className="fleet-row-title">
                    <span className="mono">{m.id}</span>
                    <h3>{m.name}</h3>
                    <span className="status-label">
                      {r.status === "proposed"
                        ? "Proposed"
                        : r.status === "committed"
                          ? "Existing commitment"
                          : "Needs intervention"}
                    </span>
                  </div>
                  <div className="fleet-row-metrics">
                    <span>
                      <small>Crew</small>
                      <b>{crew?.name || "Unassigned"}</b>
                    </span>
                    <span>
                      <small>Estimated arrival</small>
                      <b>
                        {!r.feasible
                          ? "Requires clearance"
                          : r.buffer < 0
                            ? "Deadline at risk"
                            : timeLabel(preview.at + r.minutes)}
                      </b>
                    </span>
                    <span>
                      <small>Peak delivery exposure</small>
                      <b>
                        {r.beforeExposure} → {r.exposure}/100
                      </b>
                    </span>
                    <span>
                      <small>Deadline margin</small>
                      <b>{!r.feasible ? "Unresolved" : r.buffer + " min"}</b>
                    </span>
                  </div>
                  <p>{r.reason}</p>
                  {r.reposition.length > 0 && (
                    <p className="small">
                      <b>Crew travel · {r.repositionExposure}/100 exposure:</b>{" "}
                      {r.reposition
                        .map((id) => state.nodes.find((n) => n.id === id)?.name)
                        .join(" → ")}
                    </p>
                  )}
                  <div className="fleet-row-actions">
                    <button
                      className="text-button"
                      aria-expanded={selected === r.missionId}
                      onClick={() =>
                        setSelected(
                          selected === r.missionId ? null : r.missionId,
                        )
                      }
                    >
                      {selected === r.missionId
                        ? "Hide route"
                        : r.status === "proposed"
                          ? "Inspect proposed route"
                          : r.status === "committed"
                            ? "Inspect committed route"
                            : "Inspect current route"}{" "}
                      <ArrowRight size={14} />
                    </button>
                    <button
                      className="text-button"
                      onClick={() => navigate("control", r.missionId)}
                    >
                      Open mission
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          {row && (
            <div className="fleet-map">
              <WorldMap
                state={state}
                selected={row.missionId}
                alternative={row.path}
                focusRoutes
              />
            </div>
          )}
          <div className="fleet-apply">
            <p>
              Applying approves routes and reserves crews. Repositioning starts
              immediately. Dispatch deliveries in Sleigh Control after crew
              arrival and quality checks. Gifts count only on arrival. Planning
              reserves stock in deadline order; physical cargo is consumed only
              at dispatch. A different dispatch order changes these estimates.
            </p>
            <button
              className="button button-primary"
              disabled={busy || stale || !proposals.length}
              onClick={async () => {
                if (
                  await command({ type: "apply-plan", token: preview.token })
                ) {
                  setPreview(null);
                  setSelected(null);
                }
              }}
            >
              <Check size={16} />
              Apply coordinated plan
            </button>
          </div>
        </div>
      )}
      <p className="optimizer-method">
        Deterministic deadline-first planning, with larger gift loads breaking
        ties. Each crew has one commitment. Safe route candidates minimize
        travel time + 0.2 × peak exposure across both journeys, including
        repositioning benefits and production waits. Existing occupied roads
        stay fixed. This heuristic does not guarantee a mathematical optimum.
      </p>
    </section>
  );
}
