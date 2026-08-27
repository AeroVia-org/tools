Flow around a sphere is mainly governed by Reynolds number. Changing velocity, diameter, density, or viscosity moves the operating point along the drag curve and changes where the flow separates.

## Reynolds Number

$$
Re = \frac{\rho V D}{\mu}
$$

- $\rho$: fluid density, kg/m^3
- $V$: freestream velocity, m/s
- $D$: sphere diameter, m
- $\mu$: dynamic viscosity, Pa s

Low $Re$ means viscous forces dominate. High $Re$ means inertia dominates and separation produces a wake.

## Drag Model

The calculator uses common sphere drag correlations by regime:

- Creeping flow: $C_D = 24/Re$
- Low Reynolds correction: $C_D = (24/Re)(1 + 3Re/16)$
- Transitional sphere correlation: $C_D = (24/Re)(1 + 0.15Re^{0.687}) + 0.42/(1 + 42500/Re^{1.16})$
- High-Re approximation: $C_D$ is reduced through the drag-crisis region and approaches about 0.2

Drag force is then:

$$
D = \frac{1}{2}\rho V^2 A C_D
$$

where $A = \pi D^2/4$.

## Reading The Visual

The sphere diagram shows streamlines, the approximate separation direction, and the wake length from the same shared logic as the numeric result. The drag curve places the current Reynolds number on the model, so increasing velocity or diameter should move the marker to the right.

The pressure curve is a simplified coefficient distribution around the sphere surface. It is useful for learning where pressure recovery breaks down, not for detailed CFD replacement.

## Limitations

- Smooth isolated sphere in steady uniform flow.
- No wall interference, spin, roughness, compressibility, or vortex-shedding time history.
- Air properties use a simplified temperature model at standard pressure.
- Wake length, separation angle, and pressure distribution are educational approximations.

## References

- Clift, Grace, and Weber, _Bubbles, Drops, and Particles_, Academic Press, 1978.
- Schiller and Naumann, "A drag coefficient correlation", VDI, 1933.
- White, _Fluid Mechanics_, 7th ed., McGraw-Hill, 2011.
