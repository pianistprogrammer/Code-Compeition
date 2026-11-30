import { crewStatus } from "../components/CrewStatus";
import { useState } from "react";
import {
  ArrowRight,
  Check,
  Clock3,
  Gift,
  MapPin,
  Search,
  Shield,
  ShieldAlert,
  Send,
  Users,
  Route,
  Snowflake,
  Flag,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";
import { useWorld } from "../state/store";
import { WorldMap } from "../components/WorldMap";
import { DeliveryImpact } from "../components/DeliveryImpact";
import { DeliveryEstimate } from "../components/DeliveryEstimate";
import { MissionPlanner } from "../components/MissionPlanner";
import { Modal } from "../components/Modal";
import { Star } from "../components/Brand";
import {
  missionMetrics,
  missionIssue,
  routeMetrics,
  teamAvailable,
  timeLabel,
  statistics,
  cargoReady,
  deliveryProjection,
  missionCrewState,
  type RouteOption,
} from "../../shared/engine";
export function Control({ onCrisis }: { onCrisis: () => void }) {
  const {
    state,
    selected,
    navigate,
    command,
    analyze,
    busy,
    notify,
    setPlaying,
  } = useWorld();
  const [planner, setPlanner] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [filter, setFilter] = useState("All missions"),
    [query, setQuery] = useState(""),
    [preview, setPreview] = useState<RouteOption[] | null>(null),
    [choice, setChoice] = useState(0),
    [analyzing, setAnalyzing] = useState(false),
    [team, setTeam] = useState("");
  const mission =
    state.missions.find((m) => m.id === selected) || state.missions[0];
  const metric = missionMetrics(state, mission),
    issue = missionIssue(state, mission),
    destination = state.nodes.find((n) => n.id === mission.destination)!;
  const option = preview?.[choice];
  const proposed = option
    ? routeMetrics(state, option.path, mission.deadline)
    : null;
  const editable =
    mission.status !== "completed" &&
    mission.status !== "cancelled" &&
    mission.segmentElapsed === 0;
  const candidates = state.teams.filter((t) =>
    teamAvailable(state, t.id, mission),
  );
  const selectedTeam =
    team && candidates.some((t) => t.id === team)
      ? team
      : candidates[0]?.id || "";
  const supplyReady = cargoReady(state, mission);
  const estimate = deliveryProjection(state, mission);
  const dispatchSteps = [
    {
      done: mission.confirmed && metric.feasible && metric.exposure < 65,
      label: "Safe route approved",
    },
    {
      done: !!mission.teamId && teamAvailable(state, mission.teamId, mission),
      label: "Available crew assigned",
    },
    { done: supplyReady, label: "Gifts quality checked" },
  ];
  const rows = state.missions.filter(
    (m) =>
      (m.name + " " + m.id).toLowerCase().includes(query.toLowerCase()) &&
      (filter === "All missions" ||
        (filter === "Attention" && !!missionIssue(state, m)) ||
        (filter === "In transit" && m.status === "enroute") ||
        (filter === "Delivered" && m.status === "completed")),
  );
  async function openPreview() {
    setPlaying(false);
    setAnalyzing(true);
    try {
      const options = await analyze(mission.id);
      setChoice(
        Math.max(
          0,
          options.findIndex((o) => o.priority === "safest"),
        ),
      );
      setPreview(options);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Analysis unavailable.", true);
    } finally {
      setAnalyzing(false);
    }
  }
  return (
    <>
      <div className="page-heading compact-heading">
        <div>
          <div className="eyebrow">DELIVERY & RESCUE OPERATIONS</div>
          <h1>
            Sleigh Control<span className="title-dot">.</span>
          </h1>
          <p>Plan the route. Brief the crew. Follow every delivery.</p>
        </div>
        <div className="heading-actions">
          <button
            className="button button-primary"
            onClick={() => {
              setPlaying(false);
              setPlanner(true);
            }}
          >
            + Create mission
          </button>
          <button className="button button-secondary" onClick={onCrisis}>
            <ShieldAlert size={16} /> Simulate an incident
          </button>
        </div>
      </div>
      <div className="mission-toolbar">
        <div className="filter-tabs">
          {["All missions", "Attention", "In transit", "Delivered"].map((f) => (
            <button
              className={filter === f ? "active" : ""}
              aria-pressed={filter === f}
              key={f}
              onClick={() => setFilter(f)}
            >
              {f}
              {f === "Attention" && (
                <span>
                  {state.missions.filter((m) => missionIssue(state, m)).length}
                </span>
              )}
            </button>
          ))}
        </div>
        <label className="search-field">
          <Search size={16} />
          <input
            aria-label="Search missions"
            placeholder="Find a mission…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <div className="mission-picker">
        {rows.length ? (
          rows.map((m) => (
            <button
              key={m.id}
              aria-pressed={mission.id === m.id}
              className={
                "mission-tab " + (mission.id === m.id ? "selected" : "")
              }
              onClick={() => {
                navigate("control", m.id);
                setTeam("");
                setPreview(null);
              }}
            >
              <span className="mono">
                {m.id}
                <i
                  className={
                    "mission-dot " +
                    (m.status === "completed"
                      ? "delivered"
                      : missionIssue(state, m)
                        ? "risk"
                        : "")
                  }
                />
              </span>
              <strong>{m.name}</strong>
              <span>
                {m.gifts} gifts{" "}
                <span className="tab-status">
                  {m.status === "cancelled"
                    ? "Cancelled"
                    : m.status === "completed"
                      ? "Delivered"
                      : missionIssue(state, m)
                        ? "Needs attention"
                        : m.status === "enroute"
                          ? "In transit"
                          : "Awaiting dispatch"}
                </span>
              </span>
            </button>
          ))
        ) : (
          <div className="empty-state">
            No missions match this view. Try another filter or search.
          </div>
        )}
      </div>
      <div className="control-layout">
        <section className="control-map-panel">
          <div className="section-heading">
            <div>
              <span className="eyebrow">OPERATIONAL MAP</span>
              <h2>The northern territories</h2>
            </div>
            <span className="status-pill">
              <span className="live-dot" />
              {timeLabel(state.clock)} NST
            </span>
          </div>
          <WorldMap
            state={state}
            selected={mission.id}
            onMission={(id) => navigate("control", id)}
          />
          <div className="route-footnote">
            <Shield size={15} />
            <span>
              Roads at or above 65 exposure pause crews at the next checkpoint.
            </span>
            <span className="mono">
              {state.nodes.length} NODES / {state.roads.length} ROADS
            </span>
          </div>
        </section>
        <aside className="mission-detail" aria-label="Selected mission details">
          <div className="detail-id">
            <span className="mono">{mission.id} / DELIVERY MISSION</span>
            <span className={"status-label " + (issue ? "warning" : "")}>
              {mission.status === "cancelled"
                ? "Cancelled"
                : mission.status === "completed"
                  ? "Delivered"
                  : issue
                    ? "Attention"
                    : mission.status === "enroute"
                      ? "In transit"
                      : "Planned"}
            </span>
          </div>
          <h2>{mission.name}</h2>
          <div className="destination">
            <MapPin size={15} />
            {destination.name}
            <span> / Northern territories</span>
          </div>
          <div className="mission-facts">
            <div>
              <Gift size={16} />
              <strong>{mission.gifts}</strong>
              <span>
                {mission.status === "completed"
                  ? "gifts delivered"
                  : mission.status === "cancelled"
                    ? "gifts released"
                    : mission.status === "planned"
                      ? "gifts allocated"
                      : "gifts on board"}
              </span>
            </div>
            <div>
              <Clock3 size={16} />
              <strong>
                {timeLabel(
                  mission.status === "completed"
                    ? (mission.completionDeadline ?? mission.deadline)
                    : mission.deadline,
                )}
              </strong>
              <span>delivery deadline</span>
            </div>
          </div>
          {mission.status === "cancelled" ? (
            <div className="route-brief">
              This promise was cancelled before dispatch. Its {mission.gifts}{" "}
              gifts and crew reservation were released. The record remains in
              Operations Log.
            </div>
          ) : mission.status === "completed" ? (
            <DeliveryImpact state={state} mission={mission} />
          ) : (
            <>
              <div className="dispatch-area">
                <div className="dispatch-checklist">
                  {dispatchSteps.map((step) => (
                    <span
                      key={step.label}
                      className={step.done ? "done" : "pending"}
                    >
                      {step.done ? (
                        <CheckCircle2 size={15} />
                      ) : (
                        <Clock3 size={15} />
                      )}{" "}
                      {step.label}
                    </span>
                  ))}
                </div>
                <button
                  className="button button-primary full"
                  disabled={
                    busy ||
                    state.clock >= 1440 ||
                    !editable ||
                    !supplyReady ||
                    !mission.confirmed ||
                    !mission.teamId ||
                    mission.status === "enroute" ||
                    !teamAvailable(state, mission.teamId, mission) ||
                    !metric.feasible ||
                    metric.exposure >= 65
                  }
                  onClick={() =>
                    command({ type: "dispatch", missionId: mission.id })
                  }
                >
                  <Send size={16} />
                  {mission.status === "enroute"
                    ? "Mission underway"
                    : mission.status === "holding"
                      ? "Resume mission"
                      : "Dispatch mission"}
                </button>
                <span>
                  {state.clock >= 1440
                    ? "Christmas Eve has ended. Reset the scenario to begin another night."
                    : mission.status === "enroute"
                      ? "Use the simulation clock to follow the journey."
                      : dispatchSteps.find((step) => !step.done)?.label ===
                          "Gifts quality checked"
                        ? "Advance workshop production: more quality-checked gifts are needed."
                        : dispatchSteps.every((step) => step.done)
                          ? "All checks complete. Ready for departure clearance."
                          : mission.teamId &&
                              !teamAvailable(state, mission.teamId, mission)
                            ? missionCrewState(state, mission) +
                              ". Review crew operations in Headquarters."
                            : "Approve a safe route and assign a crew to dispatch."}
                </span>
              </div>
              {issue && (
                <div className="mission-warning">
                  <ShieldAlert size={17} />
                  <div>
                    <strong>{issue}</strong>
                    <p>
                      {!metric.feasible
                        ? "A road closure affects this plan. Review a new approach."
                        : metric.exposure >= 45
                          ? "A goblin patrol is active on this route. North Star has assessed safer approaches."
                          : estimate.buffer !== null && estimate.buffer < 0
                            ? "The current arrival estimate is outside the delivery window."
                            : "Review route approval and crew readiness before departure."}
                    </p>
                  </div>
                </div>
              )}
              {mission.status === "planned" && (
                <button
                  className="text-button cancel-mission"
                  onClick={() => {
                    setPlaying(false);
                    setCancelling(true);
                  }}
                >
                  Cancel undispatched mission · release {mission.gifts} gifts
                </button>
              )}
              <div className="detail-section">
                <div className="section-label">
                  <span>PLANNED APPROACH</span>
                  <span>
                    {mission.confirmed ? (
                      <>
                        <Check size={12} /> Approved
                      </>
                    ) : (
                      "Awaiting review"
                    )}
                  </span>
                </div>
                <div className="route-nodes">
                  {mission.route.map((id, i) => (
                    <span key={id}>
                      {i > 0 && <ChevronRight size={11} />}{" "}
                      {state.nodes.find((n) => n.id === id)?.name}
                    </span>
                  ))}
                </div>
                <div className="route-numbers">
                  <span>
                    <Clock3 size={14} />
                    {metric.feasible ? metric.minutes + " min" : "No route"}
                  </span>
                  <span className={metric.exposure >= 45 ? "text-danger" : ""}>
                    <Shield size={14} />
                    {metric.exposure}/100 exposure
                  </span>
                </div>
                <button
                  className="button button-primary full"
                  disabled={!editable || analyzing || busy}
                  onClick={openPreview}
                >
                  <Star size={15} />
                  {analyzing
                    ? "Calculating approaches…"
                    : "Compare recovery routes"}
                  <ArrowRight size={16} />
                </button>
                {mission.segmentElapsed > 0 && (
                  <p className="small muted">
                    Crew is travelling. Advance to the next checkpoint before
                    replanning.
                  </p>
                )}
              </div>
              <div className="detail-section">
                <div className="section-label">
                  <span>ELF DEPLOYMENT</span>
                  <Users size={14} />
                </div>
                {mission.teamId && (
                  <p className="assigned-crew">
                    <span
                      className={
                        "live-dot crew-dot-" +
                        crewStatus(
                          state,
                          state.teams.find((t) => t.id === mission.teamId)!,
                        ).key
                      }
                    />
                    {state.teams.find((t) => t.id === mission.teamId)?.name}
                    <small>
                      {
                        crewStatus(
                          state,
                          state.teams.find((t) => t.id === mission.teamId)!,
                        ).label
                      }
                    </small>
                  </p>
                )}
                {editable && (
                  <div className="team-assignment">
                    <label className="sr-only" htmlFor="team-select">
                      Available crew
                    </label>
                    <select
                      id="team-select"
                      value={selectedTeam}
                      onChange={(e) => setTeam(e.target.value)}
                      disabled={!candidates.length}
                    >
                      {!candidates.length && (
                        <option value="">No crew at this checkpoint</option>
                      )}
                      {candidates.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} · {t.members.length} elves
                        </option>
                      ))}
                    </select>
                    <button
                      className="button button-secondary"
                      disabled={
                        busy || !selectedTeam || selectedTeam === mission.teamId
                      }
                      onClick={() =>
                        command({
                          type: "assign",
                          missionId: mission.id,
                          teamId: selectedTeam,
                        })
                      }
                    >
                      Assign
                    </button>
                  </div>
                )}
                {selectedTeam && (
                  <div className="crew-brief">
                    <span className="crew-avatar">
                      {state.teams
                        .find((t) => t.id === selectedTeam)
                        ?.name.split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </span>
                    <div>
                      <b>
                        {
                          state.teams.find((t) => t.id === selectedTeam)
                            ?.specialty
                        }
                      </b>
                      <small>
                        {state.teams
                          .find((t) => t.id === selectedTeam)
                          ?.members.join(" · ")}
                      </small>
                    </div>
                  </div>
                )}
                <p className="small muted">
                  Crews must be available at the mission’s current checkpoint.
                </p>
              </div>
              <DeliveryEstimate estimate={estimate} />
              {mission.status === "planned" && (
                <p className="small muted">
                  Quality-checked stock is shared and consumed at dispatch. This
                  estimate uses currently free stock; the fleet preview
                  additionally reserves stock for earlier-priority missions.
                </p>
              )}
            </>
          )}
        </aside>
      </div>
      {planner && <MissionPlanner onClose={() => setPlanner(false)} />}
      {cancelling && (
        <Modal
          title="Release this mission’s allocation?"
          onClose={() => setCancelling(false)}
        >
          <p className="modal-intro">
            {mission.name}: {mission.gifts} gifts return to unallocated stock.
            Its crew reservation is released. Repositioning already underway
            continues to its checkpoint.
          </p>
          <div className="modal-actions">
            <button
              className="button button-secondary"
              onClick={() => setCancelling(false)}
            >
              Keep mission
            </button>
            <button
              className="button button-primary"
              disabled={busy}
              onClick={async () => {
                if (await command({ type: "cancel", missionId: mission.id }))
                  setCancelling(false);
              }}
            >
              Cancel mission & release gifts
            </button>
          </div>
        </Modal>
      )}
      {preview && (
        <Modal
          title="A clearer way forward."
          wide
          onClose={() => setPreview(null)}
        >
          <p className="modal-intro">
            North Star has evaluated the roads to {destination.name}. Compare
            the tradeoffs, then make the call.
          </p>
          {preview.length === 0 ? (
            <div className="empty-state">
              <ShieldAlert />
              <h3>No feasible route</h3>
              <p>
                No connected approach was found. Review road access in the
                incident center and recalculate.
              </p>
            </div>
          ) : (
            <>
              <div className="route-choice">
                {preview.map((o, i) => (
                  <button
                    key={o.path.join("/")}
                    className={
                      (choice === i ? "selected " : "") +
                      (o.metrics.exposure >= 65 ? "unsafe-reference" : "")
                    }
                    aria-pressed={choice === i}
                    onClick={() => setChoice(i)}
                  >
                    <span>
                      {o.priority === "safest" ? (
                        <Shield size={18} />
                      ) : (
                        <Route size={18} />
                      )}
                    </span>
                    <strong>
                      {o.priority === "safest"
                        ? "Safer approach"
                        : o.priority === "fastest"
                          ? "Fastest approach"
                          : "Balanced approach"}
                    </strong>
                    <small>
                      {o.metrics.minutes} min · {o.metrics.exposure}/100
                      exposure
                      {o.metrics.exposure >= 65
                        ? " · Unsafe reference only"
                        : ""}
                    </small>
                    {choice === i && <Check size={16} />}
                  </button>
                ))}
              </div>
              <div className="preview-map">
                <WorldMap
                  state={state}
                  selected={mission.id}
                  alternative={option!.path}
                  focusRoutes
                />
              </div>
              <div className="comparison">
                <div className="comparison-current">
                  <span className="eyebrow">CURRENT PLAN</span>
                  <h3>
                    {metric.feasible
                      ? "The original approach"
                      : "An interrupted approach"}
                  </h3>
                  <div className="comparison-route">
                    {mission.route
                      .map((id) => state.nodes.find((n) => n.id === id)?.name)
                      .join(" → ")}
                  </div>
                  <dl>
                    <div>
                      <dt>Travel remaining</dt>
                      <dd>
                        {metric.feasible
                          ? metric.minutes + " min"
                          : "Unavailable"}
                      </dd>
                    </div>
                    <div>
                      <dt>Peak threat exposure</dt>
                      <dd>{metric.exposure}/100</dd>
                    </div>
                    <div>
                      <dt>Travel-only deadline buffer</dt>
                      <dd>{metric.buffer} min</dd>
                    </div>
                  </dl>
                </div>
                <div
                  className={
                    "comparison-proposed " +
                    (proposed!.exposure >= 65 ? "unsafe-plan" : "")
                  }
                >
                  <span className="eyebrow">
                    <Star size={12} /> PROPOSED PLAN · ESTIMATE
                  </span>
                  <h3>
                    {proposed!.exposure >= 65
                      ? "Unsafe — choose another approach"
                      : option!.priority === "safest"
                        ? "A little longer. A lot safer."
                        : "Make every minute count."}
                  </h3>
                  <div className="comparison-route">
                    {option!.path
                      .map((id) => state.nodes.find((n) => n.id === id)?.name)
                      .join(" → ")}
                  </div>
                  <dl>
                    <div>
                      <dt>Travel remaining</dt>
                      <dd>
                        {proposed!.minutes} min{" "}
                        <small>
                          {proposed!.minutes - metric.minutes >= 0 ? "+" : ""}
                          {proposed!.minutes - metric.minutes}
                        </small>
                      </dd>
                    </div>
                    <div>
                      <dt>Peak threat exposure</dt>
                      <dd>
                        {proposed!.exposure}/100{" "}
                        <small>
                          {proposed!.exposure - metric.exposure > 0 ? "+" : ""}
                          {proposed!.exposure - metric.exposure}
                        </small>
                      </dd>
                    </div>
                    <div>
                      <dt>Travel-only deadline buffer</dt>
                      <dd className={proposed!.buffer < 0 ? "text-danger" : ""}>
                        {proposed!.buffer} min{" "}
                        <small>
                          {proposed!.exposure >= 65
                            ? "Cannot dispatch"
                            : "Before prerequisites"}
                        </small>
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
              <DeliveryEstimate
                estimate={deliveryProjection(state, mission, {
                  path: option!.path,
                })}
              />
              <div className="whatif-summary">
                <Gift size={17} />
                <span>
                  <strong>{mission.gifts} gifts affected.</strong>{" "}
                  {candidates.length} crew{candidates.length === 1 ? "" : "s"}{" "}
                  available at this checkpoint.{" "}
                  {proposed!.snowMinutes > 0
                    ? proposed!.snowMinutes + " minutes of snow delay included."
                    : "No snow delay on this approach."}
                </span>
              </div>
              <p className="small muted explanation">
                Exposure is the highest road threat score, not a probability.
                Safer routing minimizes travel minutes + 0.6 × each road’s
                exposure; fastest routing minimizes travel time. Duplicate
                routes are shown once. These are deterministic estimates, not
                completed deliveries.
              </p>
              <div className="modal-actions">
                <button
                  className="button button-secondary"
                  onClick={() => setPreview(null)}
                >
                  Keep current plan
                </button>
                <button
                  className="button button-primary"
                  disabled={
                    busy || !proposed!.feasible || proposed!.exposure >= 65
                  }
                  onClick={async () => {
                    if (
                      await command({
                        type: "route",
                        missionId: mission.id,
                        path: option!.path,
                        priority: option!.priority,
                      })
                    )
                      setPreview(null);
                  }}
                >
                  Approve recovery plan <ArrowRight size={16} />
                </button>
              </div>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
