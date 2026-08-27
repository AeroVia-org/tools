"use client";

import { useSyncExternalStore } from "react";

export type ToolUnitSystem = "metric" | "imperial";

export function parseToolUnitSystem(value: string | null): ToolUnitSystem | null {
  if (value === "metric" || value === "imperial") {
    return value;
  }

  return null;
}

const subscribeToLocation = () => () => {};
const getLocationSearch = () => window.location.search;
const getServerLocationSearch = () => "";

export function useToolUnitPreference() {
  const locationSearch = useSyncExternalStore(subscribeToLocation, getLocationSearch, getServerLocationSearch);
  const searchParams = new URLSearchParams(locationSearch);
  const queryUnitSystem = parseToolUnitSystem(searchParams.get("units") ?? searchParams.get("unit"));

  return {
    unitSystem: queryUnitSystem ?? "metric",
    isResolved: true,
  } as const;
}
