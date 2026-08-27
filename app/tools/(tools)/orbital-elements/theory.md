Classical orbital elements describe the osculating two-body conic that matches a spacecraft position and velocity at one instant.

## Inputs

- Position vector **r** in an inertial frame, km
- Velocity vector **v** in the same inertial frame, km/s
- Gravitational parameter $\mu$, km^3/s^2

The vectors must be nonzero and non-collinear. A collinear state has no well-defined orbital plane.

## Core Vectors

Specific angular momentum defines the orbital plane:

$$
\mathbf{h} = \mathbf{r} \times \mathbf{v}
$$

The node vector points toward the ascending node:

$$
\mathbf{n} = \mathbf{k} \times \mathbf{h}
$$

The eccentricity vector points toward periapsis:

$$
\mathbf{e} = \frac{\left(v^2 - \frac{\mu}{r}\right)\mathbf{r} - (\mathbf{r}\cdot\mathbf{v})\mathbf{v}}{\mu}, \quad e = |\mathbf{e}|
$$

Specific orbital energy determines whether the conic is bound:

$$
\epsilon = \frac{v^2}{2} - \frac{\mu}{r}, \quad a = -\frac{\mu}{2\epsilon}
$$

For bound elliptic or circular orbits, `a` is positive and the period is:

$$
T = 2\pi\sqrt{\frac{a^3}{\mu}}
$$

## Angles

Inclination is the tilt of the angular momentum vector relative to the inertial z axis:

$$
i = \cos^{-1}\left(\frac{h_z}{|\mathbf{h}|}\right)
$$

Right ascension of the ascending node is measured in the reference plane:

$$
\Omega = \operatorname{atan2}(n_y, n_x)
$$

Argument of periapsis rotates from the node line to the eccentricity vector. True anomaly rotates from periapsis to the current radius vector.

## Classification

- $e \approx 0$: circular
- `0 < e < 1`: elliptic
- $e \approx 1$: parabolic
- `e > 1`: hyperbolic

Inclination classifies the plane as equatorial, inclined, polar, or retrograde.

## Limitations

This tool performs a two-body conversion. It does not include J2, drag, third-body perturbations, thrusting arcs, or frame precession. Circular and equatorial orbits have singular classical elements, so the tool reports stable substitute angles where useful and sets undefined orientation angles to zero for a deterministic result.
