import Link from "next/link";
import { formatRanges } from "@/lib/hours";
import { pathOf, whereIs } from "@/lib/site";
import type { Venue } from "@/lib/venues";

/** Places as links to their own pages. `end` is what stands at the right of each row. */
export function VenueList({ list, end, note }: { list: Venue[]; end?: (v: Venue) => string | null; note?: (v: Venue) => string }) {
  return (
    <ul className="rows venues">
      {list.map((v) => (
        <li key={v.id}>
          <Link className="row" href={pathOf(v)} prefetch={false}>
            <span className="row-name">{v.name}</span>
            <span className="row-price">{end ? end(v) : v.sheesha}</span>
            <span className="row-area">{note ? note(v) : `${v.resort || v.atoll ? whereIs(v) : v.place}. ${v.hours ? `${formatRanges(v.hours)}.` : "Hours not published."}`}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
