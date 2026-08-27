"use client";

import type { TWRResult } from "@packages/backend/tools/logic/thrust-to-weight-ratio";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

interface TWRVisualizationProps {
  result: TWRResult;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function TWRVisualization({ result }: TWRVisualizationProps) {
  const twr = result.twr;
  const thrustScale = clamp(twr / 2.5, 0.12, 1);
  const weightScale = clamp(1 / Math.max(twr, 0.2), 0.28, 1);
  const markerX = 64 + clamp(twr / 3, 0, 1) * 520;
  const excessAcceleration = (twr - 1) * 9.80665;
  const vehicleY = twr >= 1 ? 178 - clamp((twr - 1) / 2, 0, 1) * 42 : 178 + clamp((1 - twr) / 1, 0, 1) * 32;

  return (
    <div className="min-w-0 overflow-hidden">
      <div className="grid lg:grid-cols-[minmax(0,1.1fr)_minmax(300px,0.9fr)]">
        <div className="min-h-[420px] p-4 sm:p-6">
          <svg
            aria-label="Thrust-to-weight force balance visualization"
            className="h-full min-h-[380px] w-full"
            role="img"
            viewBox="0 0 720 420"
          >
            <defs>
              <ToolArrowMarker id="twr-up-arrow" size="heavy" className="fill-primary" />
              <ToolArrowMarker id="twr-down-arrow" size="heavy" className="fill-destructive" />
              <linearGradient id="twr-plume" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" className="[stop-color:hsl(var(--primary))]" stopOpacity="0.8" />
                <stop offset="100%" className="[stop-color:hsl(var(--accent))]" stopOpacity="0.05" />
              </linearGradient>
            </defs>

            <rect x="28" y="34" width="664" height="356" rx="20" className="fill-background/80 stroke-border" />

            <g aria-label="vehicle force balance">
              <ToolArrowLine
                fromX={176}
                fromY={322}
                toX={176}
                toY={322 - 190 * thrustScale}
                markerId="twr-up-arrow"
                size="heavy"
                className="stroke-primary"
                strokeWidth="8"
              />
              <ToolArrowLine
                fromX={256}
                fromY={vehicleY - 58}
                toX={256}
                toY={vehicleY + 92 * weightScale}
                markerId="twr-down-arrow"
                size="heavy"
                className="stroke-destructive"
                strokeWidth="8"
              />
              <path
                d={`M136 ${vehicleY + 90} C112 126 112 76 176 70 C240 76 240 126 216 ${vehicleY + 90} Z`}
                className="fill-card stroke-foreground"
                strokeWidth="2"
              />
              <path
                d={`M146 ${vehicleY + 88} L206 ${vehicleY + 88} L196 ${vehicleY + 138} L156 ${vehicleY + 138} Z`}
                className="fill-card stroke-border"
                strokeWidth="2"
              />
              <path
                d={`M146 ${vehicleY + 138} C116 ${vehicleY + 174} 114 ${vehicleY + 222} 176 ${vehicleY + 202} C238 ${vehicleY + 222} 236 ${vehicleY + 174} 206 ${vehicleY + 138} Z`}
                fill="url(#twr-plume)"
              />
              <path
                d={`M152 ${vehicleY + 20} C166 ${vehicleY + 4} 186 ${vehicleY + 4} 200 ${vehicleY + 20}`}
                className="stroke-primary fill-none"
                strokeWidth="3"
              />
              <text x="108" y="88" className="fill-primary text-[14px] font-semibold">
                thrust
              </text>
              <text x="276" y="222" className="fill-destructive text-[14px] font-semibold">
                weight
              </text>
              <text x="176" y="374" textAnchor="middle" className="fill-muted-foreground text-[12px]">
                force balance on the vehicle
              </text>
            </g>

            <g aria-label="capability bands">
              <text x="366" y="88" className="fill-foreground text-[18px] font-semibold">
                TWR capability band
              </text>
              <rect x="366" y="118" width="260" height="34" rx="17" className="fill-muted" />
              <rect x="366" y="118" width="86" height="34" rx="17" className="fill-muted-foreground/35" />
              <rect x="452" y="118" width="87" height="34" className="fill-warning/45" />
              <rect x="539" y="118" width="87" height="34" rx="17" className="fill-success/45" />
              <line x1={markerX} y1="108" x2={markerX} y2="164" className="stroke-foreground" strokeWidth="3" />
              <circle cx={markerX} cy="108" r="6" className={twr >= 1 ? "fill-success" : "fill-warning"} />
              <text x="366" y="174" className="fill-muted-foreground text-[11px]">
                aircraft
              </text>
              <text x="458" y="174" className="fill-muted-foreground text-[11px]">
                near hover
              </text>
              <text x="548" y="174" className="fill-muted-foreground text-[11px]">
                vertical climb
              </text>
              <text x="366" y="206" className="fill-foreground text-[42px] font-bold">
                {twr.toFixed(3)}
              </text>
              <text x="492" y="202" className="fill-muted-foreground text-[14px]">
                thrust / weight
              </text>
            </g>

            <g aria-label="net acceleration">
              <rect x="366" y="238" width="260" height="88" rx="12" className="fill-default stroke-border" />
              <text x="388" y="268" className="fill-muted-foreground text-[12px]">
                Ideal vertical acceleration after gravity
              </text>
              <text
                x="388"
                y="304"
                className={
                  excessAcceleration >= 0 ? "fill-success text-[28px] font-bold" : "fill-warning text-[28px] font-bold"
                }
              >
                {excessAcceleration >= 0 ? "+" : ""}
                {excessAcceleration.toFixed(2)} m/s²
              </text>
              <line
                x1="388"
                y1="342"
                x2="604"
                y2="342"
                className="stroke-border"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <line
                x1="496"
                y1="342"
                x2={496 + clamp(excessAcceleration / 20, -1, 1) * 108}
                y2="342"
                className={excessAcceleration >= 0 ? "stroke-success" : "stroke-warning"}
                strokeLinecap="round"
                strokeWidth="6"
              />
              <line x1="496" y1="332" x2="496" y2="352" className="stroke-foreground" />
              <text x="496" y="368" textAnchor="middle" className="fill-muted-foreground text-[11px]">
                hover
              </text>
            </g>
          </svg>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          <h3 className="text-foreground text-xl font-semibold">Thrust must beat weight for vertical climb</h3>
          <p className="text-muted-foreground text-sm leading-6">
            TWR compares engine thrust with the vehicle weight at Earth gravity. A value above 1 can hover in this
            simplified force balance; values below 1 need aerodynamic lift or external support.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-muted-foreground text-xs">Thrust</div>
              <div className="text-foreground mt-1 text-lg font-semibold">
                {result.thrust.toLocaleString(undefined, { maximumFractionDigits: 0 })} N
              </div>
            </div>
            <div>
              <div className="text-muted-foreground text-xs">Weight</div>
              <div className="text-foreground mt-1 text-lg font-semibold">
                {result.weight.toLocaleString(undefined, { maximumFractionDigits: 0 })} N
              </div>
            </div>
            <div>
              <div className="text-muted-foreground text-xs">Mass</div>
              <div className="text-foreground mt-1 text-lg font-semibold">
                {result.mass.toLocaleString(undefined, { maximumFractionDigits: 0 })} kg
              </div>
            </div>
            <div>
              <div className="text-muted-foreground text-xs">Thrust per mass</div>
              <div className="text-foreground mt-1 text-lg font-semibold">{result.thrustPerMass.toFixed(2)} N/kg</div>
            </div>
          </div>

          <div
            className={
              result.isCapableOfVerticalFlight
                ? "border-success/40 bg-success/10 rounded-md border p-4"
                : "border-warning/40 bg-warning/10 rounded-md border p-4"
            }
          >
            <div className="text-foreground text-sm font-semibold">
              {result.isCapableOfVerticalFlight
                ? "Vertical flight is possible in the ideal model."
                : "Vertical flight is not possible in the ideal model."}
            </div>
            <p className="text-muted-foreground mt-2 text-sm">{result.flightCapability}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
