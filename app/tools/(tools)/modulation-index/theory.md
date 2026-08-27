Modulation index describes how strongly a carrier is varied by the information signal. It is a core lab quantity for analog RF links, telemetry, and communications education.

## AM Envelope Method

For an amplitude-modulated waveform measured from its envelope:

$$
m = \frac{V_{\max} - V_{\min}}{V_{\max} + V_{\min}}
$$

The total AM power relative to carrier power is:

$$
\frac{P_{\mathrm{total}}}{P_c} = 1 + \frac{m^2}{2}
$$

## FM Carson Bandwidth

For sinusoidal FM:

$$
\beta = \frac{\Delta f}{f_m}
$$

Carson's rule estimates occupied bandwidth:

$$
B = 2(\Delta f + f_m)
$$

Where delta_f is peak frequency deviation and f_m is the highest modulating frequency.

## Assumptions

- AM input uses a clean measured envelope.
- FM input uses sinusoidal or highest significant modulating frequency.
- Carson bandwidth is an engineering approximation, not a spectral mask compliance result.

## Limitations

This tool does not model arbitrary modulation spectra, digital modulation, pre-emphasis, filtering, nonlinear transmitter behavior, or regulatory occupied-bandwidth definitions.
