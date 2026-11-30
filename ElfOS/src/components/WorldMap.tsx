import { useId, useState, useRef } from "react";
import { MapUnits, CrewSymbol, SleighSymbol } from "./MapUnits";
import { Terrain, Settlement } from "./WorldArt";
import { MapInspector, type Inspection } from "./MapInspector";
import {
  Layers,
  ZoomIn,
  ZoomOut,
  LocateFixed,
  ArrowUpRight,
} from "lucide-react";
import type { Scenario } from "../../shared/schema";
import { effectiveRoad, missionIssue, routeMetrics } from "../../shared/engine";
export function WorldMap({
  state,
  selected,
  alternative,
  onMission,
  compact = false,
  focusRoutes = false,
  allowPan = !compact,
}: {
  state: Scenario;
  selected?: string;
  alternative?: string[];
  onMission?: (id: string) => void;
  compact?: boolean;
  focusRoutes?: boolean;
  allowPan?: boolean;
}) {
  const [inspection, inspect] = useState<Inspection>(null);
  const [showLayers, setShowLayers] = useState(false);
  const [layers, setLayers] = useState({
    routes: true,
    missions: true,
    threats: true,
    weather: true,
    blocks: true,
    places: true,
    risk: false,
  });
  const layerNames = {
    routes: "Delivery routes",
    missions: "Missions & crews",
    threats: "Goblin threats",
    weather: "Snow & weather",
    blocks: "Roadblocks",
    places: "Operational locations",
    risk: "Risk visualization",
  };
  const uid = useId().replace(/:/g, "");
  const [zoom, setZoom] = useState(1),
    [pan, setPan] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(
    null,
  );
  const mission = state.missions.find((m) => m.id === selected);
  // One fitted coordinate system for every atlas, including route previews.
  const width = 1000 / zoom,
    height = 700 / zoom;
  const clamp = (x: number, y: number, z = zoom) => ({
    x: Math.max(0, Math.min(1000 - 1000 / z, x)),
    y: Math.max(0, Math.min(700 - 700 / z, y)),
  });
  const changeZoom = (next: number) => {
    const z = Math.max(1, Math.min(2.5, next));
    setPan(clamp(pan.x + width / 2 - 500 / z, pan.y + height / 2 - 350 / z, z));
    setZoom(z);
  };
  const source = useRef<SVGElement | null>(null);
  const closeInspection = (value: Inspection) => {
    inspect(value);
    if (!value) source.current?.focus({ preventScroll: true });
  };
  const path = (route: string[]) =>
    route
      .map((id, i) => {
        const n = state.nodes.find((n) => n.id === id)!;
        return (i ? "L" : "M") + n.x + " " + n.y;
      })
      .join(" ");

  return (
    <div
      className={
        "world-map atlas-map bounded-atlas " + (compact ? "compact-map" : "")
      }
      data-route-preview={focusRoutes || undefined}
      onKeyDown={(e) => {
        if (e.key === "Escape") closeInspection(null);
      }}
    >
      <div className="atlas-toolbar">
        <span className="eyebrow">
          NORTH POLE ATLAS{" "}
          <span className="atlas-zoom">{Math.round(zoom * 100)}%</span>
        </span>
        <div className="map-controls">
          <button
            aria-label="Map layers"
            title="Show or hide map layers"
            aria-expanded={showLayers}
            onClick={() => setShowLayers(!showLayers)}
          >
            <Layers size={18} />
          </button>
          <button
            aria-label="Zoom in"
            title="Zoom in · up to 250%"
            disabled={zoom >= 2.5}
            onClick={() => changeZoom(zoom + 0.25)}
          >
            <ZoomIn size={17} />
          </button>
          <button
            aria-label="Zoom out"
            title="Zoom out · minimum fitted world"
            disabled={zoom <= 1}
            onClick={() => changeZoom(zoom - 0.25)}
          >
            <ZoomOut size={17} />
          </button>
          <button
            aria-label="Reset map view"
            title="Reset to the complete world"
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
          >
            <LocateFixed size={17} />
          </button>
        </div>
      </div>
      <svg
        viewBox={pan.x + " " + pan.y + " " + width + " " + height}
        preserveAspectRatio="xMidYMid meet"
        className="world-svg"
        aria-label="Interactive map of the North Pole delivery network"
        data-pannable={allowPan && zoom > 1}
        onDragStart={(e) => e.preventDefault()}
        onFocusCapture={(e) => {
          const target = (e.target as Element).closest<SVGElement>(
            '[role="button"]',
          );
          if (target) {
            source.current = target;
            const box = target.getBoundingClientRect(),
              stage = e.currentTarget.getBoundingClientRect();
            if (
              target.matches(":focus-visible") &&
              (box.left < stage.left ||
                box.right > stage.right ||
                box.top < stage.top ||
                box.bottom > stage.bottom)
            ) {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }
          }
        }}
        onClickCapture={(e) => {
          const target = (e.target as Element).closest<SVGElement>(
            '[role="button"]',
          );
          if (target) source.current = target;
        }}
        onPointerDown={(e) => {
          if ((e.target as Element).closest('[role="button"]')) return;
          if (
            !allowPan ||
            zoom === 1 ||
            e.pointerType !== "mouse" ||
            e.button !== 0
          )
            return;
          drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag.current) {
            const scale = e.currentTarget.getBoundingClientRect().width / width;
            setPan(
              clamp(
                drag.current.px - (e.clientX - drag.current.x) / scale,
                drag.current.py - (e.clientY - drag.current.y) / scale,
              ),
            );
          }
        }}
        onPointerUp={(e) => {
          drag.current = null;
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            e.currentTarget.releasePointerCapture(e.pointerId);
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <g>
          <Terrain state={state} uid={uid} />
          {state.roads.map((base) => {
            const r = effectiveRoad(state, base);
            const a = state.nodes.find((n) => n.id === r.from)!,
              b = state.nodes.find((n) => n.id === r.to)!;
            return (
              <g key={r.id}>
                {layers.risk && (
                  <path
                    d={path([r.from, r.to])}
                    stroke={r.threat >= 45 ? "#b25144" : "#337763"}
                    strokeWidth={9 + r.threat / 4}
                    opacity=".25"
                    fill="none"
                  />
                )}
                <g
                  className="atlas-road"
                  data-selected={
                    inspection?.type === "road" && inspection.id === r.id
                  }
                  role="button"
                  tabIndex={layers.routes ? 0 : -1}
                  aria-label={"Inspect road " + a.name + " — " + b.name}
                  style={{ display: layers.routes ? "" : "none" }}
                  onClick={() => inspect({ type: "road", id: r.id })}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      inspect({ type: "road", id: r.id });
                    }
                  }}
                >
                  <path
                    d={"M" + a.x + " " + a.y + "L" + b.x + " " + b.y}
                    stroke="#f8faf0"
                    strokeWidth="8"
                  />
                  <path
                    d={"M" + a.x + " " + a.y + "L" + b.x + " " + b.y}
                    stroke={
                      r.blocked ? "#ad514a" : r.snow > 0 ? "#80a9ac" : "#91a18b"
                    }
                    strokeWidth={r.blocked ? 3 : 2}
                    strokeDasharray={
                      r.blocked ? "6 5" : r.snow > 0 ? "3 5" : "2 5"
                    }
                  />
                  <path
                    className="geometry-focus"
                    d={path([r.from, r.to])}
                    fill="none"
                    stroke="#f3cf75"
                    strokeWidth="15"
                  />
                  <path
                    className="road-target"
                    d={path([r.from, r.to])}
                    fill="none"
                    stroke="transparent"
                    strokeWidth="18"
                  />
                </g>
                {layers.weather && r.snow > 0 && (
                  <g
                    className="map-hazard"
                    data-selected={
                      inspection?.type === "road" && inspection.id === r.id
                    }
                    role="button"
                    tabIndex={0}
                    aria-label={"Inspect snow on " + a.name + " — " + b.name}
                    onClick={() => inspect({ type: "road", id: r.id })}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        inspect({ type: "road", id: r.id });
                      }
                    }}
                    transform={
                      "translate(" +
                      (a.x + b.x) / 2 +
                      " " +
                      ((a.y + b.y) / 2 - 16) +
                      ")"
                    }
                  >
                    <ellipse rx="38" ry="20" fill="#eefbfa" opacity=".45" />
                    <circle r="12" fill="#305b70" stroke="#eaf7ee" />
                    <path
                      d="M0-7V7M-6-4L6 4M-6 4L6-4"
                      stroke="#eaf7ee"
                      strokeWidth="1.5"
                    />
                  </g>
                )}
                {layers.blocks && r.blocked && (
                  <g
                    className="map-hazard"
                    data-selected={
                      inspection?.type === "road" && inspection.id === r.id
                    }
                    role="button"
                    tabIndex={0}
                    aria-label={
                      "Inspect roadblock on " + a.name + " — " + b.name
                    }
                    onClick={() => inspect({ type: "road", id: r.id })}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        inspect({ type: "road", id: r.id });
                      }
                    }}
                    transform={
                      "translate(" +
                      (a.x + b.x) / 2 +
                      " " +
                      (a.y + b.y) / 2 +
                      ")"
                    }
                  >
                    <circle r="12" fill="#f9eee6" stroke="#ac4545" />
                    <path
                      d="M-5-5L5 5M5-5L-5 5"
                      stroke="#ac4545"
                      strokeWidth="2"
                    />
                  </g>
                )}
                {layers.threats && r.threat >= 45 && (
                  <g
                    className="map-hazard"
                    data-selected={
                      inspection?.type === "road" && inspection.id === r.id
                    }
                    role="button"
                    tabIndex={0}
                    aria-label={"Inspect threat on " + a.name + " — " + b.name}
                    onClick={() => inspect({ type: "road", id: r.id })}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        inspect({ type: "road", id: r.id });
                      }
                    }}
                  >
                    <ellipse
                      cx={(a.x + b.x) / 2}
                      cy={(a.y + b.y) / 2}
                      rx="63"
                      ry="40"
                      fill="#b34e44"
                      opacity=".14"
                      className="threat-pulse"
                    />
                    <ellipse
                      cx={(a.x + b.x) / 2}
                      cy={(a.y + b.y) / 2}
                      rx="63"
                      ry="40"
                      fill="none"
                      stroke="#a7584b"
                      strokeDasharray="4 6"
                      strokeOpacity=".55"
                    />
                    <g
                      transform={
                        "translate(" +
                        (a.x + b.x) / 2 +
                        " " +
                        ((a.y + b.y) / 2 - 20) +
                        ")"
                      }
                    >
                      <path
                        d="M-17-12L-10 1-10 10 0 16 10 10 10 1 17-12 6-7 0-10-6-7z"
                        fill="#713e38"
                        stroke="#f6d09a"
                        strokeWidth="2"
                      />
                      <path
                        d="M-7 1l5 2M7 1L2 3"
                        stroke="#ffdf87"
                        strokeWidth="2"
                      />
                    </g>
                  </g>
                )}
              </g>
            );
          })}
          {layers.routes &&
            mission?.record &&
            mission.record.visited.length > 1 && (
              <path
                d={path(mission.record.visited)}
                fill="none"
                stroke="#246b61"
                strokeWidth="5"
                strokeDasharray="2 7"
                pointerEvents="none"
              />
            )}
          {layers.routes && mission && mission.route.length > 1 && (
            <>
              <path
                d={path(mission.route)}
                fill="none"
                pointerEvents="none"
                stroke="#f9f4df"
                strokeWidth="9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={path(mission.route)}
                fill="none"
                stroke={
                  !mission.confirmed || missionIssue(state, mission)
                    ? "#94643d"
                    : "#2e7558"
                }
                data-route-state={
                  mission.confirmed ? "approved" : "awaiting-review"
                }
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                pointerEvents="none"
                className={mission.status === "enroute" ? "active-route" : ""}
                strokeDasharray="8 5"
              />
            </>
          )}
          {layers.routes && alternative && (
            <>
              <path
                d={path(alternative)}
                fill="none"
                pointerEvents="none"
                stroke="#f5edcf"
                strokeWidth="10"
                strokeLinejoin="round"
              />
              <path
                d={path(alternative)}
                fill="none"
                stroke={
                  routeMetrics(state, alternative).exposure >= 65
                    ? "#ac4545"
                    : routeMetrics(state, alternative).exposure >= 45
                      ? "#94643d"
                      : "#247456"
                }
                strokeWidth="4"
                strokeLinejoin="round"
                pointerEvents="none"
                className="route-preview"
              />
            </>
          )}
          {layers.places &&
            state.nodes.map((n) => (
              <g
                key={n.id}
                role="button"
                tabIndex={0}
                aria-label={"Inspect " + n.name}
                className="map-location"
                data-selected={
                  inspection?.type === "place" && inspection.id === n.id
                }
                onClick={() => inspect({ type: "place", id: n.id })}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    inspect({ type: "place", id: n.id });
                  }
                }}
                transform={"translate(" + n.x + " " + n.y + ")"}
              >
                <ellipse
                  className="geometry-focus"
                  cy="8"
                  rx="38"
                  ry="25"
                  fill="#f3cf7533"
                  stroke="#f3cf75"
                  strokeWidth="3"
                />
                <Settlement node={n} />
                <text
                  y={
                    n.kind === "headquarters"
                      ? 55
                      : n.kind === "junction"
                        ? 31
                        : 49
                  }
                  textAnchor="middle"
                  className={
                    "map-label " +
                    (n.kind === "headquarters" ? "map-label-hq" : "")
                  }
                >
                  {n.name}
                </text>
                {n.kind === "headquarters" && (
                  <text y="73" textAnchor="middle" className="map-sub">
                    SANTA’S HEADQUARTERS
                  </text>
                )}
              </g>
            ))}
          {layers.missions && (
            <MapUnits
              state={state}
              inspection={inspection}
              inspect={inspect}
              onMission={onMission}
            />
          )}
        </g>
      </svg>
      <div className="map-top-label">
        <span className="live-dot" /> NORTH POLE ATLAS{" "}
        <span className="map-coordinate">78° N · 015° E</span>
      </div>
      {showLayers && (
        <div className="atlas-layers" aria-label="Map layer controls">
          <strong>World layers</strong>
          {(Object.keys(layerNames) as (keyof typeof layers)[]).map((key) => (
            <label key={key}>
              <span>{layerNames[key]}</span>
              <input
                type="checkbox"
                checked={layers[key]}
                onChange={() =>
                  setLayers((prev) => ({ ...prev, [key]: !prev[key] }))
                }
              />
            </label>
          ))}
          <small>Hide overlays to explore the landscape.</small>
        </div>
      )}
      {inspection && (
        <MapInspector
          state={state}
          inspection={inspection}
          inspect={closeInspection}
          onMission={onMission}
        />
      )}
      <div className="map-legend">
        {layers.missions && (
          <>
            <span title="Stationed crews; count includes available and reserved crews">
              <svg viewBox="-13 -12 27 25" aria-hidden="true">
                <CrewSymbol />
              </svg>
              Crews · count
            </span>
            <span>
              <svg viewBox="-15 -12 32 26" aria-hidden="true">
                <SleighSymbol loaded />
              </svg>
              Delivery
            </span>
            <span>
              <i className="legend-dot crew-ready" />
              Available
            </span>
            <span>
              <i className="legend-dot crew-assigned" />
              Assigned
            </span>
            <span>
              <i className="legend-dot crew-moving" />
              Repositioning
            </span>
            <span>
              <i className="legend-dot crew-unavailable" />
              Unavailable / hold
            </span>
          </>
        )}

        {layers.routes && selected && (
          <span>
            <i className="legend-line selected" />
            Selected plan
          </span>
        )}
        {layers.routes &&
          mission?.record &&
          mission.record.visited.length > 1 && (
            <span>
              <i className="legend-line travelled" />
              Travelled
            </span>
          )}
        {layers.risk && <span>Band width = road exposure</span>}
        <span>
          <i className="legend-line" />
          Delivery road
        </span>
        <span>
          <i className="legend-line snow" />
          Snow passage
        </span>
        <span>
          <i className="legend-dot danger" />
          Threat zone
        </span>
        {layers.routes && alternative && (
          <span>
            <i
              className="legend-line alternate"
              style={
                routeMetrics(state, alternative).exposure >= 65
                  ? { borderColor: "#ac4545" }
                  : undefined
              }
            />
            {routeMetrics(state, alternative).exposure >= 65
              ? "Unsafe reference"
              : "Proposed route"}
          </span>
        )}
      </div>
      {compact && (
        <button
          className="map-open"
          onClick={() => onMission?.(selected || "SL-021")}
        >
          Open Sleigh Control <ArrowUpRight size={16} />
        </button>
      )}
    </div>
  );
}
