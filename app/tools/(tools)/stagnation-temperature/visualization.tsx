import type { StagnationTemperatureResult } from "@packages/backend/tools/logic/stagnation-temperature";

export default function StagnationTemperatureVisualization({ result }: { result: StagnationTemperatureResult }) {
  const isSupersonic = result.mach >= 1;

  return (
    <div className="min-w-0">
      <svg
        aria-label="A streamline slowing to a stagnation point where static temperature becomes total temperature"
        className="block aspect-[640/230] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 640 230"
      >
        <defs>
          <linearGradient id="stagnation-stream" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="var(--chart-2)" />
            <stop offset="78%" stopColor="var(--chart-2)" />
            <stop offset="100%" stopColor="var(--chart-1)" />
          </linearGradient>
          <radialGradient id="stagnation-glow" cx="50%" cy="50%" r="58%">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity="0.34" />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0" />
          </radialGradient>
        </defs>

        <path
          d="M 382 48 C 492 58 492 172 382 182 C 342 158 342 72 382 48 Z"
          className="fill-background stroke-foreground"
          strokeWidth="3"
        />
        <circle cx="358" cy="115" r="48" fill="url(#stagnation-glow)" />

        <path d="M 58 72 H 280 C 320 72 330 48 354 42" className="stroke-primary/35 fill-none" strokeWidth="2" />
        <path d="M 58 158 H 280 C 320 158 330 182 354 188" className="stroke-primary/35 fill-none" strokeWidth="2" />
        <path d="M 58 115 H 358" fill="none" stroke="url(#stagnation-stream)" strokeLinecap="round" strokeWidth="5" />
        <circle cx="358" cy="115" r="7" className="fill-background" stroke="var(--chart-1)" strokeWidth="3" />

        {isSupersonic && (
          <>
            <path d="M 326 44 Q 286 115 326 186" className="stroke-secondary/70 fill-none" strokeWidth="2.5" />
            <text x="250" y="34" className="fill-secondary text-[15px] font-semibold">
              Bow Shock
            </text>
          </>
        )}

        <text x="70" y="101" className="fill-muted-foreground text-[15px]">
          Upstream Flow
        </text>
        <text x="70" y="137" className="fill-foreground text-[19px] font-semibold">
          T, V
        </text>
        <text x="382" y="110" className="fill-foreground text-[19px] font-semibold">
          T₀
        </text>
        <text x="382" y="132" className="fill-foreground text-[17px]">
          V = 0
        </text>
      </svg>
    </div>
  );
}
