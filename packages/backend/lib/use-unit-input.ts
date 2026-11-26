"use client";

import { useState } from "react";
import { convertQuantity } from "../utils/units";

/** Keep the user's editable text while storing the physical quantity in canonical units. */
export function useUnitInput(
  canonicalValue: string,
  setCanonicalValue: (value: string) => void,
  canonicalUnit: string,
  displayUnit: string,
) {
  const [draft, setDraft] = useState<{ canonical: string; unit: string; text: string } | null>(null);
  const numeric = Number(canonicalValue);
  const converted =
    canonicalValue.trim() && Number.isFinite(numeric)
      ? String(Number(convertQuantity(numeric, canonicalUnit, displayUnit).toPrecision(6)))
      : canonicalValue;
  const value = draft?.canonical === canonicalValue && draft.unit === displayUnit ? draft.text : converted;
  return {
    value,
    onChange: (text: string) => {
      const number = Number(text);
      const canonical =
        text.trim() && Number.isFinite(number) ? String(convertQuantity(number, displayUnit, canonicalUnit)) : text;
      setDraft({ canonical, unit: displayUnit, text });
      setCanonicalValue(canonical);
    },
  };
}
