import type { PolarizationLossResult } from "@packages/backend/tools/logic/polarization-loss";

export default function Visualization({ result }: { result: PolarizationLossResult }) {
  const centerX = 240;
  const centerY = 154;
  const vectorLength = 150;
  const angle = result.mismatchAngleRad;
  const receiveEndX = centerX + vectorLength * Math.cos(angle);
  const receiveEndY = centerY - vectorLength * Math.sin(angle);
  const receiveStartX = centerX - vectorLength * Math.cos(angle);
  const receiveStartY = centerY + vectorLength * Math.sin(angle);
  const projectionLength = vectorLength * Math.cos(angle);
  const projectionEndX = centerX + projectionLength;
  const rejectedEndX = projectionEndX;
  const rejectedEndY = centerY - vectorLength * Math.sin(angle);

  return (
    <div>
      <svg
        viewBox="0 0 520 320"
        className="block h-[360px] w-full"
        role="img"
        aria-label="Polarization vector projection"
      >
        <circle cx={centerX} cy={centerY} r="118" className="stroke-border fill-none" strokeWidth="2" />
        <circle cx={centerX} cy={centerY} r="60" className="stroke-border/60 fill-none" strokeWidth="1.5" />
        <line
          x1="70"
          y1={centerY}
          x2="410"
          y2={centerY}
          className="stroke-border"
          strokeDasharray="6 6"
          strokeWidth="2"
        />

        <line
          x1={centerX - vectorLength}
          y1={centerY}
          x2={centerX + vectorLength}
          y2={centerY}
          className="stroke-primary"
          strokeLinecap="round"
          strokeWidth="8"
        />
        <line
          x1={receiveStartX}
          y1={receiveStartY}
          x2={receiveEndX}
          y2={receiveEndY}
          className="stroke-accent"
          strokeLinecap="round"
          strokeWidth="6"
        />
        <line
          x1={centerX}
          y1={centerY}
          x2={projectionEndX}
          y2={centerY}
          className="stroke-primary"
          strokeLinecap="round"
          strokeWidth="14"
          opacity="0.35"
        />
        <line
          x1={projectionEndX}
          y1={centerY}
          x2={rejectedEndX}
          y2={rejectedEndY}
          className="stroke-destructive/70"
          strokeDasharray="6 6"
          strokeLinecap="round"
          strokeWidth="4"
        />

        <path
          d={`M ${centerX + 54} ${centerY} A 54 54 0 0 0 ${centerX + 54 * Math.cos(angle)} ${
            centerY - 54 * Math.sin(angle)
          }`}
          className="stroke-muted-foreground fill-none"
          strokeDasharray="3 4"
          strokeWidth="2"
        />
        <text x={centerX + 62} y={centerY - 18} className="fill-muted-foreground text-[12px]">
          theta
        </text>
        <text x="88" y={centerY - 16} className="fill-primary text-[12px] font-semibold">
          Tx polarization
        </text>
        <text
          x={Math.min(390, receiveEndX - 42)}
          y={Math.max(34, receiveEndY - 14)}
          className="fill-accent text-[12px] font-semibold"
        >
          Rx polarization
        </text>
        <text x={centerX + 26} y={centerY + 26} className="fill-muted-foreground text-[12px]">
          coupled projection
        </text>
        <text x={projectionEndX + 10} y={(centerY + rejectedEndY) / 2} className="fill-muted-foreground text-[12px]">
          rejected
        </text>
      </svg>
    </div>
  );
}
