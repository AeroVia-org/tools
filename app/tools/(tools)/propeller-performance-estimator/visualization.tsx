"use client";

import type { PropellerPerformanceResult } from "@packages/backend/tools/logic/propeller-performance-estimator";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

interface PropellerVisualizationProps {
  result: PropellerPerformanceResult;
}

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

function polarPoint(cx: number, cy: number, radius: number, angleDeg: number) {
  const angle = (angleDeg * Math.PI) / 180;
  return {
    x: cx + Math.cos(angle) * radius,
    y: cy + Math.sin(angle) * radius,
  };
}

function bladePath(cx: number, cy: number, rootRadius: number, tipRadius: number, angleDeg: number) {
  const rootA = polarPoint(cx, cy, rootRadius, angleDeg - 8);
  const rootB = polarPoint(cx, cy, rootRadius, angleDeg + 8);
  const tipA = polarPoint(cx, cy, tipRadius, angleDeg - 17);
  const tipB = polarPoint(cx, cy, tipRadius, angleDeg + 10);

  return `M ${rootA.x.toFixed(1)} ${rootA.y.toFixed(1)} C ${tipA.x.toFixed(1)} ${tipA.y.toFixed(1)}, ${tipB.x.toFixed(
    1,
  )} ${tipB.y.toFixed(1)}, ${rootB.x.toFixed(1)} ${rootB.y.toFixed(1)} Z`;
}

export default function PropellerVisualization({ result }: PropellerVisualizationProps) {
  const tipMachSeaLevel = result.tipSpeedMps / 340.294;
  const characteristicSpeed = result.rotationsPerSecond * result.diameterM;

  return (
    <div className="min-w-0">
      <svg
        aria-label="Propeller disk loading and nondimensional operating point"
        className="block aspect-[1.35] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 720 532"
      >
        <defs>
          <radialGradient id="propeller-disk-gradient" cx="50%" cy="50%" r="58%">
            <stop offset="0%" stopColor="var(--chart-3)" stopOpacity="0.22" />
            <stop offset="74%" stopColor="var(--chart-1)" stopOpacity="0.1" />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0.36" />
          </radialGradient>
          <ToolArrowMarker id="propeller-flow-arrow" fill="var(--chart-2)" />
          <ToolArrowMarker id="propeller-thrust-arrow" size="heavy" fill="var(--chart-1)" />
          <ToolArrowMarker id="propeller-dimension-arrow" size="compact" fill="var(--muted-foreground)" />
        </defs>

        <g aria-label="incoming flow">
          <text x="54" y="102" className="fill-muted-foreground text-[16px]">
            flight speed
          </text>
          <text x="54" y="128" className="fill-foreground text-[20px] font-semibold">
            {format(result.flightSpeedMps, 1)} m/s
          </text>
          {[0, 1, 2].map((index) => (
            <ToolArrowLine
              key={index}
              fromX={58}
              fromY={168 + index * 46}
              toX={168}
              toY={168 + index * 46}
              markerId="propeller-flow-arrow"
              stroke="var(--chart-2)"
              strokeWidth="4"
            />
          ))}
        </g>

        <g aria-label="propeller disk">
          <circle
            cx="300"
            cy="214"
            r="128"
            fill="url(#propeller-disk-gradient)"
            stroke="var(--border)"
            strokeWidth="2"
          />
          <circle cx="300" cy="214" r="92" fill="none" stroke="var(--border)" strokeDasharray="8 10" strokeWidth="2" />
          {[0, 90, 180, 270].map((angle) => (
            <path key={angle} d={bladePath(300, 214, 20, 120, angle)} fill="var(--chart-1)" opacity="0.68" />
          ))}
          <circle cx="300" cy="214" r="23" className="fill-background stroke-foreground" strokeWidth="4" />
          <circle cx="300" cy="214" r="5" className="fill-foreground" />
          <path
            d="M 218 100 A 132 132 0 0 1 416 148"
            fill="none"
            markerEnd="url(#propeller-thrust-arrow)"
            stroke="var(--chart-1)"
            strokeLinecap="butt"
            strokeWidth="4"
          />
          <ToolArrowLine
            fromX={456}
            fromY={214}
            toX={564}
            toY={214}
            markerId="propeller-thrust-arrow"
            size="heavy"
            stroke="var(--chart-1)"
            strokeWidth="5"
          />
          <text x="468" y="186" className="fill-muted-foreground text-[16px]">
            thrust
          </text>
          <text x="468" y="208" className="fill-foreground text-[19px] font-semibold">
            {format(result.thrustN, 0)} N
          </text>
          <ToolArrowLine
            fromX={610}
            fromY={88}
            toX={610}
            toY={340}
            markerId="propeller-dimension-arrow"
            startMarkerId="propeller-dimension-arrow"
            size="compact"
            stroke="var(--muted-foreground)"
            strokeWidth="2"
          />
          <text x="626" y="222" className="fill-muted-foreground text-[16px]">
            D {format(result.diameterM, 2)} m
          </text>
        </g>

        <g aria-label="summary readouts">
          <text x="54" y="394" className="fill-muted-foreground text-[15px]">
            disk loading
          </text>
          <text x="54" y="426" className="fill-foreground text-[28px] font-semibold">
            {format(result.diskLoadingNPerM2, 1)} N/m2
          </text>
          <text x="54" y="454" className="fill-muted-foreground text-[14px]">
            {format(result.thrustN, 0)} N over {format(result.diskAreaM2, 2)} m2
          </text>

          <text x="292" y="394" className="fill-muted-foreground text-[15px]">
            useful power
          </text>
          <text x="292" y="426" className="fill-foreground text-[28px] font-semibold">
            {format(result.thrustPowerW / 1000, 2)} kW
          </text>
          <text x="292" y="454" className="fill-muted-foreground text-[14px]">
            eta {format(result.propulsiveEfficiency * 100, 1)}% of {format(result.shaftPowerW / 1000, 1)} kW shaft
          </text>

          <text x="520" y="394" className="fill-muted-foreground text-[15px]">
            coefficients
          </text>
          <text x="520" y="426" className="fill-foreground text-[25px] font-semibold">
            CT {format(result.thrustCoefficient, 4)}
          </text>
          <text x="520" y="454" className="fill-muted-foreground text-[14px]">
            CP {format(result.powerCoefficient, 4)}, tip Mach {format(tipMachSeaLevel, 2)}
          </text>
        </g>

        <text x="258" y="52" className="fill-muted-foreground text-[15px]">
          nD {format(characteristicSpeed, 1)} m/s
        </text>
        <text x="356" y="68" className="fill-muted-foreground text-[15px]">
          tip {format(result.tipSpeedMps, 1)} m/s
        </text>
      </svg>
    </div>
  );
}
