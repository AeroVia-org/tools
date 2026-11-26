import { useToolUnits } from "../../components/use-tool-units";
import type { ColumnBucklingResult } from "@packages/backend/tools/logic/column-buckling";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

export default function Visualization({ result }: { result: ColumnBucklingResult }) {
  const displayUnits = useToolUnits();
  const curveAmplitude = Math.min(48, 12 + result.loadRatio * 34);
  const statusLabel =
    result.status === "below-critical"
      ? "Stable reserve"
      : result.status === "at-critical"
        ? "Near critical"
        : "Above critical";
  const statusTone = result.status === "above-critical" ? "text-destructive" : "text-foreground";

  return (
    <div className="grid gap-5">
      <div className="relative min-h-[360px] overflow-hidden">
        <div className="absolute top-4 left-4 z-10">
          <p className="text-foreground text-sm font-semibold">
            Effective length K L = {displayUnits.format(result.effectiveLengthM, "m", 2)}
          </p>
        </div>

        <svg
          viewBox="0 0 420 330"
          className="absolute inset-0 h-full w-full p-5"
          role="img"
          aria-label="Column buckling mode"
        >
          <line
            x1="210"
            y1="54"
            x2="210"
            y2="250"
            className="stroke-muted-foreground"
            strokeDasharray="5 5"
            strokeWidth="2.5"
          />
          <path
            d={`M 210 54 C ${210 + curveAmplitude} 106 ${210 - curveAmplitude} 198 210 250`}
            className="stroke-primary fill-none"
            strokeLinecap="round"
            strokeWidth="12"
          />
          <path
            d={`M 210 54 C ${210 + curveAmplitude * 0.55} 106 ${210 - curveAmplitude * 0.55} 198 210 250`}
            className="stroke-secondary fill-none"
            strokeLinecap="round"
            strokeWidth="4"
          />
          <rect x="144" y="36" width="132" height="16" rx="4" className="fill-border" />
          <rect x="144" y="252" width="132" height="16" rx="4" className="fill-border" />
          <path d="M 210 12 L 192 36 H 228 Z" className="fill-destructive" />
          <path d="M 210 304 L 192 268 H 228 Z" className="fill-destructive" />
          <text x="232" y="27" className="fill-muted-foreground text-[12px]">
            Compressive load
          </text>
        </svg>
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
        <span className="text-muted-foreground">
          <span className="bg-muted-foreground mr-2 inline-block h-0.5 w-5 align-middle" />
          Straight reference
        </span>
        <span className="text-muted-foreground">
          <span className="bg-primary mr-2 inline-block h-1 w-5 rounded-full align-middle" />
          Buckled mode shape
        </span>
        <span className="text-muted-foreground">
          <span className="bg-secondary mr-2 inline-block h-0.5 w-5 align-middle" />
          Load-scaled deflection guide
        </span>
      </div>

      <div className="grid gap-4 text-sm sm:grid-cols-4">
        <div>
          <p className="text-muted-foreground">Applied load</p>
          <p className="text-foreground mt-1 font-semibold">{displayUnits.format(result.axialLoadKn, "kN", 1)}</p>
        </div>
        <div>
          <p className="text-muted-foreground">Critical load</p>
          <p className="text-foreground mt-1 font-semibold">{displayUnits.format(result.criticalLoadKn, "kN", 1)}</p>
        </div>
        <div>
          <p className="text-muted-foreground">Effective K</p>
          <p className="text-foreground mt-1 font-semibold">{format(result.effectiveLengthFactor, 2)}</p>
        </div>
        <div>
          <p className="text-muted-foreground">Status</p>
          <p className={`mt-1 font-semibold ${statusTone}`}>{statusLabel}</p>
        </div>
      </div>
    </div>
  );
}
