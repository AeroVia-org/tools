import { useToolUnits } from "../../components/use-tool-units";
import type { FieldOfViewResult } from "@packages/backend/tools/logic/field-of-view";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

export default function Visualization({ result }: { result: FieldOfViewResult }) {
  const displayUnits = useToolUnits();
  const footprintAspect = result.footprintWidthM / result.footprintHeightM;
  const footprintWidth = footprintAspect >= 1 ? 210 : Math.max(92, 210 * footprintAspect);
  const footprintHeight = footprintAspect >= 1 ? Math.max(92, 210 / footprintAspect) : 210;
  const footprintX = 170 - footprintWidth / 2;
  const footprintY = 132 - footprintHeight / 2;

  return (
    <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <div className="lg:border-r lg:pr-6">
        <div>
          <p className="text-foreground text-sm font-semibold">Optical cone</p>
          <p className="text-muted-foreground text-sm">{format(result.diagonalFovDeg, 2)} deg diagonal</p>
        </div>
        <svg viewBox="0 0 340 240" className="mt-3 block h-60 w-full" role="img" aria-label="Field of view cone">
          <rect x="34" y="94" width="34" height="52" rx="5" className="fill-primary" />
          <circle cx="76" cy="120" r="14" className="fill-accent" />
          <path d="M 90 120 L 300 54 L 300 186 Z" className="fill-primary/10 stroke-primary" strokeWidth="3" />
          <rect x="262" y="78" width="56" height="84" rx="4" className="fill-default stroke-border" strokeWidth="2" />
          <line x1="262" y1="120" x2="318" y2="120" className="stroke-border" strokeDasharray="4 4" />
          <line x1="290" y1="78" x2="290" y2="162" className="stroke-border" strokeDasharray="4 4" />
        </svg>
        <div className="mt-3 grid grid-cols-3 gap-3 text-xs">
          <div>
            <span className="text-muted-foreground">sensor</span>
            <p className="text-foreground font-semibold">
              {format(result.sensorWidthMm, 1)} x {format(result.sensorHeightMm, 1)} mm
            </p>
          </div>
          <div>
            <span className="text-muted-foreground">range</span>
            <p className="text-foreground font-semibold">{displayUnits.format(result.targetDistanceM, "m", 0)}</p>
          </div>
          <div>
            <span className="text-muted-foreground">focal</span>
            <p className="text-foreground font-semibold">{format(result.focalLengthMm, 1)} mm</p>
          </div>
        </div>
      </div>
      <div className="min-w-0">
        <div className="mb-3">
          <p className="text-foreground text-sm font-semibold">Target-plane footprint</p>
          <p className="text-muted-foreground text-sm">
            {displayUnits.format(result.footprintWidthM, "m", 1)} x{" "}
            {displayUnits.format(result.footprintHeightM, "m", 1)} at{" "}
            {displayUnits.format(result.targetDistanceM, "m", 0)}
          </p>
        </div>
        <svg aria-label="Field of view footprint" className="block h-52 w-full" role="img" viewBox="0 0 340 222">
          <path d="M 54 32 H 286 V 202 H 54 Z" className="stroke-border fill-none" strokeDasharray="6 8" />
          <rect
            x={footprintX}
            y={footprintY}
            width={footprintWidth}
            height={footprintHeight}
            rx="4"
            className="fill-primary/10 stroke-primary"
            strokeWidth="3"
          />
          <line
            x1={footprintX}
            y1={132}
            x2={footprintX + footprintWidth}
            y2={132}
            className="stroke-primary/70"
            strokeDasharray="5 5"
          />
          <line
            x1={170}
            y1={footprintY}
            x2={170}
            y2={footprintY + footprintHeight}
            className="stroke-primary/70"
            strokeDasharray="5 5"
          />
        </svg>
        <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <span className="text-muted-foreground">Horizontal FOV</span>
            <p className="text-foreground font-semibold">{format(result.horizontalFovDeg, 2)} deg</p>
          </div>
          <div>
            <span className="text-muted-foreground">Vertical FOV</span>
            <p className="text-foreground font-semibold">{format(result.verticalFovDeg, 2)} deg</p>
          </div>
          <div>
            <span className="text-muted-foreground">Diagonal FOV</span>
            <p className="text-foreground font-semibold">{format(result.diagonalFovDeg, 2)} deg</p>
          </div>
          <div>
            <span className="text-muted-foreground">Footprint diagonal</span>
            <p className="text-foreground font-semibold">{displayUnits.format(result.footprintDiagonalM, "m", 1)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
