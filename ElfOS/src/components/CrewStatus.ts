import type { Scenario, Team } from "../../shared/schema";
import { crewOperational } from "../../shared/engine";
/** Presentation of existing engine state, shared by atlas and workforce views. */
export function crewStatus(state: Scenario, crew: Team) {
  if (!crewOperational(state, crew))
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
