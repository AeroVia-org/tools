This tool calculates theoretical elastic stress concentration factors for canonical wide-plate openings.

## Assumptions

- The plate is effectively infinite compared with the opening size.
- Loading is remote uniaxial tension.
- Material behavior is linear elastic.
- The result is a theoretical elastic factor, not a fatigue notch factor.
- Plasticity, finite-width correction, edge distance, residual stress, and manufacturing defects are not included.

## Inputs

- $\sigma_{\mathrm{nom}}$: nominal remote tensile stress in MPa
- `r`: circular hole radius in m
- `a`: semi-major axis of an elliptical opening in m
- `b`: semi-minor axis of an elliptical opening in m

## Circular Hole

For a circular hole in a wide plate under remote uniaxial tension, the Kirsch solution gives:

$$
K_t = 3
$$

The local peak stress is:

$$
\sigma_{\max} = K_t\sigma_{\mathrm{nom}}
$$

## Elliptical Opening

For an elliptical opening with the major axis perpendicular to remote tension, the Inglis solution gives:

$$
K_t = 1 + \frac{2a}{b}
$$

As `b` becomes small, the notch root becomes sharper and the theoretical elastic stress rises rapidly.

## Validity and Limits

Use this tool for intuition, preliminary checks, and classroom examples. Real hardware needs finite-width corrections, geometry-specific stress concentration charts or finite-element analysis, material allowables, fatigue notch sensitivity, and checks for yielding at the notch root.

For fatigue, do not directly substitute `Kt` as the fatigue factor unless your method explicitly supports that assumption. Use the appropriate fatigue notch factor `Kf` and material notch sensitivity.
