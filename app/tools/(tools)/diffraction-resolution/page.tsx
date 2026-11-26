"use client";

import { convertToolInput } from "../../components/tool-canonical-number-field";

import { useToolUnits } from "../../components/use-tool-units";

import { useState } from "react";
import { CircleDashed, Crosshair, Ruler, Waves } from "lucide-react";

import {
  calculateDiffractionResolutionCalculator,
  type DiffractionResolutionCalculatorResult,
} from "@packages/backend/tools/logic/diffraction-resolution";
import { FieldGroup } from "@packages/ui/components/ui/field";
import { Separator } from "@packages/ui/components/ui/separator";
import {
  ToolConsole,
  ToolError,
  ToolMetric,
  ToolMetrics,
  ToolNumberField,
  ToolOutput,
  ToolPage,
  ToolQuantityField,
  ToolVisual,
} from "../../components/tool-page";
import { useToolUnitPreference } from "../../components/use-tool-unit-preference";
import DiffractionResolutionCalculatorVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const apertureUnits = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" },
];
const rangeUnits = [
  { value: "km", label: "km" },
  { value: "nmi", label: "nmi" },
  { value: "mi", label: "mi" },
];

type FormState = {
  wavelengthNm: string;
  apertureDiameter: string;
  apertureUnit: string;
  range: string;
  rangeUnit: string;
};

function calculateResult(form: FormState): {
  result: DiffractionResolutionCalculatorResult | null;
  error: string | null;
} {
  try {
    const wavelengthNm = Number.parseFloat(form.wavelengthNm);
    const aperture = Number.parseFloat(form.apertureDiameter);
    const range = Number.parseFloat(form.range);
    const apertureDiameterMm = form.apertureUnit === "in" ? aperture * 25.4 : aperture;
    const rangeKm = form.rangeUnit === "nmi" ? range * 1.852 : form.rangeUnit === "mi" ? range * 1.609344 : range;

    return {
      result: calculateDiffractionResolutionCalculator({ wavelengthNm, apertureDiameterMm, rangeKm }),
      error: null,
    };
  } catch (error) {
    return {
      result: null,
      error: error instanceof Error ? error.message : "Unable to calculate diffraction resolution.",
    };
  }
}

export default function DiffractionResolutionCalculatorPage() {
  const units = useToolUnits();
  const { unitSystem } = useToolUnitPreference();
  const defaults: FormState = {
    wavelengthNm: "550",
    apertureDiameter: unitSystem === "imperial" ? "3.937008" : "100",
    apertureUnit: unitSystem === "imperial" ? "in" : "mm",
    range: unitSystem === "imperial" ? "269.978402" : "500",
    rangeUnit: unitSystem === "imperial" ? "nmi" : "km",
  };
  const [editedForm, setEditedForm] = useState<FormState | null>(null);
  const form = editedForm ?? defaults;
  const { result, error } = calculateResult(form);

  const update = (key: keyof FormState, value: string) => {
    setEditedForm({ ...form, [key]: value });
  };

  return (
    <ToolPage toolKey="diffraction-resolution">
      <ToolConsole className="flex h-full flex-col">
        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          <ToolNumberField
            id="wavelength"
            label="Wavelength"
            unit="nm"
            value={form.wavelengthNm}
            onChange={(event) => update("wavelengthNm", event.target.value)}
          />

          <ToolQuantityField
            id="aperture-diameter"
            label="Aperture diameter"
            value={form.apertureDiameter}
            onChange={(event) => update("apertureDiameter", event.target.value)}
            unit={form.apertureUnit}
            onUnitChange={(value) =>
              setEditedForm({
                ...form,
                apertureDiameter: convertToolInput(form.apertureDiameter, form.apertureUnit, value),
                apertureUnit: value,
              })
            }
            units={apertureUnits}
          />

          <ToolQuantityField
            id="target-range"
            label="Target range"
            value={form.range}
            onChange={(event) => update("range", event.target.value)}
            unit={form.rangeUnit}
            onUnitChange={(value) =>
              setEditedForm({ ...form, range: convertToolInput(form.range, form.rangeUnit, value), rangeUnit: value })
            }
            units={rangeUnits}
          />
        </FieldGroup>

        <ToolError message={error} />

        {result && (
          <div className="mt-6">
            <Separator className="mb-5" />
            <ToolMetrics>
              <ToolMetric
                label="Angular resolution"
                value={`${format(result.angularResolutionArcsec, 2)} arcsec`}
                detail={`${format(result.angularResolutionMicrorad, 2)} μrad Rayleigh angle`}
                icon={Crosshair}
              />
              <ToolMetric
                label={`Separation at ${units.format(result.rangeKm, "km", 0)}`}
                value={`${units.format(result.linearResolutionM, "m", 2)}`}
                icon={Ruler}
              />
              <ToolMetric
                label="Airy disk diameter"
                value={`${units.format(result.airyDiskDiameterM, "m", 2)}`}
                icon={CircleDashed}
              />
              <ToolMetric
                label="Aperture / wavelength"
                value={`${format(result.apertureWavelengthRatio, 0)} λ`}
                icon={Waves}
              />
            </ToolMetrics>
          </div>
        )}
      </ToolConsole>

      <ToolOutput aria-label="diffraction-resolution result">
        {result ? (
          <ToolVisual
            title="Rayleigh criterion at the target plane"
            label={`${units.format(result.linearResolutionM, "m", 2)} separation`}
            description="Either point image is centered on the other's first dark ring."
          >
            <DiffractionResolutionCalculatorVisualization result={result} />
          </ToolVisual>
        ) : null}
      </ToolOutput>
    </ToolPage>
  );
}
