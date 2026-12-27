# Gudugudaa

A static guide to sheesha in the Maldives. Next.js, React and three.js.

Live at https://gudugudaa.vercel.app

    npm install
    npm run dev      # http://localhost:3000
    npm run build    # writes the finished site to out/
    npm run preview  # serves out/ on http://localhost:3000

## Where things are

- `src/lib/venues.ts`: the 89 places, with island, position, hours and the source of each.
- `src/lib/menus.ts`: each place's own menu, and how a gap is filled with a typical price.
- `src/lib/flavours.ts`: the flavours each menu lists, grouped by price, and the flavour lookup.
- `src/lib/site.ts`: the address, the maker's profiles, page titles, share cards and the structured data for search engines.
- `src/lib/questions.ts`: the questions at the foot of the front page.
- `src/app/places/`, `src/app/islands/`: a page for every place, and one for each group of islands.
- `src/app/best-sheesha-maldives`, `sheesha-prices`, `sheesha-flavours`, `sheesha-rules`, `ismail-ziyaadh`: the other pages. `src/components/Page.tsx` is the frame they share.
- `src/app/sitemap.ts`, `robots.ts`: written from the same lists, so a new place gets its page and its sitemap entry by itself.
- `public/share.jpg`: the picture shown when a link is shared.
- `src/lib/shops.ts`: Root and OCC, which sell pipes, with Root's catalogue and stock on the day we read it.
- `src/lib/orders.ts`: the bill sums, and the next-item suggestions.
- `src/lib/search.ts`: name, island, typo and dish search.
- `src/lib/geo.ts`: distances, road or sea, and the Google Maps links.
- `src/lib/sheesha.ts`, `studio.ts`, `stage.ts`: the 3D model, its light and its scroll animation.
- `public/sunset-*.webp`: the footer photo of Hulhumalé, by Shaaz Ahmed (CC BY-SA 3.0).
- `src/lib/opening.ts`: the smoke blown from the pipe when the page opens, a small fluid simulation in three.js. It is skipped for reduced motion, slow loads and `#section` links, and any scroll, tap or key cuts it short.
- `src/app/not-found.tsx`, `src/components/Smoke.tsx`: the 404 page, where smoke from the coals writes the number.
- `public/items/`: photos from Wikimedia Commons, credited in `src/lib/credits.ts` and in the footer. `nuts.webp` was supplied by the site owner. `pipe.webp` is a still of our own 3D model.

## When facts change

Change `CHECKED` in `src/lib/site.ts` when prices and hours are read again. It sets the date in the
footer, on each place's page and in the sitemap. The rules page quotes the law as of 27 December 2026:
read it again if the age limit or the smoking rules change. Tobacco advertising on websites is banned
in the Maldives (Regulation R-21/2025, section 37), so keep the pages to facts and never to sales talk.

## Search engines

`public/google65e9255e31eb40fd.html` proves to Google Search Console that the site is ours, and the rewrite in
`vercel.json` serves it at the address Google asks for. `public/3e97d6dbf450ab71dd319d7bce970f80.txt` does the same for
IndexNow, which tells Bing about new pages. Both are meant to be public. Leave them in place.

## What is real and what is not

Venue facts were read from public pages on 27 December 2026. Seven places have a full menu here:
Malika Al Layl, Tajine, Kinza, Lyre, Ruby Lounge, B.Heaven and Jumeirah's Café Lounge. Another
set of resorts has its sheesha price, and its drinks prices where it publishes them. Any price
marked "about" is the middle of those published prices before tax, not the place's own. Coffee
Republic's sheesha price came from someone who goes there, and its page says so. The suggestions come
from sample tables we wrote, so the page calls them our picks and never shows them as statistics.

Twenty places publish their flavours. The lookup only names a place when its own menu, or a copy of it, prints that flavour. Neither shop publishes a price, so the page says so and
never guesses one. The pipe photos belong to Root and load straight from cgtmaldives.com: they are
not copied here, and they vanish from this site if Root takes them down.

Location is asked for only after a tap. It goes to Google Maps to draw the route, and nowhere else.
