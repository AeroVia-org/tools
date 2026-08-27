A liquid rocket turbopump raises propellant pressure so the feed system can deliver the required flow to injectors,
cooling passages, gas generators, or other high-pressure engine hardware. NASA SP-125 describes the main role of a
turbopump feed system as raising propellant pressure from the vehicle tanks and delivering the propellant at the
pressures and flow rates required for rated engine operation.

This estimator starts by converting mass flow into volumetric flow using a representative liquid density:

$$
Q = \frac{\dot{m}}{\rho}
$$

For an incompressible first-order pump sizing calculation, hydraulic power is the product of volumetric flow and pressure
rise:

$$
P_h = \Delta p Q = \Delta p \frac{\dot{m}}{\rho}
$$

The entered pump efficiency is treated as an overall pump efficiency from shaft input to useful hydraulic output:

$$
\eta_p = \frac{P_h}{P_s}
$$

so the shaft power required from the turbine, electric motor, or test stand drive is

$$
P_s = \frac{P_h}{\eta_p}
$$

Use the pressure rise across the pump, not absolute discharge pressure. The density should represent the fluid near the
pump inlet or the effective density used by the design model. For cryogenic propellants, density can vary enough with
temperature and pressure that a single-density estimate is only a preliminary sizing value.

This tool does not model inducer performance, cavitation margin or net positive suction head, pump maps, leakage,
rotational speed, impeller diameter, turbine cycle power, bearing and gearbox losses outside the entered efficiency, or
transient start and shutdown behavior. Use detailed turbomachinery maps and engine-system pressure budgets before making
hardware decisions.

Sources: NASA SP-125, Huzel and Huang, _Design of Liquid Propellant Rocket Engines_; NASA Lewis Research Center,
NASA-TM-87347, _The noncavitating performance and life of a small vane-type positive displacement pump in liquid
hydrogen_.
