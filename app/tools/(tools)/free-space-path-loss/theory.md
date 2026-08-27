Free-space path loss is the ideal spreading loss between two isotropic antennas with a clear line of sight. It is a
baseline for RF link budgets before adding antenna gains, cable losses, atmospheric attenuation, polarization losses,
pointing loss, fading margin, or terrain effects.

## Assumptions

- The path is unobstructed free space.
- Antennas are represented by their gains in dBi.
- Distance is the straight-line separation between transmitter and receiver.
- Frequency is the carrier frequency.
- Optional system loss is entered as a positive loss in dB.

## Equations

The SI form is based on the Friis transmission relationship:

$$
L_{\mathrm{fs}} = 20\log_{10}\left(\frac{4\pi d}{\lambda}\right), \quad \lambda = \frac{c}{f}
$$

where $L_{\mathrm{fs}}$ is free-space path loss in dB, $d$ is distance in meters, $\lambda$ is wavelength in meters,
$c = 299{,}792{,}458\ \mathrm{m/s}$, and $f$ is frequency in hertz.

When distance is in kilometres and frequency is in megahertz, the same relationship is commonly written as:

$$
L_{\mathrm{fs}} \approx 32.45 + 20\log_{10}(d_{\mathrm{km}}) + 20\log_{10}(f_{\mathrm{MHz}})
$$

For a one-way link budget:

$$
P_r = P_t + G_t + G_r - L_{\mathrm{fs}} - L_{\mathrm{sys}}
$$

where all terms are in dB units: `P_t` and `P_r` in dBm, antenna gains in dBi, and system losses in dB.

## Interpretation

Path loss increases by 6 dB every time distance doubles and by 6 dB every time frequency doubles. This does not mean
free space absorbs more energy at higher frequency; it reflects the smaller effective aperture of an isotropic receiving
antenna at shorter wavelengths when gain is held constant.

## Limitations

This calculator does not model diffraction, terrain blockage, rain fade, atmospheric gas absorption, scintillation,
multipath, polarization mismatch, antenna pointing, receiver noise, bandwidth, data rate, or required Eb/N0. Use it as
the free-space baseline inside a more complete communications link budget.

## Reference

- Recommendation ITU-R P.525, _Calculation of free-space attenuation_.
