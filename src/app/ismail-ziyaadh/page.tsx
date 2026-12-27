import Link from "next/link";
import { Page } from "@/components/Page";
import { listsFlavours } from "@/lib/flavours";
import { publishesSheesha } from "@/lib/menus";
import { CHECKED, MAKER, makerLd, meta } from "@/lib/site";
import { venues } from "@/lib/venues";

const path = MAKER.page;
const name = MAKER.name;
const description = `Ismail Ziyaadh is a full-stack developer in Malé, Maldives, and the maker of Gudugudaa, a free guide to ${venues.length} sheesha places across the country.`;
export const metadata = meta({ title: `${name}, maker of Gudugudaa`, description, path });

export default function Maker() {
  return (
    <Page path={path} name={name} description={description} title={name} ld={[makerLd]}
      lead="Ismail Ziyaadh is a full-stack developer in Malé, Maldives, and made Gudugudaa: a free guide to sheesha across the country, and no venue pays to be in it."
      actions={
        <>
          <a className="btn" href={MAKER.site} rel="me noreferrer" target="_blank">Portfolio</a>
          <a className="btn quiet" href={MAKER.github} rel="me noreferrer" target="_blank">GitHub</a>
          <a className="btn quiet" href={MAKER.linkedin} rel="me noreferrer" target="_blank">LinkedIn</a>
          <a className="btn quiet" href={MAKER.instagram} rel="me noreferrer" target="_blank">Instagram</a>
        </>
      }>
      <div className="page-body on-pale">
        <section>
          <h2>What Gudugudaa is</h2>
          <p>Gudugudaa is the Dhivehi word for a sheesha pipe. The site lists <Link href="/places">{venues.length} places</Link> from Malé to Addu, with hours, phone numbers and directions, and adds up <a href="/#tonight">what a night will cost</a> before you go.</p>
        </section>
        <section>
          <h2>How it was put together</h2>
          <p>Hours, prices and flavours were read from menus, venue websites, Google Maps and other public pages on {CHECKED.text}. Each place links to where its facts came from. {publishesSheesha} places publish a sheesha price and {listsFlavours} publish their flavours. Where something is not published, the page says so and does not guess.</p>
        </section>
        <section>
          <h2>Something wrong or missing?</h2>
          <p>Prices and hours change. Send a correction, or a place that should be here, through <a href="https://github.com/IsmailZiyaadh/gudugudaa/issues" target="_blank" rel="noreferrer">the project’s page on GitHub</a>.</p>
        </section>
      </div>
    </Page>
  );
}
