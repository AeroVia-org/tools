"use client";

import { useRef, useState } from "react";
import type { SafetyFactorResult } from "@packages/backend/tools/logic/safety-factor-margin";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export default function Visualization({ result }: { result: SafetyFactorResult }) {
  const [activeRegion, setActiveRegion] = useState<"applied" | "allowable" | "reserve" | null>(null);
  const touchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const axisMax = Math.max(result.allowableStressMpa, result.appliedStressMpa) * 1.18;
  const axisStart = 76;
  const axisEnd = 586;
  const axisWidth = axisEnd - axisStart;
  const allowableX = axisStart + (result.allowableStressMpa / axisMax) * axisWidth;
  const appliedX = axisStart + Math.min(result.appliedStressMpa / axisMax, 1) * axisWidth;
  const markersAreClose = Math.abs(appliedX - allowableX) < 150;
  const appliedLabelX = markersAreClose
    ? clamp(appliedX + (appliedX <= allowableX ? -8 : 8), 116, 544)
    : clamp(appliedX, 116, 544);
  const allowableLabelX = markersAreClose
    ? clamp(allowableX + (allowableX <= appliedX ? -8 : 8), 118, 542)
    : clamp(allowableX, 118, 542);
  const appliedLabelAnchor = markersAreClose ? (appliedX <= allowableX ? "end" : "start") : "middle";
  const allowableLabelAnchor = markersAreClose ? (allowableX <= appliedX ? "end" : "start") : "middle";
  const safeAppliedEnd = Math.min(appliedX, allowableX);
  const reserveStart = Math.min(appliedX, allowableX);
  const reserveEnd = Math.max(appliedX, allowableX);
  const statusLabel =
    result.status === "positive-margin"
      ? "Reserve remains"
      : result.status === "zero-margin"
        ? "At allowable"
        : "Over allowable";
  const relationLabel =
    result.status === "negative-margin"
      ? `${format(Math.abs(result.reserveStressMpa), 1)} MPa over allowable`
      : `${format(result.reserveStressMpa, 1)} MPa reserve stress`;
  const activeCopy =
    activeRegion === "applied"
      ? {
          label: "Applied stress",
          value: `${format(result.appliedStressMpa, 1)} MPa`,
          detail: "Current demand plotted against the same scale as the allowable.",
        }
      : activeRegion === "allowable"
        ? {
            label: "Allowable limit",
            value: `${format(result.allowableStressMpa, 1)} MPa`,
            detail: "Crossing this marker moves the part from reserve into exceedance.",
          }
        : activeRegion === "reserve"
          ? {
              label: result.status === "negative-margin" ? "Exceedance" : "Reserve",
              value: relationLabel,
              detail:
                result.status === "negative-margin"
                  ? "The applied stress is beyond the allowable marker."
                  : "The remaining span between applied stress and allowable stress.",
            }
          : {
              label: "Stress reserve",
              value: statusLabel,
              detail: "Inspect the applied marker, allowable marker, or reserve span.",
            };

  const setTouchRegion = (region: "applied" | "allowable" | "reserve") => {
    setActiveRegion(region);
    if (touchTimer.current) clearTimeout(touchTimer.current);
    touchTimer.current = setTimeout(() => setActiveRegion(null), 1600);
  };

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="flex min-w-0 flex-col gap-3">
        <svg
          viewBox="0 0 660 270"
          className="h-[270px] w-full"
          role="img"
          aria-label="Safety factor stress reserve diagram"
        >
          <rect x={axisStart} y="94" width={allowableX - axisStart} height="56" rx="8" className="fill-primary/10" />
          <rect x={allowableX} y="94" width={axisEnd - allowableX} height="56" rx="8" className="fill-destructive/10" />
          <line x1={axisStart} y1="122" x2={axisEnd} y2="122" className="stroke-border" strokeWidth="2" />
          <rect
            x={reserveStart}
            y="86"
            width={Math.max(24, reserveEnd - reserveStart)}
            height="76"
            className="fill-transparent"
            role="button"
            tabIndex={0}
            onBlur={() => setActiveRegion(null)}
            onFocus={() => setActiveRegion("reserve")}
            onPointerDown={() => setTouchRegion("reserve")}
            onPointerEnter={() => setActiveRegion("reserve")}
            onPointerLeave={() => setActiveRegion(null)}
          />
          <rect
            x={axisStart}
            y="112"
            width={Math.max(0, safeAppliedEnd - axisStart)}
            height="20"
            rx="10"
            className={result.status === "negative-margin" ? "fill-primary/70" : "fill-primary"}
          />
          {result.status === "negative-margin" && (
            <rect
              x={allowableX}
              y="112"
              width={Math.max(0, appliedX - allowableX)}
              height="20"
              rx="10"
              className="fill-destructive"
            />
          )}

          <line x1={appliedX} y1="74" x2={appliedX} y2="170" className="stroke-foreground" strokeWidth="3" />
          <line x1={allowableX} y1="74" x2={allowableX} y2="170" className="stroke-destructive" strokeWidth="3" />
          <rect
            x={appliedX - 18}
            y="64"
            width="36"
            height="120"
            className="fill-transparent"
            role="button"
            tabIndex={0}
            onBlur={() => setActiveRegion(null)}
            onFocus={() => setActiveRegion("applied")}
            onPointerDown={() => setTouchRegion("applied")}
            onPointerEnter={() => setActiveRegion("applied")}
            onPointerLeave={() => setActiveRegion(null)}
          />
          <rect
            x={allowableX - 18}
            y="64"
            width="36"
            height="120"
            className="fill-transparent"
            role="button"
            tabIndex={0}
            onBlur={() => setActiveRegion(null)}
            onFocus={() => setActiveRegion("allowable")}
            onPointerDown={() => setTouchRegion("allowable")}
            onPointerEnter={() => setActiveRegion("allowable")}
            onPointerLeave={() => setActiveRegion(null)}
          />
          <text
            x={allowableLabelX}
            y="194"
            textAnchor={allowableLabelAnchor}
            className="fill-destructive text-[13px] font-semibold"
          >
            allowable {format(result.allowableStressMpa, 1)} MPa
          </text>
          <text
            x={appliedLabelX}
            y="194"
            textAnchor={appliedLabelAnchor}
            className="fill-foreground text-[13px] font-semibold"
          >
            applied {format(result.appliedStressMpa, 1)} MPa
          </text>

          {Math.abs(reserveEnd - reserveStart) > 18 && (
            <>
              <line
                x1={reserveStart}
                y1="216"
                x2={reserveEnd}
                y2="216"
                className={result.status === "negative-margin" ? "stroke-destructive" : "stroke-primary"}
                strokeLinecap="round"
                strokeWidth="3"
              />
              <line
                x1={reserveStart}
                y1="208"
                x2={reserveStart}
                y2="224"
                className={result.status === "negative-margin" ? "stroke-destructive" : "stroke-primary"}
                strokeLinecap="round"
                strokeWidth="3"
              />
              <line
                x1={reserveEnd}
                y1="208"
                x2={reserveEnd}
                y2="224"
                className={result.status === "negative-margin" ? "stroke-destructive" : "stroke-primary"}
                strokeLinecap="round"
                strokeWidth="3"
              />
              <text
                x={(reserveStart + reserveEnd) / 2}
                y="244"
                textAnchor="middle"
                className="fill-muted-foreground text-[12px]"
              >
                {relationLabel}
              </text>
            </>
          )}

          <text x={axisStart} y="176" className="fill-muted-foreground text-[12px]">
            no stress
          </text>
          <text x={axisEnd} y="176" textAnchor="end" className="fill-muted-foreground text-[12px]">
            {format(axisMax, 0)} MPa scale
          </text>
        </svg>

        <div className="border-border/70 flex min-w-0 flex-col gap-1 border-t pt-4 text-sm">
          <p className="text-foreground font-semibold">{activeCopy.label}</p>
          <p className="text-foreground tabular-nums">{activeCopy.value}</p>
          <p className="text-muted-foreground text-xs leading-relaxed">{activeCopy.detail}</p>
        </div>
      </div>

      <div className="border-border/70 grid gap-4 border-t pt-5 text-sm sm:grid-cols-3">
        <div>
          <p className="text-muted-foreground">Reserve stress</p>
          <p className="text-foreground mt-1 font-semibold">{format(result.reserveStressMpa, 2)} MPa</p>
        </div>
        <div>
          <p className="text-muted-foreground">Limit crossing</p>
          <p className="text-foreground mt-1 font-semibold">{format(result.allowableStressMpa, 1)} MPa</p>
        </div>
        <div>
          <p className="text-muted-foreground">Interpretation</p>
          <p className="text-foreground mt-1 font-semibold">{statusLabel}</p>
        </div>
      </div>
    </div>
  );
}
