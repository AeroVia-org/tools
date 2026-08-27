import type { RaanDriftResult } from "@packages/backend/tools/logic/raan-drift";
import OrbitPlane3D from "../../components/orbit-plane-3d";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

export default function Visualization({ result }: { result: RaanDriftResult }) {
  return (
    <div className="grid gap-5">
      <div>
        <OrbitPlane3D
          altitudeKm={result.altitudeKm}
          inclinationDeg={result.inclinationDeg}
          mode="raan"
          precessionDegPerDay={result.raanRateDegPerDay}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <div>
          <p className="text-muted-foreground text-xs">Inclination</p>
          <p className="text-foreground mt-1 text-lg font-semibold">{format(result.inclinationDeg, 2)} deg</p>
        </div>
        <div>
          <p className="text-muted-foreground text-xs">Altitude</p>
          <p className="text-foreground mt-1 text-lg font-semibold">{format(result.altitudeKm, 0)} km</p>
        </div>
        <div>
          <p className="text-muted-foreground text-xs">Annual node motion</p>
          <p className="text-foreground mt-1 text-lg font-semibold">{format(result.raanRateDegPerYear, 2)} deg/yr</p>
        </div>
        <div>
          <p className="text-muted-foreground text-xs">Orbit period</p>
          <p className="text-foreground mt-1 text-lg font-semibold">{format(result.orbitalPeriodMinutes, 2)} min</p>
        </div>
      </div>
    </div>
  );
}
