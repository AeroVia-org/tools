"use client";

import { useToolUnits } from "../../components/use-tool-units";
import type { BeamBendingResult } from "@packages/backend/tools/logic/beam-bending-deflection";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@packages/ui/components/ui/chart";
import { CartesianGrid, LabelList, Line, LineChart, ReferenceDot, ReferenceLine, XAxis, YAxis } from "recharts";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

const chartConfig = {
  shear: {
    label: "Shear",
    color: "var(--chart-1)",
  },
  moment: {
    label: "Moment",
    color: "var(--chart-2)",
  },
  deflection: {
    label: "Deflection",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

type ChartDatum = {
  xM: number;
  shear: number;
  moment: number;
  deflection: number;
};

function findPeak(data: ChartDatum[], key: "shear" | "moment" | "deflection") {
  return data.reduce((peak, point) => (Math.abs(point[key]) > Math.abs(peak[key]) ? point : peak), data[0]);
}

type ResponseTooltipPayload = Array<{
  payload?: ChartDatum;
}>;

function ResponseTooltip({
  active,
  payload,
  dataKey,
  title,
  unit,
  digits,
}: {
  active?: boolean;
  payload?: ResponseTooltipPayload;
  dataKey: "shear" | "moment" | "deflection";
  title: string;
  unit: string;
  digits: number;
}) {
  const displayUnits = useToolUnits();
  const point = payload?.[0]?.payload;

  if (!active || !point) {
    return null;
  }

  return (
    <div className="border-border/70 bg-background pointer-events-none min-w-44 rounded-md border px-3 py-2 text-xs shadow-lg">
      <p className="text-foreground font-semibold">x = {displayUnits.format(point.xM, "m", 2)}</p>
      <p className="text-foreground mt-1 font-mono text-sm font-semibold tabular-nums">
        {displayUnits.format(point[dataKey], unit, digits)}
      </p>
      <p className="text-muted-foreground mt-1">{title}</p>
    </div>
  );
}

function LoadDiagram({ result }: { result: BeamBendingResult }) {
  const displayUnits = useToolUnits();
  const supportLeft = 64;
  const supportRight = 456;
  const midSpan = (supportLeft + supportRight) / 2;
  const beamY = 150;
  const beamStroke = 12;
  const deflectionScale = Math.min(48, Math.max(10, result.maxDeflectionMm * 14));
  const deflectedPath = `M ${supportLeft} ${beamY} C ${supportLeft + 110} ${beamY + deflectionScale} ${
    supportRight - 110
  } ${beamY + deflectionScale} ${supportRight} ${beamY}`;
  const isPointLoad = result.loadCase === "center-point-load";
  const rollerRadius = 10;
  const rollerY = beamY + beamStroke / 2 + rollerRadius;

  return (
    <div className="min-w-0">
      <div className="mb-4 flex min-w-0 flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h3 className="text-foreground min-w-0 text-xl font-semibold break-words">
          Simply supported beam with symmetric loading
        </h3>
        <p className="text-muted-foreground text-sm">L = {displayUnits.format(result.spanM, "m", 2)}</p>
      </div>

      <svg
        viewBox="0 0 520 260"
        className="bg-background h-[300px] w-full rounded-md"
        role="img"
        aria-label="Simply supported beam load diagram"
      >
        <defs>
          <ToolArrowMarker id="beam-arrow" className="fill-destructive" />
        </defs>

        <line
          x1={supportLeft}
          y1={beamY}
          x2={supportRight}
          y2={beamY}
          className="stroke-border"
          strokeLinecap="round"
          strokeWidth={beamStroke}
        />
        <path d={deflectedPath} className="stroke-primary fill-none" strokeLinecap="round" strokeWidth="5" />

        <path
          d={`M ${supportLeft - 18} ${beamY + 36} H ${supportLeft + 18} L ${supportLeft} ${beamY + 6} Z`}
          className="fill-accent"
        />
        <circle cx={supportRight - 12} cy={rollerY} r={rollerRadius} className="fill-accent" />
        <circle cx={supportRight + 12} cy={rollerY} r={rollerRadius} className="fill-accent" />
        <line
          x1={supportLeft - 30}
          y1={beamY + 46}
          x2={supportRight + 34}
          y2={beamY + 46}
          className="stroke-border"
          strokeLinecap="round"
          strokeWidth="3"
        />

        {isPointLoad ? (
          <>
            <ToolArrowLine
              fromX={midSpan}
              fromY={beamY - 98}
              toX={midSpan}
              toY={beamY - 18}
              markerId="beam-arrow"
              className="stroke-destructive"
              strokeWidth="4"
            />
            <text x={midSpan + 14} y={beamY - 62} className="fill-muted-foreground text-[13px]">
              P = {displayUnits.format((result.pointLoadN ?? 0) / 1000, "kN", 2)}
            </text>
          </>
        ) : (
          <>
            <line
              x1={supportLeft + 18}
              y1={beamY - 78}
              x2={supportRight - 18}
              y2={beamY - 78}
              className="stroke-destructive"
              strokeLinecap="round"
              strokeWidth="3"
            />
            {Array.from({ length: 10 }).map((_, index) => {
              const x = supportLeft + 22 + index * ((supportRight - supportLeft - 44) / 9);
              return (
                <ToolArrowLine
                  key={x}
                  fromX={x}
                  fromY={beamY - 78}
                  toX={x}
                  toY={beamY - 18}
                  markerId="beam-arrow"
                  className="stroke-destructive"
                  strokeWidth="3"
                />
              );
            })}
            <text x={midSpan - 64} y={beamY - 94} className="fill-muted-foreground text-[13px]">
              w = {displayUnits.format((result.uniformLoadNPerM ?? 0) / 1000, "kN/m", 2)}
            </text>
          </>
        )}

        <text x={supportLeft - 18} y={beamY + 72} className="fill-muted-foreground text-[12px]">
          pin
        </text>
        <text x={supportRight - 18} y={beamY + 72} className="fill-muted-foreground text-[12px]">
          roller
        </text>
        <text x={midSpan - 62} y={beamY + deflectionScale + 26} className="fill-primary text-[12px] font-semibold">
          deflected shape, scaled
        </text>
      </svg>
    </div>
  );
}

function ResponseChart({
  data,
  dataKey,
  title,
  unit,
  color,
  peak,
  digits,
}: {
  data: ChartDatum[];
  dataKey: "shear" | "moment" | "deflection";
  title: string;
  unit: string;
  color: string;
  peak: ChartDatum;
  digits: number;
}) {
  const displayUnits = useToolUnits();
  return (
    <div className="min-w-0">
      <div className="mb-2 flex min-w-0 items-baseline justify-between gap-4">
        <h4 className="text-foreground text-sm font-semibold">{title}</h4>
        <p className="text-muted-foreground min-w-0 text-right text-xs">
          peak {displayUnits.format(Math.abs(peak[dataKey]), unit, digits)}
        </p>
      </div>
      <div className="relative min-w-0">
        <ChartContainer config={chartConfig} className="h-[210px] w-full max-w-full min-w-0">
          <LineChart accessibilityLayer data={data} margin={{ top: 20, right: 18, bottom: 18, left: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="xM"
              type="number"
              domain={[0, "dataMax"]}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) =>
                displayUnits.value(Number(value), "m").toLocaleString(undefined, { maximumFractionDigits: 1 })
              }
              label={{ value: `position x (${displayUnits.unit("m")})`, position: "insideBottom", offset: -8 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={42}
              tickFormatter={(value) => `${format(displayUnits.value(Number(value), unit), digits)}`}
            />
            <ReferenceLine y={0} stroke="var(--border)" strokeDasharray="4 5" />
            <ReferenceDot x={peak.xM} y={peak[dataKey]} r={5} fill="var(--background)" stroke={color} strokeWidth={2} />
            <ChartTooltip
              content={<ResponseTooltip dataKey={dataKey} digits={digits} title={title} unit={unit} />}
              cursor={{ stroke: "var(--border)", strokeDasharray: "4 5", strokeWidth: 1 }}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey={dataKey}
              stroke={color}
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 5, stroke: "var(--background)", strokeWidth: 2 }}
              isAnimationActive={false}
            >
              <LabelList
                dataKey={dataKey}
                content={(props) => {
                  const { x, y, index, value } = props;
                  if (index !== data.length - 1 || typeof x !== "number" || typeof y !== "number") return null;
                  return (
                    <text x={x - 6} y={y - 10} className="fill-muted-foreground text-[11px]" textAnchor="end">
                      {displayUnits.format(Number(value), unit, digits)}
                    </text>
                  );
                }}
              />
            </Line>
          </LineChart>
        </ChartContainer>
      </div>
    </div>
  );
}

export default function Visualization({ result }: { result: BeamBendingResult }) {
  const displayUnits = useToolUnits();
  const data = result.diagramPoints.map((point) => ({
    deflection: Number((point.deflectionM * 1000).toFixed(5)),
    moment: Number((point.momentNm / 1000).toFixed(5)),
    shear: Number((point.shearN / 1000).toFixed(5)),
    xM: Number((point.xOverL * result.spanM).toFixed(4)),
  }));
  const peakShear = findPeak(data, "shear");
  const peakMoment = findPeak(data, "moment");
  const peakDeflection = findPeak(data, "deflection");

  return (
    <div className="grid min-w-0 gap-5">
      <LoadDiagram result={result} />

      <div className="min-w-0">
        <div className="mb-4">
          <h3 className="text-foreground text-xl font-semibold">Shear, moment, and deflection along the span</h3>
          <p className="text-muted-foreground mt-2 text-sm">Peaks are marked directly on each curve.</p>
        </div>

        <div className="grid min-w-0 gap-5">
          <ResponseChart
            color="var(--color-shear)"
            data={data}
            dataKey="shear"
            digits={3}
            peak={peakShear}
            title="Shear force"
            unit="kN"
          />
          <ResponseChart
            color="var(--color-moment)"
            data={data}
            dataKey="moment"
            digits={3}
            peak={peakMoment}
            title="Bending moment"
            unit="kN m"
          />
          <ResponseChart
            color="var(--color-deflection)"
            data={data}
            dataKey="deflection"
            digits={3}
            peak={peakDeflection}
            title="Downward deflection"
            unit="mm"
          />
        </div>
      </div>

      <div className="grid min-w-0 gap-4 sm:grid-cols-4">
        <div className="min-w-0">
          <p className="text-muted-foreground text-xs">Left reaction</p>
          <p className="text-foreground mt-1 text-lg font-semibold break-words">
            {displayUnits.format(result.leftReactionN / 1000, "kN", 3)}
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-muted-foreground text-xs">Right reaction</p>
          <p className="text-foreground mt-1 text-lg font-semibold break-words">
            {displayUnits.format(result.rightReactionN / 1000, "kN", 3)}
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-muted-foreground text-xs">EI</p>
          <p className="text-foreground mt-1 text-lg font-semibold break-words">
            {displayUnits.format(result.stiffnessParameterNm2 / 1000, "kN m2", 1)}
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-muted-foreground text-xs">Span</p>
          <p className="text-foreground mt-1 text-lg font-semibold break-words">
            {displayUnits.format(result.spanM, "m", 2)}
          </p>
        </div>
      </div>
    </div>
  );
}
