This tool estimates the impulsive delta-v required to rotate a spacecraft velocity vector from one orbital plane to
another. It is intended for first-pass mission design, classroom demonstrations, and trades that compare doing a plane
change at high speed versus lower speed.

## Assumptions

- The maneuver is impulsive.
- Initial and final orbits intersect at the burn point.
- Burn speed is the spacecraft speed at that point.
- The tool only models plane rotation; it does not change orbital energy, argument of periapsis, or true anomaly.
- Low-thrust, finite-burn gravity losses, J2 drift targeting, and phasing constraints are not included.

## Equations

The angle between two orbital planes is:

$$
\cos\theta = \cos i_1\cos i_2 + \sin i_1\sin i_2\cos(\Delta\Omega)
$$

The impulsive plane-change delta-v is:

$$
\Delta v = 2v\sin\left(\frac{\theta}{2}\right)
$$

where $v$ is the spacecraft speed at the burn point and $\theta$ is the angle between the initial and final orbital
planes.

## Interpretation

Plane changes are expensive at high orbital speed. For the same plane angle, the delta-v scales directly with burn
velocity, which is why missions often prefer to combine plane changes with burns near apoapsis or with transfer
maneuvers when possible.

## Limitations

This is a geometric impulsive maneuver calculator. A full mission design should consider orbit intersections, burn
location, transfer timing, altitude changes, launch injection targets, nodal precession, available thrust, finite-burn
effects, and operational constraints.

## Reference

- Bate, Mueller, and White, _Fundamentals of Astrodynamics_, impulsive plane-change maneuver relationship.
