import type { SecondOrderResponseCalculatorResult } from "@packages/backend/tools/logic/second-order-response";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@packages/ui/components/ui/chart";
import { CartesianGrid, Line, LineChart, ReferenceArea, ReferenceDot, ReferenceLine, XAxis, YAxis } from "recharts";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const chartConfig = {
  response: {
    label: "Response",
    color: "var(--chart-1)",
  },
  envelope: {
    label: "Decay envelope",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

type ResponsePoint = {
  timeS: number;
  response: number;
  upperEnvelope: number | null;
  lowerEnvelope: number | null;
};

type ResponseTooltipPayload = Array<{
  dataKey?: string;
  value?: number;
  payload?: ResponsePoint;
}>;

function ResponseTooltip({ active, payload }: { active?: boolean; payload?: ResponseTooltipPayload }) {
  const point = payload?.[0]?.payload;

  if (!active || !point) {
    return null;
  }

  return (
    <div className="border-border/70 bg-background min-w-48 rounded-md border px-3 py-2 text-xs shadow-lg">
      <p className="text-foreground font-semibold">{format(point.timeS, 3)} s</p>
      <div className="mt-2 grid gap-1">
        {payload
          ?.filter((item) => item.value !== null && item.value !== undefined)
          .map((item) => {
            const label =
              item.dataKey === "upperEnvelope"
                ? "Upper envelope"
                : item.dataKey === "lowerEnvelope"
                  ? "Lower envelope"
                  : "Response";
            return (
              <div key={item.dataKey} className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">{label}</span>
                <span className="text-foreground font-mono font-semibold tabular-nums">
                  {format(Number(item.value), 3)}
                </span>
              </div>
            );
          })}
      </div>
    </div>
  );
}

export default function SecondOrderResponseCalculatorVisualization({
  result,
}: {
  result: SecondOrderResponseCalculatorResult;
}) {
  const finalValue = 1;
  const timeEndS = result.responseSamples.at(-1)?.timeS ?? result.settlingTimeS * 1.35;
  const settlingUpper = finalValue + result.settlingBandFraction;
  const settlingLower = finalValue - result.settlingBandFraction;
  const responseValues = result.responseSamples.flatMap((sample) => [
    sample.response,
    sample.upperEnvelope ?? sample.response,
    sample.lowerEnvelope ?? sample.response,
  ]);
  const minResponse = Math.min(0, settlingLower - 0.08, ...responseValues);
  const maxResponse = Math.max(1.12, settlingUpper + 0.08, ...responseValues);
  const settlingPoint = {
    timeS: result.settlingTimeS,
    response: result.responseAtSettlingTime,
  };
  const peakPoint =
    result.peakTimeS === null || result.peakResponse === null
      ? null
      : {
          timeS: result.peakTimeS,
          response: result.peakResponse,
        };

  return (
    <div className="grid min-w-0 gap-5">
      <div className="min-w-0">
        <ChartContainer
          initialDimension={{ width: 280, height: 340 }}
          config={chartConfig}
          className="[aspect-ratio:auto] h-[340px] w-full max-w-full min-w-0"
        >
          <LineChart
            accessibilityLayer
            data={result.responseSamples}
            margin={{ top: 22, right: 20, bottom: 32, left: 4 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="timeS"
              domain={[0, timeEndS]}
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              type="number"
              tickFormatter={(value) => `${format(Number(value), 1)} s`}
            />
            <YAxis
              domain={[minResponse, maxResponse]}
              tickLine={false}
              axisLine={false}
              width={50}
              tickFormatter={(value) => format(Number(value), 1)}
            />
            <ReferenceArea
              x1={0}
              x2={timeEndS}
              y1={settlingLower}
              y2={settlingUpper}
              fill="var(--chart-2)"
              fillOpacity={0.12}
              ifOverflow="extendDomain"
            />
            <ReferenceLine y={finalValue} stroke="var(--muted-foreground)" strokeDasharray="6 7" strokeWidth={1.5} />
            <ReferenceLine y={settlingUpper} stroke="var(--chart-2)" strokeDasharray="3 8" strokeWidth={1.5} />
            <ReferenceLine y={settlingLower} stroke="var(--chart-2)" strokeDasharray="3 8" strokeWidth={1.5} />
            <ReferenceLine x={result.settlingTimeS} stroke="var(--chart-2)" strokeDasharray="6 7" strokeWidth={2} />
            <ChartTooltip
              content={<ResponseTooltip />}
              cursor={{ stroke: "var(--border)", strokeDasharray: "4 4", strokeWidth: 1 }}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="upperEnvelope"
              name="Envelope"
              stroke="var(--color-envelope)"
              strokeDasharray="7 7"
              strokeWidth={1.8}
              dot={false}
              activeDot={false}
              connectNulls={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="lowerEnvelope"
              name="Envelope"
              stroke="var(--color-envelope)"
              strokeDasharray="7 7"
              strokeWidth={1.8}
              dot={false}
              activeDot={false}
              connectNulls={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="response"
              name="Response"
              stroke="var(--color-response)"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 6, stroke: "var(--background)", strokeWidth: 2 }}
              isAnimationActive={false}
            />
            {peakPoint && (
              <ReferenceDot
                x={peakPoint.timeS}
                y={peakPoint.response}
                r={7}
                fill="var(--background)"
                stroke="var(--color-response)"
                strokeWidth={3}
              />
            )}
            <ReferenceDot
              x={settlingPoint.timeS}
              y={settlingPoint.response}
              r={6}
              fill="var(--chart-2)"
              stroke="var(--background)"
              strokeWidth={2}
            />
          </LineChart>
        </ChartContainer>
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
        <span className="text-muted-foreground">
          <span className="mr-2 inline-block h-0.5 w-5 align-middle" style={{ backgroundColor: "var(--chart-1)" }} />
          Response
        </span>
        <span style={{ color: "var(--chart-2)" }}>
          <span className="mr-2 inline-block h-2 w-5 align-middle" style={{ backgroundColor: "var(--chart-2)" }} />
          +/- {format(result.settlingBandPercent, 1)}% band
        </span>
        <span style={{ color: "var(--chart-3)" }}>
          <span className="mr-2 inline-block h-0.5 w-5 align-middle" style={{ backgroundColor: "var(--chart-3)" }} />
          Decay envelope
        </span>
      </div>
    </div>
  );
}
