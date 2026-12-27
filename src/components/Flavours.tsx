"use client";

import { useRef, useState } from "react";
import { asked, askedBy, listsFlavours, priceOf, whoHas } from "@/lib/flavours";
import { whereIs } from "@/lib/site";
import type { Venue } from "@/lib/venues";

export function Flavours({ onVenue }: { onVenue: (v: Venue) => void }) {
  const [name, setName] = useState(asked[0].name);
  const flavour = asked.find((a) => a.name === name)!;
  const sellers = whoHas(flavour.is);
  const answer = useRef<HTMLDivElement>(null);
  const choose = (n: string) => {
    setName(n);
    // Stacked on a phone, the answer sits below every button, so go to it.
    if (matchMedia("(max-width: 899px)").matches)
      requestAnimationFrame(() => answer.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  };

  return (
    <section className="lookup on-teal" id="flavours">
      <div className="lookup-pick">
        <h2>Look up a flavour</h2>
        <p className="lead">See who lists it and what it costs there. {listsFlavours} places publish their flavours, so ring the others and ask.</p>
        {askedBy.map((g) => (
          <div key={g.group} className="lookup-group" role="group" aria-label={g.group}>
            <p>{g.group}</p>
            <div className="pick">
              {g.flavours.map((a) => <button key={a.name} aria-pressed={a.name === name} onClick={() => choose(a.name)}>{a.name}</button>)}
            </div>
          </div>
        ))}
        <p className="small">After something rarer? Type it into the <a href="#places">place search</a>, or read <a href="/sheesha-flavours">every flavour on one page</a>.</p>
      </div>
      <div className="lookup-who" ref={answer}>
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
