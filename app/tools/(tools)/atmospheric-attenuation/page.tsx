"use client";

import { CloudRain, Cloudy, Radio, Route, Settings2 } from "lucide-react";
import { useState } from "react";

import { calculateAtmosphericAttenuation } from "@packages/backend/tools/logic/atmospheric-attenuation";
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
import { AtmosphericAttenuationVisualization } from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

function calculateAttenuationState(values: {
  pathLengthKm: string;
  elevationAngleDeg: string;
  oxygen: string;
  waterVapor: string;
  rain: string;
  cloudFog: string;
  miscLoss: string;
}) {
  try {
    const parsed = {
      pathLengthKm: Number.parseFloat(values.pathLengthKm),
      elevationAngleDeg: Number.parseFloat(values.elevationAngleDeg),
      oxygenSpecificAttenuationDbPerKm: Number.parseFloat(values.oxygen),
      waterVaporSpecificAttenuationDbPerKm: Number.parseFloat(values.waterVapor),
      rainSpecificAttenuationDbPerKm: Number.parseFloat(values.rain),
      cloudFogSpecificAttenuationDbPerKm: Number.parseFloat(values.cloudFog),
      miscellaneousLossDb: Number.parseFloat(values.miscLoss),
    };
    if (Object.values(parsed).some(Number.isNaN)) {
      throw new Error("Please enter valid numeric attenuation values.");
    }
    return { result: calculateAtmosphericAttenuation(parsed), error: null };
  } catch (caughtError) {
    return {
      result: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to calculate atmospheric attenuation.",
    };
  }
}

export default function AtmosphericAttenuationPage() {
  const [pathLengthKm, setPathLengthKm] = useState("5");
  const [elevationAngleDeg, setElevationAngleDeg] = useState("30");
  const [oxygen, setOxygen] = useState("0.01");
  const [waterVapor, setWaterVapor] = useState("0.02");
  const [rain, setRain] = useState("0.15");
  const [cloudFog, setCloudFog] = useState("0.03");
  const [miscLoss, setMiscLoss] = useState("0.5");

  const { result, error } = calculateAttenuationState({
    pathLengthKm,
    elevationAngleDeg,
    oxygen,
    waterVapor,
    rain,
    cloudFog,
    miscLoss,
  });

  return (
    <ToolPage toolKey="atmospheric-attenuation">
      <ToolConsole>
        <FieldGroup>
          <ToolNumberField
            id="path"
            label="Atmospheric path"
            unit="km"
            value={pathLengthKm}
            onChange={(event) => setPathLengthKm(event.target.value)}
          />
          <ToolNumberField
            id="elevation"
            label="Elevation angle"
            unit="deg"
            value={elevationAngleDeg}
            onChange={(event) => setElevationAngleDeg(event.target.value)}
          />
          <ToolNumberField
            id="oxygen"
            label="Oxygen specific attenuation"
            unit="dB/km"
            value={oxygen}
            onChange={(event) => setOxygen(event.target.value)}
          />
          <ToolNumberField
            id="water-vapor"
            label="Water vapor specific attenuation"
            unit="dB/km"
            value={waterVapor}
            onChange={(event) => setWaterVapor(event.target.value)}
          />
          <ToolNumberField
            id="rain"
            label="Rain specific attenuation"
            unit="dB/km"
            value={rain}
            onChange={(event) => setRain(event.target.value)}
          />
          <ToolNumberField
            id="cloud-fog"
            label="Cloud/fog specific attenuation"
            unit="dB/km"
            value={cloudFog}
            onChange={(event) => setCloudFog(event.target.value)}
          />
          <ToolNumberField
            id="misc-loss"
            label="Miscellaneous losses"
            unit="dB"
            value={miscLoss}
            onChange={(event) => setMiscLoss(event.target.value)}
          />
        </FieldGroup>

        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Total attenuation"
                value={`${format(result.totalAttenuationDb)} dB`}
                detail={`${format(result.powerTransmissionPercent, 2)}% power transmitted`}
                icon={Radio}
              />
              <ToolMetric
                label="Effective path"
                value={`${format(result.effectivePathLengthKm)} km`}
                detail={`slant factor ${format(result.slantFactor, 2)}`}
                icon={Route}
              />
              <ToolMetric
                label="Gaseous loss"
                value={`${format(result.gaseousLossDb)} dB`}
                detail={`O₂ ${format(result.oxygenLossDb)} + H₂O ${format(result.waterVaporLossDb)}`}
                icon={Cloudy}
              />
              <ToolMetric
                label="Weather loss"
                value={`${format(result.precipitationLossDb)} dB`}
                detail={`rain ${format(result.rainLossDb)} + cloud ${format(result.cloudFogLossDb)}`}
                icon={CloudRain}
              />
              <ToolMetric
                label="Miscellaneous"
                value={`${format(result.miscellaneousLossDb)} dB`}
                detail="fixed extra loss"
                icon={Settings2}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="atmospheric-attenuation result">
        {result ? (
          <ToolVisual
            title="Slant path loss budget"
            label={`${format(result.totalAttenuationDb)} dB total`}
            description="Low elevation stretches the absorbing RF path; the chart separates each contribution to total loss."
          >
            <AtmosphericAttenuationVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the loss budget.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
