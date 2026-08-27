This tool estimates ideal converging-diverging nozzle performance for a calorically perfect gas. The flow is assumed
choked at the throat and isentropically expanded to the specified supersonic exit Mach number.

## Equations

The static temperature and pressure ratios at exit Mach number $M_e$ are:

$$
\frac{T_e}{T_0} = \left(1 + \frac{\gamma - 1}{2}M_e^2\right)^{-1}
$$

$$
\frac{p_e}{p_0} = \left(1 + \frac{\gamma - 1}{2}M_e^2\right)^{-\gamma/(\gamma-1)}
$$

The exit-to-throat area ratio is:

$$
\frac{A_e}{A_t} =
\frac{1}{M_e}
\left[
\frac{2}{\gamma+1}
\left(1 + \frac{\gamma-1}{2}M_e^2\right)
\right]^{(\gamma+1)/(2(\gamma-1))}
$$

Choked mass flow is:

$$
\dot{m} =
C_d A_t p_0
\sqrt{\frac{\gamma}{RT_0}}
\left(\frac{2}{\gamma+1}\right)^{(\gamma+1)/(2(\gamma-1))}
$$

Exit velocity and thrust are:

$$
V_e = M_e \sqrt{\gamma R T_e}
$$

$$
F = \dot{m}V_e + (p_e - p_a)A_e
$$

## Assumptions

- Perfect-gas, one-dimensional, isentropic expansion.
- Exit Mach number is the supersonic branch for a C-D nozzle.
- Boundary layer losses, shocks, divergence loss, finite-rate chemistry, and two-phase flow are not modeled.
- The expansion state compares exit static pressure with ambient pressure.

## References

- NASA Glenn Beginner's Guide to Aeronautics, isentropic flow and nozzle design equations.
- Sutton and Biblarz, _Rocket Propulsion Elements_, ideal nozzle thrust and performance definitions.
