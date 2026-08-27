This tool checks a simple bolted or riveted joint against fastener shear and plate bearing allowables.

## Assumptions

- The applied load is shared equally by all fasteners.
- Fasteners are identical and have the same diameter.
- The joint is either single shear or double shear.
- Plate bearing is checked with projected area `d t` per fastener.
- Fastener shear is checked with circular shank area `pi d^2 / 4` per shear plane.
- Allowables are user-provided and should already include the appropriate material, fastener, environment, and design-basis choices.

## Inputs

- `P`: applied joint load in N
- `n`: number of fasteners
- `d`: fastener diameter in m
- `t`: plate thickness in m
- `F_su`: fastener shear allowable in MPa
- `F_bru`: plate bearing allowable in MPa

## Shear Stress

The fastener shear area is:

$$
A_s = \frac{nN_p\pi d^2}{4}
$$

where `N_p` is the number of shear planes per fastener:

- $N_p = 1$ for single shear
- $N_p = 2$ for double shear

The average fastener shear stress is:

$$
\tau = \frac{P}{A_s}
$$

## Bearing Stress

The projected bearing area is:

$$
A_b = ndt
$$

The average plate bearing stress is:

$$
\sigma_b = \frac{P}{A_b}
$$

## Margins

Margins follow the common aerospace convention:

$$
MS = \frac{\mathrm{allowable}}{\mathrm{applied}} - 1
$$

The controlling mode is the smaller of the shear and bearing margins.

## Validity and Limits

This is an early sizing check, not a complete joint analysis. It does not check net-section tension, shear-out, tear-out, edge distance, fastener bending, countersinks, eccentric loading, secondary bending, preload, slip, fatigue, corrosion, temperature, or load redistribution.

Use MMPDS, NASA-STD-5001, project allowables, or company stress methods for released hardware.
