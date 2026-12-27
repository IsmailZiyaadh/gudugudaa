import { shelves } from "@/lib/flavours";
import { menuOf } from "@/lib/menus";
import { money } from "@/lib/money";
import type { Venue } from "@/lib/venues";

/** One place's flavours, under the price each group costs. */
export function FlavourList({ v, title: Title = "h4" }: { v: Venue; title?: "h2" | "h4" }) {
  const own = shelves[v.id];
  if (!own) return null;
  const { currency } = menuOf(v.id);
  const prices = new Set(own.map((s) => s.price));
  const count = new Set(own.flatMap((s) => s.flavours)).size;
  return (
    <section className="flavours" aria-label={`Flavours at ${v.name}`}>
      <Title>{count} flavours</Title>
      <p>
        {prices.has(null) ? "The menu gives no price for them."
          : prices.size > 1 ? "The price changes with what you pick."
          : "Every one is the same price."}
      </p>
      {own.map((s, i) => (
        <div key={s.name ?? i}>
          {(s.name || s.price !== null) && (
            <p className="flavours-head"><span>{s.name ?? "Any flavour"}</span>{s.price !== null && <span>{money(s.price, currency)}</span>}</p>
          )}
          <ul>{s.flavours.map((f) => <li key={f}>{f}</li>)}</ul>
        </div>
      ))}
    </section>
  );
}
