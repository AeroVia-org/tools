This tool estimates circular-orbit speed, period, escape speed, and mean motion for a selected central body. It is intended for quick first-pass orbit checks and classroom use. Use the Hohmann, vis-viva, or maneuver tools when the orbit is elliptical or when you are planning a transfer.

## Governing Equations

For a circular orbit with radius $r$ from the central body's center, orbital speed is

$$
v = \sqrt{\frac{\mu}{r}}
$$

The orbital period is

$$
T = 2\pi\sqrt{\frac{r^3}{\mu}}
$$

where $\mu$ is the central body's standard gravitational parameter.

Escape speed at the same radius is

$$
v_e = \sqrt{\frac{2\mu}{r}}
$$

Mean motion is reported as revolutions per day:

$$
n = \frac{86400}{T}
$$

## Inputs and Units

Altitude is measured above the selected body's reference radius, then converted to orbital radius:

$$
r = R + h
$$

## Assumptions and Limits

- The orbit is circular and centered on the selected body.
- The body is treated as spherical with a fixed radius and gravitational parameter.
- Atmospheric drag, oblateness, station keeping, third-body gravity, and launch or insertion losses are not included.

## References

- Vallado, _Fundamentals of Astrodynamics and Applications_.
- Wertz, Everett, and Puschell, _Space Mission Engineering_.
