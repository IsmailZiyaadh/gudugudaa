import Link from "next/link";
import { Page } from "@/components/Page";
import { asked, askedBy, listsFlavours, priceOf, shelves, whoHas } from "@/lib/flavours";
import { faqLd, meta, pathOf, whereIs } from "@/lib/site";
import { venues } from "@/lib/venues";

const path = "/sheesha-flavours";
const name = "Sheesha flavours in the Maldives";
const description = `Which sheesha (shisha) flavours you can get in Malé, Hulhumalé and the resorts, from double apple and mint to paan, Love 66 and Sheik Money: who lists each one, and what it costs.`;
export const metadata = meta({ title: `${name} and who has them`, description, path });

const slug = (s: string) => s.toLowerCase().replace(/\s+/g, "-");
const found = asked.map((a) => ({ ...a, sellers: whoHas(a.is) }));
const top = [...found].sort((a, b) => b.sellers.length - a.sellers.length);
const lists = venues.filter((v) => shelves[v.id])
  .map((v) => ({ v, flavours: [...new Set(shelves[v.id].flatMap((s) => s.flavours))] }))
  .sort((a, b) => Number(!!a.v.resort) - Number(!!b.v.resort) || b.flavours.length - a.flavours.length);

const questions = [
  { q: "Which sheesha flavour is on the most menus?", a: `${top[0].name}, listed at ${top[0].sellers.length} of the ${listsFlavours} places that publish their flavours. ${top[1].name} and ${top[2].name.toLowerCase()} come next, at ${top[1].sellers.length === top[2].sellers.length ? `${top[1].sellers.length} each` : `${top[1].sellers.length} and ${top[2].sellers.length}`}.` },
  { q: "Who has the most sheesha flavours?", a: `Malika Al Layl in Hulhumalé, with ${lists.find((l) => l.v.id === "malika-al-layl")!.flavours.length} on its menu, all at MVR 240.` },
  { q: "Where can I get Sheik Money sheesha?", a: "Malika Al Layl in Hulhumalé lists it at MVR 240, and the sheesha bar at Varu by Atmosphere lists it as Sheikh Money at USD 45 before tax. Other places may have it without putting it online, so ring and ask." },
  { q: "What is in Love 66?", a: "Watermelon and mint, with passion fruit or peach depending on whose menu you read." },
  { q: "What is in Lady Killer?", a: "Mango, melon, berries and mint, according to the menus that explain it." },
  { q: "Can I get paan sheesha in Malé?", a: "Yes. Tajine lists Paan Ras at MVR 165, before tax. Malika Al Layl in Hulhumalé has it too, at MVR 240." },
];

export default function SheeshaFlavours() {
  return (
    <Page path={path} name={name} description={description} title={name} ld={[faqLd(questions)]}
      lead={`${listsFlavours} places publish their flavours. Here is who lists what, with the price for that flavour where the menu gives one. For anywhere else, ring and ask.`}>
      <div className="page-body on-pale">
        <section>
          <h2>Find a flavour</h2>
          <dl className="wants">
            {askedBy.map((g) => (
              <div key={g.group}>
                <dt>{g.group}</dt>
                <dd>{g.flavours.map((f, i) => <span key={f.name}>{i > 0 && ", "}<a href={`#${slug(f.name)}`}>{f.name}</a></span>)}</dd>
              </div>
            ))}
          </dl>
        </section>
        <div className="flavour-grid">
          {found.map((f) => (
            <section key={f.name} id={slug(f.name)}>
              <h2>{f.name}</h2>
              {f.tastes && <p>{f.tastes}</p>}
              <ul>
                {f.sellers.map((s) => (
                  <li key={s.venue.id}>
                    <span><Link href={pathOf(s.venue)} prefetch={false}>{s.venue.name}</Link>{!s.venue.name.includes(s.venue.island) && `, ${s.venue.island}`}</span>
                    <span>{priceOf(s)}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <section>
          <h2>Every flavour list we found</h2>
          <dl className="wants">
            {lists.map(({ v, flavours }) => (
              <div key={v.id}>
                <dt><Link href={pathOf(v)} prefetch={false}>{v.name}</Link><span>{whereIs(v)}</span></dt>
                <dd>{flavours.join(", ")}.</dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <h2>Questions people ask</h2>
          <dl className="answers">{questions.map((x) => <div key={x.q}><dt>{x.q}</dt><dd>{x.a}</dd></div>)}</dl>
        </section>
      </div>
    </Page>
  );
}
