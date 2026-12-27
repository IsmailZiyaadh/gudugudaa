"use client";

import { useState } from "react";
import { menuOf, rangeOf, type Kind, type Line } from "@/lib/menus";
import { money } from "@/lib/money";
import { groups, moveOrder, nextFor, orderFor, tables, total, type Order } from "@/lib/orders";
import { venues } from "@/lib/venues";
import { whereIs } from "@/lib/site";
import { Finder } from "./Finder";
import { Pic } from "./Pic";

const pairs: { kind: Kind; name: string; why: string }[] = [
  { kind: "water", name: "Water", why: "Smoke dries you out, so this one is not optional. Get the big bottle." },
  { kind: "nuts", name: "Nuts", why: "Foah and bileh: sliced areca nut in betel leaf, with clove and cardamom. Malé cafés offer it after a meal or a drink. The WHO lists it as a cause of cancer." },
  { kind: "ginger", name: "Ginger beer", why: "Sharp, fizzy and no alcohol. Kinza and Tajine keep Bundaberg, so ask which flavours are cold." },
  { kind: "energy", name: "Red Bull", why: "On every town menu we read, plain or shaken into a mocktail." },
  { kind: "kottu", name: "Kottu", why: "One hot plate that a whole table can pick at." },
  { kind: "mojito", name: "A mojito", why: "Cold, sharp and minty against warm smoke. No alcohol outside the resorts." },
  { kind: "tea", name: "Mint tea", why: "The old partner. It lasts as long as the coals, and Tajine pours it by the pot." },
  { kind: "coffee", name: "Coffee", why: "Americano in town, Turkish at the resorts." },
  { kind: "fries", name: "Fries", why: "Or wedges, or nachos. Enough to go with an hour of talking." },
];

const same = (a: Order, b: Order) => {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].every((k) => (a[k] ?? 0) === (b[k] ?? 0));
};

export function Tonight({ venueId, setVenueId }: { venueId: string; setVenueId: (id: string) => void }) {
  const [at, setAt] = useState(venueId);
  const [order, setOrder] = useState<Order>(() => orderFor(venueId, "two"));
  const [people, setPeople] = useState(2);
  const [typed, setTyped] = useState<string | null>(null);

  // A new place keeps the table's order, but swaps in its own menu. An untouched
  // starting table starts afresh, so nothing is lost by passing through a short menu.
  if (at !== venueId) {
    const ready = tables.find((t) => same(orderFor(at, t.id), order));
    setOrder(ready ? orderFor(venueId, ready.id) : moveOrder(order, at, venueId));
    setAt(venueId);
  }

  const venue = venues.find((v) => v.id === at)!;
  const menu = menuOf(at);
  const have = menu.lines.filter((l) => order[l.id]);
  const sum = total(menu, order);
  const guessed = have.some((l) => l.about);
  const next = nextFor(menu, order);
  const change = (l: Line, by: number) =>
    setOrder((o) => ({ ...o, [l.id]: Math.min(9, Math.max(0, (o[l.id] ?? 0) + by)) }));
  const price = (l: Line) => `${l.about ? "about " : ""}${money(l.price, menu.currency)}`;
  const area = venue.resort ? "resort" : "town";

  return (
    <>
      <section className="tonight on-yellow" id="tonight">
        <div className="tonight-order">
          <h2>What will tonight cost?</h2>
          <div className="tonight-place" onBlur={() => setTyped(null)}>
            <Finder only="venues" resting={typed === null} value={typed ?? venue.name} onChange={setTyped} label="Place for this bill" placeholder="Search a place"
              onVenue={(v) => { setTyped(null); setVenueId(v.id); }} />
            <p>
              <strong>{whereIs(venue)}.</strong>{" "}
              {menu.from === "menu"
                ? menu.lines.some((l) => l.about)
                  ? "These are its own menu and prices. Anything marked about is not on that menu, so the price is a typical one."
                  : "These are its own menu and prices."
                : menu.from === "part"
                  ? `We found some of its prices. Any price marked about is a typical ${area} price, not its own.`
                  : menu.from === "known"
                    ? `It has no menu online. We listed what it is known for, at typical ${area} prices.`
                    : `It has no menu online, so this is a typical ${area} menu at typical prices.`}
            </p>
          </div>
          <div className="pick" role="group" aria-label="Start from">
            {tables.map((t) => {
              const o = orderFor(at, t.id);
              return (
                <button key={t.id} aria-pressed={people === t.people && same(o, order)}
                  onClick={() => { setOrder(o); setPeople(t.people); }}>{t.label}</button>
              );
            })}
          </div>

          <ul className="table" aria-hidden>
            {have.map((l) => (
              <li key={l.id} data-kind={l.kind}>
                <Pic of={l.kind} />
                {order[l.id] > 1 && <span>{order[l.id]}</span>}
              </li>
            ))}
          </ul>

          {groups.map((g) => {
            const lines = menu.lines.filter((l) => g.kinds.includes(l.kind));
            return lines.length > 0 && (
              <div className="shelf" key={g.label}>
                <h3>{g.label}</h3>
                <ul>
                  {lines.map((l) => (
                    <li key={l.id} data-on={Boolean(order[l.id])}>
                      <button className="shelf-add" onClick={() => change(l, 1)} aria-label={`Add ${l.label}`}>
                        <Pic of={l.kind} small />
                        <span><strong>{l.label}</strong><span>{price(l)}</span></span>
                      </button>
                      <span className="stepper">
                        <button onClick={() => change(l, -1)} disabled={!order[l.id]} aria-label={`Remove ${l.label}`}>−</button>
                        <output aria-label={`${l.label} count`}>{order[l.id] ?? 0}</output>
                        <button onClick={() => change(l, 1)} aria-label={`Add one ${l.label}`}>+</button>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
          <p className="small shelf-note">The photos show the kind of thing, not the exact plate you will get. Photographers are credited at the foot of the page.</p>
        </div>

        <div className="receipt-side">
          <div className="receipt" data-ui>
            <p className="receipt-name">{venue.name}</p>
            <table>
              <tbody>
                {have.map((l) => (
                  <tr key={l.id}>
                    <td>{order[l.id]} × {l.label}</td>
                    <td>{(order[l.id] * l.price).toLocaleString("en")}</td>
                  </tr>
                ))}
                {have.length === 0 && <tr><td>Nothing yet. Tap something to add it.</td><td /></tr>}
                <tr className="soft"><td>Service and tax</td><td>{sum.extras.toLocaleString("en")}</td></tr>
              </tbody>
            </table>
            <p className="receipt-total" aria-live="polite">
              <span>{guessed ? "About " : ""}{menu.currency}</span> {sum.total.toLocaleString("en")}
            </p>
            <div className="split">
              <span>Split between</span>
              <span className="stepper">
                <button onClick={() => setPeople(Math.max(1, people - 1))} disabled={people === 1} aria-label="One fewer person">−</button>
                <output aria-label="People">{people}</output>
                <button onClick={() => setPeople(Math.min(12, people + 1))} aria-label="One more person">+</button>
              </span>
              <strong>{money(Math.ceil(sum.total / people), menu.currency)} each</strong>
            </div>
            <p className="small">
              {menu.taxNote}
              {guessed && ` “About” means the middle of the ${area} prices we could read, not a price from ${venue.name}.`}
              {menu.currency === "USD" && have.some((l) => l.about && l.kind === "nuts") && " No resort publishes a price for nuts, so that one is the town price in dollars. Ask if they have them."}
            </p>
          </div>

          {next.length > 0 && (
            <div className="next">
              <p>Goes well with that</p>
              <div>
                {next.map((l) => (
                  <button key={l.id} onClick={() => change(l, 1)}>
                    <Pic of={l.kind} small />
                    <span><strong>{l.label}</strong><span>{price(l)}</span></span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="pairs on-black" id="pairs">
        <div className="pairs-text">
          <h2>What goes with sheesha</h2>
          <p className="lead">Water and nuts first, always. The rest are our picks, from the menus we read and what reviews keep mentioning. Prices are from the town menus.</p>
        </div>
        <ul className="pair-grid">
          {pairs.map((p) => {
            const [low, high] = rangeOf(p.kind);
            return (
              <li key={p.kind} className="pair" data-kind={p.kind}>
                <Pic of={p.kind} />
                <div>
                  <h3>{p.name}</h3>
                  <p>{p.why}</p>
                  <strong>MVR {low} to {high}</strong>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="combos">
          <h3>Two places already sell the pair</h3>
          <p><strong>MVR 295</strong> Sheesha and a mojito at Malika Al Layl. Apart, they are 300 before tax.</p>
          <p><strong>MVR 360</strong> Sheesha, a drink and a sandwich, tacos or shawarma at Tajine, tax included.</p>
        </div>
      </section>
    </>
  );
}
