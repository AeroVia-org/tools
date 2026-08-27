import type { UavBatterySizingResult } from "@packages/backend/tools/logic/battery-sizing-uav";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

export default function Visualization({ result }: { result: UavBatterySizingResult }) {
  const reserveWidth = Math.min(100, Math.max(0, result.reservePercent));
  const usableWidth = 100 - reserveWidth;

  return (
    <div className="grid gap-5">
      <div className="grid gap-5 lg:grid-cols-[1fr_0.9fr]">
        <div>
          <p className="text-foreground text-sm font-semibold">Required pack energy</p>
          <p className="text-muted-foreground mt-1 text-sm">{format(result.requiredPackEnergyWh, 2)} Wh pack</p>

          <div className="mt-10">
            <div className="border-border bg-background relative h-24 overflow-hidden rounded-lg border">
              <div className="bg-primary h-full" style={{ width: `${usableWidth}%` }} />
              <div className="bg-accent absolute top-0 right-0 h-full" style={{ width: `${reserveWidth}%` }} />
              <div className="text-primary-foreground absolute inset-0 flex items-center justify-center text-sm font-semibold">
                {format(result.requiredCapacityAh, 2)} Ah
              </div>
            </div>
            <div className="mt-3 flex justify-between text-xs">
              <span className="text-muted-foreground">usable mission energy</span>
              <span className="text-muted-foreground">reserve</span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 text-xs">
            <div>
              <span className="text-muted-foreground">capacity</span>
              <p className="text-foreground font-semibold">{format(result.requiredCapacityMah, 0)} mAh</p>
            </div>
            <div>
              <span className="text-muted-foreground">current</span>
              <p className="text-foreground font-semibold">{format(result.averageCurrentA, 1)} A</p>
            </div>
            <div>
              <span className="text-muted-foreground">C max</span>
              <p className="text-foreground font-semibold">{format(result.maximumContinuousCurrentA, 1)} A</p>
            </div>
          </div>
        </div>

        <div className="grid content-start gap-4">
          <div>
            <p className="text-muted-foreground text-sm">C-rating headroom</p>
            <p className="text-foreground mt-1 text-2xl font-bold">{format(result.cRatingMargin, 2)}</p>
            <p className="text-muted-foreground text-xs">
              {format(result.maximumContinuousCurrentA, 1)} A available for {format(result.averageCurrentA, 1)} A
              average.
            </p>
          </div>
          <div>
            <p className="text-muted-foreground text-sm">Continuous-current check</p>
            <p className="text-foreground mt-1 text-2xl font-bold">
              {result.cRatingAdequate ? "Adequate" : "Undersized"}
            </p>
            <p className="text-muted-foreground text-xs">Compares C-rating current with average current only.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
