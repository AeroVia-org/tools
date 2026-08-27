Reaction wheels exchange angular momentum with the spacecraft body. A wheel motor applies torque to the rotor and the
spacecraft sees the equal and opposite torque. For a constant commanded control torque over a maneuver interval, the
required angular momentum change is the angular impulse:

$$
H_{cmd} = T_c \Delta t
$$

Design sizing normally includes margin for modeling error, disturbances, momentum management deadbands, and actuator
allocation losses:

$$
H_{req} = H_{cmd}\left(1 + \frac{m}{100}\right)
$$

where $m$ is the selected momentum margin in percent. If the wheel is allowed to spin up to $\omega_{max}$, the minimum
rotor inertia needed to store that momentum is

$$
I_w = \frac{H_{req}}{\omega_{max}}
$$

with wheel speed converted from rpm by

$$
\omega_{max} = \frac{2\pi N_{rpm}}{60}
$$

The kinetic energy stored in the spinning rotor is

$$
E = \frac{1}{2}I_w\omega_{max}^2
$$

## Assumptions

- The commanded torque is treated as constant for the specified duration.
- The result sizes one equivalent wheel axis. A full spacecraft usually needs a wheel triad or pyramid and allocation
  checks across axes.
- Friction, motor current limits, bearing losses, structural modes, jitter, desaturation burns, and thermal constraints
  are outside this first-order sizing estimate.
- The wheel can safely operate up to the specified maximum speed and can store the computed kinetic energy.
- Momentum margin is applied directly to the commanded angular impulse.

Sources: Wertz, _Spacecraft Attitude Determination and Control_; Wie, _Space Vehicle Dynamics and Control_; NASA
spacecraft attitude-control design practice for momentum-storage sizing.
