A uniform linear array combines multiple equally weighted antenna elements along a straight line. By changing the progressive phase between elements, the main beam can be steered away from broadside.

## Array Factor

For `N` isotropic elements with spacing `d` in wavelengths, the normalized array factor is:

$$
AF = \left|\frac{\sin(N\psi/2)}{N\sin(\psi/2)}\right|
$$

$$
\psi = 2\pi d\left(\sin\theta - \sin\theta_0\right)
$$

where:

- $\theta$ is the observation angle from broadside
- $\theta_0$ is the steering angle
- `d` is element spacing in wavelengths

The required progressive phase between adjacent elements is:

$$
\beta = -2\pi d\sin\theta_0
$$

## Beamwidth Estimates

For a broadside or moderately scanned uniform array, approximate beamwidths are:

$$
FNBW \approx \frac{2}{Nd\cos\theta_0}
$$

$$
HPBW \approx \frac{0.886}{Nd\cos\theta_0}
$$

These are educational estimates for the main lobe. Exact beamwidth depends on scan angle, element pattern, tapering, and mutual coupling.

## Grating Lobes

Large spacing can create extra main-lobe-strength beams. A simple warning condition is:

$$
d\left(1 + |\sin\theta_0|\right) > 1
$$

When this is true, visible grating lobes may appear in the visible region.

## Limitations

This calculator models only the array factor of an ideal uniformly weighted linear array. It does not include element radiation patterns, amplitude tapering, mutual coupling, feed network loss, polarization, scan loss, or planar-array geometry.
