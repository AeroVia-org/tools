"use client";

import { ChartNoAxesCombined, Database, RadioTower, SatelliteDish } from "lucide-react";
import { useState } from "react";

import { calculateRfLinkBudget } from "@packages/backend/tools/logic/rf-link-budget";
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
import { RfLinkBudgetVisualization } from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

function calculateLinkState(values: Record<string, string>) {
  try {
    const parsed = {
      distanceKm: Number.parseFloat(values.distanceKm),
      frequencyMHz: Number.parseFloat(values.frequencyMHz),
      transmitPowerDbm: Number.parseFloat(values.transmitPowerDbm),
      transmitAntennaGainDbi: Number.parseFloat(values.transmitGainDbi),
      receiveAntennaGainDbi: Number.parseFloat(values.receiveGainDbi),
      systemLossDb: Number.parseFloat(values.systemLossDb),
      bandwidthHz: Number.parseFloat(values.bandwidthHz),
      systemNoiseTemperatureK: Number.parseFloat(values.noiseTemperatureK),
      receiverNoiseFigureDb: Number.parseFloat(values.noiseFigureDb),
      requiredCnDb: Number.parseFloat(values.requiredCnDb),
    };
    if (Object.values(parsed).some(Number.isNaN)) throw new Error("Enter valid numeric values for every link field.");
    return { result: calculateRfLinkBudget(parsed), error: null };
  } catch (error) {
    return {
      result: null,
      error: error instanceof Error ? error.message : "Unable to calculate the RF link budget.",
    };
  }
}

export default function RfLinkBudgetPage() {
  const [distanceKm, setDistanceKm] = useState("1000");
  const [frequencyMHz, setFrequencyMHz] = useState("2200");
  const [transmitPowerDbm, setTransmitPowerDbm] = useState("37");
  const [transmitGainDbi, setTransmitGainDbi] = useState("12");
  const [receiveGainDbi, setReceiveGainDbi] = useState("28");
  const [systemLossDb, setSystemLossDb] = useState("2");
  const [bandwidthHz, setBandwidthHz] = useState("1000000");
  const [noiseTemperatureK, setNoiseTemperatureK] = useState("290");
  const [noiseFigureDb, setNoiseFigureDb] = useState("2");
  const [requiredCnDb, setRequiredCnDb] = useState("10");
  const { result, error } = calculateLinkState({
    distanceKm,
    frequencyMHz,
    transmitPowerDbm,
    transmitGainDbi,
    receiveGainDbi,
    systemLossDb,
    bandwidthHz,
    noiseTemperatureK,
    noiseFigureDb,
    requiredCnDb,
  });

  return (
    <ToolPage toolKey="rf-link-budget">
      <ToolConsole>
        <FieldGroup>
          <ToolNumberField
            id="rf-distance"
            label="Distance"
            unit="km"
            value={distanceKm}
            onChange={(event) => setDistanceKm(event.target.value)}
          />
          <ToolNumberField
            id="rf-frequency"
            label="Frequency"
            unit="MHz"
            value={frequencyMHz}
            onChange={(event) => setFrequencyMHz(event.target.value)}
          />
          <ToolNumberField
            id="rf-transmit-power"
            label="Transmit power"
            unit="dBm"
            value={transmitPowerDbm}
            onChange={(event) => setTransmitPowerDbm(event.target.value)}
          />
          <ToolNumberField
            id="rf-transmit-gain"
            label="Transmit gain"
            unit="dBi"
            value={transmitGainDbi}
            onChange={(event) => setTransmitGainDbi(event.target.value)}
          />
          <ToolNumberField
            id="rf-receive-gain"
            label="Receive gain"
            unit="dBi"
            value={receiveGainDbi}
            onChange={(event) => setReceiveGainDbi(event.target.value)}
          />
          <ToolNumberField
            id="rf-system-loss"
            label="System losses"
            unit="dB"
            value={systemLossDb}
            onChange={(event) => setSystemLossDb(event.target.value)}
          />
          <ToolNumberField
            id="rf-bandwidth"
            label="Noise bandwidth"
            unit="Hz"
            value={bandwidthHz}
            onChange={(event) => setBandwidthHz(event.target.value)}
          />
          <ToolNumberField
            id="rf-noise-temperature"
            label="Noise temperature"
            unit="K"
            value={noiseTemperatureK}
            onChange={(event) => setNoiseTemperatureK(event.target.value)}
          />
          <ToolNumberField
            id="rf-noise-figure"
            label="Receiver noise figure"
            unit="dB"
            value={noiseFigureDb}
            onChange={(event) => setNoiseFigureDb(event.target.value)}
          />
          <ToolNumberField
            id="rf-required-cn"
            label="Required C/N"
            unit="dB"
            value={requiredCnDb}
            onChange={(event) => setRequiredCnDb(event.target.value)}
          />
        </FieldGroup>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="RF link budget result">
        {result ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Signal power through the link"
              label={`${format(result.linkMarginDb, 2)} dB margin`}
              description="The existing link view follows power from the transmitter through antenna gains and path losses to the receiver."
            >
              <RfLinkBudgetVisualization result={result} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={RadioTower}
                label="Received power"
                value={`${format(result.receivedPowerDbm)} dBm`}
                detail={`FSPL ${format(result.freeSpacePathLossDb)} dB`}
              />
              <ToolMetric
                icon={ChartNoAxesCombined}
                label="Carrier-to-noise"
                value={`${format(result.carrierToNoiseDb)} dB`}
                detail={`Margin ${format(result.linkMarginDb)} dB`}
              />
              <ToolMetric
                icon={SatelliteDish}
                label="EIRP"
                value={`${format(result.eirpDbm)} dBm`}
                detail={`Wavelength ${format(result.wavelengthM, 4)} m`}
              />
              <ToolMetric
                icon={Database}
                label="Shannon capacity"
                value={`${format(result.shannonCapacityBps / 1_000_000)} Mbps`}
                detail={`Noise ${format(result.noisePowerDbm)} dBm`}
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the link inputs to restore the RF power-flow visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
