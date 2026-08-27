import type { FiniteWingLiftSlopeResult } from "@packages/backend/tools/logic/finite-wing-lift-slope";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@packages/ui/components/ui/chart";
import { CartesianGrid, Line, LineChart, ReferenceDot, XAxis, YAxis } from "recharts";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const DEG_TO_RAD = Math.PI / 180;

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const chartConfig = {
  finiteCl: {
    label: "Finite wing",
    color: "var(--chart-1)",
  },
  airfoilCl: {
    label: "2D airfoil",
    color: "var(--muted-foreground)",
  },
  ellipticCl: {
    label: "Elliptic reference",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

type LiftSlopeDatum = {
  alphaDeg: number;
  finiteCl: number;
  airfoilCl: number;
  ellipticCl: number;
  isReference?: boolean;
};

type LiftSlopeTooltipPayload = Array<{
  dataKey?: string;
  value?: number;
  color?: string;
  payload?: LiftSlopeDatum;
}>;

function LiftSlopeTooltip({ active, payload }: { active?: boolean; payload?: LiftSlopeTooltipPayload }) {
  const point = payload?.[0]?.payload;

  if (!active || !point) {
    return null;
  }

  return (
    <div className="border-border/70 bg-background pointer-events-none min-w-48 rounded-md border px-3 py-2 text-xs shadow-lg">
      <p className="text-foreground font-semibold">{format(point.alphaDeg, 1)} deg Angle of Attack</p>
      <div className="mt-2 grid gap-1">
        {payload?.map((entry) => {
          const label =
            entry.dataKey === "airfoilCl" ? "2D Airfoil" : entry.dataKey === "ellipticCl" ? "Elliptic" : "Finite Wing";
          return (
            <div key={entry.dataKey} className="flex items-center justify-between gap-4">
              <span className="text-muted-foreground flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
                {label}
              </span>
              <span className="text-foreground font-mono font-semibold tabular-nums">
                CL {format(Number(entry.value), 3)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function FiniteWingLiftSlopeVisualization({ result }: { result: FiniteWingLiftSlopeResult }) {
  const alphaMaxDeg = 12;
  const chartData: LiftSlopeDatum[] = Array.from({ length: 25 }, (_, index) => {
    const alphaDeg = (alphaMaxDeg * index) / 24;
    const alphaRad = alphaDeg * DEG_TO_RAD;
    return {
      alphaDeg: Number(alphaDeg.toFixed(2)),
      finiteCl: Number((result.liftSlopePerRad * alphaRad).toFixed(4)),
      airfoilCl: Number((result.airfoilLiftSlopePerRad * alphaRad).toFixed(4)),
      ellipticCl: Number((result.idealEllipticSlopePerRad * alphaRad).toFixed(4)),
      isReference: index === 24,
    };
  });
  const referencePoint = chartData.at(-1);
  const wakeOpacity = Math.min(0.85, 0.35 + result.downwashFactor * 1.8);
  return (
    <div className="grid min-w-0 gap-5">
      <svg
        aria-label="Top view of a finite wing shedding tip vortices and producing downwash"
        className="block aspect-[660/180] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 660 180"
      >
        <defs>
          <ToolArrowMarker id="finite-wing-flow-arrow" className="fill-primary" />
        </defs>
        <ToolArrowLine
          fromX={154}
          fromY={38}
          toX={154}
          toY={112}
          markerId="finite-wing-flow-arrow"
          className="stroke-primary fill-none"
          strokeWidth="3"
        />
        <text x="154" y="24" className="fill-muted-foreground text-[15px]" textAnchor="middle">
          Airflow
        </text>
        <path
          d="M 330 36 C 321 44 319 58 318 70 L 220 84 C 210 86 205 90 212 94 L 316 112 L 318 124 L 306 134 L 306 140 L 330 132 L 354 140 L 354 134 L 342 124 L 344 112 L 448 94 C 455 90 450 86 440 84 L 342 70 C 341 58 339 44 330 36 Z"
          className="fill-background stroke-foreground"
          strokeLinejoin="round"
          strokeWidth="3"
        />
        <path
          d="M 212 94 C 242 116 258 140 240 154 C 222 168 202 152 214 138 C 226 126 246 136 238 150"
          className="stroke-secondary fill-none"
          opacity={wakeOpacity}
          strokeLinecap="round"
          strokeWidth="3"
        />
        <path
          d="M 448 94 C 418 116 402 140 420 154 C 438 168 458 152 446 138 C 434 126 414 136 422 150"
          className="stroke-secondary fill-none"
          opacity={wakeOpacity}
          strokeLinecap="round"
          strokeWidth="3"
        />
        <path
          d="M 278 128 V 158 M 330 128 V 164 M 382 128 V 158"
          className="stroke-secondary/60 fill-none"
          strokeLinecap="round"
          strokeWidth="2.5"
        />
      </svg>

      <ChartContainer config={chartConfig} className="[aspect-ratio:auto] h-[280px] w-full max-w-full min-w-0">
        <LineChart accessibilityLayer data={chartData} margin={{ top: 18, right: 18, bottom: 30, left: 8 }}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="alphaDeg"
            type="number"
            domain={[0, alphaMaxDeg]}
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            tickFormatter={(value) => `${format(Number(value), 0)} deg`}
            label={{ value: "Angle of Attack", position: "insideBottom", offset: -12 }}
          />
          <YAxis tickLine={false} axisLine={false} width={42} tickFormatter={(value) => format(Number(value), 1)} />
          <ChartTooltip
            content={<LiftSlopeTooltip />}
            cursor={{ stroke: "var(--border)", strokeDasharray: "4 5", strokeWidth: 1 }}
            isAnimationActive={false}
          />
          <Line
            type="linear"
            dataKey="airfoilCl"
            name="2D Airfoil"
            stroke="var(--color-airfoilCl)"
            strokeDasharray="7 7"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 5, stroke: "var(--background)", strokeWidth: 2 }}
            isAnimationActive={false}
          />
          <Line
            type="linear"
            dataKey="ellipticCl"
            name="Elliptic Reference"
            stroke="var(--color-ellipticCl)"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 5, stroke: "var(--background)", strokeWidth: 2 }}
            isAnimationActive={false}
          />
          <Line
            type="linear"
            dataKey="finiteCl"
            name="Finite Wing"
            stroke="var(--color-finiteCl)"
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 6, stroke: "var(--background)", strokeWidth: 2.5 }}
            isAnimationActive={false}
          />
          {referencePoint && (
            <ReferenceDot
              x={referencePoint.alphaDeg}
              y={referencePoint.finiteCl}
              r={6}
              fill="var(--background)"
              stroke="var(--color-finiteCl)"
              strokeWidth={3}
            />
          )}
        </LineChart>
      </ChartContainer>

      <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
        <LegendLine color="var(--chart-1)" label="Finite Wing" />
        <LegendLine color="var(--muted-foreground)" label="2D Airfoil" dashed />
        <LegendLine color="var(--chart-2)" label="Elliptic Reference" />
      </div>
    </div>
  );
}

function LegendLine({ color, label, dashed = false }: { color: string; label: string; dashed?: boolean }) {
  return (
    <span className="text-muted-foreground flex items-center gap-2">
      <span
        className={dashed ? "h-0 w-7 border-t-2 border-dashed" : "h-0.5 w-7 rounded-full"}
        style={dashed ? { borderColor: color } : { backgroundColor: color }}
      />
      {label}
    </span>
  );
}
