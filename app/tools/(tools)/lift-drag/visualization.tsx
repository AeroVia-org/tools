"use client";

import { useToolUnits } from "../../components/use-tool-units";
import { generateNaca4Airfoil } from "@packages/backend/tools/logic/airfoil-generator-naca";
import type { LiftDragResult } from "@packages/backend/tools/logic/lift-drag";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@packages/ui/components/ui/chart";
import { CartesianGrid, Line, LineChart, ReferenceDot, ReferenceLine, XAxis, YAxis } from "recharts";
import { ToolArrowMarker } from "../../components/tool-arrow";

interface LiftDragVisualizationProps {
  result: LiftDragResult;
  curve: Array<{ angleOfAttack: number; cl: number; cd: number; clCd: number; lift: number; drag: number }>;
  angleOfAttack: number;
  airfoilType?: string;
}

const chartConfig = {
  cl: {
    label: "CL",
    color: "var(--chart-1)",
  },
  cd: {
    label: "CD",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

type CoefficientChartDatum = {
  angleOfAttack: number;
  cl: number;
  cd: number;
  clCd: number;
  lift: number;
  drag: number;
};

type CoefficientTooltipPayload = Array<{
  payload?: CoefficientChartDatum;
}>;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function format(value: number, digits = 2) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);
}

function rotatePoint(point: { x: number; y: number }, angleRadians: number) {
  return {
    x: point.x * Math.cos(angleRadians) - point.y * Math.sin(angleRadians),
    y: point.x * Math.sin(angleRadians) + point.y * Math.cos(angleRadians),
  };
}

function buildPath(points: Array<{ x: number; y: number }>) {
  return points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
    .join(" ");
}

function liftArrowHeadPath(tipX: number, tipY: number, length = 20, halfWidth = 8) {
  return `M ${tipX} ${tipY} L ${tipX - halfWidth} ${tipY + length} L ${tipX + halfWidth} ${tipY + length} Z`;
}

function dragArrowHeadPath(tipX: number, tipY: number, length = 20, halfWidth = 8) {
  return `M ${tipX} ${tipY} L ${tipX + length} ${tipY - halfWidth} L ${tipX + length} ${tipY + halfWidth} Z`;
}

function airfoilCodeFromType(airfoilType?: string) {
  const fourDigitCode = airfoilType?.match(/naca-?(\d{4})$/i)?.[1];
  return fourDigitCode ?? "2412";
}

function normalizeCoefficientDatum(point: CoefficientChartDatum): CoefficientChartDatum {
  return {
    angleOfAttack: Number(point.angleOfAttack.toFixed(2)),
    cl: Number(point.cl.toFixed(4)),
    cd: Number(point.cd.toFixed(5)),
    clCd: Number(point.clCd.toFixed(2)),
    lift: Number(point.lift.toFixed(0)),
    drag: Number(point.drag.toFixed(0)),
  };
}

function CoefficientChartTooltip({ active, payload }: { active?: boolean; payload?: CoefficientTooltipPayload }) {
  const point = payload?.[0]?.payload;

  if (!active || !point) {
    return null;
  }

  return (
    <div
      className="border-border/70 bg-background pointer-events-none min-w-44 rounded-md border px-3 py-2 text-xs shadow-lg"
      role="status"
    >
      <p className="text-foreground font-semibold">α {format(point.angleOfAttack, 1)}°</p>
      <p className="text-muted-foreground mt-1">CL {format(point.cl, 3)}</p>
      <p className="text-muted-foreground mt-1">CD {format(point.cd, 4)}</p>
      <p className="text-muted-foreground mt-1">L/D {format(point.clCd, 1)}</p>
    </div>
  );
}

function interpolateCoefficientPoint(points: CoefficientChartDatum[], angleOfAttack: number) {
  const firstPoint = points[0];
  const lastPoint = points.at(-1);

  if (!firstPoint || !lastPoint) {
    return { angleOfAttack, cl: 0, cd: 0, clCd: 0, lift: 0, drag: 0 };
  }

  if (angleOfAttack <= firstPoint.angleOfAttack) {
    return normalizeCoefficientDatum({ ...firstPoint, angleOfAttack });
  }

  if (angleOfAttack >= lastPoint.angleOfAttack) {
    return normalizeCoefficientDatum({ ...lastPoint, angleOfAttack });
  }

  const nextPointIndex = points.findIndex((point) => point.angleOfAttack >= angleOfAttack);
  const nextPoint = points[nextPointIndex];
  const previousPoint = points[nextPointIndex - 1];

  if (!previousPoint || !nextPoint || previousPoint.angleOfAttack === nextPoint.angleOfAttack) {
    return normalizeCoefficientDatum({ ...(nextPoint ?? firstPoint), angleOfAttack });
  }

  const fraction =
    (angleOfAttack - previousPoint.angleOfAttack) / (nextPoint.angleOfAttack - previousPoint.angleOfAttack);

  return normalizeCoefficientDatum({
    angleOfAttack,
    cl: previousPoint.cl + (nextPoint.cl - previousPoint.cl) * fraction,
    cd: previousPoint.cd + (nextPoint.cd - previousPoint.cd) * fraction,
    clCd: previousPoint.clCd + (nextPoint.clCd - previousPoint.clCd) * fraction,
    lift: previousPoint.lift + (nextPoint.lift - previousPoint.lift) * fraction,
    drag: previousPoint.drag + (nextPoint.drag - previousPoint.drag) * fraction,
  });
}

function mergeCoefficientSnapPoints(points: CoefficientChartDatum[], specialPoints: CoefficientChartDatum[]) {
  const snapAngles = specialPoints.map((point) => point.angleOfAttack);
  const genericPoints = points.filter(
    (point) => !snapAngles.some((angle) => Math.abs(point.angleOfAttack - angle) < 0.35),
  );
  const byAngle = new Map<string, CoefficientChartDatum>();

  for (const point of [...genericPoints, ...specialPoints]) {
    byAngle.set(point.angleOfAttack.toFixed(3), point);
  }

  return Array.from(byAngle.values()).sort((a, b) => a.angleOfAttack - b.angleOfAttack);
}

export function LiftDragVisualization({ result, curve, angleOfAttack, airfoilType }: LiftDragVisualizationProps) {
  const displayUnits = useToolUnits();
  const aoa = clamp(angleOfAttack, -8, 24);
  const liftScale = clamp(result.lift / Math.max(result.lift + result.drag, 1), 0.34, 0.9);
  const dragScale = clamp(result.drag / Math.max(result.lift + result.drag, 1), 0.28, 0.56);
  const angleRadians = (aoa * Math.PI) / 180;
  const forceOrigin = { x: 360, y: 188 };
  const chordPx = 414;
  const thicknessPx = 440;
  const leadingEdgeLocal = { x: -206, y: 0 };
  const angleRadius = 220;
  const chordGuideLength = 320;
  const diagramStrokeWidth = 3.8;
  const chordGuideStart = {
    x: forceOrigin.x + chordGuideLength * Math.cos(Math.PI + angleRadians),
    y: forceOrigin.y + chordGuideLength * Math.sin(Math.PI + angleRadians),
  };
  const angleArcPath = Array.from({ length: 14 }, (_, index) => {
    const fraction = index / 13;
    const theta = Math.PI + angleRadians * fraction;
    const x = forceOrigin.x + angleRadius * Math.cos(theta);
    const y = forceOrigin.y + angleRadius * Math.sin(theta);
    return `${index === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
  }).join(" ");
  const angleLabelAngle = Math.PI + angleRadians / 2;
  const angleLabel = {
    x: forceOrigin.x + angleRadius * Math.cos(angleLabelAngle),
    y: forceOrigin.y + angleRadius * Math.sin(angleLabelAngle),
  };
  const liftArrowTopY = forceOrigin.y - 132 * liftScale;
  const liftLineTopY = liftArrowTopY + 16;
  const dragArrowLeftX = forceOrigin.x - 190 * dragScale;
  const dragLineLeftX = dragArrowLeftX + 16;
  const airfoil = generateNaca4Airfoil({
    code: airfoilCodeFromType(airfoilType),
    pointCount: 83,
    closedTrailingEdge: true,
  });
  const toSvgPoint = (x: number, y: number) => {
    const local = {
      x: leadingEdgeLocal.x + x * chordPx,
      y: -y * thicknessPx,
    };
    const rotated = rotatePoint(local, angleRadians);
    return {
      x: forceOrigin.x + rotated.x,
      y: forceOrigin.y + rotated.y,
    };
  };
  const upperAirfoil = airfoil.points.map((point) => toSvgPoint(point.upperX, point.upperY));
  const lowerAirfoil = [...airfoil.points].reverse().map((point) => toSvgPoint(point.lowerX, point.lowerY));
  const camberLine = airfoil.points.map((point) => toSvgPoint(point.x, point.camberY));
  const airfoilOutlinePath = `${buildPath(upperAirfoil)} ${lowerAirfoil
    .map((point) => `L ${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
    .join(" ")} Z`;
  const camberLinePath = buildPath(camberLine);
  const currentCurveX = clamp(angleOfAttack, curve[0]?.angleOfAttack ?? -5, curve.at(-1)?.angleOfAttack ?? 24);
  const baseChartData = curve.map((point) => normalizeCoefficientDatum(point));
  const currentCoefficientPoint = normalizeCoefficientDatum({
    angleOfAttack: currentCurveX,
    cl: result.cl,
    cd: result.cd,
    clCd: result.clCd,
    lift: result.lift,
    drag: result.drag,
  });
  const stallCoefficientPoint = interpolateCoefficientPoint(baseChartData, result.stallAngle);
  const chartData = mergeCoefficientSnapPoints(baseChartData, [stallCoefficientPoint, currentCoefficientPoint]);

  return (
    <div className="border-border grid min-w-0 gap-6 border-t pt-5">
      <section className="grid min-w-0 gap-3">
        <div>
          <h3 className="text-foreground text-base font-semibold">Force balance</h3>
        </div>

        <svg
          aria-label="Lift and drag aerodynamic force visualization"
          className="h-[310px] w-full max-w-full"
          role="img"
          viewBox="0 0 720 350"
        >
          <defs>
            <ToolArrowMarker id="lift-drag-flow-arrow" size="compact" className="fill-primary/65" />
          </defs>

          <g aria-label="freestream label">
            <line
              x1="76"
              y1="74"
              x2="194"
              y2="74"
              className="stroke-primary/70"
              markerEnd="url(#lift-drag-flow-arrow)"
              strokeLinecap="butt"
              strokeWidth={diagramStrokeWidth}
            />
            <text x="76" y="56" className="fill-muted-foreground text-[20px] font-semibold">
              Freestream
            </text>
          </g>

          <g aria-label="flow traces around airfoil" transform={`rotate(${aoa} ${forceOrigin.x} ${forceOrigin.y})`}>
            <path
              d="M78 82 C196 81 292 87 404 112 C506 136 582 136 646 124"
              className="stroke-primary/55 fill-none"
              markerEnd="url(#lift-drag-flow-arrow)"
              strokeLinecap="butt"
              strokeWidth={diagramStrokeWidth}
            />
            <path
              d="M78 108 C198 106 292 111 404 132 C506 154 582 153 646 140"
              className="stroke-primary/50 fill-none"
              markerEnd="url(#lift-drag-flow-arrow)"
              strokeLinecap="butt"
              strokeWidth={diagramStrokeWidth}
            />
            <path
              d="M78 134 C198 132 294 135 402 151 C502 168 582 167 646 154"
              className="stroke-primary/45 fill-none"
              markerEnd="url(#lift-drag-flow-arrow)"
              strokeLinecap="butt"
              strokeWidth={diagramStrokeWidth}
            />
            <path
              d="M78 254 C198 257 296 249 406 222 C504 199 584 204 646 220"
              className="stroke-primary/45 fill-none"
              markerEnd="url(#lift-drag-flow-arrow)"
              strokeLinecap="butt"
              strokeWidth={diagramStrokeWidth}
            />
            <path
              d="M78 280 C198 284 298 274 410 242 C508 214 584 222 646 240"
              className="stroke-primary/50 fill-none"
              markerEnd="url(#lift-drag-flow-arrow)"
              strokeLinecap="butt"
              strokeWidth={diagramStrokeWidth}
            />
            <path
              d="M78 306 C198 311 298 299 414 262 C512 230 584 239 646 260"
              className="stroke-primary/55 fill-none"
              markerEnd="url(#lift-drag-flow-arrow)"
              strokeLinecap="butt"
              strokeWidth={diagramStrokeWidth}
            />
          </g>

          <line
            x1="76"
            y1={forceOrigin.y}
            x2="650"
            y2={forceOrigin.y}
            className="stroke-muted-foreground/65"
            strokeDasharray="7 8"
            strokeWidth="1.4"
          />

          <line
            x1={forceOrigin.x}
            y1={forceOrigin.y}
            x2={chordGuideStart.x}
            y2={chordGuideStart.y}
            className="stroke-destructive"
            strokeDasharray="4 7"
            strokeLinecap="round"
            strokeWidth="2.2"
          />

          <path
            d={airfoilOutlinePath}
            className="fill-card stroke-foreground"
            strokeLinejoin="round"
            strokeWidth={diagramStrokeWidth}
          />
          <path d={camberLinePath} className="stroke-muted-foreground/45 fill-none" strokeWidth="1.5" />

          <g aria-label="lift and drag force vectors">
            <line
              x1={forceOrigin.x}
              y1={forceOrigin.y}
              x2={forceOrigin.x}
              y2={liftLineTopY}
              className="stroke-primary"
              strokeLinecap="butt"
              strokeWidth={diagramStrokeWidth}
            />
            <path d={liftArrowHeadPath(forceOrigin.x, liftArrowTopY)} className="fill-primary" />
            <line
              x1={forceOrigin.x}
              y1={forceOrigin.y}
              x2={dragLineLeftX}
              y2={forceOrigin.y}
              className="stroke-secondary"
              strokeLinecap="butt"
              strokeWidth={diagramStrokeWidth}
            />
            <path d={dragArrowHeadPath(dragArrowLeftX, forceOrigin.y)} className="fill-secondary" />
            <circle cx={forceOrigin.x} cy={forceOrigin.y} r="5" className="fill-primary stroke-card" strokeWidth="2" />
          </g>

          <g aria-label="angle of attack">
            <path d={angleArcPath} className="stroke-destructive fill-none" strokeLinecap="round" strokeWidth="2.5" />
            <text
              x={angleLabel.x}
              y={angleLabel.y}
              className="fill-destructive text-[22px] font-semibold"
              dominantBaseline="central"
              textAnchor="middle"
            >
              α
            </text>
          </g>
        </svg>

        <div className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2 xl:grid-cols-4">
          <div className="flex min-w-0 items-start gap-2.5">
            <span className="bg-primary mt-2 h-0.5 w-6 shrink-0 rounded-full" />
            <div className="min-w-0">
              <p className="text-foreground font-medium">Lift vector</p>
              <p className="text-primary mt-0.5 font-semibold tabular-nums">
                {displayUnits.format(result.lift, "N", 0)}
              </p>
            </div>
          </div>
          <div className="flex min-w-0 items-start gap-2.5">
            <span className="bg-secondary mt-2 h-0.5 w-6 shrink-0 rounded-full" />
            <div className="min-w-0">
              <p className="text-foreground font-medium">Drag vector</p>
              <p className="text-secondary mt-0.5 font-semibold tabular-nums">
                {displayUnits.format(result.drag, "N", 0)}
              </p>
            </div>
          </div>
          <div className="flex min-w-0 items-start gap-2.5">
            <span className="bg-destructive mt-2 h-0.5 w-6 shrink-0 rounded-full" />
            <div className="min-w-0">
              <p className="text-foreground font-medium">Angle (α)</p>
              <p className="text-destructive mt-0.5 font-semibold tabular-nums">{format(angleOfAttack, 1)}°</p>
            </div>
          </div>
          <div className="flex min-w-0 items-start gap-2.5">
            <span className="bg-primary/60 mt-2 h-0.5 w-6 shrink-0 rounded-full" />
            <div className="min-w-0">
              <p className="text-foreground font-medium">Free-stream</p>
              <p className="text-muted-foreground mt-0.5">reference line</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid min-w-0 gap-3">
        <div>
          <h3 className="text-foreground text-base font-semibold">Coefficient curve</h3>
        </div>

        <div className="relative min-w-0">
          <ChartContainer
            config={chartConfig}
            className="[aspect-ratio:auto] h-[280px] max-w-full min-w-0 overflow-hidden"
          >
            <LineChart accessibilityLayer data={chartData} margin={{ top: 18, right: 14, bottom: 28, left: 0 }}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="angleOfAttack"
                type="number"
                domain={["dataMin", "dataMax"]}
                tickCount={6}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                label={{ value: "Angle of attack (deg)", position: "insideBottom", offset: -12 }}
              />
              <YAxis
                yAxisId="cl"
                padding={{ top: 16 }}
                tickLine={false}
                axisLine={false}
                width={34}
                tick={{ fill: "var(--color-cl)" }}
                tickFormatter={(value) => format(Number(value), 1)}
              />
              <YAxis
                yAxisId="cd"
                padding={{ top: 16 }}
                orientation="right"
                tickLine={false}
                axisLine={false}
                width={44}
                tick={{ fill: "var(--color-cd)" }}
                tickFormatter={(value) => format(Number(value), 2)}
              />
              <ReferenceLine
                yAxisId="cl"
                x={currentCurveX}
                stroke="var(--foreground)"
                strokeDasharray="4 5"
                strokeOpacity={0.45}
                label={{ value: "current", position: "top", fill: "var(--foreground)", fontSize: 12 }}
              />
              <ReferenceLine
                yAxisId="cl"
                x={result.stallAngle}
                stroke="var(--destructive)"
                strokeDasharray="5 5"
                strokeOpacity={0.55}
                label={{ value: "stall", position: "top", fill: "var(--destructive)", fontSize: 12 }}
              />
              <ReferenceDot
                yAxisId="cl"
                x={currentCurveX}
                y={currentCoefficientPoint.cl}
                r={5}
                fill="var(--background)"
                stroke="var(--color-cl)"
                strokeWidth={2.5}
              />
              <ReferenceDot
                yAxisId="cd"
                x={currentCurveX}
                y={currentCoefficientPoint.cd}
                r={5}
                fill="var(--background)"
                stroke="var(--color-cd)"
                strokeWidth={2.5}
              />
              <ReferenceDot
                yAxisId="cl"
                x={result.stallAngle}
                y={stallCoefficientPoint.cl}
                r={5}
                fill="var(--background)"
                stroke="var(--color-cl)"
                strokeWidth={2.5}
              />
              <ReferenceDot
                yAxisId="cd"
                x={result.stallAngle}
                y={stallCoefficientPoint.cd}
                r={5}
                fill="var(--background)"
                stroke="var(--color-cd)"
                strokeWidth={2.5}
              />
              <ChartTooltip
                content={<CoefficientChartTooltip />}
                cursor={{ stroke: "var(--border)", strokeDasharray: "4 5", strokeWidth: 1 }}
                isAnimationActive={false}
              />
              <Line
                yAxisId="cl"
                type="monotone"
                dataKey="cl"
                name="CL"
                stroke="var(--color-cl)"
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />
              <Line
                yAxisId="cd"
                type="monotone"
                dataKey="cd"
                name="CD"
                stroke="var(--color-cd)"
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ChartContainer>
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <div className="flex items-center gap-2">
            <span className="h-0.5 w-5 rounded-full bg-[var(--chart-1)]" />
            <span className="text-muted-foreground">Lift coefficient (CL)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-0.5 w-5 rounded-full bg-[var(--chart-2)]" />
            <span className="text-muted-foreground">Drag coefficient (CD)</span>
          </div>
        </div>
      </section>
    </div>
  );
}
