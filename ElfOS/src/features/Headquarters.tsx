import { crewStatus } from "../components/CrewStatus";
import { useState } from "react";
import { Users, Navigation, Clock3, Gift, ArrowUpRight } from "lucide-react";
import { useWorld } from "../state/store";
import { WorldMap } from "../components/WorldMap";
import {
  crewBenefit,
  crewRouteMetrics,
  crewTravelMinutes,
  crewMovementReady,
  plural,
  findRoute,
  teamAvailable,
  timeLabel,
} from "../../shared/engine";
const profiles: Record<string, [string, string, string]> = {
  Juniper: [
    "Route captain",
    "Keeps a hand-drawn atlas of every warm hearth north of the winter sea.",
    "#355f53",
  ],
  Bramble: [
    "Field mechanic",
    "Can mend a sleigh runner with copper wire and a remarkably calm voice.",
    "#854e3e",
  ],
  Wren: [
    "Signal scout",
    "Reads distant lantern signals before anyone else spots the light.",
    "#536979",
  ],
  Astrid: [
    "Mountain navigator",
    "Names the snowdrifts so no crew ever loses its bearings twice.",
    "#4c637b",
  ],
  Finch: [
    "Weather reader",
    "Carries a pocket barometer and a thermos of cloudberry tea.",
    "#6e6444",
  ],
  Rowan: [
    "Ridge guide",
    "Knows which mountain shelters always have a spare wool blanket.",
    "#705046",
  ],
  Moss: [
    "Trail keeper",
    "Leaves tiny evergreen markers along difficult winter passages.",
    "#426b53",
  ],
  Clover: [
    "Village liaison",
    "Remembers every village bell and the families waiting beneath it.",
    "#71623c",
  ],
  Pip: [
    "Doorstep specialist",
    "Ties the final ribbon on every parcel, even when mittens get in the way.",
    "#815447",
  ],
  Hazel: [
    "Workshop coordinator",
    "Turns a room full of ribbon, timber and wishes into an orderly dispatch.",
    "#6b596b",
  ],
  Flint: [
    "Cargo engineer",
    "Balances each load with the precision of a music-box maker.",
    "#406774",
  ],
  Robin: [
    "Quality steward",
    "Checks every wooden wheel, knitted seam and handwritten name tag.",
    "#7b5143",
  ],
};
function Avatar({ name }: { name: string; index?: number }) {
  const index = [...name].reduce((n, c) => n + c.charCodeAt(0), 0) % 6;
  const color = profiles[name]?.[2] || "#355f53";
  return (
    <svg className="elf-portrait" viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="39" fill="#e8e5cf" />
      <path d="M13 78Q17 52 40 55Q63 52 67 78" fill={color} />
      <path d="M22 35L12 30 21 47M58 35L68 30 59 47" fill="#d4ad86" />
      <ellipse
        cx="40"
        cy="39"
        rx="20"
        ry="23"
        fill={index % 2 ? "#d2a07d" : "#e3bb94"}
      />
      <path
        d={
          index % 2
            ? "M19 33Q21 4 46 10L67 26Q44 16 58 34Z"
            : "M17 31L39 0 61 31Q40 25 17 31"
        }
        fill={color}
      />
      <path
        d="M18 31Q40 25 62 31"
        fill="none"
        stroke="#c8ad66"
        strokeWidth="6"
      />
      <circle cx="32" cy="39" r="2" fill="#283e34" />
      <circle cx="48" cy="39" r="2" fill="#283e34" />
      <path
        d="M34 50Q40 54 46 50"
        stroke="#814c3c"
        strokeWidth="2"
        fill="none"
      />
      {index % 3 === 1 && (
        <path d="M24 39h14m4 0h14m-18 0h4" stroke="#695a35" strokeWidth="2" />
      )}
      <path
        d="M28 61L40 68 52 61"
        stroke="#ead5a0"
        strokeWidth="3"
        fill="none"
      />
    </svg>
  );
}
export function Headquarters() {
  const { state, command, busy, navigate, selectedCrew } = useWorld();
  const crewId = selectedCrew;
  const setCrew = (id: string) => navigate("headquarters", id);
  const [member, setMember] = useState("Juniper"),
    [destination, setDestination] = useState("depot"),
    [missionId, setMission] = useState("");
  const crew = state.teams.find((t) => t.id === crewId) || state.teams[0];
  const available = teamAvailable(state, crew.id),
    movement = crew.reposition;
  const assignment = state.missions.find((m) => m.id === crew.missionId);
  const history = state.missions.filter(
    (m) => m.teamId === crew.id && m.status === "completed",
  );
  const path = findRoute(state, crew.node, destination, "balanced", true, crew);
  const metric = path && crewRouteMetrics(state, crew, path);
  const eligible = state.missions.filter(
    (m) =>
      ["planned", "holding"].includes(m.status) &&
      m.segmentElapsed === 0 &&
      !m.teamId &&
      m.node === crew.node,
  );
  const choice = eligible.some((m) => m.id === missionId)
    ? missionId
    : eligible[0]?.id || "";
  const name = crew.members.includes(member) ? member : crew.members[0];
  const location = (id: string) => state.nodes.find((n) => n.id === id)?.name;
  const activity = (id: string) => {
    const t = state.teams.find((t) => t.id === id)!;
    return crewStatus(state, t).label;
  };
  return (
    <>
      <div className="page-heading compact-heading">
        <div>
          <div className="eyebrow">THE PEOPLE BEHIND THE PROMISE</div>
          <h1>
            Elf Headquarters<span className="title-dot">.</span>
          </h1>
          <p>Know your crew. Give every journey a good beginning.</p>
        </div>
        <span className="status-pill">
          <Users size={16} />
          {state.teams.reduce((n, t) => n + t.members.length, 0)} elves ·{" "}
          {state.teams.filter((t) => teamAvailable(state, t.id)).length}{" "}
          {plural(
            state.teams.filter((t) => teamAvailable(state, t.id)).length,
            "crew",
          )}{" "}
          ready
        </span>
      </div>
      <div className="headquarters-crews">
        {state.teams.map((t, i) => (
          <button
            key={t.id}
            className={"crew-card " + (t.id === crew.id ? "selected" : "")}
            aria-pressed={t.id === crew.id}
            onClick={() => {
              setCrew(t.id);
              setMember(t.members[0]);
            }}
          >
            <div className="crew-card-top">
              <span className="mono">CREW / 0{i + 1}</span>
              <span
                className={"crew-status status-" + crewStatus(state, t).key}
              >
                {activity(t.id)}
              </span>
            </div>
            <div className="crew-portraits">
              {t.members.map((name, j) => (
                <Avatar key={name} name={name} index={i + j} />
              ))}
            </div>
            <h2>{t.name}</h2>
            <p>{t.specialty}</p>
            <span>
              {t.reposition
                ? "→ " + location(t.reposition.destination)
                : location(t.node)}{" "}
              · {t.members.length} elves
            </span>
          </button>
        ))}
      </div>
      <div className="headquarters-layout">
        <section className="crew-dossier" aria-label="Crew dossier">
          <div className="section-heading">
            <div>
              <span className="eyebrow">MEET YOUR CREW</span>
              <h2>{crew.name}</h2>
            </div>
            <span
              className={"status-label status-" + crewStatus(state, crew).key}
            >
              {activity(crew.id)}
            </span>
          </div>
          <div className="crew-member-list">
            {crew.members.map((n, i) => (
              <button
                className={n === name ? "selected" : ""}
                aria-pressed={n === name}
                key={n}
                onClick={() => setMember(n)}
              >
                <Avatar name={n} index={i} />
                <span>
                  <strong>{n}</strong>
                  <small>{profiles[n]?.[0] || "Delivery specialist"}</small>
                </span>
              </button>
            ))}
          </div>
          <article className="elf-story">
            <span className="eyebrow">{profiles[name]?.[0]}</span>
            <h3>{name}</h3>
            <p>{profiles[name]?.[1]}</p>
            <span className="small">
              Member of {crew.name} · {crew.specialty}
            </span>
          </article>
          <div className="crew-stat-strip">
            <span>
              <Gift size={18} />
              <strong>{history.reduce((n, m) => n + m.gifts, 0)}</strong>gifts
              delivered
            </span>
            <span>
              <Navigation size={18} />
              <strong>{history.length}</strong>completed{" "}
              {plural(history.length, "mission")}
            </span>
            <span>
              <Clock3 size={18} />
              <strong>{assignment?.gifts || 0}</strong>gifts committed
            </span>
          </div>
          <p className="small muted">
            Workload and delivery history are shared by the current crew.
            Individual task splits are not recorded.
          </p>
          <div className="crew-history">
            <h3>Tonight’s crew record</h3>
            {state.events
              .filter(
                (e) =>
                  e.teamId === crew.id ||
                  (!e.teamId &&
                    e.missionId &&
                    state.missions.some(
                      (m) => m.id === e.missionId && m.teamId === crew.id,
                    )),
              )
              .slice(-6)
              .reverse()
              .map((e) => (
                <div key={e.id}>
                  <time>{timeLabel(e.at)}</time>
                  <span>
                    <b>{e.title}</b>
                    <small>{e.detail}</small>
                  </span>
                </div>
              ))}
            {!history.length && !crew.missionId && !movement && (
              <p className="small muted">
                A fresh watch. No completed deliveries recorded for this crew
                yet.
              </p>
            )}
          </div>
        </section>
        <aside className="crew-operations" aria-label="Crew operations">
          <span className="eyebrow">NEXT ASSIGNMENT</span>
          <h2>Put good hands to work.</h2>
          <p>
            <strong>{location(crew.node)}</strong> ·{" "}
            {movement
              ? "last checkpoint"
              : assignment?.status === "enroute"
                ? "last checkpoint"
                : "current checkpoint"}
          </p>
          <div className="specialty-note">
            <b>{crew.specialty}</b>
            <p>{crewBenefit(crew)}</p>
            <small>
              Empty sleighs only; loaded deliveries use standard road times.
              Every road takes at least 1 minute.
            </small>
          </div>
          {assignment && (
            <div className="route-brief">
              <div>
                <strong>{assignment.name}</strong>
                <p>
                  {assignment.gifts} gifts · {assignment.status}
                </p>
                <button
                  className="text-button"
                  onClick={() => navigate("control", assignment.id)}
                >
                  Open assigned mission <ArrowUpRight size={14} />
                </button>
              </div>
            </div>
          )}
          {movement && (
            <div className="movement-brief">
              <span className="eyebrow">
                {crewMovementReady(state, crew)
                  ? "CREW IN TRANSIT"
                  : "SAFETY HOLD"}
              </span>
              <h3>To {location(movement.destination)}</h3>
              <p>{movement.route.map(location).join(" → ")}</p>
              <strong>
                {crewTravelMinutes(state, crew)} min remaining{" "}
                {!crewMovementReady(state, crew)
                  ? "after clearance"
                  : "estimated"}
              </strong>
              <p className="small">
                Advance the simulation to travel. Occupied roads finish before a
                new route or stop can be requested.
              </p>
              <button
                className="button button-secondary"
                disabled={busy || movement.segmentElapsed > 0}
                onClick={() =>
                  command({ type: "stop-reposition", teamId: crew.id })
                }
              >
                Stop repositioning at checkpoint
              </button>
            </div>
          )}
          {available && (
            <>
              <label className="operation-field">
                Eligible mission
                <select
                  value={choice}
                  onChange={(e) => setMission(e.target.value)}
                >
                  {!eligible.length && (
                    <option value="">No unassigned mission here</option>
                  )}
                  {eligible.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} · {m.gifts} gifts
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="button button-primary full"
                disabled={busy || !choice}
                onClick={() =>
                  command({
                    type: "assign",
                    teamId: crew.id,
                    missionId: choice,
                  })
                }
              >
                Assign crew to mission
              </button>
              <div className="operation-divider" />
              <label className="operation-field">
                Reposition destination
                <select
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                >
                  {state.nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name}
                    </option>
                  ))}
                </select>
              </label>
              <div className="route-brief">
                <div>
                  <strong>
                    {metric
                      ? metric.minutes +
                        " min · " +
                        metric.exposure +
                        "/100 exposure"
                      : "No safe approach"}
                  </strong>
                  <p>{path?.map(location).join(" → ")}</p>
                </div>
              </div>
              <button
                className="button button-secondary full"
                disabled={
                  busy ||
                  !metric ||
                  metric.buffer < 0 ||
                  crew.node === destination
                }
                onClick={() =>
                  command({ type: "reposition", teamId: crew.id, destination })
                }
              >
                <Navigation size={16} />
                Start crew repositioning
              </button>
            </>
          )}
          {!available && !movement && !assignment && (
            <p className="form-note">
              This crew is unavailable. Resolve its incident in North Star
              before assigning work.
            </p>
          )}
        </aside>
      </div>
      <section className="headquarters-map">
        <div className="section-heading">
          <div>
            <span className="eyebrow">THE NIGHT SHIFT, IN MOTION</span>
            <h2>Every crew has a place.</h2>
          </div>
          <span className="small muted">Select a crew or checkpoint</span>
        </div>
        <WorldMap
          state={state}
          selected={assignment?.id}
          onMission={(id) => navigate("control", id)}
        />
      </section>
    </>
  );
}
