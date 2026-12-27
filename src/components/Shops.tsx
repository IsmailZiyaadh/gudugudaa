"use client";

import { useState } from "react";
import { occ, pageOf, photoOf, pipes, root, type Branch, type Pipe } from "@/lib/shops";

const FIRST = 12;
const said = { in: "In stock", low: "Only a few left", out: "Out of stock" } as const;
const ready = pipes.filter((p) => p.stock !== "out");

function Branches({ of }: { of: Branch[] }) {
  return (
    <ul className="branches">
      {of.map((b) => (
        <li key={b.name}>
          <strong>{b.name}</strong>
          <span>{b.place}. {b.hours}</span>
          <span className="branch-go">
            <a href={`tel:+960${b.phone.replace("-", "")}`}>Call {b.phone}</a>
            <a href={b.map} target="_blank" rel="noreferrer">Open in Google Maps</a>
          </span>
        </li>
      ))}
    </ul>
  );
}

function PipeCard({ p }: { p: Pipe }) {
  const [lost, setLost] = useState(false);
  return (
    <li>
      <a className="pipe" href={pageOf(p)} target="_blank" rel="noreferrer" data-stock={p.stock}>
        <span className="pipe-pic">
          {lost ? <span>See the photo on Root’s site</span> : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photoOf(p)} alt="" width={668} height={442} loading="lazy" referrerPolicy="no-referrer" onError={() => setLost(true)} />
          )}
        </span>
        <strong>{p.name ?? p.look}</strong>
        <span>{p.name && `${p.look}. `}<span className="pipe-code">{p.code}</span></span>
        <span className="pipe-stock">{said[p.stock]}</span>
      </a>
    </li>
  );
}

export function Shops() {
  const [all, setAll] = useState(false);
  const [more, setMore] = useState(false);
  const list = all ? pipes : ready;
  const shown = more ? list : list.slice(0, FIRST);

  return (
    <section className="shops on-pale" id="buy">
      <div className="shops-head">
        <h2>Buy your own pipe</h2>
        <p className="lead">Two shops sell them in Malé and Hulhumalé. Neither puts a price online, so call with the code before you go. Bring ID.</p>
      </div>

      <div className="shop">
        <div className="shop-text">
          <h3>Root</h3>
          <p>The shop with a catalogue: {pipes.length} pipes, {ready.length} of them in stock when we looked. It also had 27 kinds of charcoal, 23 hoses and 12 bowls.</p>
          <p>Its page for sheesha flavours is empty, so ask what is on the shelf.</p>
        </div>
        <Branches of={root} />
      </div>

      <div className="pick" role="group" aria-label="Which pipes">
        <button aria-pressed={!all} onClick={() => setAll(false)}>In stock, {ready.length}</button>
        <button aria-pressed={all} onClick={() => setAll(true)}>All {pipes.length}</button>
      </div>
      <ul className="pipes">{shown.map((p) => <PipeCard key={p.id} p={p} />)}</ul>
      {list.length > FIRST && (
        <button className="btn quiet pipes-more" aria-expanded={more} onClick={() => setMore(!more)}>{more ? "Show fewer" : `Show all ${list.length}`}</button>
      )}
      <p className="small">Photos and stock are from <a href="https://cgtmaldives.com/v2/products/15" target="_blank" rel="noreferrer">Root’s own catalogue</a>, read on 27 December 2026. Most of its pipes have no name there, so the descriptions are ours.</p>

      <div className="shop shop-occ">
        <div className="shop-text">
          <h3>OCC, Ocean City Cigars</h3>
          <p>The one for flavours. Reviews praise its range of pipes, accessories and flavours, and one buyer went for vanilla and grape.</p>
          <p>Another says some flavours stay out of stock for months, Jamaica among them. Its website is down, so there is no list, price or photo to show.</p>
        </div>
        <Branches of={occ} />
      </div>
    </section>
  );
}
