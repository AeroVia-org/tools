Kepler's equation links time since periapsis to position on an elliptical orbit. Mean anomaly advances uniformly with time, but the spacecraft's geometric position is described by eccentric anomaly and true anomaly.

## Governing Equations

This tool solves the elliptical two-body form:

$$
M = E - e\sin E
$$

Where:

- M is mean anomaly in radians.
- E is eccentric anomaly in radians.
- e is eccentricity, limited here to 0 <= e < 1.

After solving for E, the tool converts to true anomaly:

$$
\nu = \operatorname{atan2}\left(\sqrt{1 - e^2}\sin E, \cos E - e\right)
$$

The radius relative to semi-major axis is:

$$
\frac{r}{a} = 1 - e\cos E
$$

## Numerical Method

The solver uses Newton's method:

$$
E_{\mathrm{next}} = E - \frac{E - e\sin E - M}{1 - e\cos E}
$$

For moderate eccentricities the initial guess is M. For higher eccentricities the initial guess is pi, which avoids poor starting points near periapsis.

## Assumptions

- The orbit is elliptical and bound.
- Motion follows the two-body model.
- Perturbations such as J2, drag, thrust, third bodies, and relativity are ignored.
- Angles are entered in degrees and solved internally in radians.

## Limitations

This first active version intentionally excludes parabolic, hyperbolic, and universal-variable formulations. It is best for classroom orbit propagation steps, hand-checking anomaly conversions, and preparing inputs for element-to-state-vector tools.
