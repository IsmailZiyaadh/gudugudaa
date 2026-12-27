import Link from "next/link";
import { Page } from "@/components/Page";
import { VenueList } from "@/components/VenueList";
import { areas, listLd, meta, placesOf } from "@/lib/site";
import { closed, venues } from "@/lib/venues";

const path = "/places";
const name = `All ${venues.length} sheesha places in the Maldives`;
const description = `Every sheesha (shisha) place we found in the Maldives, island by island: Malé, Hulhumalé, Maafushi, the local islands and the resorts. Hours, prices and phone numbers.`;
export const metadata = meta({ title: name, description, path });

export default function Places() {
  return (
    <Page path={path} name={name} description={description} title={name} ld={[listLd(areas.flatMap((a) => placesOf(a)))]}
      lead="Cafés, lounges, rooftops and resort bars where you can sit down with a sheesha. Pick a name for its hours, price, flavours and the way there.">
      <div className="page-body on-pale">
        {areas.map((a) => (
          <section key={a.slug}>
            <h2><Link href={`/islands/${a.slug}`}>Sheesha {a.in}</Link></h2>
            <VenueList list={[...placesOf(a)].sort((x, y) => x.name.localeCompare(y.name))} />
          </section>
        ))}
        <section>
          <h2>Closed, whatever the travel sites say</h2>
          <ul className="plain">{closed.map((c) => <li key={c.name}><strong>{c.name}</strong>, {c.place}. {c.state}.</li>)}</ul>
        </section>
      </div>
    </Page>
  );
}
