"use client";

import { ToolCanonicalNumberField } from "../../components/tool-canonical-number-field";
import { useToolUnits } from "../../components/use-tool-units";

import { Activity, BadgeDollarSign, Boxes, Ruler } from "lucide-react";
import { useState } from "react";

import {
  calculateMaterialIndexExplorer,
  MATERIAL_INDEX_LIBRARY,
  type MaterialCandidate,
  type MaterialIndexObjective,
} from "@packages/backend/tools/logic/material-index-explorer";
import { Field, FieldGroup, FieldLabel } from "@packages/ui/components/ui/field";
import { Input } from "@packages/ui/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@packages/ui/components/ui/select";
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
import MaterialIndexVisualization from "./visualization";

const objectives: Array<{ value: MaterialIndexObjective; label: string }> = [
  { value: "tension-stiffness", label: "Tension stiffness" },
  { value: "beam-stiffness", label: "Beam stiffness" },
  { value: "plate-stiffness", label: "Plate stiffness" },
  { value: "tension-strength", label: "Tension strength" },
  { value: "beam-strength", label: "Beam strength" },
];
const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);
function calculateMaterialState(values: {
  objective: MaterialIndexObjective;
  lengthM: string;
  axialLoadN: string;
  axialStiffnessKnMm: string;
  customName: string;
  customDensity: string;
  customModulus: string;
  customYield: string;
  customCost: string;
}) {
  try {
    const customMaterial: MaterialCandidate = {
      name: values.customName,
      densityKgM3: Number.parseFloat(values.customDensity),
      elasticModulusGpa: Number.parseFloat(values.customModulus),
      yieldStrengthMpa: Number.parseFloat(values.customYield),
      costUsdPerKg: Number.parseFloat(values.customCost),
    };
    const lengthM = Number.parseFloat(values.lengthM);
    const axialLoadN = Number.parseFloat(values.axialLoadN);
    const axialStiffnessNPerM = Number.parseFloat(values.axialStiffnessKnMm) * 1_000_000;
    if (
      [
        lengthM,
        axialLoadN,
        axialStiffnessNPerM,
        customMaterial.densityKgM3,
        customMaterial.elasticModulusGpa,
        customMaterial.yieldStrengthMpa,
        customMaterial.costUsdPerKg,
      ].some((value) => value === undefined || Number.isNaN(value))
    )
      throw new Error("Enter valid numeric material and load values.");
    return {
      result: calculateMaterialIndexExplorer({
        objective: values.objective,
        materials: [...MATERIAL_INDEX_LIBRARY, customMaterial],
        lengthM,
        axialLoadN,
        axialStiffnessNPerM,
      }),
      error: null,
    };
  } catch (caughtError) {
    return { result: null, error: caughtError instanceof Error ? caughtError.message : "Unable to compare materials." };
  }
}

export default function MaterialIndexExplorerPage() {
  const displayUnits = useToolUnits();
  const [objective, setObjective] = useState<MaterialIndexObjective>("tension-stiffness");
  const [lengthM, setLengthM] = useState("1");
  const [axialLoadN, setAxialLoadN] = useState("10000");
  const [axialStiffnessKnMm, setAxialStiffnessKnMm] = useState("20");
  const [customName, setCustomName] = useState("Custom material");
  const [customDensity, setCustomDensity] = useState("2700");
  const [customModulus, setCustomModulus] = useState("75");
  const [customYield, setCustomYield] = useState("350");
  const [customCost, setCustomCost] = useState("8");
  const { result, error } = calculateMaterialState({
    objective,
    lengthM,
    axialLoadN,
    axialStiffnessKnMm,
    customName,
    customDensity,
    customModulus,
    customYield,
    customCost,
  });
  const best = result?.rankedMaterials[0];
  return (
    <ToolPage toolKey="material-index-explorer">
      <ToolConsole>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="material-index-objective">Sizing objective</FieldLabel>
            <Select
              items={objectives}
              value={objective}
              onValueChange={(value) => setObjective(value as MaterialIndexObjective)}
            >
              <SelectTrigger id="material-index-objective" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {objectives.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <ToolCanonicalNumberField
            id="length"
            label="Tie length"
            canonicalUnit="m"
            value={lengthM}
            onValueChange={setLengthM}
          />
          <ToolCanonicalNumberField
            id="load"
            label="Axial load"
            canonicalUnit="N"
            value={axialLoadN}
            onValueChange={setAxialLoadN}
          />
          <ToolCanonicalNumberField
            id="stiffness"
            label="Target axial stiffness"
            canonicalUnit="kN/mm"
            value={axialStiffnessKnMm}
            onValueChange={setAxialStiffnessKnMm}
          />
        </FieldGroup>
        <Separator className="my-6" />
        <section>
          <h2 className="text-foreground mb-4 text-base font-semibold">Custom material</h2>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="custom-material-name">Name</FieldLabel>
              <Input
                id="custom-material-name"
                value={customName}
                onChange={(event) => setCustomName(event.target.value)}
              />
            </Field>
            <ToolCanonicalNumberField
              id="custom-density"
              label="Density"
              canonicalUnit="kg/m³"
              value={customDensity}
              onValueChange={setCustomDensity}
            />
            <ToolCanonicalNumberField
              id="custom-modulus"
              label="Elastic modulus"
              canonicalUnit="GPa"
              value={customModulus}
              onValueChange={setCustomModulus}
            />
            <ToolCanonicalNumberField
              id="custom-yield"
              label="Yield strength"
              canonicalUnit="MPa"
              value={customYield}
              onValueChange={setCustomYield}
            />
            <ToolNumberField
              id="custom-cost"
              label="Cost"
              unit="$/kg"
              value={customCost}
              onChange={(event) => setCustomCost(event.target.value)}
            />
          </FieldGroup>
        </section>
        <ToolError message={error} />
        {result && best && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric icon={Activity} label="Best index" value={best.name} detail={result.objectiveLabel} />
              <ToolMetric
                icon={Ruler}
                label="Specific stiffness"
                value={`${format(best.specificStiffnessMNmPerKg, 1)} MN m/kg`}
                detail={`${format(best.specificStrengthKNmPerKg, 1)} kN m/kg specific strength`}
              />
              <ToolMetric
                icon={Boxes}
                label="Tie mass"
                value={displayUnits.format(best.governingTieMassKg * 1000, "g", 1)}
                detail={`${best.governingMode}-limited`}
              />
              <ToolMetric
                icon={BadgeDollarSign}
                label="Cost-adjusted index"
                value={best.costAdjustedIndex === null ? "n/a" : format(best.costAdjustedIndex, 2)}
                detail={best.costUsdPerKg === undefined ? "No cost entered" : `${format(best.costUsdPerKg, 2)} $/kg`}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>
      <ToolOutput aria-label="material-index-explorer result">
        {result && best ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Material performance ranking"
              label={result.objectiveLabel}
              description="The existing visualization compares normalized material performance for the selected sizing objective."
            >
              <MaterialIndexVisualization result={result} />
            </ToolVisual>
            <Separator />
            <div className="min-w-0">
              <h3 className="text-foreground text-base font-semibold">Material ranking</h3>
              <div className="mt-4 max-w-full overflow-x-auto">
                <table className="w-full min-w-[720px] text-sm">
                  <thead className="text-muted-foreground border-border border-b text-left">
                    <tr>
                      <th className="py-2 pr-4 font-medium">Material</th>
                      <th className="py-2 pr-4 text-right font-medium">Index</th>
                      <th className="py-2 pr-4 text-right font-medium">Relative mass</th>
                      <th className="py-2 pr-4 text-right font-medium">E/rho</th>
                      <th className="py-2 pr-4 text-right font-medium">Tie mass</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.rankedMaterials.map((material) => (
                      <tr key={material.name} className="border-border/70 border-b last:border-0">
                        <td className="text-foreground py-3 pr-4 font-medium">{material.name}</td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums">
                          {format(material.normalizedPerformance, 3)}
                        </td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums">
                          {format(material.relativeMassForObjective, 2)}x
                        </td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums">
                          {format(material.specificStiffnessMNmPerKg, 1)}
                        </td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums">
                          {displayUnits.format(material.governingTieMassKg * 1000, "g", 1)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the material ranking.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
