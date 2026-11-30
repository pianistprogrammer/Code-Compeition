import {
  ArrowUpRight,
  ShieldAlert,
  CheckCircle2,
  Network,
  Route,
  Users,
  Clock3,
} from "lucide-react";
import { useWorld } from "../state/store";
import { recommendations, statistics, timeLabel } from "../../shared/engine";
import { GlobalOptimizer } from "../components/GlobalOptimizer";
import { Star } from "../components/Brand";
import { RecommendationAnalysis } from "../components/RecommendationAnalysis";
export function Intelligence({ onCrisis }: { onCrisis: () => void }) {
  const { state, navigate, command, busy } = useWorld();
  const insights = recommendations(state),
    stats = statistics(state),
    incidents = state.incidents.filter((i) => !i.resolved);
  return (
    <>
      <div className="page-heading compact-heading">
        <div>
          <div className="eyebrow">OPERATIONAL INTELLIGENCE</div>
          <h1>
            Follow your North Star<span className="title-dot">.</span>
          </h1>
          <p>A clear view of the situation. A considered way forward.</p>
        </div>
        <button className="button button-secondary" onClick={onCrisis}>
          <ShieldAlert size={16} /> Simulate an incident
        </button>
      </div>
      <section className="intelligence-banner">
        <div className="intelligence-symbol">
          <Star size={64} />
        </div>
        <div>
          <span className="eyebrow">YOUR WORLD, UNDERSTOOD</span>
          <h2>
            {stats.atRisk.length
              ? stats.atRisk.length +
                " mission" +
                (stats.atRisk.length === 1 ? " needs" : "s need") +
                " a little guidance."
              : "The night is looking bright."}
          </h2>
          <p>
            North Star connects road conditions, deadlines, and crew
            availability. Every recommendation has a reason. Every decision
            stays with you.
          </p>
        </div>
        <div className="intelligence-count">
          <strong>{stats.atRiskGifts}</strong>
          <span>wishes to protect</span>
        </div>
      </section>
      <GlobalOptimizer />
      <div className="intel-layout">
        <section>
          <div className="section-heading">
            <h2>Your next best moves</h2>
            <span className="small muted">Ranked by urgency & gift impact</span>
          </div>
          <div className="recommendations">
            {insights.length ? (
              insights.map((r, i) => {
                const m = state.missions.find((m) => m.id === r.missionId)!;
                return (
                  <article className="recommendation" key={m.id}>
                    <div className="recommendation-number">0{i + 1}</div>
                    <div className="recommendation-body">
                      <div className="recommendation-meta">
                        <span
                          className={
                            "status-label " +
                            (r.priority === "ready" ? "" : "warning")
                          }
                        >
                          {r.priority === "critical"
                            ? "Critical"
                            : r.priority === "attention"
                              ? "Needs attention"
                              : "Ready to plan"}
                        </span>
                        <span className="mono">
                          {m.id} · {m.gifts} GIFTS
                        </span>
                      </div>
                      <h3>{r.title}</h3>
                      <p>{r.reason}</p>
                      <RecommendationAnalysis
                        state={state}
                        mission={m}
                        recommendation={r}
                      />
                      <button
                        className="text-button"
                        onClick={() => navigate("control", m.id)}
                      >
                        Review {m.name} <ArrowUpRight size={15} />
                      </button>
                    </div>
                  </article>
                );
              })
            ) : (
              <div className="empty-state">
                <CheckCircle2 />
                <h3>
                  {stats.complete
                    ? "Every planned wish delivered."
                    : "Every wish is on its way."}
                </h3>
                <p>
                  {stats.complete
                    ? "No deliveries remain. Review the completed journeys in Operations Log. World incidents remain separate from delivery alerts."
                    : "No recovery actions are needed. Follow active missions on the map."}
                </p>
              </div>
            )}
          </div>
        </section>
        <aside className="incident-panel">
          <div className="section-heading">
            <h2>Incident center</h2>
            <span className="count-badge">{incidents.length}</span>
          </div>
          {incidents.length ? (
            incidents.map((i) => (
              <article className="incident-row" key={i.id}>
                <div className="eyebrow">
                  <ShieldAlert size={13} />
                  {timeLabel(i.at)} · {i.kind}
                </div>
                <h3>{i.title}</h3>
                <p>{i.detail}</p>
                <div className="incident-actions">
                  <button
                    className="text-button"
                    onClick={() => navigate("control", i.missionId || "SL-021")}
                  >
                    Inspect mission <ArrowUpRight size={13} />
                  </button>
                  <button
                    className="resolve-button"
                    disabled={busy}
                    onClick={() =>
                      command({ type: "resolve", incidentId: i.id })
                    }
                  >
                    Resolve incident
                  </button>
                </div>
              </article>
            ))
          ) : (
            <div className="empty-state compact-empty">
              <CheckCircle2 />
              <p>No active incidents.</p>
            </div>
          )}
        </aside>
      </div>
      <section className="method-panel">
        <div>
          <Star size={23} />
          <h3>Intelligence with a clear explanation.</h3>
          <p>
            North Star is a deterministic decision-support engine. It does not
            use a generative AI service.
          </p>
        </div>
        <span>
          <Network /> Weighted graph routing
        </span>
        <span>
          <Clock3 /> Deadline analysis
        </span>
        <span>
          <Users /> Crew conflict checks
        </span>
        <span>
          <Route /> Explainable alternatives
        </span>
      </section>
    </>
  );
}
