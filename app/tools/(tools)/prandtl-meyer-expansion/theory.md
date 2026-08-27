Prandtl-Meyer expansion fans occur when supersonic flow turns away from itself around a convex corner. Unlike shocks,
the process is idealized as isentropic, so the flow accelerates and Mach angle decreases.

## Prandtl-Meyer Function

For Mach number $M > 1$, the Prandtl-Meyer function is

$$
\nu(M)=\sqrt{\frac{\gamma+1}{\gamma-1}}\tan^{-1}\sqrt{\frac{\gamma-1}{\gamma+1}(M^2-1)}-\tan^{-1}\sqrt{M^2-1}
$$

The Mach angle is

$$
\mu = \sin^{-1}\left(\frac{1}{M}\right)
$$

## Expansion Turn

Across a centered expansion fan, the flow turning angle is the change in Prandtl-Meyer angle:

$$
\theta = \nu(M_2)-\nu(M_1)
$$

The tool solves this relation numerically for $M_2$.

## Assumptions and Limits

- Flow is inviscid, calorically perfect, and supersonic.
- The expansion is centered and isentropic.
- Shocks, boundary-layer separation, finite-rate chemistry, and real-gas effects are not included.
- Inputs and outputs are angles in degrees.
