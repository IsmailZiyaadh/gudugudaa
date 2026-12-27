import type { MetadataRoute } from "next";
import { areas, CHECKED, guides, MAKER, pathOf, SITE } from "@/lib/site";
import { venues } from "@/lib/venues";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", ...guides.map((g) => g.href), ...areas.map((a) => `/islands/${a.slug}`), MAKER.page, ...venues.map(pathOf)];
  return paths.map((p) => ({ url: SITE + p, lastModified: CHECKED.iso }));
}
