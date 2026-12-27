import type { Range, Venue } from "./venues";

const clock = (m: number) => {
  const t = m % 1440;
  if (t === 0) return "midnight";
  if (t === 720) return "noon";
  const hr = Math.floor(t / 60);
  const min = t % 60;
  return `${hr % 12 || 12}${min ? `:${String(min).padStart(2, "0")}` : ""} ${hr < 12 ? "am" : "pm"}`;
};

export const formatRanges = (ranges: Range[] | null) =>
  !ranges ? "Not published"
  : ranges[0][0] === 0 && ranges[0][1] === 1440 ? "Round the clock"
  : ranges
    .map(([o, c]) => (c === null ? `from ${clock(o)}` : `${clock(o)} to ${clock(c)}`))
    .join(", ");

const rangesFor = (v: Venue, day: number): Range[] | null => {
  if (v.days?.[day]) return v.days[day]!;
  if (day === 5) return v.friday === "same" ? v.hours : v.friday;
  return v.hours;
};

export type Status = { open: boolean | null; label: string };

/** Open or closed right now, in Maldives time (UTC+5, no daylight saving). */
export function statusAt(v: Venue, now: Date): Status {
  if (!v.hours) return { open: null, label: v.phone ? "Call for hours" : "Hours not listed" };
  const mv = new Date(now.getTime() + 5 * 3600_000);
  const day = mv.getUTCDay();
  const mins = mv.getUTCHours() * 60 + mv.getUTCMinutes();

  for (const [o, c] of rangesFor(v, (day + 6) % 7) ?? []) {
    if (c !== null && c > 1440 && mins < c - 1440 && o < 1440)
      return { open: true, label: `Open till ${clock(c)}` };
  }
  const today = rangesFor(v, day);
  if (!today) return { open: null, label: "Friday hours vary, call first" };
  for (const [o, c] of today) {
    if (c === null && mins >= o) return { open: null, label: `Opened at ${clock(o)}` };
    if (o === 0 && c === 1440) return { open: true, label: "Open all day" };
    if (c !== null && mins >= o && mins < c) return { open: true, label: `Open till ${clock(c)}` };
  }
  const later = today.find(([o]) => o > mins);
  if (later) return { open: false, label: `Opens ${clock(later[0])}` };
  return { open: false, label: "Closed now" };
}
