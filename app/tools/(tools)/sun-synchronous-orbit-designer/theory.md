A sun-synchronous orbit uses Earth&apos;s oblateness to rotate the orbital node line at nearly the same rate as the Sun appears to move around Earth. This keeps the local solar time of each ground-track crossing approximately constant.

## J2 Nodal Precession

For a near-Earth orbit, the secular right ascension of ascending node rate is approximated by:

$$
\dot{\Omega} = -\frac{3}{2}J_2 n\left(\frac{R_e}{p}\right)^2\cos i
$$

where:

- `J2` is Earth&apos;s second zonal harmonic
- $n = \sqrt{\mu/a^3}$ is mean motion
- `Re` is Earth&apos;s equatorial radius
- $p = a(1 - e^2)$ is the semi-latus rectum
- `i` is inclination

Sun-synchronous orbits require a positive eastward RAAN drift of about:

$$
\frac{360^\circ}{365.2422\ \mathrm{days}} = 0.985647^\circ/\mathrm{day}
$$

Solving the precession equation for inclination gives:

$$
\cos i = \frac{-\dot{\Omega}_{\mathrm{target}}}{\frac{3}{2}J_2 n\left(\frac{R_e}{p}\right)^2}
$$

The negative cosine means the inclination must be retrograde, usually around 97 to 99 degrees for common low-Earth imaging altitudes.

## Assumptions

- Earth-centered two-body orbit with first-order J2 secular precession
- Low eccentricity orbit
- No drag, higher-order gravity, lunisolar perturbations, maneuvers, or frozen-orbit tuning
- Target drift defaults to one tropical year

## Validity

This educational designer is intended for low Earth sun-synchronous orbit trades. It checks altitudes from 120 km to 6,000 km and eccentricities below 0.2. At very high altitudes or unusual eccentricities, a requested RAAN drift may be unreachable.
