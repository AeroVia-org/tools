The radar range equation relates the maximum detection range of a radar system to the transmitter, receiver, antenna, target, and environment. The standard form for a monostatic radar, where the same antenna transmits and receives, is:

## Governing Equations

$$
R_{\max} = \left(\frac{P_tG^2\lambda^2\sigma}{(4\pi)^3S_{\min}}\right)^{1/4}
$$

where:

- $R_{\max}$ is maximum radar range
- $P_t$ is transmitter power
- $G$ is antenna gain on a linear scale, assumed identical for transmit and receive
- $\lambda$ is wavelength
- $\sigma$ is target radar cross section
- $S_{\min}$ is minimum detectable signal power

Wavelength is related to frequency by:

$$
\lambda = \frac{c}{f}
$$

where $c$ is the speed of light, approximately $2.998 \times 10^8\ \mathrm{m/s}$.

## Key Assumptions and Notes

- Assumes free space propagation (no atmospheric absorption, refraction, or multipath effects)
- Assumes the target is in the main beam of the antenna
- Does not account for system losses (e.g., transmission line loss, processing loss)
- Represents the theoretical maximum range based purely on power budget; practical range can be limited by other factors (e.g., clutter, jamming, resolution)
- Antenna gain $G$ is squared because the same antenna is used for transmitting and receiving.
- The $(4\pi)^3$ term arises from spherical spreading on transmit and receive plus the antenna aperture relation.
