import type { C3EnergyCalculatorResult } from "@packages/backend/tools/logic/c3-energy";
import { ToolArrowMarker } from "../../components/tool-arrow";

export default function C3EnergyCalculatorVisualization({ result: _result }: { result: C3EnergyCalculatorResult }) {
  return (
    <div className="min-w-0">
      <svg
        aria-label="Parking orbit departure burn leading to a hyperbolic escape trajectory and excess velocity"
        className="block aspect-[660/300] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 660 300"
      >
        <defs>
          <ToolArrowMarker id="c3-trajectory-arrow" className="fill-primary" />
          <ToolArrowMarker id="c3-burn-arrow" className="fill-secondary" />
          <radialGradient id="c3-earth-fill" cx="36%" cy="30%" r="72%">
            <stop offset="0%" stopColor="var(--chart-2)" stopOpacity="0.62" />
            <stop offset="100%" stopColor="var(--chart-2)" stopOpacity="0.16" />
          </radialGradient>
        </defs>

        <circle cx="205" cy="166" r="98" className="stroke-border fill-none" strokeDasharray="6 8" strokeWidth="2.5" />
        <circle cx="205" cy="166" r="48" fill="url(#c3-earth-fill)" className="stroke-foreground" strokeWidth="2.5" />
        <path
          d="M 205 68 C 320 66 458 78 575.97 122.69"
          className="stroke-primary fill-none"
          markerEnd="url(#c3-trajectory-arrow)"
          strokeLinecap="butt"
          strokeWidth="4"
        />
        <circle cx="205" cy="68" r="7" className="fill-background stroke-primary" strokeWidth="3" />
        <path
          d="M 213.5 68 C 239.931 67.677 254.18 67.98 268.945 68.323"
          className="stroke-secondary fill-none"
          markerEnd="url(#c3-burn-arrow)"
          strokeLinecap="butt"
          strokeWidth="4"
        />
        <text x="244" y="48" className="fill-secondary text-[15px] font-semibold">
          Injection Burn
        </text>
        <text x="84" y="58" className="fill-muted-foreground text-[15px] font-semibold">
          Parking Orbit
        </text>
        <text x="438" y="72" className="fill-primary text-[15px] font-semibold">
          Departure Hyperbola
        </text>
      </svg>
    </div>
  );
}
