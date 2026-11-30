import { z } from "zod";
export const prioritySchema = z.enum(["fastest", "safest", "balanced"]);
export type Priority = z.infer<typeof prioritySchema>;
export const incidentKindSchema = z.enum([
  "ambush",
  "blizzard",
  "roadblock",
  "unavailable",
  "deadline",
]);
export type IncidentKind = z.infer<typeof incidentKindSchema>;
const id = z.string().min(1).max(64);
const num = z.number().finite().nonnegative();
export const nodeSchema = z.object({
  id,
  name: z.string().max(80),
  x: num.max(1000),
  y: num.max(700),
  kind: z.enum(["headquarters", "workshop", "village", "depot", "junction"]),
  caption: z.string().max(100),
});
export const roadSchema = z.object({
  id,
  from: id,
  to: id,
  minutes: num.positive(),
  snow: num.max(5),
  threat: num.max(100),
  blocked: z.boolean(),
});
export const teamSchema = z.object({
  id,
  name: z.string().max(80),
  members: z.array(z.string().max(50)).max(8),
  specialty: z.string().max(80),
  available: z.boolean(),
  missionId: id.nullable(),
  node: id,
  reposition: z
    .object({
      destination: id,
      route: z.array(id).min(1).max(30),
      segmentElapsed: num,
      segmentDuration: num,
      startedAt: num,
      status: z.enum(["moving", "holding"]),
    })
    .optional(),
});
export const missionSchema = z.object({
  id,
  name: z.string().max(80),
  destination: id,
  origin: id.optional(),
  gifts: num.int().positive(),
  teamId: id.nullable(),
  status: z.enum(["planned", "enroute", "holding", "completed", "cancelled"]),
  deadline: num,
  route: z.array(id).min(1).max(30),
  node: id,
  segmentElapsed: num,
  segmentDuration: num,
  confirmed: z.boolean(),
  // Optional for v1 saves made before mandatory-review tracking existed.
  reviewRequired: z.boolean().optional(),
  priority: prioritySchema,
  completedAt: num.nullable(),
  completionDeadline: num.optional(),
  record: z
    .object({
      original: z.object({
        path: z.array(id).max(30),
        minutes: num,
        exposure: num.max(100),
        at: num,
      }),
      approved: z.object({
        path: z.array(id).max(30),
        minutes: num,
        exposure: num.max(100),
        at: num,
      }),
      dispatchedAt: num.nullable(),
      visited: z.array(id).max(400),
    })
    .optional(),
});
export const eventSchema = z.object({
  id,
  at: num,
  title: z.string().max(160),
  detail: z.string().max(500),
  missionId: id.nullable(),
  teamId: id.optional(),
  kind: z.enum(["mission", "route", "team", "incident", "delivery", "system"]),
});
export const incidentSchema = z.object({
  id,
  kind: incidentKindSchema,
  title: z.string().max(160),
  detail: z.string().max(500),
  roadId: id.nullable(),
  teamId: id.nullable(),
  missionId: id.nullable(),
  at: num,
  resolved: z.boolean(),
  previousDeadline: num.nullable(),
});
export const stateSchema = z.object({
  version: z.literal(1),
  clock: num.max(1440),
  revision: num.int(),
  nodes: z.array(nodeSchema).min(2).max(50),
  roads: z.array(roadSchema).max(100),
  teams: z.array(teamSchema).max(20),
  missions: z.array(missionSchema).max(30),
  batches: z
    .array(
      z.object({
        id,
        name: z.string().max(80),
        workshop: id,
        quantity: num.int(),
        ready: num.int(),
        perMinute: num.int(),
      }),
    )
    .max(20),
  incidents: z.array(incidentSchema).max(100),
  events: z.array(eventSchema).max(400),
});
export type WorldNode = z.infer<typeof nodeSchema>;
export type Road = z.infer<typeof roadSchema>;
export type Team = z.infer<typeof teamSchema>;
export type Mission = z.infer<typeof missionSchema>;
export type Scenario = z.infer<typeof stateSchema>;
export type WorldEvent = z.infer<typeof eventSchema>;
export const missionDraftSchema = z.object({
  name: z.string().trim().min(3).max(80),
  origin: id,
  destination: id,
  gifts: num.int().positive().max(100000),
  deadline: num.int().max(1440),
  priority: prioritySchema,
  teamId: id.nullable(),
});
export type MissionDraft = z.infer<typeof missionDraftSchema>;
export const commandSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("create"), draft: missionDraftSchema }),
  z.object({ type: z.literal("cancel"), missionId: id }),
  z.object({ type: z.literal("reposition"), teamId: id, destination: id }),
  z.object({ type: z.literal("stop-reposition"), teamId: id }),
  z.object({ type: z.literal("apply-plan"), token: z.string().max(100) }),
  z.object({ type: z.literal("assign"), missionId: id, teamId: id }),
  z.object({
    type: z.literal("route"),
    missionId: id,
    path: z.array(id).min(1).max(30),
    priority: prioritySchema,
  }),
  z.object({ type: z.literal("dispatch"), missionId: id }),
  z.object({
    type: z.literal("advance"),
    minutes: z.number().int().min(1).max(60),
  }),
  z.object({
    type: z.literal("incident"),
    kind: incidentKindSchema,
    missionId: id,
  }),
  z.object({ type: z.literal("resolve"), incidentId: id }),
]);
export type Command = z.infer<typeof commandSchema>;
export const requestSchema = z.object({
  state: stateSchema,
  command: commandSchema,
});
