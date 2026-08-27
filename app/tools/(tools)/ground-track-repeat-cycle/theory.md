A ground track repeats when the spacecraft's orbital period and the rotating body's sidereal day form a near-integer
ratio. This simplified tool compares a fixed orbital period with the sidereal rotation period of Earth and ignores nodal
precession.

## Equations

The number of orbits per sidereal day is

$$
N_{\mathrm{day}} = \frac{T_{\mathrm{sidereal}}}{T_{\mathrm{orbit}}}
$$

During one orbit, Earth rotates underneath the orbital plane by

$$
\Delta\lambda = 360^\circ\frac{T_{\mathrm{orbit}}}{T_{\mathrm{sidereal}}}
$$

For a requested repeat interval of $D$ sidereal days, the closest integer orbit count is

$$
N_{\mathrm{repeat}} = \mathrm{round}\left(N_{\mathrm{day}}D\right)
$$

The residual orbit-count error is

$$
\epsilon_N = N_{\mathrm{repeat}} - N_{\mathrm{day}}D
$$

and this tool reports the corresponding signed longitude closure miss as

$$
\epsilon_\lambda = \epsilon_N\Delta\lambda
$$

## Interpreting the Result

A small closure miss means the nearest integer orbit count nearly returns the ground track to the same longitude after
the requested number of sidereal days. A large closure miss means the selected period does not fit that repeat cycle
well.

This is a first-order repeat-cycle check. Real Earth-repeat orbits also account for inclination, eccentricity,
right-ascension drift, argument-of-perigee drift, J2 perturbations, drag, station-keeping, frozen-orbit constraints,
sensor swath width, and the difference between inertial and nodal periods. Use a high-fidelity orbit propagator before
designing an operational repeat ground track.

## References

Wertz, _Space Mission Analysis and Design_; Vallado, _Fundamentals of Astrodynamics and Applications_; NASA
AIRS mission coverage notes for an operational 16-day, 233-orbit repeat cycle example.
