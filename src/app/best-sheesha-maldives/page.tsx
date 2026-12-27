import Link from "next/link";
import { Page } from "@/components/Page";
import { VenueList } from "@/components/VenueList";
import { shelves } from "@/lib/flavours";
import { formatRanges } from "@/lib/hours";
import { areas, listLd, meta, placesOf, whereIs, type Area } from "@/lib/site";
import { hasMood, venues, type Mood, type Venue } from "@/lib/venues";

const path = "/best-sheesha-maldives";
const name = "Best sheesha places in the Maldives";
const description = "The best rated sheesha (shisha) places in Malé, Hulhumalé, the local islands and the resorts, by Google score. Plus rooftops, late nights and the lowest prices.";
export const metadata = meta({ title: `${name}, by rating`, description, path });

/** Highest Google score first. A tie goes to the one with more reviews behind it, where we know. */
const ranked = (list: Venue[]) =>
  list.filter((v) => v.rating !== null).sort((a, b) => b.rating! - a.rating! || (b.reviews ?? 0) - (a.reviews ?? 0) || a.name.localeCompare(b.name));
const area = (slug: Area["slug"]) => placesOf(areas.find((a) => a.slug === slug)!);
const town = venues.filter((v) => !v.resort);
const score = (v: Venue) => `${v.rating!.toFixed(1)} of 5`;
const why = (v: Venue) => `${v.resort || v.atoll ? `${whereIs(v)}. ` : ""}${v.blurb}${v.reviews ? ` About ${v.reviews} reviews.` : ""}`;

const tops: [string, Venue[], string][] = [
  ["Best rated sheesha in Malé", ranked(area("male")).slice(0, 8), "/islands/male"],
  ["Best rated sheesha in Hulhumalé", ranked(area("hulhumale")).slice(0, 8), "/islands/hulhumale"],
  ["Best rated on the other local islands", ranked([...area("maafushi"), ...area("local-islands")]).slice(0, 6), "/islands/local-islands"],
  ["Best rated resort sheesha", ranked(area("resorts")).slice(0, 8), "/islands/resorts"],
];
const wants: [Mood, string][] = [
  ["rooftop", "Rooftop sheesha"], ["late", "Late-night sheesha, open till 3 am or later"], ["sea", "Sheesha by the sea"],
  ["sing", "Sheesha with karaoke or live music"], ["quiet", "A quiet place to talk"],
];
const low = (v: Venue) => Number(v.sheesha!.match(/[\d.]+/)![0]);
const cheap = (list: Venue[]) => list.filter((v) => v.sheesha).sort((a, b) => low(a) - low(b)).slice(0, 5);
const choice = venues.filter((v) => shelves[v.id]).map((v) => [v, new Set(shelves[v.id].flatMap((s) => s.flavours)).size] as const).sort((a, b) => b[1] - a[1]).slice(0, 5);

export default function Best() {
  const first = tops[0][1][0];
  return (
    <Page path={path} name={name} description={description} title={name} ld={[listLd([...new Set(tops.flatMap(([, l]) => l))])]}
      lead={<>By Google score, {first.name} leads in Malé with {first.rating!.toFixed(1)}. Nobody paid for a spot, and we do not score places ourselves.</>}>
      <div className="page-body on-pale">
        <section className="page-note">
          <h2>How this list is ordered</h2>
          <p>By each place’s score on Google Maps, highest first. The score is for the whole place, food and service included, and on a small island it can rest on a handful of reviews. Places without a score are left out here but are still in <Link href="/places">the full list</Link>.</p>
        </section>
        {tops.map(([h, l, href]) => (
          <section key={h}>
            <h2>{h}</h2>
            <VenueList list={l} end={score} note={why} />
            <p><Link href={href}>See them all</Link></p>
          </section>
        ))}
        {wants.map(([m, h]) => (
          <section key={m}>
            <h2>{h}</h2>
            <VenueList list={town.filter((v) => hasMood(v, m)).sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || a.name.localeCompare(b.name)).slice(0, 8)}
              end={(v) => (v.rating === null ? "No score" : score(v))} note={(v) => `${v.atoll ? whereIs(v) : v.place}. ${v.hours ? `${formatRanges(v.hours)}.` : "Hours not published."}`} />
          </section>
        ))}
        <section>
          <h2>Lowest sheesha prices</h2>
          <p>Only from places that share a price. The figure is as printed, before anything is added.</p>
          <h3>In town</h3>
          <VenueList list={cheap(town)} note={(v) => v.sheeshaNote ?? v.place} />
          <h3>At resorts</h3>
          <VenueList list={cheap(venues.filter((v) => v.resort))} note={whereIs} />
          <p><Link href="/sheesha-prices">Every price we found</Link></p>
        </section>
        <section>
          <h2>Most flavours to choose from</h2>
          <VenueList list={choice.map(([v]) => v)} end={(v) => `${choice.find(([x]) => x === v)![1]} flavours`} note={whereIs} />
          <p><Link href="/sheesha-flavours">Look up a flavour</Link></p>
        </section>
      </div>
    </Page>
  );
}
