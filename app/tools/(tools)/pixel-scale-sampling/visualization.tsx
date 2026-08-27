import type { PixelScaleSamplingResult } from "@packages/backend/tools/logic/pixel-scale-sampling";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

export default function Visualization({ result }: { result: PixelScaleSamplingResult }) {
  const diskRadius = Math.max(18, Math.min(68, result.samplingPixelsPerFwhm * 14));

  return (
    <div className="grid min-w-0 gap-4">
      <svg viewBox="0 0 320 240" className="block h-[280px] w-full" role="img" aria-label="Pixel sampling grid">
        {Array.from({ length: 7 }).map((_, i) => (
          <g key={i}>
            <line x1={70 + i * 28} y1="44" x2={70 + i * 28} y2="212" className="stroke-border" />
            <line x1="70" y1={44 + i * 28} x2="238" y2={44 + i * 28} className="stroke-border" />
          </g>
        ))}
        <circle cx="154" cy="128" r={diskRadius} className="fill-primary/20 stroke-primary" strokeWidth="4" />
        <circle cx="154" cy="128" r="5" className="fill-accent" />
        <line
          x1={154 - diskRadius}
          y1="128"
          x2={154 + diskRadius}
          y2="128"
          className="stroke-primary"
          strokeDasharray="5 5"
          strokeWidth="2"
        />
        <text
          x="154"
          y={Math.max(34, 118 - diskRadius)}
          textAnchor="middle"
          className="fill-primary text-[13px] font-semibold"
        >
          FWHM {format(result.samplingPixelsPerFwhm, 2)} px
        </text>
      </svg>

      <div className="grid gap-3 text-sm sm:grid-cols-3">
        <div>
          <p className="text-muted-foreground">Pixel scale</p>
          <p className="text-foreground mt-1 font-semibold tabular-nums">
            {format(result.pixelScaleArcsecPerPixel, 3)} arcsec/px
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Seeing disk</p>
          <p className="text-foreground mt-1 font-semibold tabular-nums">
            {format(result.samplingPixelsPerFwhm, 2)} px/FWHM
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Sampling class</p>
          <p className="text-foreground mt-1 font-semibold capitalize">{result.samplingClass.replace("-", " ")}</p>
        </div>
      </div>
    </div>
  );
}
