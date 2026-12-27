"use client";

import { useState } from "react";
import { asked, listsFlavours, shelves, whoHas, type Seller } from "@/lib/flavours";
import { menuOf } from "@/lib/menus";
import { money } from "@/lib/money";
import type { Venue } from "@/lib/venues";
import { whereIs } from "./Finder";

/** One place's flavours, under the price each group costs. */
export function FlavourList({ v }: { v: Venue }) {
  const own = shelves[v.id];
  if (!own) return null;
  const { currency } = menuOf(v.id);
  const prices = new Set(own.map((s) => s.price));
  const count = new Set(own.flatMap((s) => s.flavours)).size;
  return (
    <section className="flavours" aria-label={`Flavours at ${v.name}`}>
      <h4>{count} flavours</h4>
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

const priceOf = (s: Seller) => {
  if (!s.prices.length) return "Ask the price";
  const [first, ...rest] = s.prices;
  return [money(first, menuOf(s.venue.id).currency), ...rest.map((n) => n.toLocaleString("en"))].join(" or ");
};

export function Flavours({ onVenue }: { onVenue: (v: Venue) => void }) {
  const [name, setName] = useState(asked[0].name);
  const flavour = asked.find((a) => a.name === name)!;
  const sellers = whoHas(flavour.is);

  return (
    <section className="lookup on-teal" id="flavours">
      <div className="lookup-pick">
        <h2>Look up a flavour</h2>
        <p className="lead">See who lists it and what it costs there. {listsFlavours} places publish their flavours, so ring the others and ask.</p>
        <div className="pick" role="group" aria-label="Flavour">
          {asked.map((a) => <button key={a.name} aria-pressed={a.name === name} onClick={() => setName(a.name)}>{a.name}</button>)}
        </div>
        <p className="small">After something rarer? Type it into the <a href="#places">place search</a>.</p>
      </div>
      <div className="lookup-who">
        <h3 aria-live="polite">{name}, at {sellers.length} {sellers.length === 1 ? "place" : "places"}</h3>
        {flavour.tastes && <p>{flavour.tastes}</p>}
        <ul>
          {sellers.map((s) => (
            <li key={s.venue.id}>
              <button onClick={() => onVenue(s.venue)}>
                <strong>{s.venue.name}</strong>
                <strong>{priceOf(s)}</strong>
                <span>{whereIs(s.venue)}{s.as.some((x) => x.toLowerCase() !== name.toLowerCase()) && `. On the menu as ${s.as.join(", ")}`}</span>
                <span>{s.prices.length > 0 && (s.allIn ? "all in" : "plus tax")}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
