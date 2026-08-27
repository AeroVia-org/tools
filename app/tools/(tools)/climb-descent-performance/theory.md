This tool uses the steady-flight excess-power view of vertical performance. It is intended for classroom checks,
conceptual design trades, and quick flight-planning estimates where thrust, drag, weight, airspeed, altitude, and
lift-to-drag ratio are already known or estimated.

## Climb Performance

For steady climb at small to moderate flight path angle, the rate of climb is

$$
ROC = \frac{(T - D)V}{W}
$$

where $T$ is thrust, $D$ is drag, $V$ is true airspeed, and $W$ is aircraft weight. The same quantity is also
the specific excess power $P_s$, expressed in meters per second:

$$
P_s = \frac{(T - D)V}{W}
$$

The climb angle follows from the excess-thrust ratio:

$$
\gamma = \sin^{-1}\left(\frac{T-D}{W}\right)
$$

Positive excess thrust gives climb. Negative excess thrust gives descent or deceleration unless the aircraft trades
kinetic or potential energy.

## Glide Performance

For an ideal power-off glide in still air, the glide ratio is approximately the aircraft lift-to-drag ratio:

$$
\frac{R}{h} = \frac{L}{D}
$$

so the still-air glide distance from altitude $h$ is

$$
R = h\frac{L}{D}
$$

The corresponding glide angle is

$$
\gamma_g = \tan^{-1}\left(\frac{1}{L/D}\right)
$$

If a glide speed is supplied, the sink rate is estimated as

$$
V_s = V\sin(\gamma_g)
$$

## Time To Climb

For a constant rate of climb over an altitude interval,

$$
t = \frac{\Delta h}{ROC}
$$

This is a local estimate. Real aircraft climb schedules vary with altitude, speed schedule, temperature, weight, and
available thrust or power.

## Assumptions and Limits

- Thrust, drag, weight, and true airspeed are treated as fixed over the evaluated segment.
- Wind is ignored for glide distance; headwind and tailwind change ground distance.
- The glide model assumes best-glide operation and uses $L/D$ as the glide ratio.
- Propulsion lapse, compressibility, stall margin, speed schedules, and fuel burn during climb are outside this simple
  model.
- The visualization is normalized for readability; the numeric labels are the authoritative outputs.

## Units

- Thrust, drag, and weight: newtons
- True airspeed and climb rate: meters per second
- Rate of climb and sink rate: feet per minute for aviation readability
- Altitude and glide distance: meters and kilometers
