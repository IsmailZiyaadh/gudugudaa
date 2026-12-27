"use client";

import { useState } from "react";
import { search } from "@/lib/search";
import { Flavours } from "./Flavours";
import { Places } from "./Places";
import { Shops } from "./Shops";
import { Story } from "./Story";
import { Tonight } from "./Tonight";
import { useHere } from "./useHere";

const jump = (id: string) =>
  document.getElementById(id)?.scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
  });

export function Guide() {
  const [query, setQuery] = useState("");
  const [island, setIsland] = useState<string | null>(null);
  const [picked, setPicked] = useState("azraq");
  const [billAt, setBillAt] = useState("malika-al-layl");
  const here = useHere();

  const type = (q: string) => {
    setQuery(q);
    const best = search(q);
    if (best && (best.by === "name" || best.by === "near")) setPicked(best.venues[0].id);
  };

  return (
    <>
      <Story query={query} setQuery={type}
        onVenue={(v) => { type(v.name); setPicked(v.id); jump("places"); }}
        onIsland={(i) => { setQuery(""); setIsland(i); jump("places"); }}
        onSubmit={() => jump("places")} />
      <Places query={query} setQuery={type} island={island} setIsland={setIsland} picked={picked} setPicked={setPicked}
        here={here} onBill={(id) => { setBillAt(id); jump("tonight"); }} />
      <Flavours onVenue={(v) => { type(v.name); setPicked(v.id); jump("places"); }} />
      <Tonight venueId={billAt} setVenueId={setBillAt} />
      <Shops />
    </>
  );
}
