import { useEffect, useState } from "react";
import {
  History as HistoryIcon,
  Play,
  Pause,
  ArrowUpRight,
  Rewind,
  Radio,
  Gift,
  ShieldAlert,
  Route,
  Flag,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { useWorld } from "../state/store";
import { timeLabel, statistics } from "../../shared/engine";
import { DeliveryImpact } from "../components/DeliveryImpact";
import { WorldMap } from "../components/WorldMap";
export function History() {
  const { state, frames, replay, setReplay, navigate, selected } = useWorld();
  const [category, setCategory] = useState("all");
  const [filter, setFilter] = useState("all"),
    [playing, setPlaying] = useState(false);
  const index = replay ?? frames.length - 1,
    frame = frames[index] || state;
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      const world = useWorld.getState();
      const at = world.replay ?? 0;
      if (at >= world.frames.length - 1) {
        setPlaying(false);
        return;
      }
      world.setReplay(at + 1);
    }, 650);
    return () => clearInterval(timer);
  }, [playing]);
  useEffect(
    () => () => {
      useWorld.getState().setReplay(null);
    },
    [],
  );
  const selectedMission = frame.missions.find(
    (m) => m.id === (filter === "all" ? selected : filter),
  );
  const frameStats = statistics(frame),
    initialStats = statistics(frames[0] || state);
  const markers = frames
    .map((f, i) => ({
      index: i,
      event: f.events.at(-1),
      changed:
        i === 0 || f.events.at(-1)?.id !== frames[i - 1].events.at(-1)?.id,
    }))
    .filter((m) => m.changed);
  const events = frame.events
    .filter(
      (e) =>
        (filter === "all" || e.missionId === filter) &&
        (category === "all" || e.kind === category),
    )
    .slice()
    .reverse();
  return (
    <>
      <div className="page-heading compact-heading">
        <div>
          <div className="eyebrow">THE STORY OF THE NIGHT</div>
          <h1>
            Every decision leaves a trail<span className="title-dot">.</span>
          </h1>
          <p>
            From the first warning to the final doorstep. See how it happened.
          </p>
        </div>
        <span className="status-pill">
          <HistoryIcon size={14} />
          {state.events.length} recorded events
        </span>
      </div>
      <div className="history-layout">
        <section className="replay-card">
          <div className="section-heading">
            <div>
              <span className="eyebrow">MISSION REPLAY</span>
              <h2>
                {replay !== null
                  ? "A moment from the night."
                  : "The world, right now."}
              </h2>
            </div>
            <span className="status-label">
              {replay !== null ? "Recorded · read only" : "Current state"}
            </span>
          </div>
          <div
            className={"replay-status " + (replay !== null ? "historical" : "")}
          >
            <span>
              <Radio size={14} />
              {replay !== null ? "HISTORICAL SNAPSHOT" : "LIVE SCENARIO"}
            </span>
            <strong>{timeLabel(frame.clock)} NST</strong>
            <span>
              Snapshot {index + 1} / {frames.length}
            </span>
          </div>
          <WorldMap
            state={frame}
            selected={selectedMission?.id}
            onMission={(id) => setFilter(id)}
          />
          <div className="replay-metric-strip">
            <span>
              Delivered
              <strong>
                {frameStats.delivered.toLocaleString()}
                <small> gifts</small>
              </strong>
            </span>
            <span>
              Since session start
              <strong>+{frameStats.delivered - initialStats.delivered}</strong>
            </span>
            <span>
              At risk at this moment
              <strong>
                {frameStats.atRiskGifts}
                <small> gifts</small>
              </strong>
            </span>
          </div>
          <div
            className="replay-event-track"
            aria-label="Recorded event markers"
          >
            {markers.map((marker) => (
              <button
                key={marker.index}
                className={
                  (marker.event?.kind || "system") +
                  (index === marker.index ? " selected" : "")
                }
                style={{
                  left:
                    (frames.length > 1
                      ? (marker.index / (frames.length - 1)) * 100
                      : 0) + "%",
                }}
                aria-label={
                  "Replay " +
                  timeLabel(frames[marker.index].clock) +
                  " " +
                  (marker.event?.title || "Starting state")
                }
                title={marker.event?.title}
                onClick={() => {
                  setPlaying(false);
                  setReplay(marker.index);
                }}
              >
                <span />
                {marker.event?.kind === "delivery" ? (
                  <Gift size={12} />
                ) : marker.event?.kind === "incident" ? (
                  <ShieldAlert size={12} />
                ) : (
                  <Flag size={12} />
                )}
              </button>
            ))}
          </div>
          <div className="replay-controls">
            <button
              className="icon-button"
              aria-label="Previous replay snapshot"
              disabled={index === 0}
              onClick={() => {
                setPlaying(false);
                setReplay(Math.max(0, index - 1));
              }}
            >
              <SkipBack size={16} />
            </button>
            <button
              className="icon-button"
              aria-label={playing ? "Pause replay" : "Play replay"}
              disabled={frames.length < 2}
              onClick={() => {
                if (index >= frames.length - 1) setReplay(0);
                setPlaying(!playing);
              }}
            >
              {playing ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <input
              aria-label="Replay timeline"
              type="range"
              min="0"
              max={Math.max(0, frames.length - 1)}
              value={index}
              disabled={frames.length < 2}
              onChange={(e) => {
                setPlaying(false);
                setReplay(Number(e.target.value));
              }}
            />
            <button
              className="icon-button"
              aria-label="Next replay snapshot"
              disabled={index >= frames.length - 1}
              onClick={() => {
                setPlaying(false);
                setReplay(Math.min(frames.length - 1, index + 1));
              }}
            >
              <SkipForward size={16} />
            </button>
            <span className="mono">{timeLabel(frame.clock)}</span>
            <button
              className="text-button"
              onClick={() => {
                setPlaying(false);
                setReplay(null);
              }}
            >
              Return to current <Radio size={14} />
            </button>
          </div>
          <p className="replay-caption">
            {statistics(frame).delivered} gifts delivered at this point.{" "}
            {frames.length === 1
              ? "Advance the simulation to record a journey."
              : "Last " +
                frames.length +
                " session snapshots; replay never changes your scenario."}
          </p>
          {selectedMission?.status === "completed" && (
            <DeliveryImpact state={frame} mission={selectedMission} />
          )}
        </section>
        <section className="history-log">
          <div className="section-heading">
            <h2>Operations log</h2>
            <select
              aria-label="Filter history by mission"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All missions</option>
              {state.missions.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.id}
                </option>
              ))}
            </select>
          </div>
          <label className="log-category">
            Event category
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="all">All operations</option>
              {[
                "team",
                "mission",
                "route",
                "incident",
                "delivery",
                "system",
              ].map((k) => (
                <option key={k} value={k}>
                  {k === "team"
                    ? "Crew operations"
                    : k[0].toUpperCase() + k.slice(1)}
                </option>
              ))}
            </select>
          </label>
          <div className="event-timeline">
            {events.length ? (
              events.map((e) => (
                <article
                  className={
                    "timeline-event " +
                    e.kind +
                    (e.missionId === selectedMission?.id
                      ? " event-selected"
                      : "")
                  }
                  key={e.id}
                >
                  <div className="timeline-time">
                    {timeLabel(e.at)}
                    <i>
                      {e.kind === "delivery" ? (
                        <Gift size={12} />
                      ) : e.kind === "incident" ? (
                        <ShieldAlert size={12} />
                      ) : e.kind === "route" ? (
                        <Route size={12} />
                      ) : (
                        <Flag size={12} />
                      )}
                    </i>
                  </div>
                  <div>
                    <span className="eyebrow">
                      {e.kind} {e.missionId && " / " + e.missionId}
                    </span>
                    <h3>{e.title}</h3>
                    <p>{e.detail}</p>
                    {e.teamId && (
                      <button
                        className="text-button"
                        onClick={() => navigate("headquarters", e.teamId!)}
                      >
                        View crew <ArrowUpRight size={12} />
                      </button>
                    )}
                    {e.missionId && (
                      <button
                        className="text-button"
                        onClick={() => navigate("control", e.missionId!)}
                      >
                        View mission <ArrowUpRight size={12} />
                      </button>
                    )}
                  </div>
                </article>
              ))
            ) : (
              <div className="empty-state">
                <Rewind />
                <p>No events for this mission at the selected moment.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
