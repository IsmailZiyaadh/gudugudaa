import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Page } from "@/components/Page";
import { VenueList } from "@/components/VenueList";
import { areas, listLd, meta, placesOf, type Area } from "@/lib/site";
import { hasMood, moods, type Mood, type Venue } from "@/lib/venues";

export const dynamicParams = false;
export const generateStaticParams = () => areas.map((a) => ({ slug: a.slug }));

const byName = (a: Venue, b: Venue) => a.name.localeCompare(b.name);

/** What sets each island apart. Figures come from the list, so they cannot fall out of step with it. */
const count = (slug: Area["slug"], mood: Mood) => placesOf(areas.find((a) => a.slug === slug)!).filter((v) => hasMood(v, mood)).length;
const about: Record<Area["slug"], string> = {
  male: `The capital has the most sheesha in the country. ${count("male", "rooftop")} places are on a roof, ${count("male", "late")} stay open till 3 am or later, and the island is small enough to walk between them.`,
  hulhumale: `Over the bridge from Malé. ${count("hulhumale", "sea")} places are near the beach, ${count("hulhumale", "late")} stay open till 3 am or later, and Malika Al Layl has the longest flavour list we found.`,
  maafushi: "We found two places on Maafushi, both on or near its main streets. Neither puts its sheesha price online, so ask before you sit down.",
  "local-islands": "Sheesha beyond the capital, from Noonu Atoll in the north down to Addu City. These are the places we could confirm, and there may be more.",
  resorts: "Resorts price sheesha in dollars, and most add service and tax. If you are not staying there, ring first: each resort decides who may visit for the day.",
};

const wordsFor = (a: Area) => {
  const n = placesOf(a).length;
  return {
    title: a.slug === "resorts" ? `Sheesha at ${a.title}: ${n} bars and lounges` : `Sheesha in ${a.title}: ${n} places, hours and prices`,
    description: `${n} sheesha (shisha) places ${a.in} in the Maldives, with opening hours, prices where they are published, Google scores and directions. ${about[a.slug].split(". ")[0].replace(/\.$/, "")}.`,
  };
};

export async function generateMetadata({ params }: PageProps<"/islands/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = areas.find((x) => x.slug === slug);
  return a ? meta({ ...wordsFor(a), path: `/islands/${a.slug}` }) : {};
}

export default async function Island({ params }: PageProps<"/islands/[slug]">) {
  const { slug } = await params;
  const a = areas.find((x) => x.slug === slug);
  if (!a) notFound();
  const list = placesOf(a);
  const priced = list.filter((v) => v.sheesha);
  // A resort or a far island needs its atoll as a heading. A town is one list.
  const split = a.slug === "resorts" || a.slug === "local-islands";
  const groups = split ? [...new Set(list.map((v) => v.atoll!))].map((g) => [g, list.filter((v) => v.atoll === g)] as const).sort((x, y) => y[1].length - x[1].length || x[0].localeCompare(y[0])) : [];
  const wants = moods.map((m) => [m, list.filter((v) => hasMood(v, m.id)).sort(byName)] as const).filter(([, l]) => l.length);

  return (
    <Page path={`/islands/${a.slug}`} name={`Sheesha ${a.in}`} description={wordsFor(a).description} trail={[{ name: "All places", href: "/places" }]}
      title={a.slug === "resorts" ? "Sheesha at Maldives resorts" : `Where to have sheesha in ${a.title}`} lead={about[a.slug]} ld={[listLd(list)]}>
      <div className="page-body on-pale">
        {split
          ? groups.map(([g, l]) => <section key={g}><h2>{g}</h2><VenueList list={[...l].sort(byName)} /></section>)
          : <section><h2>All {list.length} sheesha places {a.in}</h2><VenueList list={[...list].sort(byName)} /></section>}
        <section>
          <h2>What sheesha costs {a.in}</h2>
          {priced.length
            ? <><p>{priced.length} of {list.length} places {priced.length === 1 ? "gives" : "give"} a price. Tap one to see what is added on top.</p><VenueList list={priced} note={(v) => v.sheeshaNote ?? v.place} /></>
            : <p>None of these places publishes its sheesha price, so ring and ask.</p>}
          <p><Link href="/sheesha-prices">Sheesha prices across the Maldives</Link></p>
        </section>
        {a.slug !== "maafushi" && (
          <section>
            <h2>Find one to suit</h2>
            <dl className="wants">
              {wants.map(([m, l]) => (
                <div key={m.id}>
                  <dt>{m.label}</dt>
                  <dd>{l.map((v, i) => <span key={v.id}>{i > 0 && ", "}<Link href={`/places/${v.id}`} prefetch={false}>{v.name}</Link></span>)}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
        <section>
          <h2>Sheesha on other islands</h2>
          <ul className="plain">{areas.filter((x) => x !== a).map((x) => <li key={x.slug}><Link href={`/islands/${x.slug}`}>Sheesha {x.in}</Link>, {placesOf(x).length} places</li>)}</ul>
        </section>
      </div>
    </Page>
  );
}
