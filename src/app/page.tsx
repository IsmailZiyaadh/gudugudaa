import Link from "next/link";
import { Foot } from "@/components/Foot";
import { Guide } from "@/components/Guide";
import { Ld } from "@/components/Ld";
import { Pic } from "@/components/Pic";
import { questions } from "@/lib/questions";
import { faqLd, meta, siteLd } from "@/lib/site";
import { closed, venues } from "@/lib/venues";

export const metadata = meta({
  title: `Sheesha in the Maldives: ${venues.length} places, prices and flavours`, path: "/",
  description: `Find sheesha (shisha) in Malé, Hulhumalé, the local islands and the resorts: ${venues.length} places with opening hours, prices, flavours, phone numbers and directions.`,
});

/**
 * Hold the words back for the smoke, before anything is painted. Only for a
 * plain visit to the top of the page, and only where scripts and motion are on.
 */
const hold = `if (!location.hash && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.dataset.open = "wait";`;

export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: hold }} />
      <Ld data={[siteLd, faqLd(questions)]} />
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
            <p className="know-more"><Link href="/sheesha-rules">The rules on sheesha, in full</Link></p>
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
      <Foot />
    </>
  );
}
