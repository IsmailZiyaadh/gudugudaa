import Link from "next/link";
import { credits } from "@/lib/credits";
import { areas, CHECKED, guides, MAKER } from "@/lib/site";
import { venues } from "@/lib/venues";
import { Icon } from "./Icon";
import { Social } from "./Social";

const links = [
  { to: "/#places", icon: "pin", name: "Places", note: `All ${venues.length}, island by island` },
  { to: "/#flavours", icon: "leaf", name: "Flavours", note: "Who has yours, and the price" },
  { to: "/#tonight", icon: "bill", name: "Your bill", note: "Add it up before you go" },
  { to: "/#pairs", icon: "glass", name: "Goes with", note: "Water, nuts and seven more" },
  { to: "/#buy", icon: "bag", name: "Buy a pipe", note: "Root and OCC, with photos" },
  { to: "/#know", icon: "book", name: "Good to know", note: "The law, Fridays, what has closed" },
] as const;

export function Foot() {
  return (
    <footer className="foot on-black">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="foot-scene" src="/sunset-1100.webp" srcSet="/sunset-1100.webp 1100w, /sunset-2200.webp 2200w" sizes="(max-width: 799px) 135vw, 100vw"
        width={2200} height={1650} loading="lazy" alt="Friends on the sea wall in Hulhumalé at sunset, under a tree, with boats on the water" />
      <div className="foot-mark"><p className="foot-word" aria-hidden>Gudugudaa</p></div>
      <div className="foot-body">
        <p className="lead">An independent guide to sheesha in the Maldives. No venue paid to be here.</p>
        <p className="foot-date"><Icon name="clock" />Prices and hours checked on {CHECKED.text}. Ring before a long trip.</p>
        <nav className="foot-nav" aria-label="Footer">
          {links.map((l) => (
            <a key={l.to} href={l.to} data-to={l.to.slice(2)}>
              <span className="foot-icon"><Icon name={l.icon} /></span>
              <strong>{l.name}</strong>
              <span>{l.note}</span>
              <Icon name="go" />
            </a>
          ))}
        </nav>
        <nav className="foot-pages" aria-label="All pages">
          <ul>
            {guides.map((g) => <li key={g.href}><Link href={g.href}>{g.name}</Link></li>)}
            {areas.map((a) => <li key={a.slug}><Link href={`/islands/${a.slug}`}>Sheesha {a.in}</Link></li>)}
            <li><Link href={MAKER.page} rel="author">Who made this</Link></li>
          </ul>
        </nav>
        <div className="foot-end">
          <p><Icon name="pin" />Developed in Malé, Maldives</p>
          <Social />
          <details className="credits">
            <summary className="btn quiet"><Icon name="camera" />Photo credits</summary>
            <div>
              <p>The nuts photo was sent to us. The pipes for sale are Root’s own photos, shown from its website. The rest are from Wikimedia Commons, cropped and resized.</p>
              <ul>
                {credits.map((c) => (
                  <li key={c.of}>
                    <a href={c.href} target="_blank" rel="noreferrer">{c.name}</a> by <bdi>{c.who}</bdi>,{" "}
                    {c.terms ? <a href={c.terms} target="_blank" rel="noreferrer">{c.licence}</a> : c.licence.toLowerCase()}
                  </li>
                ))}
              </ul>
            </div>
          </details>
          <a className="foot-up" href="#top" aria-label="Back to the top"><Icon name="up" /></a>
        </div>
      </div>
    </footer>
  );
}
