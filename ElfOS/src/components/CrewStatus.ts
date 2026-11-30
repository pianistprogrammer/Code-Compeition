import type { Scenario, Team } from "../../shared/schema";
/** Presentation of existing engine state, shared by atlas and workforce views. */
export function crewStatus(state: Scenario, crew: Team) {
  if (
    !crew.available ||
    state.incidents.some(
      (i) => !i.resolved && i.kind === "unavailable" && i.teamId === crew.id,
    )
  )
    return { key: "unavailable", label: "Unavailable" };
  if (crew.reposition)
    return crew.reposition.status === "holding"
      ? { key: "holding", label: "Checkpoint hold" }
      : { key: "repositioning", label: "Repositioning" };
  const mission = state.missions.find((m) => m.id === crew.missionId);
  if (mission?.status === "enroute")
    return { key: "delivering", label: "Delivering" };
  if (mission?.status === "holding")
    return { key: "holding", label: "Recovery hold" };
  return crew.missionId
    ? { key: "assigned", label: "Assigned" }
    : { key: "available", label: "Available" };
}
