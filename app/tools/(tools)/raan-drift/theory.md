Earth is not a perfect sphere. Its equatorial bulge creates a dominant perturbation described by the J2 coefficient. For many low Earth orbit studies, J2 is the main reason the right ascension of the ascending node changes over time.

## Governing Equations

The secular nodal precession rate is:

$$
\frac{d\Omega}{dt} = -\frac{3}{2}J_2 n\left(\frac{R_e}{p}\right)^2\cos i
$$

Where:

- J2 is Earth's second zonal harmonic.
- n is mean motion in rad/s.
- Re is Earth's equatorial radius.
- p = a(1 - e^2) is semi-latus rectum.
- i is inclination.

Mean motion is:

$$
n = \sqrt{\frac{\mu}{a^3}}
$$

The default constants are WGS-84/standard astrodynamics Earth values:

- mu = 398600.4418 km^3/s^2
- Re = 6378.137 km
- J2 = 1.08262668e-3

## Interpretation

Prograde orbits below 90 degrees usually regress westward. Retrograde orbits above 90 degrees can advance eastward, which is why sun-synchronous orbits use retrograde inclinations near 98 degrees in low Earth orbit.

## Assumptions

- Earth-centered orbit.
- Secular first-order J2 perturbation only.
- Altitude input is treated as a near-circular semi-major-axis proxy: a = Re + altitude.
- Drag, tesseral harmonics, third-body perturbations, thrust, and resonance effects are ignored.

## Limitations

This tool is intended for early design, classroom checks, and sensitivity studies. Precision mission analysis should use a high-fidelity propagator with the full gravity model, atmosphere, solar radiation pressure, and operational maneuver plan.
