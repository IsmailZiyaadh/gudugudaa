import Link from "next/link";
import { Page } from "@/components/Page";
import { faqLd, meta } from "@/lib/site";

const path = "/sheesha-rules";
const name = "Is sheesha legal in the Maldives?";
const description = "Yes, for people of 21 and over who were born before 1 January 2007, and only in areas set aside for smoking. The rules for locals and tourists, in plain words.";
export const metadata = meta({ title: `${name} Age, tourists and rules`, description, path });

const questions = [
  { q: "Is sheesha banned in the Maldives?", a: "No. In March 2026 a minister said a ban was being discussed, and days later the President said there were no plans for one. We found nothing newer when we checked on 27 December 2026." },
  { q: "How old do you have to be?", a: "21 or over, and born before 1 January 2007. The second part began on 1 November 2025 and does not wear off: someone born in 2007 can never buy or use tobacco in the Maldives, at any age. A place can ask for ID, and must if you look under 21." },
  { q: "Can tourists smoke sheesha in the Maldives?", a: "Yes, under the same rules as everyone else. The birth date rule applies to visitors too, on resorts as well as on local islands." },
  { q: "Where can you smoke sheesha?", a: "Only in a smoking room or smoking area that has a permit. In practice that is a rooftop, a terrace or a separate lounge. Eating areas and most public places are smoke-free." },
  { q: "Are vapes allowed?", a: "No. Vapes and e-cigarettes are banned for everybody, whatever their age." },
  { q: "Is sheesha safer than cigarettes?", a: "No. The water cools the smoke but does not take out what harms you, and sharing a pipe for an hour means breathing in far more smoke than one cigarette. Charcoal also gives off carbon monoxide, so stop and get fresh air if you feel dizzy or get a headache." },
  { q: "Is it sheesha, shisha, hookah or gudugudaa?", a: "They all mean the same water pipe. Menus in the Maldives write sheesha or shisha. Gudugudaa is the Dhivehi word." },
];
const sources = [
  ["Tobacco Control Regulation R-21/2025, sections 7, 8 and 13", "https://www.tobaccocontrollaws.org/legislation/maldives"],
  ["Euronews on the birth date rule and tourists", "https://www.euronews.com/2025/11/04/maldives-bans-smoking-for-all-young-people-including-tourists-heres-what-travellers-need-t"],
  ["The Standard, President on a sheesha ban", "https://standard.mv/president-muizzu-clears-the-air-no-plans-to-ban-shisha-or-remove-sugar-subsidies/"],
] as const;

export default function Rules() {
  return (
    <Page path={path} name={name} description={description} title={name} ld={[faqLd(questions)]} rules={false}
      lead="Yes, if you are 21 or over and were born before 1 January 2007, and only in places set aside for smoking. The same goes for tourists.">
      <div className="page-body on-pale">
        <dl className="answers">{questions.map((x) => <div key={x.q}><dt>{x.q}</dt><dd>{x.a}</dd></div>)}</dl>
        <section>
          <h2>Where this comes from</h2>
          <ul className="plain">{sources.map(([l, h]) => <li key={h}><a href={h} target="_blank" rel="noreferrer">{l}</a></li>)}</ul>
          <p>Checked on 27 December 2026. This is a plain summary, not legal advice, and rules change.</p>
        </section>
        <section>
          <h2>Then, where to go</h2>
          <p><Link href="/places">All sheesha places</Link>, <Link href="/sheesha-prices">what they charge</Link> and <Link href="/sheesha-flavours">what they list</Link>.</p>
        </section>
      </div>
    </Page>
  );
}
