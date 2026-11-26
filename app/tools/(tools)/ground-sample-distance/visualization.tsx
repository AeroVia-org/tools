import { useToolUnits } from "../../components/use-tool-units";
import type { GroundSampleDistanceResult } from "@packages/backend/tools/logic/ground-sample-distance";

export default function Visualization({ result }: { result: GroundSampleDistanceResult }) {
  const displayUnits = useToolUnits();
  const cellSizeM = result.gsdCmPerPixel / 100;

  return (
    <div className="grid gap-5">
      <div className="grid gap-5 lg:grid-cols-[1fr_0.9fr]">
        <div>
          <div>
            <p className="text-foreground text-sm font-semibold">Nadir imaging footprint</p>
            <p className="text-muted-foreground mt-1 text-sm">
              {displayUnits.format(result.gsdCmPerPixel, "cm/px", 2)}
            </p>
          </div>

          <svg viewBox="0 0 340 260" className="mt-3 h-64 w-full" role="img" aria-label="Aerial imaging footprint">
            <path d="M 170 34 L 82 206 H 258 Z" className="fill-primary/10 stroke-primary" strokeWidth="3" />
            <rect
              x="82"
              y="164"
              width="176"
              height="70"
              rx="5"
              className="fill-default stroke-border"
              strokeWidth="2"
            />
            <path
              d="M 104 184 H 236 M 104 204 H 236 M 126 172 V 226 M 170 172 V 226 M 214 172 V 226"
              className="stroke-border/70"
              strokeWidth="1"
            />
            <path d="M 148 42 H 192 L 182 62 H 158 Z" className="fill-primary" />
            <circle cx="170" cy="68" r="8" className="fill-accent" />
            <line x1="170" y1="76" x2="170" y2="206" className="stroke-accent" strokeDasharray="5 5" strokeWidth="3" />
            <text x="182" y="132" className="fill-muted-foreground text-[11px]">
              altitude
            </text>
          </svg>

          <div className="mt-3 grid grid-cols-3 gap-3 text-xs">
            <div>
              <span className="text-muted-foreground">altitude</span>
              <p className="text-foreground font-semibold">{displayUnits.format(result.altitudeM, "m", 0)}</p>
            </div>
            <div>
              <span className="text-muted-foreground">width</span>
              <p className="text-foreground font-semibold">{displayUnits.format(result.footprintWidthM, "m", 1)}</p>
            </div>
            <div>
              <span className="text-muted-foreground">height</span>
              <p className="text-foreground font-semibold">{displayUnits.format(result.footprintHeightM, "m", 1)}</p>
            </div>
          </div>
        </div>

        <div>
          <div className="mb-3">
            <p className="text-foreground text-sm font-semibold">One pixel on the ground</p>
            <p className="text-muted-foreground mt-1 text-sm">
              {displayUnits.format(result.gsdCmPerPixel, "cm/px", 2)} across a{" "}
              {displayUnits.format(result.footprintWidthM, "m", 1)} x{" "}
              {displayUnits.format(result.footprintHeightM, "m", 1)} footprint
            </p>
          </div>
          <svg aria-label="Ground sample pixel grid" className="h-56 w-full" role="img" viewBox="0 0 340 250">
            <rect x="44" y="32" width="252" height="172" rx="6" className="fill-default stroke-border" />
            <path
              d="M 86 32 V 204 M 128 32 V 204 M 170 32 V 204 M 212 32 V 204 M 254 32 V 204 M 44 75 H 296 M 44 118 H 296 M 44 161 H 296"
              className="stroke-border/70"
            />
            <rect
              x="128"
              y="75"
              width="42"
              height="43"
              rx="3"
              className="fill-primary/15 stroke-primary"
              strokeWidth="3"
            />
            <path d="M 128 126 H 170" className="stroke-primary" strokeWidth="2" />
            <text x="149" y="144" textAnchor="middle" className="fill-muted-foreground text-[11px]">
              {displayUnits.format(cellSizeM, "m", 3)}
            </text>
            <text x="170" y="230" textAnchor="middle" className="fill-muted-foreground text-[12px]">
              footprint area {displayUnits.format(result.footprintAreaHectares, "ha", 3)}
            </text>
          </svg>
          <div className="mt-3">
            <span className="text-muted-foreground text-xs">swath diagonal</span>
            <p className="text-foreground text-lg font-semibold">
              {displayUnits.format(result.swathDiagonalM, "m", 1)}
            </p>
            <p className="text-muted-foreground text-xs">Nadir, flat-ground estimate</p>
          </div>
        </div>
      </div>
    </div>
  );
}
