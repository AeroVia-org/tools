Static margin measures how far the center of gravity is ahead of the neutral point, normalized by a reference length. For
aircraft, the reference length is usually the mean aerodynamic chord. For rockets and slender vehicles, the same ratio is
often reported in body diameters or "calibers."

$$
SM = \frac{x_{NP} - x_{CG}}{L_{ref}}
$$

The sign convention used by this tool takes station position as positive aft from the nose or another selected datum.
With that convention, a positive value means the neutral point is aft of the center of gravity:

$$
x_{NP} > x_{CG} \Rightarrow SM > 0
$$

For small perturbations, this corresponds to positive static stability: the aerodynamic restoring moment tends to oppose
a small angle-of-attack disturbance. A neutral value means the center of gravity and neutral point coincide, while a
negative value means the center of gravity is aft of the neutral point and the vehicle is statically unstable without
active stabilization.

The percentage form is just the same nondimensional margin multiplied by 100:

$$
SM_{\%} = 100SM
$$

## Assumptions

- Center-of-gravity and neutral-point stations use the same datum and sign convention.
- The reference length is positive and represents the relevant stability length: mean aerodynamic chord, rocket diameter,
  or another explicitly chosen vehicle reference.
- The neutral point is treated as fixed for this check. In practice it can shift with Mach number, configuration, control
  deflections, aeroelastic effects, and propulsive interactions.
- Static margin indicates initial static stability only. It does not determine damping, handling quality, control power,
  trim feasibility, or dynamic stability.

Sources: Etkin and Reid, _Dynamics of Flight_; Nelson, _Flight Stability and Automatic Control_; Barrowman/NASA
model-rocket stability conventions for center-of-pressure margin in calibers.
