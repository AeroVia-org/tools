A single-degree-of-freedom oscillator is the starting point for vibration analysis. Many aerospace structures are more complex, but the mass-spring model builds intuition for stiffness, mass, resonance, and damping.

## Governing Equations

The undamped circular natural frequency is:

$$
\omega_n = \sqrt{\frac{k}{m}}
$$

The frequency in hertz is:

$$
f_n = \frac{\omega_n}{2\pi}
$$

For an underdamped system:

$$
\omega_d = \omega_n\sqrt{1 - \zeta^2}
$$

Critical damping is:

$$
c_{\mathrm{critical}} = 2\sqrt{km}
$$

Where:

- k is stiffness in N/m.
- m is mass in kg.
- zeta is damping ratio.

## Assumptions

- Linear single-degree-of-freedom behavior.
- Constant mass and stiffness.
- Viscous damping represented by a damping ratio.
- No nonlinear stiffness, backlash, friction, forcing, base excitation, or mode coupling.

## Limitations

This first active version is not a beam, plate, or finite-element modal solver. Use it as a baseline for resonance checks, vibration education, and quick sensitivity studies before more detailed structural dynamics analysis.
