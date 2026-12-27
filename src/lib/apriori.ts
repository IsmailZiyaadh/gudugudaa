/** Apriori (Agrawal & Srikant, 1994), small enough to run on every tap. */

export type Rule<T extends string> = {
  given: T[];
  then: T;
  /** Share of all baskets holding every item in the rule. */
  support: number;
  /** Of the baskets holding `given`, the share that also hold `then`. */
  confidence: number;
  /** How much more likely `then` is than by chance. */
  lift: number;
};

const key = (s: readonly string[]) => [...s].sort().join("|");

export function frequentSets<T extends string>(baskets: T[][], minSupport: number, maxSize = 3) {
  const sets = baskets.map((b) => new Set(b));
  const count = (items: T[]) => sets.filter((s) => items.every((i) => s.has(i))).length / sets.length;
  const found = new Map<string, number>();

  let level: T[][] = [...new Set(baskets.flat())].map((i) => [i]);
  for (let size = 1; size <= maxSize && level.length; size++) {
    const kept = level.filter((c) => {
      const s = count(c);
      if (s < minSupport) return false;
      found.set(key(c), s);
      return true;
    });
    // Join sets that share all but their last item, then prune any whose
    // smaller subsets were not frequent. That pruning is the whole trick.
    const grown: T[][] = [];
    const sorted = kept.map((k) => [...k].sort() as T[]);
    for (let i = 0; i < sorted.length; i++)
      for (let j = i + 1; j < sorted.length; j++) {
        const [a, b] = [sorted[i], sorted[j]];
        if (a.slice(0, -1).join() !== b.slice(0, -1).join()) continue;
        const c = [...a, b[b.length - 1]].sort() as T[];
        if (c.every((_, x) => found.has(key(c.filter((__, y) => y !== x))))) grown.push(c);
      }
    level = grown;
  }
  return found;
}

export function rules<T extends string>(baskets: T[][], minSupport = 0.08, minConfidence = 0.2): Rule<T>[] {
  const sets = frequentSets(baskets, minSupport);
  const out: Rule<T>[] = [];
  for (const [k, support] of sets) {
    const items = k.split("|") as T[];
    if (items.length < 2) continue;
    for (const then of items) {
      const given = items.filter((i) => i !== then);
      const confidence = support / sets.get(key(given))!;
      if (confidence < minConfidence) continue;
      out.push({ given, then, support, confidence, lift: confidence / sets.get(then)! });
    }
  }
  return out;
}

/** Best next items for what is already on the table. */
export function suggest<T extends string>(all: Rule<T>[], have: T[], n = 3): Rule<T>[] {
  const best = new Map<T, Rule<T>>();
  for (const r of all) {
    if (have.includes(r.then) || !r.given.every((g) => have.includes(g))) continue;
    const b = best.get(r.then);
    // Prefer the most specific rule, then the most confident.
    if (!b || r.given.length > b.given.length || (r.given.length === b.given.length && r.confidence > b.confidence))
      best.set(r.then, r);
  }
  return [...best.values()].sort((a, b) => b.confidence - a.confidence).slice(0, n);
}
