#!/usr/bin/env node
// Sleigh & Seek — TypeScript starter bot.
//
// Same language-neutral contract as the Python kit (see protocol/SPEC.md): read ONE JSON message
// per line from stdin, write ONE JSON reply per line to stdout. Debug goes to stderr ONLY — any
// non-protocol text on stdout corrupts the stream.
//
// Run: `node bot.ts` (Node >= 23 strips the type annotations natively; this file uses
// erasable-only TS — type annotations + interfaces, no enums/namespaces).
//
// Elves route to their carried gifts; Goblins pursue visible Elves.

import * as readline from "node:readline";

interface Transit { frm: number; to: number; progress: number; weight: number; }
interface Unit { idx: number; node: number | null; transit: Transit | null; legal_targets: number[]; }
interface Road { to: number; weight: number; }
interface Gift { gid: number; dest: number; status: string; }
interface VisibleUnit { node: number | null; transit: Transit | null; }
interface Observation {
  my: Unit[];
  elves: VisibleUnit[];
  gifts: Gift[];
  carrying: Record<string, number[]>;
  slow_tiles?: number[];
  roadblocks: [number, number][];
}

function log(...a: unknown[]): void { console.error(...a); }      // debug goes to stderr, never stdout

// Build adjacency once from the static graph. Slow tiles and roadblocks only become
// known after the draft, so effective weights and legal roads are applied per tick.
let roads: Road[][] = [];
function buildGraph(graph: Record<string, Record<string, number>>, count: number): void {
  roads = Array.from({ length: count }, (_, node) =>
    Object.entries(graph[String(node)] ?? {}).map(([to, weight]) => ({ to: Number(to), weight })));
}

// A small binary min-heap, so a 1500-node weighted graph stays well inside 100 ms.
class MinHeap {
  private items: [number, number, number][] = []; // distance, node, first hop
  get length(): number { return this.items.length; }
  push(value: [number, number, number]): void {
    const a = this.items;
    let i = a.length;
    a.push(value);
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (a[parent][0] <= value[0]) break;
      a[i] = a[parent];
      i = parent;
    }
    a[i] = value;
  }
  pop(): [number, number, number] {
    const a = this.items;
    const first = a[0];
    const last = a.pop()!;
    if (a.length) {
      let i = 0;
      while (2 * i + 1 < a.length) {
        let child = 2 * i + 1;
        if (child + 1 < a.length && a[child + 1][0] < a[child][0]) child++;
        if (last[0] <= a[child][0]) break;
        a[i] = a[child];
        i = child;
      }
      a[i] = last;
    }
    return first;
  }
}

function blockedKey(a: number, b: number): string {
  return a < b ? `${a}:${b}` : `${b}:${a}`;
}

function nearestGiftHop(
  start: number,
  targets: Set<number>,
  slow: Set<number>,
  blocked: Set<string>,
  slowTicks: number,
): number | null {
  if (targets.size === 0) return null;
  const distance = new Float64Array(roads.length);
  distance.fill(Infinity);
  distance[start] = 0;
  const queue = new MinHeap();
  queue.push([0, start, -1]);
  while (queue.length) {
    const [cost, node, first] = queue.pop();
    if (cost !== distance[node]) continue;
    if (targets.has(node)) return first < 0 ? null : first;
    for (const road of roads[node]) {
      if (blocked.has(blockedKey(node, road.to))) continue;
      const weight = slow.has(node) || slow.has(road.to)
        ? Math.max(road.weight, slowTicks) : road.weight;
      const nextCost = cost + weight;
      if (nextCost >= distance[road.to]) continue;
      distance[road.to] = nextCost;
      queue.push([nextCost, road.to, first < 0 ? road.to : first]);
    }
  }
  return null;
}

// A single multi-source search routes all Goblins toward the nearest visible Elf.
// Reverse paths from Elves to Goblins avoid doing up to 32 searches per tick.
function goblinPursuit(obs: Observation, slow: Set<number>, slowTicks: number): Int32Array {
  const next = new Int32Array(roads.length);
  next.fill(-1);
  const distance = new Float64Array(roads.length);
  distance.fill(Infinity);
  const queue = new MinHeap();
  for (const elf of obs.elves) {
    const target = elf.node ?? elf.transit?.to;
    if (target === undefined || target === null || distance[target] === 0) continue;
    distance[target] = 0;
    queue.push([0, target, -1]);
  }
  while (queue.length) {
    const [cost, node] = queue.pop();
    if (cost !== distance[node]) continue;
    for (const road of roads[node]) {
      // Goblins can pass through Elf roadblocks; slow tiles slow both sides.
      const weight = slow.has(node) || slow.has(road.to)
        ? Math.max(road.weight, slowTicks) : road.weight;
      const nextCost = cost + weight;
      if (nextCost >= distance[road.to]) continue;
      distance[road.to] = nextCost;
      next[road.to] = node;
      queue.push([nextCost, road.to, -1]);
    }
  }
  return next;
}

// One move per unit (a target node id, or null to stay), in unit order. obs.my[i].legal_targets
// already lists the nodes unit i may move to this tick (empty while mid-edge). Elf bots also get
// obs.carrying + stat.gift_dests; Goblin bots get every unit's position but NOT gift destinations.
function chooseMoves(stat: any, obs: Observation): (number | null)[] {
  const slow = new Set(obs.slow_tiles ?? []);
  if (stat.side === "goblin") {
    const next = goblinPursuit(obs, slow, stat.slow_ticks ?? 0);
    return obs.my.map((unit) => {
      if (unit.node === null) return null;
      const hop = next[unit.node];
      return unit.legal_targets.includes(hop) ? hop : null;
    });
  }
  const blocked = new Set(obs.roadblocks.map(([a, b]) => blockedKey(a, b)));
  const active = new Map(obs.gifts.filter((gift) => gift.status === "carried")
    .map((gift) => [gift.gid, gift.dest]));
  return obs.my.map((unit) => {
    if (unit.node === null) return null; // committed to a road already
    const destinations = new Set<number>();
    for (const gid of obs.carrying[String(unit.idx)] ?? []) {
      const dest = active.get(gid);
      if (dest !== undefined) destinations.add(dest);
    }
    const hop = nearestGiftHop(unit.node, destinations, slow, blocked, stat.slow_ticks ?? 0);
    return hop !== null && unit.legal_targets.includes(hop) ? hop : null;
  });
}

let stat: any = null;
const rl = readline.createInterface({ input: process.stdin });
rl.on("line", (line: string) => {
  line = line.trim();
  if (!line) return;
  const m = JSON.parse(line);
  let out: any;
  switch (m.type) {
    case "init":
      stat = m.static;
      buildGraph(stat.graph, stat.n_nodes);
      out = { type: "ready", name: "Hotfix-elf-router" };
      break;
    // --- the draft pre-game: loadout -> slow_tiles -> goblin_setup -> elf_starts (see SPEC.md) ---
    case "loadout": {
      // Elf: {elf_idx: [gid, ...]}; list order = carry order (index 0 is lost first on a catch).
      const gids = (m.view.gift_ids as number[]).slice().sort((a, b) => a - b);
      const n = m.view.n_elves;
      const loadout: Record<string, number[]> = {};
      for (let i = 0; i < n; i++) loadout[String(i)] = gids.filter((_, k) => k % n === i);
      out = { type: "loadout", loadout };
      break;
    }
    case "goblin_setup":
      // Goblin: a start node per goblin + roadblocks (the graph must stay connected); this places none.
      out = { type: "goblin_setup", starts: m.view.default_starts, roadblocks: [] };
      break;
    case "elf_starts":
      // Elf: a start node per elf; view has goblin_starts, roadblocks, your carrying lists.
      out = { type: "elf_starts", starts: m.view.default_starts };
      break;
    case "slow_tiles":
      // Elf, draft step 2 (every map has slow tiles): nodes whose roads become slow; this places none.
      out = { type: "slow_tiles", tiles: [] };
      break;
    case "obs":
      // echo the tick: if you ever answer late, that reply is then never taken for the next tick
      out = { type: "action", tick: m.obs.tick, moves: chooseMoves(stat, m.obs) };
      break;
    case "game_over":
      rl.close();
      return;
    default:
      return;
  }
  process.stdout.write(JSON.stringify(out) + "\n");
});
