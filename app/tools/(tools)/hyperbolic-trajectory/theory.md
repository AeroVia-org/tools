Hyperbolic trajectories describe escape and flyby motion with positive specific orbital energy. This tool uses
v-infinity, periapsis radius, and gravitational parameter to compute core flyby geometry.

## Characteristic Energy

$$
C_3 = V_\infty^2
$$

For a hyperbola,

$$
a = -\frac{\mu}{V_\infty^2}
$$

## Periapsis Velocity

At periapsis,

$$
V_p = \sqrt{V_\infty^2 + \frac{2\mu}{r_p}}
$$

The local escape velocity is

$$
V_{\mathrm{esc}} = \sqrt{\frac{2\mu}{r}}
$$

## Flyby Geometry

Hyperbolic eccentricity from periapsis radius and v-infinity is

$$
e = 1 + \frac{r_p V_\infty^2}{\mu}
$$

The ideal turn angle is

$$
\delta = 2\sin^{-1}\left(\frac{1}{e}\right)
$$

The impact parameter is

$$
b = |a|\sqrt{e^2-1}
$$

## Limitations

- Uses two-body patched-conic geometry.
- Atmospheric drag, third-body gravity, finite burns, and powered flybys are not included.
- Periapsis radius is measured from the central body's center, not altitude above the surface.
