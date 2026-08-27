A Hohmann transfer is a two-impulse maneuver between two coplanar circular orbits. The first burn places the spacecraft on an elliptical transfer orbit tangent to the starting orbit, and the second burn circularizes at the target orbit. This calculator reports the ideal total delta-v and transfer time for that two-burn transfer.

## Governing Equations

For circular orbit radii $r_1$ and $r_2$, the transfer semi-major axis is

$$
a_t = \frac{r_1 + r_2}{2}
$$

Circular speed at radius $r$ is

$$
v_c = \sqrt{\frac{\mu}{r}}
$$

The transfer speed at either apsis comes from the vis-viva equation:

$$
v_t = \sqrt{\mu\left(\frac{2}{r} - \frac{1}{a_t}\right)}
$$

The two impulse magnitudes are the speed differences at the starting and target radii. Transfer time is half the transfer ellipse period:

$$
t_t = \pi\sqrt{\frac{a_t^3}{\mu}}
$$

## Inputs and Units

The calculator supports altitude above Earth or distance from Earth's center. Altitude inputs are converted by adding the Earth reference radius before the orbital calculation.

## Assumptions and Limits

- Orbits are circular, coplanar, and centered on Earth.
- Burns are ideal impulsive velocity changes.
- Atmospheric drag, launch losses, finite-burn steering, J2 perturbations, third-body gravity, and plane changes are not included.
- Use patched-conic or numerical mission design tools for operational trajectory design.

## References

- Bate, Mueller, and White, _Fundamentals of Astrodynamics_.
- Vallado, _Fundamentals of Astrodynamics and Applications_.
