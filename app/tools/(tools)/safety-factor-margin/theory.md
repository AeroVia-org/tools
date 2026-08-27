Structural allowables are often compared against predicted applied stresses using factor of safety and margin of safety. Aerospace reviews usually care about the sign and size of the margin, not just whether a factor is greater than one.

## Governing Equations

The factor of safety is:

$$
FOS = \frac{\mathrm{allowable}}{\mathrm{applied}}
$$

The margin of safety is:

$$
MS = FOS - 1
$$

Utilization is the reciprocal:

$$
\mathrm{utilization} = \frac{\mathrm{applied}}{\mathrm{allowable}}
$$

## Interpretation

- Positive MS: stress is below the allowable.
- Zero MS: stress is exactly at the allowable.
- Negative MS: stress exceeds the allowable.

## Assumptions

- The allowable and applied stress use the same stress type and units.
- The allowable already includes the correct material, environment, knockdown, and design-factor basis.
- The applied stress is the correct critical case for the part and failure mode being checked.

## Limitations

This tool does not choose the allowable, combine load cases, or distinguish yield, ultimate, buckling, fatigue, bearing, shear, or composite failure modes. It is a transparent margin calculator for one already-defined check.
