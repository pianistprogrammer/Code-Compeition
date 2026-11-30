import type { Scenario } from "../../shared/schema";
import { crewPosition, missionPosition } from "../../shared/engine";
import { crewStatus } from "./CrewStatus";
import type { Inspection } from "./MapInspector";
export function CrewSymbol() {
  return (
    <g fill="currentColor">
      <circle cx="-3" cy="-5" r="3" />
      <path d="M-9 5Q-9-1-3-1T3 5Z" />
      <circle cx="5" cy="-4" r="2.3" />
      <path d="M4 0Q10 0 10 5H5Z" />
    </g>
  );
}
export function SleighSymbol({ loaded = false }: { loaded?: boolean }) {
  return (
    <g
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      <path d="M-11 8H8Q13 8 13 3M-8 5V8M6 5V8M-9-5V4H7L10-1M-9-1H8" />
      {loaded ? (
        <>
          <path d="M-5-7H3V-1H-5Z" fill="currentColor" strokeWidth=".5" />
          <path d="M-1-7V-1" stroke="#254e43" strokeWidth="1" />
        </>
      ) : (
        <path d="M-5-3H3" />
      )}
    </g>
  );
}
const parking: Record<string, [number, number]> = {
  hq: [-87, -17],
  workshop: [-64, 0],
  depot: [60, -22],
  aurora: [57, -8],
  pine: [49, 5],
  frost: [54, 1],
  bell: [57, -8],
  holly: [57, -15],
  harbor: [-62, -9],
  ginger: [62, -10],
  ridge: [57, 7],
};
export function MapUnits({
  state,
  inspection,
  inspect,
  onMission,
}: {
  state: Scenario;
  inspection: Inspection;
  inspect: (v: Inspection) => void;
  onMission?: (id: string) => void;
}) {
  const parked = state.teams.filter(
    (t) =>
      !t.reposition &&
      !state.missions.some(
        (m) =>
          m.id === t.missionId &&
          (m.status === "enroute" || m.status === "holding"),
      ),
  );
  const keyOpen =
    (open: () => void) => (e: React.KeyboardEvent<SVGGElement>) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    };
  return (
    <>
      {state.nodes.map((n) => {
        const crews = parked.filter((t) => t.node === n.id);
        if (!crews.length) return null;
        const [dx, dy] = parking[n.id] || [55, -20];
        const statuses = crews.map((t) => crewStatus(state, t));
        const key = statuses.every((s) => s.key === statuses[0].key)
          ? statuses[0].key
          : "mixed";
        const open = () =>
          inspect(
            crews.length === 1
              ? { type: "team", id: crews[0].id }
              : { type: "crews", id: n.id },
          );
        const label =
          crews.length === 1
            ? "Inspect crew " + crews[0].name
            : "Inspect " + crews.length + " crews at " + n.name;
        return (
          <g
            key={n.id}
            role="button"
            tabIndex={0}
            aria-label={label}
            className={"map-unit crew-marker status-" + key}
            data-selected={
              (inspection?.type === "crews" && inspection.id === n.id) ||
              (inspection?.type === "team" &&
                crews.some((t) => t.id === inspection.id))
            }
            transform={"translate(" + (n.x + dx) + " " + (n.y + dy) + ")"}
            onClick={open}
            onKeyDown={keyOpen(open)}
          >
            <title>
              {label +
                " · " +
                crews
                  .map((t, i) => t.name + ": " + statuses[i].label)
                  .join("; ")}
            </title>
            <rect
              className="geometry-focus"
              x="-26"
              y="-20"
              width="56"
              height="40"
              rx="20"
              fill="none"
              stroke="#e8bf60"
              strokeWidth="3"
            />
            <rect
              className="marker-body"
              x="-22"
              y="-16"
              width="48"
              height="32"
              rx="16"
              stroke="#f9f2d9"
              strokeWidth="2"
            />
            <g transform="translate(-7 0)" color="#f9edd0">
              <CrewSymbol />
            </g>
            <text x="14" y="5" textAnchor="middle" className="crew-count">
              {crews.length}
            </text>
            <circle
              className="marker-status"
              cx="-18"
              cy="-13"
              r="4"
              stroke="#f9f2d9"
              strokeWidth="1.4"
            />
          </g>
        );
      })}
      {state.teams
        .filter((t) => t.reposition)
        .map((t) => {
          const p = crewPosition(state, t),
            status = crewStatus(state, t);
          const open = () => inspect({ type: "team", id: t.id });
          return (
            <g
              key={t.id}
              role="button"
              tabIndex={0}
              aria-label={"Inspect crew " + t.name}
              className={"map-unit crew-marker status-" + status.key}
              data-selected={
                inspection?.type === "team" && inspection.id === t.id
              }
              transform={"translate(" + p.x + " " + p.y + ")"}
              onClick={open}
              onKeyDown={keyOpen(open)}
            >
              <title>{t.name + " · " + status.label}</title>
              <circle
                className="geometry-focus"
                r="23"
                fill="none"
                stroke="#e8bf60"
                strokeWidth="3"
              />
              <circle
                className="marker-body"
                r="18"
                stroke="#fff1d0"
                strokeWidth="2"
              />
              <g color="#fff0cb">
                <SleighSymbol />
              </g>
              <path
                d="M-25-2H-20M-29 3H-22"
                stroke="#caa469"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </g>
          );
        })}
      {state.missions
        .filter((m) => m.status === "enroute" || m.status === "holding")
        .map((m) => {
          const p = missionPosition(state, m);
          const team = state.teams.find((t) => t.id === m.teamId);
          const status = team
            ? crewStatus(state, team)
            : { key: "holding", label: "Needs crew" };
          const open = () => {
            inspect({ type: "mission", id: m.id });
            onMission?.(m.id);
          };
          return (
            <g
              key={m.id}
              role="button"
              tabIndex={0}
              aria-label={"Track " + m.name}
              className={"map-unit crew-marker status-" + status.key}
              data-selected={
                (inspection?.type === "mission" && inspection.id === m.id) ||
                (inspection?.type === "team" && inspection.id === m.teamId)
              }
              transform={"translate(" + p.x + " " + p.y + ")"}
              onClick={open}
              onKeyDown={keyOpen(open)}
            >
              <title>
                {m.id + " · " + status.label + " · " + m.gifts + " gifts"}
              </title>
              <circle
                className="geometry-focus"
                r="23"
                fill="none"
                stroke="#e8bf60"
                strokeWidth="3"
              />
              <circle
                className="marker-body"
                r="18"
                stroke="#fff1d0"
                strokeWidth="2"
              />
              <g color="#fff0cb">
                <SleighSymbol loaded />
              </g>
              {m.status === "holding" && (
                <path d="M-5-14V-9M0-14V-9" stroke="#ffecc2" strokeWidth="2" />
              )}
              <text y="-28" textAnchor="middle" className="map-unit-label">
                {m.id}
              </text>
            </g>
          );
        })}
    </>
  );
}
