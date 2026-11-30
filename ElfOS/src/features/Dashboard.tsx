import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Gift,
  Radio,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { useWorld } from "../state/store";
import {
  statistics,
  recommendations,
  timeLabel,
  teamAvailable,
  plural,
} from "../../shared/engine";
import { crewStatus } from "../components/CrewStatus";
import { PolarScene } from "../components/WorldArt";
import { WorldMap } from "../components/WorldMap";
import { Star } from "../components/Brand";
export function Dashboard() {
  const { state, navigate } = useWorld();
  const stats = statistics(state),
    insights = recommendations(state),
    urgent = insights.find((r) => r.priority !== "ready");
  const prod = Math.round(
    (stats.productionTotal
      ? stats.productionReady / stats.productionTotal
      : 1) * 100,
  );
  return (
    <>
      <div className="page-heading cinematic-hero">
        <PolarScene />
        <div className="hero-shade" />
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="tiny-star">✦</span> CHRISTMAS EVE · FIELD
            OPERATIONS
          </div>
          <h1>
            A little wonder.
            <br />
            <em>A world to deliver.</em>
          </h1>
          <p>The night is ours to make extraordinary.</p>
          <div className="hero-readiness">
            <span className="live-dot" />
            <strong>{stats.readiness}% ready</strong>
            <span>·</span>
            {stats.active} {plural(stats.active, "mission")} underway
            <span>·</span>
            {stats.atRiskGifts} gifts need attention
          </div>
        </div>
        <div className="countdown">
          <span className="eyebrow">UNTIL CHRISTMAS</span>
          <strong>
            {String(Math.floor((1440 - state.clock) / 60)).padStart(2, "0")}
            <span>h</span> {String((1440 - state.clock) % 60).padStart(2, "0")}
            <span>m</span>
          </strong>
          <span className="muted small">
            Christmas Eve · North Pole Standard Time
          </span>
        </div>
      </div>
      <section className="readiness-strip" aria-label="Christmas readiness">
        <div className="readiness-main">
          <div
            className="readiness-ring"
            style={
              { "--progress": stats.readiness + "%" } as React.CSSProperties
            }
          >
            <span>
              {stats.readiness}
              <small>%</small>
            </span>
          </div>
          <div>
            <span className="eyebrow">CHRISTMAS READINESS</span>
            <strong>
              {stats.complete
                ? "Every planned wish delivered."
                : "Wonder, in the making."}
            </strong>
            {stats.complete && (
              <span className="small">
                {stats.delivered.toLocaleString()} gifts delivered · 0
                outstanding · workshop complete
              </span>
            )}
            <span className="small muted">Production 45% · deliveries 55%</span>
          </div>
        </div>
        <div className="strip-metric">
          <span>
            <Gift size={15} /> Gifts delivered
          </span>
          <strong data-testid="dashboard-delivered">
            {stats.delivered.toLocaleString()}
            <small> / {stats.gifts.toLocaleString()}</small>
          </strong>
          <div className="mini-track">
            <i
              style={{
                width:
                  (stats.gifts ? stats.delivered / stats.gifts : 1) * 100 + "%",
              }}
            />
          </div>
        </div>
        <div className="strip-metric">
          <span>
            <Radio size={15} /> Missions underway
          </span>
          <strong>
            {String(stats.active).padStart(2, "0")}
            <small>
              {" "}
              /{" "}
              {
                state.missions.filter(
                  (m) => m.status !== "completed" && m.status !== "cancelled",
                ).length
              }{" "}
              open
            </small>
          </strong>
          <span className="small muted">Across the northern territories</span>
        </div>
        <div className="strip-metric">
          <span>
            <ShieldAlert size={15} /> Wishes at risk
          </span>
          <strong className={stats.atRiskGifts ? "text-danger" : ""}>
            {stats.atRiskGifts}
            <small> gifts</small>
          </strong>
          <button
            className="text-button"
            onClick={() => navigate("intelligence")}
          >
            {stats.atRisk.length
              ? "Review " +
                stats.atRisk.length +
                " mission" +
                (stats.atRisk.length === 1 ? "" : "s")
              : "No deliveries need attention"}{" "}
            <ArrowRight size={13} />
          </button>
        </div>
      </section>
      <div className="overview-grid">
        <section className="map-card">
          <div className="section-heading">
            <div>
              <span className="eyebrow">THE LIVING NORTH POLE</span>
              <h2>Every road leads to wonder.</h2>
            </div>
            <span className="status-pill">
              <span className="live-dot" />
              World connected
            </span>
          </div>
          <WorldMap
            state={state}
            selected={urgent?.missionId || "SL-021"}
            compact
            onMission={(id) => navigate("control", id)}
          />
          <div className="map-card-footer">
            <span>
              <span className="live-dot" />
              {state.nodes.filter((n) => n.kind === "village").length} villages
              · {state.roads.length} connected roads
            </span>
            <span>Christmas Eve / {timeLabel(state.clock)} NST</span>
          </div>
        </section>
        <aside className="overview-aside">
          <section className="northstar-card">
            <div className="ns-brand">
              <Star size={22} />
              <span>North Star</span>
              <span className="ns-tag">INTELLIGENCE</span>
            </div>
            <h2>
              {urgent
                ? "A safer way to\nmake their night."
                : "Clear skies.\nBright possibilities."}
            </h2>
            <p>
              {urgent
                ? state.missions.find((m) => m.id === urgent.missionId)!.name +
                  (urgent.route
                    ? " needs your attention. Review the available approach."
                    : " needs your attention. Road access needs intervention.")
                : stats.complete
                  ? "All allocated gifts have arrived. Revisit the deliveries and decisions in Operations Log."
                  : "Your deliveries are on track. Review the remaining plans and keep the wonder moving."}
            </p>
            {urgent && (
              <div className="ns-insight">
                <ShieldAlert size={17} />
                <div>
                  <strong>{urgent.title}</strong>
                  <span>
                    {
                      state.missions.find((m) => m.id === urgent.missionId)!
                        .gifts
                    }{" "}
                    gifts deserve a safe arrival.
                  </span>
                </div>
              </div>
            )}
            <button
              className="button button-gold"
              onClick={() =>
                stats.complete
                  ? navigate("history")
                  : navigate(
                      "control",
                      urgent?.missionId ||
                        state.missions.find(
                          (m) => !["completed", "cancelled"].includes(m.status),
                        )?.id,
                    )
              }
            >
              {urgent
                ? "Review recovery plan"
                : stats.complete
                  ? "Review delivery history"
                  : "Review delivery plans"}{" "}
              <ArrowUpRight size={16} />
            </button>
            <div className="ns-footer">
              Graph-based insight. Elf-led decisions.
            </div>
          </section>
          <section className="workshop-card">
            <div className="section-heading small-heading">
              <h3>Inside the workshop</h3>
              <Sparkles size={17} />
            </div>
            <div className="production-total">
              <strong>
                {prod}
                <small>%</small>
              </strong>
              <span>
                gifts crafted
                <br />
                and quality checked
              </span>
            </div>
            <div className="production-bar">
              {state.batches.map((b) => (
                <i
                  key={b.id}
                  style={{
                    flex: b.quantity,
                    opacity: 0.5 + (b.ready / b.quantity) * 0.5,
                  }}
                >
                  <span style={{ width: (b.ready / b.quantity) * 100 + "%" }} />
                </i>
              ))}
            </div>
            <div className="production-caption">
              <span>{stats.productionReady.toLocaleString()} ready</span>
              <span>{stats.productionTotal.toLocaleString()} planned</span>
            </div>
            {state.batches.map((b) => (
              <div className="batch-row" key={b.id}>
                <span>{b.name}</span>
                {b.ready === b.quantity ? (
                  <Check size={14} />
                ) : (
                  <small>
                    {b.ready}/{b.quantity}
                  </small>
                )}
              </div>
            ))}
          </section>
        </aside>
      </div>
      <div className="overview-bottom">
        <section className="crew-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">GOOD THINGS TAKE A TEAM</span>
              <h2>Meet your night shift.</h2>
            </div>
            <span className="small muted">
              {stats.available} {plural(stats.available, "crew")} available ·{" "}
              {stats.elves} elves
            </span>
          </div>
          <div className="crew-grid">
            {state.teams.map((t, i) => (
              <button
                className="crew-row"
                key={t.id}
                onClick={() => navigate("headquarters", t.id)}
              >
                <div className={"crew-avatar avatar-" + i}>
                  {t.name
                    .split(" ")
                    .map((x) => x[0])
                    .join("")}
                </div>
                <div>
                  <strong>{t.name}</strong>
                  <span>
                    {t.members.length} elves · {crewStatus(state, t).label} ·{" "}
                    {t.specialty}
                  </span>
                </div>
                <i
                  className={"availability " + crewStatus(state, t).key}
                  aria-label={crewStatus(state, t).label}
                />
              </button>
            ))}
          </div>
        </section>
        <section className="recent-section">
          <div className="section-heading">
            <h2>The latest from the Pole</h2>
            <button className="text-button" onClick={() => navigate("history")}>
              Full log <ArrowRight size={14} />
            </button>
          </div>
          {state.events
            .slice(-3)
            .reverse()
            .map((e) => (
              <div key={e.id} className="recent-event">
                <span className={"event-point " + e.kind} />
                <div>
                  <strong>{e.title}</strong>
                  <small>
                    {e.missionId || "North Pole"} · {timeLabel(e.at)}
                  </small>
                </div>
              </div>
            ))}
        </section>
      </div>
    </>
  );
}
