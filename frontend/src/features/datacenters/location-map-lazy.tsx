"use client";

import dynamic from "next/dynamic";

import type { LocationMapProps } from "./location-map";

/** Leaflet manipule `window` : la carte n'est rendue que dans le navigateur. */
const LocationMap = dynamic(() => import("./location-map"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-lg bg-stone-100" />,
});

export function LazyLocationMap(props: LocationMapProps) {
  return <LocationMap {...props} />;
}
