"use client";

import { Activity, RotateCw, Ruler, Settings2 } from "lucide-react";
import { useState } from "react";

import { calculateCircularShaftTorsion, type TorsionSectionType } from "@packages/backend/tools/logic/torsion";
import { Field, FieldGroup, FieldLabel } from "@packages/ui/components/ui/field";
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
  ToolVisual,
} from "../../components/tool-page";
import Visualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

function calculateTorsionState(values: {
  sectionType: TorsionSectionType;
  torqueNm: string;
  lengthM: string;
  shearModulusGpa: string;
  outerDiameterM: string;
  innerDiameterM: string;
}) {
  try {
    const torque = Number.parseFloat(values.torqueNm);
    const length = Number.parseFloat(values.lengthM);
    const shearModulus = Number.parseFloat(values.shearModulusGpa);
    const outerDiameter = Number.parseFloat(values.outerDiameterM);
    const innerDiameter = Number.parseFloat(values.innerDiameterM);
    if ([torque, length, shearModulus, outerDiameter].some(Number.isNaN)) throw new Error("Enter valid shaft inputs.");
    return {
      result: calculateCircularShaftTorsion(
        values.sectionType === "solid-circular"
          ? {
              sectionType: values.sectionType,
              torqueNm: torque,
              lengthM: length,
              shearModulusGpa: shearModulus,
              outerDiameterM: outerDiameter,
            }
          : {
              sectionType: values.sectionType,
              torqueNm: torque,
              lengthM: length,
              shearModulusGpa: shearModulus,
              outerDiameterM: outerDiameter,
              innerDiameterM: innerDiameter,
            },
      ),
      error: null,
    };
  } catch (error) {
    return { result: null, error: error instanceof Error ? error.message : "Unable to calculate shaft torsion." };
  }
}

export default function TorsionCalculatorPage() {
  const [sectionType, setSectionType] = useState<TorsionSectionType>("solid-circular");
  const [torqueNm, setTorqueNm] = useState("500");
  const [lengthM, setLengthM] = useState("1.2");
  const [shearModulusGpa, setShearModulusGpa] = useState("79");
  const [outerDiameterM, setOuterDiameterM] = useState("0.05");
  const [innerDiameterM, setInnerDiameterM] = useState("0.03");
  const { result, error } = calculateTorsionState({
    sectionType,
    torqueNm,
    lengthM,
    shearModulusGpa,
    outerDiameterM,
    innerDiameterM,
  });

  return (
    <ToolPage toolKey="torsion">
      <ToolConsole>
        <FieldGroup>
          <Field>
            <FieldLabel id="torsion-section">Shaft section</FieldLabel>
            <ToggleGroup
              aria-labelledby="torsion-section"
              className="grid w-full grid-cols-2"
              spacing={0}
              variant="outline"
              value={[sectionType]}
              onValueChange={(values) => values[0] && setSectionType(values[0] as TorsionSectionType)}
            >
              <ToggleGroupItem value="solid-circular">Solid</ToggleGroupItem>
              <ToggleGroupItem value="hollow-circular">Hollow</ToggleGroupItem>
            </ToggleGroup>
          </Field>
          <ToolNumberField
            id="torsion-torque"
            label="Applied torque"
            unit="N·m"
            min="0.001"
            step="10"
            value={torqueNm}
            onChange={(event) => setTorqueNm(event.target.value)}
          />
          <ToolNumberField
            id="torsion-length"
            label="Shaft length"
            unit="m"
            min="0.001"
            step="0.1"
            value={lengthM}
            onChange={(event) => setLengthM(event.target.value)}
          />
          <ToolNumberField
            id="torsion-shear-modulus"
            label="Shear modulus"
            unit="GPa"
            min="0.001"
            step="1"
            value={shearModulusGpa}
            onChange={(event) => setShearModulusGpa(event.target.value)}
          />
          <ToolNumberField
            id="torsion-outer-diameter"
            label="Outer diameter"
            unit="m"
            min="0.001"
            step="0.005"
            value={outerDiameterM}
            onChange={(event) => setOuterDiameterM(event.target.value)}
          />
          {sectionType === "hollow-circular" && (
            <ToolNumberField
              id="torsion-inner-diameter"
              label="Inner diameter"
              unit="m"
              min="0.001"
              step="0.005"
              value={innerDiameterM}
              onChange={(event) => setInnerDiameterM(event.target.value)}
            />
          )}
        </FieldGroup>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="Torsion result">
        {result ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Circular shaft torsion"
              label={`${format(result.angleOfTwistDeg, 4)}° twist`}
              description="The existing interactive shaft and stress chart show applied torque, elastic twist, and the linear shear-stress rise toward the outer fiber."
            >
              <Visualization result={result} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={Activity}
                label="Maximum shear stress"
                value={`${format(result.maxShearStressMpa, 3)} MPa`}
                detail="At the outside radius"
              />
              <ToolMetric
                icon={RotateCw}
                label="Angle of twist"
                value={`${format(result.angleOfTwistDeg, 4)}°`}
                detail={`${format(result.angleOfTwistRad, 5)} rad`}
              />
              <ToolMetric
                icon={Settings2}
                label="Torsional stiffness"
                value={`${format(result.torsionalStiffnessNmPerRad, 1)} N·m/rad`}
                detail={`J = ${format(result.polarMomentM4 * 1e8, 3)} × 10⁻⁸ m⁴`}
              />
              <ToolMetric
                icon={Ruler}
                label="Outer diameter"
                value={`${format(result.outerDiameterM * 1000, 1)} mm`}
                detail={
                  result.sectionType === "hollow-circular"
                    ? `${format(result.innerDiameterM * 1000, 1)} mm inner diameter`
                    : "Solid shaft"
                }
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the torsion visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
