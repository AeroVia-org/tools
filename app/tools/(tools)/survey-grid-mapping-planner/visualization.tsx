import type { SurveyGridMappingResult } from "@packages/backend/tools/logic/survey-grid-mapping-planner";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const format = (value: number, digits = 1) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

export default function SurveyGridMappingVisualization({ result }: { result: SurveyGridMappingResult }) {
  const fieldX = 76;
  const fieldY = 46;
  const fieldWidth = 430;
  const fieldHeight = Math.max(130, Math.min(250, fieldWidth * (result.areaWidthM / result.areaLengthM)));
  const fieldBottom = fieldY + fieldHeight;
  const lineCount = Math.min(result.flightLineCount, 7);
  const lineIndexes = Array.from({ length: lineCount }, (_, index) =>
    lineCount === 1 ? 0 : Math.round((index / (lineCount - 1)) * (result.flightLineCount - 1)),
  );
  const lineYs = lineIndexes.map((lineIndex) => {
    if (result.flightLineCount === 1) {
      return fieldY + fieldHeight / 2;
    }

    return fieldY + (lineIndex / (result.flightLineCount - 1)) * fieldHeight;
  });
  const footprintWidthPx = Math.max(
    34,
    Math.min(fieldHeight, (result.footprintWidthM / result.areaWidthM) * fieldHeight),
  );
  const footprintLengthPx = Math.max(
    42,
    Math.min(fieldWidth * 0.42, (result.footprintLengthM / result.areaLengthM) * fieldWidth),
  );
  const samplePhotoCount = Math.min(result.photosPerLine, 5);
  const sampleDots = Array.from({ length: samplePhotoCount }, (_, index) =>
    samplePhotoCount === 1
      ? fieldX + fieldWidth / 2
      : fieldX + 24 + (index / (samplePhotoCount - 1)) * (fieldWidth - 48),
  );
  const highlightedY = lineYs[Math.floor(lineYs.length / 2)] ?? fieldY + fieldHeight / 2;
  const hiddenLineCount = result.flightLineCount - lineCount;
  const hiddenPhotoCount = result.photosPerLine - samplePhotoCount;
  const coveragePercent = result.coverageRatio * 100;

  return (
    <div className="grid gap-5">
      <div className="grid gap-4">
        <svg
          className="h-[330px] w-full min-w-0"
          viewBox="0 0 640 350"
          role="img"
          aria-label="UAV survey mapping flight line grid and camera footprint"
        >
          <defs>
            <ToolArrowMarker id="survey-arrow" className="fill-primary" />
          </defs>

          <rect
            x={fieldX}
            y={fieldY}
            width={fieldWidth}
            height={fieldHeight}
            rx="10"
            className="fill-background stroke-border"
            strokeWidth="2"
          />
          {lineYs.map((lineY, index) => {
            const isReverse = index % 2 === 1;
            const startX = isReverse ? fieldX + fieldWidth - 22 : fieldX + 22;
            const endX = isReverse ? fieldX + 22 : fieldX + fieldWidth - 22;
            const isHighlighted = Math.abs(lineY - highlightedY) < 0.5;

            return (
              <g key={`${lineY}-${index}`}>
                {isHighlighted ? (
                  <ToolArrowLine
                    fromX={startX}
                    fromY={lineY}
                    toX={endX}
                    toY={lineY}
                    markerId="survey-arrow"
                    className="stroke-primary"
                    strokeWidth="3"
                  />
                ) : (
                  <line
                    x1={startX}
                    x2={endX}
                    y1={lineY}
                    y2={lineY}
                    className="stroke-primary/45"
                    strokeLinecap="round"
                    strokeWidth="2"
                  />
                )}
              </g>
            );
          })}

          <rect
            x={fieldX + fieldWidth * 0.48 - footprintLengthPx / 2}
            y={highlightedY - footprintWidthPx / 2}
            width={footprintLengthPx}
            height={footprintWidthPx}
            rx="8"
            className="fill-primary/10 stroke-accent"
            strokeWidth="3"
          />

          {sampleDots.map((dotX) => (
            <circle key={dotX} cx={dotX} cy={highlightedY} r="4.5" className="fill-accent" />
          ))}

          <line
            x1={fieldX + fieldWidth + 26}
            y1={highlightedY - footprintWidthPx / 2}
            x2={fieldX + fieldWidth + 26}
            y2={highlightedY + footprintWidthPx / 2}
            className="stroke-accent"
            strokeLinecap="round"
            strokeWidth="3.5"
          />
          <text x="628" y={highlightedY + 5} textAnchor="end" className="fill-muted-foreground text-[16px]">
            Swath
          </text>

          {lineYs.length > 1 && (
            <>
              <line
                x1={fieldX - 28}
                y1={lineYs[0]}
                x2={fieldX - 28}
                y2={lineYs[1]}
                className="stroke-primary"
                strokeDasharray="5 5"
                strokeWidth="2.5"
              />
              <text x={fieldX - 54} y={(lineYs[0] + lineYs[1]) / 2 + 5} className="fill-muted-foreground text-[15px]">
                line spacing
              </text>
            </>
          )}

          <line
            x1={fieldX}
            y1={fieldBottom + 28}
            x2={fieldX + fieldWidth}
            y2={fieldBottom + 28}
            className="stroke-border"
            strokeWidth="2"
          />
          <text
            x={fieldX + fieldWidth / 2}
            y={fieldBottom + 52}
            textAnchor="middle"
            className="fill-muted-foreground text-[15px]"
          >
            {format(result.areaLengthM, 0)} m survey length
          </text>

          <text x={fieldX} y="28" className="fill-foreground text-[18px] font-semibold">
            Representative flight lines
          </text>
          {hiddenLineCount > 0 && (
            <text x={fieldX + fieldWidth} y="28" textAnchor="end" className="fill-muted-foreground text-[14px]">
              {lineCount} of {result.flightLineCount} shown
            </text>
          )}
        </svg>

        <div className="grid gap-4 text-sm sm:grid-cols-3">
          <Readout
            label="Camera footprint"
            value={`${format(result.footprintWidthM, 1)} x ${format(result.footprintLengthM, 1)} m`}
            detail={`${format(result.lineSpacingM, 1)} m cross-track, ${format(result.photoSpacingM, 1)} m between triggers`}
          />
          <Readout
            label="Image cadence"
            value={`${format(result.photoIntervalSeconds, 2)} s`}
            detail={`${result.photosPerLine} photos per line${hiddenPhotoCount > 0 ? `, ${samplePhotoCount} shown` : ""}`}
          />
          <Readout
            label="Coverage"
            value={`${format(coveragePercent, 1)}%`}
            detail={`${format(result.mappedAreaM2 / 10000, 2)} ha mapped for ${format(
              result.requestedAreaM2 / 10000,
              2,
            )} ha requested`}
          />
        </div>
      </div>
    </div>
  );
}

function Readout({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="min-w-0">
      <p className="text-muted-foreground">{label}</p>
      <p className="text-foreground mt-1 text-xl font-semibold tabular-nums">{value}</p>
      <p className="text-muted-foreground mt-1 text-xs leading-relaxed">{detail}</p>
    </div>
  );
}
