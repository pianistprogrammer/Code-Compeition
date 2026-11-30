import {
  CheckCircle2,
  Clock3,
  Gift,
  ShieldCheck,
  Users,
  ArrowRight,
  X,
} from "lucide-react";
import type { Mission, Scenario } from "../../shared/schema";
import { timeLabel } from "../../shared/engine";
import { useWorld } from "../state/store";
import { Star } from "./Brand";
export function DeliveryImpact({
  state,
  mission,
}: {
  state: Scenario;
  mission: Mission;
}) {
  if (mission.status !== "completed" || mission.completedAt === null)
    return null;
  const record = mission.record,
    buffer =
      (mission.completionDeadline ?? mission.deadline) - mission.completedAt;
  const crew = state.teams.find((t) => t.id === mission.teamId);
  return (
    <section
      className="delivery-impact"
      aria-label={"Delivery impact for " + mission.id}
    >
      <div className="impact-heading">
        <Star size={28} />
        <div>
          <span className="eyebrow">DELIVERY CONFIRMED · {mission.id}</span>
          <h3>Christmas arrived here.</h3>
        </div>
        <CheckCircle2 size={22} />
      </div>
      <div className="impact-total">
        <strong>{mission.gifts}</strong>
        <span>
          gifts delivered to
          <br />
          <b>{state.nodes.find((n) => n.id === mission.destination)?.name}</b>
        </span>
      </div>
      <dl className="impact-facts">
        <div>
          <dt>
            <Clock3 size={14} /> Arrival
          </dt>
          <dd>{timeLabel(mission.completedAt)} NST</dd>
        </div>
        <div>
          <dt>Deadline performance</dt>
          <dd>
            {buffer >= 0
              ? buffer + " min early"
              : Math.abs(buffer) + " min late"}
          </dd>
        </div>
        {crew && (
          <div>
            <dt>
              <Users size={14} /> Crew
            </dt>
            <dd>{crew.name}</dd>
          </div>
        )}
        {record?.dispatchedAt !== null &&
          record?.dispatchedAt !== undefined && (
            <div>
              <dt>Actual elapsed journey</dt>
              <dd>{mission.completedAt - record.dispatchedAt} min</dd>
            </div>
          )}
      </dl>
      {record && (
        <div className="impact-recovery">
          <span className="eyebrow">
            <ShieldCheck size={14} /> RECORDED PLAN COMPARISON
          </span>
          <div className="impact-plan-numbers">
            <span>
              Peak exposure
              <strong>
                {record.original.exposure} <ArrowRight size={18} />{" "}
                {record.approved.exposure}
              </strong>
            </span>
            <span>
              Estimated travel
              <strong>
                {record.original.minutes} <ArrowRight size={18} />{" "}
                {record.approved.minutes}
                <small> min</small>
              </strong>
            </span>
          </div>
          <p>
            Estimates recorded at {timeLabel(record.original.at)} and{" "}
            {timeLabel(record.approved.at)}. Exposure is the highest road threat
            score on each recorded plan.
          </p>
        </div>
      )}
      {!record && (
        <p className="impact-note">
          This delivery predates the recorded planning session.
        </p>
      )}
    </section>
  );
}
export function DeliveryNotice() {
  const { state, arrivals, navigate, replay } = useWorld();
  const missions = state.missions.filter(
    (m) => arrivals.includes(m.id) && m.status === "completed",
  );
  if (!missions.length || replay !== null) return null;
  return (
    <aside
      className="delivery-notice"
      aria-label="New delivery confirmed"
      role="status"
      aria-live="polite"
    >
      <div className="arrival-seal">
        <Gift size={24} />
      </div>
      <div>
        <span className="eyebrow">A LITTLE MORE CHRISTMAS</span>
        <strong>
          {missions.reduce((n, m) => n + m.gifts, 0)} gifts have arrived.
        </strong>
        <span>
          {missions
            .map((m) => state.nodes.find((n) => n.id === m.destination)?.name)
            .join(" · ")}
        </span>
      </div>
      <button
        className="text-button"
        onClick={() => {
          navigate("control", missions[0].id);
          useWorld.setState({ arrivals: [] });
        }}
      >
        View impact <ArrowRight size={15} />
      </button>
      <button
        className="icon-button"
        aria-label="Dismiss delivery notification"
        onClick={() => useWorld.setState({ arrivals: [] })}
      >
        <X size={16} />
      </button>
    </aside>
  );
}
