This tool estimates peak gain and beamwidth for a circular parabolic reflector antenna. It is intended for first-pass RF
link budgets, ground-station sizing, telemetry trades, and classroom demonstrations of aperture effects.

## Assumptions

- The antenna is a circular parabolic reflector.
- The entered efficiency represents all aperture efficiency effects as one factor.
- Gain is peak on-axis gain relative to an isotropic radiator.
- Beamwidth values are approximations for early design work.
- Frequency is the carrier frequency and wavelength is computed from the exact speed of light.

## Equations

The effective aperture is:

$$
A_e = \eta A = \frac{\eta \pi D^2}{4}
$$

The antenna gain is:

$$
G = \frac{4\pi A_e}{\lambda^2}, \quad G_{\mathrm{dBi}} = 10\log_{10}(G), \quad \lambda = \frac{c}{f}
$$

For a circular parabolic reflector this is equivalent to:

$$
G = \eta\left(\frac{\pi D}{\lambda}\right)^2
$$

The approximate half-power beamwidth is:

$$
\theta_{\mathrm{HP}} \approx 70\frac{\lambda}{D}\ ^\circ
$$

The first-null beamwidth estimate used here is:

$$
\theta_{\mathrm{null}} \approx 2.44\frac{\lambda}{D}\ \mathrm{rad}
$$

The far-field distance estimate is:

$$
R_{\mathrm{ff}} \approx \frac{2D^2}{\lambda}
$$

## Interpretation

Larger reflectors and higher frequencies increase gain because the aperture is larger in wavelengths. Narrower beams are
the tradeoff: more gain means the antenna must be pointed more accurately. Efficiency typically accounts for taper,
spillover, blockage, surface error, feed loss, and other practical effects.

## Limitations

This calculator does not model sidelobes, feed illumination, surface tolerance, polarization, radome effects, scan loss,
pointing loss, structural deformation, thermal distortion, or regulatory antenna masks. Use detailed antenna analysis or
measured patterns for final design.

## Reference

- Report ITU-R F.2323, section on parabolic antenna gain and typical aperture efficiency for fixed wireless systems.
