import type { KeplerEllipticResult } from "@packages/backend/tools/logic/keplers-equation-solver";

const format = (value: number, digits = 1) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

export default function Visualization({ result }: { result: KeplerEllipticResult }) {
  const centerX = 170;
  const centerY = 130;
  const semiMajor = 118;
  const semiMinor = semiMajor * Math.sqrt(1 - result.eccentricity * result.eccentricity);
  const focusOffset = semiMajor * result.eccentricity;
  const eccentricX = centerX + semiMajor * Math.cos(result.eccentricAnomalyRad);
  const eccentricY = centerY - semiMinor * Math.sin(result.eccentricAnomalyRad);
  const periapsisX = centerX + semiMajor;
  const focusX = centerX + focusOffset;

  return (
    <div className="grid gap-4">
      <div className="relative min-h-[360px] overflow-hidden">
        <div className="absolute top-4 left-4 z-10">
          <p className="text-foreground text-sm font-semibold">e = {format(result.eccentricity, 3)}</p>
        </div>

        <svg
          viewBox="0 0 340 260"
          className="absolute inset-0 h-full w-full p-6"
          role="img"
          aria-label="Kepler ellipse"
        >
          <line x1="28" y1={centerY} x2="312" y2={centerY} className="stroke-border" strokeDasharray="4 4" />
          <ellipse
            cx={centerX}
            cy={centerY}
            rx={semiMajor}
            ry={semiMinor}
            className="stroke-border fill-none"
            strokeWidth="2"
          />
          <circle cx={centerX} cy={centerY} r={semiMajor} className="stroke-border/50 fill-none" strokeWidth="1" />
          <path
            d={`M ${periapsisX} ${centerY} A ${semiMajor} ${semiMajor} 0 ${
              result.eccentricAnomalyDeg > 180 ? 1 : 0
            } 0 ${centerX + semiMajor * Math.cos(result.eccentricAnomalyRad)} ${
              centerY - semiMajor * Math.sin(result.eccentricAnomalyRad)
            }`}
            className="stroke-accent fill-none"
            strokeLinecap="round"
            strokeWidth="5"
          />
          <line x1={focusX} y1={centerY} x2={eccentricX} y2={eccentricY} className="stroke-primary" strokeWidth="3" />
          <line
            x1={centerX}
            y1={centerY}
            x2={eccentricX}
            y2={eccentricY}
            className="stroke-border"
            strokeDasharray="5 5"
          />
          <circle cx={focusX} cy={centerY} r="5" className="fill-primary" />
          <circle cx={centerX} cy={centerY} r="4" className="fill-accent" />
          <circle cx={eccentricX} cy={eccentricY} r="8" className="fill-primary" />
          <text x={focusX + 8} y={centerY - 8} className="fill-muted-foreground text-[10px]">
            focus
          </text>
          <text x={eccentricX + 10} y={eccentricY - 10} className="fill-foreground text-[11px] font-semibold">
            spacecraft
          </text>
        </svg>

        <div className="absolute right-4 bottom-4 left-4 grid grid-cols-3 gap-2 text-xs">
          <div className="min-w-0">
            <span className="text-muted-foreground">M</span>
            <p className="text-foreground font-semibold">{format(result.normalizedMeanAnomalyDeg, 2)} deg</p>
          </div>
          <div className="min-w-0">
            <span className="text-muted-foreground">E</span>
            <p className="text-foreground font-semibold">{format(result.eccentricAnomalyDeg, 2)} deg</p>
          </div>
          <div className="min-w-0">
            <span className="text-muted-foreground">nu</span>
            <p className="text-foreground font-semibold">{format(result.trueAnomalyDeg, 2)} deg</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 text-sm sm:grid-cols-3">
        <div>
          <p className="text-muted-foreground text-xs">Mean anomaly</p>
          <p className="text-foreground mt-1 font-semibold">Uniform time angle</p>
        </div>
        <div>
          <p className="text-muted-foreground text-xs">Eccentric anomaly</p>
          <p className="text-foreground mt-1 font-semibold">Auxiliary circle angle</p>
        </div>
        <div>
          <p className="text-muted-foreground text-xs">True anomaly</p>
          <p className="text-foreground mt-1 font-semibold">Focus-to-spacecraft angle</p>
        </div>
      </div>
    </div>
  );
}
