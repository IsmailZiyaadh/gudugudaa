import type { Metadata } from "next";
import { formatRanges } from "./hours";
import { RESORTS, venues, type Range, type Venue } from "./venues";

export const SITE = "https://gudugudaa.vercel.app";
/** The day every price and hour was read. Change it here when they are read again. */
export const CHECKED = { iso: "2026-12-27", text: "27 December 2026" };
/** The profile links are the ones on the maker's own portfolio. */
export const MAKER = {
  name: "Ismail Ziyaadh",
  page: "/ismail-ziyaadh",
  github: "https://github.com/IsmailZiyaadh",
  instagram: "https://www.instagram.com/ismailziyaadh",
  linkedin: "https://www.linkedin.com/in/ismail-ziyaadh-3295192b7",
  site: "https://ismailziyaadh.vercel.app",
};

export const whereIs = (v: Venue) => (v.atoll ? `${v.island}, ${v.atoll}` : v.island);
export const pathOf = (v: Venue) => `/places/${v.id}`;

/** Pages for the islands people search for. The ones with a single place share a page, so none is empty. */
export const areas = [
  { slug: "male", name: "Malé", title: "Malé", in: "in Malé", has: (v: Venue) => v.island === "Malé" },
  { slug: "hulhumale", name: "Hulhumalé", title: "Hulhumalé", in: "in Hulhumalé", has: (v: Venue) => v.island === "Hulhumalé" },
  { slug: "maafushi", name: "Maafushi", title: "Maafushi", in: "in Maafushi", has: (v: Venue) => v.island === "Maafushi" },
  {
    slug: "local-islands", name: "Other local islands", title: "the local islands", in: "on the other local islands",
    has: (v: Venue) => !v.resort && !["Malé", "Hulhumalé", "Maafushi"].includes(v.island),
  },
  { slug: "resorts", name: RESORTS, title: "Maldives resorts", in: "on resort islands", has: (v: Venue) => !!v.resort },
] as const;
export type Area = (typeof areas)[number];
export const areaOf = (v: Venue) => areas.find((a) => a.has(v))!;
export const placesOf = (a: Area) => venues.filter(a.has);

/** The other pages, in the order the menus show them. */
export const guides = [
  { href: "/places", name: "All places", note: `Every one of the ${venues.length}, island by island` },
  { href: "/sheesha-prices", name: "Sheesha prices", note: "Printed prices, and the bill after tax" },
  { href: "/sheesha-flavours", name: "Sheesha flavours", note: "Who lists what" },
  { href: "/best-sheesha-maldives", name: "Best rated", note: "In order of Google score" },
  { href: "/sheesha-rules", name: "Rules", note: "Age, tourists and where you may smoke" },
] as const;

/**
 * Everything a page tells a search engine about itself. Next merges metadata one
 * level deep, so the share card has to be written out in full on every page.
 */
export function meta({ title, description, path, absolute }: { title: string; description: string; path: string; absolute?: boolean }): Metadata {
  // Search results cut a title off at about 65 letters, so a long one goes without our name.
  const full = absolute || title.length > 60 ? title : `${title} | Gudugudaa`;
  const image = { url: "/share.jpg", width: 1200, height: 630, alt: "A sheesha pipe beside the words: Sheesha in the Maldives" };
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: "Gudugudaa", locale: "en_GB", url: path, title: full, description, images: [image] },
    twitter: { card: "summary_large_image", title: full, description, images: [image.url] },
  };
}

const person = { "@type": "Person", "@id": `${SITE}${MAKER.page}#person`, name: MAKER.name, url: `${SITE}${MAKER.page}`, jobTitle: "Full-stack developer", sameAs: [MAKER.site, MAKER.github, MAKER.linkedin, MAKER.instagram] };

export const makerLd = {
  "@context": "https://schema.org", "@type": "ProfilePage", url: `${SITE}${MAKER.page}`, dateModified: CHECKED.iso,
  mainEntity: { ...person, description: "Maker of Gudugudaa, a free guide to sheesha in the Maldives." },
};

export const siteLd = {
  "@context": "https://schema.org", "@type": "WebSite", "@id": `${SITE}/#site`, url: `${SITE}/`, name: "Gudugudaa",
  alternateName: ["Gudugudaa Maldives", "gudugudaa.vercel.app"],
  description: "A free, independent guide to sheesha places, prices and flavours in the Maldives.", inLanguage: "en", creator: person,
};

export const pageLd = (path: string, name: string, description: string) => ({
  "@context": "https://schema.org", "@type": "WebPage", url: `${SITE}${path}`, name, description, inLanguage: "en",
  dateModified: CHECKED.iso, isPartOf: { "@id": `${SITE}/#site` }, author: person,
});

export type Crumb = { name: string; href: string };
export const crumbsLd = (crumbs: Crumb[]) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: SITE + (c.href === "/" ? "/" : c.href) })),
});

export const faqLd = (list: { q: string; a: string }[]) => ({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: list.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
});

export const listLd = (list: Venue[]) => ({
  "@context": "https://schema.org", "@type": "ItemList", numberOfItems: list.length,
  itemListElement: list.map((v, i) => ({ "@type": "ListItem", position: i + 1, name: v.name, url: SITE + pathOf(v) })),
});

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const at = (m: number) => `${String(Math.floor((m % 1440) / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const spec = (days: number[], ranges: Range[]) =>
  ranges.flatMap(([o, c]) => (c === null ? [] : [{
    "@type": "OpeningHoursSpecification", dayOfWeek: days.map((d) => DAYS[d]),
    opens: at(o), closes: c % 1440 === 0 ? "23:59" : at(c),
  }]));

/** Only what we could confirm: an unconfirmed Friday is left out, and a Google score is never passed off as ours. */
export function venueLd(v: Venue) {
  const special = v.days ?? {};
  const plain = [0, 1, 2, 3, 4, 6].filter((d) => !special[d]);
  const hours = v.hours ? [
    ...spec(v.friday === "same" ? [...plain, 5] : plain, v.hours),
    ...(Array.isArray(v.friday) ? spec([5], v.friday) : []),
    ...Object.entries(special).flatMap(([d, r]) => spec([Number(d)], r!)),
  ] : [];
  const type = /restaurant|bistro/i.test(v.name) ? "Restaurant" : /caf[eé]|coffee/i.test(v.name) ? "CafeOrCoffeeShop" : "FoodEstablishment";
  return {
    "@context": "https://schema.org", "@type": type, "@id": `${SITE}${pathOf(v)}#place`, name: v.name, description: v.blurb,
    mainEntityOfPage: SITE + pathOf(v),
    address: { "@type": "PostalAddress", streetAddress: v.place, addressLocality: v.island, addressRegion: v.atoll, addressCountry: "MV" },
    geo: { "@type": "GeoCoordinates", latitude: v.lat, longitude: v.lng },
    telephone: v.phone && `+960 ${v.phone}`,
    sameAs: v.link && [v.link.href],
    openingHoursSpecification: hours.length ? hours : undefined,
  };
}

/** What Friday looks like, in one line. */
export const fridayOf = (v: Venue) =>
  v.friday === "same" ? "The same on Fridays." : v.friday ? `Fridays ${formatRanges(v.friday)}.` : "Friday hours are not confirmed. Many places open after prayers, around 2 pm.";
