"use client";

import { Compass, Ruler, Spline } from "lucide-react";
import { useState } from "react";

import { generateNaca4Airfoil } from "@packages/backend/tools/logic/airfoil-generator-naca";
import { Field, FieldLabel } from "@packages/ui/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@packages/ui/components/ui/input-group";
import { Separator } from "@packages/ui/components/ui/separator";
import {
  ToolConsole,
  ToolEmpty,
  ToolError,
  ToolMetric,
  ToolMetrics,
  ToolOutput,
  ToolPage,
  ToolVisual,
} from "../../components/tool-page";
import { NacaAirfoilVisualization } from "./visualization";

const DRAWING_POINT_COUNT = 201;

function generateAirfoil(code: string) {
  try {
    return { result: generateNaca4Airfoil({ code, pointCount: DRAWING_POINT_COUNT }), error: null };
  } catch (caughtError) {
    return {
      result: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to generate the airfoil.",
    };
  }
}

export default function AirfoilGeneratorNacaPage() {
  const [code, setCode] = useState("2412");
  const { result, error } = generateAirfoil(code);

  return (
    <ToolPage toolKey="airfoil-generator-naca">
      <ToolConsole>
        <Field>
          <FieldLabel htmlFor="naca-code">NACA code</FieldLabel>
          <InputGroup>
            <InputGroupInput
              id="naca-code"
              inputMode="numeric"
              value={code}
              onChange={(event) => setCode(event.target.value)}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupText>4-digit</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        </Field>

        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Maximum camber"
                value={`${(result.maximumCamber * 100).toFixed(1)}%`}
                detail="first digit"
                icon={Spline}
              />
              <ToolMetric
                label="Camber location"
                value={`${(result.maximumCamberLocation * 100).toFixed(0)}%`}
                detail="second digit"
                icon={Compass}
              />
              <ToolMetric
                label="Maximum thickness"
                value={`${(result.maximumThickness * 100).toFixed(1)}%`}
                detail="last two digits"
                icon={Ruler}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="airfoil-generator-naca result">
        {result ? (
          <ToolVisual
            title={`NACA ${result.code} geometry`}
            description="The generated section shows the upper and lower surfaces around the mean camber line."
          >
            <NacaAirfoilVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Enter a valid NACA 4-digit code to restore the section geometry.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
