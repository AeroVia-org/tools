import type { HillSphereResult } from "@packages/backend/tools/logic/hill-sphere";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function HillSphereVisualization({ result }: { result: HillSphereResult }) {
  const body = { x: 412, y: 146 };
  const hillRadius = 112;
  const progradeRadius = clamp((result.progradeStableOrbitLimitKm / result.hillRadiusKm) * hillRadius, 36, 72);
  const retrogradeRadius = clamp((result.retrogradeStableOrbitLimitKm / result.hillRadiusKm) * hillRadius, 48, 88);

  return (
    <div className="grid min-w-0 gap-4">
      <svg
        aria-label="Hill sphere around a small body with prograde and retrograde stable satellite limits"
        className="block aspect-[660/300] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 660 300"
      >
        <circle cx="92" cy="146" r="42" className="fill-chart-4/20 stroke-foreground" strokeWidth="2.5" />
        <path
          d={`M 148 ${body.y} H ${body.x - hillRadius - 18}`}
          className="stroke-muted-foreground fill-none"
          strokeDasharray="6 7"
          strokeWidth="2.5"
        />

        <circle
          cx={body.x}
          cy={body.y}
          r={hillRadius}
          className="fill-secondary/5 stroke-secondary"
          strokeDasharray="8 7"
          strokeWidth="3"
        />
        <circle
          cx={body.x}
          cy={body.y}
          r={retrogradeRadius}
          className="stroke-chart-3 fill-none"
          strokeDasharray="5 7"
          strokeWidth="2.5"
        />
        <circle cx={body.x} cy={body.y} r={progradeRadius} className="stroke-primary fill-none" strokeWidth="3" />
        <circle cx={body.x} cy={body.y} r="18" className="fill-background stroke-foreground" strokeWidth="3" />
        <circle
          cx={body.x}
          cy={body.y - progradeRadius}
          r="6"
          className="fill-primary stroke-background"
          strokeWidth="2"
        />
        <circle
          cx={body.x + retrogradeRadius}
          cy={body.y}
          r="6"
          className="fill-chart-3 stroke-background"
          strokeWidth="2"
        />
      </svg>

      <div className="grid grid-cols-2 gap-x-5 gap-y-2 text-sm sm:grid-cols-4">
        <div className="flex min-w-0 items-center gap-2">
          <span aria-hidden className="bg-chart-4/20 border-foreground size-3 shrink-0 rounded-full border-2" />
          <span className="text-muted-foreground min-w-0">Primary Body</span>
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <span aria-hidden className="border-secondary size-3 shrink-0 rounded-full border-2 border-dashed" />
          <span className="text-muted-foreground min-w-0">Hill Boundary</span>
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <span aria-hidden className="border-primary size-3 shrink-0 rounded-full border-2" />
          <span className="text-muted-foreground min-w-0">Prograde Limit</span>
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <span aria-hidden className="border-chart-3 size-3 shrink-0 rounded-full border-2 border-dashed" />
          <span className="text-muted-foreground min-w-0">Retrograde Limit</span>
        </div>
      </div>
    </div>
  );
}
