import { Guide } from "@/components/Guide";
import { Icon } from "@/components/Icon";
import { Pic } from "@/components/Pic";
import { credits } from "@/lib/credits";
import { closed, venues } from "@/lib/venues";

const links = [
  { to: "#places", icon: "pin", name: "Places", note: `All ${venues.length}, island by island` },
  { to: "#flavours", icon: "leaf", name: "Flavours", note: "Who has yours, and the price" },
  { to: "#tonight", icon: "bill", name: "Your bill", note: "Add it up before you go" },
  { to: "#pairs", icon: "glass", name: "Goes with", note: "Water, nuts and seven more" },
  { to: "#buy", icon: "bag", name: "Buy a pipe", note: "Root and OCC, with photos" },
  { to: "#know", icon: "book", name: "Good to know", note: "The law, Fridays, what has closed" },
] as const;

const questions = [
  {
    q: "Who can smoke sheesha here?",
    a: "Anyone born before 1 January 2007. Since 1 November 2025 it has been illegal for people born on or after that date to buy or use tobacco in the Maldives, and that includes tourists. Carry ID.",
  },
  {
    q: "What happens on Fridays?",
    a: "Expect a late start. Kinza, Ruby Lounge, Cafe de Male and Tajine all open at 2 pm on Fridays, after midday prayers. We only show Friday hours we could confirm.",
  },
  {
    q: "Where am I allowed to smoke?",
    a: "Only in areas set aside for it, which cafés need Health Ministry permission to run. In practice that means a rooftop, a terrace or a separate lounge. Vapes are banned for everyone.",
  },
  {
    q: "Is it lighter than cigarettes?",
    a: "No. The water cools the smoke but does not clean it, and an hour with a sheesha means far more puffs than a cigarette. Take breaks and drink water.",
  },
  {
    q: "Why do some places have no price or flavours?",
    a: "Because they do not publish them. We looked at menus, websites, Google Maps, Yo! Pages, and the Instagram and Facebook pages we could open. Where a bill needs a price we could not find, we use a typical one and mark it “about”. Hours and prices change, so call before a long trip.",
  },
];

/**
 * Hold the words back for the smoke, before anything is painted. Only for a
 * plain visit to the top of the page, and only where scripts and motion are on.
 */
const hold = `if (!location.hash && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.dataset.open = "wait";`;

export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: hold }} />
      <header className="top">
        <a className="mark" href="#top">Gudugudaa</a>
        <nav aria-label="Main">
          <a href="#places">Places</a>
          <a href="#flavours">Flavours</a>
          <a href="#tonight">Your bill</a>
          <a href="#pairs">Goes with</a>
          <a href="#buy">Buy a pipe</a>
          <a href="#know">Good to know</a>
        </nav>
      </header>
      <main id="top">
        <Guide />
        <section className="know on-red" id="know">
          <div className="know-text">
            <h2>Good to know before you go</h2>
            <div className="questions">
              {questions.map((x, i) => (
                <details key={x.q} open={i === 0}>
                  <summary>{x.q}</summary>
                  <p>{x.a}</p>
                </details>
              ))}
            </div>
            <div className="closed">
              <h3>Do not go looking for these</h3>
              <p>Travel sites still list them, but Google marks them closed.</p>
              <ul>
                {closed.map((c) => (
                  <li key={c.name}><strong>{c.name}</strong><span>{c.place}. {c.state}.</span></li>
                ))}
              </ul>
            </div>
          </div>
          <div className="know-pic">
            <Pic of="sheesha" alt="A black sheesha pipe on a bar, with its bowl, tray and hose, and a lounge out of focus behind it" />
          </div>
        </section>
      </main>
      <footer className="foot on-black">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="foot-scene" src="/sunset-1100.webp" srcSet="/sunset-1100.webp 1100w, /sunset-2200.webp 2200w" sizes="(max-width: 799px) 135vw, 100vw"
          width={2200} height={1650} loading="lazy" alt="Friends on the sea wall in Hulhumalé at sunset, under a tree, with boats on the water" />
        <div className="foot-mark"><p className="foot-word" aria-hidden>Gudugudaa</p></div>
        <div className="foot-body">
          <p className="lead">An independent guide to sheesha in the Maldives. No venue paid to be here.</p>
          <p className="foot-date"><Icon name="clock" />Prices and hours checked on 27 December 2026. Ring before a long trip.</p>
          <nav className="foot-nav" aria-label="Footer">
            {links.map((l) => (
              <a key={l.to} href={l.to} data-to={l.to.slice(1)}>
                <span className="foot-icon"><Icon name={l.icon} /></span>
                <strong>{l.name}</strong>
                <span>{l.note}</span>
                <Icon name="go" />
              </a>
            ))}
          </nav>
          <div className="foot-end">
            <p><Icon name="pin" />Developed in Malé, Maldives</p>
            <a className="btn" href="https://github.com/IsmailZiyaadh" target="_blank" rel="noreferrer">
              <svg viewBox="0 0 16 16" aria-hidden><path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.49c-2.23.49-2.7-.95-2.7-.95-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.81.06 1.23.83 1.23.83.72 1.23 1.88.88 2.34.67.07-.52.28-.88.51-1.08-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.19c0 .21.15.46.55.38A8 8 0 0 0 8 0Z" /></svg>
              IsmailZiyaadh
            </a>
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
    </>
  );
}
