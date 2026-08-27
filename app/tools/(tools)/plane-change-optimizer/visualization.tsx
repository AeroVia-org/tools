import type { PlaneChangeResult } from "@packages/backend/tools/logic/plane-change-optimizer";

const format = (value: number, digits = 1) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

export default function Visualization({ result }: { result: PlaneChangeResult }) {
  const planeAngle = Math.min(70, Math.max(-70, result.planeChangeAngleDeg));

  return (
    <div className="grid gap-5">
      <div className="grid gap-5 lg:grid-cols-[1fr_0.85fr]">
        <div className="relative min-h-72 overflow-hidden">
          <div className="absolute top-4 left-4 z-10">
            <p className="text-foreground text-sm font-semibold">
              {format(result.planeChangeAngleDeg, 2)} deg between planes
            </p>
          </div>

          <svg
            viewBox="0 0 360 240"
            className="absolute inset-0 h-full w-full"
            role="img"
            aria-label="Plane change geometry"
          >
            <ellipse cx="180" cy="132" rx="118" ry="42" className="stroke-primary fill-none" strokeWidth="5" />
            <g transform={`rotate(${planeAngle} 180 132)`}>
              <ellipse cx="180" cy="132" rx="118" ry="42" className="stroke-accent fill-none" strokeWidth="5" />
              <circle cx="282" cy="132" r="7" className="fill-accent" />
            </g>
            <circle cx="180" cy="132" r="20" className="fill-background stroke-border" strokeWidth="2" />
            <path d="M 172 132 H 188" className="stroke-primary" strokeLinecap="round" strokeWidth="4" />
            <path d="M 180 124 V 140" className="stroke-primary" strokeLinecap="round" strokeWidth="4" />
            <path d="M 258 118 L 290 104 L 278 136 Z" className="fill-accent opacity-80" />
          </svg>

          <div className="absolute right-4 bottom-4 left-4 grid grid-cols-3 gap-2 text-xs">
            <div className="min-w-0">
              <span className="text-muted-foreground">Burn speed</span>
              <p className="text-foreground font-semibold">{format(result.burnVelocityKms, 3)} km/s</p>
            </div>
            <div className="min-w-0">
              <span className="text-muted-foreground">Delta-v</span>
              <p className="text-foreground font-semibold">{format(result.deltaVKms, 3)} km/s</p>
            </div>
            <div className="min-w-0">
              <span className="text-muted-foreground">Velocity fraction</span>
              <p className="text-foreground font-semibold">{format(result.velocityFraction, 3)}</p>
            </div>
          </div>
        </div>

        <div className="grid content-start gap-4">
          <div>
            <p className="text-muted-foreground text-sm">Delta-v burden</p>
            <p className="text-foreground mt-1 text-2xl font-bold">{format(result.deltaVMs, 1)} m/s</p>
            <p className="text-muted-foreground text-xs">
              {format(result.velocityFraction * 100, 1)}% of the local orbital speed.
            </p>
          </div>

          <div>
            <p className="text-foreground text-sm font-medium">Why low speed helps</p>
            <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
              Plane-change cost scales with burn speed, so performing the rotation near apoapsis can reduce delta-v.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
