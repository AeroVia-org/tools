A steady power-off glide converts potential energy into forward motion while drag removes energy from the aircraft. In a shallow equilibrium glide, the flight path angle $\gamma$ is set mainly by the aerodynamic lift-to-drag ratio:

$$
\tan \gamma = \frac{D}{L} \approx \frac{1}{L/D}
$$

That makes the still-air horizontal distance from an altitude $h$ approximately

$$
R_{\mathrm{still}} \approx h \frac{L}{D}
$$

This is why best-glide speed is normally tied to the aircraft's maximum $L/D$, not simply the lowest sink rate. A higher $L/D$ gives a shallower glide angle and more distance for the same altitude.

The sink-rate estimate used by this tool is the common shallow-angle form:

$$
V_{\mathrm{sink}} \approx \frac{V}{L/D}
$$

where $V$ is the selected glide airspeed along the flight path. The time available is then

$$
t = \frac{h}{V_{\mathrm{sink}}}
$$

Wind does not change the aerodynamic glide ratio in this simplified model. It changes the distance covered over the ground during the same descent time:

$$
R_{\mathrm{ground}} = \max\left(0,\left(V + V_{\mathrm{wind}}\right)t\right)
$$

with positive wind entered as tailwind and negative wind entered as headwind. The clamp prevents reporting a negative ground range when a strong headwind exceeds the selected glide speed.

Use this as a first-order planning estimate. Real glide performance depends on aircraft configuration, propeller windmilling or feathering, bank angle, speed stability, density altitude, turbulence, pilot technique, and whether the aircraft can maintain the input speed and $L/D$ throughout the descent. Operational use should follow the aircraft flight manual or approved performance data.

Sources: NASA Glenn Research Center, _Lift to Drag (L/D) Ratio_ and _Glide Angle_; FAA _Airplane Flying Handbook_, power-off glide guidance; Anderson, _Introduction to Flight_, steady gliding flight and aerodynamic efficiency.
