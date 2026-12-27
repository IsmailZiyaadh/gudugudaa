import { menuOf, townMenus, type Kind, type Line, type Menu } from "./menus";
import { rules, suggest } from "./apriori";

export type Order = Record<string, number>;

export const groups: { label: string; kinds: Kind[] }[] = [
  { label: "Sheesha", kinds: ["sheesha"] },
  { label: "On every table", kinds: ["water", "nuts"] },
  { label: "To drink", kinds: ["ginger", "energy", "coffee", "tea", "mojito", "juice", "soda"] },
  { label: "To eat", kinds: ["kottu", "rice", "grill", "burger", "pizza", "pasta", "sandwich", "fries", "sweet"] },
  { label: "And", kinds: ["sing"] },
];

/** Ordinary requests, in the order a kitchen could stand in for them. */
type Role = "sheesha" | "energy" | "coffee" | "cold" | "main" | "side" | "water" | "nuts";
const roles: Record<Role, Kind[]> = {
  sheesha: ["sheesha"],
  energy: ["energy", "ginger", "soda"],
  coffee: ["coffee", "tea"],
  cold: ["mojito", "juice", "soda"],
  main: ["kottu", "pasta", "grill", "rice", "pizza", "burger", "sandwich"],
  side: ["fries", "sweet", "sandwich"],
  water: ["water"],
  nuts: ["nuts"],
};
/** Put what a place is known for first when we suggest a main. */
const first = (m: Menu, kinds: Kind[]) => {
  for (const k of kinds) {
    const l = m.lines.find((x) => x.kind === k);
    if (l) return l;
  }
};

export const tables: { id: string; label: string; people: number; wants: [Role, number][] }[] = [
  { id: "solo", label: "Just me", people: 1, wants: [["sheesha", 1], ["water", 1], ["nuts", 1], ["energy", 1]] },
  { id: "two", label: "Two of us", people: 2, wants: [["sheesha", 1], ["water", 2], ["nuts", 1], ["energy", 1], ["coffee", 1]] },
  { id: "four", label: "Table of four", people: 4, wants: [["sheesha", 2], ["water", 4], ["nuts", 2], ["energy", 2], ["cold", 2], ["main", 2], ["side", 2]] },
];

export function orderFor(venueId: string, tableId: string): Order {
  const m = menuOf(venueId);
  const o: Order = {};
  for (const [role, n] of tables.find((t) => t.id === tableId)!.wants) {
    const l = first(m, roles[role]);
    if (l) o[l.id] = (o[l.id] ?? 0) + n;
  }
  return o;
}

/** Carry an order to another place: same kind of thing, that place's own version of it. */
export function moveOrder(order: Order, from: string, to: string): Order {
  const [a, b] = [menuOf(from), menuOf(to)];
  const out: Order = {};
  for (const [id, n] of Object.entries(order)) {
    const l = a.lines.find((x) => x.id === id);
    if (!l || !n) continue;
    const role = (Object.keys(roles) as Role[]).find((r) => roles[r].includes(l.kind));
    const swap = b.lines.find((x) => x.kind === l.kind) ?? (role && first(b, roles[role]));
    if (swap) out[swap.id] = Math.min(9, (out[swap.id] ?? 0) + n);
  }
  return out;
}

export function total(menu: Menu, order: Order) {
  let sub = 0;
  let taxable = 0;
  for (const l of menu.lines) {
    const line = (order[l.id] ?? 0) * l.price;
    sub += line;
    if (!l.net) taxable += line;
  }
  const service = taxable * menu.service;
  const extras = service + (taxable + service) * menu.gst;
  return { subtotal: sub, extras: Math.round(extras), total: Math.round(sub + extras) };
}

/** What one sheesha with water and nuts comes to once service and tax are on, to the nearest five. */
export function allIn(venueId: string) {
  const m = menuOf(venueId);
  const o: Order = {};
  for (const kind of ["sheesha", "water", "nuts"] as const) {
    const l = first(m, [kind]);
    if (l) o[l.id] = 1;
  }
  return Math.round(total(m, o).total / 5) * 5;
}

/** Lowest and highest bill for one of the tables, across the town menus we read. */
export const spread = (tableId: string) => {
  const t = townMenus.map((id) => total(menuOf(id), orderFor(id, tableId)).total);
  return [Math.min(...t), Math.max(...t)] as const;
};

/**
 * What to suggest next. No venue publishes its receipts, so these tables are
 * ours, written from the menus and from what reviews mention. The page must
 * present the result as our suggestion, never as a statistic.
 */
type Item = "sheesha" | "water" | "nuts" | "ginger" | "energy" | "coffee" | "tea" | "mojito" | "plate" | "snack";
const S = "sheesha", R = "energy", C = "coffee", T = "tea", M = "mojito", P = "plate", N = "snack", W = "water", U = "nuts", G = "ginger";
const written: Item[][] = [
  // Water and nuts go with nearly every pipe.
  [S, W, U], [S, W, U], [S, W, U, R], [S, W, U, R], [S, W, U, G], [S, W, U, G], [S, W, U, C], [S, W, U, T],
  [S, W, U, M], [S, W, R], [S, W, G], [S, W, C], [S, W, T], [S, W, P], [S, W, U, R, N], [S, W, U, G, N],
  [S, U, G], [S, U, R], [S, U, C], [S, W, U, P], [S, G], [S, G, N], [S, G, P], [W, P], [W, C],
  [S, R], [S, R], [S, R, N], [S, R, N], [S, R, P], [S, R], [S, R, N], [S, R, P, N],
  [S, R, C], [S, R, M], [S, R, N], [S, R, P],
  [S, C], [S, C], [S, C], [S, C, N], [S, C, P], [S, C, N], [S, C], [S, C, P], [S, C, T],
  [S, M], [S, M, N], [S, M, N], [S, M, P], [S, M, P, N], [S, M],
  [S, T], [S, T], [S, T, P], [S, T, N], [S, T, P],
  [S, P, N], [S, P],
  [C, N], [C, P], [T, P], [R, N], [M, P], [T, C],
];
const learned = rules<Item>(written, 0.02, 0);

const itemOf = (k: Kind): Item | null =>
  k === "sheesha" || k === "water" || k === "nuts" || k === "ginger" || k === "energy" || k === "coffee" || k === "tea" || k === "mojito" ? k
  : k === "juice" || k === "soda" ? "mojito"
  : k === "fries" || k === "sweet" ? "snack"
  : k === "sing" ? null : "plate";

export function nextFor(menu: Menu, order: Order, n = 3): Line[] {
  const have = [...new Set(menu.lines.filter((l) => order[l.id]).map((l) => itemOf(l.kind)).filter((x) => x !== null))];
  if (!have.length) return [];
  return suggest(learned, have, 7)
    .map((r) => menu.lines.find((l) => itemOf(l.kind) === r.then))
    .filter((l) => l !== undefined)
    .slice(0, n);
}
