"use client";

import { useCallback, useState } from "react";
import type { Spot } from "@/lib/geo";

export type Here = {
  spot: Spot | null;
  state: "idle" | "asking" | "ready" | "refused" | "failed";
  /** Ask the browser. Must follow a tap, never page load. */
  ask: () => void;
};

export function useHere(): Here {
  const [spot, setSpot] = useState<Spot | null>(null);
  const [state, setState] = useState<Here["state"]>("idle");

  const ask = useCallback(() => {
    if (!("geolocation" in navigator)) return setState("failed");
    setState("asking");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setSpot({ lat: p.coords.latitude, lng: p.coords.longitude });
        setState("ready");
      },
      (e) => setState(e.code === e.PERMISSION_DENIED ? "refused" : "failed"),
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 60_000 },
    );
  }, []);

  return { spot, state, ask };
}
