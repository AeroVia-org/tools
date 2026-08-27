"use client";

import { RadioTower, SatelliteDish, Waves } from "lucide-react";
import { useState } from "react";

import { calculateFreeSpacePathLoss } from "@packages/backend/tools/logic/free-space-path-loss";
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
import Visualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);
const parseOptional = (value: string) => (value.trim() === "" ? undefined : Number.parseFloat(value));
function calculatePathLossState(values: {
  distanceKm: string;
  frequencyMHz: string;
  transmitPowerDbm: string;
  transmitAntennaGainDbi: string;
  receiveAntennaGainDbi: string;
  systemLossDb: string;
}) {
  try {
    const distanceKm = Number.parseFloat(values.distanceKm);
    const frequencyMHz = Number.parseFloat(values.frequencyMHz);
    if ([distanceKm, frequencyMHz].some(Number.isNaN)) throw new Error("Enter valid distance and frequency values.");
    return {
      result: calculateFreeSpacePathLoss({
        distanceKm,
        frequencyMHz,
        transmitPowerDbm: parseOptional(values.transmitPowerDbm),
        transmitAntennaGainDbi: parseOptional(values.transmitAntennaGainDbi),
        receiveAntennaGainDbi: parseOptional(values.receiveAntennaGainDbi),
        systemLossDb: parseOptional(values.systemLossDb),
      }),
      error: null,
    };
  } catch (caughtError) {
    return {
      result: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to calculate free-space path loss.",
    };
  }
}

export default function FreeSpacePathLossPage() {
  const [distanceKm, setDistanceKm] = useState("1");
  const [frequencyMHz, setFrequencyMHz] = useState("1000");
  const [transmitPowerDbm, setTransmitPowerDbm] = useState("30");
  const [transmitAntennaGainDbi, setTransmitAntennaGainDbi] = useState("0");
  const [receiveAntennaGainDbi, setReceiveAntennaGainDbi] = useState("0");
  const [systemLossDb, setSystemLossDb] = useState("0");
  const { result, error } = calculatePathLossState({
    distanceKm,
    frequencyMHz,
    transmitPowerDbm,
    transmitAntennaGainDbi,
    receiveAntennaGainDbi,
    systemLossDb,
  });
  const linkBudgetRows = result
    ? [
        [
          "Transmit power",
          transmitPowerDbm.trim() === "" ? "Not included" : `${format(Number(transmitPowerDbm), 2)} dBm`,
        ],
        ["Transmit antenna gain", `${format(Number(transmitAntennaGainDbi || 0), 2)} dBi`],
        ["Receive antenna gain", `${format(Number(receiveAntennaGainDbi || 0), 2)} dBi`],
        ["Free-space path loss", `-${format(result.pathLossDb, 2)} dB`],
        ["System loss", `-${format(Number(systemLossDb || 0), 2)} dB`],
      ]
    : [];

  return (
    <ToolPage toolKey="free-space-path-loss">
      <ToolConsole>
        <FieldGroup>
          <ToolNumberField
            id="distance"
            label="Path distance"
            unit="km"
            min="0.001"
            step="0.1"
            value={distanceKm}
            onChange={(event) => setDistanceKm(event.target.value)}
          />
          <ToolNumberField
            id="frequency"
            label="Frequency"
            unit="MHz"
            min="0.001"
            step="1"
            value={frequencyMHz}
            onChange={(event) => setFrequencyMHz(event.target.value)}
          />
          <ToolNumberField
            id="power"
            label="Transmit power"
            unit="dBm"
            step="1"
            value={transmitPowerDbm}
            onChange={(event) => setTransmitPowerDbm(event.target.value)}
          />
          <ToolNumberField
            id="system-loss"
            label="System loss"
            unit="dB"
            min="0"
            step="0.1"
            value={systemLossDb}
            onChange={(event) => setSystemLossDb(event.target.value)}
          />
          <ToolNumberField
            id="tx-gain"
            label="Transmit antenna gain"
            unit="dBi"
            step="0.5"
            value={transmitAntennaGainDbi}
            onChange={(event) => setTransmitAntennaGainDbi(event.target.value)}
          />
          <ToolNumberField
            id="rx-gain"
            label="Receive antenna gain"
            unit="dBi"
            step="0.5"
            value={receiveAntennaGainDbi}
            onChange={(event) => setReceiveAntennaGainDbi(event.target.value)}
          />
        </FieldGroup>
        <ToolError message={error} />
        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                icon={RadioTower}
                label="Free-space path loss"
                value={`${format(result.pathLossDb, 2)} dB`}
                detail={`${format(result.distanceKm, 3)} km at ${format(result.frequencyMHz, 2)} MHz`}
              />
              <ToolMetric
                icon={Waves}
                label="Wavelength"
                value={`${format(result.wavelengthM, 4)} m`}
                detail={`${format(result.frequencyHz / 1e9, 4)} GHz`}
              />
              <ToolMetric
                icon={SatelliteDish}
                label="Received power"
                value={
                  result.receivedPowerDbm === null ? "Add transmit power" : `${format(result.receivedPowerDbm, 2)} dBm`
                }
                detail={
                  result.receivedPowerW === null
                    ? "Needed for link power"
                    : `${result.receivedPowerW.toExponential(3)} W`
                }
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>
      <ToolOutput aria-label="free-space-path-loss result">
        {result ? (
          <div className="grid gap-6">
            <ToolVisual
              title="Free-space spreading loss"
              label={`${format(result.pathLossDb, 2)} dB`}
              description="Distance and frequency determine ideal line-of-sight spreading loss."
            >
              <Visualization result={result} />
            </ToolVisual>
            <Separator />
            <div className="grid gap-3">
              {linkBudgetRows.map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-4 text-sm">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="text-foreground text-right font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the link budget.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
