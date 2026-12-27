import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FlavourList } from "@/components/FlavourList";
import { Page } from "@/components/Page";
import { VenueList } from "@/components/VenueList";
import { shelves } from "@/lib/flavours";
import { directionsLink, distanceKm, formatKm } from "@/lib/geo";
import { formatRanges } from "@/lib/hours";
import { menuOf } from "@/lib/menus";
import { money } from "@/lib/money";
import { allIn } from "@/lib/orders";
import { areaOf, CHECKED, fridayOf, meta, pathOf, venueLd, whereIs } from "@/lib/site";
import { venues, type Venue } from "@/lib/venues";

export const dynamicParams = false;
export const generateStaticParams = () => venues.map((v) => ({ slug: v.id }));

const on = (v: Venue) => (v.resort ? `on ${v.island}` : `in ${v.island}`);
const flavoursAt = (v: Venue) => new Set((shelves[v.id] ?? []).flatMap((s) => s.flavours)).size;

function wordsFor(v: Venue) {
  const count = flavoursAt(v);
  const has = [v.sheesha ? "sheesha price" : "sheesha", count ? "flavours" : null, v.hours ? "hours" : null, !v.sheesha && !count ? "directions" : null].filter((x) => x !== null);
  const list = has.length > 1 ? `${has.slice(0, -1).join(", ")} and ${has.at(-1)}` : has[0];
  const facts = [
    v.sheesha && `Sheesha ${v.sheesha}.`,
    count > 0 && `${count} flavours listed.`,
    v.hours && `Open ${formatRanges(v.hours)}.`,
    v.phone && `Call ${v.phone}.`,
  ].filter(Boolean).join(" ");
  return { title: `${v.name.includes(v.island) ? v.name : `${v.name}, ${v.island}`}: ${list}`, description: `${v.blurb} ${facts}`.trim() };
}

export async function generateMetadata({ params }: PageProps<"/places/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const v = venues.find((x) => x.id === slug);
  return v ? meta({ ...wordsFor(v), path: pathOf(v) }) : {};
}

export default async function Place({ params }: PageProps<"/places/[slug]">) {
  const { slug } = await params;
  const v = venues.find((x) => x.id === slug);
  if (!v) notFound();
  const menu = menuOf(v.id);
  const own = menu.lines.filter((l) => !l.about);
  const area = areaOf(v);
  const near = venues.filter((x) => x !== v).map((x) => ({ x, km: distanceKm(v, x) })).sort((a, b) => a.km - b.km).slice(0, 6);
  const far = new Map(near.map((n) => [n.x.id, n.km]));

  return (
    <Page path={pathOf(v)} name={v.name} description={wordsFor(v).description} title={v.name} ld={[venueLd(v)]}
      trail={[{ name: "All places", href: "/places" }, { name: area.name, href: `/islands/${area.slug}` }]}
      kicker={`Sheesha ${on(v)}${v.atoll ? `, ${v.atoll}` : ""}`} lead={v.blurb}
      actions={
        <>
          <a className="btn" href={directionsLink(v)} target="_blank" rel="noreferrer">Directions</a>
          {v.phone && <a className="btn quiet" href={`tel:+960${v.phone.replace("-", "")}`}>Call {v.phone}</a>}
          {v.link && <a className="btn quiet" href={v.link.href} target="_blank" rel="noreferrer">{v.link.label}</a>}
        </>
      }>
      <div className="page-body on-pale">
        <div className="place">
          <div className="place-main on-black">
            <section>
              <h2>Sheesha price at {v.name}</h2>
              <p className="place-price">{v.sheesha ?? "Not published"}</p>
              {v.sheeshaNote && <p>{v.sheeshaNote}</p>}
              {v.told && <p>The price comes from someone who goes there, not from a menu.</p>}
              <p>
                {v.sheesha
                  ? <>With water, nuts, service and tax, one sheesha comes to about <strong>{money(allIn(v.id), menu.currency)}</strong>.</>
                  : <>We could not find a price for {v.name}, so ring and ask. Going by {v.resort ? "resorts" : "town places"} that do share theirs, one sheesha with water, nuts, service and tax is about <strong>{money(allIn(v.id), menu.currency)}</strong>.</>}
              </p>
              {(v.sheesha || own.length > 1) && <p className="small">{menu.taxNote}</p>}
            </section>
            <FlavourList v={v} title="h2" />
            {own.length > 1 && (
              <section>
                <h2>Menu prices</h2>
                <ul className="menu">{own.map((l) => <li key={l.id}><span>{l.label}</span><span>{money(l.price, menu.currency)}</span></li>)}</ul>
              </section>
            )}
            {!shelves[v.id] && <p>{v.name} does not publish its flavours. See <Link href="/sheesha-flavours">who does, and what they list</Link>.</p>}
          </div>
          <dl className="facts place-facts">
            <div>
              <dt>Hours</dt>
              <dd>
                <strong>{formatRanges(v.hours)}</strong>
                {v.hours && <span>{fridayOf(v)}</span>}
                {v.days?.[1] && <span>Monday and Tuesday {formatRanges(v.days[1])}.</span>}
                {v.days?.[6] && <span>Saturday {formatRanges(v.days[6])}.</span>}
                {v.hoursNote && <span>{v.hoursNote}</span>}
              </dd>
            </div>
            <div><dt>Address</dt><dd><strong>{v.place}</strong>{(v.atoll || !v.place.includes(v.island)) && <span>{whereIs(v)}</span>}</dd></div>
            {v.phone && <div><dt>Phone</dt><dd><strong>+960 {v.phone}</strong></dd></div>}
            {v.rating !== null && (
              <div><dt>Google</dt><dd><strong>{v.rating.toFixed(1)} out of 5</strong>{v.reviews && <span>About {v.reviews} reviews.</span>}</dd></div>
            )}
            {v.orders && <div><dt>To order</dt><dd><span>{v.orders}</span></dd></div>}
            {v.people && <div><dt>Reviews say</dt><dd><span>{v.people}</span></dd></div>}
            <div>
              <dt>Sources</dt>
              <dd>
                <span>{v.sources.map((s, i) => <span key={s.href}>{i > 0 && ", "}<a href={s.href} target="_blank" rel="noreferrer">{s.label}</a></span>)}</span>
                <span>Checked on {CHECKED.text}. Call before a long trip.</span>
              </dd>
            </div>
          </dl>
        </div>
        <section>
          <h2>Sheesha near {v.name}</h2>
          <p>Distances are in a straight line{v.resort ? ", mostly over water" : ""}.</p>
          <VenueList list={near.map((n) => n.x)} end={(x) => formatKm(far.get(x.id)!)} note={(x) => `${whereIs(x)}. ${x.sheesha ?? "Price not published"}.`} />
          <p><Link href={`/islands/${area.slug}`}>All sheesha places {area.in}</Link></p>
        </section>
      </div>
    </Page>
  );
}
