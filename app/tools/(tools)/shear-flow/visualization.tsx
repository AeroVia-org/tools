"use client";

import { useRef, useState } from "react";
import type { ShearFlowCalculatorResult } from "@packages/backend/tools/logic/shear-flow";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

function FlowArrow({ x, y1, y2, muted = false }: { x: number; y1: number; y2: number; muted?: boolean }) {
  const direction = y2 >= y1 ? 1 : -1;
  const headLength = muted ? 10 : 14;
  const headWidth = muted ? 10 : 14;
  const baseY = y2 - direction * headLength;
  const strokeClassName = muted ? "stroke-secondary/60" : "stroke-secondary";
  const fillClassName = muted ? "fill-secondary/60" : "fill-secondary";

  return (
    <g>
      <line
        x1={x}
        x2={x}
        y1={y1}
        y2={baseY}
        className={strokeClassName}
        strokeLinecap="round"
        strokeWidth={muted ? "3" : "4"}
      />
      <path
        d={`M ${x} ${y2} L ${x - headWidth / 2} ${baseY} L ${x + headWidth / 2} ${baseY} Z`}
        className={fillClassName}
      />
    </g>
  );
}

function VerticalArrow({
  x,
  y1,
  y2,
  strokeClassName,
  fillClassName,
  strokeWidth,
  headLength,
  headWidth,
}: {
  x: number;
  y1: number;
  y2: number;
  strokeClassName: string;
  fillClassName: string;
  strokeWidth: number;
  headLength: number;
  headWidth: number;
}) {
  const direction = y2 >= y1 ? 1 : -1;
  const baseY = y2 - direction * headLength;

  return (
    <g>
      <line
        x1={x}
        x2={x}
        y1={y1}
        y2={baseY}
        className={strokeClassName}
        strokeLinecap="round"
        strokeWidth={strokeWidth}
      />
      <path
        d={`M ${x} ${y2} L ${x - headWidth / 2} ${baseY} L ${x + headWidth / 2} ${baseY} Z`}
        className={fillClassName}
      />
    </g>
  );
}

function Readout({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="min-w-0">
      <p className="text-muted-foreground">{label}</p>
      <p className="text-foreground mt-1 text-lg font-semibold tabular-nums">{value}</p>
      <p className="text-muted-foreground mt-1 text-xs leading-relaxed">{detail}</p>
    </div>
  );
}

export default function ShearFlowCalculatorVisualization({ result }: { result: ShearFlowCalculatorResult }) {
  const [activeRegion, setActiveRegion] = useState<"force" | "flow" | "stress" | null>(null);
  const touchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const directionSign = result.shearFlowNPerM >= 0 ? 1 : -1;
  const desktopFlowStartY = directionSign > 0 ? 240 : 112;
  const desktopFlowEndY = directionSign > 0 ? 112 : 240;
  const desktopShortFlowStartY = directionSign > 0 ? 226 : 126;
  const desktopShortFlowEndY = directionSign > 0 ? 154 : 198;
  const mobileFlowStartY = directionSign > 0 ? 300 : 152;
  const mobileFlowEndY = directionSign > 0 ? 152 : 300;
  const flowLabel =
    result.shearDirection === "zero"
      ? "zero shear flow"
      : result.shearDirection === "positive s-direction"
        ? "positive wall path"
        : "negative wall path";
  const forceScale = Math.min(1, Math.max(0.35, Math.log10(Math.abs(result.shearForceN) / 1000 + 1) / 2));
  const forceStroke = 3.5 + forceScale * 2.5;
  const forceHeadLength = 10 + forceScale * 8;
  const activeCopy =
    activeRegion === "force"
      ? {
          label: "Applied shear",
          value: `${format(result.shearForceN / 1000, 2)} kN`,
          detail: "The transverse load drives shear flow around the thin-wall path.",
        }
      : activeRegion === "flow"
        ? {
            label: "Wall shear flow",
            value: `${format(result.shearFlowNPerM, 0)} N/m`,
            detail: `${flowLabel}; q is the line load carried by the wall before thickness conversion.`,
          }
        : activeRegion === "stress"
          ? {
              label: "Wall stress",
              value: `${format(result.shearStressMagnitudeMpa, 2)} MPa`,
              detail: `${format(result.wallThicknessMm, 2)} mm wall thickness converts q into average local shear stress.`,
            }
          : {
              label: "Shear flow",
              value: `${format(result.shearFlowNPerMm, 2)} N/mm`,
              detail: "Inspect the applied shear, wall path, or stress conversion.",
            };

  const setTouchRegion = (region: "force" | "flow" | "stress") => {
    setActiveRegion(region);
    if (touchTimer.current) clearTimeout(touchTimer.current);
    touchTimer.current = setTimeout(() => setActiveRegion(null), 1600);
  };

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <svg
        aria-label="Thin-walled section showing applied shear, first moment area, shear flow, and wall thickness"
        className="hidden h-[390px] w-full min-w-0 sm:block"
        role="img"
        viewBox="0 0 720 390"
      >
        <defs>
          <linearGradient id="shear-flow-desktop-wall-fill" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-2)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0.12" />
          </linearGradient>
        </defs>

        <g aria-label="thin-walled section">
          <path
            d="M 150 86 H 430 V 266 H 150"
            className="stroke-foreground fill-none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="18"
          />
          <path
            d="M 150 86 H 430 V 266 H 150"
            className="stroke-border fill-none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="4"
          />
          <path d="M 160 104 H 416 V 176 H 160 Z" fill="url(#shear-flow-desktop-wall-fill)" />
          <path
            d="M 150 176 H 448"
            className="stroke-muted-foreground"
            strokeDasharray="7 8"
            strokeLinecap="round"
            strokeWidth="2"
          />
          <text x="74" y="172" className="fill-muted-foreground text-[12px]">
            neutral axis for I
          </text>
          <text x="228" y="136" className="fill-foreground text-[14px] font-semibold">
            area used for Q
          </text>

          <VerticalArrow
            x={108}
            y1={60}
            y2={136}
            strokeClassName="stroke-primary"
            fillClassName="fill-primary"
            strokeWidth={forceStroke}
            headLength={forceHeadLength}
            headWidth={forceHeadLength * 0.85}
          />
          <text x="58" y="52" className="fill-primary text-[13px] font-semibold">
            V = {format(result.shearForceN / 1000, 2)} kN
          </text>

          <FlowArrow x={464} y1={desktopFlowStartY} y2={desktopFlowEndY} />
          <FlowArrow muted x={438} y1={desktopShortFlowStartY} y2={desktopShortFlowEndY} />
          <text x="486" y="154" className="fill-secondary text-[14px] font-semibold">
            q
          </text>
          <text x="486" y="176" className="fill-muted-foreground text-[12px]">
            {flowLabel}
          </text>
          <text x="486" y="200" className="fill-foreground text-[15px] font-semibold">
            {format(result.shearFlowNPerM, 0)} N/m
          </text>

          <line x1="430" x2="486" y1="286" y2="286" className="stroke-border" strokeLinecap="round" strokeWidth="2" />
          <line x1="430" x2="430" y1="276" y2="296" className="stroke-border" strokeLinecap="round" strokeWidth="2" />
          <line x1="486" x2="486" y1="276" y2="296" className="stroke-border" strokeLinecap="round" strokeWidth="2" />
          <text x="506" y="291" className="fill-muted-foreground text-[12px]">
            t = {format(result.wallThicknessMm, 2)} mm
          </text>
        </g>

        <g aria-label="stress conversion">
          <text x="548" y="70" className="fill-foreground text-[16px] font-semibold">
            wall stress
          </text>
          <path d="M 552 102 H 658" className="stroke-border" strokeLinecap="round" strokeWidth="2" />
          <text x="552" y="132" className="fill-muted-foreground text-[13px]">
            tau = q / t
          </text>
          <text x="552" y="164" className="fill-foreground text-[22px] font-semibold">
            {format(result.shearStressMpa, 2)}
          </text>
          <text x="640" y="164" className="fill-muted-foreground text-[13px]">
            MPa
          </text>
          <text x="552" y="198" className="fill-muted-foreground text-[12px]">
            average through-wall stress
          </text>
        </g>

        <rect
          x="34"
          y="36"
          width="116"
          height="122"
          className="fill-transparent"
          role="button"
          tabIndex={0}
          onBlur={() => setActiveRegion(null)}
          onFocus={() => setActiveRegion("force")}
          onPointerDown={() => setTouchRegion("force")}
          onPointerEnter={() => setActiveRegion("force")}
          onPointerLeave={() => setActiveRegion(null)}
        />
        <rect
          x="410"
          y="96"
          width="128"
          height="154"
          className="fill-transparent"
          role="button"
          tabIndex={0}
          onBlur={() => setActiveRegion(null)}
          onFocus={() => setActiveRegion("flow")}
          onPointerDown={() => setTouchRegion("flow")}
          onPointerEnter={() => setActiveRegion("flow")}
          onPointerLeave={() => setActiveRegion(null)}
        />
        <rect
          x="536"
          y="50"
          width="142"
          height="166"
          className="fill-transparent"
          role="button"
          tabIndex={0}
          onBlur={() => setActiveRegion(null)}
          onFocus={() => setActiveRegion("stress")}
          onPointerDown={() => setTouchRegion("stress")}
          onPointerEnter={() => setActiveRegion("stress")}
          onPointerLeave={() => setActiveRegion(null)}
        />
      </svg>

      <svg
        aria-label="Mobile thin-walled section shear-flow diagram"
        className="block h-[620px] w-full min-w-0 sm:hidden"
        role="img"
        viewBox="0 0 390 620"
      >
        <defs>
          <linearGradient id="shear-flow-mobile-wall-fill" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-2)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0.12" />
          </linearGradient>
        </defs>

        <path
          d="M 94 112 H 286 V 326 H 94"
          className="stroke-foreground fill-none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="16"
        />
        <path
          d="M 94 112 H 286 V 326 H 94"
          className="stroke-border fill-none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="4"
        />
        <path d="M 104 130 H 274 V 218 H 104 Z" fill="url(#shear-flow-mobile-wall-fill)" />
        <path d="M 94 218 H 304" className="stroke-muted-foreground" strokeDasharray="7 8" strokeLinecap="round" />
        <text x="33" y="223" className="fill-muted-foreground text-[11px]">
          neutral axis
        </text>
        <text x="122" y="170" className="fill-foreground text-[13px] font-semibold">
          area used for Q
        </text>

        <VerticalArrow
          x={56}
          y1={80}
          y2={152}
          strokeClassName="stroke-primary"
          fillClassName="fill-primary"
          strokeWidth={forceStroke}
          headLength={forceHeadLength}
          headWidth={forceHeadLength * 0.85}
        />
        <text x="32" y="72" className="fill-primary text-[12px] font-semibold">
          V = {format(result.shearForceN / 1000, 2)} kN
        </text>

        <FlowArrow x={324} y1={mobileFlowStartY} y2={mobileFlowEndY} />
        <text x="244" y="374" className="fill-secondary text-[14px] font-semibold">
          q = {format(result.shearFlowNPerM, 0)}
        </text>
        <text x="244" y="394" className="fill-secondary text-[12px] font-semibold">
          N/m
        </text>
        <text x="244" y="414" className="fill-muted-foreground text-[11px]">
          {flowLabel}
        </text>

        <line x1="286" x2="340" y1="350" y2="350" className="stroke-border" strokeLinecap="round" strokeWidth="2" />
        <line x1="286" x2="286" y1="340" y2="360" className="stroke-border" strokeLinecap="round" strokeWidth="2" />
        <line x1="340" x2="340" y1="340" y2="360" className="stroke-border" strokeLinecap="round" strokeWidth="2" />
        <text x="94" y="386" className="fill-muted-foreground text-[12px]">
          t = {format(result.wallThicknessMm, 2)} mm
        </text>

        <text x="32" y="458" className="fill-foreground text-[15px] font-semibold">
          stress conversion
        </text>
        <path d="M 32 486 H 356" className="stroke-border" strokeLinecap="round" />
        <text x="32" y="520" className="fill-muted-foreground text-[12px]">
          tau = q / t
        </text>
        <text x="32" y="558" className="fill-foreground text-[24px] font-semibold">
          {format(result.shearStressMpa, 2)} MPa
        </text>
        <rect
          x="20"
          y="54"
          width="82"
          height="120"
          className="fill-transparent"
          role="button"
          tabIndex={0}
          onBlur={() => setActiveRegion(null)}
          onFocus={() => setActiveRegion("force")}
          onPointerDown={() => setTouchRegion("force")}
          onPointerEnter={() => setActiveRegion("force")}
          onPointerLeave={() => setActiveRegion(null)}
        />
        <rect
          x="234"
          y="140"
          width="122"
          height="292"
          className="fill-transparent"
          role="button"
          tabIndex={0}
          onBlur={() => setActiveRegion(null)}
          onFocus={() => setActiveRegion("flow")}
          onPointerDown={() => setTouchRegion("flow")}
          onPointerEnter={() => setActiveRegion("flow")}
          onPointerLeave={() => setActiveRegion(null)}
        />
        <rect
          x="24"
          y="438"
          width="342"
          height="138"
          className="fill-transparent"
          role="button"
          tabIndex={0}
          onBlur={() => setActiveRegion(null)}
          onFocus={() => setActiveRegion("stress")}
          onPointerDown={() => setTouchRegion("stress")}
          onPointerEnter={() => setActiveRegion("stress")}
          onPointerLeave={() => setActiveRegion(null)}
        />
      </svg>

      <div className="border-border/70 flex min-w-0 flex-col gap-1 border-t pt-4 text-sm">
        <p className="text-foreground font-semibold">{activeCopy.label}</p>
        <p className="text-foreground tabular-nums">{activeCopy.value}</p>
        <p className="text-muted-foreground text-xs leading-relaxed">{activeCopy.detail}</p>
      </div>

      <div className="border-border/70 grid gap-4 border-t pt-5 text-sm sm:grid-cols-3">
        <Readout
          label="applied shear"
          value={`${format(result.shearForceN / 1000, 2)} kN`}
          detail="transverse load V through the section"
        />
        <Readout
          label="section term"
          value={`${format(result.firstMomentToInertiaRatioPerM, 2)} 1/m`}
          detail="first moment divided by bending inertia"
        />
        <Readout
          label="wall conversion"
          value={`${format(result.shearStressMagnitudeMpa, 2)} MPa`}
          detail="absolute local shear stress from q / t"
        />
      </div>
    </div>
  );
}
