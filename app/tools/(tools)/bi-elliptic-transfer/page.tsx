"use client";

import { Clock3, Orbit, Route, Scale } from "lucide-react";
import { useState } from "react";

import { calculateBiEllipticTransfer } from "@packages/backend/tools/logic/bi-elliptic-transfer";
import { FieldGroup } from "@packages/ui/components/ui/field";
import { Separator } from "@packages/ui/components/ui/separator";
import {
  ToolConsole,
  ToolEmpty,
  ToolError,
  ToolMetric,
  ToolMetrics,
  ToolNumberField,
  ToolOutput,
  ToolPage,
  ToolVisual,
} from "../../components/tool-page";
import BiEllipticVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

function calculateTransferState(values: {
  initialRadiusKm: string;
  finalRadiusKm: string;
  transferApoapsisRadiusKm: string;
  gravitationalParameterKm3S2: string;
}) {
  try {
    const parsed = {
      initialRadiusKm: Number.parseFloat(values.initialRadiusKm),
      finalRadiusKm: Number.parseFloat(values.finalRadiusKm),
      transferApoapsisRadiusKm: Number.parseFloat(values.transferApoapsisRadiusKm),
      gravitationalParameterKm3S2: Number.parseFloat(values.gravitationalParameterKm3S2),
    };
    if (Object.values(parsed).some(Number.isNaN))
      throw new Error("Enter valid orbital radii and gravitational parameter.");
    return { result: calculateBiEllipticTransfer(parsed), error: null };
  } catch (caughtError) {
    return {
      result: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to calculate bi-elliptic transfer.",
    };
  }
}

export default function BiEllipticTransferPage() {
  const [initialRadiusKm, setInitialRadiusKm] = useState("7000");
  const [finalRadiusKm, setFinalRadiusKm] = useState("105000");
  const [transferApoapsisRadiusKm, setTransferApoapsisRadiusKm] = useState("210000");
  const [gravitationalParameterKm3S2, setGravitationalParameterKm3S2] = useState("398600.4418");

  const { result, error } = calculateTransferState({
    initialRadiusKm,
    finalRadiusKm,
    transferApoapsisRadiusKm,
    gravitationalParameterKm3S2,
  });

  return (
    <ToolPage toolKey="bi-elliptic-transfer">
      <ToolConsole>
        <FieldGroup>
          <ToolNumberField
            id="r1"
            label="Initial orbit radius"
            unit="km"
            value={initialRadiusKm}
            onChange={(event) => setInitialRadiusKm(event.target.value)}
          />
          <ToolNumberField
            id="r2"
            label="Final orbit radius"
            unit="km"
            value={finalRadiusKm}
            onChange={(event) => setFinalRadiusKm(event.target.value)}
          />
          <ToolNumberField
            id="rb"
            label="Transfer apoapsis radius"
            unit="km"
            value={transferApoapsisRadiusKm}
            onChange={(event) => setTransferApoapsisRadiusKm(event.target.value)}
          />
          <ToolNumberField
            id="mu"
            label="Gravitational parameter"
            unit="km³/s²"
            value={gravitationalParameterKm3S2}
            onChange={(event) => setGravitationalParameterKm3S2(event.target.value)}
          />
        </FieldGroup>

        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Total delta-v"
                value={`${format(result.totalDeltaVKms, 4)} km/s`}
                detail={`${format(result.totalDeltaVMs, 1)} m/s`}
                icon={Route}
              />
              <ToolMetric
                label="Transfer time"
                value={`${format(result.transferTimeHours, 2)} h`}
                detail={`${format(result.transferTimeSeconds / 86400, 2)} days`}
                icon={Clock3}
              />
              <ToolMetric
                label="Hohmann comparison"
                value={`${format(result.deltaVComparedWithHohmannKms * 1000, 1)} m/s`}
                detail={result.isLowerDeltaVThanHohmann ? "lower than Hohmann" : "higher than Hohmann"}
                icon={Scale}
              />
              <ToolMetric
                label="Transfer ellipses"
                value={`${format(result.firstTransferSemiMajorAxisKm, 0)} km`}
                detail={`second a = ${format(result.secondTransferSemiMajorAxisKm, 0)} km`}
                icon={Orbit}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="bi-elliptic-transfer result">
        {result ? (
          <ToolVisual
            title="Three-burn transfer geometry"
            label={`${format(result.totalDeltaVKms, 3)} km/s`}
            description="Two transfer ellipses raise apoapsis before circularizing at the final orbit."
          >
            <BiEllipticVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the transfer geometry.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
