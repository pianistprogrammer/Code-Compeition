import { create } from "zustand";
import {
  initialScenario,
  execute,
  alternatives,
  assertScenario,
  globalPlan,
} from "../../shared/engine";
import type { RouteOption, GlobalPlan } from "../../shared/engine";
import { stateSchema, type Scenario, type Command } from "../../shared/schema";
export type View =
  "overview" | "control" | "intelligence" | "history" | "headquarters";
const KEY = "elfos.scenario.v1";
const SPEED_KEY = "elfos.speed.v1";
let restoreWarning: string | null = null;
async function post(url: string, payload: unknown) {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    throw new Error(
      "The operations service is unavailable. Your scenario is saved; please try again.",
    );
  }
  const body = await response.json().catch(() => null);
  if (!response.ok || !body)
    throw new Error(
      body?.error ||
        "The operations service could not complete this request. Please try again.",
    );
  return body;
}

function restore(): Scenario {
  try {
    const saved = localStorage.getItem(KEY);
    if (!saved) return initialScenario();
    const parsed = stateSchema.parse(JSON.parse(saved));
    assertScenario(parsed);
    const baseline = initialScenario();
    for (const group of [
      "nodes",
      "roads",
      "teams",
      "missions",
      "batches",
    ] as const)
      if (
        baseline[group].some(
          (item) =>
            !parsed[group].some((savedItem) => savedItem.id === item.id),
        )
      )
        throw new Error("Incompatible saved world");
    return parsed;
  } catch {
    restoreWarning =
      "The saved scenario could not be restored. A fresh Christmas Eve is open; reset or make a change to save this world.";
    return initialScenario();
  }
}
function restoreSpeed() {
  try {
    const value = Number(localStorage.getItem(SPEED_KEY));
    return [1, 4, 10].includes(value) ? value : 1;
  } catch {
    return 1;
  }
}
const seed = restore();
let queue = Promise.resolve();
interface Store {
  state: Scenario;
  arrivals: string[];
  view: View;
  selected: string;
  selectedCrew: string;
  busy: boolean;
  playing: boolean;
  speed: number;
  toast: { message: string; error: boolean } | null;
  frames: Scenario[];
  replay: number | null;
  navigate: (view: View, missionId?: string) => void;
  setPlaying: (value: boolean) => void;
  setSpeed: (value: number) => void;
  setReplay: (index: number | null) => void;
  notify: (message: string, error?: boolean) => void;
  command: (command: Command) => Promise<boolean>;
  analyze: (missionId: string) => Promise<RouteOption[]>;
  plan: () => Promise<GlobalPlan>;
  reset: () => void;
}
const local = import.meta.env.VITE_ENGINE === "local";
export const useWorld = create<Store>((set, get) => ({
  state: seed,
  arrivals: [],
  view: "overview",
  selected: "SL-021",
  selectedCrew: "comet",
  busy: false,
  playing: false,
  speed: restoreSpeed(),
  toast: restoreWarning ? { message: restoreWarning, error: true } : null,
  frames: [structuredClone(seed)],
  replay: null,
  navigate: (view, missionId) => {
    set({
      view,
      replay: null,
      ...(missionId
        ? view === "headquarters"
          ? { selectedCrew: missionId }
          : { selected: missionId }
        : {}),
    });
    window.location.hash = view;
  },
  setPlaying: (playing) => set({ playing }),
  setSpeed: (speed) => {
    if (![1, 4, 10].includes(speed)) return;
    set({ speed });
    try {
      localStorage.setItem(SPEED_KEY, String(speed));
    } catch {}
  },
  setReplay: (replay) => set({ replay, playing: false }),
  notify: (message, error = false) => {
    set({ toast: { message, error } });
  },
  command: (command) => {
    const run = async () => {
      if (get().replay !== null) return false;
      set({ busy: true });
      try {
        const current = get().state;
        let next: Scenario;
        if (local) next = execute(current, command);
        else {
          const body = await post("/api/command", { state: current, command });
          next = stateSchema.parse(body.state);
        }
        set({
          state: next,
          arrivals: [
            ...new Set([
              ...get().arrivals,
              ...next.missions
                .filter(
                  (m) =>
                    m.status === "completed" &&
                    current.missions.find((before) => before.id === m.id)
                      ?.status !== "completed",
                )
                .map((m) => m.id),
            ]),
          ],
          frames: [...get().frames, structuredClone(next)].slice(-240),
          playing: next.clock >= 1440 ? false : get().playing,
        });
        try {
          localStorage.setItem(KEY, JSON.stringify(next));
        } catch {
          /* Session remains usable when browser storage is full. */
        }
        if (command.type !== "advance")
          get().notify(
            command.type === "dispatch"
              ? "Mission dispatched. A little wonder is on its way."
              : command.type === "route"
                ? "Recovery plan approved. Review crew and cargo readiness."
                : command.type === "assign"
                  ? "Crew assigned. Review route approval and cargo before dispatch."
                  : command.type === "resolve"
                    ? "Incident resolved. Review affected routes before departure."
                    : command.type === "create"
                      ? "Mission created. Gifts allocated; dispatch when ready."
                      : command.type === "cancel"
                        ? "Mission cancelled. Gifts and crew reservation released."
                        : command.type === "reposition"
                          ? "Crew repositioning started. Follow its journey in Headquarters."
                          : command.type === "stop-reposition"
                            ? "Crew stopped at its checkpoint. Reservation released."
                            : command.type === "apply-plan"
                              ? "Christmas plan applied. Review each mission before dispatch."
                              : "Incident introduced. North Star is assessing the impact.",
          );
        return true;
      } catch (e) {
        set({ playing: false });
        get().notify(
          e instanceof Error
            ? e.message
            : "The operation could not be completed.",
          true,
        );
        return false;
      } finally {
        set({ busy: false });
      }
    };
    const result = queue.then(run);
    queue = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  },
  analyze: async (missionId) => {
    const current = get().state;
    const mission = current.missions.find((m) => m.id === missionId)!;
    if (local) return alternatives(current, mission);
    const body = await post("/api/analyze", { state: current, missionId });
    return body.routes;
  },
  plan: async () => {
    const state = get().state;
    return local
      ? globalPlan(state)
      : (await post("/api/plan", { state })).plan;
  },
  reset: () => {
    if (get().busy) return;
    window.location.hash = "overview";
    const state = initialScenario();
    set({
      state,
      arrivals: [],
      view: "overview",
      selected: "SL-021",
      selectedCrew: "comet",
      playing: false,
      replay: null,
      frames: [structuredClone(state)],
    });
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
    get().notify("A fresh Christmas Eve. The original scenario is restored.");
  },
}));
