import type { CiNode, CiRelation } from "./types";

export interface BlastRadiusResult {
  origin: CiNode | null;
  impactedIds: Set<string>;
  impactedNodes: CiNode[];
  impactedApps: CiNode[];
  impactedDbs: CiNode[];
  impactedServers: CiNode[];
  estimatedUsers: number;
}

export function computeBlastRadius(
  originId: string | null,
  nodes: CiNode[],
  relations: CiRelation[]
): BlastRadiusResult {
  const nodeMap = new Map<string, CiNode>();
  for (const n of nodes) nodeMap.set(n.id, n);

  const origin = originId ? nodeMap.get(originId) ?? null : null;
  if (!origin) {
    return {
      origin: null,
      impactedIds: new Set(),
      impactedNodes: [],
      impactedApps: [],
      impactedDbs: [],
      impactedServers: [],
      estimatedUsers: 0,
    };
  }

  const adj = new Map<string, string[]>();
  for (const r of relations) {
    const list = adj.get(r.source_ci_id) ?? [];
    list.push(r.target_ci_id);
    adj.set(r.source_ci_id, list);
  }

  const visited = new Set<string>([origin.id]);
  const queue: string[] = [origin.id];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const next of adj.get(curr) ?? []) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }

  const impactedNodes = nodes.filter((n) => visited.has(n.id));
  const impactedApps = impactedNodes.filter((n) => n.layer_type === "software");
  const impactedDbs = impactedNodes.filter((n) => n.layer_type === "database");
  const impactedServers = impactedNodes.filter(
    (n) => n.layer_type === "server" || n.layer_type === "hardware"
  );

  let estimatedUsers = 0;
  for (const app of impactedApps) {
    const u = Number((app.attributes?.users as number | undefined) ?? 0);
    estimatedUsers = Math.max(estimatedUsers, u);
  }

  return {
    origin,
    impactedIds: visited,
    impactedNodes,
    impactedApps,
    impactedDbs,
    impactedServers,
    estimatedUsers,
  };
}

export function safeCsvCell(value: unknown): string {
  const raw = String(value ?? "");
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function formatIdr(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}
