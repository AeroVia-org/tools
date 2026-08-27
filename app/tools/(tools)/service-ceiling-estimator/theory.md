Service ceiling is a climb-performance limit, not a geometric altitude limit. It is the altitude where the aircraft can still climb, but only at a specified minimum rate. For many light-airplane references, the conventional service-ceiling threshold is $100~\mathrm{ft/min}$, which is about $0.508~\mathrm{m/s}$. Absolute ceiling is higher: it is the altitude where the maximum steady climb rate falls to zero.

The physical driver is excess power. For steady climb at a fixed speed,

$$
ROC \approx \frac{P_{\mathrm{available}} - P_{\mathrm{required}}}{W}
$$

where $ROC$ is rate of climb and $W$ is aircraft weight. As altitude increases, engine power, propeller performance, and aerodynamic margins usually reduce the available excess power, so the best achievable climb rate declines.

This tool uses a first-order linear lapse model:

$$
ROC(h) = ROC_0 - k\frac{h}{1000}
$$

where $ROC_0$ is sea-level climb rate and $k$ is the climb-rate loss in $\mathrm{m/s}$ per $1000~\mathrm{m}$. Solving for the service-ceiling threshold $ROC_s$ gives

$$
h_s = 1000\frac{ROC_0 - ROC_s}{k}
$$

and setting $ROC=0$ gives the absolute ceiling:

$$
h_{\mathrm{abs}} = 1000\frac{ROC_0}{k}
$$

The result is best interpreted as a planning interpolation or early sizing estimate. A real service ceiling depends on aircraft weight, configuration, engine rating, propeller or fan lapse, ambient temperature, density altitude, climb schedule, and the actual curve of excess power versus altitude. Use approved aircraft flight manual data for operational decisions.

Sources: FAA _Airplane Flying Handbook_, service-ceiling definition for multiengine airplane climb performance; FAA _Pilot's Handbook of Aeronautical Knowledge_, aircraft performance discussion; NASA Glenn Research Center, _Forces in a Climb_; Anderson, _Aircraft Performance and Design_.
