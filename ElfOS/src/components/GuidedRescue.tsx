import { useState } from "react";
import { ArrowRight, Compass, X, CheckCircle2 } from "lucide-react";
import { useWorld } from "../state/store";
import { missionMetrics } from "../../shared/engine";
export function GuidedRescue() {
  const [open, setOpen] = useState(false);
  const { state, view, navigate, command, busy, replay } = useWorld();
  const m = state.missions.find((m) => m.id === "SL-021")!;
  const stage =
    m.status === "completed"
      ? view === "history"
        ? 7
        : 6
      : m.status === "enroute" || m.status === "holding"
        ? 5
        : m.confirmed
          ? m.teamId
            ? 4
            : 3
          : view === "intelligence"
            ? 2
            : view === "control"
              ? 1
              : 0;
  const steps = [
    [
      "A promise to Bellhaven",
      "240 gifts need a safer approach. Start with the alert on the overview.",
      "Inspect Bellhaven",
    ],
    [
      "Read the territory",
      "Inspect the goblin marker near Frostbridge, then compare recovery routes in the mission panel.",
      "Open North Star",
    ],
    [
      "Understand the tradeoff",
      "Expand “Preview recommended route” to inspect and approve the proposed route.",
      "Open route workspace",
    ],
    [
      "Brief the crew",
      "The plan is approved. Choose an available team and select Assign in Sleigh Control.",
      "Open crew assignment",
    ],
    [
      "Give departure clearance",
      "Use Dispatch mission. Gifts remain in transit until the crew reaches Bellhaven.",
      "Open dispatch controls",
    ],
    [
      "Follow the real journey",
      m.status === "holding"
        ? "The crew is holding. Resolve the blocker or approve a recovery plan."
        : missionMetrics(state, m).minutes +
          " minutes remain. Advance the clock or use the live simulation controls.",
      "Advance 5 minutes",
    ],
    [
      "See Christmas arrive",
      "Inspect the recorded delivery impact, then open the log to revisit the decisions.",
      "Review the replay",
    ],
    [
      "Every decision, remembered",
      "Scrub the replay timeline. Historical totals and the map move together; your current scenario is unchanged.",
      "Return to overview",
    ],
  ];
  function action() {
    if (stage === 5) {
      void command({ type: "advance", minutes: 5 });
      return;
    }
    navigate(
      stage === 1
        ? "intelligence"
        : stage === 6
          ? "history"
          : stage === 7
            ? "overview"
            : "control",
      "SL-021",
    );
  }
  return (
    <div className={"guided-rescue " + (open ? "guide-open" : "")}>
      {!open ? (
        <button className="guide-launch" onClick={() => setOpen(true)}>
          <Compass size={15} /> Guided rescue <span>~3 min</span>
        </button>
      ) : (
        <section aria-label="Guided rescue">
          <div className="guide-step">
            {stage === 7 ? <CheckCircle2 size={21} /> : <Compass size={22} />}
            <span>{stage + 1} / 8</span>
          </div>
          <div>
            <span className="eyebrow">OPTIONAL FIELD GUIDE</span>
            <h2>{steps[stage][0]}</h2>
            <p>
              {m.status === "cancelled"
                ? "Bellhaven was cancelled in this scenario. Reset the demo to begin the guided rescue again."
                : replay !== null && stage === 5
                  ? "Replay is read only. Return to current in Operations Log before advancing the live mission."
                  : steps[stage][1]}
            </p>
            <div
              className="guide-progress"
              aria-label={"Step " + (stage + 1) + " of 8"}
            >
              {steps.map((_, i) => (
                <i key={i} className={i <= stage ? "done" : ""} />
              ))}
            </div>
          </div>
          <button
            className="text-button"
            disabled={busy || (stage === 5 && replay !== null)}
            onClick={action}
          >
            {steps[stage][2]} <ArrowRight size={14} />
          </button>
          <button
            className="icon-button"
            aria-label="Close guided rescue"
            onClick={() => setOpen(false)}
          >
            <X size={17} />
          </button>
        </section>
      )}
    </div>
  );
}
