Rocket burn time follows from the relationship between thrust, specific impulse, and propellant mass flow. NASA Glenn's rocket thrust equation writes thrust as momentum thrust plus pressure thrust:

$$
F = \dot{m}V_e + A_e(p_e - p_0)
$$

For many performance calculations, the velocity and pressure terms are grouped into an effective exhaust velocity $c$. Specific impulse in seconds is then related to $c$ by standard gravity:

$$
c = I_{sp} g_0
$$

where $g_0 = 9.80665~\mathrm{m/s^2}$. With a steady thrust level and a fixed effective exhaust velocity, the required propellant mass flow is

$$
\dot{m} = \frac{T}{I_{sp}g_0}
$$

The burn duration for usable propellant mass $m_p$ is

$$
t_b = \frac{m_p}{\dot{m}}
$$

and total impulse is

$$
I_t = Tt_b = m_p I_{sp} g_0
$$

This tool assumes constant thrust, constant specific impulse, and full use of the entered propellant mass. Real engines have startup and shutdown transients, throttling, mixture-ratio changes, residual propellant, pressure-fed blowdown or turbopump schedule effects, and sea-level/vacuum performance differences. Use a time-resolved engine model when thrust or specific impulse varies through the burn.

Sources: NASA Glenn Research Center, _Rocket Thrust Equation_ and _Specific Impulse_; Sutton and Biblarz, _Rocket Propulsion Elements_.
