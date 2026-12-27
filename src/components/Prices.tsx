import Link from "next/link";
import { menuOf } from "@/lib/menus";
import { money } from "@/lib/money";
import { allIn } from "@/lib/orders";
import { pathOf, whereIs } from "@/lib/site";
import type { Venue } from "@/lib/venues";

/** The price of one sheesha beside what the bill comes to. */
export function Prices({ list }: { list: Venue[] }) {
  return (
    <table className="prices-table">
      <thead><tr><th scope="col">Place</th><th scope="col">One sheesha</th><th scope="col">The bill, about</th></tr></thead>
      <tbody>
        {list.map((v) => (
          <tr key={v.id}>
            <th scope="row"><Link href={pathOf(v)} prefetch={false}>{v.name}</Link><span>{whereIs(v)}</span></th>
            <td>{v.sheesha}</td>
            <td>{money(allIn(v.id), menuOf(v.id).currency)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
