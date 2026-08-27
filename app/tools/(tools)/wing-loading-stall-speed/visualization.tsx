import type { WingLoadingStallSpeedResult } from "@packages/backend/tools/logic/wing-loading-stall-speed";

const format = (value: number, digits = 1) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

export default function WingLoadingStallSpeedVisualization({ result }: { result: WingLoadingStallSpeedResult }) {
  return (
    <div className="min-w-0">
      <svg
        aria-label={`Wing at the stall boundary where maximum lift balances weight at ${format(result.stallSpeedMps)} meters per second`}
        className="block aspect-[640/250] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 640 250"
      >
        <path
          d="M 168 132 C 194 92 330 94 470 128 C 334 132 220 150 168 132 Z"
          className="fill-background stroke-foreground"
          strokeLinejoin="round"
          strokeWidth="3"
        />
        <path d="M 184 132 C 286 120 382 122 454 128" className="stroke-border fill-none" strokeWidth="2" />

        <path d="M 318 88 V 54" className="stroke-primary fill-none" strokeLinecap="round" strokeWidth="5" />
        <path d="M 318 42 L 311 54 H 325 Z" className="fill-primary" />
        <path d="M 318 158 V 206" className="stroke-muted-foreground fill-none" strokeLinecap="round" strokeWidth="5" />
        <path d="M 318 218 L 311 206 H 325 Z" className="fill-muted-foreground" />
        <path d="M 52 134 H 134" className="stroke-primary fill-none" strokeLinecap="round" strokeWidth="4" />
        <path d="M 146 134 L 134 127 V 141 Z" className="fill-primary" />

        <text x="340" y="54" className="fill-primary text-[18px] font-semibold">
          Lmax
        </text>
        <text x="340" y="214" className="fill-muted-foreground text-[18px] font-semibold">
          W
        </text>
        <text x="64" y="118" className="fill-muted-foreground text-[17px]">
          Stall Speed
        </text>
        <text x="492" y="131" className="fill-foreground text-[18px] font-semibold">
          Lmax = W
        </text>
      </svg>
    </div>
  );
}
