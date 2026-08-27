Long, slender compression members can fail by elastic instability before the material reaches compressive yield. Euler buckling gives the ideal critical load for a straight prismatic column.

## Governing Equations

The Euler elastic critical load is:

$$
P_{cr} = \frac{\pi^2 E I}{(K L)^2}
$$

Where:

- Pcr is the critical buckling load.
- E is Young's modulus.
- I is the least area moment of inertia about the buckling axis.
- L is unsupported column length.
- K is the effective length factor set by end restraint.

The margin of safety reported here is:

$$
MS = \frac{P_{cr}}{P_{\mathrm{applied}}} - 1
$$

## Typical Effective Length Factors

- Pinned-pinned: K = 1.0
- Fixed-free: K = 2.0
- Fixed-pinned: K about 0.7
- Fixed-fixed: K = 0.5 for ideal end fixity

Real aerospace structure rarely has perfectly ideal end conditions, so K should be chosen conservatively unless it is supported by test data or a higher-fidelity model.

## Assumptions

- Straight, prismatic, linearly elastic column.
- Load is axial and concentric.
- The selected I is the weak-axis moment of inertia.
- Material yielding, local crippling, initial curvature, eccentricity, and joint flexibility are not included.

## Limitations

Euler buckling is most appropriate for slender elastic columns. Short columns, thin-walled sections, composite members, and built-up aerospace structure need additional checks for yielding, local buckling, crippling, and interaction with bending or shear.
