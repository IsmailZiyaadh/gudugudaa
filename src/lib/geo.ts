import type { Venue } from "./venues";

export type Spot = { lat: number; lng: number };

export function distanceKm(a: Spot, b: Spot) {
  const r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r;
  const dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

export const formatKm = (km: number) =>
  km < 0.95 ? `${Math.max(10, Math.round(km * 100) * 10)} m`
  : km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km).toLocaleString("en")} km`;

/** Places joined by road. Everywhere else in the country, water is in the way. */
type Box = [south: number, north: number, west: number, east: number];
const joined: Box[][] = [
  [[4.166, 4.182, 73.4965, 73.526], [4.168, 4.245, 73.526, 73.56]], // Malé, then the airport and Hulhumalé over the bridge
  [[-0.71, -0.58, 73.07, 73.17]], // Addu, Hithadhoo to Feydhoo, by the link road
  [[1.79, 1.95, 73.4, 73.56]], // Laamu, Fonadhoo to Gan, by the link road
];

/** How you would get from one to the other. */
export function wayTo(from: Spot, v: Venue): { by: "foot" | "road" | "sea"; km: number } {
  const km = distanceKm(from, v);
  const same = joined.some((land) =>
    [from, v].every((p) => land.some(([s, n, w, e]) => p.lat >= s && p.lat <= n && p.lng >= w && p.lng <= e)));
  // Small islands are walkable end to end, and few are more than 1.2 km from edge to edge.
  if (!same && km > 1.2) return { by: "sea", km };
  return { by: km <= 1.6 ? "foot" : "road", km };
}

const at = (s: Spot) => `${s.lat.toFixed(6)},${s.lng.toFixed(6)}`;

/** Opens Google Maps, which works out where you are by itself. */
export const directionsLink = (v: Venue) =>
  `https://www.google.com/maps/dir/?api=1&destination=${at(v)}`;

export const pinMap = (v: Venue) => `https://www.google.com/maps?q=${at(v)}&z=17&hl=en&output=embed`;

export const routeMap = (from: Spot, v: Venue, by: "foot" | "road") =>
  `https://www.google.com/maps?saddr=${at(from)}&daddr=${at(v)}&dirflg=${by === "foot" ? "w" : "d"}&hl=en&output=embed`;
