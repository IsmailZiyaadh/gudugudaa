import { asked, shelves } from "./flavours";
import { menuOf } from "./menus";
import { groupOf, islands, venues, type Venue } from "./venues";

export const plain = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’.]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

/** Letters you would have to change to turn one word into the other. */
function slips(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** Lower is better. Null means the name does not match at all. */
function nameRank(name: string, q: string): number | null {
  const n = plain(name);
  if (n === q) return 0;
  if (n.startsWith(q)) return 1;
  // One wrong letter in the whole name ("mist" for Myst) beats finding it inside a longer word.
  if (q.length > 3 && n.length === q.length && slips(n, q) === 1) return 1.5;
  const words = n.split(" ");
  const asked = q.split(" ");
  if (asked.every((a) => words.some((w) => w.startsWith(a)))) return 2;
  if (q.length >= 3 && n.replace(/ /g, "").includes(q.replace(/ /g, ""))) return 3;
  return null;
}

/** Forgive a slip or two, but only once nothing matches as typed. */
const nearName = (name: string, q: string) => {
  if (q.length < 4) return null;
  const allow = q.length < 7 ? 1 : 2;
  const best = Math.min(...[plain(name), ...plain(name).split(" ")].map((w) =>
    Math.min(slips(w, q), w.length > q.length ? slips(w.slice(0, q.length), q) : 99)));
  return best <= allow ? best : null;
};

const details = new Map(venues.map((v) => {
  const m = menuOf(v.id);
  const flavours = (shelves[v.id] ?? []).flatMap((s) => s.flavours);
  // Two Apple on one menu is Double Apple on the next, so a place answers to both.
  const alsoCalled = asked.filter((a) => flavours.some((f) => a.is.test(f))).map((a) => a.name);
  return [v.id, plain([v.place, v.atoll, v.orders, v.blurb, ...m.lines.filter((l) => !l.about).map((l) => l.label), ...flavours, ...alsoCalled].join(" "))];
}));

export type Found = {
  /** How the results were matched, so the page can say so. */
  by: "name" | "near" | "island" | "detail" | "nothing";
  venues: Venue[];
  /** Set when every result is on one island: the list then narrows to it. */
  island: string | null;
  /** The best island match, for suggestions. */
  islands: string[];
};

export function search(query: string): Found | null {
  // Every place here has sheesha, so the word itself narrows nothing.
  const q = plain(query).split(" ").filter((w) => !/^(sheesha|shisha|hookah)$/.test(w)).join(" ");
  if (!q) return null;

  const where = islands.map((i) => i.name).filter((n) => plain(n).startsWith(q));
  const exact = islands.find((i) => plain(i.name) === q)?.name;
  if (exact) return { by: "island", venues: venues.filter((v) => groupOf(v) === exact), island: exact, islands: [exact] };

  const one = (list: Venue[]) => (new Set(list.map(groupOf)).size === 1 ? groupOf(list[0]) : null);
  const ranked = (score: (v: Venue) => number | null) =>
    venues.map((v) => [v, score(v)] as const).filter((x): x is [Venue, number] => x[1] !== null)
      .sort((a, b) => a[1] - b[1] || a[0].name.localeCompare(b[0].name)).map(([v]) => v);

  const byName = ranked((v) => nameRank(v.name, q));
  if (byName.length) return { by: "name", venues: byName, island: where.length ? null : one(byName), islands: where };
  if (where.length) {
    const here = venues.filter((v) => where.includes(groupOf(v)));
    return { by: "island", venues: here, island: where.length === 1 ? where[0] : null, islands: where };
  }
  // A resort's own island or atoll, such as "kurumba" or "baa".
  const byPlace = ranked((v) => nameRank(`${v.island} ${v.atoll ?? ""}`, q));
  if (byPlace.length) return { by: "island", venues: byPlace, island: one(byPlace), islands: [] };

  const words = q.split(" ");
  const byDetail = venues.filter((v) => words.every((w) => ` ${details.get(v.id)}`.includes(` ${w}`)));
  if (byDetail.length) return { by: "detail", venues: byDetail, island: one(byDetail), islands: [] };

  const near = ranked((v) => nearName(v.name, q));
  const nearIsland = islands.map((i) => i.name).filter((n) => nearName(n, q) !== null);
  if (near.length) return { by: "near", venues: near, island: one(near), islands: nearIsland };
  if (nearIsland.length)
    return { by: "island", venues: venues.filter((v) => nearIsland.includes(groupOf(v))), island: nearIsland[0], islands: nearIsland };
  return { by: "nothing", venues: [], island: null, islands: [] };
}
