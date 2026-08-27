import type { ModulationIndexResult } from "@packages/backend/tools/logic/modulation-index";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

export default function Visualization({ result }: { result: ModulationIndexResult }) {
  const isAm = result.mode === "am-envelope";
  const modulationLabel = isAm
    ? `${format(result.modulationPercent, 1)}% envelope depth`
    : `${format(result.modulationIndex, 2)} beta frequency swing`;

  return (
    <svg viewBox="0 0 520 260" className="block h-[300px] w-full" role="img" aria-label="Modulated waveform">
      <line x1="38" y1="132" x2="482" y2="132" className="stroke-border" strokeDasharray="4 4" strokeWidth="2" />
      <text x="38" y="28" className="fill-muted-foreground text-[13px]">
        {isAm ? "AM envelope" : "FM deviation"}
      </text>
      <text x="38" y="48" className="fill-foreground text-[15px] font-semibold">
        {modulationLabel}
      </text>

      {isAm ? (
        <>
          <path
            d="M 38 132 C 96 58 148 58 206 132 S 318 206 482 132"
            className="stroke-secondary fill-none"
            strokeWidth="4"
          />
          <path
            d="M 38 132 C 96 206 148 206 206 132 S 318 58 482 132"
            className="stroke-secondary fill-none"
            strokeWidth="4"
          />
          <path
            d="M 38 132 C 54 82 70 182 86 132 S 118 82 134 132 S 166 182 182 132 S 214 82 230 132 S 262 182 278 132 S 310 82 326 132 S 358 182 374 132 S 420 82 482 132"
            className="stroke-primary fill-none"
            strokeWidth="3"
          />
          <line x1="422" y1="58" x2="422" y2="206" className="stroke-border" strokeDasharray="5 5" strokeWidth="2" />
          <text x="432" y="72" className="fill-muted-foreground text-[13px]">
            Vmax {format(result.maximumEnvelopeVoltage, 1)}
          </text>
          <text x="432" y="210" className="fill-muted-foreground text-[13px]">
            Vmin {format(result.minimumEnvelopeVoltage, 1)}
          </text>
          <text x="38" y="242" className="fill-muted-foreground text-[13px]">
            The carrier amplitude follows the message envelope.
          </text>
        </>
      ) : (
        <>
          <path
            d="M 38 136 C 54 82 70 190 86 136 S 118 82 134 136 S 166 190 182 136 S 214 106 230 136 S 262 166 278 136 S 310 106 326 136 S 358 166 374 136 S 420 82 482 136"
            className="stroke-primary fill-none"
            strokeWidth="4"
          />
          <path d="M 64 78 H 456" className="stroke-secondary fill-none" strokeLinecap="round" strokeWidth="4" />
          <path d="M 64 204 H 456" className="stroke-secondary fill-none" strokeLinecap="round" strokeWidth="4" />
          <text x="64" y="70" className="fill-muted-foreground text-[13px]">
            carrier plus peak deviation
          </text>
          <text x="64" y="224" className="fill-muted-foreground text-[13px]">
            carrier minus peak deviation
          </text>
          <text x="38" y="250" className="fill-muted-foreground text-[13px]">
            Frequency swing and message rate set occupied bandwidth.
          </text>
        </>
      )}
    </svg>
  );
}
