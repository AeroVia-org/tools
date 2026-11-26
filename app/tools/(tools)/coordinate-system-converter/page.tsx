"use client";

import { Globe2, MapPin, MoveRight, Ruler } from "lucide-react";
import { useState } from "react";
import { convertToolInput } from "../../components/tool-canonical-number-field";
import { useToolUnits } from "../../components/use-tool-units";

import {
  degreesToDMS,
  dmsToDegrees,
  ecefToLla,
  feetToMeters,
  formatNumber,
  kilometersToMeters,
  llaToEcef,
  llaToMgrs,
  llaToUtm,
  metersToKilometers,
  mgrsToLla,
  mgrsToUtm,
  nauticalMilesToMeters,
  utmToLla,
  utmToMgrs,
  type ECEF,
  type LLA,
  type MGRS,
  type UTM,
  type UtmHemisphere,
} from "@packages/backend/tools/logic/coordinate-system-converter";
import { Field, FieldGroup, FieldLabel } from "@packages/ui/components/ui/field";
import { InputGroup, InputGroupInput } from "@packages/ui/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@packages/ui/components/ui/select";
import { Separator } from "@packages/ui/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@packages/ui/components/ui/toggle-group";
import {
  ToolConsole,
  ToolEmpty,
  ToolError,
  ToolMetric,
  ToolMetrics,
  ToolNumberField,
  ToolOutput,
  ToolPage,
  ToolQuantityField,
  ToolVisual,
} from "../../components/tool-page";
import Visualization from "./visualization";

type LlaUnit = "m" | "ft" | "nmi" | "km";
type CoordinateFormat = "decimal" | "dms";
type ConversionMode = "lla2ecef" | "ecef2lla" | "lla2utm" | "utm2lla" | "lla2mgrs" | "utm2mgrs" | "mgrs2lla";
type DMS = { degrees: number; minutes: number; seconds: number };

const conversionModes: Array<{ value: ConversionMode; label: string }> = [
  { value: "lla2ecef", label: "LLA → ECEF" },
  { value: "ecef2lla", label: "ECEF → LLA" },
  { value: "lla2utm", label: "LLA → UTM" },
  { value: "utm2lla", label: "UTM → LLA" },
  { value: "lla2mgrs", label: "LLA → MGRS" },
  { value: "utm2mgrs", label: "UTM → MGRS" },
  { value: "mgrs2lla", label: "MGRS → LLA" },
];
const mgrsPrecisionLabels: Record<number, string> = {
  0: "100 km",
  1: "10 km",
  2: "1 km",
  3: "100 m",
  4: "10 m",
  5: "1 m",
};
const llaUnitOptions = [
  { value: "m", label: "m" },
  { value: "ft", label: "ft" },
  { value: "km", label: "km" },
  { value: "nmi", label: "nmi" },
];
const mgrsPrecisionOptions = [
  { value: "5", label: "1 m" },
  { value: "4", label: "10 m" },
  { value: "3", label: "100 m" },
  { value: "2", label: "1 km" },
  { value: "1", label: "10 km" },
  { value: "0", label: "100 km" },
] as const;
const hemisphereOptions: Array<{ value: UtmHemisphere; label: string }> = [
  { value: "N", label: "North" },
  { value: "S", label: "South" },
];
const modeUsesLlaInput = (mode: ConversionMode) => mode === "lla2ecef" || mode === "lla2utm" || mode === "lla2mgrs";

function altitudeToMeters(value: string, unit: LlaUnit) {
  const altitude = Number.parseFloat(value || "0");
  if (unit === "ft") return feetToMeters(altitude);
  if (unit === "nmi") return nauticalMilesToMeters(altitude);
  if (unit === "km") return kilometersToMeters(altitude);
  return altitude;
}

function calculateCoordinateState(values: {
  mode: ConversionMode;
  coordinateFormat: CoordinateFormat;
  latDeg: string;
  lonDeg: string;
  altInput: string;
  altUnit: LlaUnit;
  latDMS: DMS;
  lonDMS: DMS;
  x: string;
  y: string;
  z: string;
  utmZone: string;
  utmHemisphere: UtmHemisphere;
  utmEasting: string;
  utmNorthing: string;
  mgrsInput: string;
  mgrsPrecision: string;
}) {
  let resultEcef: ECEF | null = null;
  let resultLla: LLA | null = null;
  let resultUtm: UTM | null = null;
  let resultMgrs: MGRS | null = null;
  let visualizationLla: LLA | null = null;
  let visualizationEcef: ECEF | null = null;

  try {
    if (modeUsesLlaInput(values.mode)) {
      const lat =
        values.coordinateFormat === "decimal" ? Number.parseFloat(values.latDeg) : dmsToDegrees(values.latDMS);
      const lon =
        values.coordinateFormat === "decimal" ? Number.parseFloat(values.lonDeg) : dmsToDegrees(values.lonDMS);
      const alt = altitudeToMeters(values.altInput, values.altUnit);
      if (![lat, lon, alt].every(Number.isFinite))
        throw new Error("Please enter valid latitude, longitude, and altitude values.");
      const lla = { latDeg: lat, lonDeg: lon, alt };
      visualizationLla = lla;
      if (values.mode === "lla2ecef") {
        resultEcef = llaToEcef(lla);
        visualizationEcef = resultEcef;
      } else if (values.mode === "lla2utm") resultUtm = llaToUtm(lla);
      else resultMgrs = llaToMgrs(lla, Number(values.mgrsPrecision));
    } else if (values.mode === "ecef2lla") {
      const ecef = { x: Number.parseFloat(values.x), y: Number.parseFloat(values.y), z: Number.parseFloat(values.z) };
      if (![ecef.x, ecef.y, ecef.z].every(Number.isFinite)) throw new Error("Please enter valid X, Y, and Z values.");
      resultLla = ecefToLla(ecef);
      visualizationLla = resultLla;
      visualizationEcef = ecef;
    } else if (values.mode === "utm2lla" || values.mode === "utm2mgrs") {
      const utm = {
        zone: Number(values.utmZone),
        hemisphere: values.utmHemisphere,
        easting: Number.parseFloat(values.utmEasting),
        northing: Number.parseFloat(values.utmNorthing),
      };
      resultUtm = utm;
      resultLla = utmToLla(utm);
      visualizationLla = resultLla;
      if (values.mode === "utm2mgrs") resultMgrs = utmToMgrs(utm, Number(values.mgrsPrecision));
    } else {
      resultUtm = mgrsToUtm(values.mgrsInput);
      resultLla = mgrsToLla(values.mgrsInput);
      visualizationLla = resultLla;
    }
    return { resultEcef, resultLla, resultUtm, resultMgrs, visualizationLla, visualizationEcef, error: null };
  } catch (caughtError) {
    return {
      resultEcef,
      resultLla,
      resultUtm,
      resultMgrs,
      visualizationLla,
      visualizationEcef,
      error: caughtError instanceof Error ? caughtError.message : "Unable to convert the coordinates.",
    };
  }
}

export default function CoordinateSystemConverterPage() {
  const displayUnits = useToolUnits();
  const [mode, setMode] = useState<ConversionMode>("lla2ecef");
  const [coordinateFormat, setCoordinateFormat] = useState<CoordinateFormat>("decimal");
  const [latDeg, setLatDeg] = useState("22.5");
  const [lonDeg, setLonDeg] = useState("47.3");
  const [altInput, setAltInput] = useState(() =>
    String(displayUnits.value(100, "km", displayUnits.unitSystem === "imperial" ? "ft" : "km")),
  );
  const [altUnit, setAltUnit] = useState<LlaUnit>(displayUnits.unitSystem === "imperial" ? "ft" : "km");
  const [latDMS, setLatDMS] = useState<DMS>({ degrees: 22, minutes: 30, seconds: 0 });
  const [lonDMS, setLonDMS] = useState<DMS>({ degrees: 47, minutes: 18, seconds: 0 });
  const [x, setX] = useState("4060758.2");
  const [y, setY] = useState("4400601.6");
  const [z, setZ] = useState("2463925.3");
  const [utmZone, setUtmZone] = useState("38");
  const [utmHemisphere, setUtmHemisphere] = useState<UtmHemisphere>("N");
  const [utmEasting, setUtmEasting] = useState("531730.8");
  const [utmNorthing, setUtmNorthing] = useState("2487754.7");
  const [mgrsInput, setMgrsInput] = useState("31UDQ4825211954");
  const [mgrsPrecision, setMgrsPrecision] = useState("5");

  const state = calculateCoordinateState({
    mode,
    coordinateFormat,
    latDeg,
    lonDeg,
    altInput,
    altUnit,
    latDMS,
    lonDMS,
    x,
    y,
    z,
    utmZone,
    utmHemisphere,
    utmEasting,
    utmNorthing,
    mgrsInput,
    mgrsPrecision,
  });
  const modeLabel = conversionModes.find((option) => option.value === mode)?.label;

  const handleCoordinateFormatChange = (nextFormat: CoordinateFormat) => {
    if (nextFormat === coordinateFormat) return;
    if (nextFormat === "dms") {
      if (Number.isFinite(Number.parseFloat(latDeg))) setLatDMS(degreesToDMS(Number.parseFloat(latDeg)));
      if (Number.isFinite(Number.parseFloat(lonDeg))) setLonDMS(degreesToDMS(Number.parseFloat(lonDeg)));
    } else {
      setLatDeg(dmsToDegrees(latDMS).toString());
      setLonDeg(dmsToDegrees(lonDMS).toString());
    }
    setCoordinateFormat(nextFormat);
  };

  return (
    <ToolPage toolKey="coordinate-system-converter">
      <ToolConsole>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="conversion-mode">Conversion mode</FieldLabel>
            <Select items={conversionModes} value={mode} onValueChange={(value) => setMode(value as ConversionMode)}>
              <SelectTrigger id="conversion-mode" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {conversionModes.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          {modeUsesLlaInput(mode) && (
            <>
              <Field>
                <FieldLabel id="coordinate-format">Coordinate format</FieldLabel>
                <ToggleGroup
                  aria-labelledby="coordinate-format"
                  className="grid w-full grid-cols-2"
                  spacing={0}
                  variant="outline"
                  value={[coordinateFormat]}
                  onValueChange={(values) => values[0] && handleCoordinateFormatChange(values[0] as CoordinateFormat)}
                >
                  <ToggleGroupItem value="decimal">Decimal degrees</ToggleGroupItem>
                  <ToggleGroupItem value="dms">DMS</ToggleGroupItem>
                </ToggleGroup>
              </Field>
              {coordinateFormat === "decimal" ? (
                <>
                  <ToolNumberField
                    id="latitude"
                    label="Latitude"
                    unit="deg"
                    value={latDeg}
                    onChange={(event) => setLatDeg(event.target.value)}
                  />
                  <ToolNumberField
                    id="longitude"
                    label="Longitude"
                    unit="deg"
                    value={lonDeg}
                    onChange={(event) => setLonDeg(event.target.value)}
                  />
                </>
              ) : (
                <>
                  <DmsInput idPrefix="latitude" label="Latitude" value={latDMS} onChange={setLatDMS} />
                  <DmsInput idPrefix="longitude" label="Longitude" value={lonDMS} onChange={setLonDMS} />
                </>
              )}
              <ToolQuantityField
                id="altitude"
                label="Altitude"
                value={altInput}
                onChange={(event) => setAltInput(event.target.value)}
                unit={altUnit}
                units={llaUnitOptions}
                onUnitChange={(unit) => {
                  setAltInput((current) => convertToolInput(current, altUnit, unit));
                  setAltUnit(unit as LlaUnit);
                }}
              />
              {mode === "lla2mgrs" && (
                <PrecisionSelect id="mgrs-precision" value={mgrsPrecision} onChange={setMgrsPrecision} />
              )}
            </>
          )}

          {mode === "ecef2lla" && (
            <>
              <ToolNumberField
                id="ecef-x"
                label="X"
                unit="m"
                value={x}
                onChange={(event) => setX(event.target.value)}
              />
              <ToolNumberField
                id="ecef-y"
                label="Y"
                unit="m"
                value={y}
                onChange={(event) => setY(event.target.value)}
              />
              <ToolNumberField
                id="ecef-z"
                label="Z"
                unit="m"
                value={z}
                onChange={(event) => setZ(event.target.value)}
              />
            </>
          )}

          {(mode === "utm2lla" || mode === "utm2mgrs") && (
            <>
              <ToolNumberField
                id="utm-zone"
                label="UTM zone"
                min="1"
                max="60"
                step="1"
                value={utmZone}
                onChange={(event) => setUtmZone(event.target.value)}
              />
              <Field>
                <FieldLabel htmlFor="utm-hemisphere">Hemisphere</FieldLabel>
                <Select
                  items={hemisphereOptions}
                  value={utmHemisphere}
                  onValueChange={(value) => setUtmHemisphere(value as UtmHemisphere)}
                >
                  <SelectTrigger id="utm-hemisphere" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {hemisphereOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <ToolNumberField
                id="utm-easting"
                label="Easting"
                unit="m"
                value={utmEasting}
                onChange={(event) => setUtmEasting(event.target.value)}
              />
              <ToolNumberField
                id="utm-northing"
                label="Northing"
                unit="m"
                value={utmNorthing}
                onChange={(event) => setUtmNorthing(event.target.value)}
              />
              {mode === "utm2mgrs" && (
                <PrecisionSelect id="utm-mgrs-precision" value={mgrsPrecision} onChange={setMgrsPrecision} />
              )}
            </>
          )}

          {mode === "mgrs2lla" && (
            <Field>
              <FieldLabel htmlFor="mgrs-input">MGRS reference</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="mgrs-input"
                  value={mgrsInput}
                  onChange={(event) => setMgrsInput(event.target.value)}
                  className="font-mono"
                />
              </InputGroup>
            </Field>
          )}
        </FieldGroup>
        <ToolError message={state.error} />
      </ToolConsole>

      <ToolOutput aria-label="coordinate-system-converter result">
        {!state.error ? (
          <div className="grid gap-6">
            <ToolVisual
              title="Coordinate geometry"
              label={modeLabel}
              description="The globe preserves the existing geodetic and Earth-centered coordinate relationship."
            >
              <Visualization llaData={state.visualizationLla} ecefData={state.visualizationEcef} />
            </ToolVisual>
            <Separator />
            <ResultContent
              mode={mode}
              ecef={state.resultEcef}
              lla={state.resultLla}
              utm={state.resultUtm}
              mgrs={state.resultMgrs}
            />
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the coordinate conversion.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}

function PrecisionSelect({ id, value, onChange }: { id: string; value: string; onChange: (value: string) => void }) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>MGRS precision</FieldLabel>
      <Select
        items={mgrsPrecisionOptions}
        value={value}
        onValueChange={(nextValue) => nextValue !== null && onChange(nextValue)}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {mgrsPrecisionOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  );
}

function DmsInput({
  idPrefix,
  label,
  value,
  onChange,
}: {
  idPrefix: string;
  label: string;
  value: DMS;
  onChange: (value: DMS | ((previous: DMS) => DMS)) => void;
}) {
  return (
    <Field>
      <FieldLabel>{label} (DMS)</FieldLabel>
      <div className="grid grid-cols-3 gap-2">
        <ToolNumberField
          id={`${idPrefix}-degrees`}
          label="Degrees"
          value={String(value.degrees)}
          onChange={(event) =>
            onChange((previous) => ({ ...previous, degrees: Number.parseFloat(event.target.value) || 0 }))
          }
        />
        <ToolNumberField
          id={`${idPrefix}-minutes`}
          label="Minutes"
          value={String(value.minutes)}
          onChange={(event) =>
            onChange((previous) => ({ ...previous, minutes: Number.parseFloat(event.target.value) || 0 }))
          }
        />
        <ToolNumberField
          id={`${idPrefix}-seconds`}
          label="Seconds"
          value={String(value.seconds)}
          onChange={(event) =>
            onChange((previous) => ({ ...previous, seconds: Number.parseFloat(event.target.value) || 0 }))
          }
        />
      </div>
    </Field>
  );
}

function ResultContent({
  mode,
  ecef,
  lla,
  utm,
  mgrs,
}: {
  mode: ConversionMode;
  ecef: ECEF | null;
  lla: LLA | null;
  utm: UTM | null;
  mgrs: MGRS | null;
}) {
  if (mode === "lla2ecef" && ecef) return <EcefResult ecef={ecef} />;
  if (mode === "lla2utm" && utm) return <UtmResult utm={utm} />;
  if ((mode === "lla2mgrs" || mode === "utm2mgrs") && mgrs) return <MgrsResult mgrs={mgrs} />;
  if (mode === "mgrs2lla" && lla)
    return (
      <div className="grid gap-5">
        {utm && <UtmResult utm={utm} />}
        <LlaResult lla={lla} />
      </div>
    );
  if (lla) return <LlaResult lla={lla} />;
  return <ToolEmpty>Enter source coordinates to see converted values.</ToolEmpty>;
}

function EcefResult({ ecef }: { ecef: ECEF }) {
  return (
    <ToolMetrics>
      <ToolMetric icon={Globe2} label="X" value={`${formatNumber(ecef.x, 8)} m`} />
      <ToolMetric icon={Globe2} label="Y" value={`${formatNumber(ecef.y, 8)} m`} />
      <ToolMetric icon={Globe2} label="Z" value={`${formatNumber(ecef.z, 8)} m`} />
    </ToolMetrics>
  );
}
function UtmResult({ utm }: { utm: UTM }) {
  return (
    <ToolMetrics>
      <ToolMetric icon={MapPin} label="Zone" value={`${utm.zone}${utm.band ?? ""} ${utm.hemisphere}`} />
      <ToolMetric icon={MoveRight} label="Easting" value={`${formatNumber(utm.easting, 8)} m`} />
      <ToolMetric icon={MoveRight} label="Northing" value={`${formatNumber(utm.northing, 8)} m`} />
    </ToolMetrics>
  );
}
function MgrsResult({ mgrs }: { mgrs: MGRS }) {
  return (
    <ToolMetrics>
      <ToolMetric
        icon={MapPin}
        label="MGRS"
        value={<span className="font-mono">{mgrs.mgrs}</span>}
        detail={`Precision: ${mgrsPrecisionLabels[mgrs.precision]}`}
      />
    </ToolMetrics>
  );
}
function LlaResult({ lla }: { lla: LLA }) {
  const displayUnits = useToolUnits();
  const latitude = degreesToDMS(lla.latDeg);
  const longitude = degreesToDMS(lla.lonDeg);
  return (
    <ToolMetrics>
      <ToolMetric
        icon={MapPin}
        label="Latitude"
        value={`${formatNumber(lla.latDeg, 8)} deg`}
        detail={`${latitude.degrees} deg ${latitude.minutes}' ${formatNumber(latitude.seconds, 2)}"`}
      />
      <ToolMetric
        icon={MapPin}
        label="Longitude"
        value={`${formatNumber(lla.lonDeg, 8)} deg`}
        detail={`${longitude.degrees} deg ${longitude.minutes}' ${formatNumber(longitude.seconds, 2)}"`}
      />
      <ToolMetric
        icon={Ruler}
        label="Altitude"
        value={`${displayUnits.format(lla.alt, "m", 6)}`}
        detail={`${displayUnits.format(metersToKilometers(lla.alt), "km", 6)}`}
      />
    </ToolMetrics>
  );
}
