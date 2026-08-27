This tool calculates elastic torsion response for solid and hollow circular shafts.

## Assumptions

- The shaft is straight, circular, and prismatic.
- Material behavior is linear elastic.
- Torque is applied about the shaft axis.
- Cross sections remain plane and rotate as rigid disks.
- The shear modulus `G` and polar moment of area `J` are constant along the shaft.

## Inputs

- `T`: applied torque in N m
- `L`: shaft length in m
- `G`: shear modulus in GPa
- `D_o`: outside diameter in m
- `D_i`: inside diameter in m for hollow shafts

## Polar Moment Of Area

For a solid circular shaft:

$$
J = \frac{\pi D_o^4}{32}
$$

For a hollow circular shaft:

$$
J = \frac{\pi(D_o^4 - D_i^4)}{32}
$$

## Shear Stress

Shear stress varies linearly with radius:

$$
\tau(r) = \frac{Tr}{J}
$$

The maximum shear stress occurs at the outside radius:

$$
\tau_{\max} = \frac{T(D_o/2)}{J}
$$

## Angle Of Twist

The elastic twist over the shaft length is:

$$
\theta = \frac{TL}{GJ}
$$

The tool reports $\theta$ in radians and degrees.

## Validity and Limits

These equations are appropriate for circular shafts in elastic torsion. They do not apply to open thin-walled sections, keyed shafts, non-circular sections, plastic torsion, warping-restrained members, stress concentrations, fatigue, or combined bending and torsion.

For real aerospace hardware, compare the calculated stress with material allowables, account for stress raisers, and check fatigue or yield criteria for the full combined load case.
