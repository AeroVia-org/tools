This tool converts one propeller operating point into nondimensional coefficients. It is intended for comparing measured
or estimated thrust, RPM, diameter, and shaft power across similar propellers.

## Equations

Rotational speed in revolutions per second is:

$$
n = \frac{\mathrm{RPM}}{60}
$$

The advance ratio is:

$$
J = \frac{V}{nD}
$$

The thrust and power coefficients are:

$$
C_T = \frac{T}{\rho n^2 D^4}
$$

$$
C_P = \frac{P}{\rho n^3 D^5}
$$

Propulsive efficiency is the useful thrust power divided by shaft power:

$$
\eta_p = \frac{TV}{P}
$$

## Assumptions

- Inputs represent a steady operating point in axial inflow.
- Shaft power is mechanical power delivered to the propeller.
- Installation losses, compressibility corrections, and blade-element details are outside this reduced model.
- Efficiency above 100% indicates inconsistent inputs, not a physical result.

## References

- MIT Unified Propulsion notes, propeller advance ratio, thrust coefficient, power coefficient, and efficiency.
- NASA contractor reports on propeller performance use the same nondimensional coefficient framework for comparing
  thrust, power, and efficiency versus advance ratio.
