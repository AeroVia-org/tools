Specific impulse is often reported in seconds because it compares the impulse produced by an engine to the weight flow
rate of propellant under standard gravity. NASA Glenn defines the equivalent exhaust velocity form as

$$
I_{sp} = \frac{V_{eq}}{g_0}
$$

so the effective exhaust velocity used by this tool is

$$
c = V_{eq} = I_{sp} g_0
$$

with $g_0 = 9.80665~\mathrm{m/s^2}$. For a rocket, $V_{eq}$ includes the nozzle exit velocity plus the pressure-thrust
term expressed as an equivalent velocity. That makes it more useful for performance bookkeeping than the geometric
nozzle exit velocity alone.

Once an effective velocity is known, the thrust relation can be written in the compact form

$$
T = \dot{m} c
$$

and the propellant mass flow required for a specified thrust is

$$
\dot{m} = \frac{T}{c}
$$

This also gives a first-order kinetic jet-power estimate:

$$
P_j = \frac{1}{2}\dot{m}c^2 = \frac{1}{2}Tc
$$

The jet-power value is an energy-rate check for the exhaust stream. It is not the chamber thermal power, turbine power,
vehicle useful power, or full chemical power requirement. Real engines also have incomplete expansion, heat loss,
finite combustion efficiency, turbopump power extraction, pressure drops, mixture-ratio limits, startup and shutdown
transients, and sea-level/vacuum differences. Use engine-cycle analysis when those effects matter.

Sources: NASA Glenn Research Center, _Specific Impulse_ and _Thrust Equation_; Sutton and Biblarz, _Rocket Propulsion
Elements_.
