import { useToolUnits } from "../../components/use-tool-units";
import type { NaturalFrequencyResult } from "@packages/backend/tools/logic/natural-frequency";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function buildResponsePath(result: NaturalFrequencyResult) {
  const points = Array.from({ length: 96 }, (_, index) => {
    const t = index / 95;
    const x = 56 + t * 548;
    const envelope = Math.exp(-result.dampingRatio * 4.8 * t);
    const oscillation =
      result.dampingRatio < 1
        ? Math.cos(t * Math.PI * 8)
        : result.dampingRatio === 1
          ? Math.exp(-5.8 * t)
          : Math.exp(-3.4 * t) - 0.45 * Math.exp(-8.8 * t);
    const y = 145 - envelope * oscillation * 70;

    return `${index === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
  });

  return points.join(" ");
}

export default function Visualization({ result }: { result: NaturalFrequencyResult }) {
  const displayUnits = useToolUnits();
  const massShift = clamp(result.naturalFrequencyHz / 18, 0.08, 1) * 18;
  const responsePath = buildResponsePath(result);
  const responseLabel =
    result.dampingRatio < 1
      ? "Oscillation decays with damping"
      : result.dampingRatio === 1
        ? "Critical damping returns without oscillation"
        : "Overdamped response returns slowly";

  return (
    <div className="grid gap-5">
      <div className="grid gap-3">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 text-sm">
          <p className="text-foreground font-semibold">Single-degree-of-freedom oscillator</p>
          <p className="text-muted-foreground">
            k = {displayUnits.format(result.stiffnessNPerM, "N/m", 0)}, m ={" "}
            {displayUnits.format(result.massKg, "kg", 2)}
          </p>
        </div>

        <svg
          viewBox="0 0 640 260"
          className="h-[260px] w-full"
          role="img"
          aria-label="Mass spring oscillator natural frequency diagram"
        >
          <rect x="34" y="54" width="20" height="152" rx="4" className="fill-border" />
          <line x1="54" y1="130" x2="112" y2="130" className="stroke-border" strokeWidth="8" strokeLinecap="round" />
          <path
            d="M 112 130 l 16 -34 l 28 68 l 28 -68 l 28 68 l 28 -68 l 28 68 l 28 -68 l 28 68 l 16 -34"
            className="stroke-primary fill-none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="7"
          />
          <rect
            x={376 + massShift}
            y="78"
            width="140"
            height="104"
            rx="10"
            className="fill-background stroke-border"
            strokeWidth="2"
          />
          <path
            d={`M ${398 + massShift} 130 H ${494 + massShift}`}
            className="stroke-accent"
            strokeLinecap="round"
            strokeWidth="6"
          />
          <path
            d={`M ${516 + massShift} 130 c 20 -20 38 -20 56 0 c -18 20 -36 20 -56 0 Z`}
            className="fill-accent/15 stroke-accent"
            strokeWidth="2"
          />
          <path
            d={`M ${446 + massShift} 58 q 28 -22 56 0`}
            className="stroke-muted-foreground fill-none"
            strokeDasharray="4 5"
            strokeLinecap="round"
            strokeWidth="2"
          />
          <text x={446 + massShift} y="122" className="fill-foreground text-[13px] font-semibold">
            mass
          </text>
          <text x="116" y="83" className="fill-primary text-[12px] font-semibold">
            spring stiffness
          </text>
          <text x={502 + massShift} y="52" className="fill-muted-foreground text-[12px]" textAnchor="middle">
            modal displacement
          </text>
        </svg>

        <div className="grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <p className="text-muted-foreground">Critical damping</p>
            <p className="text-foreground mt-1 font-semibold">
              {displayUnits.format(result.criticalDampingNsPerM, "N s/m", 2)}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Damping coefficient</p>
            <p className="text-foreground mt-1 font-semibold">
              {displayUnits.format(result.dampingCoefficientNsPerM, "N s/m", 2)}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Regime</p>
            <p className="text-foreground mt-1 font-semibold capitalize">{result.dampingRegime.replace("-", " ")}</p>
          </div>
        </div>
      </div>

      <div>
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2 text-sm">
          <p className="text-foreground font-semibold">Damped free response</p>
          <p className="text-muted-foreground">{responseLabel}</p>
        </div>

        <svg
          viewBox="0 0 660 300"
          className="h-[300px] w-full"
          role="img"
          aria-label="Damped displacement response over time"
        >
          <line x1="56" y1="145" x2="604" y2="145" className="stroke-border" strokeWidth="2" />
          <line x1="56" y1="42" x2="56" y2="246" className="stroke-border" strokeWidth="2" />
          <path
            d="M 56 75 C 165 98 275 114 604 138"
            className="stroke-muted-foreground/60 fill-none"
            strokeDasharray="6 6"
            strokeLinecap="round"
            strokeWidth="2"
          />
          <path
            d="M 56 215 C 165 192 275 176 604 152"
            className="stroke-muted-foreground/60 fill-none"
            strokeDasharray="6 6"
            strokeLinecap="round"
            strokeWidth="2"
          />
          <path d={responsePath} className="stroke-primary fill-none" strokeLinecap="round" strokeWidth="4" />
          <circle cx="56" cy="75" r="5" className="fill-primary" />
          <text x="64" y="35" className="fill-muted-foreground text-[12px]">
            displacement
          </text>
          <text x="604" y="270" textAnchor="end" className="fill-muted-foreground text-[12px]">
            time
          </text>
          <text x="72" y="270" className="fill-muted-foreground text-[12px]">
            zeta = {format(result.dampingRatio, 3)}
          </text>
          <text x="604" y="42" textAnchor="end" className="fill-foreground text-[13px] font-semibold">
            fd = {format(result.dampedFrequencyHz, 3)} Hz
          </text>
        </svg>
      </div>
    </div>
  );
}
