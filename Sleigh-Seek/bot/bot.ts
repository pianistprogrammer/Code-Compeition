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
interface GoblinUnit extends VisibleUnit { destroy_timer: number; dwell: number; }
interface Observation {
  my: Unit[];
  elves: VisibleUnit[];
  goblins: GoblinUnit[];
  gifts: Gift[];
  carrying: Record<string, number[]>;
  slow_tiles?: number[];
  roadblocks: [number, number][];
}

function log(...a: unknown[]): void { console.error(...a); }      // debug goes to stderr, never stdout

// Build adjacency once from the static graph. Slow tiles and roadblocks only become
// known after the draft, so effective weights and legal roads are applied per tick.
let roads: Road[][] = [];
let mapKind: "grid" | "walls" | "spatial" = "grid";
function buildGraph(graph: Record<string, Record<string, number>>, count: number): void {
  roads = Array.from({ length: count }, (_, node) =>
    Object.entries(graph[String(node)] ?? {}).map(([to, weight]) => ({ to: Number(to), weight })));
  let edges = 0, sequential = 0, edgeTiles = 0;
  for (let node = 0; node < count; node++) {
    if (roads[node].length <= 3) edgeTiles++;
    for (const road of roads[node]) {
      if (road.to <= node) continue;
      edges++;
      if (road.to === node + 1) sequential++;
    }
  }
  // Grid numbering follows rows (~half its edges join consecutive IDs).
  // Spatial node IDs are random; wall grids have far more degree-1/2/3 tiles
  // than an open grid (verified against 144 independently generated maps).
  mapKind = sequential / edges < 0.3 ? "spatial" : edgeTiles / count > 0.27 ? "walls" : "grid";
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

function distancesFrom(seeds: number[], blocked: Set<string> = new Set()): Float64Array {
  const distance = new Float64Array(roads.length);
  distance.fill(Infinity);
  const queue = new MinHeap();
  for (const seed of seeds) {
    if (distance[seed] === 0) continue;
    distance[seed] = 0;
    queue.push([0, seed, -1]);
  }
  while (queue.length) {
    const [cost, node] = queue.pop();
    if (cost !== distance[node]) continue;
    for (const road of roads[node]) {
      if (blocked.has(blockedKey(node, road.to))) continue;
      const next = cost + road.weight;
      if (next >= distance[road.to]) continue;
      distance[road.to] = next;
      queue.push([next, road.to, -1]);
    }
  }
  return distance;
}

let clusterSeeds: number[] = [];
function clusteredLoadout(gids: number[], n: number, dests: Record<string, number>): Record<string, number[]> {
  const gifts = gids.slice().sort((a, b) => a - b);
  const loadout: Record<string, number[]> = {};
  for (let i = 0; i < n; i++) loadout[String(i)] = [];
  if (!gifts.length) return loadout;
  const points = gifts.map(gid => dests[String(gid)]);
  const seeds = [points[0]];
  const fields = [distancesFrom(seeds)];
  for (let i = 1; i < n; i++) {
    let farthest = points[0], largest = -1;
    for (const point of points) {
      const nearest = Math.min(...fields.map(field => field[point]));
      if (nearest > largest) { farthest = point; largest = nearest; }
    }
    seeds.push(farthest);
    fields.push(distancesFrom([farthest]));
  }
  clusterSeeds = seeds;
  // Nearest-seed assignment keeps nearby destinations on the same Elf. Avoid
  // pathological imbalance by limiting a cluster to ~1.5x the average size.
  const cap = Math.ceil(gifts.length * 1.5 / n);
  for (const gid of gifts) {
    const point = dests[String(gid)];
    const rank = fields.map((field, i) => [field[point], i] as const)
      .sort((a, b) => a[0] - b[0]);
    const choice = rank.find(([, i]) => loadout[String(i)].length < cap) ?? rank[0];
    loadout[String(choice[1])].push(gid);
  }
  // The first carried gift is lost on a catch. Put a remote gift first rather
  // than the clustered gifts we are likely to deliver shortly.
  for (let i = 0; i < n; i++) {
    loadout[String(i)].sort((a, b) =>
      fields[i][dests[String(b)]] - fields[i][dests[String(a)]]);
  }
  return loadout;
}

function elfStartNodes(view: any, stat: any): number[] {
  const goblinDistance = distancesFrom(view.goblin_starts);
  const blocked = new Set<string>((view.roadblocks ?? []).map(([a, b]: [number, number]) => blockedKey(a, b)));
  const forbidden = new Set<number>(Object.values(stat.gift_dests));
  const occupied = new Set<number>(view.goblin_starts);
  if (view.n_elves <= 2) {
    // For 1-2 elves, avoid starting on or adjacent to any goblin start to prevent tick-1 catches.
    return view.default_starts.map((def: number) => {
      if (!occupied.has(def) && goblinDistance[def] > 1) return def;
      const opts = roads[def]
        .filter(r => !forbidden.has(r.to) && !occupied.has(r.to) && !blocked.has(blockedKey(def, r.to)))
        .sort((a, b) => goblinDistance[b.to] - goblinDistance[a.to]);
      return opts[0]?.to ?? def;
    });
  }
  return Array.from({ length: view.n_elves }, (_, index) => {
    const seed = clusterSeeds[index];
    if (seed === undefined) return view.default_starts[index];
    const options = roads[seed].filter(road =>
      !forbidden.has(road.to) && !occupied.has(road.to) && !blocked.has(blockedKey(seed, road.to)));
    options.sort((a, b) => (goblinDistance[b.to] - b.weight) - (goblinDistance[a.to] - a.weight));
    return options[0]?.to ?? view.default_starts[index];
  });
}

// Ticks for the nearest free Goblin to reach each node.
// Goblins busy destroying a gift (destroy_timer > 0) cannot catch anyone and are excluded.
function goblinReach(goblins: GoblinUnit[], slow: Set<number>, slowTicks: number): Float64Array {
  const distance = new Float64Array(roads.length);
  distance.fill(Infinity);
  const queue = new MinHeap();
  for (const goblin of goblins) {
    if (goblin.destroy_timer > 0) continue; // busy — not a threat
    if (goblin.node !== null) {
      if (distance[goblin.node] > 0) {
        distance[goblin.node] = 0;
        queue.push([0, goblin.node, -1]);
      }
    } else if (goblin.transit) {
      // Goblin is mid-road: it arrives at transit.to in (weight - progress) ticks, not 0.
      const remaining = goblin.transit.weight - goblin.transit.progress;
      if (distance[goblin.transit.to] > remaining) {
        distance[goblin.transit.to] = remaining;
        queue.push([remaining, goblin.transit.to, -1]);
      }
    }
  }
  while (queue.length) {
    const [cost, node] = queue.pop();
    if (cost !== distance[node]) continue;
    for (const road of roads[node]) {
      const weight = slow.has(node) || slow.has(road.to)
        ? Math.max(road.weight, slowTicks) : road.weight;
      const nextCost = cost + weight;
      if (nextCost >= distance[road.to]) continue;
      distance[road.to] = nextCost;
      queue.push([nextCost, road.to, -1]);
    }
  }
  return distance;
}

// Route to a carried gift while pricing the two ways a Goblin takes one:
// standing on our arrival node no later than we get there, or meeting us
// head-on along the same road. Both are visible, so they can be avoided.
// goblinMaxDwell = 3 (fixed by rules): if a goblin arrives more than 3 ticks
// before us it is forced to leave before we show up, so it is not a threat.
function elfSafeHop(
  start: number,
  targets: Set<number>,
  slow: Set<number>,
  blocked: Set<string>,
  slowTicks: number,
  goblinDistance: Float64Array,
  oncoming: Set<string>,
  risk: number,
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
      let penalty = 0;
      const gobArrival = goblinDistance[road.to];
      // Cap cumulative look-ahead at 10 ticks so distant nodes on grid maps
      // (where cost accumulates quickly) don't trigger false positives.
      const elfArrival = Math.min(cost, 10) + weight;
      const margin = gobArrival - elfArrival;
      // Dwell window [-3, 0]: goblin can wait up to 3 ticks for the elf.
      if (margin >= -3 && margin <= 0) penalty += risk * 2;
      else if (margin <= 1) penalty += risk;
      if (oncoming.has(`${road.to}>${node}`)) penalty += risk * 2;
      const nextCost = cost + weight + penalty;
      if (nextCost >= distance[road.to]) continue;
      distance[road.to] = nextCost;
      queue.push([nextCost, road.to, first < 0 ? road.to : first]);
    }
  }
  return null;
}

function goblinNearest(obs: Observation, slow: Set<number>, slowTicks: number): (number | null)[] {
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
      const weight = slow.has(node) || slow.has(road.to)
        ? Math.max(road.weight, slowTicks) : road.weight;
      const nextCost = cost + weight;
      if (nextCost >= distance[road.to]) continue;
      distance[road.to] = nextCost;
      next[road.to] = node;
      queue.push([nextCost, road.to, -1]);
    }
  }
  return obs.my.map(unit => {
    if (unit.node === null) return null;
    const hop = next[unit.node];
    return unit.legal_targets.includes(hop) ? hop : null;
  });
}

// Maximally-spread n start nodes: farthest-point seeding over the full graph.
function spreadStarts(n: number): number[] {
  const nodeCount = roads.length;
  if (n === 0) return [];
  const field0 = distancesFrom([0]);
  let first = 0;
  for (let i = 1; i < nodeCount; i++) {
    if (field0[i] > field0[first]) first = i;
  }
  const seeds: number[] = [first];
  const fields: Float64Array[] = [distancesFrom([first])];
  for (let k = 1; k < n; k++) {
    let farthest = 0, largest = -1;
    for (let node = 0; node < nodeCount; node++) {
      let nearest = Infinity;
      for (const f of fields) if (f[node] < nearest) nearest = f[node];
      if (nearest > largest) { farthest = node; largest = nearest; }
    }
    seeds.push(farthest);
    fields.push(distancesFrom([farthest]));
  }
  return seeds;
}

// Iterative Tarjan's bridge detection. Returns blocked-key strings of edges that
// would disconnect the graph — these cannot be roadblocked.
function findBridges(): Set<string> {
  const n = roads.length;
  const disc = new Int32Array(n).fill(-1);
  const low = new Int32Array(n);
  const par = new Int32Array(n).fill(-1);
  const bridges = new Set<string>();
  let timer = 0;
  for (let start = 0; start < n; start++) {
    if (disc[start] !== -1) continue;
    const stack: { node: number; ei: number }[] = [{ node: start, ei: 0 }];
    disc[start] = low[start] = timer++;
    while (stack.length) {
      const frame = stack[stack.length - 1];
      const u = frame.node;
      if (frame.ei < roads[u].length) {
        const v = roads[u][frame.ei++].to;
        if (disc[v] === -1) {
          par[v] = u;
          disc[v] = low[v] = timer++;
          stack.push({ node: v, ei: 0 });
        } else if (v !== par[u]) {
          if (disc[v] < low[u]) low[u] = disc[v];
        }
      } else {
        stack.pop();
        if (par[u] !== -1) {
          if (low[u] < low[par[u]]) low[par[u]] = low[u];
          if (low[u] > disc[par[u]]) bridges.add(blockedKey(par[u], u));
        }
      }
    }
  }
  return bridges;
}

// BFS connectivity check with a set of blocked edges.
function isConnectedExcept(blocked: Set<string>): boolean {
  const n = roads.length;
  const visited = new Uint8Array(n);
  const stack = [0];
  visited[0] = 1;
  let count = 1;
  while (stack.length) {
    const u = stack.pop()!;
    for (const road of roads[u]) {
      if (!visited[road.to] && !blocked.has(blockedKey(u, road.to))) {
        visited[road.to] = 1;
        count++;
        stack.push(road.to);
      }
    }
  }
  return count === n;
}

// Select high-betweenness non-bridge edges for roadblocks.
// Uses K-source shortest-path trees as a betweenness proxy, greedily adds edges
// while verifying the graph stays connected after each addition.
function selectRoadblocks(maxCount: number): [number, number][] {
  if (maxCount === 0) return [];
  const n = roads.length;
  const bridges = findBridges();
  const seeds = spreadStarts(Math.min(8, maxCount + 2));
  const edgeScore = new Map<string, number>();
  for (const seed of seeds) {
    const dist = distancesFrom([seed]);
    for (let u = 0; u < n; u++) {
      for (const road of roads[u]) {
        const v = road.to;
        if (v <= u) continue;
        const key = blockedKey(u, v);
        if (bridges.has(key)) continue;
        if (dist[u] + road.weight === dist[v] || dist[v] + road.weight === dist[u])
          edgeScore.set(key, (edgeScore.get(key) ?? 0) + 1);
      }
    }
  }
  const sorted = Array.from(edgeScore.entries()).sort((a, b) => b[1] - a[1]);
  const result: [number, number][] = [];
  const blocked = new Set<string>();
  for (const [key] of sorted) {
    if (result.length >= maxCount) break;
    blocked.add(key);
    if (isConnectedExcept(blocked)) {
      const colon = key.indexOf(':');
      result.push([+key.slice(0, colon), +key.slice(colon + 1)]);
    } else {
      blocked.delete(key);
    }
  }
  return result;
}

// Select the highest-betweenness nodes for Elf slow-tile placement.
// Goblins must cross the map to reach us; slowing its central nodes costs
// them more ticks than it costs our Elf, which knows the destinations and
// routes around slow areas. Gift destinations and their immediate neighbours
// are excluded so our own approach roads are never slowed.
function selectSlowTiles(maxCount: number, excluded: Set<number>): number[] {
  if (maxCount === 0) return [];
  const n = roads.length;
  const seeds = spreadStarts(Math.min(8, maxCount + 2));
  const nodeScore = new Float64Array(n);
  for (const seed of seeds) {
    const dist = distancesFrom([seed]);
    // Build the shortest-path-tree parent for each node.
    const parent = new Int32Array(n).fill(-1);
    for (let u = 0; u < n; u++) {
      for (const road of roads[u]) {
        const v = road.to;
        if (dist[u] + road.weight === dist[v] && dist[u] < dist[v])
          parent[v] = u;
      }
    }
    // Propagate subtree sizes bottom-up (farthest nodes first).
    const order = Array.from({ length: n }, (_, i) => i)
      .sort((a, b) => dist[b] - dist[a]);
    const sub = new Float64Array(n).fill(1);
    for (const v of order) {
      const p = parent[v];
      if (p !== -1) sub[p] += sub[v];
    }
    for (let u = 0; u < n; u++) {
      if (!excluded.has(u)) nodeScore[u] += sub[u];
    }
  }
  return Array.from({ length: n }, (_, i) => i)
    .filter(i => !excluded.has(i))
    .sort((a, b) => nodeScore[b] - nodeScore[a])
    .slice(0, maxCount);
}

// High-betweenness central nodes: goblins placed here are on the elf's most
// likely delivery routes, not at extremal dead-ends.
function centralStarts(n: number): number[] {
  const nodeCount = roads.length;
  const seeds = spreadStarts(Math.min(6, n + 2));
  const nodeScore = new Float64Array(nodeCount);
  for (const seed of seeds) {
    const dist = distancesFrom([seed]);
    const parent = new Int32Array(nodeCount).fill(-1);
    for (let u = 0; u < nodeCount; u++) {
      for (const road of roads[u]) {
        const v = road.to;
        if (dist[u] + road.weight === dist[v] && dist[u] < dist[v]) parent[v] = u;
      }
    }
    const order = Array.from({ length: nodeCount }, (_, i) => i)
      .sort((a, b) => dist[b] - dist[a]);
    const sub = new Float64Array(nodeCount).fill(1);
    for (const v of order) { const p = parent[v]; if (p !== -1) sub[p] += sub[v]; }
    for (let u = 0; u < nodeCount; u++) nodeScore[u] += sub[u];
  }
  // Pick top-betweenness nodes using spread seeding to avoid clustering at a single hub.
  const result: number[] = [];
  const fields: Float64Array[] = [];
  const taken = new Set<number>();
  const sorted = Array.from({ length: nodeCount }, (_, i) => i)
    .sort((a, b) => nodeScore[b] - nodeScore[a]);
  for (let k = 0; k < n; k++) {
    let best = sorted.find(nd => !taken.has(nd)) ?? sorted[0];
    if (fields.length > 0) {
      let bestScore = -1;
      for (const nd of sorted.slice(0, Math.min(nodeCount, n * 20))) {
        if (taken.has(nd)) continue;
        let minDist = Infinity;
        for (const f of fields) if (f[nd] < minDist) minDist = f[nd];
        const score = nodeScore[nd] * Math.sqrt(minDist + 1);
        if (score > bestScore) { bestScore = score; best = nd; }
      }
    }
    result.push(best);
    taken.add(best);
    fields.push(distancesFrom([best]));
  }
  return result;
}

// Build a backward Dijkstra field (goblins move toward `target`).
function buildPursuitField(target: number, slow: Set<number>, slowTicks: number):
    { next: Int32Array; distance: Float64Array } {
  const next = new Int32Array(roads.length).fill(-1);
  const distance = new Float64Array(roads.length).fill(Infinity);
  const queue = new MinHeap();
  distance[target] = 0;
  queue.push([0, target, -1]);
  while (queue.length) {
    const [cost, node] = queue.pop();
    if (cost !== distance[node]) continue;
    for (const road of roads[node]) {
      const weight = slow.has(node) || slow.has(road.to)
        ? Math.max(road.weight, slowTicks) : road.weight;
      const nextCost = cost + weight;
      if (nextCost >= distance[road.to]) continue;
      distance[road.to] = nextCost;
      next[road.to] = node;
      queue.push([nextCost, road.to, -1]);
    }
  }
  return { next, distance };
}

// Route each Goblin toward an Elf. For in-transit Elves, also build a projected field
// 1 hop beyond their arrival node (the highest-degree neighbour ≠ frm) so some Goblins
// get ahead of the Elf and intercept rather than chase from behind.
function goblinPursuit(obs: Observation, slow: Set<number>, slowTicks: number): (number | null)[] {
  const fields: { next: Int32Array; distance: Float64Array; lead: number }[] = [];
  for (const elf of obs.elves) {
    const target = elf.node ?? elf.transit?.to;
    if (target === undefined || target === null) continue;
    const lead = elf.transit ? elf.transit.weight - elf.transit.progress : 0;
    fields.push({ ...buildPursuitField(target, slow, slowTicks), lead });
    // Projected intercept: 1 hop beyond transit.to along elf's most likely direction.
    if (elf.transit) {
      const { frm, to } = elf.transit;
      let projNode = -1, projWeight = 0, projDeg = -1;
      for (const road of roads[to]) {
        if (road.to === frm) continue;
        if (roads[road.to].length > projDeg) {
          projDeg = roads[road.to].length;
          projNode = road.to;
          projWeight = road.weight;
        }
      }
      if (projNode >= 0)
        fields.push({ ...buildPursuitField(projNode, slow, slowTicks), lead: lead + projWeight });
    }
  }
  const assigned = new Int32Array(fields.length);
  const moves: (number | null)[] = Array(obs.my.length).fill(null);
  const ready = obs.my.filter(unit => unit.node !== null)
    .sort((a, b) => Math.min(...fields.map(f => f.distance[a.node!])) -
      Math.min(...fields.map(f => f.distance[b.node!])));
  for (const unit of ready) {
    if (!fields.length) break;
    let best = -1, cost = Infinity;
    for (let i = 0; i < fields.length; i++) {
      const candidate = fields[i].distance[unit.node!] - fields[i].lead + assigned[i] * 6;
      if (candidate < cost) { best = i; cost = candidate; }
    }
    if (best < 0) continue;
    assigned[best]++;
    const hop = fields[best].next[unit.node!];
    moves[unit.idx] = unit.legal_targets.includes(hop) ? hop : null;
  }
  return moves;
}

// One move per unit (a target node id, or null to stay), in unit order. obs.my[i].legal_targets
// already lists the nodes unit i may move to this tick (empty while mid-edge). Elf bots also get
// obs.carrying + stat.gift_dests; Goblin bots get every unit's position but NOT gift destinations.
function chooseMoves(stat: any, obs: Observation): (number | null)[] {
  const slow = new Set(obs.slow_tiles ?? []);
  if (stat.side === "goblin") {
    // goblinPursuit handles all cases: ETA-based assignment spreads goblins naturally
    // even with a single elf target; projected intercept fields are added for in-transit elves.
    return goblinPursuit(obs, slow, stat.slow_ticks ?? 0);
  }
  const blocked = new Set(obs.roadblocks.map(([a, b]) => blockedKey(a, b)));
  const active = new Map(obs.gifts.filter((gift) => gift.status === "carried")
    .map((gift) => [gift.gid, gift.dest]));
  const goblinDistance = goblinReach(obs.goblins, slow, stat.slow_ticks ?? 0);
  const oncoming = new Set<string>();
  for (const g of obs.goblins) {
    if (g.transit && g.destroy_timer === 0) oncoming.add(`${g.transit.frm}>${g.transit.to}`);
  }
  return obs.my.map((unit) => {
    if (unit.node === null) return null; // committed to a road already
    const destinations = new Set<number>();
    for (const gid of obs.carrying[String(unit.idx)] ?? []) {
      const dest = active.get(gid);
      if (dest !== undefined) destinations.add(dest);
    }
    // Scale risk by carry count: heavily loaded elves detour more aggressively.
    const carrying = obs.carrying[String(unit.idx)]?.length ?? 0;
    const risk = carrying <= 1 ? 8 : carrying <= 4 ? 15 : 22;
    const hop = elfSafeHop(unit.node, destinations, slow, blocked, stat.slow_ticks ?? 0,
      goblinDistance, oncoming, risk);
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
      const loadout = clusteredLoadout(m.view.gift_ids, m.view.n_elves, stat.gift_dests);
      out = { type: "loadout", loadout };
      break;
    }
    case "goblin_setup": {
      const nElves = m.view.n_elves;
      const starts = (nElves >= 4 && mapKind !== "walls")
        ? spreadStarts(m.view.n_goblins)
        : nElves === 1
          ? centralStarts(m.view.n_goblins)   // central betweenness: on elf's likely route
          : m.view.default_starts;
      out = {
        type: "goblin_setup",
        starts,
        roadblocks: selectRoadblocks(m.view.n_roadblocks),
      };
      break;
    }
    case "elf_starts":
      // Elf: a start node per elf; view has goblin_starts, roadblocks, your carrying lists.
      out = { type: "elf_starts", starts: elfStartNodes(m.view, stat) };
      break;
    case "slow_tiles": {
      // Spatial maps have high edge weights already; slow tiles add little goblin delay
      // but force costly elf detours on long paths. Grid and walls have short unit-weight
      // edges where slow_ticks causes a large relative slowdown that favours us.
      if (mapKind !== "spatial") {
        const dests = new Set(Object.values(stat.gift_dests).map(Number));
        const excluded = new Set(dests);
        for (const d of dests) for (const road of roads[d]) excluded.add(road.to);
        out = { type: "slow_tiles", tiles: selectSlowTiles(m.view.n_slow_tiles, excluded) };
      } else {
        out = { type: "slow_tiles", tiles: [] };
      }
      break;
    }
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
