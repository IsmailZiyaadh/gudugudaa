import Link from "next/link";
import { Page } from "@/components/Page";
import { Prices } from "@/components/Prices";
import { menuOf } from "@/lib/menus";
import { money } from "@/lib/money";
import { allIn } from "@/lib/orders";
import { faqLd, meta } from "@/lib/site";
import { venues } from "@/lib/venues";

const path = "/sheesha-prices";
const name = "Sheesha prices in the Maldives";
const description = "What a sheesha (shisha) costs in Malé, Hulhumalé and the resorts: the printed price at every place that shares one, and the bill after water, nuts, service and GST.";
export const metadata = meta({ title: `${name}: what you really pay`, description, path });

const low = (id: string) => Math.min(...menuOf(id).lines.filter((l) => l.kind === "sheesha" && !l.about && /^(Lightsaber |Medusa |Lotus |)sheesha/i.test(l.label)).map((l) => l.price));
const priced = venues.filter((v) => v.sheesha).sort((a, b) => low(a.id) - low(b.id));
const town = priced.filter((v) => !v.resort);
const resorts = priced.filter((v) => v.resort);
const silent = venues.filter((v) => !v.sheesha && !v.resort).length;

/** One worked bill, from Tajine's own menu. */
const tajine = menuOf("tajine");
const [pipe, water, nuts] = ["sheesha", "water", "nuts"].map((k) => tajine.lines.find((l) => l.kind === k)!);
const sub = pipe.price + water.price + nuts.price;
const service = sub * tajine.service;
const gst = (sub + service) * tajine.gst;

const questions = [
  { q: "How much is a sheesha in Malé?", a: "Tajine is the one place in Malé that publishes it: MVR 165 to 220 depending on the flavour, before tax. With small water and nuts, an ordinary flavour there comes to about MVR 240. Other places in Malé do not share a price, so ring first." },
  { q: "How much is a sheesha in Hulhumalé?", a: "MVR 240 at Malika Al Layl for any flavour, with nothing added to the sheesha. At Coffee Republic it is MVR 160 or 180 before service and GST, and up to about MVR 240 with water and nuts, according to someone who goes there." },
  { q: "How much is sheesha at a Maldives resort?", a: `Among the ${resorts.length} resort bars that publish a price, it starts from USD 20 at Iruohsenee Bar, Ellaidhoo and goes up to USD 99 at Rah Bar, One&Only Reethi Rah. Some have service and 17% GST in the price already and some add them, which can turn USD 85 into about USD 110.` },
  { q: "Why is the bill more than the menu price?", a: "Three things get added: the water and nuts that come to the table, a service charge that is usually 10%, and GST, which is 8% in town and 17% at resorts. GST is worked out after the service charge." },
  { q: "Does the flavour change the price?", a: "At some places, yes. At Tajine mint and paan are MVR 165, Al Fakher is 190, Vintage is 210 and Adalya is 220. At Malika Al Layl all 51 flavours cost the same." },
  { q: "What does a refill cost?", a: "Tajine charges MVR 110 for a top-up. At resorts a new head is USD 60 at Jumeirah and USD 65 at One&Only Reethi Rah." },
];

export default function SheeshaPrices() {
  return (
    <Page path={path} name={name} description={description} title={name} ld={[faqLd(questions)]}
      lead="In town the prices we found run from MVR 160 to 240 for one sheesha, or roughly MVR 215 to 265 once water, nuts, service and GST are on the bill. Resorts charge in dollars, mostly USD 40 to 100.">
      <div className="page-body on-pale">
        <section>
          <h2>Sheesha prices in Malé and Hulhumalé</h2>
          <Prices list={town} />
          <p>The other {silent} places in town and on local islands do not publish a price. Going by the ones that do, expect about {money(allIn("myst"), "MVR")} for one sheesha with water, nuts, service and tax.</p>
        </section>
        <section>
          <h2>Sheesha prices at resorts</h2>
          <Prices list={resorts} />
          <p>The last column includes water and nuts, service and 17% GST. Where a resort does not print a price for water or nuts, we used a typical one.</p>
        </section>
        <section className="sum">
          <div>
            <h2>How the bill adds up</h2>
            <p>One ordinary sheesha at <Link href="/places/tajine">Tajine</Link> with small water and small nuts, from its own menu. We assumed the usual 10% service and 8% GST.</p>
            <p><a href="/#tonight">Add up your own bill</a></p>
          </div>
          <table>
            <tbody>
              {[pipe, water, nuts].map((l) => <tr key={l.id}><th scope="row">{l.label}</th><td>{money(l.price, "MVR")}</td></tr>)}
              <tr><th scope="row">Service, 10%</th><td>{money(Number(service.toFixed(2)), "MVR")}</td></tr>
              <tr><th scope="row">GST, 8%</th><td>{money(Number(gst.toFixed(2)), "MVR")}</td></tr>
              <tr><th scope="row"><strong>What you pay</strong></th><td><strong>{money(Math.round(sub + service + gst), "MVR")}</strong></td></tr>
            </tbody>
          </table>
        </section>
        <section>
          <h2>Questions people ask</h2>
          <dl className="answers">{questions.map((x) => <div key={x.q}><dt>{x.q}</dt><dd>{x.a}</dd></div>)}</dl>
        </section>
      </div>
    </Page>
  );
}
