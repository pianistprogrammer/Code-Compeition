import { useState } from "react";
import { Plus, Gift, Route } from "lucide-react";
import { useWorld } from "../state/store";
import {
  findRoute,
  routeMetrics,
  statistics,
  teamAvailable,
  timeLabel,
  deliveryProjection,
} from "../../shared/engine";
import { DeliveryEstimate } from "./DeliveryEstimate";
import type { MissionDraft } from "../../shared/schema";
import { Modal } from "./Modal";
export function MissionPlanner({ onClose }: { onClose: () => void }) {
  const { state, command, busy, navigate } = useWorld();
  const stock = statistics(state);
  const [draft, setDraft] = useState<MissionDraft>({
    name: "",
    origin: "hq",
    destination: "ginger",
    gifts: 40,
    deadline: Math.min(1440, state.clock + 90),
    priority: "balanced",
    teamId: null,
  });
  const [error, setError] = useState("");
  const [giftInput, setGiftInput] = useState("40");
  const path = findRoute(
    state,
    draft.origin,
    draft.destination,
    draft.priority,
    true,
  );
  const metrics = path && routeMetrics(state, path, draft.deadline);
  const estimate =
    path &&
    deliveryProjection(state, {
      ...draft,
      id: "preview",
      node: draft.origin,
      route: path,
      status: "planned",
      confirmed: true,
      completedAt: null,
      segmentElapsed: 0,
      segmentDuration: 0,
    });
  const candidates = state.teams.filter(
    (t) => teamAvailable(state, t.id) && t.node === draft.origin,
  );
  const releasable = state.missions.filter((m) => m.status === "planned");
  const issues = [
    draft.name.trim().length < 3
      ? "Mission name needs at least 3 characters."
      : null,
    draft.origin === draft.destination
      ? "Origin and destination must be different checkpoints."
      : null,
    !Number.isInteger(draft.gifts) || draft.gifts < 1
      ? "Gift allocation must be a whole number of at least 1."
      : draft.gifts > stock.unallocated
        ? "Gift allocation exceeds the " +
          stock.unallocated +
          " gifts available. Release an existing allocation first."
        : null,
    !metrics
      ? "No safe route connects these checkpoints. Review road incidents in North Star."
      : metrics.buffer < 0
        ? "Deadline is too early: allow at least " +
          metrics.minutes +
          " minutes for this route."
        : null,
    draft.deadline <= state.clock
      ? "Choose a deadline after the current North Pole time."
      : null,
    estimate &&
    (estimate.productionWait === null ||
      (metrics && metrics.buffer < estimate.productionWait))
      ? "Production waiting plus travel exceeds this deadline. Choose a later delivery window."
      : null,
    draft.teamId && !candidates.some((t) => t.id === draft.teamId)
      ? "That crew is no longer available at the origin. Choose another crew or assign later."
      : null,
  ].filter(Boolean);
  const valid = issues.length === 0;
  const field = <K extends keyof MissionDraft>(
    key: K,
    value: MissionDraft[K],
  ) => setDraft((d) => ({ ...d, [key]: value }));
  return (
    <Modal title="A new promise to deliver." onClose={onClose} wide>
      <p className="modal-intro">
        Allocate gifts, choose a safe approach, and reserve a crew. This mission
        joins the live Christmas Eve operation.
      </p>
      <div className="stock-banner">
        <Gift size={21} />
        <div>
          <strong>{stock.unallocated} gifts available to allocate</strong>
          <span>
            {stock.gifts} allocated · {stock.productionReady} quality checked /{" "}
            {stock.productionTotal} total
          </span>
        </div>
      </div>
      {stock.unallocated === 0 && (
        <div className="form-note">
          All gifts already have a destination.{" "}
          {releasable.length
            ? "Cancel an undispatched mission in Sleigh Control to release its allocation."
            : "No undispatched missions can release stock. The current production total is fully committed."}
          {releasable.length > 0 && (
            <button
              className="text-button"
              onClick={() => {
                navigate("control", releasable.at(-1)!.id);
                onClose();
              }}
            >
              Review {releasable.at(-1)!.name} · {releasable.at(-1)!.gifts}{" "}
              gifts
            </button>
          )}
        </div>
      )}
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setError("");
          if (!valid) return;
          if (await command({ type: "create", draft })) {
            const id = useWorld.getState().state.missions.at(-1)!.id;
            navigate("control", id);
            onClose();
          } else
            setError(
              useWorld.getState().toast?.message || "Review mission details.",
            );
        }}
      >
        <div className="operations-form">
          <label className="span-two">
            Mission name
            <input
              required
              minLength={3}
              maxLength={80}
              value={draft.name}
              onChange={(e) => field("name", e.target.value)}
              placeholder="Gingerbread evening express"
            />
          </label>
          <label>
            Origin checkpoint
            <select
              value={draft.origin}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  origin: e.target.value,
                  teamId: null,
                }))
              }
            >
              {state.nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Destination
            <select
              value={draft.destination}
              onChange={(e) => field("destination", e.target.value)}
            >
              {state.nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Gift allocation
            <input
              type="number"
              required
              min={1}
              max={Math.max(1, stock.unallocated)}
              value={giftInput}
              onChange={(e) => {
                const value = e.target.value.replace(/^0+(?=\d)/, "");
                setGiftInput(value);
                field("gifts", value === "" ? 0 : Number(value));
              }}
              onBlur={() =>
                setGiftInput(giftInput === "" ? "" : String(draft.gifts))
              }
            />
          </label>
          <label>
            Deadline · North Pole time
            <select
              value={draft.deadline}
              onChange={(e) => field("deadline", Number(e.target.value))}
            >
              {[
                draft.deadline,
                ...Array.from({ length: 25 }, (_, i) => 1080 + i * 15),
              ]
                .filter((v, i, a) => v > state.clock && a.indexOf(v) === i)
                .sort((a, b) => a - b)
                .map((v) => (
                  <option key={v} value={v}>
                    {v === 1440 ? "00:00 · midnight" : timeLabel(v)}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Routing priority
            <select
              value={draft.priority}
              onChange={(e) =>
                field("priority", e.target.value as MissionDraft["priority"])
              }
            >
              <option value="balanced">Balanced</option>
              <option value="fastest">Fastest safe route</option>
              <option value="safest">Safest</option>
            </select>
          </label>
          <label>
            Optional crew
            <select
              value={draft.teamId || ""}
              onChange={(e) => field("teamId", e.target.value || null)}
            >
              <option value="">Assign later</option>
              {candidates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="route-brief">
          <Route size={20} />
          <div>
            <strong>
              {draft.origin === draft.destination
                ? "Choose two different checkpoints"
                : metrics
                  ? metrics.minutes +
                    " min · " +
                    metrics.exposure +
                    "/100 exposure · " +
                    metrics.buffer +
                    " min travel-only deadline margin"
                  : "No safe route available"}
            </strong>
            <p>
              {path
                ?.map((id) => state.nodes.find((n) => n.id === id)?.name)
                .join(" → ")}
            </p>
            <small>
              Roads at or above 65 exposure are excluded. Production must be
              quality checked before dispatch.
            </small>
          </div>
        </div>
        {estimate && <DeliveryEstimate estimate={estimate} />}
        <p className="small muted">
          Only available crews at the origin can be reserved. Crews already
          delivering, assigned, unavailable or repositioning are excluded.
        </p>
        {issues.length > 0 && (
          <div
            className="form-feedback"
            id="mission-validation"
            aria-live="polite"
          >
            <b>Before creating this mission</b>
            <ul>
              {issues.map((issue) => (
                <li key={issue}>{issue}</li>
              ))}
            </ul>
          </div>
        )}
        {error && (
          <p role="alert" className="text-danger">
            {error}
          </p>
        )}
        <div className="modal-actions">
          <button
            type="button"
            className="button button-secondary"
            onClick={onClose}
          >
            Back to operations
          </button>
          <button
            className="button button-primary"
            aria-describedby={issues.length ? "mission-validation" : undefined}
            disabled={busy || !valid}
          >
            <Plus size={16} />
            Create mission
          </button>
        </div>
      </form>
    </Modal>
  );
}
