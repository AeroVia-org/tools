import type { SVGProps } from "react";

export type ToolArrowSize = "compact" | "standard" | "heavy";

export const toolArrowSizes: Record<ToolArrowSize, { length: number; width: number }> = {
  compact: { length: 11, width: 9 },
  standard: { length: 15, width: 13 },
  heavy: { length: 20, width: 17 },
};

export function ToolArrowMarker({
  id,
  size = "standard",
  className,
  fill,
}: {
  id: string;
  size?: ToolArrowSize;
  className?: string;
  fill?: string;
}) {
  const dimensions = toolArrowSizes[size];
  const refY = dimensions.width / 2 + 1;

  return (
    <marker
      id={id}
      markerHeight={dimensions.width + 2}
      markerUnits="userSpaceOnUse"
      markerWidth={dimensions.length + 2}
      orient="auto-start-reverse"
      refX="1"
      refY={refY}
    >
      <path
        d={`M 1 1 L ${dimensions.length + 1} ${refY} L 1 ${dimensions.width + 1} Z`}
        className={className}
        fill={fill}
      />
    </marker>
  );
}

export function getToolArrowBase({
  fromX,
  fromY,
  toX,
  toY,
  size = "standard",
}: {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  size?: ToolArrowSize;
}) {
  const dx = toX - fromX;
  const dy = toY - fromY;
  const distance = Math.max(Math.hypot(dx, dy), 1);
  const headLength = toolArrowSizes[size].length;

  return {
    x: toX - (dx / distance) * headLength,
    y: toY - (dy / distance) * headLength,
  };
}

export function ToolArrowLine({
  fromX,
  fromY,
  toX,
  toY,
  markerId,
  startMarkerId,
  size = "standard",
  ...props
}: Omit<SVGProps<SVGLineElement>, "markerEnd" | "markerStart" | "x1" | "x2" | "y1" | "y2"> & {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  markerId: string;
  startMarkerId?: string;
  size?: ToolArrowSize;
}) {
  const endBase = getToolArrowBase({ fromX, fromY, toX, toY, size });
  const startBase = startMarkerId
    ? getToolArrowBase({ fromX: toX, fromY: toY, toX: fromX, toY: fromY, size })
    : { x: fromX, y: fromY };

  return (
    <line
      {...props}
      x1={startBase.x}
      x2={endBase.x}
      y1={startBase.y}
      y2={endBase.y}
      markerEnd={`url(#${markerId})`}
      markerStart={startMarkerId ? `url(#${startMarkerId})` : undefined}
      strokeLinecap={props.strokeLinecap ?? "butt"}
    />
  );
}
