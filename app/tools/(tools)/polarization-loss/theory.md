This tool estimates the mismatch loss between two linearly polarized antennas. It is useful for quick RF link-budget
checks when antenna orientation, payload roll angle, ground-station alignment, or attitude uncertainty changes the
relative polarization angle.

## Assumptions

- Both antennas are linearly polarized.
- The mismatch angle is the angle between transmit and receive polarization vectors.
- The antennas are otherwise matched, pointed, and operating in the same propagation mode.
- Circular, elliptical, depolarization, multipath, Faraday rotation, and cross-polar pattern effects are not included.

## Equations

For two linear polarization unit vectors separated by angle $\theta$, the polarization loss factor is:

$$
\mathrm{PLF} = \cos^2(\theta)
$$

The corresponding link-budget loss is:

$$
L_\mathrm{pol} = -10\log_{10}(\mathrm{PLF})
$$

The received power fraction from polarization coupling is simply:

$$
\frac{P_\mathrm{rx}}{P_\mathrm{matched}} = \mathrm{PLF}
$$

## Interpretation

A 0 degree mismatch has no polarization loss. A 45 degree mismatch couples half the power, which is a 3.01 dB loss. A
90 degree mismatch represents ideal orthogonal linear polarizations and almost no coupled power in this simplified
model.

## Limitations

Real antennas have finite cross-polar discrimination, pattern variation, reflections, axial ratio errors, and
environmental depolarization. Use measured antenna patterns or a full polarization model for final RF performance.

## Reference

- C. A. Balanis, _Antenna Theory: Analysis and Design_, polarization loss factor for antenna polarization mismatch.
