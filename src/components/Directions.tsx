"use client";

import { useState } from "react";
import { directionsLink, formatKm, pinMap, routeMap, wayTo } from "@/lib/geo";
import type { Venue } from "@/lib/venues";
import type { Here } from "./useHere";

export function Directions({ v, here, open, setOpen }: {
  v: Venue; here: Here; open: boolean; setOpen: (open: boolean) => void;
}) {
  const [loaded, setLoaded] = useState("");
  const way = here.spot ? wayTo(here.spot, v) : null;

  const start = () => {
    setOpen(true);
    if (!here.spot) here.ask();
  };

  if (!open || here.state === "idle")
    return <button className="btn wide" onClick={start}>Directions from where I am</button>;

  if (here.state === "asking")
    return (
      <div className="way" role="status">
        <p className="way-far">Finding you</p>
        <p>Your browser may ask if it can share your location.</p>
      </div>
    );

  const src = way && way.by !== "sea" ? routeMap(here.spot!, v, way.by) : pinMap(v);

  return (
    <div className="way">
      <div role="status">
        {way && (
          <p className="way-far">
            {formatKm(way.km)} <span>{way.by === "foot" ? "away, close enough to walk" : way.by === "road" ? "away, all by road" : "away, across the sea"}</span>
          </p>
        )}
        {way?.by === "sea" && (
          <p>
            {v.resort
              ? `${v.island} is a resort island. Call ahead, because the resort arranges the boat or seaplane.`
              : `No road goes there. Take a ferry, speedboat or flight to ${v.island}, then follow the map.`}
          </p>
        )}
        {!way && (
          <p>
            {here.state === "refused"
              ? "Your browser did not share your location. Google Maps can still show you the way."
              : "We could not find where you are. Google Maps can still show you the way."}
          </p>
        )}
      </div>
      <div className="way-map" data-loaded={loaded === src}>
        <iframe key={src} src={src} title={way && way.by !== "sea" ? `Route to ${v.name}` : `${v.name} on the map`} loading="lazy"
          referrerPolicy="no-referrer" onLoad={() => setLoaded(src)} />
      </div>
      <div className="actions">
        <a className="btn" href={directionsLink(v)} target="_blank" rel="noreferrer">Start in Google Maps</a>
        {!here.spot && <button className="btn quiet" onClick={here.ask}>Try again</button>}
      </div>
    </div>
  );
}
