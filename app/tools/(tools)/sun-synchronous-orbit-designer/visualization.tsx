import type { SunSynchronousOrbitResult } from "@packages/backend/tools/logic/sun-synchronous-orbit-designer";
import OrbitPlane3D from "../../components/orbit-plane-3d";

interface SunSynchronousOrbitVisualizationProps {
  result: SunSynchronousOrbitResult;
}

export function SunSynchronousOrbitVisualization({ result }: SunSynchronousOrbitVisualizationProps) {
  return (
    <div className="grid gap-5">
      <p className="text-muted-foreground text-sm">
        A retrograde orbit uses J2 precession to rotate its node line with the Sun, preserving nearly constant local
        solar time.
      </p>

      <OrbitPlane3D
        altitudeKm={result.altitudeKm}
        inclinationDeg={result.inclinationDeg}
        mode="sun-sync"
        precessionDegPerDay={result.nodalPrecessionDegPerDay}
      />
    </div>
  );
}
