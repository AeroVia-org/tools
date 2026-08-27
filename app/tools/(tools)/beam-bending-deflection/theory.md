This tool evaluates two classroom beam cases for a prismatic, simply supported beam:

- a single point load at midspan
- a uniformly distributed load over the full span

It reports support reactions, maximum shear force, maximum bending moment, maximum vertical deflection, and sampled diagram values for visualization.

## Assumptions

- The beam is straight, prismatic, and linearly elastic.
- The supports are ideal simple supports: one pin and one roller.
- Loads act vertically downward.
- Deflections are small relative to span.
- Euler-Bernoulli beam theory applies, so shear deformation is neglected.
- The flexural rigidity `E I` is constant along the span.

## Inputs

- `E`: elastic modulus in GPa
- `I`: second moment of area in m4
- `L`: span in m
- `P`: center point load in N
- `w`: uniform load in N/m

## Center Point Load

For a point load `P` at midspan:

$$
R_A = R_B = \frac{P}{2}, \quad V_{\max} = \frac{P}{2}, \quad M_{\max} = \frac{PL}{4}, \quad \delta_{\max} = \frac{PL^3}{48EI}
$$

The maximum moment and maximum deflection occur at midspan.

## Uniform Load

For a uniform load `w` over the full span:

$$
R_A = R_B = \frac{wL}{2}, \quad V_{\max} = \frac{wL}{2}, \quad M_{\max} = \frac{wL^2}{8}, \quad \delta_{\max} = \frac{5wL^4}{384EI}
$$

The maximum moment and maximum deflection also occur at midspan.

## Validity and Limits

These formulas are useful for quick sizing and for checking finite-element or hand calculations. They do not cover fixed ends, overhangs, non-prismatic beams, combined load cases, material yielding, local buckling, shear deformation, large deflection, or dynamic response.

For short/deep beams, sandwich panels, composite laminates, or high shear loads, use a method that includes shear deformation and material-specific failure checks.
