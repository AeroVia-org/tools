This tool estimates the cascaded noise figure of an RF receiver chain. It is useful for ground-station receivers,
telemetry links, radar front ends, and satellite communications classes where students need to see why the first
low-noise amplifier matters.

## Assumptions

- Stages are ordered from antenna/input toward the receiver backend.
- Noise figure is entered in dB and converted to linear noise factor.
- Gain may be positive or negative in dB; negative gain represents loss.
- Equivalent input noise temperature uses the standard reference temperature $T_0 = 290\ \mathrm{K}$.
- Mismatch, compression, intermodulation, bandwidth-dependent noise, and temperature variation are not included.

## Equations

Friis' noise-factor equation for cascaded stages is:

$$
F_{\mathrm{total}} = F_1 + \frac{F_2 - 1}{G_1} + \frac{F_3 - 1}{G_1G_2} + \cdots
$$

where each `F` is a linear noise factor and each `G` is a linear available gain.

Conversions between dB and linear values are:

$$
F = 10^{NF_{\mathrm{dB}}/10}, \quad G = 10^{G_{\mathrm{dB}}/10}, \quad NF_{\mathrm{dB}} = 10\log_{10}(F)
$$

Equivalent input noise temperature is:

$$
T_e = (F_{\mathrm{total}} - 1)T_0
$$

## Interpretation

Downstream stages are divided by the gain before them, so a low-noise, high-gain first stage usually controls receiver
sensitivity. Loss before the first amplifier is especially damaging because it directly raises system noise figure.

## Limitations

This is a small-signal cascade calculator. Final receiver design should also account for physical temperature, antenna
noise temperature, impedance mismatch, compression, dynamic range, filtering, mixer image terms, ADC noise, bandwidth,
and implementation losses.

## Reference

- H. T. Friis, "Noise Figures of Radio Receivers," Proceedings of the IRE, 1944.
