"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Drawer } from "vaul";
import { distanceKm, formatKm } from "@/lib/geo";
import { formatRanges, statusAt, type Status } from "@/lib/hours";
import { menuOf } from "@/lib/menus";
import { money } from "@/lib/money";
import { allIn } from "@/lib/orders";
import { search } from "@/lib/search";
import { pathOf, whereIs } from "@/lib/site";
import { groupOf, hasMood, islands, moods, RESORTS, venues, type Mood, type Venue } from "@/lib/venues";
import { Directions } from "./Directions";
import { FlavourList } from "./FlavourList";
import { Pic } from "./Pic";
import { Finder, inIsland, placesIn } from "./Finder";
import type { Here } from "./useHere";

function Detail({ v, status, here, route, setRoute, onBill, title: Title = "h3" }: {
  v: Venue; status?: Status; here: Here; route: boolean; setRoute: (r: boolean) => void;
  onBill: (id: string) => void; title?: React.ElementType;
}) {
  const menu = menuOf(v.id);
  const own = menu.lines.filter((l) => !l.about);
  // Two things it really sells or is known for, to stand beside the pipe.
  const kinds = [...new Set(menu.lines.map((l) => l.kind))].filter((k) => k !== "sheesha" && k !== "sing");
  const food = kinds.find((k) => !["water", "nuts", "ginger", "energy", "coffee", "tea", "mojito", "juice", "soda"].includes(k));
  const said = (r: RegExp) => r.test(v.orders ?? "");
  const drink = said(/\btea\b/i) ? "tea" : said(/coffee|espresso/i) ? "coffee" : said(/juice/i) ? "juice" : said(/cocktail|mocktail/i) ? "mojito" : "energy";

  return (
    <div className="detail-in">
      <div className="detail-pics" aria-hidden>
        <Pic of="sheesha" />
        <Pic of={drink} />
        {food && <Pic of={food} />}
        <Pic of="nuts" />
      </div>
      <div className="detail-head">
        <div>
          <p className="detail-island">{whereIs(v)}</p>
          <Title className="detail-name">{v.name}</Title>
          <p>{v.place}</p>
        </div>
      </div>
      <p className="lead">{v.blurb}</p>

      <Directions v={v} here={here} open={route} setOpen={setRoute} />

      <div className="actions">
        <button className="btn quiet" onClick={() => onBill(v.id)}>Add up a bill here</button>
        {v.phone && <a className="btn quiet" href={`tel:+960${v.phone.replace("-", "")}`}>Call {v.phone}</a>}
        {v.link && <a className="btn quiet" href={v.link.href} target="_blank" rel="noreferrer">{v.link.label}</a>}
        <a className="btn quiet" href={pathOf(v)}>Its own page</a>
      </div>

      <dl className="facts">
        <div>
          <dt>Sheesha</dt>
          <dd>
            <strong>{v.sheesha ?? "Price not published"}</strong>
            {v.sheeshaNote && <span>{v.sheeshaNote}</span>}
            {!v.resort && (
              <span>
                With water, nuts, service and tax, about {money(allIn(v.id), menu.currency)}
                {v.sheesha ? "." : ", going by places that do share their prices."}
              </span>
            )}
          </dd>
        </div>
        <div>
          <dt>Hours</dt>
          <dd>
            <strong>{formatRanges(v.hours)}</strong>
            {v.hours && (
              <span>
                {v.friday === "same" ? "Fridays too." : v.friday ? `Fridays ${formatRanges(v.friday)}.` : "Friday hours not confirmed. Many places open after prayers, around 2 pm."}
                {v.days?.[1] && ` Monday and Tuesday ${formatRanges(v.days[1])}.`}
                {v.days?.[6] && ` Saturday ${formatRanges(v.days[6])}.`}
                {v.hoursNote && ` ${v.hoursNote}`}
              </span>
            )}
            {status && v.hours && <span data-open={status.open}>{status.label}</span>}
          </dd>
        </div>
        {v.rating !== null && (
          <div>
            <dt>Google</dt>
            <dd>
              <strong>{v.rating.toFixed(1)} out of 5</strong>
              {v.reviews && <span>About {v.reviews} reviews.</span>}
            </dd>
          </div>
        )}
        {v.orders && <div><dt>To order</dt><dd><span>{v.orders}</span></dd></div>}
        {v.people && <div><dt>Reviews say</dt><dd><span>{v.people}</span></dd></div>}
      </dl>

      <FlavourList v={v} />

      {own.length > 1 && (
        <ul className="menu" aria-label={`Prices at ${v.name}`}>
          {own.map((l) => <li key={l.id}><span>{l.label}</span><span>{money(l.price, menu.currency)}</span></li>)}
        </ul>
      )}

      <p className="small">
        Read from{" "}
        {v.sources.map((s, i) => (
          <span key={s.href}>{i > 0 && ", "}<a href={s.href} target="_blank" rel="noreferrer">{s.label}</a></span>
        ))}{" "}
        on 27 December 2026. The photos show what goes on the table, not this place.
      </p>
    </div>
  );
}

export function Places({ query, setQuery, island, setIsland, picked, setPicked, here, onBill }: {
  query: string; setQuery: (q: string) => void;
  island: string | null; setIsland: (i: string | null) => void;
  picked: string; setPicked: (id: string) => void;
  here: Here; onBill: (id: string) => void;
}) {
  const [mood, setMood] = useState<Mood | null>(null);
  const [openNow, setOpenNow] = useState(false);
  const [near, setNear] = useState(false);
  const [route, setRoute] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const isles = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
  }, []);

  const found = useMemo(() => search(query), [query]);
  // A name that lives on one island narrows the list to that island by itself.
  const on = found ? found.island : island;

  const { hits, sections } = useMemo(() => {
    const spot = here.spot;
    const far = (v: Venue) => distanceKm(spot!, v);
    const order = (list: Venue[]) =>
      [...list].sort((a, b) => (near && spot ? far(a) - far(b) : a.name.localeCompare(b.name)));

    // Searching looks at everything. Filters only shape browsing.
    const named = found && (found.by === "name" || found.by === "near") ? found.venues : [];
    const pool = venues.filter((v) =>
      !named.includes(v) &&
      (!found || (named.length ? on !== null && groupOf(v) === on : found.venues.includes(v))) &&
      (found || !on || groupOf(v) === on) &&
      (found || !mood || hasMood(v, mood)) &&
      (found || !openNow || (now && statusAt(v, now).open)));

    if (near && spot && !found) return { hits: [], sections: [{ name: on ?? "Nearest first", list: order(pool) }] };
    return {
      hits: named,
      sections: islands.map((i) => ({ name: i.name, list: order(pool.filter((v) => groupOf(v) === i.name)) })).filter((s) => s.list.length),
    };
  }, [found, on, mood, openNow, now, near, here.spot]);

  const all = [...hits, ...sections.flatMap((s) => s.list)];
  // Typing a name picks its best match, and tapping any row after that wins.
  const shown = all.find((v) => v.id === picked) ?? all[0];
  const browse = (f: () => void) => { setQuery(""); f(); };
  const clear = () => { setQuery(""); setIsland(null); setMood(null); setOpenNow(false); setNear(false); };
  const filtered = Boolean(found || island || mood || openNow || near);

  useEffect(() => { panel.current?.scrollTo({ top: 0 }); }, [shown?.id]);

  // On a phone the islands are a strip, so bring the chosen one into view.
  useEffect(() => {
    const strip = isles.current;
    const tile = strip?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (strip && tile) strip.scrollTo({ left: tile.offsetLeft - 20, behavior: "smooth" });
  }, [on]);

  const choose = (id: string) => {
    setPicked(id);
    if (matchMedia("(max-width: 899px)").matches) return setDrawer(true);
    // Beside the list, make sure the name that just changed can be seen.
    requestAnimationFrame(() => {
      const name = panel.current?.querySelector(".detail-name")?.getBoundingClientRect();
      if (name && (name.top < 24 || name.bottom > innerHeight - 24))
        panel.current!.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  };

  const row = (v: Venue) => {
    const s = now ? statusAt(v, now) : null;
    return (
      <li key={v.id}>
        <button className="row" aria-pressed={shown?.id === v.id} onClick={() => choose(v.id)}>
          <span className="row-name">{v.name}</span>
          <span className="row-price">{v.sheesha ?? ""}</span>
          <span className="row-area">
            {here.spot && `${formatKm(distanceKm(here.spot, v))}, `}
            {near || v.resort || hits.length > 1 ? whereIs(v) : v.place}
          </span>
          <span className="row-status" data-open={s?.open}>{s?.label ?? "\u00a0"}</span>
        </button>
      </li>
    );
  };

  const detail = shown && {
    v: shown, here, route, setRoute, status: now ? statusAt(shown, now) : undefined,
  };

  return (
    <section className="places on-pale" id="places">
      <div className="places-head">
        <h2>Pick your island</h2>
        <Finder value={query} onChange={setQuery} label="Search places" placeholder="Search a place, dish or flavour"
          onVenue={(v) => { setQuery(v.name); choose(v.id); }} onIsland={(i) => browse(() => setIsland(i))} />
      </div>

      <div className="isles" ref={isles} role="group" aria-label="Island">
        <button className="isle" aria-pressed={!on} onClick={() => browse(() => setIsland(null))}>
          <span className="isle-name">Everywhere</span><span>{placesIn(venues.length)}</span>
        </button>
        {islands.map((i) => (
          <button key={i.name} className="isle" aria-pressed={on === i.name} data-resort={i.name === RESORTS || undefined} data-main={i.name === "Malé" || undefined}
            onClick={() => browse(() => setIsland(island === i.name && !found ? null : i.name))}>
            <span className="isle-name">{i.name}</span>
            <span>{i.atoll ? `${placesIn(i.count)}, ${i.atoll}` : placesIn(i.count)}</span>
          </button>
        ))}
      </div>

      <div className="moods" role="group" aria-label="What you are in the mood for">
        <button aria-pressed={openNow} onClick={() => browse(() => setOpenNow(!openNow))}>Open now</button>
        <button aria-pressed={near} onClick={() => browse(() => { setNear(!near); if (!near && !here.spot) here.ask(); })}>
          {here.state === "asking" && near ? "Finding you" : "Nearest to me"}
        </button>
        {moods.map((m) => (
          <button key={m.id} aria-pressed={mood === m.id} onClick={() => browse(() => setMood(mood === m.id ? null : m.id))}>{m.label}</button>
        ))}
      </div>
      {near && (here.state === "refused" || here.state === "failed") && (
        <p className="places-note" role="status">We could not get your location, so the list is still by island. Allow it in your browser and tap again.</p>
      )}

      <div className="places-body">
        <div className="places-list">
          <div className="count">
            <p aria-live="polite">
              {found?.by === "nothing" ? "Nothing goes by that name"
                : found?.by === "near" ? `Closest match: ${hits[0].name}, ${inIsland(groupOf(hits[0]))}`
                : hits.length === 1 ? `${hits[0].name} is ${hits[0].resort ? `on ${hits[0].island}, a resort island` : `in ${hits[0].island}`}`
                : hits.length ? `${placesIn(hits.length)} with that in the name`
                : found?.by === "detail" ? `${placesIn(all.length)} for “${query.trim()}”${on ? `, ${on === RESORTS ? "on resort islands" : `all in ${on}`}` : ""}`
                : on ? `${placesIn(all.length)} ${on === RESORTS ? "on resort islands" : `in ${on}`}` : placesIn(all.length)}
            </p>
            {filtered && <button onClick={clear}>Show everywhere</button>}
          </div>

          {all.length === 0 && (
            <p className="lead">
              {found ? "Check the spelling, or pick an island above to see everything on it." : "Nothing matches all of that. Try a different mood or island."}
            </p>
          )}
          {hits.length > 0 && <ul className="rows hits">{hits.map(row)}</ul>}
          {sections.map((s) => (
            <div key={s.name} className="group">
              <h3>{hits.length ? `Also ${s.name === RESORTS ? "on resort islands" : `in ${s.name}`}` : s.name}<span>{s.list.length}</span></h3>
              <ul className="rows">{s.list.map(row)}</ul>
            </div>
          ))}
        </div>

        {detail && (
          <div className="detail" ref={panel}>
            <Detail key={shown.id} {...detail} onBill={onBill} />
          </div>
        )}
      </div>

      <Drawer.Root open={drawer} onOpenChange={setDrawer}>
        <Drawer.Portal>
          <Drawer.Overlay className="drawer-shade" />
          <Drawer.Content className="drawer" aria-describedby={undefined}>
            <Drawer.Handle className="drawer-handle" />
            <div className="drawer-scroll">
              {detail && (
                <Detail {...detail} title={Drawer.Title} onBill={(id) => { setDrawer(false); setTimeout(() => onBill(id), 350); }} />
              )}
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </section>
  );
}
