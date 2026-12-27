"use client";

import { useEffect, useRef, useState } from "react";
import { publishesSheesha, rangeOf, type Kind } from "@/lib/menus";
import { spread } from "@/lib/orders";
import { openTill2, venues, type Venue } from "@/lib/venues";
import { Finder } from "./Finder";

/**
 * How long the page waits for the smoke, in ms from opening it. Past this the
 * words come in on their own (see "Opening" in globals.css) and it is skipped.
 */
const PATIENCE = 3500;

const range = (kind: Kind) => rangeOf(kind).join(" to ");
const [fourLow, fourHigh] = spread("four");

function Price({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="prices">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Story({ query, setQuery, onVenue, onIsland, onSubmit }: {
  query: string; setQuery: (q: string) => void;
  onVenue: (v: Venue) => void; onIsland: (name: string) => void; onSubmit: () => void;
}) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState<"wait" | "live" | "none">("wait");

  useEffect(() => {
    const el = root.current!;
    const screens = [...el.querySelectorAll<HTMLElement>("[data-screen]")];
    let stage: import("@/lib/stage").Stage | undefined;
    let opening: import("@/lib/opening").Opening | undefined;
    let rescue = 0;
    let dead = false;
    const html = document.documentElement;

    const update = () => {
      const mid = window.innerHeight / 2;
      const centres = screens.map((s) => {
        const r = s.getBoundingClientRect();
        return r.top + r.height / 2 - mid;
      });
      let p = 0;
      for (let i = 0; i < centres.length - 1; i++)
        if (centres[i] <= 0) p = i + Math.min(1, -centres[i] / (centres[i + 1] - centres[i]));
      stage?.setProgress(p);
    };

    const io = new IntersectionObserver(([e]) => stage?.setVisible(e.isIntersecting));
    Promise.all([import("@/lib/stage"), import("@/lib/opening")])
      .then(([{ createStage }, { playOpening }]) => {
        if (dead) return;
        stage = createStage(canvas.current!, {
          still: matchMedia("(prefers-reduced-motion: reduce)").matches,
        });
        update();
        io.observe(el);
        setReady("live");

        if (html.dataset.open !== "wait" || performance.now() > PATIENCE) return;
        if (window.scrollY > 40 || document.hidden) return void delete html.dataset.open;
        const { aim, breathe } = stage;
        const show = () => { html.dataset.open = "show"; };
        html.dataset.open = "blow";
        opening = playOpening({ aim, breathe, onShow: show });
        if (!opening) show();
        // If drawing stalls, never leave the words hidden behind it.
        else rescue = window.setTimeout(() => { if (html.dataset.open === "blow") opening?.hurry(); }, 3000);
      })
      .catch(() => {
        delete html.dataset.open;
        setReady("none");
      });

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      dead = true;
      io.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      clearTimeout(rescue);
      opening?.dispose();
      if (opening || performance.now() > PATIENCE) delete html.dataset.open;
      stage?.dispose();
    };
  }, []);

  return (
    <section className="story" ref={root} aria-label="How a night of sheesha comes together">
      <div className="story-fields" aria-hidden>
        {["red", "black", "pale", "red", "yellow", "teal", "red"].map((f, i) => (
          <div key={i} className={`field ${f}`} />
        ))}
      </div>
      <div className="story-stage" aria-hidden>
        <div className="story-hold">
          <canvas ref={canvas} data-ready={ready} />
          {ready === "none" && /* eslint-disable-next-line @next/next/no-img-element */ <img className="story-still" src="/items/pipe.webp" alt="" width={656} height={1276} />}
        </div>
      </div>

      <div className="story-words">
        <div className="screen hero on-red" data-screen>
          <div className="words">
            <h1>Find sheesha <br />in the Maldives</h1>
            <p className="lead">
              {venues.length} places from Malé to Addu, sorted by island, with hours, prices and the way there.
            </p>
            <Finder big value={query} onChange={setQuery} onVenue={onVenue} onIsland={onIsland} onSubmit={onSubmit}
              label="Search by name or island" placeholder="Name or island">Find a place</Finder>
            <p className="small">For adults only. By law, you must be 21 and born before 1&nbsp;January&nbsp;2007.</p>
          </div>
        </div>

        <div className="screen on-black" data-screen>
          <div className="words">
            <h2>The coals stay lit late</h2>
            <p>
              {openTill2} of the {venues.length} places are still serving at 2 am. Azraq and Myst, a short
              walk apart on the north side of Malé, go on until 4.
            </p>
            <Price rows={[["Azraq by Opio", "till 4 am"], ["Myst", "till 4 am"], ["Cafe de Male", "till 3:30 am"], ["HH Lounge", "till 3 am"]]} />
          </div>
        </div>

        <div className="screen on-pale" data-screen>
          <div className="words">
            <h2>One bowl, 51 flavours</h2>
            <p>
              That is the list at Malika Al Layl in Hulhumalé, and every one costs the same. We
              found {publishesSheesha} places that publish a sheesha price, most of them resorts, so call ahead at the rest.
            </p>
            <Price rows={[["Tajine, Malé", "MVR 165 to 220"], ["Malika Al Layl, Hulhumalé", "MVR 240"], ["Ellaidhoo, the lowest at a resort", "USD 20"], ["One&Only Reethi Rah, the highest", "USD 99"]]} />
          </div>
        </div>

        <div className="screen on-red" data-screen>
          <div className="words">
            <h2>Put kottu on the tray</h2>
            <p>
              Chopped roshi, egg and chicken or tuna, fried together on a hot plate. Four of the five town
              menus we read have it, and it is easy to share.
            </p>
            <Price rows={[["A plate of kottu", `MVR ${range("kottu")}`], ["Fries or a snack", `MVR ${range("fries")}`]]} />
          </div>
        </div>

        <div className="screen on-yellow" data-screen>
          <div className="words">
            <h2>Pass the hose, split the bill</h2>
            <p>
              Two sheesha, four drinks, two plates, two snacks, water and nuts for a table of four comes to about MVR{" "}
              {fourLow.toLocaleString("en")} to {fourHigh.toLocaleString("en")}, tax included.
            </p>
            <Price rows={[["Each, between four", `MVR ${Math.round(fourLow / 4)} to ${Math.round(fourHigh / 4)}`]]} />
          </div>
        </div>

        <div className="screen on-teal" data-screen>
          <div className="words">
            <h2>Something cold beside it</h2>
            <p>
              Water first, always. Then a Red Bull, which is on every town menu we read, or a ginger beer. There is no alcohol in
              Malé or on local islands, only at resorts.
            </p>
            <Price rows={[["Water", `MVR ${range("water")}`], ["Bundaberg", `MVR ${range("ginger")}`], ["Red Bull", `MVR ${range("energy")}`], ["Mojito, no alcohol", `MVR ${range("mojito")}`], ["Americano", `MVR ${range("coffee")}`]]} />
          </div>
        </div>

        <div className="screen on-red" data-screen>
          <div className="words">
            <h2>Now find your table</h2>
            <p>
              The old Dhivehi name for the water pipe is gudugudaa, after the sound the bubbles make. Go
              and hear it for yourself.
            </p>
            <a className="btn" href="#places">See all {venues.length} places</a>
          </div>
        </div>
      </div>
    </section>
  );
}
