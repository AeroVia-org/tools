import type { DroneFlightTimeResult } from "@packages/backend/tools/logic/drone-flight-time-estimator";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

export default function Visualization({ result }: { result: DroneFlightTimeResult }) {
  const usablePercent = Math.max(0, 100 - result.reservePercent);

  return (
    <div className="grid gap-5">
      <div className="grid gap-5 lg:grid-cols-[1fr_0.9fr]">
        <div>
          <div>
            <p className="text-foreground text-sm font-semibold">Battery endurance budget</p>
            <p className="text-muted-foreground mt-1 text-sm">{format(result.estimatedFlightTimeMinutes, 2)} minutes</p>
          </div>

          <svg viewBox="0 0 340 240" className="mt-3 h-60 w-full" role="img" aria-label="Drone battery endurance">
            <path d="M 170 66 L 224 124 L 170 182 L 116 124 Z" className="fill-default stroke-border" strokeWidth="2" />
            <circle cx="94" cy="124" r="30" className="fill-card stroke-primary" strokeWidth="5" />
            <circle cx="246" cy="124" r="30" className="fill-card stroke-primary" strokeWidth="5" />
            <circle cx="170" cy="48" r="28" className="fill-card stroke-accent" strokeWidth="5" />
            <circle cx="170" cy="200" r="28" className="fill-card stroke-accent" strokeWidth="5" />
            <rect
              x="130"
              y="101"
              width="80"
              height="46"
              rx="6"
              className="fill-primary/20 stroke-primary"
              strokeWidth="3"
            />
            <rect x="210" y="114" width="9" height="20" rx="2" className="fill-primary" />
            <rect
              x="138"
              y="109"
              width={Math.max(4, usablePercent * 0.64)}
              height="30"
              rx="3"
              className="fill-primary"
            />
            <text x="142" y="129" className="fill-primary-foreground text-[11px] font-semibold">
              usable
            </text>
          </svg>

          <div className="mt-3 grid grid-cols-3 gap-3 text-xs">
            <div>
              <span className="text-muted-foreground">energy</span>
              <p className="text-foreground font-semibold">{format(result.totalEnergyWh, 1)} Wh</p>
            </div>
            <div>
              <span className="text-muted-foreground">usable</span>
              <p className="text-foreground font-semibold">{format(result.usableEnergyWh, 1)} Wh</p>
            </div>
            <div>
              <span className="text-muted-foreground">reserve</span>
              <p className="text-foreground font-semibold">{format(result.reservePercent, 0)}%</p>
            </div>
          </div>
        </div>

        <div className="grid content-start gap-4">
          <div>
            <p className="text-muted-foreground text-sm">Usable battery</p>
            <p className="text-foreground mt-1 text-2xl font-bold">{format(usablePercent, 0)}%</p>
            <p className="text-muted-foreground text-xs">{format(result.usableEnergyWh, 1)} Wh after reserve.</p>
          </div>
          <div>
            <p className="text-muted-foreground text-sm">Estimated endurance</p>
            <p className="text-foreground mt-1 text-2xl font-bold">
              {format(result.estimatedFlightTimeMinutes, 2)} min
            </p>
            <p className="text-muted-foreground text-xs">Usable energy divided by average electrical load.</p>
          </div>
          <div>
            <p className="text-muted-foreground text-sm">Energy burn rate</p>
            <p className="text-foreground mt-1 text-2xl font-bold">{format(result.energyUseWhPerMinute, 2)} Wh/min</p>
            <p className="text-muted-foreground text-xs">Based on average electrical power.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
