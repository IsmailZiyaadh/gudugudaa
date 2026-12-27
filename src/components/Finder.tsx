"use client";

import { useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { plain, search } from "@/lib/search";
import { groupOf, islands, venues, RESORTS, type Venue } from "@/lib/venues";

type Option =
  | { type: "island"; id: string; name: string; note: string }
  | { type: "venue"; id: string; name: string; note: string; venue: Venue };

export const whereIs = (v: Venue) => (v.resort ? `${v.island}, ${v.atoll}` : v.atoll ? `${v.island}, ${v.atoll}` : v.island);

const islandOption = (name: string): Option => {
  const i = islands.find((x) => x.name === name)!;
  return { type: "island", id: `i-${name}`, name, note: i.count === 1 ? "1 place" : `${i.count} places` };
};
const venueOption = (venue: Venue): Option => ({ type: "venue", id: `v-${venue.id}`, name: venue.name, note: whereIs(venue), venue });

/** Bold the letters that were typed. */
function Marked({ text, query }: { text: string; query: string }) {
  const at = plain(query) ? text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").indexOf(query.trim().toLowerCase()) : -1;
  if (at < 0) return <>{text}</>;
  const end = at + query.trim().length;
  return <>{text.slice(0, at)}<mark>{text.slice(at, end)}</mark>{text.slice(end)}</>;
}

export function Finder({ value, onChange, onVenue, onIsland, onSubmit, label, placeholder, big, only, resting, children }: {
  value: string;
  onChange: (q: string) => void;
  onVenue: (v: Venue) => void;
  onIsland?: (name: string) => void;
  onSubmit?: () => void;
  label: string;
  placeholder: string;
  big?: boolean;
  /** Suggest places only, and list them all before anything is typed. */
  only?: "venues";
  /** The box shows a chosen place, not something being typed. */
  resting?: boolean;
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const list = useId();
  const input = useRef<HTMLInputElement>(null);

  const { options, note } = useMemo(() => {
    const found = resting ? null : search(value);
    if (!found)
      return only
        ? { options: [...venues].sort((a, b) => Number(!!a.resort) - Number(!!b.resort) || a.name.localeCompare(b.name)).map(venueOption), note: "" }
        : { options: islands.map((i) => islandOption(i.name)), note: "Or start from an island" };
    const isles = only ? [] : found.islands.slice(0, 3).map(islandOption);
    return {
      options: [...isles, ...found.venues.slice(0, 7 - isles.length).map(venueOption)],
      note: found.by === "nothing" ? "No place or island goes by that name"
        : found.by === "near" ? "Did you mean"
        : found.by === "detail" ? "Serving that, or nearby" : "",
    };
  }, [value, only, resting]);

  const pick = (o: Option) => {
    setOpen(false);
    setActive(-1);
    if (o.type === "venue") onVenue(o.venue);
    else onIsland?.(o.name);
    input.current?.blur();
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      const next = active + step;
      const to = next < 0 ? options.length - 1 : next >= options.length ? 0 : next;
      setActive(to);
      document.getElementById(`${list}-${to}`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
      setActive(-1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (open && active >= 0 && options[active]) pick(options[active]);
      else submit();
    }
  };

  const submit = () => {
    setOpen(false);
    if (only) {
      if (options[0]) pick(options[0]);
    } else onSubmit?.();
    input.current?.blur();
  };

  return (
    <div className="finder" data-big={big || undefined} role="search"
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) { setOpen(false); setActive(-1); } }}>
      <div className="finder-field">
        <svg viewBox="0 0 24 24" aria-hidden><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
        <input ref={input} type="text" inputMode="search" enterKeyHint="search" value={value} placeholder={placeholder}
          role="combobox" aria-label={label} aria-expanded={open && options.length > 0} aria-controls={list} aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${list}-${active}` : undefined} autoComplete="off" autoCorrect="off" spellCheck={false}
          onFocus={(e) => { setOpen(true); if (only) e.target.select(); }} onClick={() => setOpen(true)}
          onChange={(e) => { onChange(e.target.value); setOpen(true); setActive(-1); }} onKeyDown={onKey} />
        {value && !only && (
          <button type="button" className="finder-clear" aria-label="Clear search" onClick={() => { onChange(""); input.current?.focus(); }}>
            <svg viewBox="0 0 24 24" aria-hidden><path d="m7 7 10 10M17 7 7 17" /></svg>
          </button>
        )}
        {big && <button type="button" className="btn" onClick={submit}>{children}</button>}
      </div>
      {open && (options.length > 0 || note) && (
        <div className="finder-pop">
          {note && <p className="finder-note" role="status">{note}</p>}
          <ul id={list} role="listbox" aria-label="Suggestions">
            {options.map((o, i) => (
              <li key={o.id} id={`${list}-${i}`} role="option" aria-selected={i === active} data-type={o.type}
                onPointerDown={(e) => e.preventDefault()} onClick={() => pick(o)} onPointerMove={() => active !== i && setActive(i)}>
                <span><Marked text={o.name} query={resting ? "" : value} /></span>
                <span>{o.note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export const placesIn = (n: number) => (n === 1 ? "1 place" : `${n} places`);
export const inIsland = (name: string) => (name === RESORTS ? "on a resort island" : `in ${name}`);
export { groupOf };
