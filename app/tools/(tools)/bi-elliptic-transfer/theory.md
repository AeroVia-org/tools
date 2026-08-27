This tool computes a coplanar three-impulse transfer between circular orbits through a selected intermediate apoapsis.
It also computes the equivalent Hohmann transfer delta-v for comparison.

## Equations

Circular speed at radius $r$ is:

$$
v_c = \sqrt{\frac{\mu}{r}}
$$

Velocity on an ellipse with semi-major axis $a$ at radius $r$ follows the vis-viva equation:

$$
v = \sqrt{\mu\left(\frac{2}{r} - \frac{1}{a}\right)}
$$

The first and second transfer ellipses use:

$$
a_1 = \frac{r_1 + r_b}{2}
$$

$$
a_2 = \frac{r_2 + r_b}{2}
$$

The total transfer time is the sum of two half-periods:

$$
t = \pi\sqrt{\frac{a_1^3}{\mu}} + \pi\sqrt{\frac{a_2^3}{\mu}}
$$

## Assumptions

- Initial and final orbits are circular and coplanar.
- Burns are impulsive.
- The intermediate apoapsis radius must be larger than both endpoint radii.
- Perturbations, finite burn losses, plane changes, and phasing constraints are not included.

## References

- Bate, Mueller, and White, _Fundamentals of Astrodynamics_, vis-viva and transfer orbit equations.
- Vallado, _Fundamentals of Astrodynamics and Applications_, impulsive orbit-transfer conventions.
