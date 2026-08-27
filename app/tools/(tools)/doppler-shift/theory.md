This tool estimates the one-way radio-frequency Doppler shift caused by radial motion between a transmitter and
receiver. It is useful for satellite passes, spacecraft telemetry, aircraft tracking links, and first-pass receiver
tuning estimates.

## Assumptions

- The wave is an electromagnetic signal in vacuum or air, using the speed of light.
- Radial speed is positive as a magnitude; choose whether the link is closing or opening.
- The calculator uses the low-speed approximation, valid when radial speed is small compared with light speed.
- Transponder turnaround ratios, two-way coherent tracking, oscillator drift, and relativistic corrections are not
  included.

## Equations

The low-speed one-way Doppler approximation is:

$$
\Delta f = \frac{f_0 v_r}{c}
$$

where $f_0$ is transmitted frequency, $v_r$ is signed radial velocity, and $c = 299{,}792{,}458\ \mathrm{m/s}$.

The received frequency is:

$$
f_{\mathrm{rx}} = f_0 + \Delta f
$$

Closing motion uses positive `v_r`, which increases the received frequency. Opening motion uses negative `v_r`, which
decreases the received frequency.

## Interpretation

Doppler shift scales directly with carrier frequency and radial speed. A LEO satellite can shift VHF and UHF carriers by
several kilohertz over a pass, while S-band, X-band, and higher links shift by much larger absolute amounts.

## Limitations

This is a first-order calculator for low-speed aerospace links. Use a relativistic Doppler model for high-speed
interplanetary cases, and use a full tracking model when station motion, spacecraft ephemerides, transponder ratios,
ionosphere, troposphere, and oscillator stability matter.

## Reference

- NASA Goddard Space Flight Center, _Imagine the Universe_, Doppler shift explanation and low-speed frequency relation.
