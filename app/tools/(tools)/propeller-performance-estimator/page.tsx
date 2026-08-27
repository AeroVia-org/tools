"use client";

import { Fan, Gauge, Percent, Weight } from "lucide-react";
import { useState } from "react";

import { analyzePropellerPerformance } from "@packages/backend/tools/logic/propeller-performance-estimator";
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
import PropellerVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

function calculatePropellerState(values: {
  flightSpeedMps: string;
  rpm: string;
  diameterM: string;
  thrustN: string;
  shaftPowerW: string;
  airDensityKgM3: string;
}) {
  try {
    const parsed = {
      flightSpeedMps: Number.parseFloat(values.flightSpeedMps),
      rpm: Number.parseFloat(values.rpm),
      diameterM: Number.parseFloat(values.diameterM),
      thrustN: Number.parseFloat(values.thrustN),
      shaftPowerW: Number.parseFloat(values.shaftPowerW),
      airDensityKgM3: Number.parseFloat(values.airDensityKgM3),
    };
    if (Object.values(parsed).some(Number.isNaN)) throw new Error("Enter valid numeric propeller inputs.");
    return { result: analyzePropellerPerformance(parsed), error: null };
  } catch (error) {
    return {
      result: null,
      error: error instanceof Error ? error.message : "Unable to analyze propeller performance.",
    };
  }
}

export default function PropellerPerformanceEstimatorPage() {
  const [flightSpeedMps, setFlightSpeedMps] = useState("35");
  const [rpm, setRpm] = useState("2400");
  const [diameterM, setDiameterM] = useState("1.9");
  const [thrustN, setThrustN] = useState("1200");
  const [shaftPowerW, setShaftPowerW] = useState("60000");
  const [airDensityKgM3, setAirDensityKgM3] = useState("1.225");
  const { result, error } = calculatePropellerState({
    flightSpeedMps,
    rpm,
    diameterM,
    thrustN,
    shaftPowerW,
    airDensityKgM3,
  });

  const efficiencyPercent = result ? result.propulsiveEfficiency * 100 : 0;

  return (
    <ToolPage toolKey="propeller-performance-estimator">
      <ToolConsole>
        <FieldGroup>
          <ToolNumberField
            id="propeller-flight-speed"
            label="Flight speed"
            unit="m/s"
            value={flightSpeedMps}
            onChange={(event) => setFlightSpeedMps(event.target.value)}
          />
          <ToolNumberField
            id="propeller-rpm"
            label="Rotational speed"
            unit="RPM"
            value={rpm}
            onChange={(event) => setRpm(event.target.value)}
          />
          <ToolNumberField
            id="propeller-diameter"
            label="Propeller diameter"
            unit="m"
            value={diameterM}
            onChange={(event) => setDiameterM(event.target.value)}
          />
          <ToolNumberField
            id="propeller-thrust"
            label="Measured thrust"
            unit="N"
            value={thrustN}
            onChange={(event) => setThrustN(event.target.value)}
          />
          <ToolNumberField
            id="propeller-shaft-power"
            label="Shaft power"
            unit="W"
            value={shaftPowerW}
            onChange={(event) => setShaftPowerW(event.target.value)}
          />
          <ToolNumberField
            id="propeller-air-density"
            label="Air density"
            unit="kg/m³"
            value={airDensityKgM3}
            onChange={(event) => setAirDensityKgM3(event.target.value)}
          />
        </FieldGroup>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="Propeller result">
        {result ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Propeller operating point"
              label={`J ${format(result.advanceRatio, 3)}`}
              description="The existing disk view relates flight speed, thrust, loading, and nondimensional performance coefficients."
            >
              <PropellerVisualization result={result} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={Gauge}
                label="Advance ratio"
                value={format(result.advanceRatio, 3)}
                detail={`n = ${format(result.rotationsPerSecond, 2)} rev/s`}
              />
              <ToolMetric
                icon={Percent}
                label="Propulsive efficiency"
                value={`${format(efficiencyPercent, 1)}%`}
                detail={`${format(result.thrustPowerW / 1000, 2)} kW thrust power`}
              />
              <ToolMetric
                icon={Fan}
                label="Coefficient pair"
                value={`CT ${format(result.thrustCoefficient, 4)}`}
                detail={`CP ${format(result.powerCoefficient, 4)}`}
              />
              <ToolMetric
                icon={Weight}
                label="Disk loading"
                value={`${format(result.diskLoadingNPerM2, 1)} N/m²`}
                detail={`tip speed ${format(result.tipSpeedMps, 1)} m/s`}
              />
            </ToolMetrics>

            {result.consistencyWarning && <ToolError message={result.consistencyWarning} className="mt-0" />}
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the propeller operating-point visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
