import type { DopplerShiftResult } from "@packages/backend/tools/logic/doppler-shift";

const format = (value: number, digits = 1) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

export default function Visualization({ result }: { result: DopplerShiftResult }) {
  const satelliteX = result.closing ? 94 : 266;
  const satelliteY = 84;
  const signalAnchorX = result.closing ? satelliteX + 18 : satelliteX - 18;
  const satelliteRotation = result.closing ? -18 : 18;
  const shiftLabel = result.frequencyShiftHz >= 0 ? "blue shift" : "red shift";
  const terminalX = 180;
  const terminalY = 190;

  return (
    <div className="grid gap-3">
      <svg viewBox="0 0 360 230" className="block h-64 w-full" role="img" aria-label="Doppler pass geometry">
        <path d="M 42 146 Q 180 36 318 146" className="stroke-border fill-none" strokeDasharray="5 6" />
        <path d="M 54 176 Q 180 66 306 176" className="stroke-primary fill-none" strokeWidth="4" />

        <path d="M 136 198 H 224" className="stroke-border" strokeLinecap="round" strokeWidth="2" />
        <path d="M 180 198 V 182" className="stroke-accent" strokeLinecap="round" strokeWidth="3" />
        <path
          d="M 162 182 Q 180 168 198 182"
          className="stroke-accent fill-none"
          strokeLinecap="round"
          strokeWidth="3"
        />
        <circle cx={terminalX} cy={terminalY - 15} r="3" className="fill-accent" />

        <path
          d={`M ${satelliteX} ${satelliteY} L ${terminalX} ${terminalY - 15}`}
          className="stroke-primary"
          strokeDasharray="4 5"
          strokeLinecap="round"
          strokeWidth="2.25"
        />
        {[0, 1, 2].map((item) => {
          const radius = 12 + item * (result.closing ? 9 : 15);
          const sweep = result.closing ? 1 : 0;
          const side = result.closing ? 1 : -1;
          const cx = signalAnchorX + side * (14 + item * 10);
          return (
            <path
              key={item}
              d={`M ${cx} ${satelliteY + 10 - radius * 0.45} A ${radius} ${radius} 0 0 ${sweep} ${cx} ${
                satelliteY + 10 + radius * 0.45
              }`}
              className="stroke-primary fill-none"
              strokeOpacity={0.85 - item * 0.18}
              strokeLinecap="round"
              strokeWidth="2.5"
            />
          );
        })}

        <g transform={`translate(${satelliteX} ${satelliteY}) rotate(${satelliteRotation})`}>
          <rect x="-16" y="-8" width="32" height="16" rx="3" className="fill-primary" />
          <rect x="-40" y="-6" width="22" height="12" rx="2" className="fill-accent/70" />
          <rect x="18" y="-6" width="22" height="12" rx="2" className="fill-accent/70" />
        </g>

        <text x="64" y="44" className="fill-muted-foreground text-[12px]">
          orbit track
        </text>
        <text x="220" y="78" className="fill-muted-foreground text-[12px]">
          pass arc
        </text>
        <text x="136" y="218" className="fill-muted-foreground text-[12px]">
          ground terminal
        </text>
      </svg>

      <div className="grid grid-cols-3 gap-3 text-xs">
        <div>
          <span className="text-muted-foreground">Shift</span>
          <p className="text-foreground font-semibold">{format(result.frequencyShiftKHz, 3)} kHz</p>
        </div>
        <div>
          <span className="text-muted-foreground">Received</span>
          <p className="text-foreground font-semibold">{format(result.receivedFrequencyMHz, 6)} MHz</p>
        </div>
        <div>
          <span className="text-muted-foreground">Sense</span>
          <p className="text-foreground font-semibold">{shiftLabel}</p>
        </div>
      </div>
    </div>
  );
}
